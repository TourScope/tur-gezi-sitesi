import type { ExpressionSpecification, MapOptions, StyleSpecification } from "maplibre-gl";
import { rotaCizgileri, rotaDuraklari, yerNoktalari, type HaritaVerisi } from "@/lib/harita-verisi";

/**
 * Harita sadece Türkiye'yi çizer: dışarıdan harita servisi (altlık) kullanılmaz. Bütün çizim
 * public/harita/iller.topo.json içindeki il sınırlarından yapılır; il ve ilçe adları ayrı bir katmanda
 * (tur-haritasi.tsx) sitenin yazı tipiyle yazılır.
 */

/** Sitenin renkleri (globals.css ile aynı). */
const RENK = {
  zemin: "#eceae3",
  golge: "#16202e",
  murekkep: "#16202e",
  turuncu: "#b84a17",
  beyaz: "#ffffff",
};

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

/** İller, bölge renkleri, sınırlar, tur rotaları ve gezilecek yerler. */
export function haritaStiliniKur(veri: HaritaVerisi): StyleSpecification {
  return {
    version: 8,
    sources: {
      iller: { type: "geojson", data: veri.iller, promoteId: "kod" },
      "il-sinirlari": { type: "geojson", data: veri.ilSinirlari },
      "bolge-sinirlari": { type: "geojson", data: veri.bolgeSinirlari },
      "ulke-siniri": { type: "geojson", data: veri.ulkeSiniri },
      "secim-siniri": { type: "geojson", data: { type: "FeatureCollection", features: [] } },
      rotalar: { type: "geojson", data: rotaCizgileri },
      duraklar: { type: "geojson", data: rotaDuraklari },
      yerler: { type: "geojson", data: yerNoktalari },
    },
    layers: [
      { id: "zemin", type: "background", paint: { "background-color": RENK.zemin } },
      // Haritanın altına hafif bir gölge: Türkiye kâğıttan kesilmiş gibi zeminden ayrılır.
      {
        id: "golge",
        type: "fill",
        source: "iller",
        paint: { "fill-color": RENK.golge, "fill-opacity": 0.07, "fill-translate": [3, 5] },
      },
      { id: "kara", type: "fill", source: "iller", paint: { "fill-color": RENK.beyaz } },
      {
        id: "il-dolgu",
        type: "fill",
        source: "iller",
        paint: {
          "fill-color": ["get", "renk"],
          "fill-opacity": [
            "case",
            ["boolean", ["feature-state", "uzerinde"], false],
            0.85,
            ["boolean", ["feature-state", "secili"], false],
            0.72,
            ["boolean", ["feature-state", "soluk"], false],
            0.16,
            0.55,
          ],
        },
      },
      {
        id: "il-sinir",
        type: "line",
        source: "il-sinirlari",
        layout: { "line-join": "round" },
        paint: {
          "line-color": RENK.beyaz,
          "line-opacity": 0.95,
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.6, 7, 1.3, 10, 2.2],
        },
      },
      {
        id: "bolge-sinir",
        type: "line",
        source: "bolge-sinirlari",
        layout: { "line-join": "round" },
        paint: {
          "line-color": RENK.beyaz,
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 2, 7, 3.4, 10, 5],
        },
      },
      {
        id: "ulke-sinir",
        type: "line",
        source: "ulke-siniri",
        layout: { "line-join": "round" },
        paint: {
          "line-color": RENK.murekkep,
          "line-opacity": 0.35,
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.7, 8, 1.4],
        },
      },
      {
        id: "secim-cizgi",
        type: "line",
        source: "secim-siniri",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": RENK.murekkep, "line-width": ["interpolate", ["linear"], ["zoom"], 5, 2, 9, 3.2] },
      },
      {
        id: "rota-zemin",
        type: "line",
        source: "rotalar",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": RENK.beyaz, "line-width": 6.5, "line-opacity": 0.95 },
      },
      {
        id: "rota-cizgi",
        type: "line",
        source: "rotalar",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": RENK.murekkep, "line-width": 2.6 },
      },
      {
        id: "rota-durak",
        type: "circle",
        source: "duraklar",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 2.8, 9, 5],
          "circle-color": RENK.beyaz,
          "circle-stroke-color": RENK.murekkep,
          "circle-stroke-width": 1.7,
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
 * Rota çizgilerinin görünürlüğü: `gizliler` hiç görünmez (filtreye uymuyor), `soluklar` soluk,
 * diğerleri tam görünür.
 */
export function rotaGorunurlugu(gizliler: string[], soluklar: string[], tam: number): ExpressionSpecification {
  return [
    "case",
    ["in", ["get", "slug"], ["literal", gizliler]],
    0,
    ["in", ["get", "slug"], ["literal", soluklar]],
    tam * 0.2,
    tam,
  ];
}
