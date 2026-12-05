"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { sonTurAramasi } from "@/lib/son-arama";

// Son arama yalnızca Turlar sayfasında değişir; tur sayfası açıkken değişmediği için dinlenecek bir şey yok.
const abone = () => () => {};

/**
 * "‹ Turlar’a dön": Turlar'dan gelindiyse aynı filtrelerle geri açar. Sayfa doğrudan açıldıysa (paylaşılan bağlantı)
 * önceki arama yoktur; o zaman bu rotanın turlarını açar. Sayfa sunucuda hazırlanırken önceki arama bilinmez.
 */
export function TurlaraDon({ rota, rotaAdi, className = "" }: { rota: string; rotaAdi: string; className?: string }) {
  const sorgu = useSyncExternalStore(abone, sonTurAramasi, () => null);
  return (
    <Link
      href={sorgu === null ? `/turlar/?rota=${rota}` : `/turlar/${sorgu}`}
      className={`inline-flex min-h-6 items-center font-medium text-brand hover:text-brand-strong ${className}`}
    >
      <span aria-hidden="true" className="mr-1">
        ‹
      </span>
      {sorgu === null ? `${rotaAdi} turları` : "Turlar’a dön"}
    </Link>
  );
}
