import type { FeatureCollection } from "geojson";
import type { ExpressionSpecification, LayerSpecification, MapOptions, StyleSpecification } from "maplibre-gl";
import { HARITA_ZEMINI } from "@/lib/harita-renkleri";
import { rotaCizgileri, rotaDuraklari, yerNoktalari, type HaritaVerisi, type Komsular } from "@/lib/harita-verisi";

/**
 * Dışarıdan harita servisi (altlık) kullanılmaz: deniz zemin rengi, komşu ülkeler public/harita/komsular.json,
 * Türkiye ve iller public/harita/iller.topo.json dosyasından çizilir. İl ve ilçe adları ayrı bir katmanda
 * (tur-haritasi.tsx) sitenin yazı tipiyle yazılır.
 *
 * Zemin sakin, renk yalnızca veride (rota çizgisi, fiyat etiketi): Emre'nin seçtiği "Sade, denizler ve
 * komşularla" yönü, renkler proje dosyalarındaki turla-tasarim/harita-yonleri/tarif.md'de.
 */

const RENK = {
  ...HARITA_ZEMINI,
  /** Seçili il ya da bölgenin dışı bu renkle hafifçe koyulaşır. */
  soluk: "#16202e",
  murekkep: "#16202e",
  /** Sitenin marka renkleri (globals.css: brand, brand-soft). */
  marka: "#0d7666",
  markaAcik: "#e3f1ee",
  turuncu: "#b84a17",
  beyaz: "#ffffff",
};

const bos = (): FeatureCollection => ({ type: "FeatureCollection", features: [] });

/** MapLibre'nin kendi düğme ve uyarı metinleri. */
export const TURKCE_METINLER: MapOptions["locale"] = {
  "AttributionControl.ToggleAttribution": "Harita kaynaklarını göster ya da gizle",
  "AttributionControl.MapFeedback": "Harita hakkında geri bildirim",
  "CooperativeGesturesHandler.WindowsHelpText": "Yakınlaştırmak için Ctrl tuşunu basılı tutup kaydır",
  "CooperativeGesturesHandler.MacHelpText": "Yakınlaştırmak için ⌘ tuşunu basılı tutup kaydır",
  "CooperativeGesturesHandler.MobileHelpText": "Haritayı kaydırmak için iki parmağını kullan",
  "FullscreenControl.Enter": "Tam ekran",
  "FullscreenControl.Exit": "Tam ekrandan çık",
  "Map.Title": "Türkiye haritası",
  "Marker.Title": "Harita işareti",
  "NavigationControl.ResetBearing": "Kuzeyi yukarı al",
  "NavigationControl.ZoomIn": "Yakınlaştır",
  "NavigationControl.ZoomOut": "Uzaklaştır",
  "Popup.Close": "Kapat",
};

/**
 * Deniz, komşu ülkeler, Türkiye ve iller, sınırlar, tur rotaları ve gezilecek yerler. `komsular` yüklenemezse
 * Türkiye denizin ortasında tek başına çizilir.
 */
/** DENEME (PR'sız hazırlık): yakınlaşınca OpenStreetMap ayrıntıları. Renkler geçici, tasarım PR'ından sonra tokenlara geçecek. */
export type Ayrinti = { url: string; yazi: { url: string; "unicode-range"?: string[] }[] };

const A = { yol: "#e4dccb", anaYol: "#d6c8ab", yerlesim: "#f1ebdf", korunan: "#e3ead8", nehir: "#c3d5db", yazi: "#5b6472" };
const belir = (z0: number, z1: number, son = 1): ExpressionSpecification => ["interpolate", ["linear"], ["zoom"], z0, 0, z1, son];

