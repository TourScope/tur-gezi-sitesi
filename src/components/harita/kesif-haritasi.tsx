"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import type { GeoJSONSource, Map as MaplibreHaritasi, Marker } from "maplibre-gl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AsagiIkonu, OkIkonu } from "@/components/ikonlar";
import { alfabetikIller, bolgeBul, bolgeler, ilAdiylaBul, ilKoduylaBul, iller, type BolgeId, type Il } from "@/data/iller";
import { rotalar, type Rota } from "@/data/rotalar";
import { yerler } from "@/data/yerler";
import { geceAraligi, tl } from "@/lib/bicim";
import { altlikStiliniGetir, haritaStiliniKur, rotaGorunurlugu, TURKCE_METINLER } from "@/lib/harita-stili";
import { haritaVerisiniYukle, secimSiniri, TURKIYE_KUTUSU, type HaritaVerisi, type Kutu } from "@/lib/harita-verisi";

// Site GitHub Pages'te bir alt klasörde yayınlandığı için dosya adreslerinin başına o klasör eklenir.
const TABAN = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Secim = { tur: "turkiye" } | { tur: "bolge"; bolge: BolgeId } | { tur: "il"; kod: number };
type Durum = "yukleniyor" | "hazir" | "hata";

const TURKIYE: Secim = { tur: "turkiye" };

const ilinRotalari = (ad: string) => rotalar.filter((rota) => rota.duraklar.some((durak) => durak.il === ad));
const ilinYerleri = (ad: string) => yerler.filter((yer) => yer.il === ad);
const bolgeninRotalari = (bolge: BolgeId) =>
  rotalar.filter((rota) => rota.duraklar.some((durak) => ilAdiylaBul.get(durak.il)?.bolge === bolge));

/** Seçili il ya da bölgeden geçen rotalar; bütün Türkiye seçiliyse null (hepsi). */
function secimRotalari(secim: Secim): Set<string> | null {
  if (secim.tur === "turkiye") return null;
  const liste =
    secim.tur === "il" ? ilinRotalari(ilKoduylaBul.get(secim.kod)?.ad ?? "") : bolgeninRotalari(secim.bolge);
  return new Set(liste.map((rota) => rota.slug));
}

/** Haritada bir ilin üstüne gelince çıkan kısa bilgi. */
function ilOzeti(il: Il): string {
  const parcalar = [bolgeBul.get(il.bolge)?.ad ?? ""];
  const rotaSayisi = ilinRotalari(il.ad).length;
  const yerSayisi = ilinYerleri(il.ad).length;
  if (rotaSayisi) parcalar.push(`${rotaSayisi} rota`);
  if (yerSayisi) parcalar.push(`${yerSayisi} gezilecek yer`);
  if (!rotaSayisi && !yerSayisi) parcalar.push("yakınlaşmak için tıkla");
  return parcalar.join(" · ");
}

/** Yakınlaşırken haritanın kenarında bırakılan boşluk (piksel). */
const kenarPayi = (kap: HTMLElement) => Math.round(Math.min(56, Math.max(18, kap.clientWidth * 0.06)));

/** Haritayı seçili ile, bölgeye ya da bütün Türkiye'ye yakınlaştırır. */
function kamerayiSigdir(h: MaplibreHaritasi, veri: HaritaVerisi, kap: HTMLElement, secim: Secim) {
  const kutu: Kutu | undefined =
    secim.tur === "il"
      ? veri.ilKutulari.get(secim.kod)
      : secim.tur === "bolge"
        ? veri.bolgeKutulari.get(secim.bolge)
        : TURKIYE_KUTUSU;
  if (kutu) h.fitBounds(kutu, { padding: kenarPayi(kap), maxZoom: secim.tur === "il" ? 8.6 : 7.4, duration: 900 });
}

