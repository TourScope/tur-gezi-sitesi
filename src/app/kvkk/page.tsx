import type { Metadata } from "next";
import Link from "next/link";
import { BilgiBolumu, BilgiSayfasi } from "@/components/bilgi/bilgi-sayfasi";
import { Eposta, TaslakNotu, VeriSorumlusu } from "@/components/bilgi/hukuki-sayfa";

export const metadata: Metadata = { title: "KVKK aydınlatma metni" };

const haklar = [
  "Kişisel verinin işlenip işlenmediğini öğrenme",
  "İşlenmişse buna ilişkin bilgi isteme",
  "İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme",
  "Yurt içinde ya da yurt dışında aktarıldığı üçüncü kişileri bilme",
  "Eksik ya da yanlış işlenmişse düzeltilmesini isteme",
  "Silinmesini ya da yok edilmesini isteme",
  "Düzeltme ve silme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme",
  "Yalnızca otomatik sistemlerle analiz edilmesi sonucu aleyhine bir sonuç çıkmasına itiraz etme",
  "Kanuna aykırı işleme sebebiyle zarara uğrarsan zararın giderilmesini isteme",
];

export default function KvkkSayfasi() {
  return (
    <BilgiSayfasi
      ust="Yasal"
      baslik="Kişisel verilerin korunması: aydınlatma metni"
      giris={<TaslakNotu sonGuncelleme="2026-12-06" />}
    >
      <BilgiBolumu id="veri-sorumlusu" baslik="Veri sorumlusu">
        <p>
          6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında veri sorumlusu: <VeriSorumlusu />.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="hangi-veriler" baslik="Hangi veriler, ne zaman işlenir?">
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong className="font-semibold text-ink">Bize e-posta ile yazarsan:</strong> e-posta adresin ve mesajın,
            yalnızca sana cevap vermek için.
          </li>
          <li>
            <strong className="font-semibold text-ink">Ziyaretçi sayacı (planlanan, henüz eklenmedi):</strong> IP adresin
            ve tarayıcı bilgin, sayfa görüntülemelerini saymak için.
          </li>
          <li>
            <strong className="font-semibold text-ink">Kaydedilen turlar</strong> kişisel veri değildir ve bize gelmez;
            yalnızca senin tarayıcında durur (bkz.{" "}
            <Link href="/cerezler" className="font-semibold text-brand-strong underline">
              Çerez politikası
            </Link>
            ).
          </li>
        </ul>
        <p>Sitede üyelik, iletişim formu ya da e-posta listesi yoktur. Bunlar eklenirse bu metin güncellenir.</p>
      </BilgiBolumu>

      <BilgiBolumu id="yurt-disi" baslik="Yurt dışına aktarım">
        <p>
          Planlanan ziyaretçi sayacının sunucuları Türkiye dışında olabilir. Bu konuda avukat görüşü bekleniyor; sayaç
          eklenmeden önce bu bölüm netleşecek.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="haklar" baslik="Hakların (KVKK madde 11)">
        <ul className="list-disc space-y-2 pl-5">
          {haklar.map((hak) => (
            <li key={hak}>{hak}</li>
          ))}
        </ul>
        <p>
          Başvurmak için <Eposta /> adresine yazabilirsin.
        </p>
      </BilgiBolumu>
    </BilgiSayfasi>
  );
}
