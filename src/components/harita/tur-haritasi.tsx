"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import type { FilterSpecification, GeoJSONSource, Map as MaplibreHaritasi, Marker } from "maplibre-gl";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { TurkiyeHaritasi } from "@/components/harita/turkiye-haritasi";
import { CarpiIkonu, KonumIkonu } from "@/components/ikonlar";
import { bolgeBul, ilKoduylaBul, iller, type Il } from "@/data/iller";
import { rotalar } from "@/data/rotalar";
import { yerBul, yerler } from "@/data/yerler";
import { tl } from "@/lib/bicim";
import { haritaStiliniKur, rotaGorunurlugu, TURKCE_METINLER } from "@/lib/harita-stili";
import {
  haritaVerisiniYukle,
  KOMSU_KUTUSU,
  komsulariYukle,
  rotaKutulari,
  secimSiniri,
  TURKIYE_KUTUSU,
  yerKutusu,
  yerlesimleriYukle,
  type HaritaVerisi,
  type Kutu,
  type Yerlesim,
} from "@/lib/harita-verisi";
import { odakBostaKalirsa, secimAdi, type RotaFiyati, type Secim } from "@/lib/tur-aramasi";

// Site GitHub Pages'te bir alt klasörde yayınlandığı için dosya adreslerinin başına o klasör eklenir.
const TABAN = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Durum = "bekliyor" | "yukleniyor" | "hazir" | "hata";

let ayrintiProtokoluKayitli = false;

