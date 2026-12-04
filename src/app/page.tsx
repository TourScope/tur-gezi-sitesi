import { AcentaCagrisi } from "@/components/anasayfa/acenta-cagrisi";
import { GuvenSeridi } from "@/components/anasayfa/guven-seridi";
import { Kahraman } from "@/components/anasayfa/kahraman";
import { KarsilastirmaOnizleme } from "@/components/anasayfa/karsilastirma-onizleme";
import { NasilCalisir } from "@/components/anasayfa/nasil-calisir";
import { NotlarOnizleme } from "@/components/anasayfa/notlar-onizleme";
import { PopulerRotalar } from "@/components/anasayfa/populer-rotalar";
import { YerlerOnizleme } from "@/components/anasayfa/yerler-onizleme";

// Ana sayfanın bölümleri yukarıdan aşağıya bu sırayla dizilir.
export default function AnaSayfa() {
  return (
    <>
      <Kahraman />
      <GuvenSeridi />
      <PopulerRotalar />
      <KarsilastirmaOnizleme />
      <YerlerOnizleme />
      <NasilCalisir />
      <NotlarOnizleme />
      <AcentaCagrisi />
    </>
  );
}
