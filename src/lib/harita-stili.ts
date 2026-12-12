import type { FeatureCollection } from "geojson";
import type { ExpressionSpecification, MapOptions, StyleSpecification } from "maplibre-gl";
import { haritaZemini } from "@/lib/harita-renkleri";
import { cssRengi } from "@/lib/tasarim-renkleri";
import { rotaCizgileri, rotaDuraklari, yerNoktalari, type HaritaVerisi, type Komsular } from "@/lib/harita-verisi";

/**
 * Dışarıdan harita servisi (altlık) kullanılmaz: deniz zemin rengi, komşu ülkeler public/harita/komsular.json,
 * Türkiye ve iller public/harita/iller.topo.json dosyasından çizilir. İl ve ilçe adları ayrı bir katmanda
 * (tur-haritasi.tsx) sitenin yazı tipiyle yazılır.
 *
 * Zemin sakin, renk yalnızca veride (rota çizgisi, fiyat etiketi): Emre'nin seçtiği "Sade, denizler ve
 * komşularla" yönü, renkler proje dosyalarındaki turla-tasarim/harita-yonleri/tarif.md'de.
 */

/** Renkler globals.css'ten çalışırken okunur (docs/TASARIM.md); haritanın kurulduğu anda bir kez. */
function renkler() {
  return {
    ...haritaZemini(),
    /** Seçili il ya da bölgenin dışı bu renkle hafifçe koyulaşır. */
    soluk: cssRengi("ink"),
    murekkep: cssRengi("ink"),
    marka: cssRengi("brand"),
    markaAcik: cssRengi("brand-soft"),
    turuncu: cssRengi("harita-yer"),
    /** Rota çizgilerinin altındaki kenar: her zeminde okunsun diye beyaz. */
    beyaz: "#ffffff",
  };
}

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
export function haritaStiliniKur(veri: HaritaVerisi, komsular: Komsular | null): StyleSpecification {
  const RENK = renkler();
  return {
    version: 8,
    sources: {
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
      { id: "kara", type: "fill", source: "iller", paint: { "fill-color": RENK.kara } },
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
        paint: { "line-color": RENK.ulkeSiniri, "line-width": ["interpolate", ["linear"], ["zoom"], 5, 1, 9, 1.5] },
      },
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
    ],
  };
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
