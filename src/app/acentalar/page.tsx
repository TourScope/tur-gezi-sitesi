import type { Metadata } from "next";
import { SiradakiSayfa } from "@/components/siradaki-sayfa";

export const metadata: Metadata = { title: "Acentalar için" };

export default function AcentalarSayfasi() {
  return (
    <SiradakiSayfa
      baslik="Acentalar için"
      aciklama="Turları listelenen acentalar ilanlarını ücretsiz sahiplenip güncel tutabilecek. Satış her zaman acentanın kendi sitesinde olur."
      planlananlar={[
        "İlan sahiplenme: TÜRSAB belge numarasıyla doğrulama",
        "Tur bilgilerini, fiyata dahil olanları ve tarihleri güncelleme",
        "Kaç kişinin turu görüp acenta sitesine geçtiğini gösteren basit istatistik",
        "İleride: açıkça “öne çıkan” diye etiketlenen ücretli ilanlar",
      ]}
    />
  );
}
