// Haritalardaki şehir ve ilçe adları: Turlar, Gezilecek yerler ve tur sayfasındaki haritalarda aynı görünüş ve aynı
// kurallar. Adlar public/harita/yerlesimler.json'dan (OpenStreetMap); haritanın üstünde ayrı bir HTML katmanında,
// noktalı etiket olarak yazılır. Kasaba ve köy adlarını ise MapLibre yazar (harita-stili.ts, ayrıntılar).
import type { Map as MaplibreHaritasi } from "maplibre-gl";
import type { Yerlesim } from "@/lib/harita-verisi";

/** İl seçili değilken şehir adlarının (il merkezleri) ve ilçe adlarının yazılmaya başladığı yakınlık. */
export const SEHIR_ADI_ZOOMU = 7.4;
export const ILCE_ADI_ZOOMU = 8.2;

const NOKTALI_ETIKET_SINIFI =
  "tg-harita-yazi absolute left-0 top-0 flex items-center gap-1.5 whitespace-nowrap text-xs leading-4 text-ink";

/** Noktası yerin üstünde, adı sağında bir etiket. Gizli başlar. */
export function noktaliEtiket(ad: string, tur: "sehir" | "ilce" | "yer"): HTMLElement {
  const el = document.createElement("div");
  el.className = NOKTALI_ETIKET_SINIFI;
  const nokta = document.createElement("span");
  nokta.className =
    tur === "yer"
      ? "h-2.5 w-2.5 shrink-0 rounded-full border-2 border-white bg-accent shadow"
      : tur === "sehir"
        ? "h-2 w-2 shrink-0 rounded-full border-2 border-white bg-ink shadow"
        : "h-1.5 w-1.5 shrink-0 rounded-full bg-ink/80 ring-2 ring-white";
  const yazi = document.createElement("span");
  yazi.textContent = ad;
  yazi.className = tur === "yer" ? "font-semibold text-accent" : tur === "sehir" ? "font-semibold" : "font-medium";
  el.append(nokta, yazi);
  el.style.display = "none";
  return el;
}

/**
 * Bir yerleşimin adının yazılmaya başladığı yakınlık. İl seçiliyse o ilin adları erkenden: ilk altısı (il merkezi ve
 * en kalabalık ilçeler) 6'dan, öbürleri 7,2'den. `sira`: ilin içindeki sıra (yerlesimler.json önce il merkezlerini,
 * sonra nüfusa göre sıralı).
 */
export const yerlesimAdiZoomu = (yer: Yerlesim, sira: number, ilSecili: boolean) =>
  ilSecili ? (sira < 6 ? 6 : 7.2) : yer.sehir ? SEHIR_ADI_ZOOMU : ILCE_ADI_ZOOMU;

/** Etiketin yaklaşık genişliği, piksel (her karede ölçmemek için): nokta, boşluk ve ad. */
export const yerlesimEtiketiGenisligi = (yer: Yerlesim) => yer.ad.length * (yer.sehir ? 7.4 : 6.7) + 14;

/** Ekranda bir dikdörtgen, piksel: sol, üst, sağ, alt. */
export type Kutu4 = [number, number, number, number];

export const kutularCakisir = (a: Kutu4, b: Kutu4) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

/** Kendi etiketlerini yazan küçük haritalarda (tur sayfası, Gezilecek yerler) bir şehir ya da ilçe adı. */
export type YerlesimEtiketi = { yer: Yerlesim; enAzZoom: number; genislik: number; el?: HTMLElement };

/**
 * Haritanın yazacağı şehir ve ilçe adları, yazılma sırasıyla. `ilKodu` verilirse yalnızca o ilinkiler, erkenden
 * (Turlar haritasında il seçilince olduğu gibi). Adı haritanın kendi etiketinde zaten yazan yerler (`gizliAdlar`, tur
 * durakları) atlanır: ad aynıysa ya da etiket bu adla başlıyorsa ("Göreme" ve "Göreme Açık Hava Müzesi").
 */
export function yerlesimEtiketleri(
  yerlesimler: readonly Yerlesim[],
  ilKodu?: number,
  gizliAdlar: readonly string[] = [],
): YerlesimEtiketi[] {
  const gizli = (ad: string) => gizliAdlar.some((g) => g === ad || g.startsWith(`${ad} `));
  const ildekiler = ilKodu === undefined ? yerlesimler : yerlesimler.filter((yer) => yer.il === ilKodu);
  return ildekiler
    .map((yer, sira) => ({
      yer,
      enAzZoom: yerlesimAdiZoomu(yer, sira, ilKodu !== undefined),
      genislik: yerlesimEtiketiGenisligi(yer),
    }))
    .filter(({ yer }) => !gizli(yer.ad));
}

/**
 * Adları yerleştirir: yakınlığı yetenler sırayla, haritanın içinde ve `dolu`daki kutulara (noktalar, durak etiketleri,
 * önce yerleşen adlar) binmeden; yer kalmayan ad yazılmaz. Yerleşenlerin kutusu `dolu`ya eklenir. Etiketin öğesi ilk
 * gerektiğinde `katman`a eklenir (bütün Türkiye'nin bin adı için baştan bin öğe kurulmaz).
 */
export function yerlesimEtiketleriniYerlestir(
  h: Pick<MaplibreHaritasi, "project" | "getZoom">,
  katman: HTMLElement,
  etiketler: readonly YerlesimEtiketi[],
  dolu: Kutu4[],
  genislik: number,
  yukseklik: number,
) {
  const zoom = h.getZoom();
  for (const etiket of etiketler) {
    let goster = zoom >= etiket.enAzZoom;
    if (goster) {
      const p = h.project(etiket.yer.konum);
      // Nokta yerin üstünde: etiketin solu noktanın yarısı kadar solda, yazı 16 px yüksekliğinde ortalı.
      const x = p.x - 5;
      const y = p.y - 8;
      const kutu: Kutu4 = [x - 3, y - 2, x + etiket.genislik + 3, y + 18];
      goster =
        kutu[2] > 0 && kutu[0] < genislik && kutu[3] > 0 && kutu[1] < yukseklik && !dolu.some((d) => kutularCakisir(d, kutu));
      if (goster) {
        dolu.push(kutu);
        etiket.el ??= katman.appendChild(noktaliEtiket(etiket.yer.ad, etiket.yer.sehir ? "sehir" : "ilce"));
        etiket.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      }
    }
    if (etiket.el) etiket.el.style.display = goster ? "" : "none";
  }
}
