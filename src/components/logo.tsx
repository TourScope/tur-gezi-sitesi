import Link from "next/link";
import { site } from "@/lib/site";

/** Logo işareti: üç duraklı küçük bir rota. */
export function LogoIsareti({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-brand" />
      <path
        d="M8 21.5c3.6 0 4.2-9 8-9s4.4 6 8 6"
        fill="none"
        className="stroke-white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="8" cy="21.5" r="2.5" className="fill-white" />
      <circle cx="16" cy="12.5" r="2.5" className="fill-white" />
      <circle cx="24" cy="18.5" r="2.5" className="fill-logo-vurgu" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label={`${site.name} ana sayfa`} className={`inline-flex items-center gap-2 ${className}`}>
      <LogoIsareti className="h-8 w-8" />
      <span className="font-display text-[1.6rem] font-semibold leading-none tracking-tight text-ink">
        {site.name.toLocaleLowerCase("tr-TR")}
      </span>
    </Link>
  );
}
