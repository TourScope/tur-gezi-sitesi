import type { FeatureCollection } from "geojson";
import type { ExpressionSpecification, LayerSpecification, MapOptions, StyleSpecification } from "maplibre-gl";
import type { Ayrinti } from "@/lib/harita-ayrintilari";
import { haritaZemini } from "@/lib/harita-renkleri";
import { cssRengi } from "@/lib/tasarim-renkleri";
import {
  karaSiniri,
  rotaCizgileri,
  rotaDuraklari,
  yerNoktalari,
  type HaritaVerisi,
  type Komsular,
} from "@/lib/harita-verisi";

/**
 * Dışarıdan harita servisi (altlık) kullanılmaz: deniz zemin rengi, komşu ülkeler public/harita/komsular.json,
 * Türkiye ve iller public/harita/iller.topo.json dosyasından çizilir. İl ve ilçe adları ayrı bir katmanda
 * (tur-haritasi.tsx) sitenin yazı tipiyle yazılır. Turlar haritasında yakınlaşınca OpenStreetMap ayrıntıları da
 * belirir (yollar, göller, kasaba ve köy adları; public/harita/ayrintilar.pmtiles, bkz. harita-ayrintilari.ts).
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
    anaYol: cssRengi("harita-anayol"),
    yol: cssRengi("harita-yol"),
    yerlesim: cssRengi("harita-yerlesim"),
    korunan: cssRengi("harita-korunan"),
    nehir: cssRengi("harita-nehir"),
    yazi: cssRengi("harita-yazi"),
    suYazi: cssRengi("harita-su-yazi"),
  };
}

type Renkler = ReturnType<typeof renkler>;

const bos = (): FeatureCollection => ({ type: "FeatureCollection", features: [] });

/** `z0` yakınlığında görünmez, `z1`'de tam (`son`) görünür. Ayrıntılar yakınlaştıkça yavaşça belirir. */
const belir = (z0: number, z1: number, son = 1): ExpressionSpecification => [
  "interpolate",
  ["linear"],
  ["zoom"],
  z0,
  0,
  z1,
  son,
];

/**
 * OpenStreetMap ayrıntı katmanları; haritanın kendi katmanlarının arasına girerler. Uzaktan bakınca yalnızca göller
 * görünür, harita Türkiye'nin kendi çizimiyle kalır. Yakınlık 7–8'den sonra kıyılar OpenStreetMap'ten çizilir (kaba
 * dış çizgi gizlenir, komşularla kara sınırı kalır); ana yollar, nehirler, yerleşim ve korunan alanlar belirir.
 * Kasaba adları 8'den, köy adları ve öbür yollar 9,5'tan sonra.
 */
