import type { Metadata } from "next";
import { Suspense } from "react";
import { SiradakiSayfa } from "@/components/siradaki-sayfa";
import { GelenArama } from "@/components/turlar/gelen-arama";

export const metadata: Metadata = { title: "Turlar" };

export default function TurlarSayfasi() {
  return (
    <SiradakiSayfa
      baslik="Turlar"
      aciklama="Solda tur kartları, sağda harita. Haritayı kaydırdıkça liste de değişecek."
      planlananlar={[
        "Solda tur kartları, sağda rotaların çizildiği gerçek harita (yakınlaştırılabilir)",
        "Filtreler: kalkış şehri, tarih, gece sayısı, bütçe, tema, fiyata dahil olanlar",
        "Sıralama: her şey dahil tahmini fiyat, başlangıç fiyatı, süre",
        "Aynı rotadaki turları yan yana koyan karşılaştırma tablosu",
        "Telefonda harita ile liste arasında tek düğmeyle geçiş",
      ]}
    >
      {/* Adres satırındaki arama değerleri tarayıcıda okunur; o ana kadar bu kutu boş kalır. */}
      <Suspense fallback={null}>
        <GelenArama />
      </Suspense>
    </SiradakiSayfa>
  );
}
