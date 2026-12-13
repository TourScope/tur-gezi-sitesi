// Büyük haritada yakınlaşınca beliren ayrıntılar: yollar, göller, nehirler, yerleşim alanları, kasaba ve köy adları,
// OpenStreetMap kıyısı. Hepsi sitenin kendi dosyasında: public/harita/ayrintilar.pmtiles (9 MB, üreten betik
// scripts/harita-ayrintilari.mjs). Tarayıcı dosyanın tamamını indirmez, yalnızca ekrandaki karoların baytlarını ister
// (HTTP Range): harita ilk açılınca yaklaşık 50 KB, yakınlaşılan her görünümde 25–95 KB. Dışarıdan harita servisi yok.
import type * as Maplibre from "maplibre-gl";
import type * as Pmtiles from "pmtiles";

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
