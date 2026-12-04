import type { Metadata } from "next";
import { SiradakiSayfa } from "@/components/siradaki-sayfa";

export const metadata: Metadata = { title: "İletişim" };

export default function IletisimSayfasi() {
  return (
    <SiradakiSayfa
      baslik="İletişim"
      aciklama="Soru, öneri ve hata bildirimleri için."
      planlananlar={[
        "Kısa iletişim formu ve e-posta adresi",
        "Yanlış tur bilgisi bildirme seçeneği",
        "Acentalar için ayrı başvuru yolu",
      ]}
    />
  );
}
