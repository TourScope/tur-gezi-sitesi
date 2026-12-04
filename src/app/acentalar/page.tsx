import type { Metadata } from "next";
import Link from "next/link";
import { BilgiBolumu, BilgiSayfasi } from "@/components/bilgi/bilgi-sayfasi";
import { CagriBaglantisi } from "@/components/bilgi/cagri-baglantisi";
import { ReklamEtiketi } from "@/components/bilgi/reklam-etiketi";
import { SikSorulanlar } from "@/components/bilgi/sik-sorulanlar";
import { KalkanIkonu, SaatIkonu, TikIkonu, YonlendirIkonu } from "@/components/ikonlar";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Acentalar için",
  description: `Turlarınız ${site.name}’da listeleniyorsa ilanınızı ücretsiz sahiplenin. Satış her zaman sizin sitenizde olur.`,
};

const BASVURU = "/iletisim?konu=acenta";

const kazanclar = [
  {
    Ikon: TikIkonu,
    baslik: "Doğru bilgi",
    metin: "Fiyatı, tarihleri ve fiyata dahil olanları siz güncellersiniz; ziyaretçi eski bilgi görmez.",
    ileride: false,
  },
  {
    Ikon: YonlendirIkonu,
    baslik: "Doğrudan ziyaretçi",
    metin: "“Acentada incele” düğmesi ziyaretçiyi aracısız kendi sitenize gönderir. Satış ve ödeme sizdedir.",
    ileride: false,
  },
  {
    Ikon: SaatIkonu,
    baslik: "İstatistik",
    metin: "Turunuzu kaç kişinin görüp sitenize geçtiğini gösteren basit bir özet.",
    ileride: true,
  },
];

const adimlar = [
  { baslik: "Başvurun", metin: "Unvanınızı, Bakanlık belge numaranızı ve web sitenizi bize yazın." },
  {
    baslik: "Doğrulayalım",
    metin: "Belge numaranızı Kültür ve Turizm Bakanlığı’nın herkese açık kaydıyla karşılaştırırız.",
  },
  {
    baslik: "Güncel tutun",
    metin: "Doğrulamadan sonra ilanlarınızdaki değişiklikleri bize iletirsiniz; ilan sizin adınıza güncellenir.",
  },
];

const kurallar = [
  "Satış, ödeme ve iptal her zaman acentanın kendi sitesinde olur.",
  "Belge numaranız ve unvanınız ilanda görünür.",
  "Yanlış ya da eski bilgi bildirilirse ilan işaretlenir ve sizden teyit istenir.",
];

const sorular = [
  {
    soru: "Ücretli mi?",
    cevap: <p>Hayır, ilan sahiplenmek ve güncel tutmak şimdilik ücretsiz.</p>,
  },
  {
    soru: "İlanımı kaldırabilir miyim?",
    cevap: (
      <p>
        Evet. <Link href={BASVURU} className="font-semibold text-brand-strong underline">Tek bir e-postayla</Link>{" "}
        istemeniz yeter; ilanınızı en kısa sürede kaldırırız.
      </p>
    ),
  },
  {
    soru: "Turumun bilgisini nereden aldınız?",
    cevap: (
      <p>
        İlanlarda yalnızca karşılaştırmaya yarayan bilgiler durur ve kaynağına bağlantı verilir. Ayrıntısı{" "}
        <Link href="/nasil-calisir#turlar-nereden" className="font-semibold text-brand-strong underline">
          Nasıl çalışır
        </Link>{" "}
        sayfasında.
      </p>
    ),
  },
];

export default function AcentalarSayfasi() {
  return (
    <BilgiSayfasi
      ust="Acentalar için"
      baslik="Turlarınız zaten burada. İlanınızı ücretsiz sahiplenin."
      giris={
        <>
          <p>
            {site.name} turları yan yana gösterir ve ziyaretçiyi turu düzenleyen acentaya gönderir.{" "}
            <strong className="font-semibold text-ink">Satış her zaman sizin sitenizde olur;</strong> ilanınızı
            sahiplenmek ücretsizdir.
          </p>
          <div className="mt-6">
            <CagriBaglantisi href={BASVURU}>Başvur</CagriBaglantisi>
          </div>
        </>
      }
    >
      <BilgiBolumu id="ne-kazanirsiniz" baslik="Ne kazanırsınız?">
        <ul className="grid gap-3 sm:grid-cols-3">
          {kazanclar.map(({ Ikon, baslik, metin, ileride }) => (
            <li key={baslik} className="rounded-2xl border border-line bg-surface p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
                <Ikon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 flex flex-wrap items-center gap-2 font-semibold text-ink">
                {baslik}
                {ileride && (
                  <span className="rounded-md bg-paper px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
                    İleride
                  </span>
                )}
              </h3>
              <p className="mt-1 text-sm leading-relaxed">{metin}</p>
            </li>
          ))}
        </ul>
      </BilgiBolumu>

      <BilgiBolumu id="uc-adim" baslik="Üç adımda sahiplenin">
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
        <p className="text-sm">
          Şimdilik giriş yapılan bir acenta paneli yok; başvuru ve güncellemeler e-postayla yürür. Acentaların
          ilanlarını kendilerinin düzenleyebileceği panel <strong className="font-semibold text-ink">ileride</strong>{" "}
          gelecek.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="kurallar" baslik="Kurallar">
        <ul className="space-y-3">
          {kurallar.map((kural) => (
            <li key={kural} className="flex gap-3">
              <KalkanIkonu className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong" />
              <span>{kural}</span>
            </li>
          ))}
          <li className="flex gap-3">
            <KalkanIkonu className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong" />
            <span>
              Ücretli ilan (<strong className="font-semibold text-ink">ileride</strong>) her zaman <ReklamEtiketi />{" "}
              etiketi taşır ve sıralamayı gizlice değiştirmez.
            </span>
          </li>
        </ul>
      </BilgiBolumu>

      <BilgiBolumu id="sik-sorulanlar" baslik="Sık sorulanlar">
        <SikSorulanlar sorular={sorular} />
      </BilgiBolumu>

      <section aria-labelledby="basvur" className="rounded-3xl bg-ink px-6 py-8 text-white md:px-8">
        <h2 id="basvur" className="font-display text-2xl font-semibold tracking-tight">
          İlanınızı sahiplenin
        </h2>
        <p className="mt-2 leading-relaxed text-white/85">
          Unvanınızı, Bakanlık belge numaranızı ve web sitenizi yazmanız yeterli. Ücretsiz.
        </p>
        <Link
          href={BASVURU}
          className="mt-5 inline-flex items-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Başvur
        </Link>
      </section>
    </BilgiSayfasi>
  );
}
