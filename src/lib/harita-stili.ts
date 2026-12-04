import type {
  ExpressionSpecification,
  LayerSpecification,
  MapOptions,
  SourceSpecification,
  StyleSpecification,
} from "maplibre-gl";
import { rotaCizgileri, rotaDuraklari, yerNoktalari, type HaritaVerisi } from "@/lib/harita-verisi";

/**
 * Altlık harita: OpenFreeMap "Positron" (OpenStreetMap verisi). Ücretsiz, anahtar ya da üyelik istemiyor,
 * ticari kullanıma açık. Kaynak yazısı (OpenFreeMap, OpenMapTiles, OpenStreetMap) haritanın köşesinde
 * kendiliğinden görünür. Hizmetin bir garantisi olmadığı için ulaşılamazsa harita altlıksız açılır.
 */
export const ALTLIK_STIL_ADRESI = "https://tiles.openfreemap.org/styles/positron";

/** Sitenin renkleri (globals.css ile aynı). */
const RENK = {
  murekkep: "#16202e",
  turuncu: "#b84a17",
  beyaz: "#ffffff",
  kara: "#f2f3f0",
  deniz: "#d5dcdf",
};

/** Altlık haritadaki yer adlarını Türkçe gösterir: varsa Türkçe adı, yoksa yerel adı. */
const TURKCE_AD: ExpressionSpecification = ["coalesce", ["get", "name:tr"], ["get", "name:latin"], ["get", "name"]];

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

/** Altlık haritanın stil dosyasını getirir; 8 saniyede gelmezse ya da ulaşılamazsa null döner. */
export async function altlikStiliniGetir(signal?: AbortSignal): Promise<StyleSpecification | null> {
  const denetleyici = new AbortController();
  const vazgec = () => denetleyici.abort();
  const sayac = setTimeout(vazgec, 8000);
  signal?.addEventListener("abort", vazgec);
  try {
    const yanit = await fetch(ALTLIK_STIL_ADRESI, { signal: denetleyici.signal });
    if (!yanit.ok) return null;
    return (await yanit.json()) as StyleSpecification;
  } catch {
    return null;
  } finally {
    clearTimeout(sayac);
    signal?.removeEventListener("abort", vazgec);
  }
}

/**
 * Altlık haritanın üstüne illeri, bölgeleri, rotaları ve gezilecek yerleri ekler.
 * İl renkleri altlığın kara katmanlarının (şehir alanları, ormanlar) üstüne, yolların ve yazıların altına
 * çizilir. Renklerin üstüne denizin bir kopyası daha çizilir: kıyıyı altlık harita doğru gösterir,
 * il sınırları verisinin kaba kıyı çizgisi denize taşmaz.
 */