function ayrintiKatmanlari() {
  const k = { source: "ayrinti" } as const;
  const altKomsu: LayerSpecification[] = [
    // OpenStreetMap kıyısı: komşu adalar ve kıyılar (Natural Earth'ten ayrıntılı), komşu rengiyle.
    { id: "a-kara-komsu", type: "fill", ...k, "source-layer": "earth", minzoom: 7, filter: ["==", ["get", "kind"], "komsu"], paint: { "fill-color": RENK.komsu, "fill-opacity": belir(7, 8) } },
  ];
  const alt: LayerSpecification[] = [
    { id: "a-kara-tr", type: "fill", ...k, "source-layer": "earth", minzoom: 7, filter: ["==", ["get", "kind"], "tr"], paint: { "fill-color": RENK.kara, "fill-opacity": belir(7, 8) } },
    { id: "a-yerlesim", type: "fill", ...k, "source-layer": "landuse", minzoom: 7.5, filter: ["==", ["get", "kind"], "residential"], paint: { "fill-color": A.yerlesim, "fill-opacity": belir(7.5, 8.5) } },
    { id: "a-korunan", type: "fill", ...k, "source-layer": "landuse", minzoom: 7, filter: ["!=", ["get", "kind"], "residential"], paint: { "fill-color": A.korunan, "fill-opacity": belir(7, 8, 0.7) } },
    { id: "a-su", type: "fill", ...k, "source-layer": "water", filter: ["all", ["==", ["geometry-type"], "Polygon"], ["!=", ["get", "kind"], "ocean"]], paint: { "fill-color": RENK.deniz } },
    { id: "a-nehir", type: "line", ...k, "source-layer": "water", minzoom: 7.5, filter: ["==", ["geometry-type"], "LineString"], paint: { "line-color": A.nehir, "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.6, 11, 1.4], "line-opacity": belir(7.5, 8.5) } },
    { id: "a-yol", type: "line", ...k, "source-layer": "roads", minzoom: 9.5, filter: ["==", ["get", "kind_detail"], "secondary"], layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": A.yol, "line-width": ["interpolate", ["linear"], ["zoom"], 9.5, 0.6, 11, 1.6], "line-opacity": belir(9.5, 10.5) } },
    { id: "a-anayol", type: "line", ...k, "source-layer": "roads", minzoom: 6.5, filter: ["!=", ["get", "kind_detail"], "secondary"], layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": A.anaYol, "line-width": ["interpolate", ["linear"], ["zoom"], 6.5, 0.5, 11, 2.4], "line-opacity": belir(6.5, 7.5) } },
    // Komşu ülkelerin üstünü yeniden örter: ayrıntılar yalnızca Türkiye'de görünür.
    { id: "a-komsu-ortu", type: "fill", source: "komsular", minzoom: 6.5, paint: { "fill-color": RENK.komsu } },
    { id: "a-komsu-sinir", type: "line", source: "komsu-sinirlari", minzoom: 6.5, layout: { "line-join": "round" }, paint: { "line-color": RENK.komsuSiniri, "line-width": 1.2 } },
  ];
  // Seçim gölgesinin (il-dolgu) üstünde: yakında kıyıyı OpenStreetMap'e göre keser.
  const deniz: LayerSpecification[] = [
    { id: "a-deniz", type: "fill", ...k, "source-layer": "water", minzoom: 7, filter: ["==", ["get", "kind"], "ocean"], paint: { "fill-color": RENK.deniz, "fill-opacity": belir(7, 8) } },
  ];
  const ust: LayerSpecification[] = [
    { id: "a-su-adi", type: "symbol", ...k, "source-layer": "water", minzoom: 7, filter: ["all", ["==", ["geometry-type"], "Point"], ["has", "name"]], layout: { "text-field": ["get", "name"], "text-font": ["Inter"], "text-size": 11.5, "text-max-width": 7 }, paint: { "text-color": "#4f7480", "text-halo-color": "rgba(255,255,255,0.7)", "text-halo-width": 1, "text-opacity": belir(7, 8) } },
    { id: "a-yer-adi", type: "symbol", ...k, "source-layer": "places", minzoom: 8, filter: ["any", ["!=", ["get", "kind_detail"], "village"], [">=", ["zoom"], 9.5]], layout: { "text-field": ["get", "name"], "text-font": ["Inter"], "text-size": ["match", ["get", "kind_detail"], "city", 13, "town", 12, 11], "symbol-sort-key": ["-", 0, ["coalesce", ["get", "population_rank"], 0]], "text-padding": 4 }, paint: { "text-color": A.yazi, "text-halo-color": "#ffffff", "text-halo-width": 1.4, "text-opacity": belir(8, 9) } },
  ];
  return { altKomsu, alt, deniz, ust };
}

/** Türkiye'nin dış çizgisinden yalnızca komşularla ortak olan kara sınırı (kıyılar yakında OpenStreetMap'ten gelir). */
function karaSiniri(ulke: HaritaVerisi["ulkeSiniri"], komsular: Komsular | null): FeatureCollection {
  if (!komsular) return bos();
  const anahtar = ([x, y]: number[]) => `${x.toFixed(5)},${y.toFixed(5)}`;
  const komsuNoktalari = new Set<string>();
  for (const f of komsular.ulkeler.features) {
    const g = f.geometry;
    const cokgenler = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
    for (const c of cokgenler) for (const h of c) for (const n of h) komsuNoktalari.add(anahtar(n));
  }
  const parcalar: number[][][] = [];
  for (const cizgi of ulke.geometry.coordinates) {
    let parca: number[][] = [];
    for (const n of cizgi) {
      if (komsuNoktalari.has(anahtar(n))) parca.push(n);
      else {
        if (parca.length > 1) parcalar.push(parca);
        parca = [];
      }
    }
    if (parca.length > 1) parcalar.push(parca);
  }
  return { type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: { type: "MultiLineString", coordinates: parcalar } }] };
}

export function haritaStiliniKur(veri: HaritaVerisi, komsular: Komsular | null, ayrinti?: Ayrinti): StyleSpecification {
  const ak = ayrinti ? ayrintiKatmanlari() : { altKomsu: [], alt: [], deniz: [], ust: [] };
  const stil: StyleSpecification = {
    version: 8,
    ...(ayrinti ? { "font-faces": { Inter: ayrinti.yazi } } : {}),
    sources: {
      ...(ayrinti ? { ayrinti: { type: "vector" as const, url: ayrinti.url }, "kara-siniri": { type: "geojson" as const, data: karaSiniri(veri.ulkeSiniri, komsular) } } : {}),
      komsular: { type: "geojson", data: komsular?.ulkeler ?? bos() },
      "komsu-sinirlari": { type: "geojson", data: komsular?.sinirlar ?? bos() },
      iller: { type: "geojson", data: veri.iller, promoteId: "kod" },
      "il-sinirlari": { type: "geojson", data: veri.ilSinirlari },
      "bolge-sinirlari": { type: "geojson", data: veri.bolgeSinirlari },
      "ulke-siniri": { type: "geojson", data: veri.ulkeSiniri },
      "secim-siniri": { type: "geojson", data: bos() },
      rotalar: { type: "geojson", data: rotaCizgileri },
      duraklar: { type: "geojson", data: rotaDuraklari },
      yerler: { type: "geojson", data: yerNoktalari },
    },
    layers: [
      { id: "deniz", type: "background", paint: { "background-color": RENK.deniz } },
      { id: "komsu", type: "fill", source: "komsular", paint: { "fill-color": RENK.komsu } },
      {
        id: "komsu-sinir",
        type: "line",
        source: "komsu-sinirlari",
        layout: { "line-join": "round" },
        paint: { "line-color": RENK.komsuSiniri, "line-width": ["interpolate", ["linear"], ["zoom"], 5, 0.8, 9, 1.2] },
      },
      ...ak.altKomsu,
      { id: "kara", type: "fill", source: "iller", paint: { "fill-color": RENK.kara } },
      ...ak.alt,
      // Bölge dolgusu yok. Üstüne gelinen il marka renginin açığıyla dolar; il ya da bölge seçilince
      // dışında kalan iller hafifçe koyulaşır, seçili yerin çevresinde koyu çizgi durur (secim-cizgi).
      {
        id: "il-dolgu",
        type: "fill",
        source: "iller",
        paint: {
          "fill-color": ["case", ["boolean", ["feature-state", "uzerinde"], false], RENK.markaAcik, RENK.soluk],
          "fill-opacity": [
            "case",
            ["boolean", ["feature-state", "uzerinde"], false],
            1,
            ["boolean", ["feature-state", "soluk"], false],
            0.06,
            0,
          ],
        },
      },
      ...ak.deniz,
      {
        id: "il-sinir",
        type: "line",
        source: "il-sinirlari",
        layout: { "line-join": "round" },
        paint: { "line-color": RENK.ilSiniri, "line-width": ["interpolate", ["linear"], ["zoom"], 5, 0.8, 9, 1.4] },
      },
      {
        id: "bolge-sinir",
        type: "line",
        source: "bolge-sinirlari",
        layout: { "line-join": "round" },
        paint: { "line-color": RENK.bolgeSiniri, "line-width": ["interpolate", ["linear"], ["zoom"], 5, 1.1, 9, 1.8] },
      },
      {
        id: "ulke-sinir",
        type: "line",
        source: "ulke-siniri",
        layout: { "line-join": "round" },
        paint: {
          "line-color": RENK.ulkeSiniri,
          "line-width": ["interpolate", ["linear"], ["zoom"], 5, 1, 9, 1.5],
          ...(ayrinti ? { "line-opacity": ["interpolate", ["linear"], ["zoom"], 7, 1, 8, 0] as ExpressionSpecification } : {}),
        },
      },
      ...(ayrinti
        ? [
            {
              id: "a-kara-siniri",
              type: "line",
              source: "kara-siniri",
              minzoom: 7,
              layout: { "line-join": "round" },
              paint: { "line-color": RENK.ulkeSiniri, "line-width": 1.5, "line-opacity": belir(7, 8) },
            } satisfies LayerSpecification,
          ]
        : []),
      {
        id: "secim-cizgi",
        type: "line",
        source: "secim-siniri",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": RENK.murekkep, "line-width": ["interpolate", ["linear"], ["zoom"], 5, 2, 9, 3.2] },
      },
      // Rotalar marka yeşili, altında beyaz kenar: hangi zeminden geçerse geçsin okunur.
      {
        id: "rota-zemin",
        type: "line",
        source: "rotalar",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": RENK.beyaz, "line-width": 8 },
      },
      {
        id: "rota-cizgi",
        type: "line",
        source: "rotalar",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": RENK.marka, "line-width": 3.6 },
      },
      // Duraklar beyaz içi yeşil kenarlı; turun kalktığı ilk durak içi dolu.
      {
        id: "rota-durak",
        type: "circle",
        source: "duraklar",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 3.4, 9, 5.5],
          "circle-color": ["case", ["boolean", ["get", "ilk"], false], RENK.marka, RENK.beyaz],
          "circle-stroke-color": RENK.marka,
          "circle-stroke-width": 2,
        },
      },
      {
        id: "yer-nokta",
        type: "circle",
        source: "yerler",
        layout: { visibility: "none" },
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 5.5, 9, 8],
          "circle-color": RENK.turuncu,
          "circle-stroke-color": RENK.beyaz,
          "circle-stroke-width": 2,
        },
      },
      // Yer sayfasından gelince seçili yer: "Gezilecek yerler" kapalıyken de görünür, çevresinde hafif bir halka.
      // Hangi yer olduğu filtreyle verilir (tur-haritasi.tsx); başta hiçbiri.
      {
        id: "yer-secili-hale",
        type: "circle",
        source: "yerler",
        filter: ["==", ["get", "slug"], ""],
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 13, 9, 20],
          "circle-color": RENK.turuncu,
          "circle-opacity": 0.22,
        },
      },
      {
        id: "yer-secili",
        type: "circle",
        source: "yerler",
        filter: ["==", ["get", "slug"], ""],
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 7, 9, 10],
          "circle-color": RENK.turuncu,
          "circle-stroke-color": RENK.beyaz,
          "circle-stroke-width": 2.5,
        },
      },
      ...ak.ust,
    ],
  };
  return stil;
}

/**
 * Rota çizgilerinin görünürlüğü: `gizliler` hiç görünmez (filtreye uymuyor), `soluklar` soluk (bir rota
 * vurgulanınca diğerleri %18), diğerleri tam görünür.
 */
export function rotaGorunurlugu(gizliler: string[], soluklar: string[], tam: number): ExpressionSpecification {
  return [
    "case",
    ["in", ["get", "slug"], ["literal", gizliler]],
    0,
    ["in", ["get", "slug"], ["literal", soluklar]],
    tam * 0.18,
    tam,
  ];
}
