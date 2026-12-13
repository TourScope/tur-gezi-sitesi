import Link from "next/link";
import { KART } from "@/components/ui/kart";

/** Hukuki sayfalarda gösterilen ortak not. */
export const HUKUKI_NOT =
  "Bu metin yayından önce bir hukukçuyla birlikte hazırlanacak. Aşağıdaki başlıklar şimdilik taslak.";

type Props = {
  baslik: string;
  aciklama: string;
  planlananlar: string[];
  children?: React.ReactNode;
};

/** Henüz tasarlanmamış sayfalar için yer tutucu: sayfada neler olacağını listeler. */
export function SiradakiSayfa({ baslik, aciklama, planlananlar, children }: Props) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 md:px-6 md:py-24">
      <p className="text-sm font-semibold text-brand">Sıradaki adımlarda tasarlanacak</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink">{baslik}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{aciklama}</p>
      {children}
      <div className={`${KART} mt-8 p-6`}>
        <h2 className="font-semibold text-ink">Bu sayfada neler olacak?</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-soft">
          {planlananlar.map((madde) => (
            <li key={madde}>{madde}</li>
          ))}
        </ul>
      </div>
      <Link href="/" className="mt-8 inline-flex text-sm font-semibold text-brand hover:text-brand-strong">
        Ana sayfaya dön
      </Link>
    </section>
  );
}
