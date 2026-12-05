"use client";

import { useState, type ReactNode } from "react";
import { AsagiIkonu } from "@/components/ikonlar";

/**
 * Tur sayfasında bir bölüm: geniş ekranda hep açık; telefonda kapalı başlar, başlığa dokununca açılır
 * (tur-detay.md: "dahil olanlar ve diğer acentalar açılır kapanır").
 */
export function AcilirBolum({ id, baslik, children }: { id: string; baslik: string; children: ReactNode }) {
  const [acik, setAcik] = useState(false);
  return (
    <section aria-labelledby={id} className="border-t border-line pt-6">
      <h2 id={id} className="font-display text-2xl font-semibold tracking-tight text-ink">
        <span className="hidden lg:inline">{baslik}</span>
        <button
          type="button"
          aria-expanded={acik}
          aria-controls={`${id}-icerik`}
          onClick={() => setAcik((a) => !a)}
          className="-my-1 flex w-full items-center justify-between gap-3 rounded-lg py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden"
        >
          {baslik}
          <AsagiIkonu className={`h-6 w-6 shrink-0 text-ink-soft transition ${acik ? "rotate-180" : ""}`} />
        </button>
      </h2>
      <div id={`${id}-icerik`} className={`mt-4 ${acik ? "" : "hidden lg:block"}`}>
        {children}
      </div>
    </section>
  );
}
