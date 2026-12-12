// Küçük SVG Türkiye haritalarının (src/components/harita/turkiye-haritasi.tsx: kartlardaki rota haritaları, yer
// kutuları, ana sayfa) Türkiye çizimini, kartlarda üstüne çizilen il sınırlarını ve çevresine konan komşu ülkeleri
// çıkarır. Hepsi büyük haritanın dosyalarından gelir, küçük haritalar büyük haritayla aynı kıyıları ve sınırları gösterir:
//   public/harita/iller.topo.json   Türkiye ve il sınırları
//   public/harita/komsular.json     komşu ülkeler (Natural Earth 1:10m, Türkiye görüşü; scripts/komsulari-cikar.mjs)
//
// Kullanım (büyük haritanın bu iki dosyası değişince yeniden çalıştırılır, sonuçlar depoya eklenir):
//   node scripts/kucuk-harita-cevresi.mjs
// Sonuç:
//   src/lib/turkiye-siniri.ts                 TURKIYE_PATH: her sayfada bir kez bulunan Türkiye çizimi (turkiye-sprite.tsx)
//   public/harita/kucuk-harita-cevresi.svg    il sınırları, komşu ülkeler ve aralarındaki sınırlar; kartlar bu dosyayı
//                                             <use> ile kullanır, tarayıcı bir kez indirir. Gelmezse kartta deniz ve
//                                             Türkiye kalır.
//
// İller ve komşular aynı topolojide sadeleştirilir: Türkiye'nin kara sınırı iki dosyada nokta nokta aynı, arada
// boşluk ya da taşma olmaz; il sınırları da kıyıya ve sınıra tam değer. Kart haritası Türkiye'nin kutusundan
// (0..MAP_WIDTH, 0..MAP_HEIGHT) daha uzun olabilir: 4:3 kartta Türkiye'nin tamamı enine sığınca üstte ve altta
// kutunun dışından 150 birime yakın alan görünür. Komşular o kadar geniş bir kutuya (CEVRE_KUTUSU) kırpılır.
// Sadeleştirme için mapshaper kullanılır (npx ile, büyük haritanın dosyalarını üreten sürüm).

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { feature, merge, mesh } from "topojson-client";

// İzdüşüm turkiye-harita.ts'den okunur: küçük haritadaki her çizim aynı sayılarla yapılır.
const izdusumKaynagi = readFileSync("src/lib/turkiye-harita.ts", "utf8");
const sabit = (ad) => {
  const bulunan = izdusumKaynagi.match(new RegExp(`const ${ad} = ([\\d.]+);`));
  if (!bulunan) throw new Error(`turkiye-harita.ts içinde ${ad} yok`);
  return Number(bulunan[1]);
};
const MAP_WIDTH = sabit("MAP_WIDTH");
const MAP_HEIGHT = sabit("MAP_HEIGHT");
const LON_MIN = sabit("LON_MIN");
const LAT_MAX = sabit("LAT_MAX");
const SCALE = sabit("SCALE");
const RAD = Math.PI / 180;
const mercatorY = (enlem) => Math.log(Math.tan(Math.PI / 4 + (enlem * RAD) / 2)) / RAD;
const enleme = (m) => (2 * Math.atan(Math.exp(m * RAD)) - Math.PI / 2) / RAD;
const izdus = ([boylam, enlem]) => [(boylam - LON_MIN) * SCALE, (mercatorY(LAT_MAX) - mercatorY(enlem)) * SCALE];

/** Komşuların kırpıldığı kutu (harita birimi): Türkiye'nin kutusu, yanlarda 60, üstte 170, altta 175 birim pay. */
const CEVRE_KUTUSU = { x: -60, y: -170, w: MAP_WIDTH + 120, h: MAP_HEIGHT + 345 };
const KUTU = [
  LON_MIN + CEVRE_KUTUSU.x / SCALE,
  enleme(mercatorY(LAT_MAX) - (CEVRE_KUTUSU.y + CEVRE_KUTUSU.h) / SCALE),
  LON_MIN + (CEVRE_KUTUSU.x + CEVRE_KUTUSU.w) / SCALE,
  enleme(mercatorY(LAT_MAX) - CEVRE_KUTUSU.y / SCALE),
].map((sayi) => Number(sayi.toFixed(3)));

