// Büyük haritada yakınlaşınca görünen ayrıntıları (yollar, göller, nehirler, yerleşim alanları, köy adları ve
// OpenStreetMap kıyısı) tek bir dosyaya çıkarır: public/harita/ayrintilar.pmtiles.
//
// Kullanım (yılda bir iki kez çalıştırılır, sonuç depoya eklenir):
//   node scripts/harita-ayrintilari.mjs <ne_10m_admin_0_scale_rank_minor_islands.geojson>
// Gerekenler:
//   - go-pmtiles komutu: go install github.com/protomaps/go-pmtiles@v1.31.2 (ya da PMTILES ortam değişkeni)
//   - Natural Earth "küçük adalarla" ülke parçaları (kamu malı), adaların hangi ülkenin olduğunu söylemek için:
//     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_scale_rank_minor_islands.geojson
//
// Kaynak: Protomaps'in OpenStreetMap'ten ürettiği dünya haritası (ODbL). Sonuç da ODbL ile paylaşılır, haritada
// "© OpenStreetMap katkıda bulunanlar" yazısı durur. Türkiye'ye değen karolar, yakınlık 5–10 (haritada 11'e kadar
// büyütülür). Ham kesit 41 MB; orman, tarla, köy yolları, sınırlar ve yabancı dillerdeki adlar atılınca 9 MB.
//
// Kara parçaları Türkiye ve komşu diye ayrılır (kind: "tr" ya da "komsu"): yakınlaşınca kıyılar OpenStreetMap'ten
// çizilir, komşu adalar (Meis, Kos, Sakız...) komşu rengini alır. Karar sırası:
//   1) Türkiye dış çizgisinin (iller.topo.json) bir noktasını içeren parça Türkiye'nindir (kara sınırına değenler).
//   2) Türkiye görüşüne göre ayrıca belirtilen yerler (Kardak kayalıkları) Türkiye'nindir.
//   3) Natural Earth'teki ada ya da ülke parçası hangi ülkeninse onundur; hiçbirinde değilse 10 km içindeki en
//      yakın parçanın ülkesi.
// Yer ve su adlarından yalnızca Türkiye'dekiler kalır:
//   - OpenStreetMap'teki yerel adında hiç Latin harfi olmayan (Arapça, Farsça, Ermenice, Gürcüce, Yunanca, Kiril) ya da
//     Azerice "ə" geçen adlar atılır. Natural Earth sınırı sınıra birkaç km yakın köyleri ayıramıyor (Suriye sınırında
//     Türkiye tarafına düşüyorlar); komşu ülkelerdeki yerlerin adı yerel yazıyla, bu yüzden kesin ayırır.
//   - Komşu kara parçasındaki, Natural Earth'e göre başka bir ülkedeki (Romanya, Lübnan gibi uzaktakiler de) ya da
//     kıyıda en yakın ülke parçası Türkiye olmayan adlar atılır.
//   - yerlesimler.json'da aynı adla yakında olan yerler atılır (onları sitenin kendi etiketleri yazıyor).
// Çizgi ve alanlardaki adlar (nehir, göl) haritada kullanılmadığı için yazılmaz; yalnızca ad noktaları kalır.
//
// Kara sınırını geçen kıta parçası (Trakya ile Yunanistan ve Bulgaristan, Anadolu ile Gürcistan... Suriye) sınır
// boyunca ikiye bölünür (SINIR_MASKESI): komşu tarafı komşu rengini alır, komşu kıyısında Türkiye rengiyle şerit
// kalmaz, komşudaki yol, göl ve adlar da atılır.