function ayrintiKatmanlari(RENK: Renkler) {
  const kaynak = { source: "ayrinti" } as const;
  /** Komşu kara parçaları (Meis, Kos, Sakız...) OpenStreetMap kıyısıyla: Türkiye karasının altında kalır. */
  const komsuKarasi: LayerSpecification[] = [
    {
      id: "a-kara-komsu",
      type: "fill",
      ...kaynak,
      "source-layer": "earth",
      minzoom: 7,
      filter: ["==", ["get", "kind"], "komsu"],
      paint: { "fill-color": RENK.komsu, "fill-opacity": belir(7, 8) },
    },
  ];
  /** Türkiye karası üstünde, seçim gölgesinin altında. */
  const karaUstu: LayerSpecification[] = [
    {
      id: "a-kara-tr",
      type: "fill",
      ...kaynak,
      "source-layer": "earth",
      minzoom: 7,
      filter: ["==", ["get", "kind"], "tr"],
      paint: { "fill-color": RENK.kara, "fill-opacity": belir(7, 8) },
    },
    {
      id: "a-yerlesim",
      type: "fill",
      ...kaynak,
      "source-layer": "landuse",
      minzoom: 7.5,
      filter: ["==", ["get", "kind"], "residential"],
      paint: { "fill-color": RENK.yerlesim, "fill-opacity": belir(7.5, 8.5) },
    },
    {
      id: "a-korunan",
      type: "fill",
      ...kaynak,
      "source-layer": "landuse",
      minzoom: 7,
      filter: ["!=", ["get", "kind"], "residential"],
      paint: { "fill-color": RENK.korunan, "fill-opacity": belir(7, 8, 0.7) },
    },
    {
      id: "a-su",
      type: "fill",
      ...kaynak,
      "source-layer": "water",
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["!=", ["get", "kind"], "ocean"]],
      paint: { "fill-color": RENK.deniz },
    },
    {
      id: "a-nehir",
      type: "line",
      ...kaynak,
      "source-layer": "water",
      minzoom: 7.5,
      filter: ["==", ["geometry-type"], "LineString"],
      paint: {
        "line-color": RENK.nehir,
        "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.6, 11, 1.4],
        "line-opacity": belir(7.5, 8.5),
      },
    },
    {
      id: "a-yol",
      type: "line",
      ...kaynak,
      "source-layer": "roads",
      minzoom: 9.5,
      filter: ["==", ["get", "kind_detail"], "secondary"],
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": RENK.yol,
        "line-width": ["interpolate", ["linear"], ["zoom"], 9.5, 0.6, 11, 1.6],
        "line-opacity": belir(9.5, 10.5),
      },
    },
    {
      id: "a-anayol",
      type: "line",
      ...kaynak,
      "source-layer": "roads",
      minzoom: 6.5,
      filter: ["!=", ["get", "kind_detail"], "secondary"],
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": RENK.anaYol,
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.5, 0.5, 11, 2.4],
        "line-opacity": belir(6.5, 7.5),
      },
    },
    // Komşu ülkelerin üstü yeniden örtülür: sınırı geçen yol ve nehirler yalnızca Türkiye'de görünür.
    { id: "a-komsu-ortu", type: "fill", source: "komsular", minzoom: 6.5, paint: { "fill-color": RENK.komsu } },
    {
      id: "a-komsu-sinir",
      type: "line",
      source: "komsu-sinirlari",
      minzoom: 6.5,
      layout: { "line-join": "round" },
      paint: { "line-color": RENK.komsuSiniri, "line-width": 1.2 },
    },
  ];
  /** Seçim gölgesinin üstünde: gölge yakında kaba kıyıdan denize taşmasın, kıyıyı OpenStreetMap denizi keser. */
  const deniz: LayerSpecification[] = [
    {
      id: "a-deniz",
      type: "fill",
      ...kaynak,
      "source-layer": "water",
      minzoom: 7,
      filter: ["==", ["get", "kind"], "ocean"],
      paint: { "fill-color": RENK.deniz, "fill-opacity": belir(7, 8) },
    },
  ];
  /**
   * Yakında kaba dış çizginin yerine yalnızca komşularla kara sınırı çizilir; kıyıyı OpenStreetMap denizi gösterir.
   * Ada ve koylarda kaba çizgi kıyıdan sapıp denizin ortasında kalmasın diye.
   */
  const sinir: LayerSpecification[] = [
    {
      id: "a-kara-siniri",
      type: "line",
      source: "kara-siniri",
      minzoom: 7,
      layout: { "line-join": "round" },
      paint: { "line-color": RENK.ulkeSiniri, "line-width": 1.5, "line-opacity": belir(7, 8) },
    },
  ];
  /** En üstte: göl, kasaba ve köy adları. Şehir ve ilçe adlarını sitenin kendi etiketleri yazar (tur-haritasi.tsx). */
  const yazilar: LayerSpecification[] = [
    {
      id: "a-su-adi",
      type: "symbol",
      ...kaynak,
      "source-layer": "water",
      minzoom: 7,
      filter: ["all", ["==", ["geometry-type"], "Point"], ["has", "name"]],
      layout: { "text-field": ["get", "name"], "text-font": ["Inter"], "text-size": 11.5, "text-max-width": 7 },
      paint: {
        "text-color": RENK.suYazi,
        "text-halo-color": RENK.deniz,
        "text-halo-width": 1,
        "text-opacity": belir(7, 8),
      },
    },
    {
      id: "a-yer-adi",
      type: "symbol",
      ...kaynak,
      "source-layer": "places",
      minzoom: 8,
      filter: ["any", ["!=", ["get", "kind_detail"], "village"], [">=", ["zoom"], 9.5]],
      layout: {
        "text-field": ["get", "name"],
        "text-font": ["Inter"],
        "text-size": ["match", ["get", "kind_detail"], "city", 13, "town", 12, 11],
        // Nüfusu büyük olan önce yerleşir, yer kalmazsa küçüğü yazılmaz.
        "symbol-sort-key": ["-", 0, ["coalesce", ["get", "population_rank"], 0]],
        "text-padding": 4,
      },
      paint: {
        "text-color": RENK.yazi,
        "text-halo-color": RENK.kara,
        "text-halo-width": 1.4,
        "text-opacity": belir(8, 9),
      },
    },
  ];
  return { komsuKarasi, karaUstu, deniz, sinir, yazilar };
}

const AYRINTISIZ: ReturnType<typeof ayrintiKatmanlari> = {
  komsuKarasi: [],
  karaUstu: [],
  deniz: [],
  sinir: [],
  yazilar: [],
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

/**
 * Deniz, komşu ülkeler, Türkiye ve iller, sınırlar, tur rotaları ve gezilecek yerler. `komsular` yüklenemezse
 * Türkiye denizin ortasında tek başına çizilir. `ayrinti` verilirse yakınlaşınca OpenStreetMap ayrıntıları da belirir.
 */
export function haritaStiliniKur(veri: HaritaVerisi, komsular: Komsular | null, ayrinti?: Ayrinti): StyleSpecification {
  const RENK = renkler();
  const ak = ayrinti ? ayrintiKatmanlari(RENK) : AYRINTISIZ;
  return {
    version: 8,
    ...(ayrinti && ayrinti.yazi.length > 0 ? { "font-faces": { Inter: ayrinti.yazi } } : {}),
    sources: {
      ...(ayrinti
        ? {
            ayrinti: { type: "vector" as const, url: ayrinti.url },
            "kara-siniri": { type: "geojson" as const, data: karaSiniri(veri.ulkeSiniri, komsular) },
          }
        : {}),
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
      ...ak.komsuKarasi,
      { id: "kara", type: "fill", source: "iller", paint: { "fill-color": RENK.kara } },
      ...ak.karaUstu,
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
          // Ayrıntılar açılınca kaba dış çizgi kaybolur, yerini a-kara-siniri alır.
          ...(ayrinti ? { "line-opacity": ["interpolate", ["linear"], ["zoom"], 7, 1, 8, 0] as ExpressionSpecification } : {}),
        },
      },
      ...ak.sinir,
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
      ...ak.yazilar,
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
