"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { YerAramasi } from "@/components/turlar/yer-aramasi";
import { ilKoduylaBul } from "@/data/iller";
import type { Oneri } from "@/lib/tur-aramasi";

// Site GitHub Pages'te bir alt klasörde yayınlandığı için formun adresine o klasör eklenir.
const TABAN = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Ana sayfadaki büyük arama kutusu: seçilen il, bölge ya da rota Turlar sayfasında haritada açılır. */
export function AnaArama({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [metin, setMetin] = useState("");

  const git = (oneri: Oneri) => {
    if (oneri.tur === "rota") router.push(`/turlar/?rota=${oneri.slug}`);
    else if (oneri.tur === "yer" && oneri.slug) router.push(`/turlar/?yer=${oneri.slug}`);
    else if (oneri.tur === "yer") router.push(`/turlar/?nereye=${encodeURIComponent(ilKoduylaBul.get(oneri.kod)?.ad ?? oneri.ad)}`);
    else router.push(`/turlar/?nereye=${encodeURIComponent(oneri.ad)}`);
  };

  return (
    <YerAramasi
      buyuk
      className={className}
      action={`${TABAN}/turlar/`}
      deger={metin}
      onDegistir={setMetin}
      onSec={(oneri) => {
        setMetin(oneri.ad);
        git(oneri);
      }}
      onGonder={(aranan) => router.push(aranan ? `/turlar/?nereye=${encodeURIComponent(aranan)}` : "/turlar/")}
      placeholder="Nereye gitmek istersin?"
    />
  );
}
