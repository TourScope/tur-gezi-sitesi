"use client";

import type { SVGProps } from "react";
import type { Tur } from "@/data/turlar";
import { useKayitliTurlar } from "@/lib/kayitlar";

/** Kalp: boşken çizgi, kayıtlıyken dolu. */
export function KalpIkonu({ dolu = false, ...props }: SVGProps<SVGSVGElement> & { dolu?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={dolu ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 20.3s-7.8-4.6-7.8-10.4A4.4 4.4 0 0 1 12 7.2a4.4 4.4 0 0 1 7.8 2.7c0 5.8-7.8 10.4-7.8 10.4Z" />
    </svg>
  );
}

type Props = {
  tur: Pick<Tur, "id" | "ad" | "acenta">;
  /**
   * "kart": haritanın üstünde beyaz yuvarlak; "satir": karşılaştırma satırında çerçevesiz; "sayfa": tur sayfasının
   * başında, kalbin yanında "Kaydet" yazan düğme.
   */
  bicim?: "kart" | "satir" | "sayfa";
  className?: string;
};

/**
 * Turu kaydetme düğmesi (turlar.md bölüm 5). Ekran okuyucu "Kaydet: tur adı, acenta" ve düğmenin basılı olup
 * olmadığını duyar; görünen hâl dolu ya da boş kalp, fareyle üstüne gelince "Kaydet" / "Kaydedildi".
 */
export function KaydetDugmesi({ tur, bicim = "kart", className = "" }: Props) {
  const { kayitliMi, kaydetVeyaSil } = useKayitliTurlar();
  const kayitli = kayitliMi(tur.id);
  if (bicim === "sayfa") {
    // Yazı hep "Kaydet" kalır (düğmenin adı basılınca değişmez); kayıtlı olduğu dolu kalpten ve aria-pressed'den anlaşılır.
    return (
      <button
        type="button"
        aria-pressed={kayitli}
        title={kayitli ? "Kaydedildi" : "Kaydet"}
        onClick={() => kaydetVeyaSil(tur.id)}
        className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
          kayitli
            ? "border-accent/50 bg-surface text-accent hover:border-accent"
            : "border-line bg-surface text-ink hover:border-ink-soft"
        } ${className}`}
      >
        <KalpIkonu dolu={kayitli} className="h-5 w-5" />
        Kaydet
        <span className="sr-only">
          : {tur.ad}, {tur.acenta}
        </span>
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={kayitli}
      title={kayitli ? "Kaydedildi" : "Kaydet"}
      onClick={() => kaydetVeyaSil(tur.id)}
      className={`inline-flex shrink-0 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        bicim === "kart"
          ? "h-9 w-9 bg-surface/95 shadow-sm ring-1 ring-line hover:bg-surface hover:ring-ink-soft"
          : "h-8 w-8 hover:bg-paper"
      } ${kayitli ? "text-accent" : "text-ink"} ${className}`}
    >
      <KalpIkonu dolu={kayitli} className="h-5 w-5" />
      <span className="sr-only">
        Kaydet: {tur.ad}, {tur.acenta}
      </span>
    </button>
  );
}
