import type { Metadata } from "next";
import { Suspense } from "react";
import { YerAramasi, YerAramasiIskeleti } from "@/components/yerler/yer-aramasi";

export const metadata: Metadata = {
  title: "Gezilecek yerler",
  description: "Türkiye’de görülecek yerleri haritada gör: kategoriye, bölgeye ve UNESCO listesine göre süz, oraya uğrayan turlara geç.",
};

export default function YerlerSayfasi() {
  return (
    // Filtreler adres satırından okunduğu için sayfa tarayıcıda kurulur; o ana kadar aynı düzende bir iskelet görünür.
    <Suspense fallback={<YerAramasiIskeleti />}>
      <YerAramasi />
    </Suspense>
  );
}
