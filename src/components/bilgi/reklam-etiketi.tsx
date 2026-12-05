/** Ücretli ilanların her zaman taşıdığı etiket. Sıralamayı gizlice değiştiren ücretli ilan yoktur. */
export function ReklamEtiketi() {
  return (
    <span className="inline-flex items-center rounded-md border border-ink/30 bg-surface px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ink">
      Reklam
    </span>
  );
}
