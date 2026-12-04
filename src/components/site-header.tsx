import Link from "next/link";
import { Logo } from "@/components/logo";
import { MobilMenu } from "@/components/mobil-menu";
import { anaMenu } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 md:px-6">
        <Logo />
        <nav aria-label="Ana menü" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {anaMenu.map((oge) => (
              <li key={oge.href}>
                <Link
                  href={oge.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-surface hover:text-ink"
                >
                  {oge.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/acentalar"
            className="hidden rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand sm:inline-flex"
          >
            Acentalar için
          </Link>
          <MobilMenu ogeler={[...anaMenu, { href: "/acentalar", label: "Acentalar için" }]} />
        </div>
      </div>
    </header>
  );
}
