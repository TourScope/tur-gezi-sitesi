"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CarpiIkonu } from "@/components/ikonlar";
import { kisaTarih } from "@/components/turlar/tur-karti";
import { geceAraligi, tl } from "@/lib/bicim";
import { tahminiFiyatMi, type RotaGrubu } from "@/lib/tur-aramasi";

type Props = {
  grup: RotaGrubu;
  onKapat: () => void;
  /** "N turu gör": liste o rotanın turlarıyla açılır. */
  onTurlariGor: (slug: string) => void;
};

/** Kart aşağı doğru bu kadar sürüklenince kapanır (piksel). */
const KAPATMA_MESAFESI = 64;

/** Kısa ekran (yatay telefon), globals.css'teki `kisa` ile aynı: kart solda durur, aşağı kaydırınca kapanmaz. */
const KISA_EKRAN = "(max-width: 63.98rem) and (max-height: 30rem)";

/**
 * Telefon ve tablette haritada bir rotaya dokununca alttan açılan kart (docs/sayfalar/turlar.md §6): rota adı, en
 * uygun her şey dahil fiyat, durak sayısı, gece aralığı ve en yakın kalkış; düğme listeye ya da tek turun sayfasına
 * gider. X düğmesi, aşağı kaydırma, Esc ya da haritada boş yere dokunma kapatır. Adres ve tarayıcı geçmişi değişmez.
 * Ekranın en fazla %40'ını kaplar. Tablette ekranın altında ortada, köşeleri yuvarlak. Yatay telefonda harita çok
 * kısa kaldığı için kart solda durur, rota sağında görünür. Başlık ve düğme hep görünür; yer kalmazsa aradaki
 * bilgiler kendi içinde kayar.
 */
export function RotaAltKarti({ grup, onKapat, onTurlariGor }: Props) {
  const { rota, turlar } = grup;
  const kartRef = useRef<HTMLDivElement>(null);
  const bilgiRef = useRef<HTMLDivElement>(null);
  const baslikRef = useRef<HTMLHeadingElement>(null);
  const onKapatRef = useRef(onKapat);
  useEffect(() => {
    onKapatRef.current = onKapat;
  });

  // Kart açılınca (ya da başka bir rotaya geçince) odak başlığa gelir: ekran okuyucu önce rotanın adını duyar.
  useEffect(() => {
    baslikRef.current?.focus({ preventScroll: true });
  }, [rota.slug]);

  // Aşağı kaydırınca kapanır. Bilgiler kaydırılmışsa önce onlar başa döner, kart ondan sonra iner.
  useEffect(() => {
    const kart = kartRef.current;
    if (!kart) return;
    const kisaEkran = window.matchMedia(KISA_EKRAN);
    let baslangic: number | null = null;
    let bilgide = false;
    let fark = 0;
    const birak = () => {
      kart.style.transition = "";
      kart.style.transform = "";
    };
    const basla = (olay: TouchEvent) => {
      baslangic = olay.touches.length === 1 && !kisaEkran.matches ? olay.touches[0].clientY : null;
      bilgide = olay.target instanceof Node && (bilgiRef.current?.contains(olay.target) ?? false);
      fark = 0;
    };
    const kaydir = (olay: TouchEvent) => {
      if (baslangic === null) return;
      const y = olay.touches[0].clientY;
      if (bilgide && (bilgiRef.current?.scrollTop ?? 0) > 0) {
        baslangic = y;
        return;
      }
      fark = y - baslangic;
      if (fark <= 0) {
        birak();
        return;
      }
      olay.preventDefault();
      kart.style.transition = "none";
      kart.style.transform = `translateY(${fark}px)`;
    };
    const bitir = () => {
      if (baslangic === null) return;
      baslangic = null;
      if (fark > KAPATMA_MESAFESI) onKapatRef.current();
      else birak();
    };
    kart.addEventListener("touchstart", basla, { passive: true });
    kart.addEventListener("touchmove", kaydir, { passive: false });
    kart.addEventListener("touchend", bitir);
    kart.addEventListener("touchcancel", birak);
    return () => {
      kart.removeEventListener("touchstart", basla);
      kart.removeEventListener("touchmove", kaydir);
      kart.removeEventListener("touchend", bitir);
      kart.removeEventListener("touchcancel", birak);
    };
  }, []);

  // Turlar her şey dahil fiyata göre sıralı: ilki en uygunu, haritadaki etiketle aynı rakam.
  const enUygun = turlar[0];
  const tahmini = tahminiFiyatMi(enUygun);
  const dugmeSinifi =
    "mt-3 flex h-11 w-full shrink-0 items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand kisa:mt-2 kisa:h-10";

  return (
    <div
      ref={kartRef}
      role="region"
      aria-label={rota.ad}
      className="tg-alt-kart pointer-events-auto flex max-h-[40dvh] flex-col rounded-t-2xl bg-surface px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-4px_24px_rgb(22_32_46/0.18)] sm:mx-auto sm:mb-4 sm:max-w-md sm:rounded-2xl sm:pb-4 kisa:m-2 kisa:max-h-[calc(100%-1rem)] kisa:w-80 kisa:rounded-2xl kisa:pb-2.5 kisa:pt-1 kisa:shadow-[0_4px_24px_rgb(22_32_46/0.18)]"
    >
      {/* Tutamak: kartın aşağı kaydırılarak kapandığını gösterir (yatay telefonda kart solda, kaydırılmaz). */}
      <div aria-hidden="true" className="mx-auto h-1 w-10 shrink-0 rounded-full bg-line kisa:hidden" />
      <div className="flex shrink-0 items-start gap-2">
        <h2
          ref={baslikRef}
          tabIndex={-1}
          className="min-w-0 flex-1 pt-2.5 text-lg font-semibold leading-snug text-ink focus:outline-none kisa:pt-1.5"
        >
          {rota.ad}
        </h2>
        <button
          type="button"
          onClick={onKapat}
          className="-mr-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-soft transition hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand kisa:h-9 kisa:w-9"
        >
          <CarpiIkonu className="h-5 w-5" />
          <span className="sr-only">Kartı kapat</span>
        </button>
      </div>
      <div ref={bilgiRef} className="min-h-0 overflow-y-auto overscroll-contain">
        <p className="text-sm text-ink-soft">
          <strong className="text-base font-bold text-ink">
            {tahmini && (
              <>
                <span aria-hidden="true">≈ </span>
                <span className="sr-only">yaklaşık </span>
              </>
            )}
            {tl(enUygun.herSeyDahil)}’den
          </strong>
          {" · "}
          {tahmini ? "tahmini, her şey dahil" : "her şey dahil"}
        </p>
        <p className="mt-1 text-sm text-ink">
          <span className="whitespace-nowrap">{rota.duraklar.length} durak</span>
          {" · "}
          <span className="whitespace-nowrap">{geceAraligi(grup.geceAraligi)}</span>
          {" · "}
          <span className="whitespace-nowrap">En yakın kalkış {kisaTarih(grup.enYakinKalkis)}</span>
        </p>
      </div>
      {turlar.length === 1 ? (
        <Link href={`/turlar/${enUygun.id}/`} className={dugmeSinifi}>
          Turu incele
        </Link>
      ) : (
        <button type="button" onClick={() => onTurlariGor(rota.slug)} className={`${dugmeSinifi} cursor-pointer`}>
          {turlar.length} turu gör
        </button>
      )}
    </div>
  );
}
