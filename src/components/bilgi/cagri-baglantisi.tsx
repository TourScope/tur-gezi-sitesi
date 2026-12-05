import Link from "next/link";
import { OkIkonu } from "@/components/ikonlar";

type Props = { href: string; children: React.ReactNode; ikincil?: boolean };

/** Bilgi sayfalarındaki yuvarlak düğme görünümlü bağlantı. */
export function CagriBaglantisi({ href, children, ikincil = false }: Props) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        ikincil
          ? "border border-line bg-surface text-ink hover:border-ink"
          : "bg-brand-strong text-white hover:bg-ink"
      }`}
    >
      {children}
      <OkIkonu className="h-4 w-4" />
    </Link>
  );
}
