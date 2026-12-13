/**
 * Süzgeç çipi: /turlar ve /yerler üstündeki süzgeç sırası (Bölge, UNESCO listesinde, seçili yer). Arama kutusuyla
 * aynı sırada durduğu için köşesi onunla aynı (`rounded-lg`), yüksekliği 44 px. Seçiliyken marka renginde.
 * `aria-pressed` ya da `aria-expanded` düğmenin kendisinde kalır; bu dosya yalnızca görünümü verir.
 */
const TEMEL =
  "inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 text-sm font-semibold transition";

export function cipSinifi(etkin: boolean): string {
  return `${TEMEL} ${
    etkin
      ? "border-brand bg-brand-soft text-brand-strong hover:border-brand-strong"
      : "border-line bg-surface text-ink hover:border-ink"
  }`;
}