/** Seçimin kısa adı ve açıklaması (telefonda harita üstündeki kutu için). */
function secimBasligi(secim: Secim): { baslik: string; aciklama: string } | null {
  if (secim.tur === "il") {
    const il = ilKoduylaBul.get(secim.kod);
    return il ? { baslik: il.ad, aciklama: ilOzeti(il).replace(" · yakınlaşmak için tıkla", "") } : null;
  }
  if (secim.tur === "bolge") {
    const bolge = bolgeBul.get(secim.bolge);
    const rotaSayisi = bolgeninRotalari(secim.bolge).length;
    return bolge
      ? {
          baslik: `${bolge.ad} Bölgesi`,
          aciklama: `${iller.filter((il) => il.bolge === bolge.id).length} il${rotaSayisi ? ` · ${rotaSayisi} rota` : ""}`,
        }
      : null;
  }
  return null;
}

const ETIKET_SINIFI =
  "hidden items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1.5 text-sm shadow-md transition hover:z-10 hover:border-brand hover:shadow-lg md:inline-flex";

type Props = {
  /** Etkileşimli harita yüklenene kadar (ya da açılamazsa) görünen basit harita. */
  yedek: ReactNode;
  className?: string;
};

/**
 * Zillow benzeri keşif haritası: bölgeler renkli, il sınırları belli; bir ile tıklayınca harita oraya
 * yakınlaşır ve yandaki panelde o ilden geçen turlar ve gezilecek yerler listelenir.
 */