/**
 * Sadeleştirme (Douglas-Peucker, metre): çizim gerçek sınırdan en çok bu kadar sapar. Bir harita birimi yaklaşık
 * 1,7 km, kartlarda bir pikselden az. Türkiye ve illerde 3 km (1,8 birim), çerçevedeki komşularda 4 km. Türkiye çizimi
 * her sayfada bulunduğu için nokta sayısı az tutulur: eski 1:50m çizimden küçük ve gerçeğe daha yakın.
 */
const SADELESTIRME = { turkiye: 3000, komsular: 4000 };
/** Bundan küçük adalar çizilmez (km²): kartta bir noktadan farksız. Bozcaada (36 km²) kalır. */
const EN_KUCUK_ADA = 15;

// İki dosyanın noktaları aynı ızgarada (komsulari-cikar.mjs) ama kayan noktalı hesapta son basamakta ayrılabilir.
// Aynı yere düşen noktalar mapshaper'da ortak kenar olsun diye yuvarlanır (ızgara adımı 0,00006°, bu çok daha ince).
const derece = (v) => Math.round(v * 1e7) / 1e7;
const yuvarlaGeo = (geo) => ({
  type: geo.type,
  coordinates:
    geo.type === "Polygon"
      ? geo.coordinates.map((halka) => halka.map(([x, y]) => [derece(x), derece(y)]))
      : geo.coordinates.map((poligon) => poligon.map((halka) => halka.map(([x, y]) => [derece(x), derece(y)]))),
});

const iller = JSON.parse(readFileSync("public/harita/iller.topo.json", "utf8"));
const komsular = JSON.parse(readFileSync("public/harita/komsular.json", "utf8"));
const girdi = {
  type: "FeatureCollection",
  features: [
    ...feature(iller, iller.objects.iller).features.map((il) => ({
      type: "Feature",
      properties: { grup: "TUR" },
      geometry: yuvarlaGeo(il.geometry),
    })),
    ...feature(komsular, komsular.objects.komsular).features.map((ulke, sira) => ({
      type: "Feature",
      properties: { grup: `K${sira}` },
      geometry: yuvarlaGeo(ulke.geometry),
    })),
  ],
};

