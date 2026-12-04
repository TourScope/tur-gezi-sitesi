import type { Metadata } from "next";
import { SiradakiSayfa } from "@/components/siradaki-sayfa";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Nasıl çalışır" };

export default function NasilCalisirSayfasi() {
  return (
    <SiradakiSayfa
      baslik="Nasıl çalışır"
      aciklama={`${site.name} tur satmaz. Turları bir araya getirir, yan yana gösterir ve seni acentanın kendi sitesine yönlendirir.`}
      planlananlar={[
        "Turları nereden ve ne sıklıkla topladığımız",
        "“Her şey dahil tahmini fiyat”ı nasıl hesapladığımız",
        "Sıralamanın nasıl yapıldığı; öne çıkan ilanların açıkça etiketlenmesi",
        "Bir bilgi yanlışsa nasıl bildirilir",
      ]}
    />
  );
}