/** DENEME: sayfanın zaten indirdiği Inter dosyaları (next/font), harita yazıları da aynı dosyalarla çizilsin. */
function interDosyalari(): { url: string; "unicode-range"?: string[] }[] {
  const dosyalar: { url: string; "unicode-range"?: string[] }[] = [];
  for (const sayfa of Array.from(document.styleSheets)) {
    let kurallar: CSSRuleList;
    try {
      kurallar = sayfa.cssRules;
    } catch {
      continue;
    }
    for (const kural of Array.from(kurallar)) {
      if (!(kural instanceof CSSFontFaceRule)) continue;
      if (kural.style.getPropertyValue("font-family").replace(/["']/g, "").trim() !== "Inter") continue;
      const adres = kural.style.getPropertyValue("src").match(/url\(["']?([^"')]+)["']?\)/)?.[1];
      const aralik = kural.style.getPropertyValue("unicode-range");
      if (!adres || aralik.includes("?")) continue;
      const url = new URL(adres, sayfa.href ?? location.href).href;
      dosyalar.push(aralik ? { url, "unicode-range": aralik.split(",").map((a) => a.trim()) } : { url });
    }
  }
  return dosyalar;
}

/** Dışarıdan "şu rotaya yakınlaş" isteği (tur kartına tıklayınca). `sayac` aynı karta tekrar tıklanınca da çalışsın diye. */
export type KameraIstegi = { slug: string; sayac: number };

type Props = {
  secim: Secim;
  onSecim: (secim: Secim) => void;
  /**
   * Filtrelere uyan turların rotaları ve her birinin en uygun her şey dahil fiyatı (tahminse etikette "≈" yazar).
   * Listede olmayan rota haritada çizilmez.
   */
  fiyatlar: Map<string, RotaFiyati>;
  seciliRota: string | null;
  onRotaSec: (slug: string | null) => void;
  vurguluRota: string | null;
  onRotaVurgula: (slug: string | null) => void;
  kameraIstegi: KameraIstegi | null;
  /** Yer sayfasından gelince (`?yer=`) seçili gezilecek yer: harita o yere uğrayan rotalara yakınlaşır, yer öne çıkar. */
  seciliYer: string | null;
  onYerKaldir: () => void;
  /**
   * Telefon ve tablette (1024 px altı) bir fiyat etiketine, küçük noktaya ya da rota çizgisine dokununca alttan o
   * rotanın kartı açılır (turlar.md §6). Masaüstünde kart yok, etiket rotayı seçer.
   */
  kartModu: boolean;
  /** Alttaki kartı açık olan rota: etiketi seçili görünür, harita rotayı kartın üstünde kalan alana sığdırır. */
  kartRota: string | null;
  /** Kartı açar; `null` kapatır. */
  onKartAc: (slug: string | null) => void;
  /** Alttan açılan rota kartı. Haritanın altında durur; harita ve düğmeleri kartın üstünde kalan alana göre yerleşir. */
  children?: ReactNode;
  className?: string;
};

const rotaBul = new Map(rotalar.map((rota) => [rota.slug, rota]));

/** Fiyat etiketinin ölçüsü (piksel): çakışma hesabında etiketin kapladığı yer. */
type Olcu = { genislik: number; yukseklik: number };

/** Küçük noktanın çakışma hesabındaki yarı genişliği: 12 px nokta, çevresinde 2 px pay. */
const NOKTA_YARICAPI = 8;

const merkatorX = (boylam: number) => (boylam + 180) / 360;
const merkatorY = (enlem: number) => (1 - Math.log(Math.tan(Math.PI / 4 + (enlem * Math.PI) / 360)) / Math.PI) / 2;
const boylama = (x: number) => x * 360 - 180;
const enleme = (y: number) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;

/**
 * Kutuyu fiyat etiketini de içine alacak kadar büyütür: etiket noktasının çevresinde, verilen yakınlıkta etiketin yarı
 * boyu ve 6 px pay kadar (seçili etiket %6 büyür). MapLibre'de dünya 512 × 2^zoom piksel.
 */
function etiketleKutu(kutu: Kutu, boylam: number, enlem: number, olcu: Olcu, zoom: number): Kutu {
  const dunya = 512 * 2 ** zoom;
  const x = merkatorX(boylam);
  const y = merkatorY(enlem);
  const yariX = (olcu.genislik / 2 + 6) / dunya;
  const yariY = (olcu.yukseklik / 2 + 6) / dunya;
  return [
    [Math.min(kutu[0][0], boylama(x - yariX)), Math.min(kutu[0][1], enleme(y + yariY))],
    [Math.max(kutu[1][0], boylama(x + yariX)), Math.max(kutu[1][1], enleme(y - yariY))],
  ];
}

/** Açık rota kartının haritadaki kutusu (piksel, haritanın sol üst köşesinden) ve haritanın neresinde durduğu. */
type KartAlani = { sol: number; ust: number; sag: number; alt: number; yanda: boolean };

/**
 * Kart telefonda haritanın altında, yatay telefonda (kısa ekran) solda durur. Hangisi olduğu kartın bıraktığı boş
 * alandan anlaşılır: kartın üstü mü, sağı mı daha geniş. Kayarak gelirken de son yeri ölçülür (transform sayılmaz).
 */
function kartAlani(yuva: HTMLElement | null, genislik: number, yukseklik: number): KartAlani | null {
  const kart = yuva?.firstElementChild;
  if (!yuva || !(kart instanceof HTMLElement)) return null;
  const sol = yuva.offsetLeft + kart.offsetLeft;
  const ust = yuva.offsetTop + kart.offsetTop;
  const sag = sol + kart.offsetWidth;
  const alt = ust + kart.offsetHeight;
  return { sol, ust, sag, alt, yanda: (genislik - sag) * yukseklik > ust * genislik };
}

/** Yakınlaşırken haritanın kenarında bırakılan boşluk (piksel). */
const kenarPayi = (kap: HTMLElement) => Math.round(Math.min(64, Math.max(20, kap.clientWidth * 0.06)));

/**
 * Bütün Türkiye görünürken (ilk açılışta ve seçim kalkınca) kenar payları: Türkiye olabildiğince büyük,
 * üstte düğmelere 60 px, altta telefondaki "Listeyi gör" düğmesine yer kalır. Telefonda yanlarda küçük pay,
 * Türkiye ekranı enine doldurur.
 */
const turkiyePayi = (kap: HTMLElement) => {
  const yan = kap.clientWidth < 640 ? 10 : kenarPayi(kap);
  return { top: Math.max(60, yan), bottom: Math.max(72, yan), left: yan, right: yan };
};

const ilinRotaSayisi = (ad: string) => rotalar.filter((rota) => rota.duraklar.some((durak) => durak.il === ad)).length;

/** Haritada bir ilin üstüne gelince çıkan kısa bilgi. */
function ilOzeti(il: Il): string {
  const parcalar = [`${bolgeBul.get(il.bolge)?.ad ?? ""} Bölgesi`];
  const rotaSayisi = ilinRotaSayisi(il.ad);
  parcalar.push(rotaSayisi ? `${rotaSayisi} rota` : "yakınlaşmak için tıkla");
  return parcalar.join(" · ");
}

/** Haritadaki yazılar (il, ilçe ve yer adları) sitenin yazı tipiyle, haritanın üstünde ayrı bir katmanda durur. */
type Etiket = {
  /** İl adları noktanın ortasına, ilçe ve yer adları noktanın sağına yazılır. */
  tur: "il" | "ilce" | "yer";
  el: HTMLElement;
  konum: [number, number];
  genislik: number;
  yukseklik: number;
  /** Aynı türdeki yazılar arasındaki sıra: küçük olan önce yazılır, yer kalmazsa büyük olan gizlenir. */
  sira: number;
  /** Harita bundan daha uzaktayken yazılmaz. */
  enAzZoom: number;
  ilKodu?: number;
  /** Gezilecek yer yazılarında yerin adresteki adı (seçili yer öne çıksın diye). */
  yerSlug?: string;
};

const IL_ETIKETI_SINIFI =
  "tg-harita-yazi absolute left-0 top-0 whitespace-nowrap text-[10.5px] font-semibold uppercase leading-[14px] tracking-[0.06em] text-ink/50";
const NOKTALI_ETIKET_SINIFI =
  "tg-harita-yazi absolute left-0 top-0 flex items-center gap-1.5 whitespace-nowrap text-xs leading-4 text-ink";
/** Fiyat etiketinin renkleri, gölgesi ve büyümesi globals.css'te (.tg-fiyat). */
const FIYAT_SINIFI =
  "tg-fiyat inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** Fiyat etiketinin düğmesi: işaretin kabının içinde (kabı MapLibre yerleştirir, düğme büyüyebilsin diye ayrı). */
const fiyatDugmesi = (isaret: Marker) => isaret.getElement().firstElementChild as HTMLButtonElement;

/** Haritada bir rotanın fiyat etiketi (alttaki kart kapanınca odak buna döner). */
export const rotaEtiketi = (slug: string) =>
  document.querySelector<HTMLButtonElement>(`.tg-fiyat[data-rota="${CSS.escape(slug)}"]`);

/**
 * İstanbul dar bir il; adı Türkiye görünümünde il sınırlarına sığmıyor. Ama en bilinen şehir ve
 * turların çoğu oradan kalkıyor, bu yüzden adı her yakınlıkta ve diğer illerden önce yazılır.
 */
const HEP_YAZILAN_IL = 34;

/** Bir ilin adının hangi yakınlıktan sonra il sınırlarının içine sığdığı (kabaca). */
function ilAdiZoomu(ad: string, yaricap: number): number {
  const genislik = ad.length * 7.4 + 4;
  return Math.log2((0.55 * genislik * 360) / (1024 * Math.max(yaricap, 0.01)));
}

function noktaliEtiket(ad: string, tur: "sehir" | "ilce" | "yer"): HTMLElement {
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
 * Türkiye haritası (Zillow'daki gibi): sakin zeminde il sınırları, çevrede denizler ve komşu ülkeler. Bir ile
 * tıklayınca harita oraya yakınlaşır ve ilçe adları görünür. Yeşil çizgiler tur rotaları, etiketlerde rotanın en
 * uygun her şey dahil fiyatı yazar.
 * Harita, kabı ekranda görünür olunca (telefonda "Harita" düğmesine basılınca) kurulur.
 */
export function TurHaritasi({
  secim,
  onSecim,
  fiyatlar,
  seciliRota,
  onRotaSec,
  vurguluRota,
  onRotaVurgula,
  kameraIstegi,
  seciliYer,
  onYerKaldir,
  kartModu,
  kartRota,
  onKartAc,
  children,
  className = "",
}: Props) {
  const router = useRouter();
  const kapRef = useRef<HTMLDivElement>(null);
  const ipucuRef = useRef<HTMLDivElement>(null);
  const sariciRef = useRef<HTMLDivElement>(null);
  const altKartRef = useRef<HTMLDivElement>(null);
  const notRef = useRef<HTMLParagraphElement>(null);
  const ustSatirRef = useRef<HTMLDivElement>(null);
  const yerlerDugmesiRef = useRef<HTMLButtonElement>(null);
  const haritaRef = useRef<MaplibreHaritasi | null>(null);
  const veriRef = useRef<HaritaVerisi | null>(null);
  const yerlesimlerRef = useRef<Yerlesim[]>([]);
  const katmanRef = useRef<HTMLDivElement | null>(null);
  const ilEtiketleriRef = useRef<Etiket[]>([]);
  const ilceEtiketleriRef = useRef<Etiket[]>([]);
  const yerEtiketleriRef = useRef<Etiket[]>([]);
  const isaretlerRef = useRef(new Map<string, Marker>());
  /** Fiyat etiketlerinin tam ölçüleri. Yazı ya da ekran boyu değişince silinir, gerekince yeniden ölçülür. */
  const olculerRef = useRef(new Map<string, Olcu>());
  const yerlestirRef = useRef<() => void>(() => {});
  const geriCagirmalarRef = useRef({ onSecim, onRotaSec, onRotaVurgula, onKartAc, router });
  const secimRef = useRef(secim);
  const seciliRotaRef = useRef(seciliRota);
  const fiyatlarRef = useRef(fiyatlar);
  const kartModuRef = useRef(kartModu);
  const kartRotaRef = useRef(kartRota);
  const seciliYerRef = useRef(seciliYer);
  const yerlerAcikRef = useRef(seciliYer !== null);
  const ilkKameraRef = useRef(true);

  const [durum, setDurum] = useState<Durum>("bekliyor");
  // Yer sayfasından gelince gezilecek yerler açık başlar ki seçili yerin çevresindekiler de görünsün.
  const [yerlerAcik, setYerlerAcik] = useState(seciliYer !== null);
  const [oncekiSeciliYer, setOncekiSeciliYer] = useState(seciliYer);
  if (oncekiSeciliYer !== seciliYer) {
    setOncekiSeciliYer(seciliYer);
    if (seciliYer) setYerlerAcik(true);
  }

  useEffect(() => {
    geriCagirmalarRef.current = { onSecim, onRotaSec, onRotaVurgula, onKartAc, router };
    secimRef.current = secim;
    seciliRotaRef.current = seciliRota;
    fiyatlarRef.current = fiyatlar;
    kartModuRef.current = kartModu;
    kartRotaRef.current = kartRota;
    seciliYerRef.current = seciliYer;
    yerlerAcikRef.current = yerlerAcik;
  });

  // Haritayı kabı görünür olunca bir kez kur.
  useEffect(() => {
    const kap = kapRef.current;
    const ipucu = ipucuRef.current;
    if (!kap || !ipucu) return;

    let iptal = false;
    let harita: MaplibreHaritasi | undefined;
    const denetleyici = new AbortController();
    const isaretler = isaretlerRef.current;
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

    /** Fiyat etiketinin tam (nokta olmayan) ölçüsü; harita gizliyken ölçülemez, o zaman kabaca tahmin edilir. */
    const etiketOlcusu = (slug: string, isaret: Marker): Olcu => {
      const kayitli = olculerRef.current.get(slug);
      if (kayitli) return kayitli;
      const kabi = isaret.getElement();
      const mini = kabi.classList.contains("tg-fiyat-kap-mini");
      if (mini) kabi.classList.remove("tg-fiyat-kap-mini");
      const dugme = fiyatDugmesi(isaret);
      const olcu = { genislik: dugme.offsetWidth, yukseklik: dugme.offsetHeight };
      if (mini) kabi.classList.add("tg-fiyat-kap-mini");
      if (olcu.genislik === 0) return { genislik: 96, yukseklik: 30 };
      olculerRef.current.set(slug, olcu);
      return olcu;
    };

    /** Yazıları yerleştirir: önceliğe göre sırayla, üst üste binen ya da ekran dışında kalan gizlenir. */
    const yerlestir = () => {
      const h = haritaRef.current;
      if (!h) return;
      const zoom = h.getZoom();
      const genislik = kap.clientWidth;
      const yukseklik = kap.clientHeight;
      const dolu: [number, number, number, number][] = [];
      const cakisiyor = (k: [number, number, number, number]) =>
        dolu.some((d) => k[0] < d[2] && k[2] > d[0] && k[1] < d[3] && k[3] > d[1]);

      // Fiyat etiketleri (turlar.md §6): öncelik sırasıyla yerleşir; yer kalmayan küçük noktaya döner, yakınlaşınca
      // fiyat geri gelir. Sıra: seçili rota (ya da kartı açık rota), sonra tur sayısı çok olan, sonra ucuz olan.
      // Ekran dışındakiler de hesaba girer ki harita kaydırılırken etiketler nokta ile fiyat arasında gidip gelmesin.
      const fiyatlarNe = fiyatlarRef.current;
      const oncelikli = kartRotaRef.current ?? seciliRotaRef.current;
      // "≈" notunun yeri de dolu sayılır, etiket notun altında kalmasın. Not görünse de görünmese de (listede tahmini
      // fiyat varken) aynı yer ayrılır: yoksa not açılıp kapandıkça etiketler nokta ile fiyat arasında gidip gelirdi.
      // Alttaki kart açıkken not gizli (kart kendi fiyatının tahmini olduğunu yazıyor).
      const not = notRef.current;
      const notGerekebilir = !kartRotaRef.current && [...fiyatlarNe.values()].some((fiyat) => fiyat.tahmini);
      if (not && notGerekebilir) {
        dolu.push([not.offsetLeft - 2, not.offsetTop - 2, not.offsetLeft + not.offsetWidth + 2, not.offsetTop + not.offsetHeight + 2]);
      }
      // Haritanın üstündeki düğmelerin (seçim, Gezilecek yerler, yakınlaştırma, sayfanın "Listeyi gör" düğmesi) ve
      // kaynak yazısının altında da etiket kalmaz, o etiketler noktaya döner. Kısa ekranda bunlar haritanın büyük
      // kısmını tutar.
      const kapKutusu = kap.getBoundingClientRect();
      const ustundekiler = [
        ...(ustSatirRef.current?.children ?? []),
        ...kap.querySelectorAll(".maplibregl-ctrl-group, .maplibregl-ctrl-attrib"),
        ...document.querySelectorAll("[data-haritanin-ustunde]"),
      ];
      for (const oge of ustundekiler) {
        const r = oge.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        dolu.push([r.left - kapKutusu.left - 2, r.top - kapKutusu.top - 2, r.right - kapKutusu.left + 2, r.bottom - kapKutusu.top + 2]);
      }
      // Kartın arkasında kalan etiketler noktaya döner (kartın kenarından yarım etiket görünmesin). Kartla haritanın
      // kenarı arasındaki ince şerit de kartın sayılır.
      const kart = kartRotaRef.current ? kartAlani(altKartRef.current, genislik, yukseklik) : null;
      if (kart) {
        dolu.push(
          kart.yanda
            ? [0, kart.ust - 2, kart.sag + 2, kart.alt + 2]
            : [kart.sol - 2, kart.ust - 2, kart.sag + 2, yukseklik],
        );
      }
      const gorunenler = [...isaretlerRef.current]
        .flatMap(([slug, isaret]) => {
          const fiyat = fiyatlarNe.get(slug);
          const rota = rotaBul.get(slug);
          return fiyat && rota ? [{ slug, isaret, fiyat, rota }] : [];
        })
        .sort(
          (a, b) =>
            Number(b.slug === oncelikli) - Number(a.slug === oncelikli) ||
            b.fiyat.turSayisi - a.fiyat.turSayisi ||
            a.fiyat.fiyat - b.fiyat.fiyat ||
            a.slug.localeCompare(b.slug),
        );
      let tahminiGorunur = false;
      for (const { slug, isaret, fiyat, rota } of gorunenler) {
        const p = h.project([...rota.etiket]);
        const { genislik: w, yukseklik: y } = etiketOlcusu(slug, isaret);
        const tam: [number, number, number, number] = [p.x - w / 2 - 2, p.y - y / 2 - 2, p.x + w / 2 + 2, p.y + y / 2 + 2];
        // Seçili rotanın (ya da kartı açık rotanın) fiyatı hep yazılır.
        const mini = slug !== oncelikli && cakisiyor(tam);
        // Haritanın kenarından taşan etiket yarım görünürdü (yatay telefonda üst kenarı yapışkan süzgeç çubuğunun
        // altında kalır, ortasına dokunmak çubuğa gider): tamamı haritaya girene kadar nokta olarak görünür. Yeri yine
        // tam etiket kadar ayrılır ki kaydırırken diğer etiketler nokta ile fiyat arasında gidip gelmesin.
        const tasiyor = tam[0] < 0 || tam[1] < 0 || tam[2] > genislik || tam[3] > yukseklik;
        const nokta = mini || (tasiyor && slug !== oncelikli);
        isaret.getElement().classList.toggle("tg-fiyat-kap-mini", nokta);
        const r = NOKTA_YARICAPI;
        dolu.push(mini ? [p.x - r, p.y - r, p.x + r, p.y + r] : tam);
        if (!nokta && fiyat.tahmini && tam[2] > 0 && tam[0] < genislik && tam[3] > 0 && tam[1] < yukseklik) {
          tahminiGorunur = true;
        }
      }
      // "≈ tahmini, her şey dahil" notu yalnızca ekranda ≈'li bir fiyat yazıyorsa. Yeri hep ölçülebilsin diye
      // gizlenince de kutusu kalır (görünmez ve ekran okuyucuya kapalı).
      if (not) not.style.visibility = notGerekebilir && tahminiGorunur ? "visible" : "hidden";

      // Öncelik: seçili yer, gezilecek yerler, seçili ilin ilçeleri, seçili bölgenin illeri, diğer iller.
      // Seçili yerin adı "Gezilecek yerler" kapalıyken de, her yakınlıkta yazılır.
      const secimNe = secimRef.current;
      const seciliYerNe = seciliYerRef.current;
      const seciliYerMi = (etiket: Etiket) => etiket.tur === "yer" && etiket.yerSlug === seciliYerNe;
      const bolgede = (etiket: Etiket) =>
        secimNe.tur === "bolge" && etiket.ilKodu !== undefined && ilKoduylaBul.get(etiket.ilKodu)?.bolge === secimNe.bolge;
      const oncelik = (etiket: Etiket) =>
        seciliYerMi(etiket)
          ? -1
          : etiket.tur === "yer"
            ? etiket.sira
            : etiket.tur === "ilce"
              ? 10 + etiket.sira
              : (bolgede(etiket) ? 100 : 200) + etiket.sira;
      const uygun = (etiket: Etiket) =>
        etiket.tur === "yer"
          ? yerlerAcikRef.current || seciliYerMi(etiket)
          : etiket.tur === "ilce" || !(secimNe.tur === "il" && etiket.ilKodu === secimNe.kod);

      const hepsi = [...yerEtiketleriRef.current, ...ilceEtiketleriRef.current, ...ilEtiketleriRef.current];
      hepsi.sort((a, b) => oncelik(a) - oncelik(b));
      for (const etiket of hepsi) {
        if (etiket.tur === "il") etiket.el.style.opacity = secimNe.tur === "turkiye" || bolgede(etiket) ? "1" : "0.55";
        let goster = uygun(etiket) && (seciliYerMi(etiket) || zoom >= etiket.enAzZoom);
        if (goster) {
          const p = h.project(etiket.konum);
          const x = etiket.tur === "il" ? p.x - etiket.genislik / 2 : p.x - 5;
          const y = p.y - etiket.yukseklik / 2;
          const kutu: [number, number, number, number] = [x - 3, y - 2, x + etiket.genislik + 3, y + etiket.yukseklik + 2];
          goster = kutu[2] > 0 && kutu[0] < genislik && kutu[3] > 0 && kutu[1] < yukseklik && !cakisiyor(kutu);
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
      const katmanlar = ["yer-secili", "yer-nokta", "il-dolgu"];
      const yerKatmani = (id: string) => id === "yer-nokta" || id === "yer-secili";
      let uzerindekiIl: number | null = null;
      const uzerineGel = (kod: number | null) => {
        if (kod === uzerindekiIl) return;
        if (uzerindekiIl !== null) h.setFeatureState({ source: "iller", id: uzerindekiIl }, { uzerinde: false });
        if (kod !== null) h.setFeatureState({ source: "iller", id: kod }, { uzerinde: true });
        uzerindekiIl = kod;
      };

      // Dokunmatik ekranda "üstüne gelme" yok: ipucu çıkmaz, dokununca doğrudan seçilir.
      const fareVar = window.matchMedia("(hover: hover)").matches;
      h.on("touchstart", ipucuGizle);
      h.on("mousemove", (olay) => {
        if (!fareVar) return;
        // Fiyat etiketinin üstündeyken altındaki il öne çıkmaz, ipucu çıkmaz: etiket kendi rotasını öne çıkarır.
        if (olay.originalEvent.target instanceof Element && olay.originalEvent.target.closest(".tg-fiyat-kap")) {
          uzerineGel(null);
          ipucuGizle();
          return;
        }
        const [ilk] = h.queryRenderedFeatures(olay.point, { layers: katmanlar });
        h.getCanvas().style.cursor = ilk ? "pointer" : "";
        if (!ilk) {
          uzerineGel(null);
          ipucuGizle();
        } else if (yerKatmani(ilk.layer.id)) {
          uzerineGel(null);
          ipucuGoster(olay.point.x, olay.point.y, String(ilk.properties.ad), `${ilk.properties.il} · sayfasını aç`);
        } else {
          const il = ilKoduylaBul.get(Number(ilk.id));
          uzerineGel(il ? il.kod : null);
          if (il) ipucuGoster(olay.point.x, olay.point.y, il.ad, ilOzeti(il));
        }
      });
      h.on("mouseout", () => {
        uzerineGel(null);
        ipucuGizle();
      });
      h.on("dragstart", ipucuGizle);
      h.on("click", (olay) => {
        const [ilk] = h.queryRenderedFeatures(olay.point, { layers: katmanlar });
        // Telefonda: rota çizgisine dokununca o rotanın kartı açılır; kart açıkken boş yere dokunmak yalnızca kartı
        // kapatır (altındaki il seçilmez). Gezilecek yer noktası her zaman kendi sayfasını açar.
        if (kartModuRef.current && !(ilk && yerKatmani(ilk.layer.id))) {
          const { x, y } = olay.point;
          const rota = h
            .queryRenderedFeatures(
              [
                [x - 12, y - 12],
                [x + 12, y + 12],
              ],
              { layers: ["rota-cizgi", "rota-durak"] },
            )
            .map((parca) => String(parca.properties.slug))
            .find((slug) => fiyatlarRef.current.has(slug));
          if (rota) {
            geriCagirmalarRef.current.onKartAc(rota);
            return;
          }
          if (kartRotaRef.current) {
            geriCagirmalarRef.current.onKartAc(null);
            return;
          }
        }
        if (!ilk) return;
        ipucuGizle();
        if (yerKatmani(ilk.layer.id)) {
          geriCagirmalarRef.current.router.push(`/yerler/${ilk.properties.slug}/`);
          return;
        }
        const kod = Number(ilk.id);
        const simdiki = secimRef.current;
        if (simdiki.tur === "il" && simdiki.kod === kod) return;
        geriCagirmalarRef.current.onSecim({ tur: "il", kod });
      });
      h.on("move", yerlestirmeIste);
      // Ekran boyu değişince (telefonda etiketler kısalır) etiketler yeniden ölçülür.
      h.on("resize", () => {
        olculerRef.current.clear();
        yerlestirmeIste();
      });
    };

    async function kur() {
      setDurum("yukleniyor");
      const [ml, pm, veri, yerlesimler, komsular] = await Promise.all([
        import("maplibre-gl"),
        import("pmtiles"),
        haritaVerisiniYukle(`${TABAN}/harita/iller.topo.json`, denetleyici.signal),
        // İlçe adları ya da komşu ülkeler olmasa da harita açılır.
        yerlesimleriYukle(`${TABAN}/harita/yerlesimler.json`, denetleyici.signal).catch(() => [] as Yerlesim[]),
        komsulariYukle(`${TABAN}/harita/komsular.json`, denetleyici.signal).catch(() => null),
      ]);
      if (iptal || !kap) return;

      ml.setWorkerUrl(`${TABAN}/harita/maplibre-gl-worker.js?v=${ml.getVersion()}`);
      // DENEME: OpenStreetMap ayrıntıları tek dosyadan, parça parça okunur.
      if (!ayrintiProtokoluKayitli) {
        ml.addProtocol("pmtiles", new pm.Protocol().tile);
        ayrintiProtokoluKayitli = true;
      }
      const ayrinti = { url: `pmtiles://${location.origin}${TABAN}/harita/ayrintilar.pmtiles`, yazi: interDosyalari() };
      veriRef.current = veri;
      yerlesimlerRef.current = yerlesimler;

      const h = new ml.Map({
        container: kap,
        style: haritaStiliniKur(veri, komsular, ayrinti),
        bounds: TURKIYE_KUTUSU,
        fitBoundsOptions: { padding: turkiyePayi(kap) },
        maxBounds: KOMSU_KUTUSU,
        maxZoom: 11,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        renderWorldCopies: false,
        attributionControl: {
          customAttribution:
            'Sınırlar: Natural Earth · Yer adları: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap katkıda bulunanlar</a>',
        },
        locale: TURKCE_METINLER,
      });
      harita = h;
      haritaRef.current = h;
      (window as unknown as { __harita?: MaplibreHaritasi }).__harita = h; // DENEME: testler kamerayı oynatsın
      h.touchZoomRotate.disableRotation();
      h.keyboard.disableRotation();
      h.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");

      // Yazı katmanı: harita çiziminin üstünde, fiyat etiketlerinin altında.
      const katman = document.createElement("div");
      katman.className = "pointer-events-none absolute inset-0 overflow-hidden";
      katman.setAttribute("aria-hidden", "true");
      h.getCanvasContainer().appendChild(katman);
      katmanRef.current = katman;

      ilEtiketleriRef.current = [...veri.ilEtiketleri]
        .sort((a, b) => Number(b.kod === HEP_YAZILAN_IL) - Number(a.kod === HEP_YAZILAN_IL) || b.yaricap - a.yaricap)
        .map((il, sira) => {
          const el = document.createElement("div");
          el.className = IL_ETIKETI_SINIFI;
          el.textContent = il.ad.toLocaleUpperCase("tr-TR");
          el.style.display = "none";
          katman.appendChild(el);
          return {
            tur: "il" as const,
            el,
            konum: il.konum,
            genislik: il.ad.length * 7.4 + 4,
            yukseklik: 14,
            sira,
            enAzZoom: il.kod === HEP_YAZILAN_IL ? 0 : ilAdiZoomu(il.ad, il.yaricap),
            ilKodu: il.kod,
          };
        });

      yerEtiketleriRef.current = yerler.map((yer) => {
        const el = noktaliEtiket(yer.ad, "yer");
        katman.appendChild(el);
        return {
          tur: "yer" as const,
          el,
          konum: [yer.konum[0], yer.konum[1]] as [number, number],
          genislik: yer.ad.length * 7 + 16,
          yukseklik: 16,
          sira: 0,
          enAzZoom: 4.5,
          yerSlug: yer.slug,
        };
      });

      // Fiyat etiketleri: üstüne gelince rota öne çıkar, tıklayınca liste o rotanın turlarına iner.
      for (const rota of rotalar) {
        const kabi = document.createElement("div");
        kabi.className = "tg-fiyat-kap";
        const etiket = document.createElement("button");
        etiket.type = "button";
        etiket.className = FIYAT_SINIFI;
        etiket.dataset.rota = rota.slug;
        const fiyat = document.createElement("span");
        fiyat.className = "font-semibold";
        const ad = document.createElement("span");
        ad.className = "tg-fiyat-ad";
        // Baştaki boşluk görünmez; ekran okuyucu fiyatla adı ayrı okusun diye.
        ad.textContent = ` ${rota.kisaAd}`;
        // Görünen yazı düğmenin adının başında kalsın diye (WCAG 2.5.3) açıklama aria-label yerine gizli yazıyla.
        const aciklama = document.createElement("span");
        aciklama.className = "sr-only";
        etiket.append(fiyat, ad, aciklama);
        etiket.addEventListener("click", (olay) => {
          olay.stopPropagation();
          const { onKartAc, onRotaSec } = geriCagirmalarRef.current;
          // Telefonda alttan rotanın kartı açılır (açık kartın etiketine yeniden dokununca kapanır); masaüstünde
          // liste o rotanın turlarına iner.
          if (kartModuRef.current) onKartAc(kartRotaRef.current === rota.slug ? null : rota.slug);
          else onRotaSec(seciliRotaRef.current === rota.slug ? null : rota.slug);
        });
        // Küçük noktaya fareyle gelince ya da klavyeyle odaklanınca tam etiket görünür, fiyat okunsun.
        const ac = (acik: boolean) => kabi.classList.toggle("tg-fiyat-acik", acik);
        etiket.addEventListener("pointerenter", (olay) => {
          if (olay.pointerType === "mouse") ac(true);
          geriCagirmalarRef.current.onRotaVurgula(rota.slug);
        });
        etiket.addEventListener("pointerleave", () => {
          ac(false);
          geriCagirmalarRef.current.onRotaVurgula(null);
        });
        etiket.addEventListener("focus", () => {
          if (etiket.matches(":focus-visible")) ac(true);
          geriCagirmalarRef.current.onRotaVurgula(rota.slug);
        });
        etiket.addEventListener("blur", () => {
          ac(false);
          geriCagirmalarRef.current.onRotaVurgula(null);
        });
        kabi.append(etiket);
        const isaret = new ml.Marker({ element: kabi, anchor: "center" }).setLngLat([...rota.etiket]).addTo(h);
        isaretler.set(rota.slug, isaret);
      }

      h.once("load", () => {
        if (iptal) return;
        // Türkiye ekranı doldurduktan sonra fazla uzaklaşılmasın.
        h.setMinZoom(Math.max(3, h.getZoom() - 0.7));
        // Küçük haritada kaynak yazısı kapalı başlasın (köşedeki "i" ile açılır).
        kap.querySelector(".maplibregl-ctrl-attrib.maplibregl-compact")?.classList.remove("maplibregl-compact-show");
        olaylariBagla(h);
        setDurum("hazir");
        yerlestirmeIste();
      });
    }

    // Kap görünür olunca (telefonda liste ile harita arasında geçince) kur.
    const gozlemci = new ResizeObserver(() => {
      if (harita || iptal || kap.clientWidth === 0 || kap.clientHeight === 0) return;
      gozlemci.disconnect();
      kur().catch((hata: unknown) => {
        if (iptal) return;
        console.error("Etkileşimli harita açılamadı:", hata);
        setDurum("hata");
      });
    });
    gozlemci.observe(kap);

    return () => {
      iptal = true;
      gozlemci.disconnect();
      denetleyici.abort();
      cancelAnimationFrame(kare);
      for (const isaret of isaretler.values()) isaret.remove();
      isaretler.clear();
      harita?.remove();
      haritaRef.current = null;
      katmanRef.current = null;
      ilEtiketleriRef.current = [];
      ilceEtiketleriRef.current = [];
      yerEtiketleriRef.current = [];
    };
  }, []);

  // Seçim değişince: il ya da bölge öne çıkar, diğerleri soluklaşır, ilçe adları değişir, harita yakınlaşır.
  useEffect(() => {
    const h = haritaRef.current;
    const veri = veriRef.current;
    const kap = kapRef.current;
    const katman = katmanRef.current;
    if (durum !== "hazir" || !h || !veri || !kap || !katman) return;

    for (const il of iller) {
      const secili = secim.tur === "il" ? secim.kod === il.kod : secim.tur === "bolge" && il.bolge === secim.bolge;
      h.setFeatureState({ source: "iller", id: il.kod }, { soluk: secim.tur !== "turkiye" && !secili });
    }
    h.getSource<GeoJSONSource>("secim-siniri")?.setData(
      secim.tur === "turkiye" ? { type: "FeatureCollection", features: [] } : secimSiniri(veri, secim),
    );

    // İlçe adları sadece seçili ilde: önce il merkezi, sonra nüfusa göre. Seçili ilin kendi adı yazılmaz.
    for (const etiket of ilceEtiketleriRef.current) etiket.el.remove();
    // DENEME: il seçili değilken de yakınlaşınca bütün ilçe ve kasaba adları (önce il merkezleri, sonra nüfus).
    const ilSecili = secim.tur === "il";
    ilceEtiketleriRef.current =
      (ilSecili ? yerlesimlerRef.current.filter((yer) => yer.il === secim.kod) : yerlesimlerRef.current)
            .map((yer, sira) => {
              const el = noktaliEtiket(yer.ad, yer.sehir ? "sehir" : "ilce");
              katman.appendChild(el);
              return {
                tur: "ilce" as const,
                el,
                konum: yer.konum,
                genislik: yer.ad.length * (yer.sehir ? 7.4 : 6.7) + 14,
                yukseklik: 16,
                sira,
                enAzZoom: ilSecili ? (sira < 6 ? 6 : 7.2) : yer.sehir ? 7.4 : 8.2,
              };
            });
    yerlestirRef.current();

    const rota = seciliRotaRef.current;
    const yer = seciliYerRef.current;
    if (ilkKameraRef.current) {
      ilkKameraRef.current = false;
      if (secim.tur === "turkiye" && !rota && !yer) return;
    }
    // Rota ya da yer seçiliyse (adresten gelince) harita oraya, fiyat etiketlerine yer kalacak payla yakınlaşır.
    if (secim.tur === "turkiye" && (rota || yer)) {
      const kutu = rota ? rotaKutulari.get(rota) : yer ? yerKutusu(yer) : undefined;
      if (kutu) h.fitBounds(kutu, { padding: kenarPayi(kap) + 70, maxZoom: 6.8, duration: 900 });
      return;
    }
    if (secim.tur === "turkiye") {
      h.fitBounds(TURKIYE_KUTUSU, { padding: turkiyePayi(kap), duration: 900 });
      return;
    }
    const kutu: Kutu | undefined =
      secim.tur === "il" ? veri.ilKutulari.get(secim.kod) : veri.bolgeKutulari.get(secim.bolge);
    // İl seçilince çevresi de görünsün diye kenarda daha çok pay bırakılır.
    const il = secim.tur === "il";
    h.fitBounds(kutu ?? TURKIYE_KUTUSU, {
      padding: Math.round(kenarPayi(kap) * (il ? 2.2 : 1)),
      maxZoom: il ? 8.2 : 7.4,
      duration: 900,
    });
  }, [secim, durum]);

  // Fiyat etiketine tıklanınca (rota seçilince) harita o rotaya, seçim kalkınca önceki görünüme döner.
  const oncekiRotaRef = useRef(seciliRota);
  useEffect(() => {
    const h = haritaRef.current;
    const kap = kapRef.current;
    const veri = veriRef.current;
    if (durum !== "hazir" || !h || !kap || !veri) return;
    if (oncekiRotaRef.current === seciliRota) return;
    oncekiRotaRef.current = seciliRota;
    const s = secimRef.current;
    const yer = seciliYerRef.current;
    const kutu = seciliRota
      ? rotaKutulari.get(seciliRota)
      : yer && s.tur === "turkiye"
        ? yerKutusu(yer)
        : s.tur === "il"
          ? veri.ilKutulari.get(s.kod)
          : s.tur === "bolge"
            ? veri.bolgeKutulari.get(s.bolge)
            : TURKIYE_KUTUSU;
    if (!kutu) return;
    const padding = kutu === TURKIYE_KUTUSU ? turkiyePayi(kap) : kenarPayi(kap) + 70;
    h.fitBounds(kutu, { padding, maxZoom: 6.8, duration: 900 });
  }, [seciliRota, durum]);

  // Yer süzgeci değişince (kaldırılınca ya da başka bir yer gelince) harita ona göre yakınlaşır.
  const oncekiYerRef = useRef(seciliYer);
  useEffect(() => {
    const h = haritaRef.current;
    const kap = kapRef.current;
    const veri = veriRef.current;
    if (durum !== "hazir" || !h || !kap || !veri) return;
    if (oncekiYerRef.current === seciliYer) return;
    oncekiYerRef.current = seciliYer;
    // Rota seçiliyse harita rotada kalır; il ya da bölge seçilince onların kendi yakınlaşması çalışır.
    const s = secimRef.current;
    if (seciliRotaRef.current || s.tur !== "turkiye") return;
    if (seciliYer) {
      const kutu = yerKutusu(seciliYer);
      if (kutu) h.fitBounds(kutu, { padding: kenarPayi(kap) + 70, maxZoom: 6.8, duration: 900 });
    } else {
      h.fitBounds(TURKIYE_KUTUSU, { padding: turkiyePayi(kap), duration: 900 });
    }
  }, [seciliYer, durum]);

  // Seçili yer: halkalı turuncu nokta ve koyu yazı. Genel katmanda ikinci kez çizilmez.
  useEffect(() => {
    const h = haritaRef.current;
    if (durum !== "hazir" || !h) return;
    const secili: FilterSpecification = ["==", ["get", "slug"], seciliYer ?? ""];
    h.setFilter("yer-secili-hale", secili);
    h.setFilter("yer-secili", secili);
    h.setFilter("yer-nokta", seciliYer ? ["!=", ["get", "slug"], seciliYer] : null);
    for (const etiket of yerEtiketleriRef.current) {
      const secili = etiket.yerSlug === seciliYer;
      etiket.el.toggleAttribute("data-secili", secili);
      const yazi = etiket.el.lastElementChild;
      yazi?.classList.toggle("text-accent", !secili);
      yazi?.classList.toggle("font-semibold", !secili);
      yazi?.classList.toggle("text-ink", secili);
      yazi?.classList.toggle("font-bold", secili);
    }
    seciliYerRef.current = seciliYer;
    yerlestirRef.current();
  }, [seciliYer, durum]);

  // Tur kartına tıklanınca o turun rotasına yakınlaş.
  useEffect(() => {
    const h = haritaRef.current;
    const kap = kapRef.current;
    if (durum !== "hazir" || !h || !kap || !kameraIstegi) return;
    const kutu = rotaKutulari.get(kameraIstegi.slug);
    if (kutu) h.fitBounds(kutu, { padding: kenarPayi(kap) + 70, maxZoom: 6.8, duration: 900 });
  }, [kameraIstegi, durum]);

  // Rotalar: filtreye uymayanlar gizli; üstüne gelinen ya da seçilen rota varsa diğerleri soluk.
  useEffect(() => {
    const h = haritaRef.current;
    if (durum !== "hazir" || !h) return;
    const gizliler = rotalar.filter((rota) => !fiyatlar.has(rota.slug)).map((rota) => rota.slug);
    const odak = vurguluRota ?? seciliRota;
    const soluklar = odak ? rotalar.filter((rota) => rota.slug !== odak).map((rota) => rota.slug) : [];
    h.setPaintProperty("rota-zemin", "line-opacity", rotaGorunurlugu(gizliler, soluklar, 0.95));
    h.setPaintProperty("rota-cizgi", "line-opacity", rotaGorunurlugu(gizliler, soluklar, 1));
    h.setPaintProperty("rota-durak", "circle-opacity", rotaGorunurlugu(gizliler, soluklar, 1));
    h.setPaintProperty("rota-durak", "circle-stroke-opacity", rotaGorunurlugu(gizliler, soluklar, 1));

    // Yazılar değişebilir: etiketler yerleşirken yeniden ölçülür.
    olculerRef.current.clear();
    for (const [slug, isaret] of isaretlerRef.current) {
      const fiyat = fiyatlar.get(slug);
      const rota = rotaBul.get(slug);
      isaret.getElement().style.display = fiyat === undefined ? "none" : "";
      if (fiyat === undefined || !rota) continue;
      const secili = seciliRota === slug || kartRota === slug;
      const dugme = fiyatDugmesi(isaret);
      const ne = kartModu ? (secili ? "Kartı kapat" : "Rotanın kartını aç") : secili ? "Seçimi kaldır" : "Bu rotanın turlarını listele";
      dugme.firstElementChild!.textContent = `${fiyat.tahmini ? "≈ " : ""}${tl(fiyat.fiyat)}`;
      dugme.lastElementChild!.textContent = `: ${rota.ad}, en uygun her şey dahil fiyat${fiyat.tahmini ? " (tahmini)" : ""}. ${ne}`;
      dugme.classList.toggle("tg-fiyat-secili", secili);
      dugme.setAttribute("aria-pressed", String(secili));
      // Soluk etiketin yazısı yine okunur kalsın (WCAG 1.4.3, 4,5:1): %70'ten aşağı inmez, rota adı da koyulaşır
      // (tg-fiyat-soluk; gri ad %70'te 3,7:1'e düşüyordu).
      const soluk = soluklar.includes(slug) && !secili;
      isaret.setOpacity(soluk ? "0.7" : "1");
      isaret.getElement().classList.toggle("tg-fiyat-soluk", soluk);
    }
    yerlestirRef.current();
  }, [fiyatlar, vurguluRota, seciliRota, kartRota, kartModu, durum]);

  // Telefonda rota kartı açılınca (ya da başka rotaya geçince) harita rotayı ve fiyat etiketini kartın üstünde kalan
  // alana sığdırır; yatay telefonda kart solda durur, rota kartın sağında kalan alana sığar. Kart açıkken telefon
  // çevrilirse (kart alttan yana ya da yandan alta geçer) rota yeniden sığdırılır.
  useEffect(() => {
    const h = haritaRef.current;
    const kap = kapRef.current;
    const rota = kartRota ? rotaBul.get(kartRota) : undefined;
    const duraklar = kartRota ? rotaKutulari.get(kartRota) : undefined;
    if (durum !== "hazir" || !h || !kap || !rota || !duraklar) return;
    const [boylam, enlem] = rota.etiket;
    const kutu: Kutu = [
      [Math.min(duraklar[0][0], boylam), Math.min(duraklar[0][1], enlem)],
      [Math.max(duraklar[1][0], boylam), Math.max(duraklar[1][1], enlem)],
    ];
    const sigdir = (sure: number) => {
      // Yanlarda durakların adları ve sağdaki yakınlaştırma düğmeleri için pay.
      const yan = Math.max(kenarPayi(kap), 48);
      const alan = kartAlani(altKartRef.current, kap.clientWidth, kap.clientHeight);
      // Yukarıda düğmeler, aşağıda kart (altta duruyorsa) ve kaynak yazısı; aradaki alanda rotaya en az 120 px kalsın.
      const kart = alan && !alan.yanda ? kap.clientHeight - alan.ust : 0;
      let ust = Math.min(72, Math.max(12, kap.clientHeight - 120 - kart));
      let alt = Math.max(12, Math.min(kart + 44, kap.clientHeight - ust - 120));
      if (alan?.yanda) {
        // Yatay telefonda harita çok kısa: üst ve alt pay tam olarak kartın sağında kalan düğmelerin (Gezilecek
        // yerler, seçim) ve kaynak yazısının yüksekliği kadar.
        const kapKutusu = kap.getBoundingClientRect();
        const ustte = [...(ustSatirRef.current?.children ?? [])].map((oge) => oge.getBoundingClientRect());
        const altta = [...kap.querySelectorAll(".maplibregl-ctrl-attrib")].map((oge) => oge.getBoundingClientRect());
        ust = Math.max(12, ...ustte.filter((r) => r.height > 0).map((r) => r.bottom - kapKutusu.top + 6));
        alt = Math.max(12, ...altta.filter((r) => r.height > 0).map((r) => kapKutusu.bottom - r.top + 6));
      }
      const sol = alan?.yanda ? alan.sag + yan : yan;
      const padding = { top: ust, bottom: alt, left: sol, right: yan };
      // Kutu fiyat etiketini de kapsasın: etiket noktası kutunun kenarındaysa etiketin yarısı taşmasın (yatay
      // telefonda yer dar). Etiketin derece cinsinden boyu yakınlığa bağlı, iki adımda oturur.
      const olcu = olculerRef.current.get(rota.slug) ?? { genislik: 96, yukseklik: 30 };
      let hedef = kutu;
      for (let adim = 0; adim < 2; adim++) {
        const zoom = h.cameraForBounds(hedef, { padding, maxZoom: 6.8 })?.zoom;
        if (zoom === undefined) break;
        hedef = etiketleKutu(kutu, boylam, enlem, olcu, zoom);
      }
      h.fitBounds(hedef, { padding, maxZoom: 6.8, duration: sure });
      return alan?.yanda ?? false;
    };
    let yanda = sigdir(700);
    const cevrilince = () => {
      const simdi = kartAlani(altKartRef.current, kap.clientWidth, kap.clientHeight)?.yanda ?? false;
      if (simdi !== yanda) yanda = sigdir(0);
    };
    h.on("resize", cevrilince);
    return () => {
      h.off("resize", cevrilince);
    };
  }, [kartRota, durum]);

  // Alttaki kart yükseldikçe haritanın düğmeleri, kaynak yazısı ve "≈" notu kartın üstüne çıkar (--alt-pay). Kart
  // solda duruyorsa (yatay telefon) üstteki düğmeler kartın sağına geçer (--sol-pay).
  useEffect(() => {
    const yuva = altKartRef.current;
    const sarici = sariciRef.current;
    const kap = kapRef.current;
    if (!yuva || !sarici || !kap) return;
    const gozlemci = new ResizeObserver(() => {
      const alan = kartAlani(yuva, kap.clientWidth, kap.clientHeight);
      sarici.style.setProperty("--alt-pay", `${alan && !alan.yanda ? yuva.offsetHeight : 0}px`);
      sarici.style.setProperty("--sol-pay", `${alan?.yanda ? alan.sag : 0}px`);
    });
    gozlemci.observe(yuva);
    return () => gozlemci.disconnect();
  }, []);

  // Gezilecek yerler düğmesi: turuncu noktalar ve adları.
  useEffect(() => {
    const h = haritaRef.current;
    if (durum !== "hazir" || !h) return;
    h.setLayoutProperty("yer-nokta", "visibility", yerlerAcik ? "visible" : "none");
    yerlerAcikRef.current = yerlerAcik;
    yerlestirRef.current();
  }, [yerlerAcik, durum]);

  const seciliRotaAdi = seciliRota ? rotalar.find((r) => r.slug === seciliRota)?.ad : undefined;
  const seciliYerAdi = seciliYer ? yerBul.get(seciliYer)?.ad : undefined;
  const secimYazisi = seciliRotaAdi
    ? `${seciliRotaAdi} rotası`
    : seciliYerAdi
      ? seciliYerAdi
      : secim.tur !== "turkiye"
        ? secimAdi(secim)
        : null;
  // Haritadaki seçimi kaldırma sırası (çarpı düğmesi ve Esc): önce rota, sonra yer, sonra il ya da bölge.
  // Çarpılı yazı ya da odaktaki fiyat etiketi kaybolursa odak "Gezilecek yerler" düğmesine geçer, sayfanın başına düşmez.
  const secimiKaldir = () => {
    if (seciliRota) onRotaSec(null);
    else if (seciliYer) onYerKaldir();
    else if (secim.tur !== "turkiye") onSecim({ tur: "turkiye" });
    odakBostaKalirsa(() => yerlerDugmesiRef.current);
  };

  return (
    <div
      ref={sariciRef}
      className={`tg-tur-haritasi relative overflow-hidden bg-[#d8e3e7] ${className}`}
      onKeyDown={(olay) => {
        if (olay.key !== "Escape") return;
        // Esc önce alttaki kartı kapatır, sonra seçimleri sırayla kaldırır.
        if (kartRota) onKartAc(null);
        else secimiKaldir();
      }}
    >
      {/* MapLibre bu kaba kendi konumunu (relative) verdiği için boyutu yüzde ile veriliyor. */}
      <div ref={kapRef} className="h-full w-full" role="region" aria-label="Etkileşimli Türkiye haritası" />

      {durum !== "hazir" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#d8e3e7] p-6">
          <TurkiyeHaritasi
            baslik="Türkiye haritası üzerinde tur rotaları"
            rotalar={rotalar.map((rota) => ({ id: rota.slug, duraklar: rota.duraklar.map((d) => d.konum) }))}
            className="h-auto w-full max-w-3xl opacity-70"
          />
          <p className="text-sm text-ink-soft" role="status">
            {durum === "hata" ? "Etkileşimli harita bu tarayıcıda açılamadı." : "Harita yükleniyor…"}
          </p>
        </div>
      )}

      {/* Kart solda açıkken (yatay telefon) üstteki düğmeler kartın sağında durur. */}
      <div
        ref={ustSatirRef}
        className="pointer-events-none absolute right-3 top-3 z-10 flex items-start justify-between gap-2"
        style={{ left: "calc(var(--sol-pay, 0px) + 0.75rem)" }}
      >
        {secimYazisi ? (
          <button
            type="button"
            onClick={secimiKaldir}
            className="pointer-events-auto inline-flex min-w-0 items-center gap-2 rounded-full bg-ink py-2 pl-4 pr-3 text-sm font-semibold text-white shadow-lg transition hover:bg-ink/90"
          >
            <span className="truncate">{secimYazisi}</span>
            <CarpiIkonu className="h-4 w-4 shrink-0" />
            <span className="sr-only">: seçimi kaldır</span>
          </button>
        ) : (
          // Kart açıkken ipucu yok: o sırada haritaya dokunmak ili seçmez, kartı kapatır.
          !kartRota && (
            <p className="rounded-full bg-surface px-4 py-2 text-sm font-medium text-ink-soft shadow-md">
              <span className="hidden sm:inline kisa:hidden">Bir ile tıkla, harita oraya yakınlaşsın</span>
              <span className="sm:hidden kisa:inline">Bir ile dokun, yakınlaşsın</span>
            </p>
          )
        )}
        <button
          ref={yerlerDugmesiRef}
          type="button"
          aria-pressed={yerlerAcik}
          onClick={() => setYerlerAcik((acik) => !acik)}
          className={`pointer-events-auto ml-auto inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold shadow-md transition ${
            yerlerAcik ? "border-accent bg-accent text-white" : "border-line bg-surface text-ink hover:border-ink"
          }`}
        >
          <KonumIkonu className="h-4 w-4" />
          Gezilecek yerler
        </button>
      </div>

      <div
        ref={ipucuRef}
        hidden
        className="pointer-events-none absolute left-0 top-0 z-20 max-w-60 rounded-lg bg-ink px-3 py-2 text-xs leading-snug text-white shadow-lg"
      />

      {/* Haritada "≈" ile yazan bir fiyat görünürken: ne anlama geldiği (sol altta, kaynak yazısı sağ altta). */}
      <p
        ref={notRef}
        style={{ visibility: "hidden" }}
        className="tg-harita-notu pointer-events-none absolute left-2 z-10 rounded-full bg-surface/90 px-2.5 py-1 text-xs text-ink-soft shadow-sm"
      >
        <span className="font-semibold text-ink">≈</span> tahmini, her şey dahil
      </p>

      {/* Telefonda alttan açılan rota kartı (masaüstünde yok). Yatay telefonda (kisa) solda, haritanın boyunca. */}
      <div ref={altKartRef} className="pointer-events-none absolute inset-x-0 bottom-0 z-20 lg:hidden kisa:right-auto kisa:top-0">
        {children}
      </div>

      {/* Ekran okuyuculara seçimi kısaca söyler. */}
      <p className="sr-only" aria-live="polite">
        {durum === "hazir" && secimYazisi ? `Harita: ${secimYazisi}` : ""}
      </p>
    </div>
  );
}
