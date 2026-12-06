import type { Metadata } from "next";
import Link from "next/link";
import { BilgiBolumu, BilgiSayfasi } from "@/components/bilgi/bilgi-sayfasi";
import { TaslakNotu } from "@/components/bilgi/hukuki-sayfa";
import { ReklamEtiketi } from "@/components/bilgi/reklam-etiketi";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Kullanım şartları" };

const baglanti = "font-semibold text-brand-strong underline";

export default function KullanimSartlariSayfasi() {
  return (
    <BilgiSayfasi ust="Yasal" baslik="Kullanım şartları" giris={<TaslakNotu sonGuncelleme="2026-12-06" />}>
      <BilgiBolumu id="satis-yok" baslik="Tur satmayız">
        <p>
          {site.name} tur satmaz; rezervasyon ve ödeme almaz. “İncele” ya da “Acentanın sayfasına git” düğmesi seni turu düzenleyen acentanın kendi
          sitesine gönderir. Satın alma, iptal ve iade acentayla senin aranda olur.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="dogruluk" baslik="Bilgilerin doğruluğu">
        <p>
          Her ilanda bilginin en son ne zaman kontrol edildiği yazar. Fiyatlar ve tarihler bu tarihten sonra değişmiş
          olabilir; satın almadan önce acentadan teyit et. “Her şey dahil” fiyat bizim tahminimizdir, kesin tutar değildir.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="acenta-dogrulama" baslik="Acenta doğrulaması (planlanan)">
        <p>
          Bir ilanda “Belgesi Bakanlık kaydında doğrulandı (tarih)” yazıyorsa, acentanın belge numarasını o tarihte Kültür
          ve Turizm Bakanlığı’nın herkese açık kaydıyla karşılaştırdık ve geçerli gördük demektir. Bu, acentanın yasal
          olarak çalıştığını gösterir; hizmetin kalitesine kefil olmaz.
        </p>
        <p className="text-sm">
          Site tasarım aşamasında ve ilanlar örnek veri olduğu için bu doğrulama henüz yapılmıyor; gerçek ilanlarla
          başlayacak.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="reklam" baslik="Reklam">
        <p>
          Ücretli ilanlar her zaman <ReklamEtiketi /> etiketi taşır. Bugün sitede ücretli ilan yoktur.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="icerik" baslik="İçerik">
        <p>
          Tur özetleri bizim cümlelerimizdir; acentaların metinlerini ve fotoğraflarını kopyalamayız. Acentan ilanını
          düzeltmek ya da kaldırmak istersen{" "}
          <Link href="/iletisim?konu=acenta" className={baglanti}>
            İletişim
          </Link>{" "}
          sayfasından yazabilirsin.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="harita" baslik="Harita verisi">
        <p>
          İl sınırları: Natural Earth. Yer adları: ©{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className={baglanti}>
            OpenStreetMap katkıda bulunanlar
          </a>{" "}
          (ODbL).
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="yanlis-bilgi" baslik="Yanlış bilgi bildirimi">
        <p>
          Bir bilgi yanlışsa{" "}
          <Link href="/iletisim?konu=yanlis-bilgi" className={baglanti}>
            Yanlış bilgi bildir
          </Link>{" "}
          yolunu kullan; kontrol edip düzeltiriz.
        </p>
      </BilgiBolumu>
    </BilgiSayfasi>
  );
}
