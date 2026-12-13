import { AsagiIkonu } from "@/components/ikonlar";
import { KART } from "@/components/ui/kart";

export type Soru = { soru: string; cevap: React.ReactNode };

/**
 * Açılır kapanır sorular. Tarayıcının kendi <details> öğesi kullanılır: JS gerektirmez,
 * klavyeyle (Tab, Enter, Boşluk) açılıp kapanır ve ekran okuyucular durumunu okur.
 */
export function SikSorulanlar({ sorular }: { sorular: Soru[] }) {
  return (
    <div className={`${KART} divide-y divide-line overflow-hidden`}>
      {sorular.map(({ soru, cevap }) => (
        <details key={soru} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-ink transition hover:bg-paper focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
            {soru}
            <AsagiIkonu className="h-5 w-5 shrink-0 text-ink-soft transition group-open:rotate-180" />
          </summary>
          <div className="px-5 pb-5 text-sm leading-relaxed text-ink-soft">{cevap}</div>
        </details>
      ))}
    </div>
  );
}
