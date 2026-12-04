import type { Metadata } from "next";
import { HUKUKI_NOT, SiradakiSayfa } from "@/components/siradaki-sayfa";

export const metadata: Metadata = { title: "KVKK aydınlatma metni" };

export default function KvkkSayfasi() {
  return (
    <SiradakiSayfa
      baslik="KVKK aydınlatma metni"
      aciklama={HUKUKI_NOT}
      planlananlar={[
        "Hangi kişisel verilerin toplandığı (ör. not gönderenin adı ve e-postası)",
        "Verilerin hangi amaçla ve ne kadar süre saklandığı",
        "Başvuru ve silme talebi yolu",
      ]}
    />
  );
}
