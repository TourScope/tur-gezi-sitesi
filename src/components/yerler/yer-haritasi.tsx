"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import type { GeoJSONSource, Map as MaplibreHaritasi } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import {
  yerlesimEtiketleri,
  yerlesimEtiketleriniYerlestir,
  type YerlesimEtiketi,
} from "@/components/harita/yerlesim-adlari";
import { CarpiIkonu } from "@/components/ikonlar";
import { bolgeBul, ilAdiylaBul, ilKoduylaBul, iller, type BolgeId, type IlAdi } from "@/data/iller";
import { kategoriBul, turSayisi, type Yer } from "@/data/yerler";
import {
  ayrintiKaynagi,
  engelResimleriniEkle,
  kaynakYazisi,
  kaynakYazisiKatlansin,
  kaynakYazisiniSonraKatla,
} from "@/lib/harita-ayrintilari";
import { engelNoktalari, haritaStiliniKur, TURKCE_METINLER, type Engel } from "@/lib/harita-stili";
import {
  haritaVerisiniYukle,
  KOMSU_KUTUSU,
  komsulariYukle,
  secimSiniri,
  TURKIYE_KUTUSU,
  yerlesimleriYukle,
  type HaritaVerisi,
  type Kutu,
  type Yerlesim,
} from "@/lib/harita-verisi";

// Site GitHub Pages'te bir alt klasörde yayınlandığı için dosya adreslerinin başına o klasör eklenir.
const TABAN = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Durum = "bekliyor" | "yukleniyor" | "hazir" | "hata";

type Props = {
  /** Filtrelere uyan yerler; haritada yalnızca bunlar görünür. */
  yerler: Yer[];
  il: IlAdi | null;
  bolge: BolgeId | null;
  onIlSec: (il: IlAdi | null) => void;
  secili: string | null;
  onYerSec: (slug: string) => void;
  vurgulu: string | null;
  onVurgula: (slug: string | null) => void;
  className?: string;
};

/** Üst üste binen noktaların sayılı kümeye toplandığı uzaklık (piksel). */
const KUME_YARICAPI = 22;

/**
 * Yakınlaşınca MapLibre'nin yazdığı kasaba ve köy adları (harita ayrıntıları) noktaların üstüne binmesin: her noktanın
 * yeri MapLibre'ye görünmez bir kare olarak verilir (18 px nokta ve çevresindeki boşluk).
 */
const yerEngelleri = (yerler: Yer[]): Engel[] => yerler.map((yer) => ({ konum: yer.konum, olcu: 26 }));

const kenarPayi = (kap: HTMLElement) => Math.round(Math.min(64, Math.max(20, kap.clientWidth * 0.06)));

/** Bir ilin adının hangi yakınlıktan sonra il sınırlarının içine sığdığı (kabaca; Turlar haritasıyla aynı hesap). */
function ilAdiZoomu(ad: string, yaricap: number): number {
  const genislik = ad.length * 7.4 + 4;
  return Math.log2((0.55 * genislik * 360) / (1024 * Math.max(yaricap, 0.01)));
}

const NOKTA_SINIFI =
  "tg-yer-nokta pointer-events-auto absolute left-0 top-0 -ml-[9px] -mt-[9px] h-[18px] w-[18px] rounded-full border-[3px] border-white shadow-md transition-[box-shadow,scale] hover:scale-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const KUME_SINIFI =
  "pointer-events-auto absolute left-0 top-0 -ml-4 -mt-4 flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-white bg-ink text-xs font-bold text-white shadow-md transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const IL_ETIKETI_SINIFI =
  "tg-harita-yazi absolute left-0 top-0 whitespace-nowrap text-[10.5px] font-semibold uppercase leading-[14px] tracking-[0.06em] text-ink/70";

