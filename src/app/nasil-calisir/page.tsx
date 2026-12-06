import type { Metadata } from "next";
import Link from "next/link";
import { adimlar } from "@/components/anasayfa/nasil-calisir";
import { BilgiBolumu, BilgiSayfasi } from "@/components/bilgi/bilgi-sayfasi";
import { CagriBaglantisi } from "@/components/bilgi/cagri-baglantisi";
import { ReklamEtiketi } from "@/components/bilgi/reklam-etiketi";
import { SikSorulanlar } from "@/components/bilgi/sik-sorulanlar";
import { dahilAdlari, dahilSirasi } from "@/data/karsilastirma";
import { turlar } from "@/data/turlar";
import { tl } from "@/lib/bicim";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Nasıl çalışır",
  description: `${site.name} tur satmaz: turları yan yana gösterir ve sizi acentanın kendi sitesine gönderir.`,
};

/** Bakanlığın herkese açık acenta sorgu sayfası (Araştırma notu). */
const BAKANLIK_SORGU =
  "https://yatirimisletmeleruygulama.kultur.gov.tr/acente.web.sorgu/sorgu/acentesorgu";

// Örnek hesap Turlar sayfasındaki turlardan biriyle yapılır; böylece sayılar kartlardakiyle aynı kuralı izler:
// her şey dahil tahmini = başlangıç fiyatı + dahil olmayan kalemlerin tahmini tutarı (100 TL'ye yuvarlanmış).
const ornek = turlar.find((tur) => dahilSirasi.filter((k) => !tur.dahil.includes(k)).length >= 2) ?? turlar[0];
const ornekHaric = dahilSirasi.filter((kalem) => !ornek.dahil.includes(kalem));

const sorular = [
  {
    soru: "Buradan rezervasyon yapabilir miyim?",
    cevap: (
      <p>
        Hayır. {site.name} tur satmaz, rezervasyon ya da ödeme almaz. “Acentada incele” düğmesi sizi turu düzenleyen
        acentanın kendi sitesine götürür; satın alma, iptal ve iade orada, acentayla aranızda olur.
      </p>
    ),
  },
  {
    soru: "Acentanın sitesinde fiyat neden farklı çıktı?",
    cevap: (
      <p>
        Fiyatlar ve tarihler sık değişir. Her ilanda bilginin en son ne zaman kontrol edildiği yazar; aradan geçen
        sürede acenta fiyatı değiştirmiş olabilir. “Her şey dahil” tutar da bir tahmindir. Geçerli fiyat her zaman
        acentanın söylediğidir. Farkı bize bildirirseniz ilanı düzeltiriz.
      </p>
    ),
  },
  {
    soru: "Acenta güvenilir mi?",
    cevap: (
      <p>
        Listelediğimiz acentaların belge numarasını Kültür ve Turizm Bakanlığı’nın kaydıyla karşılaştırırız ve ilanda
        kontrol tarihini yazarız. Bu, acentanın yasal olarak çalıştığını gösterir; hizmetin kalitesine kefil olmaz.
        Belge numarasını{" "}
        <a href={BAKANLIK_SORGU} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-strong underline">
          Bakanlığın sorgu sayfasından
        </a>{" "}
        siz de kontrol edebilirsiniz.
      </p>
    ),
  },
  {
    soru: "Acentayım, ilanımı nasıl kaldırırım?",
    cevap: (
      <p>
        <Link href="/iletisim?konu=acenta" className="font-semibold text-brand-strong underline">
          İletişim sayfasından
        </Link>{" "}
        bize yazın; ilanınızı en kısa sürede kaldırırız. İsterseniz kaldırmak yerine ilanı sahiplenip kendiniz de
        güncelleyebilirsiniz (<Link href="/acentalar" className="font-semibold text-brand-strong underline">Acentalar için</Link>).
      </p>
    ),
  },
  {
    soru: "Site nasıl para kazanıyor?",
    cevap: (
      <p>
        Şimdilik kazanmıyor. İleride acentalar ilanlarını ücret karşılığında öne çıkarabilecek; böyle her ilan açıkça{" "}
        <ReklamEtiketi /> etiketi taşıyacak.
      </p>
    ),
  },
];