import { execFileSync } from "node:child_process";
import { mkdtempSync, openSync, readFileSync, readSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { DatabaseSync } from "node:sqlite";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
import { PMTiles } from "pmtiles";
import polygonClipping from "polygon-clipping";
import polylabel from "polylabel";
import { feature, merge } from "topojson-client";
import vtpbf from "vt-pbf";

/** Protomaps'in Source Cooperative'deki v4 dünya haritası: ara sıra yenilenir, verinin tarihi çıktıya yazılır. */
const KAYNAK = "https://s3.us-west-2.amazonaws.com/us-west-2.opendata.source.coop/protomaps/openstreetmap/v4.pmtiles";
const EN_AZ_ZOOM = 5;
const EN_COK_ZOOM = 10;
const CIKTI = "public/harita/ayrintilar.pmtiles";
const PMTILES = process.env.PMTILES ?? "go-pmtiles";
/** Türkiye görüşü: Natural Earth'te yer almayan, Türkiye'nin kendi toprağı saydığı kayalıklar. [batı, güney, doğu, kuzey] */
const TURKIYE_GORUSU = [[27.13, 37.04, 27.17, 37.06]]; // Kardak

const adaYolu = process.argv[2];
if (!adaYolu?.endsWith(".geojson")) {
  console.error("Kullanım: node scripts/harita-ayrintilari.mjs <klasör>/ne_10m_admin_0_scale_rank_minor_islands.geojson");
  process.exit(1);
}

// --- Geometri yardımcıları ---
const kutusu = (halka) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of halka) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return [x0, y0, x1, y1];
};
function halkada(x, y, h) {
  let ic = false;
  for (let i = 0, j = h.length - 1; i < h.length; j = i++) {
    const [xi, yi] = h[i], [xj, yj] = h[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
}
const cokgenler = (g) => (g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []);
const parcaListesi = (cokgen, ek = {}) => ({ halkalar: cokgen, kutu: kutusu(cokgen[0]), ...ek });
const kutuda = (lon, lat, k, pay = 0) => lon >= k[0] - pay && lon <= k[2] + pay && lat >= k[1] - pay && lat <= k[3] + pay;
const parcada = (lon, lat, p) => kutuda(lon, lat, p.kutu) && halkada(lon, lat, p.halkalar[0]) && !p.halkalar.slice(1).some((d) => halkada(lon, lat, d));

// --- Girdiler ---
const iller = JSON.parse(readFileSync("public/harita/iller.topo.json", "utf8"));
const turkiye = cokgenler(merge(iller, iller.objects.iller.geometries)).map((c) => parcaListesi(c));
const sinirNoktalari = turkiye.flatMap((p) => p.halkalar[0]);
const komsuTopo = JSON.parse(readFileSync("public/harita/komsular.json", "utf8"));
const komsular = feature(komsuTopo, komsuTopo.objects.komsular).features.flatMap((f) => cokgenler(f.geometry)).map((c) => parcaListesi(c));
const adalar = JSON.parse(readFileSync(adaYolu, "utf8"))
  .features.flatMap((f) => cokgenler(f.geometry).map((c) => parcaListesi(c, { ulke: f.properties.sr_adm0_a3 })))
  .filter(({ kutu }) => kutu[2] > 23 && kutu[0] < 47 && kutu[3] > 33.5 && kutu[1] < 44.5);
const kucuk = (s) => s.toLocaleLowerCase("tr").normalize("NFC").trim();
const bizimYerler = JSON.parse(readFileSync("public/harita/yerlesimler.json", "utf8")).yerler.map(([ad, , , lon, lat]) => ({ ad: kucuk(ad), lon, lat }));
const bizdeVar = (ad, lon, lat) => bizimYerler.some((b) => b.ad === kucuk(ad) && Math.abs(b.lon - lon) < 0.06 && Math.abs(b.lat - lat) < 0.05);
const komsuda = (lon, lat) => komsular.some((p) => parcada(lon, lat, p));

// --- Kara sınırı maskesi ---
/**
 * Kıyıdaki dört sınır ucundan (Meriç ve Rezve ağızları, Sarp, Suriye kıyısı) denize açılıp Türkiye kıyılarını uzaktan
 * dolaşan yollar. Elle çizildi: kıyılardan en az 15 km açıkta, komşu kıyılarına değmez. Adalar ayrı kara parçası
 * olduğu için bu yolların üstünden geçmesi bir şey değiştirmez.
 */
const DENIZ_YOLLARI = {
  // Rezve ağzından Karadeniz, İstanbul Boğazı, Marmara ve Çanakkale'yi dolaşıp Meriç ağzına
  trakya: { bas: [26.04, 40.74], son: [28.02, 41.97], yol: [[28.4, 41.98], [29.6, 41.45], [29.65, 40.6], [27.0, 39.75], [26.0, 39.85], [25.85, 40.45], [26.0, 40.6]] },
  // Suriye kıyısındaki sınır ucundan Akdeniz, Ege ve Karadeniz'i dolaşıp Sarp'a
  anadolu: {
    bas: [41.52, 41.51],
    son: [35.91, 35.92],
    yol: [[35.7, 35.92], [35.3, 35.85], [33.5, 35.75], [30.5, 35.85], [27.6, 35.85], [26.8, 36.5], [26.0, 37.4], [25.8, 38.4], [25.75, 39.5], [26.0, 40.15], [26.8, 40.8], [28.5, 41.25], [29.4, 41.6], [31.5, 42.3], [36.0, 42.35], [39.5, 41.6], [41.0, 41.75], [41.3, 41.7]],
  },
};
const noktaAnahtari = ([x, y]) => `${x.toFixed(5)},${y.toFixed(5)}`;
const komsuNoktalari = new Set(komsular.flatMap((p) => p.halkalar.flat()).map(noktaAnahtari));
const uzaklik = ([x0, y0], [x1, y1]) => Math.hypot(x0 - x1, y0 - y1);
/** Türkiye parçasının dış çizgisinden kara sınırı: komşularla ortak noktaların aralıksız dizisi (kıyı en uzun boşluk). */
function karaSiniri(halka) {
  const h = halka.slice(0, -1);
  const ortak = h.map((n) => komsuNoktalari.has(noktaAnahtari(n)));
  if (!ortak.some(Boolean)) return null;
  // Ortak olmayan en uzun dizi kıyıdır; geri kalanı kara sınırı (aradaki kısa boşluklarda komsular.json az farklı).
  let kiyi = { bas: 0, uzunluk: 0 };
  for (let i = 0; i < h.length; i++) {
    if (ortak[i] || !ortak[(i - 1 + h.length) % h.length]) continue;
    let j = i;
    while (!ortak[j % h.length]) j++;
    if (j - i > kiyi.uzunluk) kiyi = { bas: i, uzunluk: j - i };
  }
  const bas = (kiyi.bas + kiyi.uzunluk) % h.length;
  return Array.from({ length: h.length - kiyi.uzunluk }, (_, k) => h[(bas + k) % h.length]);
}
const maskeHalkalari = turkiye.map((p) => karaSiniri(p.halkalar[0])).filter(Boolean).map((sinir) => {
  const [ad, d] = Object.entries(DENIZ_YOLLARI).find(([, d]) => Math.min(uzaklik(sinir[0], d.bas), uzaklik(sinir.at(-1), d.bas)) < 0.1);
  const yonlu = uzaklik(sinir[0], d.bas) < uzaklik(sinir.at(-1), d.bas) ? sinir : [...sinir].reverse();
  if (uzaklik(yonlu.at(-1), d.son) > 0.1) throw new Error(`${ad}: kara sınırının ucu beklenen yerde değil`);
  return { ad, sinir: yonlu, halka: [...yonlu, ...d.yol, yonlu[0]] };
});
if (maskeHalkalari.length !== 2) throw new Error("Trakya ve Anadolu kara sınırları bulunamadı");
const SINIR_MASKESI = polygonClipping.union(...maskeHalkalari.map((m) => [m.halka]));
const sinirKosusu = maskeHalkalari.flatMap((m) => m.sinir);

/** Yerel ad komşu ülkenin yazısıyla mı? (yukarıda, "Yer ve su adları") */
const yabanciAd = (ad) => !ad || !/\p{Script=Latin}/u.test(ad) || /[əƏ]/u.test(ad);

/** Bu kara noktası Türkiye'nin mi? (Türkiye görüşü, Natural Earth ada/ülke parçası, yoksa 10 km içindeki en yakın parça) */
function turkiyeninMi(lon, lat) {
  if (TURKIYE_GORUSU.some((k) => kutuda(lon, lat, k))) return true;
  const p = adalar.find((q) => kutuda(lon, lat, q.kutu) && halkada(lon, lat, q.halkalar[0]));
  if (p) return p.ulke === "TUR";
  let enYakin = null, enAz = 10;
  const km = ([x, y]) => Math.hypot((x - lon) * 111.32 * Math.cos((lat * Math.PI) / 180), (y - lat) * 110.57);
  for (const q of adalar) {
    if (!kutuda(lon, lat, q.kutu, 0.12)) continue;
    for (const n of q.halkalar[0]) { const u = km(n); if (u < enAz) { enAz = u; enYakin = q; } }
  }
  return enYakin ? enYakin.ulke === "TUR" : !komsuda(lon, lat);
}

// --- Karo koordinatları ---
const dereceye = (z, x, y, px, py, kapsam) => {
  const n = 2 ** z, m = Math.PI * (1 - (2 * (y + py / kapsam)) / n);
  return [((x + px / kapsam) / n) * 360 - 180, (Math.atan(Math.sinh(m)) * 180) / Math.PI];
};
const karoya = (z, x, y, lon, lat, kapsam) => {
  const n = 2 ** z, s = Math.sin((lat * Math.PI) / 180);
  return [(((lon + 180) / 360) * n - x) * kapsam, ((0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n - y) * kapsam];
};
function halkadaXY(px, py, h) {
  let ic = false;
  for (let i = 0, j = h.length - 1; i < h.length; j = i++) {
    const a = h[i], b = h[j];
    if (a.y > py !== b.y > py && px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x) ic = !ic;
  }
  return ic;
}
const parcadaXY = (px, py, p) => halkadaXY(px, py, p[0]) && !p.slice(1).some((d) => halkadaXY(px, py, d));
const alan = (h) => { let a = 0; for (let i = 0, j = h.length - 1; i < h.length; j = i++) a += (h[j].x - h[i].x) * (h[j].y + h[i].y); return a; };
/** MVT çokgenini parçalara ayırır: dış halka saat yönünde (alanı pozitif), delikler ters yönde ve hemen arkasında. */
function parcala(halkalar) {
  const out = [];
  for (const h of halkalar) {
    const a = alan(h);
    if (a === 0) continue;
    if (a > 0 || !out.length) out.push([h]);
    else out[out.length - 1].push(h);
  }
  return out;
}

/** Sınır maskesi karo koordinatlarında, karonun taşma paylı kutusuna kırpılmış. */
function karodakiMaske(z, x, y, kapsam) {
  const pay = 256, a = -pay, b = kapsam + pay;
  const maske = SINIR_MASKESI.map((cokgen) => cokgen.map((h) => h.map(([lon, lat]) => karoya(z, x, y, lon, lat, kapsam))));
  return polygonClipping.intersection(maske, [[[a, a], [b, a], [b, b], [a, b], [a, a]]]);
}
/** Halkayı tam sayıya yuvarlar, art arda aynı noktaları atar, kapalı tutar; dış halka alanı pozitif, delik negatif. */
function karoHalkasi(h, dis) {
  const out = [];
  for (const [hx, hy] of h) {
    const q = { x: Math.round(hx), y: Math.round(hy) }, o = out.at(-1);
    if (!o || o.x !== q.x || o.y !== q.y) out.push(q);
  }
  if (out.length && (out[0].x !== out.at(-1).x || out[0].y !== out.at(-1).y)) out.push({ ...out[0] });
  if (out.length < 4 || alan(out) === 0) return null;
  if (dis !== alan(out) > 0) out.reverse();
  return out;
}
/** Kara parçasını maskeyle böler: içi Türkiye'nin, dışı komşunun. */
function maskeyleBol(p, maske) {
  const cokgen = p.map((h) => h.map((q) => [q.x, q.y]));
  const out = [];
  for (const [sonuc, tr] of [[polygonClipping.intersection(cokgen, maske), true], [polygonClipping.difference(cokgen, maske), false]]) {
    for (const c of sonuc) {
      const [dis, ...delikler] = c.map((h, i) => karoHalkasi(h, i === 0));
      if (dis) out.push({ halkalar: [dis, ...delikler.filter(Boolean)], tr });
    }
  }
  return out;
}

// --- Hangi katmandan ne kalır ---
const adi = (p) => p["name:tr"] ?? p.name;
const KURALLAR = {
  // Göller, barajlar, nehirler; deniz yakında kıyıyı OpenStreetMap'e göre kesmek için. Kanal, dere, hendek yok.
  // Adı yalnızca göl ve barajların (nehir ad noktaları seyrek ve çoğu yanlış: otel adı gibi).
  water: (p) => (["ocean", "lake", "water", "river", "reservoir"].includes(p.kind)
    ? { kind: p.kind, kind_detail: p.kind_detail, name: p.kind === "ocean" || p.kind === "river" || p.kind_detail === "river" ? undefined : adi(p), min_zoom: p.min_zoom } : null),
  // Otoyol, devlet ve il yolları. Bağlantı kolları, köy yolları, havalimanı içi yollar yok.
  roads: (p) => ((p.kind === "highway" || (p.kind === "major_road" && ["trunk", "primary", "secondary"].includes(p.kind_detail))) && !p.is_link
    ? { kind: p.kind, kind_detail: p.kind_detail, min_zoom: p.min_zoom } : null),
  // Kasaba ve köy adları (şehir ve ilçe adlarını sitenin kendi etiketleri yazıyor).
  places: (p) => (p.kind === "locality" && adi(p) ? { kind_detail: p.kind_detail, name: adi(p), population_rank: p.population_rank, min_zoom: p.min_zoom } : null),
  // Yerleşim alanları ve korunan alanlar. Orman, tarla, çalılık yok: haritayı kalabalıklaştırır, dosyanın yarısı.
  landuse: (p) => (["residential", "national_park", "nature_reserve", "protected_area"].includes(p.kind) ? { kind: p.kind } : null),
};
const temiz = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== ""));

// --- 1) Türkiye'ye değen karoları Protomaps'ten indir ---
const gecici = mkdtempSync(join(tmpdir(), "ayrintilar-"));
const bolge = join(gecici, "turkiye.geojson");
const ham = join(gecici, "ham.pmtiles");
const mbtiles = join(gecici, "ayrintilar.mbtiles");
writeFileSync(bolge, JSON.stringify({ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: turkiye.map((p) => p.halkalar) } }));
try {
  execFileSync(PMTILES, ["extract", KAYNAK, ham, `--region=${bolge}`, `--minzoom=${EN_AZ_ZOOM}`, `--maxzoom=${EN_COK_ZOOM}`, "--quiet"], { stdio: "inherit" });

  // --- 2) Her karoyu ayıkla, MBTiles'a yaz ---
  const fd = openSync(ham, "r");
  const arsiv = new PMTiles({
    getKey: () => ham,
    getBytes: async (bas, uzunluk) => {
      const b = Buffer.alloc(uzunluk);
      readSync(fd, b, 0, uzunluk, bas);
      return { data: b.buffer.slice(b.byteOffset, b.byteOffset + uzunluk) };
    },
  });
  const baslik = await arsiv.getHeader();
  const kaynakTarihi = (await arsiv.getMetadata())["planetiler:osm:osmosisreplicationtime"] ?? "bilinmiyor";
  const db = new DatabaseSync(mbtiles);
  db.exec("CREATE TABLE metadata (name text, value text); CREATE TABLE tiles (zoom_level integer, tile_column integer, tile_row integer, tile_data blob);");
  const ekle = db.prepare("INSERT INTO tiles VALUES (?, ?, ?, ?)");
  const sayim = { karo: 0, turkiye: 0, komsu: 0, bolunen: 0, adAtildi: 0 };
  for (let z = baslik.minZoom; z <= baslik.maxZoom; z++) {
    const n = 2 ** z;
    const [x0, y0] = karoya(z, 0, 0, baslik.minLon, baslik.maxLat, 1).map(Math.floor);
    const [x1, y1] = karoya(z, 0, 0, baslik.maxLon, baslik.minLat, 1).map(Math.floor);
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= Math.min(y1, n - 1); y++) {
        const yanit = await arsiv.getZxy(z, x, y);
        if (!yanit) continue;
        const t = new VectorTile(new Pbf(new Uint8Array(yanit.data)));
        const katmanlar = {};

        // Kara parçaları: Türkiye'nin mi komşunun mu?
        const karalar = [];
        const ek = t.layers.earth;
        if (ek) {
          const karoda = (noktalar) => noktalar.map(([lon, lat]) => karoya(z, x, y, lon, lat, ek.extent))
            .filter(([px, py]) => px >= -64 && py >= -64 && px <= ek.extent + 64 && py <= ek.extent + 64);
          const sinir = karoda(sinirNoktalari);
          const kosu = karoda(sinirKosusu);
          let maske = null;
          for (let i = 0; i < ek.length; i++) {
            const f = ek.feature(i);
            if (f.type !== 3) continue;
            for (const p of parcala(f.loadGeometry())) {
              const [lx, ly] = polylabel(p.map((h) => h.map((q) => [q.x, q.y])), 4);
              const tr = sinir.some(([px, py]) => parcadaXY(px, py, p)) || turkiyeninMi(...dereceye(z, x, y, lx, ly, ek.extent));
              // Kara sınırını içeren kıta parçası sınır boyunca bölünür.
              const bolunecek = tr && kosu.some(([px, py]) => parcadaXY(px, py, p));
              for (const parca of bolunecek ? maskeyleBol(p, (maske ??= karodakiMaske(z, x, y, ek.extent))) : [{ halkalar: p, tr }]) {
                sayim[parca.tr ? "turkiye" : "komsu"]++;
                karalar.push(parca);
              }
              if (bolunecek) sayim.bolunen++;
            }
          }
          const nesneler = karalar.map((p) => ({ type: 3, properties: { kind: p.tr ? "tr" : "komsu" }, loadGeometry: () => p.halkalar }));
          if (nesneler.length) katmanlar.earth = { name: "earth", version: 2, extent: ek.extent, length: nesneler.length, feature: (i) => nesneler[i] };
        }
        const yabancilar = karalar.filter((p) => !p.tr);

        for (const [ad, kural] of Object.entries(KURALLAR)) {
          const k = t.layers[ad];
          if (!k) continue;
          const nesneler = [];
          for (let i = 0; i < k.length; i++) {
            const f = k.feature(i);
            const ozellik = kural(f.properties);
            if (!ozellik) continue;
            if (ozellik.name && f.type !== 1) delete ozellik.name;
            if (ozellik.name) {
              // Ad noktası (yer ya da su adı): yalnızca Türkiye'dekiler.
              const [[nokta]] = f.loadGeometry();
              const [lon, lat] = dereceye(z, x, y, nokta.x, nokta.y, k.extent);
              const parca = karalar.find((p) => parcadaXY(nokta.x, nokta.y, p.halkalar));
              const tr = !yabanciAd(f.properties.name) && (!parca || parca.tr) && turkiyeninMi(lon, lat);
              if (!tr || (ad === "places" && bizdeVar(ozellik.name, lon, lat))) { sayim.adAtildi++; continue; }
            } else if (ad === "places" || (ad === "water" && f.type === 1)) {
              continue; // adsız yer ya da su noktası haritada bir şey göstermez
            } else if (yabancilar.length) {
              // Bütün noktaları komşu kara parçalarındaysa (ör. Kos'taki yollar) atılır.
              const g = f.loadGeometry().flat();
              const adim = Math.max(1, Math.floor(g.length / 12));
              let hepsiKomsuda = true;
              for (let j = 0; j < g.length && hepsiKomsuda; j += adim) if (!yabancilar.some((p) => parcadaXY(g[j].x, g[j].y, p.halkalar))) hepsiKomsuda = false;
              if (hepsiKomsuda) continue;
            }
            nesneler.push({ id: f.id, type: f.type, properties: temiz(ozellik), loadGeometry: () => f.loadGeometry() });
          }
          if (nesneler.length) katmanlar[ad] = { name: ad, version: 2, extent: k.extent, length: nesneler.length, feature: (i) => nesneler[i] };
        }
        if (!Object.keys(katmanlar).length) continue;
        ekle.run(z, x, n - 1 - y, gzipSync(vtpbf({ layers: katmanlar }), { level: 9 }));
        sayim.karo++;
      }
    }
  }
  const ust = {
    name: "Türkiye harita ayrıntıları", format: "pbf", type: "baselayer",
    minzoom: String(baslik.minZoom), maxzoom: String(baslik.maxZoom),
    bounds: [baslik.minLon, baslik.minLat, baslik.maxLon, baslik.maxLat].map((d) => d.toFixed(4)).join(","),
    attribution: "© OpenStreetMap katkıda bulunanlar, Protomaps",
    description: `OpenStreetMap verisinin tarihi: ${kaynakTarihi}`,
    json: JSON.stringify({ vector_layers: ["earth", ...Object.keys(KURALLAR)].map((id) => ({ id, fields: {} })) }),
  };
  const yaz = db.prepare("INSERT INTO metadata VALUES (?, ?)");
  for (const [k, v] of Object.entries(ust)) yaz.run(k, v);
  db.close();

  // --- 3) Tek dosya: PMTiles (aynı karolar bir kez yazılır, dizin sıkıştırılır) ---
  rmSync(CIKTI, { force: true });
  execFileSync(PMTILES, ["convert", mbtiles, CIKTI, "--quiet"], { stdio: "inherit" });
  console.log(`${sayim.karo} karo; kara parçaları: ${sayim.turkiye} Türkiye, ${sayim.komsu} komşu (${sayim.bolunen} parça sınırdan bölündü); ${sayim.adAtildi} yer ve su adı atıldı.`);
  console.log(`${CIKTI}: ${(statSync(CIKTI).size / 1e6).toFixed(1)} MB, OpenStreetMap verisinin tarihi ${kaynakTarihi}`);
} finally {
  rmSync(gecici, { recursive: true, force: true });
}
