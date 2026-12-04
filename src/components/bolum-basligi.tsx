import Link from "next/link";
import { OkIkonu } from "@/components/ikonlar";

type Props = {
  ust?: string;
  baslik: string;
  aciklama?: string;
  baglanti?: { href: string; label: string };
  id?: string;
};

/** Ana sayfadaki bölümlerin ortak başlığı. */
export function BolumBasligi({ ust, baslik, aciklama, baglanti, id }: Props) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {ust && <p className="text-sm font-semibold text-brand">{ust}</p>}
        <h2 id={id} className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          {baslik}
        </h2>
        {aciklama && <p className="mt-3 text-base leading-relaxed text-ink-soft">{aciklama}</p>}
      </div>
      {baglanti && (
        <Link
          href={baglanti.href}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-strong"
        >
          {baglanti.label}
          <OkIkonu className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
