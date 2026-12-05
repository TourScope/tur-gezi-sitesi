"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AsagiIkonu, TikIkonu } from "@/components/ikonlar";

type Props = {
  /** Düğmede yazan: seçim yoksa filtrenin adı, varsa seçilen değer. */
  etiket: string;
  /** Bir değer seçili mi (düğme renkli görünür). */
  etkin: boolean;
  baslik: string;
  /** Bilgisayarda geniş panel (iki sütunlu seçenekler için, ör. "Ne zaman?"). */
  genis?: boolean;
  children: (kapat: () => void) => ReactNode;
};

/**
 * Filtre çubuğundaki açılır düğme (Zillow'daki "Price", "Beds & baths" gibi).
 * Bilgisayarda düğmenin altında, telefonda ekranın altından açılır.
 */
export function AcilirMenu({ etiket, etkin, baslik, genis = false, children }: Props) {
  const [acik, setAcik] = useState(false);
  const kokRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const kimlik = useId();
  const dugmeKimligi = `${kimlik}-dugme`;

  /** Menüyü kapatır; klavye ve ekran okuyucu kullananlar kaldıkları yerden devam etsin diye odak düğmeye döner. */
  const kapat = () => {
    setAcik(false);
    document.getElementById(dugmeKimligi)?.focus({ preventScroll: true });
  };

  // Bilgisayarda panel düğmenin altında, sola hizalı açılır; ekranın sağından taşacaksa sola kaydırılır
  // (filtre çubuğunun sonundaki menüler ve geniş "Ne zaman?" paneli dar ekranda taşmasın).
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!acik || !panel || !window.matchMedia("(min-width: 64rem)").matches) return;
    const { left, right } = panel.getBoundingClientRect();
    const tasma = right - (document.documentElement.clientWidth - 12);
    if (tasma > 0) panel.style.translate = `${-Math.min(tasma, Math.max(left - 12, 0))}px 0`;
  }, [acik]);

  useEffect(() => {
    if (!acik) return;
    // Açılınca odak menünün içine geçer: önce seçili seçeneğe, yoksa ilk düğmeye.
    const panel = panelRef.current;
    const hedef =
      panel?.querySelector<HTMLElement>('[aria-pressed="true"]') ?? panel?.querySelector<HTMLElement>("button, a[href], input, select");
    hedef?.focus({ preventScroll: true });

    const disariTiklandi = (olay: PointerEvent) => {
      if (!kokRef.current?.contains(olay.target as Node)) setAcik(false);
    };
    const tusaBasildi = (olay: KeyboardEvent) => {
      if (olay.key !== "Escape") return;
      setAcik(false);
      document.getElementById(dugmeKimligi)?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", disariTiklandi);
    document.addEventListener("keydown", tusaBasildi);
    return () => {
      document.removeEventListener("pointerdown", disariTiklandi);
      document.removeEventListener("keydown", tusaBasildi);
    };
  }, [acik, dugmeKimligi]);

  return (
    <div ref={kokRef} className="relative shrink-0">
      <button
        id={dugmeKimligi}
        type="button"
        aria-expanded={acik}
        aria-controls={kimlik}
        onClick={() => setAcik((a) => !a)}
        className={`inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 text-sm font-semibold transition ${
          etkin ? "border-brand bg-brand-soft text-brand-strong" : "border-line bg-surface text-ink hover:border-ink"
        }`}
      >
        {etiket}
        <AsagiIkonu className={`h-4 w-4 transition ${acik ? "rotate-180" : ""}`} />
      </button>
      {acik && (
        <>
          <div className="fixed inset-0 z-40 bg-ink/30 lg:hidden" aria-hidden="true" onClick={kapat} />
          <div
            ref={panelRef}
            id={kimlik}
            role="dialog"
            aria-label={baslik}
            className={`fixed inset-x-0 bottom-0 z-50 max-h-[75dvh] overflow-y-auto rounded-t-2xl bg-surface p-4 pb-6 shadow-2xl lg:absolute lg:inset-x-auto lg:bottom-auto lg:left-0 lg:top-full lg:mt-2 lg:max-h-[min(40rem,calc(100dvh_-_10rem))] lg:rounded-xl lg:border lg:border-line lg:p-2 lg:pb-2 ${
              genis ? "lg:w-[34rem]" : "lg:w-72"
            }`}
          >
            <p className="px-2 pb-2 pt-1 text-sm font-semibold text-ink lg:sr-only">{baslik}</p>
            {children(kapat)}
          </div>
        </>
      )}
    </div>
  );
}

/** Açılır menüdeki tek seçimlik liste. */
export function SecenekListesi<T extends string | number>({
  secenekler,
  deger,
  onSec,
  baslikId,
}: {
  /** `ek`: seçeneğin sağında küçük yazı (ör. tatilin tarihleri). */
  secenekler: { deger: T | null; etiket: string; renk?: string; ek?: string }[];
  deger: T | null;
  onSec: (deger: T | null) => void;
  /** Liste bir başlığın altındaysa o başlığın kimliği (ekran okuyucu listenin adını söyler). */
  baslikId?: string;
}) {
  return (
    <ul className="space-y-0.5" aria-labelledby={baslikId}>
      {secenekler.map((secenek) => {
        const secili = secenek.deger === deger;
        return (
          <li key={String(secenek.deger)}>
            <button
              type="button"
              aria-pressed={secili}
              onClick={() => onSec(secenek.deger)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[15px] transition hover:bg-paper ${
                secili ? "font-semibold text-ink" : "text-ink-soft"
              }`}
            >
              {secenek.renk && (
                <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: secenek.renk }} />
              )}
              <span className="flex-1">{secenek.etiket}</span>
              {secenek.ek && <span className="whitespace-nowrap text-xs text-ink-soft">{secenek.ek}</span>}
              {secili ? <TikIkonu className="h-4 w-4 shrink-0 text-brand" /> : secenek.ek && <span className="w-4 shrink-0" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