export default function NasilCalisirSayfasi() {
  return (
    <BilgiSayfasi
      ust="Nasıl çalışır"
      baslik="Tur satmayız, turları yan yana gösteririz"
      giris={
        <p>
          {site.name} farklı acentaların turlarını rota, fiyat ve fiyata dahil olanlarla bir arada gösterir. Beğendiğiniz
          turu acentanın kendi sitesinde incelersiniz; <strong className="font-semibold text-ink">satın alma ve ödeme her zaman orada olur.</strong>
        </p>
      }
    >
      <BilgiBolumu id="uc-adim" baslik="Üç adımda doğru tur">
        <ol className="space-y-3">
          {adimlar.map((adim, sira) => (
            <li key={adim.baslik} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-strong font-display text-lg font-semibold text-white">
                {sira + 1}
              </span>
              <div>
                <h3 className="font-semibold text-ink">{adim.baslik}</h3>
                <p className="mt-1 text-sm leading-relaxed">{adim.metin}</p>
              </div>
            </li>
          ))}
        </ol>
      </BilgiBolumu>

      <BilgiBolumu id="turlar-nereden" baslik="Turları nereden alıyoruz?">
        <p className="rounded-2xl border border-accent/30 bg-accent-soft px-5 py-4 text-sm text-ink">
          <strong className="font-semibold">Şimdilik örnek veri.</strong> Site tasarım aşamasında; gördüğünüz turlar,
          fiyatlar ve acenta adları tasarımı denemek için uyduruldu. Gerçek turların nasıl toplanacağı belli olunca bu
          bölüm güncellenecek.
        </p>
        <p>
          İlke şu: bir ilanda yalnızca karşılaştırmaya yarayan bilgiler durur (rota, süre, kalkış yeri ve tarihleri,
          fiyat, fiyata dahil olanlar). Acentanın tur programını ve fotoğraflarını kopyalamayız; ayrıntı için sizi
          acentanın sayfasına göndeririz.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="her-sey-dahil" baslik="Her şey dahil tahmini fiyat">
        <p>
          Başlangıç fiyatı her şeyi söylemez: bir turda akşam yemeği ya da müze girişleri fiyata dahilken ötekinde
          değildir. Turları adil karşılaştırmak için fiyata dahil olmayan zorunlu kalemlerin (öğünler, müze ve ören yeri
          girişleri gibi) tahmini tutarını acentanın fiyatına ekleriz. Balon ya da ATV gibi isteğe bağlı etkinlikler
          eklenmez. Turlar sayfasındaki büyük rakam bu her şey dahil fiyattır; içinde bizim tahminimiz varsa önünde
          “≈” işareti durur ve acentanın kendi fiyatı ayrı satırda yazar.
        </p>
        <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
          <figcaption className="border-b border-line px-5 py-3 text-sm">
            <span className="font-semibold text-ink">Örnek hesap:</span> {ornek.ad}, {ornek.gece} gece, {ornek.kalkis}{" "}
            kalkışlı ({ornek.acenta}, örnek)
          </figcaption>
          <dl className="divide-y divide-line text-sm">
            <div className="flex justify-between gap-4 px-5 py-3">
              <dt>Başlangıç fiyatı (kişi başı)</dt>
              <dd className="font-semibold text-ink">{tl(ornek.fiyat)}</dd>
            </div>
            <div className="flex justify-between gap-4 px-5 py-3">
              <dt>
                Dahil olmayanların tahmini
                <span className="block text-xs">{ornekHaric.map((k) => dahilAdlari[k]).join(", ")}</span>
              </dt>
              <dd className="font-semibold text-ink">+ {tl(ornek.herSeyDahil - ornek.fiyat)}</dd>
            </div>
            <div className="flex justify-between gap-4 bg-brand-soft px-5 py-3">
              <dt className="font-semibold text-ink">Her şey dahil yaklaşık</dt>
              <dd className="font-bold text-ink">{tl(ornek.herSeyDahil)}</dd>
            </div>
          </dl>
        </figure>
        <p className="text-sm">
          Bu tutar bir <strong className="font-semibold text-ink">tahmindir</strong>; restoran, bilet ve ulaşım
          fiyatları değişir. Kesin tutarı acentadan teyit edin.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="siralama" baslik="Sıralama ve “Reklam” etiketi">
        <p>
          Turlar sayfası varsayılan olarak her rotayı tek kartta toplar: kartı açınca o rotadaki bütün acentaların
          turları her şey dahil fiyata göre sıralı bir tabloda yan yana gelir. Rotalar “Önerilen” sırayla dizilir; en
          uygun fiyata, süreye ya da acenta sayısına göre de sıralayabilir, “Tek tek göster” ile her turu ayrı kartta
          görebilirsiniz. Hiçbir acenta para ödeyerek bu sırayı gizlice değiştiremez.
        </p>
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-4 text-sm">
          <ReklamEtiketi />
          <span>Ücretli bir ilan her zaman bu etiketle görünür. Etiketsiz ilanlar ücretsizdir.</span>
        </div>
      </BilgiBolumu>

      <BilgiBolumu id="son-kontrol" baslik="Son kontrol tarihi ve belge doğrulama">
        <p>
          Her ilanda bilginin en son ne zaman kontrol edildiği yazar (“3 gün önce kontrol edildi” gibi). Fiyat ve tarihler
          bu tarihte acentanın sitesindekiyle karşılaştırılmıştır; sonrasında değişmiş olabilir.
        </p>
        <p>
          Acentanın belge numarasını Kültür ve Turizm Bakanlığı’nın herkese açık kaydıyla karşılaştırırız. Belgesi
          geçerli görünen acentanın ilanında “Belgesi Bakanlık kaydında doğrulandı” notu ve kontrol tarihi bulunur.
          Belgesi geçersiz ya da iptal görünen acentanın turunu listelemeyiz.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="sik-sorulanlar" baslik="Sık sorulanlar">
        <SikSorulanlar sorular={sorular} />
      </BilgiBolumu>

      <section aria-labelledby="yanlis-bilgi" className="rounded-3xl bg-ink px-6 py-8 text-white md:px-8">
        <h2 id="yanlis-bilgi" className="font-display text-2xl font-semibold tracking-tight">
          Bir bilgi yanlış mı?
        </h2>
        <p className="mt-2 leading-relaxed text-white/85">
          Fiyat, tarih ya da fiyata dahil olanlar acentanın sitesindekinden farklıysa bize yazın. Bildirimleri en geç 3 iş günü
          içinde inceleriz; bilgiyi doğrulayamazsak ilanı düzeltilene kadar yayından kaldırırız.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/iletisim?konu=yanlis-bilgi"
            className="inline-flex items-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Yanlış bilgi bildir
          </Link>
          <CagriBaglantisi href="/turlar" ikincil>
            Turlara göz at
          </CagriBaglantisi>
        </div>
      </section>
    </BilgiSayfasi>
  );
}
