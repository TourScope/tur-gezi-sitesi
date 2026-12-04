import type { Metadata } from "next";
import { SiradakiSayfa } from "@/components/siradaki-sayfa";

export const metadata: Metadata = { title: "Gezgin notları" };

export default function NotlarSayfasi() {
  return (
    <SiradakiSayfa
      baslik="Gezgin notları"
      aciklama="Gidip görenlerin kısa ve işe yarar notları. Her not yayından önce okunup onaylanacak."
      planlananlar={[
        "Yere ve mevsime göre süzülebilen kısa notlar",
        "Not gönderme formu; onaydan sonra yayın",
        "Reklam ya da acenta övgüsü içeren notların ayıklanması",
        "Her yerin sayfasında o yere ait notlar",
      ]}
    />
  );
}
