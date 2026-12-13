// Haritalarda (Turlar, Gezilecek yerler, tur sayfası) yakınlaşınca beliren ayrıntılar: yollar, göller, nehirler,
// yerleşim alanları, kasaba ve köy adları, OpenStreetMap kıyısı. Hepsi sitenin kendi dosyasında:
// public/harita/ayrintilar.pmtiles (8,4 MB, üreten betik scripts/harita-ayrintilari.mjs). Tarayıcı dosyanın tamamını
// indirmez, yalnızca ekrandaki karoların baytlarını ister (HTTP Range): harita ilk açılınca yaklaşık 50 KB, yakınlaşılan
// her görünümde 25–95 KB. Dışarıdan harita servisi yok.
import type * as Maplibre from "maplibre-gl";
import type * as Pmtiles from "pmtiles";

const OSM = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap katkıda bulunanlar</a>';
const PROTOMAPS = '<a href="https://protomaps.com" target="_blank" rel="noopener">Protomaps</a>';

/**
 * Haritanın köşesindeki kaynak yazısı: ayrıntılar OpenStreetMap'ten (Protomaps'in karoları), şehir ve ilçe adları
 * ayrıntılar yüklenmese de OpenStreetMap'ten (`yerAdlari`, yerlesimler.json), sınırlar Natural Earth'ten. Kısa tutulur:
 * Gezilecek yerler haritasında lejantın yanına, tablette "Listeyi gör" düğmesinin altına tek satır sığsın.
 */
export function kaynakYazisi(ayrinti: Ayrinti | undefined, yerAdlari = false): string {
  if (ayrinti) return `${OSM} · ${PROTOMAPS} · Natural&nbsp;Earth`;
  return yerAdlari ? `${OSM} · Natural&nbsp;Earth` : "Natural&nbsp;Earth";
}

/**
 * MapLibre'nin `compact` seçeneği: kaynak yazısı köşedeki "i" düğmesine katlansın mı. MapLibre kendiliğinden
 * yalnızca 640 px'ten dar haritada katlar; alçak haritada da (yatay telefon) katlansın, yoksa uzun yazı haritanın alt
 * şeridindeki noktaların üstünde sürekli durur. Harita kurulurken bakılır: telefon sonradan döndürülse de katlanır
 * kalır. Büyük haritada `undefined`, MapLibre'nin kendi davranışı (yazı açık).
 */
export function kaynakYazisiKatlansin(kap: HTMLElement): true | undefined {
  return kap.clientWidth <= 640 || kap.clientHeight <= 480 || undefined;
}

/**
 * Dar ya da alçak haritada (tur sayfasında hep, öbürlerinde kaynakYazisiKatlansin ile) MapLibre kaynak yazısını
 * köşedeki "i" düğmesine katlar. OpenStreetMap'in kaynak gösterme kuralı gereği yazı önce açık görünür: harita ekrana
 * girdikten 5 saniye sonra katlanır (harita kaydırılınca MapLibre kendisi katlar), "i" ile yeniden açılır.
 * https://osmfoundation.org/wiki/Licence/Attribution_Guidelines
 */
export function kaynakYazisiniSonraKatla(h: Pick<Maplibre.Map, "getContainer" | "once">) {
  const kap = h.getContainer();
  let zamanlayici = 0;
  const gozlemci = new IntersectionObserver(
    (girdiler) => {
      if (!girdiler.some((girdi) => girdi.isIntersecting)) return;
      gozlemci.disconnect();
      zamanlayici = window.setTimeout(() => {
        kap.querySelector(".maplibregl-ctrl-attrib.maplibregl-compact")?.classList.remove("maplibregl-compact-show");
      }, 5000);
    },
    { threshold: 0.3 },
  );
  gozlemci.observe(kap);
  h.once("remove", () => {
    gozlemci.disconnect();
    window.clearTimeout(zamanlayici);
  });
}

/**
 * Engellerin (harita-stili.ts, Engel) görünmez resimleri: `engel-<piksel>` adlı saydam kareler, MapLibre istedikçe
 * burada üretilir. Engel kullanan her harita kurulurken bir kez çağrılır.
 */
export function engelResimleriniEkle(h: Pick<Maplibre.Map, "setMissingStyleImageResolver" | "addImage" | "hasImage">) {
  h.setMissingStyleImageResolver((id) => {
    const olcu = Number(/^engel-(\d+)$/.exec(id)?.[1]);
    if (!olcu || h.hasImage(id)) return;
    h.addImage(id, { width: olcu, height: olcu, data: new Uint8Array(olcu * olcu * 4) });
  });
}

/** Harita stiline verilen ayrıntı kaynağı. */
export type Ayrinti = {
  /** Dosyanın `pmtiles://` adresi. */
  url: string;
  /**
   * Harita yazılarının yazı tipi dosyaları: sayfanın zaten indirdiği Inter (next/font). MapLibre yazıları bu
   * dosyalarla kendisi çizer; ayrı bir glif dosyası gerekmez, ek indirme olmaz.
   */
  yazi: { url: string; "unicode-range"?: string[] }[];
};

let protokolKayitli = false;

/** `pmtiles://` adreslerini MapLibre'ye bir kez tanıtır ve ayrıntı kaynağını hazırlar. Yalnızca tarayıcıda çalışır. */
export function ayrintiKaynagi(
  ml: Pick<typeof Maplibre, "addProtocol">,
  pm: Pick<typeof Pmtiles, "Protocol">,
  taban: string,
): Ayrinti {
  if (!protokolKayitli) {
    ml.addProtocol("pmtiles", new pm.Protocol().tile);
    protokolKayitli = true;
  }
  return { url: `pmtiles://${location.origin}${taban}/harita/ayrintilar.pmtiles`, yazi: interDosyalari() };
}

/**
 * Sayfadaki `@font-face` kurallarından Inter dosyaları. Joker karakterli aralıklar (`U+4??` gibi) MapLibre'de
 * çalışmadığı için atlanır; Türkçe harfler latin ve latin-ext dosyalarında. Bulunamazsa MapLibre sayfanın yazı tipiyle
 * yine çizer.
 */
function interDosyalari(): Ayrinti["yazi"] {
  const dosyalar: Ayrinti["yazi"] = [];
  for (const sayfa of Array.from(document.styleSheets)) {
    let kurallar: CSSRuleList;
    try {
      kurallar = sayfa.cssRules;
    } catch {
      continue; // başka kaynaktan gelen stil dosyası okunamaz
    }
    for (const kural of Array.from(kurallar)) {
      if (!(kural instanceof CSSFontFaceRule)) continue;
      if (kural.style.getPropertyValue("font-family").replace(/["']/g, "").trim() !== "Inter") continue;
      const adres = kural.style.getPropertyValue("src").match(/url\(["']?([^"')]+)["']?\)/)?.[1];
      const aralik = kural.style.getPropertyValue("unicode-range");
      if (!adres || aralik.includes("?")) continue;
      const url = new URL(adres, sayfa.href ?? location.href).href;
      dosyalar.push(aralik ? { url, "unicode-range": aralik.split(",").map((parca) => parca.trim()) } : { url });
    }
  }
  return dosyalar;
}
