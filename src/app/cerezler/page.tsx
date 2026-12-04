import type { Metadata } from "next";
import { HUKUKI_NOT, SiradakiSayfa } from "@/components/siradaki-sayfa";

export const metadata: Metadata = { title: "Çerez politikası" };

export default function CerezlerSayfasi() {
  return (
    <SiradakiSayfa
      baslik="Çerez politikası"
      aciklama={HUKUKI_NOT}
      planlananlar={[
        "Kullanılan çerezlerin listesi ve amacı",
        "Zorunlu olmayan çerezler için onay ve vazgeçme yolu",
      ]}
    />
  );
}
