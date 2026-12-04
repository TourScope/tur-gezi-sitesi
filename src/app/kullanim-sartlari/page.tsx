import type { Metadata } from "next";
import { HUKUKI_NOT, SiradakiSayfa } from "@/components/siradaki-sayfa";

export const metadata: Metadata = { title: "Kullanım şartları" };

export default function KullanimSartlariSayfasi() {
  return (
    <SiradakiSayfa
      baslik="Kullanım şartları"
      aciklama={HUKUKI_NOT}
      planlananlar={[
        "Sitenin tur satmadığı, rezervasyon ve ödeme almadığı",
        "Tur bilgilerinin acentalardan geldiği ve değişebileceği; asıl bilginin acentada olduğu",
        "Gezgin notlarının yayın ve kaldırma kuralları",
      ]}
    />
  );
}