const gecici = mkdtempSync(join(tmpdir(), "kucuk-cevre-"));
const giris = join(gecici, "girdi.json");
const cikis = join(gecici, "cikis.json");
try {
  writeFileSync(giris, JSON.stringify(girdi));
  execFileSync(
    "npx",
    [
      "--yes",
      "mapshaper@0.8.5",
      "-i",
      giris,
      "name=ulkeler",
      "-clip",
      `bbox=${KUTU.join(",")}`,
      "remove-slivers",
      "-filter-islands",
      `min-area=${EN_KUCUK_ADA}km2`,
      "-simplify",
      "dp",
      "variable",
      `interval=grup == "TUR" ? ${SADELESTIRME.turkiye} : ${SADELESTIRME.komsular}`,
      "keep-shapes",
      "-o",
      cikis,
      "format=topojson",
      "no-quantization",
    ],
    { stdio: ["ignore", "inherit", "inherit"], shell: process.platform === "win32" },
  );

  const topo = JSON.parse(readFileSync(cikis, "utf8"));
  const nesne = topo.objects.ulkeler;
  const turkiyeMi = (g) => g.properties?.grup === "TUR";
  const turkiye = nesne.geometries.filter(turkiyeMi);
  const komsuSayisi = nesne.geometries.length - turkiye.length;
  if (turkiye.length !== iller.objects.iller.geometries.length) throw new Error(`Çıktıda ${turkiye.length} il var`);

  // Bir ondalık: kartta bir pikselin onda birinden ince. Arka arkaya aynı yere düşen noktalar atılır.
  const yuvarla = (v) => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, "").replace(/^-0$/, "0");
  const cizgi = (noktalar, kapali) => {
    const sira = [];
    for (const nokta of noktalar) {
      const q = izdus(nokta).map(yuvarla).join(",");
      if (sira.at(-1) !== q) sira.push(q);
    }
    if (kapali && sira.length > 1 && sira[0] === sira.at(-1)) sira.pop();
    if (sira.length < (kapali ? 3 : 2)) return "";
    return `M${sira.join("L")}${kapali ? "Z" : ""}`;
  };
  const yol = (geo) => {
    switch (geo?.type) {
      case "Polygon":
        return geo.coordinates.map((halka) => cizgi(halka, true)).join("");
      case "MultiPolygon":
        return geo.coordinates.flatMap((poligon) => poligon.map((halka) => cizgi(halka, true))).join("");
      case "LineString":
        return cizgi(geo.coordinates, false);
      case "MultiLineString":
        return geo.coordinates.map((parca) => cizgi(parca, false)).join("");
      default:
        return "";
    }
  };

  // Kontrol: Türkiye ile komşuları ortak kenarları paylaşıyor mu? Paylaşmıyorsa iki çizim arasında boşluk kalır.
  const karaSiniri = mesh(topo, nesne, (a, b) => a !== b && turkiyeMi(a) !== turkiyeMi(b));
  const karaUzunlugu = karaSiniri.coordinates.reduce((toplam, parca) => {
    const noktalar = parca.map(izdus);
    return toplam + noktalar.slice(1).reduce((t, [x, y], i) => t + Math.hypot(x - noktalar[i][0], y - noktalar[i][1]), 0);
  }, 0);
  if (karaUzunlugu < 800) throw new Error(`Türkiye ile komşuları ortak kenar paylaşmıyor (${Math.round(karaUzunlugu)} birim)`);

  const turkiyeYolu = yol(merge(topo, turkiye));
  const ilYolu = yol(mesh(topo, nesne, (a, b) => a !== b && turkiyeMi(a) && turkiyeMi(b)));
  const komsuYolu = nesne.geometries
    .filter((g) => !turkiyeMi(g))
    .map((g) => yol(feature(topo, g).geometry))
    .join("");
  const sinirYolu = yol(mesh(topo, nesne, (a, b) => a !== b && !turkiyeMi(a) && !turkiyeMi(b)));

  writeFileSync(
    "src/lib/turkiye-siniri.ts",
    `// Bu dosya otomatik üretildi: scripts/kucuk-harita-cevresi.mjs, büyük haritanın il sınırlarından (Natural Earth
// 1:10m, kamu malı). Elle düzenleme; gerekirse yeniden üret. İzdüşüm turkiye-harita.ts ile aynı.

/** Türkiye sınırının SVG çizimi. Kara sınırı kart haritalarındaki komşularla (kucuk-harita-cevresi.svg) aynı noktalardan geçer. */
export const TURKIYE_PATH =
  ${JSON.stringify(turkiyeYolu)};

/** Kart haritalarının çevresindeki komşular bu kutuya kırpıldı (harita birimi); deniz de bu kadar çizilir. */
export const CEVRE_KUTUSU = ${JSON.stringify(CEVRE_KUTUSU).replace(/"/g, "").replace(/,/g, ", ").replace(/:/g, ": ")} as const;
`,
  );

  const kutu = [CEVRE_KUTUSU.x, CEVRE_KUTUSU.y, CEVRE_KUTUSU.w, CEVRE_KUTUSU.h].join(" ");
  writeFileSync(
    "public/harita/kucuk-harita-cevresi.svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kutu}">
<!-- Bu dosya otomatik üretildi: scripts/kucuk-harita-cevresi.mjs. Natural Earth (kamu malı) 1:10m sınırları, Türkiye
görüşü. Kart haritaları (turkiye-haritasi.tsx) bu çizimleri <use href="...#komsu-ulkeler"> ile kullanır; renkleri
oradan gelir. -->
<defs>
<path id="il-sinirlari" fill="none" vector-effect="non-scaling-stroke" d="${ilYolu}"/>
<path id="komsu-ulkeler" d="${komsuYolu}"/>
<path id="komsu-sinirlari" fill="none" vector-effect="non-scaling-stroke" d="${sinirYolu}"/>
</defs>
</svg>
`,
  );

  const kb = (metin) => (metin.length / 1024).toFixed(1);
  console.log(
    `Kutu ${KUTU.join(", ")}: ${komsuSayisi} komşu, ortak kara sınırı ${Math.round(karaUzunlugu)} birim. ` +
      `Türkiye ${kb(turkiyeYolu)} KB; il sınırları ${kb(ilYolu)} KB, komşular ${kb(komsuYolu)} KB, ` +
      `aralarındaki sınırlar ${kb(sinirYolu)} KB`,
  );
} finally {
  rmSync(gecici, { recursive: true, force: true });
}