export function KesifHaritasi({ yedek, className = "" }: Props) {
  const router = useRouter();
  const kartRef = useRef<HTMLDivElement>(null);
  const kapRef = useRef<HTMLDivElement>(null);
  const ipucuRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const haritaRef = useRef<MaplibreHaritasi | null>(null);
  const veriRef = useRef<HaritaVerisi | null>(null);
  const etiketlerRef = useRef(new Map<string, Marker>());
  const yonlendiriciRef = useRef(router);
  const ilkKameraRef = useRef(true);
  const secimRef = useRef<Secim>(TURKIYE);

  const [durum, setDurum] = useState<Durum>("yukleniyor");
  const [secim, setSecim] = useState<Secim>(TURKIYE);
  const [vurguluRota, setVurguluRota] = useState<string | null>(null);

  useEffect(() => {
    yonlendiriciRef.current = router;
  }, [router]);
  useEffect(() => {
    secimRef.current = secim;
  }, [secim]);

  // Haritayı bir kez kur: harita kütüphanesi, il sınırları ve altlık harita aynı anda yüklenir.
  useEffect(() => {
    const kap = kapRef.current;
    const kart = kartRef.current;
    const ipucu = ipucuRef.current;
    const etiketler = etiketlerRef.current;
    if (!kap || !kart || !ipucu) return;

    let iptal = false;
    let harita: MaplibreHaritasi | undefined;
    const isaretler: Marker[] = [];
    const denetleyici = new AbortController();

    const ipucuGoster = (x: number, y: number, baslik: string, aciklama: string) => {
      const ust = document.createElement("strong");
      ust.className = "block text-sm font-semibold";
      ust.textContent = baslik;
      const alt = document.createElement("span");
      alt.className = "block text-white/75";
      alt.textContent = aciklama;
      ipucu.replaceChildren(ust, alt);
      ipucu.hidden = false;
      const sola = x > kap.clientWidth - 220;
      ipucu.style.transform = sola ? `translate(calc(${x - 14}px - 100%), ${y + 14}px)` : `translate(${x + 14}px, ${y + 14}px)`;
    };
    const ipucuGizle = () => {
      ipucu.hidden = true;
    };

    const olaylariBagla = (h: MaplibreHaritasi) => {
      const katmanlar = ["yer-nokta", "il-dolgu"];
      let uzerindekiIl: number | null = null;
      const uzerineGel = (kod: number | null) => {
        if (kod === uzerindekiIl) return;
        if (uzerindekiIl !== null) h.setFeatureState({ source: "iller", id: uzerindekiIl }, { uzerinde: false });
        if (kod !== null) h.setFeatureState({ source: "iller", id: kod }, { uzerinde: true });
        uzerindekiIl = kod;
      };

      h.on("mousemove", (olay) => {
        const [ilk] = h.queryRenderedFeatures(olay.point, { layers: katmanlar });
        h.getCanvas().style.cursor = ilk ? "pointer" : "";
        if (!ilk) {
          uzerineGel(null);
          ipucuGizle();
        } else if (ilk.layer.id === "yer-nokta") {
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
        if (!ilk) return;
        ipucuGizle();
        if (ilk.layer.id === "yer-nokta") {
          yonlendiriciRef.current.push(`/yerler/${ilk.properties.slug}/`);
        } else {
          setSecim({ tur: "il", kod: Number(ilk.id) });
        }
      });
    };

    async function kur() {
      const [ml, veri, altlik] = await Promise.all([
        import("maplibre-gl"),
        haritaVerisiniYukle(`${TABAN}/harita/iller.topo.json`, denetleyici.signal),
        altlikStiliniGetir(denetleyici.signal),
      ]);
      if (iptal || !kap || !kart) return;

      ml.setWorkerUrl(`${TABAN}/harita/maplibre-gl-worker.js?v=${ml.getVersion()}`);
      veriRef.current = veri;

      const h = new ml.Map({
        container: kap,
        style: haritaStiliniKur(altlik, veri),
        bounds: TURKIYE_KUTUSU,
        fitBoundsOptions: { padding: kenarPayi(kap) },
        maxBounds: [
          [15, 29],
          [55, 48],
        ],
        minZoom: 3,
        maxZoom: 12,
        // Sayfa kayarken harita takılmasın: bilgisayarda Ctrl ile, telefonda iki parmakla yakınlaşır.
        cooperativeGestures: true,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        renderWorldCopies: false,
        attributionControl: { compact: true, customAttribution: "İl sınırları: Natural Earth" },
        locale: TURKCE_METINLER,
      });
      harita = h;
      haritaRef.current = h;
      h.touchZoomRotate.disableRotation();
      h.keyboard.disableRotation();
      h.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      // Tam ekran bütün kartı (bölge düğmeleri, harita, panel) büyütür; boyut değişince seçim yeniden sığdırılır.
      const tamEkran = new ml.FullscreenControl({ container: kart });
      const yenidenSigdir = () => h.once("resize", () => kamerayiSigdir(h, veri, kap, secimRef.current));
      tamEkran.on("fullscreenstart", yenidenSigdir);
      tamEkran.on("fullscreenend", yenidenSigdir);
      h.addControl(tamEkran, "top-right");

      // Fiyat etiketleri: üstüne gelince rota öne çıkar, tıklayınca o rotanın turlarına gider.
      for (const rota of rotalar) {
        const etiket = document.createElement("a");
        etiket.href = `${TABAN}/turlar/?rota=${rota.slug}`;
        etiket.className = ETIKET_SINIFI;
        etiket.setAttribute("aria-label", `${rota.ad}: en düşük başlangıç fiyatı ${tl(rota.enDusukFiyat)}`);
        const fiyat = document.createElement("span");
        fiyat.className = "font-semibold text-ink";
        fiyat.textContent = tl(rota.enDusukFiyat);
        const ad = document.createElement("span");
        ad.className = "text-ink-soft";
        ad.textContent = rota.kisaAd;
        etiket.append(fiyat, ad);
        etiket.addEventListener("click", (olay) => {
          if (olay.metaKey || olay.ctrlKey || olay.shiftKey || olay.button !== 0) return;
          olay.preventDefault();
          yonlendiriciRef.current.push(`/turlar/?rota=${rota.slug}`);
        });
        etiket.addEventListener("mouseenter", () => setVurguluRota(rota.slug));
        etiket.addEventListener("mouseleave", () => setVurguluRota(null));
        etiket.addEventListener("focus", () => setVurguluRota(rota.slug));
        etiket.addEventListener("blur", () => setVurguluRota(null));
        const isaret = new ml.Marker({ element: etiket, anchor: "center" }).setLngLat([...rota.etiket]).addTo(h);
        isaretler.push(isaret);
        etiketler.set(rota.slug, isaret);
      }

      h.once("load", () => {
        if (iptal) return;
        olaylariBagla(h);
        setDurum("hazir");
      });
    }

    kur().catch((hata: unknown) => {
      if (iptal) return;
      console.error("Etkileşimli harita açılamadı:", hata);
      setDurum("hata");
    });

    return () => {
      iptal = true;
      denetleyici.abort();
      for (const isaret of isaretler) isaret.remove();
      etiketler.clear();
      harita?.remove();
      haritaRef.current = null;
    };
  }, []);

  // Seçim değişince: seçili il ya da bölge öne çıkar, diğerleri soluklaşır, harita oraya yakınlaşır.
  useEffect(() => {
    const h = haritaRef.current;
    const veri = veriRef.current;
    const kap = kapRef.current;
    if (durum !== "hazir" || !h || !veri || !kap) return;

    for (const il of iller) {
      const secili = secim.tur === "il" && secim.kod === il.kod;
      const soluk = (secim.tur === "il" && !secili) || (secim.tur === "bolge" && il.bolge !== secim.bolge);
      h.setFeatureState({ source: "iller", id: il.kod }, { secili, soluk });
    }
    h.getSource<GeoJSONSource>("secim-siniri")?.setData(
      secim.tur === "turkiye" ? { type: "FeatureCollection", features: [] } : secimSiniri(veri, secim),
    );

    if (ilkKameraRef.current) {
      ilkKameraRef.current = false;
      if (secim.tur === "turkiye") return;
    }
    kamerayiSigdir(h, veri, kap, secim);
  }, [secim, durum]);

  // Rotaları öne çıkar: fiyat etiketinin üstündeki rota ya da seçili ilden/bölgeden geçen rotalar.
  const oneCikanlar = useMemo(() => secimRotalari(secim), [secim]);
  useEffect(() => {
    const h = haritaRef.current;
    if (durum !== "hazir" || !h) return;
    const soluklar = rotalar
      .filter((rota) => (vurguluRota ? rota.slug !== vurguluRota : oneCikanlar ? !oneCikanlar.has(rota.slug) : false))
      .map((rota) => rota.slug);
    h.setPaintProperty("rota-zemin", "line-opacity", rotaGorunurlugu(soluklar, 0.95));
    h.setPaintProperty("rota-cizgi", "line-opacity", rotaGorunurlugu(soluklar, 1));
    h.setPaintProperty("rota-durak", "circle-opacity", rotaGorunurlugu(soluklar, 1));
    h.setPaintProperty("rota-durak", "circle-stroke-opacity", rotaGorunurlugu(soluklar, 1));
    for (const [slug, isaret] of etiketlerRef.current) isaret.setOpacity(soluklar.includes(slug) ? "0.4" : "1");
  }, [vurguluRota, oneCikanlar, durum]);

  const etkinBolge = secim.tur === "bolge" ? secim.bolge : secim.tur === "il" ? ilKoduylaBul.get(secim.kod)?.bolge : null;
  const ozet = durum === "hazir" ? secimBasligi(secim) : null;

  return (
    <div
      ref={kartRef}
      onKeyDown={(olay) => {
        if (olay.key === "Escape" && secim.tur !== "turkiye") setSecim(TURKIYE);
      }}
      className={`tg-kesif rounded-3xl border border-line bg-surface p-3 shadow-sm sm:p-4 ${className}`}
    >
      <div role="toolbar" aria-label="Bölgeler" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        <BolgeDugmesi etkin={secim.tur === "turkiye"} onClick={() => setSecim(TURKIYE)}>
          Tüm Türkiye
        </BolgeDugmesi>
        {bolgeler.map((bolge) => (
          <BolgeDugmesi
            key={bolge.id}
            etkin={secim.tur === "bolge" && secim.bolge === bolge.id}
            yari={secim.tur === "il" && etkinBolge === bolge.id}
            renk={bolge.renk}
            onClick={() => setSecim({ tur: "bolge", bolge: bolge.id })}
          >
            {bolge.kisaAd}
          </BolgeDugmesi>
        ))}
      </div>

      <div className="tg-kesif-govde mt-3 flex flex-col gap-4 lg:flex-row">
        <div className="tg-kesif-harita relative h-[320px] overflow-hidden rounded-2xl border border-line bg-[#f2f3f0] sm:h-[420px] lg:h-[540px] lg:flex-1">
          {/* MapLibre bu kaba kendi konumunu (relative) verdiği için boyutu yüzde ile veriliyor. */}
          <div ref={kapRef} className="h-full w-full" role="region" aria-label="Etkileşimli Türkiye haritası" />
          {durum !== "hazir" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-paper p-4">
              <div className="w-full max-w-3xl">{yedek}</div>
              <p className="text-xs text-ink-soft" role="status">
                {durum === "hata"
                  ? "Etkileşimli harita bu tarayıcıda açılamadı; basit harita gösteriliyor."
                  : "Harita yükleniyor…"}
              </p>
            </div>
          )}
          {ozet && (
            <div className="absolute left-2 top-2 z-10 max-w-[68%] rounded-xl border border-line bg-surface/95 px-3 py-2 shadow-md lg:hidden">
              <p className="truncate text-sm font-semibold text-ink">{ozet.baslik}</p>
              <p className="truncate text-xs text-ink-soft">{ozet.aciklama}</p>
              <button
                type="button"
                onClick={() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand"
              >
                Ayrıntılar
                <AsagiIkonu className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <div
            ref={ipucuRef}
            hidden
            className="pointer-events-none absolute left-0 top-0 z-20 max-w-60 rounded-lg bg-ink px-3 py-2 text-xs leading-snug text-white shadow-lg"
          />
        </div>

        <aside
          ref={panelRef}
          aria-label="Seçilen yerin ayrıntıları"
          className="tg-kesif-panel scroll-mt-20 rounded-2xl border border-line bg-surface p-4 lg:h-[540px] lg:w-80 lg:shrink-0 lg:overflow-y-auto"
        >
          <IlSecimi secim={secim} onSec={setSecim} />
          <div className="mt-4">
            {secim.tur === "il" ? (
              <IlPaneli kod={secim.kod} onSec={setSecim} onRotaVurgula={setVurguluRota} />
            ) : secim.tur === "bolge" ? (
              <BolgePaneli bolgeId={secim.bolge} onSec={setSecim} onRotaVurgula={setVurguluRota} />
            ) : (
              <TurkiyePaneli onRotaVurgula={setVurguluRota} />
            )}
          </div>
        </aside>
      </div>

      {/* Ekran okuyuculara seçimi kısaca söyler (panelin tamamını okutmadan). */}
      <p className="sr-only" aria-live="polite">
        {ozet ? `${ozet.baslik} seçildi. ${ozet.aciklama}.` : ""}
      </p>

      <p className="mt-3 px-1 text-xs leading-relaxed text-ink-soft">
        Renkler 7 coğrafi bölgeyi gösteriyor. Bir ile tıklayınca harita oraya yakınlaşır. Çizgiler tur rotaları;
        etikette o rotadaki en uygun başlangıç fiyatı yazıyor.
      </p>
    </div>
  );
}

type SecimDegistir = (secim: Secim) => void;
type RotaVurgula = (slug: string | null) => void;

function BolgeDugmesi({
  etkin,
  yari = false,
  renk,
  onClick,
  children,
}: {
  etkin: boolean;
  yari?: boolean;
  renk?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const gorunum = etkin
    ? "border-ink bg-ink text-white"
    : yari
      ? "border-ink bg-surface text-ink"
      : "border-line bg-surface text-ink hover:border-ink";
  return (
    <button
      type="button"
      aria-pressed={etkin}
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium transition ${gorunum}`}
    >
      {renk && <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: renk }} />}
      {children}
    </button>
  );
}

function IlSecimi({ secim, onSec }: { secim: Secim; onSec: SecimDegistir }) {
  return (
    <label className="block">
      <span className="sr-only">İl seç</span>
      <span className="relative block">
        <select
          value={secim.tur === "il" ? String(secim.kod) : ""}
          onChange={(olay) => onSec(olay.target.value ? { tur: "il", kod: Number(olay.target.value) } : TURKIYE)}
          className="w-full appearance-none rounded-xl border border-line bg-paper py-2.5 pl-3 pr-9 text-sm text-ink focus:border-ink focus:outline-none"
        >
          <option value="">İl seç (81 il)</option>
          {bolgeler.map((bolge) => (
            <optgroup key={bolge.id} label={bolge.ad}>
              {alfabetikIller
                .filter((il) => il.bolge === bolge.id)
                .map((il) => (
                  <option key={il.kod} value={il.kod}>
                    {il.ad}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <AsagiIkonu className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
      </span>
    </label>
  );
}

function GeriDugmesi({ onSec }: { onSec: SecimDegistir }) {
  return (
    <button
      type="button"
      onClick={() => onSec(TURKIYE)}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition hover:text-ink"
    >
      <OkIkonu className="h-4 w-4 rotate-180" />
      Tüm Türkiye
    </button>
  );
}

function RenkNoktasi({ renk }: { renk: string }) {
  return <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: renk }} />;
}

function TurkiyePaneli({ onRotaVurgula }: { onRotaVurgula: RotaVurgula }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">7 bölge · 81 il</p>
      <h3 className="mt-1 font-display text-2xl font-semibold text-ink">Türkiye</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        Haritada bir ile tıkla, oraya yakınlaşsın. Bölgeleri yukarıdaki düğmelerden seçebilirsin.
      </p>
      <RotaListesi baslik="Haritadaki rotalar" liste={rotalar} onRotaVurgula={onRotaVurgula} />
    </div>
  );
}

function BolgePaneli({
  bolgeId,
  onSec,
  onRotaVurgula,
}: {
  bolgeId: BolgeId;
  onSec: SecimDegistir;
  onRotaVurgula: RotaVurgula;
}) {
  const bolge = bolgeBul.get(bolgeId);
  if (!bolge) return null;
  const bolgeIlleri = alfabetikIller.filter((il) => il.bolge === bolgeId);
  const liste = bolgeninRotalari(bolgeId);
  return (
    <div>
      <GeriDugmesi onSec={onSec} />
      <p className="mt-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
        <RenkNoktasi renk={bolge.renk} />
        Bölge · {bolgeIlleri.length} il
      </p>
      <h3 className="mt-1 font-display text-2xl font-semibold text-ink">{bolge.ad}</h3>
      {liste.length > 0 ? (
        <RotaListesi baslik="Bu bölgeden geçen rotalar" liste={liste} onRotaVurgula={onRotaVurgula} />
      ) : (
        <BosNot>Bu bölge için henüz örnek rota yok. Gerçek turlar eklenince burada listelenecek.</BosNot>
      )}
      <h4 className="mt-5 text-sm font-semibold text-ink">İller</h4>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {bolgeIlleri.map((il) => (
          <li key={il.kod}>
            <button
              type="button"
              onClick={() => onSec({ tur: "il", kod: il.kod })}
              className="rounded-full border border-line bg-surface px-2.5 py-1 text-sm text-ink transition hover:border-ink"
            >
              {il.ad}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function IlPaneli({ kod, onSec, onRotaVurgula }: { kod: number; onSec: SecimDegistir; onRotaVurgula: RotaVurgula }) {
  const il = ilKoduylaBul.get(kod);
  const bolge = il ? bolgeBul.get(il.bolge) : undefined;
  if (!il || !bolge) return null;
  const liste = ilinRotalari(il.ad);
  const yerListesi = ilinYerleri(il.ad);
  return (
    <div>
      <GeriDugmesi onSec={onSec} />
      <button
        type="button"
        onClick={() => onSec({ tur: "bolge", bolge: bolge.id })}
        className="mt-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-soft transition hover:text-ink"
      >
        <RenkNoktasi renk={bolge.renk} />
        {bolge.ad} Bölgesi
      </button>
      <h3 className="mt-1 font-display text-2xl font-semibold text-ink">{il.ad}</h3>

      {liste.length > 0 && (
        <RotaListesi baslik="Bu ilde durağı olan turlar" liste={liste} ilAdi={il.ad} onRotaVurgula={onRotaVurgula} />
      )}

      {yerListesi.length > 0 && (
        <>
          <h4 className="mt-5 text-sm font-semibold text-ink">Gezilecek yerler</h4>
          <ul className="mt-2 space-y-1">
            {yerListesi.map((yer) => (
              <li key={yer.slug}>
                <Link
                  href={`/yerler/${yer.slug}/`}
                  className="flex items-start gap-2.5 rounded-xl px-2 py-2 transition hover:bg-paper"
                >
                  <span aria-hidden="true" className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 font-semibold text-ink">
                      {yer.ad}
                      {yer.unesco && (
                        <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand-strong">
                          UNESCO
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">{yer.ozet}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {liste.length === 0 && yerListesi.length === 0 && (
        <BosNot>
          {il.ad} için henüz örnek tur ya da gezilecek yer eklenmedi. Gerçek veriler gelince burada listelenecek.
        </BosNot>
      )}

      <Link
        href={`/turlar/?nereye=${encodeURIComponent(il.ad)}`}
        className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong"
      >
        {il.ad} turlarını göster
        <OkIkonu className="h-4 w-4" />
      </Link>
    </div>
  );
}

function RotaListesi({
  baslik,
  liste,
  ilAdi,
  onRotaVurgula,
}: {
  baslik: string;
  liste: Rota[];
  /** Verilirse her rotanın bu ildeki durakları da yazılır. */
  ilAdi?: string;
  onRotaVurgula: RotaVurgula;
}) {
  return (
    <>
      <h4 className="mt-5 text-sm font-semibold text-ink">{baslik}</h4>
      <ul className="mt-2 space-y-1">
        {liste.map((rota) => {
          const buIldekiDuraklar = ilAdi ? rota.duraklar.filter((durak) => durak.il === ilAdi).map((d) => d.ad) : [];
          return (
            <li key={rota.slug}>
              <Link
                href={`/turlar/?rota=${rota.slug}`}
                onMouseEnter={() => onRotaVurgula(rota.slug)}
                onMouseLeave={() => onRotaVurgula(null)}
                onFocus={() => onRotaVurgula(rota.slug)}
                onBlur={() => onRotaVurgula(null)}
                className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 transition hover:bg-paper"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ink">{rota.ad}</span>
                  <span className="block truncate text-xs text-ink-soft">
                    {buIldekiDuraklar.length > 0
                      ? buIldekiDuraklar.join(", ")
                      : `${geceAraligi(rota.gece)} · ${rota.turSayisi} tur`}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-[11px] text-ink-soft">en düşük</span>
                  <span className="block text-sm font-semibold text-ink">{tl(rota.enDusukFiyat)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function BosNot({ children }: { children: ReactNode }) {
  return <p className="mt-5 rounded-xl bg-paper p-3 text-sm leading-relaxed text-ink-soft">{children}</p>;
}