/**
 * Gezilecek yerler haritası: Turlar haritasıyla aynı çizim ve aynı adlar (yakınlaşınca yollar, göller, şehir, ilçe,
 * kasaba ve köy adları; il seçiliyse o ilin ilçeleri erkenden), üstünde her yer kategori renginde bir nokta. Noktalar
 * haritanın üstünde düğme olarak durur: klavyeyle de seçilir. Yakın noktalar sayılı bir kümede toplanır; kümeye
 * tıklayınca harita yakınlaşır. İle tıklayınca harita oraya yakınlaşır.
 */
export function YerHaritasi({ yerler, il, bolge, onIlSec, secili, onYerSec, vurgulu, onVurgula, className = "" }: Props) {
  const kapRef = useRef<HTMLDivElement>(null);
  const ipucuRef = useRef<HTMLDivElement>(null);
  const lejantRef = useRef<HTMLUListElement>(null);
  const haritaRef = useRef<MaplibreHaritasi | null>(null);
  const veriRef = useRef<HaritaVerisi | null>(null);
  const noktaKatmaniRef = useRef<HTMLDivElement | null>(null);
  const yaziKatmaniRef = useRef<HTMLDivElement | null>(null);
  const noktalarRef = useRef(new Map<string, HTMLButtonElement>());
  const ilEtiketleriRef = useRef<{ el: HTMLElement; konum: [number, number]; genislik: number; enAzZoom: number; ad: string }[]>([]);
  const yerlestirRef = useRef<() => void>(() => {});
  const durumRef = useRef({ yerler, il, secili, vurgulu, onIlSec, onYerSec, onVurgula });
  const ilkKameraRef = useRef(true);
  const yerlesimlerRef = useRef<Yerlesim[]>([]);
  /** Yazılacak şehir ve ilçe adları; il seçimi değişince yeniden kurulur. */
  const yerlesimAdlariRef = useRef<YerlesimEtiketi[]>([]);
  const [durum, setDurum] = useState<Durum>("bekliyor");

  useEffect(() => {
    durumRef.current = { yerler, il, secili, vurgulu, onIlSec, onYerSec, onVurgula };
  });

  // Haritayı kabı görünür olunca bir kez kur (telefonda "Haritada gör"e basılınca).
  useEffect(() => {
    const kap = kapRef.current;
    const ipucu = ipucuRef.current;
    if (!kap || !ipucu) return;

    let iptal = false;
    let harita: MaplibreHaritasi | undefined;
    const denetleyici = new AbortController();
    const noktalar = noktalarRef.current;
    let kare = 0;

    const ipucuGoster = (x: number, y: number, baslik: string, aciklama: string) => {
      const ust = document.createElement("strong");
      ust.className = "block text-sm font-semibold";
      ust.textContent = baslik;
      const alt = document.createElement("span");
      alt.className = "block text-white/75";
      alt.textContent = aciklama;
      ipucu.replaceChildren(ust, alt);
      ipucu.hidden = false;
      const sola = x > kap.clientWidth - 230;
      ipucu.style.transform = sola ? `translate(calc(${x - 14}px - 100%), ${y + 14}px)` : `translate(${x + 14}px, ${y + 14}px)`;
    };
    const ipucuGizle = () => {
      ipucu.hidden = true;
    };

    /** Noktaları ve il adlarını yerleştirir; yakın noktaları kümeler. */
    const yerlestir = () => {
      const h = haritaRef.current;
      const noktaKatmani = noktaKatmaniRef.current;
      if (!h || !noktaKatmani) return;
      const { yerler: gorunenler, secili: seciliYer, vurgulu: vurguluYer } = durumRef.current;
      const genislik = kap.clientWidth;
      const yukseklik = kap.clientHeight;

      // Seçili ve vurgulu yer kümeye girmesin diye önce yerleştirilir.
      const sirali = [...gorunenler].sort(
        (a, b) => Number(b.slug === seciliYer || b.slug === vurguluYer) - Number(a.slug === seciliYer || a.slug === vurguluYer),
      );
      const gruplar: { x: number; y: number; uyeler: Yer[] }[] = [];
      for (const yer of sirali) {
        const p = h.project([yer.konum[0], yer.konum[1]]);
        const ozel = yer.slug === seciliYer || yer.slug === vurguluYer;
        const grup = ozel ? undefined : gruplar.find((g) => g.uyeler.length > 0 && Math.hypot(g.x - p.x, g.y - p.y) < KUME_YARICAPI && !g.uyeler.some((u) => u.slug === seciliYer || u.slug === vurguluYer));
        if (grup) grup.uyeler.push(yer);
        else gruplar.push({ x: p.x, y: p.y, uyeler: [yer] });
      }

      const dolu: [number, number, number, number][] = [];
      for (const el of noktaKatmani.querySelectorAll("[data-kume]")) el.remove();
      const tekler = new Set<string>();
      for (const grup of gruplar) {
        const icerde = grup.x > -20 && grup.x < genislik + 20 && grup.y > -20 && grup.y < yukseklik + 20;
        if (!icerde) continue;
        dolu.push([grup.x - 12, grup.y - 12, grup.x + 12, grup.y + 12]);
        if (grup.uyeler.length === 1) {
          const yer = grup.uyeler[0];
          tekler.add(yer.slug);
          const el = noktalar.get(yer.slug);
          if (el) {
            // left/top ile konumlanır: üstüne gelince büyüme (scale) konumu kaydırmasın.
            el.style.left = `${Math.round(grup.x)}px`;
            el.style.top = `${Math.round(grup.y)}px`;
          }
          continue;
        }
        const kume = document.createElement("button");
        kume.type = "button";
        kume.dataset.kume = "";
        kume.className = KUME_SINIFI;
        kume.textContent = String(grup.uyeler.length);
        kume.setAttribute("aria-label", `${grup.uyeler.length} yer: ${grup.uyeler.map((u) => u.ad).join(", ")}. Yakınlaştır`);
        kume.style.left = `${Math.round(grup.x)}px`;
        kume.style.top = `${Math.round(grup.y)}px`;
        kume.addEventListener("click", () => {
          const boylamlar = grup.uyeler.map((u) => u.konum[0]);
          const enlemler = grup.uyeler.map((u) => u.konum[1]);
          const kutu: Kutu = [
            [Math.min(...boylamlar), Math.min(...enlemler)],
            [Math.max(...boylamlar), Math.max(...enlemler)],
          ];
          h.fitBounds(kutu, { padding: kenarPayi(kap) + 80, maxZoom: Math.min(h.getZoom() + 2.5, 10), duration: 700 });
        });
        kume.addEventListener("mouseenter", () =>
          ipucuGoster(grup.x, grup.y, `${grup.uyeler.length} yer`, grup.uyeler.map((u) => u.ad).join(", ")),
        );
        kume.addEventListener("mouseleave", ipucuGizle);
        noktaKatmani.appendChild(kume);
      }
      for (const [slug, el] of noktalar) {
        el.style.display = tekler.has(slug) ? "" : "none";
        const ozel = slug === seciliYer || slug === vurguluYer;
        el.style.zIndex = ozel ? "2" : "";
        el.style.boxShadow = ozel ? "0 0 0 4px rgb(22 32 46 / 0.85), 0 4px 10px rgb(0 0 0 / 0.25)" : "";
        el.setAttribute("aria-pressed", String(slug === seciliYer));
      }

      // Şehir ve ilçe adları (Turlar haritasındaki gibi), sonra il adları: sığdıkları yakınlıkta ve noktaların, önce
      // yazılan adların üstüne binmeden.
      const yaziKatmani = yaziKatmaniRef.current;
      if (yaziKatmani) yerlesimEtiketleriniYerlestir(h, yaziKatmani, yerlesimAdlariRef.current, dolu, genislik, yukseklik);
      const zoom = h.getZoom();
      const seciliIl = durumRef.current.il;
      for (const etiket of ilEtiketleriRef.current) {
        let goster = zoom >= etiket.enAzZoom && etiket.ad !== seciliIl;
        if (goster) {
          const p = h.project(etiket.konum);
          const x = p.x - etiket.genislik / 2;
          const y = p.y - 7;
          const kutu: [number, number, number, number] = [x - 3, y - 2, x + etiket.genislik + 3, y + 16];
          goster =
            kutu[2] > 0 &&
            kutu[0] < genislik &&
            kutu[3] > 0 &&
            kutu[1] < yukseklik &&
            !dolu.some((d) => kutu[0] < d[2] && kutu[2] > d[0] && kutu[1] < d[3] && kutu[3] > d[1]);
          if (goster) {
            dolu.push(kutu);
            etiket.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
          }
        }
        etiket.el.style.display = goster ? "" : "none";
      }
    };
    yerlestirRef.current = yerlestir;
    const yerlestirmeIste = () => {
      if (kare) return;
      kare = requestAnimationFrame(() => {
        kare = 0;
        yerlestir();
      });
    };

    const olaylariBagla = (h: MaplibreHaritasi) => {
      let uzerindekiIl: number | null = null;
      const uzerineGel = (kod: number | null) => {
        if (kod === uzerindekiIl) return;
        if (uzerindekiIl !== null) h.setFeatureState({ source: "iller", id: uzerindekiIl }, { uzerinde: false });
        if (kod !== null) h.setFeatureState({ source: "iller", id: kod }, { uzerinde: true });
        uzerindekiIl = kod;
      };
      const fareVar = window.matchMedia("(hover: hover)").matches;
      h.on("touchstart", ipucuGizle);
      h.on("mousemove", (olay) => {
        if (!fareVar) return;
        const [ilk] = h.queryRenderedFeatures(olay.point, { layers: ["il-dolgu"] });
        h.getCanvas().style.cursor = ilk ? "pointer" : "";
        const ilBilgi = ilk ? ilKoduylaBul.get(Number(ilk.id)) : undefined;
        uzerineGel(ilBilgi ? ilBilgi.kod : null);
        if (!ilBilgi) return ipucuGizle();
        const sayi = durumRef.current.yerler.filter((y) => y.il === ilBilgi.ad).length;
        ipucuGoster(olay.point.x, olay.point.y, ilBilgi.ad, sayi ? `${sayi} gezilecek yer` : "Yakınlaşmak için tıkla");
      });
      h.on("mouseout", () => {
        uzerineGel(null);
        ipucuGizle();
      });
      h.on("dragstart", ipucuGizle);
      h.on("click", (olay) => {
        const [ilk] = h.queryRenderedFeatures(olay.point, { layers: ["il-dolgu"] });
        const ilBilgi = ilk ? ilKoduylaBul.get(Number(ilk.id)) : undefined;
        if (!ilBilgi || durumRef.current.il === ilBilgi.ad) return;
        ipucuGizle();
        durumRef.current.onIlSec(ilBilgi.ad as IlAdi);
      });
      h.on("move", yerlestirmeIste);
      h.on("resize", yerlestirmeIste);
    };

    async function kur() {
      setDurum("yukleniyor");
      const [ml, pm, veri, komsular, yerlesimler] = await Promise.all([
        import("maplibre-gl"),
        // Yakınlaşınca beliren ayrıntılar (Turlar haritasındakiler). Yüklenemezse harita ayrıntısız açılır.
        import("pmtiles").catch(() => null),
        haritaVerisiniYukle(`${TABAN}/harita/iller.topo.json`, denetleyici.signal),
        komsulariYukle(`${TABAN}/harita/komsular.json`, denetleyici.signal).catch(() => null),
        yerlesimleriYukle(`${TABAN}/harita/yerlesimler.json`, denetleyici.signal).catch(() => [] as Yerlesim[]),
      ]);
      if (iptal || !kap) return;
      ml.setWorkerUrl(`${TABAN}/harita/maplibre-gl-worker.js?v=${ml.getVersion()}`);
      veriRef.current = veri;
      yerlesimlerRef.current = yerlesimler;
      const ayrinti = pm ? ayrintiKaynagi(ml, pm, TABAN) : undefined;

      // Turlar haritasının çizimi; tur rotaları ve onun yer katmanı bu sayfada yok.
      const stil = haritaStiliniKur(veri, komsular, ayrinti, { engeller: yerEngelleri(durumRef.current.yerler), gizliAdlar: [] });
      stil.layers = stil.layers.filter((katman) => !katman.id.startsWith("rota-") && katman.id !== "yer-nokta");

      const h = new ml.Map({
        container: kap,
        style: stil,
        bounds: TURKIYE_KUTUSU,
        fitBoundsOptions: { padding: kenarPayi(kap) },
        maxBounds: KOMSU_KUTUSU,
        maxZoom: 11,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        renderWorldCopies: false,
        attributionControl: {
          compact: kaynakYazisiKatlansin(kap),
          customAttribution: kaynakYazisi(ayrinti, yerlesimler.length > 0),
        },
        locale: TURKCE_METINLER,
      });
      harita = h;
      haritaRef.current = h;
      engelResimleriniEkle(h);
      h.touchZoomRotate.disableRotation();
      h.keyboard.disableRotation();
      h.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");

      // Kaynak yazısı (sağ altta) lejanta (sol altta) binmesin: lejantın sağında kalan yere sığar, gerekirse birkaç
      // satır olur. Telefonda orası çok dar: yazı açıkken lejantın ve "Listeyi gör" düğmesinin yukarısında durur
      // (globals.css), sonra "i" düğmesine katlanır.
      const sagAlt = kap.querySelector<HTMLElement>(".maplibregl-ctrl-bottom-right");
      const kaynakYeri = () => {
        const lejant = lejantRef.current;
        if (!sagAlt || !lejant) return;
        const yer = kap.clientWidth - lejant.offsetLeft - lejant.offsetWidth - 8;
        sagAlt.style.maxWidth = yer >= 200 ? `${yer}px` : "";
      };
      h.on("resize", kaynakYeri);
      kaynakYeri();

      const yaziKatmani = document.createElement("div");
      yaziKatmani.className = "pointer-events-none absolute inset-0 overflow-hidden";
      yaziKatmani.setAttribute("aria-hidden", "true");
      const noktaKatmani = document.createElement("div");
      noktaKatmani.className = "pointer-events-none absolute inset-0 overflow-hidden";
      h.getCanvasContainer().append(yaziKatmani, noktaKatmani);
      yaziKatmaniRef.current = yaziKatmani;
      noktaKatmaniRef.current = noktaKatmani;

      ilEtiketleriRef.current = [...veri.ilEtiketleri]
        .sort((a, b) => b.yaricap - a.yaricap)
        .map((etiket) => {
          const el = document.createElement("div");
          el.className = IL_ETIKETI_SINIFI;
          el.textContent = etiket.ad.toLocaleUpperCase("tr-TR");
          el.style.display = "none";
          yaziKatmani.appendChild(el);
          return { el, konum: etiket.konum, genislik: etiket.ad.length * 7.4 + 4, enAzZoom: ilAdiZoomu(etiket.ad, etiket.yaricap), ad: etiket.ad };
        });

      h.once("load", () => {
        if (iptal) return;
        h.setMinZoom(Math.max(3, h.getZoom() - 0.7));
        kaynakYazisiniSonraKatla(h);
        olaylariBagla(h);
        setDurum("hazir");
      });
    }

    const gozlemci = new ResizeObserver(() => {
      if (harita || iptal || kap.clientWidth === 0 || kap.clientHeight === 0) return;
      gozlemci.disconnect();
      kur().catch((hata: unknown) => {
        if (iptal) return;
        console.error("Gezilecek yerler haritası açılamadı:", hata);
        setDurum("hata");
      });
    });
    gozlemci.observe(kap);

    return () => {
      iptal = true;
      gozlemci.disconnect();
      denetleyici.abort();
      cancelAnimationFrame(kare);
      noktalar.clear();
      harita?.remove();
      haritaRef.current = null;
      noktaKatmaniRef.current = null;
      yaziKatmaniRef.current = null;
      ilEtiketleriRef.current = [];
      yerlesimAdlariRef.current = [];
    };
  }, []);

  // Görünen yerlerin noktaları: filtre değişince eklenir ya da kaldırılır.
  useEffect(() => {
    const katman = noktaKatmaniRef.current;
    const ipucu = ipucuRef.current;
    if (durum !== "hazir" || !katman || !ipucu) return;
    const noktalar = noktalarRef.current;
    const gorunenler = new Set(yerler.map((y) => y.slug));
    for (const [slug, el] of noktalar) {
      if (!gorunenler.has(slug)) {
        el.remove();
        noktalar.delete(slug);
      }
    }
    for (const yer of yerler) {
      if (noktalar.has(yer.slug)) continue;
      const el = document.createElement("button");
      el.type = "button";
      el.className = NOKTA_SINIFI;
      el.style.backgroundColor = kategoriBul.get(yer.kategoriler[0])?.renk ?? "var(--color-ink)";
      el.style.display = "none";
      const sayi = turSayisi(yer.slug);
      const aciklama = `${yer.il} · ${sayi ? `${sayi} tur uğruyor` : "uğrayan tur yok"}`;
      el.setAttribute("aria-label", `${yer.ad}, ${aciklama}. Listede göster`);
      const goster = () => {
        const x = parseFloat(el.style.left) || 0;
        const y = parseFloat(el.style.top) || 0;
        ipucu.replaceChildren(
          Object.assign(document.createElement("strong"), { className: "block text-sm font-semibold", textContent: yer.ad }),
          Object.assign(document.createElement("span"), { className: "block text-white/75", textContent: aciklama }),
        );
        ipucu.hidden = false;
        const sola = x > (kapRef.current?.clientWidth ?? 0) - 230;
        ipucu.style.transform = sola ? `translate(calc(${x - 16}px - 100%), ${y + 14}px)` : `translate(${x + 16}px, ${y + 14}px)`;
        durumRef.current.onVurgula(yer.slug);
      };
      const gizle = () => {
        ipucu.hidden = true;
        durumRef.current.onVurgula(null);
      };
      el.addEventListener("mouseenter", goster);
      el.addEventListener("focus", goster);
      el.addEventListener("mouseleave", gizle);
      el.addEventListener("blur", gizle);
      el.addEventListener("click", (olay) => {
        olay.stopPropagation();
        durumRef.current.onYerSec(yer.slug);
      });
      katman.appendChild(el);
      noktalar.set(yer.slug, el);
    }
    haritaRef.current?.getSource<GeoJSONSource>("engeller")?.setData(engelNoktalari(yerEngelleri(yerler)));
    yerlestirRef.current();
  }, [yerler, durum]);

  // Seçili ya da vurgulu yer değişince noktalar yeniden yerleşir (kümeden çıkar, öne gelir).
  useEffect(() => {
    if (durum === "hazir") yerlestirRef.current();
  }, [secili, vurgulu, durum]);

  // İl ya da bölge seçilince: öne çıkar, diğerleri soluklaşır, harita yakınlaşır.
  useEffect(() => {
    const h = haritaRef.current;
    const veri = veriRef.current;
    const kap = kapRef.current;
    if (durum !== "hazir" || !h || !veri || !kap) return;
    const ilKodu = il ? ilAdiylaBul.get(il)?.kod : undefined;
    for (const i of iller) {
      const secimde = ilKodu !== undefined ? i.kod === ilKodu : bolge !== null && i.bolge === bolge;
      const soluk = (ilKodu !== undefined || bolge !== null) && !secimde;
      h.setFeatureState({ source: "iller", id: i.kod }, { secili: ilKodu !== undefined && secimde, soluk });
    }
    h.getSource<GeoJSONSource>("secim-siniri")?.setData(
      ilKodu !== undefined
        ? secimSiniri(veri, { tur: "il", kod: ilKodu })
        : bolge
          ? secimSiniri(veri, { tur: "bolge", bolge })
          : { type: "FeatureCollection", features: [] },
    );
    // Şehir ve ilçe adları: il seçiliyse yalnızca o ilinkiler, erkenden (Turlar haritasındaki gibi).
    for (const etiket of yerlesimAdlariRef.current) etiket.el?.remove();
    yerlesimAdlariRef.current = yerlesimEtiketleri(yerlesimlerRef.current, ilKodu);
    yerlestirRef.current();
    if (ilkKameraRef.current) {
      ilkKameraRef.current = false;
      if (ilKodu === undefined && !bolge) return;
    }
    const kutu = ilKodu !== undefined ? veri.ilKutulari.get(ilKodu) : bolge ? veri.bolgeKutulari.get(bolge) : TURKIYE_KUTUSU;
    h.fitBounds(kutu ?? TURKIYE_KUTUSU, {
      padding: Math.round(kenarPayi(kap) * (ilKodu !== undefined ? 2.2 : 1)),
      maxZoom: ilKodu !== undefined ? 8.2 : 7.4,
      duration: 900,
    });
  }, [il, bolge, durum]);

  const secimYazisi = il ?? (bolge ? `${bolgeBul.get(bolge)?.ad} Bölgesi` : null);

  return (
    <div className={`tg-yer-haritasi relative overflow-hidden bg-harita-deniz ${className}`}>
      <div ref={kapRef} className="h-full w-full" role="region" aria-label="Gezilecek yerler haritası" />

      {durum !== "hazir" && (
        <div className="absolute inset-0 flex items-center justify-center bg-harita-deniz p-6">
          <p className="max-w-xs text-center text-sm text-ink-soft" role="status">
            {durum === "hata"
              ? "Harita bu tarayıcıda açılamadı. Yerleri yandaki listeden inceleyebilirsin."
              : "Harita yükleniyor…"}
          </p>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2">
        {il ? (
          <button
            type="button"
            onClick={() => onIlSec(null)}
            className="pointer-events-auto inline-flex min-w-0 items-center gap-2 rounded-full bg-ink py-2 pl-4 pr-3 text-sm font-semibold text-white shadow-lg transition hover:bg-ink/90"
          >
            <span className="truncate">{il}</span>
            <CarpiIkonu className="h-4 w-4 shrink-0" />
            <span className="sr-only">: il seçimini kaldır</span>
          </button>
        ) : (
          <p className="rounded-full bg-surface px-4 py-2 text-sm font-medium text-ink-soft shadow-md">
            <span className="hidden sm:inline">Bir ile tıkla, harita oraya yakınlaşsın</span>
            <span className="sm:hidden">Bir ile dokun, yakınlaşsın</span>
          </p>
        )}
      </div>

      {/* Kategori renklerinin açıklaması: renk tek başına anlam taşımasın. Dik telefonda "Listeyi gör"ün üstünde (globals.css). */}
      <ul
        ref={lejantRef}
        className="tg-yer-lejant pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap gap-x-3 gap-y-1 rounded-lg bg-surface/90 px-3 py-2 text-xs font-medium text-ink shadow-md"
      >
        {[...kategoriBul.values()].map((k) => (
          <li key={k.id} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border-2 border-white shadow" style={{ backgroundColor: k.renk }} />
            {k.ad}
          </li>
        ))}
      </ul>

      <div
        ref={ipucuRef}
        hidden
        className="pointer-events-none absolute left-0 top-0 z-20 max-w-60 rounded-lg bg-ink px-3 py-2 text-xs leading-snug text-white shadow-lg"
      />

      <p className="sr-only" aria-live="polite">
        {durum === "hazir" && secimYazisi ? `Harita: ${secimYazisi}` : ""}
      </p>
    </div>
  );
}
