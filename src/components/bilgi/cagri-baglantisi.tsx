import Link from "next/link";
import { OkIkonu } from "@/components/ikonlar";
import { dugmeSinifi } from "@/components/ui/dugme";

type Props = { href: string; children: React.ReactNode; ikincil?: boolean };

/** Bilgi sayfalarındaki yuvarlak düğme görünümlü bağlantı. */
export function CagriBaglantisi({ href, children, ikincil = false }: Props) {
  return (
    <Link
      href={href}
      className={dugmeSinifi(ikincil ? "ikincil" : "ana")}
    >
      {children}
      <OkIkonu className="h-4 w-4" />
    </Link>
  );
}
