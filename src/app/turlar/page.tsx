import type { Metadata } from "next";
import { Suspense } from "react";
import { TurAramasi, TurAramasiIskeleti } from "@/components/turlar/tur-aramasi";

export const metadata: Metadata = {
  title: "Turlar",
  description: "Türkiye’deki turları haritada gör: bölge, il, bütçe, süre ve kalkış şehrine göre süz, fiyatları karşılaştır.",
};

export default function TurlarSayfasi() {
  return (
    // Arama adres satırından okunduğu için sayfa tarayıcıda kurulur; o ana kadar aynı düzende bir iskelet görünür.
    <Suspense fallback={<TurAramasiIskeleti />}>
      <TurAramasi />
    </Suspense>
  );
}
