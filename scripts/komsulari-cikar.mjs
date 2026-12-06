// Haritada Türkiye'nin çevresinde çerçeve olarak çizilen komşu ülkeleri ve denizlerin kıyısını
// Natural Earth ülke sınırlarından çıkarır.
//
// Kullanım (bir kez çalıştırılır, sonuç depoya eklenir):
//   node scripts/komsulari-cikar.mjs <klasör>/ne_10m_admin_0_countries_tur.geojson
// Girdi Natural Earth'ün 1:10m ülke sınırlarının "Türkiye görüşü" (kamu malı):
//   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries_tur.geojson
// Sonuç: public/harita/komsular.json (TopoJSON, tek nesne: "komsular"; ülke adı tutulmaz)
//
// Neden 1:10m: il sınırları (iller.topo.json) da Natural Earth 1:10m'den geliyor, iki dosyada Türkiye'nin
// kara sınırı aynı noktalardan geçiyor. Komşuların Türkiye'ye değen kenarı hiç sadeleştirilmez ve il
// dosyasıyla aynı ızgaraya yuvarlanır; en çok yakınlaşınca bile arada boşluk ya da taşma olmaz. Geri kalan
// kıyılar ve sınırlar sadeleştirilir (Türkiye'ye yakın ülkeler daha az). 1:50m dosyasının Türkiye görüşü yok.
//
// Kıbrıs adası (Kıbrıs, KKTC ve iki İngiliz üssü) tek parça yapılır, içinde sınır çizgisi kalmaz.
// Sadeleştirme için mapshaper kullanılır (npx ile, bu sürüm iller.topo.json'u üreten sürümle aynı).

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { feature, mesh, quantize } from "topojson-client";

const girdi = process.argv[2];
if (!girdi?.endsWith(".geojson")) {
  console.error("Kullanım: node scripts/komsulari-cikar.mjs <klasör>/ne_10m_admin_0_countries_tur.geojson");
  process.exit(1);
}

/**
 * Haritanın gösterebileceği en geniş alan: [batı, güney, doğu, kuzey]. Haritaların maxBounds'u bununla aynı
 * (src/lib/harita-verisi.ts, KOMSU_KUTUSU), harita bu kutunun dışını hiç göstermez. Telefonda Türkiye ekranı
 * enine doldururken üstte ve altta görünen alanı da kapsar.
 */
const KUTU = [16.5, 22, 54, 53];

/** Kıbrıs adasındaki parçalar (Natural Earth ADM0_A3 kodları): tek parça çizilir. */
const KIBRIS = ["CYP", "CYN", "ESB", "WSB"];

/** Türkiye'ye komşu ya da kıyısından görünen ülkeler daha ayrıntılı kalır (adalar, kıyılar). */
const YAKIN = ["GRC", "CYP", "BGR", "GEO", "ARM", "AZE", "IRN", "IRQ", "SYR"];

/** Çıkarılabilecek noktaların ne kadarı kalsın: Türkiye sınırında hepsi, yakın ülkelerde yarıya yakını, uzaklarda azı. */
const SADELESTIRME = `grup == 'TUR' ? '100%' : ${JSON.stringify(YAKIN)}.indexOf(grup) > -1 ? '45%' : '12%'`;

const gecici = mkdtempSync(join(tmpdir(), "komsular-"));
const ara = join(gecici, "komsular.json");
try {
  execFileSync(
    "npx",
    [
      "--yes",
      "mapshaper@0.8.5",
      "-i",
      girdi,
      "-filter-fields",
      "ADM0_A3",
      "-clip",
      `bbox=${KUTU.join(",")}`,
      "remove-slivers",
      "-each",
      `grup = ${JSON.stringify(KIBRIS)}.indexOf(ADM0_A3) > -1 ? 'CYP' : ADM0_A3`,
      "-dissolve",
      "grup",
      "-simplify",
      "variable",
      `percentage=${SADELESTIRME}`,
      "keep-shapes",
      "-filter",
      "grup != 'TUR'",
      "-rename-layers",
      "komsular",
      "-o",
      ara,
      "format=topojson",
      "no-quantization",
    ],
    { stdio: ["ignore", "inherit", "inherit"], shell: process.platform === "win32" },
  );

  // İl dosyasının ızgarasına yuvarla: aynı ölçek, başlangıç noktası tam adım kadar kaydırılmış. Böylece
  // Türkiye sınırındaki her nokta iki dosyada birebir aynı sayıya düşer.
  const iller = JSON.parse(readFileSync("public/harita/iller.topo.json", "utf8"));
  const [olcekX, olcekY] = iller.transform.scale;
  const [baslaX, baslaY] = iller.transform.translate;
  const topo = JSON.parse(readFileSync(ara, "utf8"));
  const sonuc = quantize(topo, {
    scale: [olcekX, olcekY],
    translate: [
      baslaX - Math.ceil((baslaX - KUTU[0]) / olcekX) * olcekX,
      baslaY - Math.ceil((baslaY - KUTU[1]) / olcekY) * olcekY,
    ],
  });
  for (const geometri of sonuc.objects.komsular.geometries) delete geometri.properties;

  // Kontrol: Türkiye'nin kara sınırındaki noktalar komşu dosyasında da var mı?
  const turkiye = new Set(
    mesh(iller, iller.objects.iller, (a, b) => a === b)
      .coordinates.flat()
      .map(([x, y]) => `${x.toFixed(6)},${y.toFixed(6)}`),
  );
  let ortak = 0;
  let toplam = 0;
  for (const ulke of feature(sonuc, sonuc.objects.komsular).features) {
    const halkalar = ulke.geometry.type === "Polygon" ? ulke.geometry.coordinates : ulke.geometry.coordinates.flat();
    for (const halka of halkalar) {
      for (const [x, y] of halka) {
        toplam++;
        if (turkiye.has(`${x.toFixed(6)},${y.toFixed(6)}`)) ortak++;
      }
    }
  }
  if (ortak < 800) throw new Error(`Türkiye sınırı komşu dosyasında eksik: yalnızca ${ortak} ortak nokta`);

  writeFileSync("public/harita/komsular.json", JSON.stringify(sonuc));
  const boyut = statSync("public/harita/komsular.json").size;
  console.log(
    `${sonuc.objects.komsular.geometries.length} ülke, ${toplam} nokta (${ortak} tanesi Türkiye sınırında), ` +
      `public/harita/komsular.json ${Math.round(boyut / 1024)} KB`,
  );
} finally {
  rmSync(gecici, { recursive: true, force: true });
}
