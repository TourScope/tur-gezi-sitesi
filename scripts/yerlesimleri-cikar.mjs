// OpenStreetMap yerleşim yerleri dosyasından (Geofabrik "gis_osm_places_free_1" shapefile) haritada
// yazılacak şehir ve ilçe adlarını çıkarır, her birini il sınırlarına bakarak bir ile bağlar.
//
// Kullanım (bir kez çalıştırılır, sonuç depoya eklenir):
//   node scripts/yerlesimleri-cikar.mjs <klasör>/gis_osm_places_free_1.shp
// Aynı klasörde .dbf dosyası da olmalı. Sonuç: public/harita/yerlesimler.json
//
// Veri OpenStreetMap'ten geldiği için ODbL lisanslıdır: haritada "© OpenStreetMap" yazısı durur ve
// çıkan dosya da aynı lisansla paylaşılır (README, Harita bölümü).

import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";

const shpYolu = process.argv[2];
if (!shpYolu?.endsWith(".shp")) {
  console.error("Kullanım: node scripts/yerlesimleri-cikar.mjs <klasör>/gis_osm_places_free_1.shp");
  process.exit(1);
}

/** dBase (.dbf) dosyasındaki satırları okur. */
function dbfOku(yol) {
  const b = readFileSync(yol);
  const kayitSayisi = b.readUInt32LE(4);
  const baslikUzunlugu = b.readUInt16LE(8);
  const kayitUzunlugu = b.readUInt16LE(10);
  const alanlar = [];
  for (let i = 32; b[i] !== 0x0d; i += 32) {
    alanlar.push({ ad: b.toString("latin1", i, i + 11).replace(/\0.*$/, ""), uzunluk: b[i + 16] });
  }
  const satirlar = [];
  for (let k = 0; k < kayitSayisi; k++) {
    let i = baslikUzunlugu + k * kayitUzunlugu + 1;
    const satir = {};
    for (const alan of alanlar) {
      satir[alan.ad] = b.toString("utf8", i, i + alan.uzunluk).trim();
      i += alan.uzunluk;
    }
    satirlar.push(satir);
  }
  return satirlar;
}

/** Nokta (Point) türündeki shapefile kayıtlarının konumlarını sırayla okur. */
function shpOku(yol) {
  const b = readFileSync(yol);
  const noktalar = [];
  for (let i = 100; i < b.length; ) {
    const icerikUzunlugu = b.readInt32BE(i + 4) * 2;
    const tur = b.readInt32LE(i + 8);
    noktalar.push(tur === 1 ? [b.readDoubleLE(i + 12), b.readDoubleLE(i + 20)] : null);
    i += 8 + icerikUzunlugu;
  }
  return noktalar;
}

function halkaIcinde([x, y], halka) {
  let icinde = false;
  for (let i = 0, j = halka.length - 1; i < halka.length; j = i++) {
    const [xi, yi] = halka[i];
    const [xj, yj] = halka[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) icinde = !icinde;
  }
  return icinde;
}

const cokgenler = (geometri) => (geometri.type === "Polygon" ? [geometri.coordinates] : geometri.coordinates);
const cokgenIcinde = (nokta, cokgen) => halkaIcinde(nokta, cokgen[0]) && !cokgen.slice(1).some((delik) => halkaIcinde(nokta, delik));

const topo = JSON.parse(readFileSync(new URL("../public/harita/iller.topo.json", import.meta.url), "utf8"));
const iller = feature(topo, topo.objects.iller).features;

/** Noktanın bulunduğu il; kıyıdaki noktalar sınır verisinin dışında kalabilir, o zaman en yakın il. */
function ilBul(nokta) {
  for (const il of iller) if (cokgenler(il.geometry).some((c) => cokgenIcinde(nokta, c))) return il.properties.kod;
  let enYakin = null;
  let enKisa = Infinity;
  for (const il of iller) {
    for (const cokgen of cokgenler(il.geometry)) {
      for (const [x, y] of cokgen[0]) {
        const d = (x - nokta[0]) ** 2 + (y - nokta[1]) ** 2;
        if (d < enKisa) {
          enKisa = d;
          enYakin = il.properties.kod;
        }
      }
    }
  }
  return enKisa < 0.15 ** 2 ? enYakin : null;
}

const satirlar = dbfOku(shpYolu.replace(/\.shp$/, ".dbf"));
const noktalar = shpOku(shpYolu);
if (satirlar.length !== noktalar.length) throw new Error("dbf ve shp kayıt sayıları tutmuyor");

/**
 * Geofabrik'in Türkiye dosyası sınırın biraz ötesini de içerir; il sınırları da kaba olduğu için Suriye ve Irak'taki
 * birkaç kasaba en yakın ile bağlanıyordu. Türkiye'deki yerlerin OpenStreetMap adı Latin harfli: hiç Latin harfi
 * olmayan ad (Arapça, Farsça, Ermenice, Gürcüce, Yunanca, Kiril) ya da Azericedeki "ə" komşu ülkedeki bir yer demek.
 */
const yabanciAd = (ad) => !/\p{Script=Latin}/u.test(ad) || /[əƏ]/u.test(ad);

const turler = { national_capital: 0, city: 0, town: 1 };
const gorulen = new Set();
const yerlesimler = [];
satirlar.forEach((satir, i) => {
  const tur = turler[satir.fclass];
  const nokta = noktalar[i];
  if (tur === undefined || !nokta || !satir.name || yabanciAd(satir.name)) return;
  const il = ilBul(nokta);
  const anahtar = `${satir.name}|${il}`;
  if (il === null || gorulen.has(anahtar)) return;
  gorulen.add(anahtar);
  const yuvarla = (s) => Math.round(s * 1e4) / 1e4;
  yerlesimler.push([satir.name, tur, il, yuvarla(nokta[0]), yuvarla(nokta[1]), Number(satir.population) || 0]);
});
// Büyükten küçüğe: harita yer darsa önce kalabalık yerleri yazar.
yerlesimler.sort((a, b) => a[1] - b[1] || b[5] - a[5]);

writeFileSync(
  new URL("../public/harita/yerlesimler.json", import.meta.url),
  JSON.stringify({
    kaynak: "© OpenStreetMap katkıda bulunanlar, ODbL 1.0 (Geofabrik gis_osm_places_free_1)",
    alanlar: ["ad", "tur (0 şehir, 1 ilçe ya da kasaba)", "il kodu", "boylam", "enlem", "nüfus"],
    yerler: yerlesimler,
  }),
);
console.log(`${yerlesimler.length} yerleşim yazıldı (${yerlesimler.filter((y) => y[1] === 0).length} şehir).`);
