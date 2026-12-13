/**
 * Küçük bilgi rozeti: "En uygun", "UNESCO", mevsim, dönem adı. Tıklanmaz. Hepsi 20 px yüksek, 12 px yazı.
 * Tonlar: marka (koyu yeşil, öne çıkan bilgi), acik (açık yeşil), vurgu (turuncu, dikkat çeken bilgi), notr (gri).
 */
export type RozetTonu = "marka" | "acik" | "vurgu" | "notr";

const TONLAR: Record<RozetTonu, string> = {
  marka: "bg-brand text-white",
  acik: "bg-brand-soft text-brand",
  vurgu: "bg-accent-soft text-accent",
  notr: "bg-paper text-ink-soft",
};

export function rozetSinifi(ton: RozetTonu = "marka"): string {
  return `inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold leading-4 ${TONLAR[ton]}`;
}

type Props = {
  ton?: RozetTonu;
  /** Yerleşim için (ml-1, mt-1, w-fit, shrink-0). Renk ve boyut buradan değişmez. */
  className?: string;
  title?: string;
  children: React.ReactNode;
};

export function Rozet({ ton = "marka", className = "", title, children }: Props) {
  return (
    <span title={title} className={`${rozetSinifi(ton)} ${className}`}>
      {children}
    </span>
  );
}
