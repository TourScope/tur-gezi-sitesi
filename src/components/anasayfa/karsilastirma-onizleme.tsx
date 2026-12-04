import Link from "next/link";
import { BolumBasligi } from "@/components/bolum-basligi";
import { CarpiIkonu, KalkanIkonu, TikIkonu, YonlendirIkonu } from "@/components/ikonlar";
import { dahilAdlari, dahilSirasi, ornekKarsilastirma } from "@/data/karsilastirma";
import { tl } from "@/lib/bicim";

// Başlık satırı ile tur satırları aynı sütun düzenini kullanır ki sütunlar alt alta hizalı dursun.
const sutunlar = "lg:grid-cols-[minmax(0,1.5fr)_4rem_8rem_minmax(0,2.1fr)_8rem_10.5rem]";

/** Telefonda değerin üstünde duran küçük etiket; geniş ekranda başlık satırı bu işi görür. */
function KucukEtiket({ children }: { children: React.ReactNode }) {
  return <span className="mb-0.5 block text-xs text-ink-soft lg:hidden">{children}</span>;
}

export function KarsilastirmaOnizleme() {
  const turlar = [...ornekKarsilastirma.turlar].sort((a, b) => a.herSeyDahilFiyat - b.herSeyDahilFiyat);
  const enUygunHerSeyDahil = turlar[0].id;
  const enDusukBaslangic = [...turlar].sort((a, b) => a.baslangicFiyati - b.baslangicFiyati)[0].id;

  return (
    <section aria-labelledby="karsilastirma" className="border-y border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
        <BolumBasligi
          id="karsilastirma"
          ust="Örnek karşılaştırma"
          baslik="Aynı rota, farklı acentalar"
          aciklama="Başlangıç fiyatı her şeyi söylemez. Fiyata dahil olmayanları ekleyip her şey dahil tahmini fiyatı yan yana koyuyoruz."
          baglanti={{ href: `/turlar?rota=${ornekKarsilastirma.rotaSlug}`, label: "Bu rotadaki bütün turlar" }}
        />

        <div className="mt-10 overflow-hidden rounded-2xl border border-line">
          <div
            aria-hidden="true"
            className={`hidden gap-x-4 bg-paper px-5 py-3 text-xs font-semibold text-ink-soft lg:grid ${sutunlar}`}
          >
            <span>Tur ve acenta</span>
            <span>Süre</span>
            <span>Başlangıç</span>
            <span>Fiyata dahil olanlar</span>
            <span>Her şey dahil</span>
            <span />
          </div>
          <ul className="divide-y divide-line">
            {turlar.map((tur) => (
              <li key={tur.id} className={`grid grid-cols-2 gap-x-4 gap-y-4 px-5 py-5 lg:items-center ${sutunlar}`}>
                <div className="col-span-2 lg:col-span-1">
                  <p className="font-semibold text-ink">{tur.ad}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft">
                    {tur.acenta}
                    <span
                      title="Acentanın TÜRSAB belge numarası kendi sitesinde görünüyor"
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand"
                    >
                      <KalkanIkonu className="h-3.5 w-3.5" />
                      Belge no görünür
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {tur.kalkis} kalkışlı · Son kontrol: {tur.sonKontrol}
                  </p>
                </div>

                <p className="text-sm text-ink">
                  <KucukEtiket>Süre</KucukEtiket>
                  {tur.gece} gece
                </p>

                <div className="text-sm">
                  <KucukEtiket>Başlangıç</KucukEtiket>
                  <span className="font-semibold text-ink">{tl(tur.baslangicFiyati)}</span>
                  {tur.id === enDusukBaslangic && (
                    <span className="mt-1 block w-fit whitespace-nowrap rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
                      En düşük başlangıç
                    </span>
                  )}
                </div>

                <div className="col-span-2 lg:col-span-1">
                  <KucukEtiket>Fiyata dahil olanlar</KucukEtiket>
                  <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs">
                    {dahilSirasi.map((kalem) => {
                      const dahil = tur.dahil.includes(kalem);
                      return (
                        <li
                          key={kalem}
                          className={`inline-flex items-center gap-1 whitespace-nowrap ${dahil ? "text-ink" : "text-ink-soft/80 line-through decoration-ink-soft/40"}`}
                        >
                          {dahil ? (
                            <TikIkonu className="h-3.5 w-3.5 text-brand" />
                          ) : (
                            <CarpiIkonu className="h-3.5 w-3.5 text-accent" />
                          )}
                          <span>
                            <span className="sr-only">{dahil ? "Dahil: " : "Dahil değil: "}</span>
                            {dahilAdlari[kalem]}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-1.5 text-xs text-ink-soft">{tur.ekstraNotu}</p>
                </div>

                <div className="text-sm">
                  <KucukEtiket>Her şey dahil (tahmini)</KucukEtiket>
                  <span className="text-lg font-semibold text-ink">{tl(tur.herSeyDahilFiyat)}</span>
                  {tur.id === enUygunHerSeyDahil && (
                    <span className="mt-1 block w-fit whitespace-nowrap rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-white">
                      En uygun toplam
                    </span>
                  )}
                </div>

                <Link
                  href={`/turlar?rota=${ornekKarsilastirma.rotaSlug}`}
                  className="inline-flex w-fit items-center gap-1.5 self-end justify-self-end whitespace-nowrap rounded-full border border-brand px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand hover:text-white lg:self-center lg:justify-self-start"
                >
                  Acentada incele
                  <YonlendirIkonu className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ink-soft">
          Sıralama her şey dahil tahmini fiyata göre. Reklamlı ilanlar her zaman “Reklam” etiketi taşır. Satın alma
          acentanın kendi sitesinde yapılır.
        </p>
      </div>
    </section>
  );
}