export function haritaStiliniKur(altlik: StyleSpecification | null, veri: HaritaVerisi): StyleSpecification {
  const temel: StyleSpecification = altlik ?? {
    version: 8,
    sources: {},
    layers: [{ id: "deniz", type: "background", paint: { "background-color": RENK.deniz } }],
  };

  const altlikKatmanlari: LayerSpecification[] = temel.layers.map((katman) => {
    // Altlıktaki il sınırları bizimkilerle üst üste binmesin: sadece ilçe sınırları (kesikli) kalsın.
    if (katman.type === "line" && katman.id === "boundary_3" && Array.isArray(katman.filter)) {
      return { ...katman, filter: ["all", katman.filter as ExpressionSpecification, [">=", ["get", "admin_level"], 5]] };
    }
    if (katman.type !== "symbol") return katman;
    const yazi = katman.layout?.["text-field"];
    if (!yazi || !JSON.stringify(yazi).includes('"name')) return katman;
    return { ...katman, layout: { ...katman.layout, "text-field": TURKCE_AD } };
  });

  const kaynaklar: Record<string, SourceSpecification> = {
    iller: { type: "geojson", data: veri.iller, promoteId: "kod" },
    "il-sinirlari": { type: "geojson", data: veri.ilSinirlari },
    "bolge-sinirlari": { type: "geojson", data: veri.bolgeSinirlari },
    "secim-siniri": { type: "geojson", data: { type: "FeatureCollection", features: [] } },
    rotalar: { type: "geojson", data: rotaCizgileri },
    duraklar: { type: "geojson", data: rotaDuraklari },
    yerler: { type: "geojson", data: yerNoktalari },
  };

  // Altlık yoksa illerin altına düz bir kara rengi konur ki renkler denizden ayrılsın.
  const ilZemini: LayerSpecification = { id: "il-zemin", type: "fill", source: "iller", paint: { "fill-color": RENK.kara } };

  const ilDolgulari: LayerSpecification[] = [
    ...(altlik ? [] : [ilZemini]),
    {
      id: "il-dolgu",
      type: "fill",
      source: "iller",
      paint: {
        "fill-color": ["get", "renk"],
        "fill-opacity": [
          "case",
          ["boolean", ["feature-state", "uzerinde"], false],
          0.7,
          ["boolean", ["feature-state", "secili"], false],
          0.32,
          ["boolean", ["feature-state", "soluk"], false],
          0.13,
          0.46,
        ],
      },
    },
  ];

  const cizgiler: LayerSpecification[] = [
    {
      id: "il-sinir",
      type: "line",
      source: "il-sinirlari",
      layout: { "line-join": "round" },
      paint: {
        "line-color": RENK.beyaz,
        "line-opacity": 0.9,
        "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.6, 7, 1.2, 10, 2],
      },
    },
    {
      id: "bolge-sinir",
      type: "line",
      source: "bolge-sinirlari",
      layout: { "line-join": "round" },
      paint: {
        "line-color": RENK.beyaz,
        "line-width": ["interpolate", ["linear"], ["zoom"], 4, 1.8, 7, 3.2, 10, 4.5],
      },
    },
    {
      id: "secim-cizgi",
      type: "line",
      source: "secim-siniri",
      layout: { "line-join": "round", "line-cap": "round" },
      paint: { "line-color": RENK.murekkep, "line-width": ["interpolate", ["linear"], ["zoom"], 5, 2, 9, 3] },
    },
    {
      id: "rota-zemin",
      type: "line",
      source: "rotalar",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": RENK.beyaz, "line-width": 6, "line-opacity": 0.95 },
    },
    {
      id: "rota-cizgi",
      type: "line",
      source: "rotalar",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": RENK.murekkep, "line-width": 2.4 },
    },
    {
      id: "rota-durak",
      type: "circle",
      source: "duraklar",
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 2.6, 9, 4.5],
        "circle-color": RENK.beyaz,
        "circle-stroke-color": RENK.murekkep,
        "circle-stroke-width": 1.6,
      },
    },
  ];

  // Yer adları altlık haritanın yazı tipiyle yazılır; altlık yoksa adlar çıkmaz (noktalar kalır).
  const yerAdlari: LayerSpecification = {
    id: "yer-ad",
    type: "symbol",
    source: "yerler",
    minzoom: 5.6,
    layout: {
      "text-field": ["get", "ad"],
      "text-font": ["Noto Sans Bold"],
      "text-size": 12,
      "text-anchor": "top",
      "text-offset": [0, 0.9],
      "text-optional": true,
    },
    paint: { "text-color": "#8a3510", "text-halo-color": RENK.beyaz, "text-halo-width": 1.6 },
  };

  const yerKatmanlari: LayerSpecification[] = [
    {
      id: "yer-nokta",
      type: "circle",
      source: "yerler",
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, 5, 9, 7.5],
        "circle-color": RENK.turuncu,
        "circle-stroke-color": RENK.beyaz,
        "circle-stroke-width": 2,
      },
    },
    ...(temel.glyphs ? [yerAdlari] : []),
  ];

  // Katmanların yeri: il renkleri kara katmanlarının hemen üstüne (ilk çizgi katmanından önce),
  // çizgiler yazıların altına, yerler en üste.
  const ilkCizgiSirasi = altlikKatmanlari.findIndex((katman) => katman.type !== "background" && katman.type !== "fill");
  const ilkYaziSirasi = altlikKatmanlari.findIndex((katman) => katman.type === "symbol");
  const dolguYeri = ilkCizgiSirasi === -1 ? altlikKatmanlari.length : ilkCizgiSirasi;
  const cizgiYeri = ilkYaziSirasi === -1 ? altlikKatmanlari.length : Math.max(ilkYaziSirasi, dolguYeri);
  const deniz = altlikKatmanlari.find((katman) => katman.id === "water" && katman.type === "fill");
  if (deniz) ilDolgulari.push({ ...deniz, id: "deniz-ustu" });

  return {
    ...temel,
    sources: { ...temel.sources, ...kaynaklar },
    layers: [
      ...altlikKatmanlari.slice(0, dolguYeri),
      ...ilDolgulari,
      ...altlikKatmanlari.slice(dolguYeri, cizgiYeri),
      ...cizgiler,
      ...altlikKatmanlari.slice(cizgiYeri),
      ...yerKatmanlari,
    ],
  };
}

/**
 * Rota çizgilerinin görünürlüğü: listedeki rotalar soluk, diğerleri tam görünür.
 * Bir fiyat etiketinin ya da bir ilin rotaları öne çıkarılırken kullanılır.
 */
export function rotaGorunurlugu(soluklar: string[], tam: number): ExpressionSpecification {
  return ["case", ["in", ["get", "slug"], ["literal", soluklar]], tam * 0.22, tam];
}
