import Link from "next/link";
import type { ReactNode, Ref } from "react";
import { AsagiIkonu, CarpiIkonu, KalkanIkonu, TikIkonu } from "@/components/ikonlar";
import { AcentaDugmesi } from "@/components/tur-sayfasi/acenta-dugmesi";
import { AcilirBolum } from "@/components/tur-sayfasi/acilir-bolum";
import { RotaHaritasi } from "@/components/tur-sayfasi/rota-haritasi";
import { KaydetDugmesi } from "@/components/turlar/kaydet-dugmesi";
import { HerSeyDahilFiyat, ReklamEtiketi, yanlisBilgiAdresi, YanlisBilgiBaglantisi } from "@/components/turlar/tur-karti";
import { dahilAdlari, dahilSirasi } from "@/data/karsilastirma";
import type { Rota } from "@/data/rotalar";
import { acentaKaydi, eklenenKalemler, ulasimAdlari, type Tur } from "@/data/turlar";
import { tl } from "@/lib/bicim";
import { tahminiFiyatMi } from "@/lib/tur-aramasi";
import { ayniRotadakiTurlar, tarihinDonemleri, turOzeti, turunDuraklari } from "@/lib/tur-sayfasi";

const uzunTarih = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const gunAdi = new Intl.DateTimeFormat("tr-TR", { weekday: "long", timeZone: "UTC" });
const tarihNesnesi = (tarih: string) => new Date(`${tarih}T12:00:00Z`);
const tarihYaz = (tarih: string) => uzunTarih.format(tarihNesnesi(tarih));

function gunOnce(tarih: string, gun: number): string {
  const d = tarihNesnesi(tarih);
  d.setUTCDate(d.getUTCDate() - gun);
  return d.toISOString().slice(0, 10);
}

/** Durak numarası: haritadaki numarayla aynı. */
function Numara({ sira }: { sira: number }) {
  return (
    <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-ink px-1.5 text-xs font-bold text-white">
      {sira}
    </span>
  );
}

type Props = {
  tur: Tur;
  rota: Rota;
  /** Kalkışların ve son kontrolün hesaplandığı gün (YYYY-AA-GG): sayfada sitenin hazırlandığı gün, pencerede bugün. */
  bugun: string;
  /** Üst satırın solu: sayfada "‹ Turlar’a dön" bağlantısı, pencerede pencereyi kapatan düğme. */
  geri: ReactNode;
  /** Üst satırın sağı, kalbin yanında: pencerede kapatma düğmesi. */
  sag?: ReactNode;
  /**
   * Turlar'da haritanın üstündeki pencerede: üst satır pencerenin tepesinde durur, fiyat kutusu pencere kayarken
   * yerinde kalır, telefondaki alt şerit yok (pencere yalnızca geniş ekranda açılır).
   */
  pencerede?: boolean;
  /** Pencere açılınca odak başlığa gelir: ekran okuyucu önce turun adını duyar. */
  baslikRef?: Ref<HTMLHeadingElement>;
};

/**
 * Bir turun sayfasının içeriği (docs/sayfalar/tur-detay.md): solda rota haritası, sırayla duraklar, fiyata dahil
 * olanlar ve aynı rotadaki turlar; sağda kayarken yerinde duran fiyat kutusu. Telefonda tek sütun ve altta sabit fiyat
 * şeridi. Hem turun kendi adresindeki sayfa hem Turlar'daki pencere bunu gösterir. Satın alma ya da rezervasyon yok;
 * tek dış düğme acentanın sayfasına gider.
 */
export function TurIcerigi({ tur, rota, bugun, geri, sag, pencerede = false, baslikRef }: Props) {
  // Örnek veride son kontrol "kaç gün önce" diye tutuluyor.
  const kayit = acentaKaydi(tur.acenta);
  const duraklar = turunDuraklari(tur);
  const tahmini = tahminiFiyatMi(tur);
  const kalemler = eklenenKalemler(tur);
  const gelecekKalkislar = tur.tarihler.filter((tarih) => tarih >= bugun);
  const ayniRota = ayniRotadakiTurlar(tur);
  const haritaBasligi = `${rota.ad} rotası: ${duraklar.map((durak, i) => `${i + 1} ${durak.ad}`).join(", ")}`;

  return (
    <>
      <div className={pencerede ? "px-6 pb-10" : "mx-auto max-w-6xl px-4 pb-10 pt-6 md:px-6 md:pt-8 lg:pb-20"}>
        <div
          className={`flex items-center justify-between gap-4 ${
            pencerede ? "sticky top-0 z-20 -mx-6 border-b border-line bg-surface px-6 py-3" : ""
          }`}
        >
          {geri}
          <div className="flex items-center gap-2">
            <KaydetDugmesi tur={tur} bicim="sayfa" />
            {sag}
          </div>
        </div>

        <header className={pencerede ? "mt-5" : "mt-3"}>
          <div className="min-w-0 max-w-3xl">
            <h1
              id="tur-basligi"
              ref={baslikRef}
              tabIndex={pencerede ? -1 : undefined}
              className="font-display text-3xl font-semibold tracking-tight text-ink focus:outline-none md:text-4xl"
            >
              {tur.ad}
              {tur.reklam && <ReklamEtiketi />}
            </h1>
            <p className="mt-2 text-lg text-ink-soft">
              {tur.gece} gece · {tur.kalkis} kalkışlı · {ulasimAdlari[tur.ulasim]}
            </p>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink">
              <span className="font-semibold uppercase tracking-wide">{tur.acenta}</span>
              <span className="text-ink-soft">Belge no. {kayit.belgeNo}</span>
              <span className="inline-flex items-center gap-1 text-brand-strong">
                <KalkanIkonu className="h-4 w-4 shrink-0" />
                Belgesi Bakanlık kaydında doğrulandı ({tarihYaz(kayit.dogrulamaTarihi)})
              </span>
            </p>
          </div>
        </header>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
          {/* Özet ve rota: telefonda fiyat kutusu bunun hemen altına iner. */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            {/* Kendi cümlemiz, yalnızca veriden: acentanın program metni kopyalanmaz. */}
            <p className="text-base leading-relaxed text-ink md:text-lg">{turOzeti(tur).join(" ")}</p>

            <section aria-labelledby="rota-basligi" className="mt-8">
              <h2 id="rota-basligi" className="font-display text-2xl font-semibold tracking-tight text-ink">
                Rota ve duraklar
              </h2>
              <RotaHaritasi baslik={haritaBasligi} duraklar={duraklar} className="mt-4 aspect-[4/3] sm:aspect-[16/10]" />
              {/*
                Örnek veride turun hangi gün nereye gittiği yok: duraklar yalnızca sırayla, numaralı (numaralar haritayla
                aynı). Gerçek veride gün bilgisi gelince (Veri: `gunler`) gün başlıkları eklenecek; gün uydurulmaz.
              */}
              <h3 id="duraklar-basligi" className="mt-6 text-base font-semibold text-ink">
                Duraklar (sırayla)
              </h3>
              <ol aria-labelledby="duraklar-basligi" className="mt-3 space-y-0">
                {duraklar.map((durak, i) => (
                  <li key={`${i}-${durak.ad}`} className="relative flex items-center gap-3 pb-3 last:pb-0">
                    {/* Numaraları birbirine bağlayan ince çizgi. */}
                    {i < duraklar.length - 1 && (
                      <span aria-hidden="true" className="absolute left-3 top-6 h-[calc(100%-1.5rem)] w-px -translate-x-1/2 bg-line" />
                    )}
                    <Numara sira={i + 1} />
                    <span className="text-base text-ink">{durak.ad}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-sm text-ink-soft">Hangi gün nereye gidildiği, saatler ve oteller acentanın sayfasında.</p>
            </section>
          </div>

          {/* Sayfada sitenin üst menüsünün, pencerede pencerenin üst satırının altında durur. */}
          <aside
            aria-labelledby="fiyat-basligi"
            className={`lg:sticky lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start lg:overflow-y-auto ${
              pencerede ? "lg:top-[5.5rem] lg:max-h-[calc(100dvh-9rem)]" : "lg:top-24 lg:max-h-[calc(100dvh-7rem)]"
            }`}
          >
            <FiyatKutusu
              tur={tur}
              tahmini={tahmini}
              kalemler={kalemler}
              kalkislar={gelecekKalkislar}
              sonKontrol={gunOnce(bugun, tur.sonKontrol)}
              altSeritVar={!pencerede}
            />
          </aside>

          <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-2">
            <AcilirBolum id="dahil-basligi" baslik="Fiyata dahil olanlar">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-surface p-4">
                  <h3 className="text-sm font-semibold text-ink">Dahil</h3>
                  <ul className="mt-2 space-y-2 text-base text-ink">
                    {dahilSirasi
                      .filter((kalem) => tur.dahil.includes(kalem))
                      .map((kalem) => (
                        <li key={kalem} className="flex items-start gap-2">
                          <TikIkonu className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                          {dahilAdlari[kalem]}
                        </li>
                      ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-line bg-surface p-4">
                  <h3 className="text-sm font-semibold text-ink">Dahil değil</h3>
                  {kalemler.length === 0 ? (
                    <p className="mt-2 text-base text-ink">Takip ettiğimiz kalemlerin hepsi fiyata dahil.</p>
                  ) : (
                    <ul className="mt-2 space-y-2 text-base text-ink">
                      {kalemler.map((kalem) => (
                        <li key={kalem.kalem} className="flex items-start gap-2">
                          <CarpiIkonu className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                          <span>
                            {kalem.ad}
                            <span className="block text-sm text-ink-soft">Tahmini {tl(kalem.tutar)}, her şey dahil fiyata eklendi</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <p className="mt-3 text-sm text-ink-soft">
                Balon ya da ATV gibi isteğe bağlı etkinlikler hiçbir turun fiyatına dahil değil; her şey dahil fiyata da
                eklenmiyor.
              </p>
            </AcilirBolum>

            <AcilirBolum id="ayni-rota-basligi" baslik="Aynı rotadaki turlar">
              <AyniRotadakiTurlar tur={tur} rotaAdi={rota.ad} {...ayniRota} />
            </AcilirBolum>
          </div>
        </div>
      </div>

      {/* Telefonda fiyat ve acentaya git düğmesi ekranın altında durur (sayfanın sonuna gelince alt bilginin üstünde kalır). */}
      {!pencerede && (
        <div className="sticky bottom-0 z-20 flex items-center justify-between gap-3 border-t border-line bg-surface/95 px-4 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-6px_20px_rgba(22,32,46,0.08)] backdrop-blur lg:hidden">
          <div className="min-w-0">
            <p className="text-lg font-bold leading-tight tracking-tight text-ink">
              <HerSeyDahilFiyat tur={tur} />{" "}
              <span className="text-sm font-normal text-ink-soft">kişi başı</span>
            </p>
            <p className="text-xs text-ink-soft">{tahmini ? "Tahmini, her şey dahil" : "Acentanın fiyatı, her şey dahil"}</p>
          </div>
          <AcentaDugmesi tur={tur} kisa className="shrink-0" />
        </div>
      )}
    </>
  );
}

function FiyatKutusu({
  tur,
  tahmini,
  kalemler,
  kalkislar,
  sonKontrol,
  altSeritVar,
}: {
  tur: Tur;
  tahmini: boolean;
  kalemler: ReturnType<typeof eklenenKalemler>;
  kalkislar: string[];
  sonKontrol: string;
  /** Telefonda acentaya git düğmesi alttaki sabit şeritte; şerit yoksa (pencerede) düğme hep kutuda. */
  altSeritVar: boolean;
}) {
  const kalemToplami = tur.fiyat + kalemler.reduce((toplam, kalem) => toplam + kalem.tutar, 0);
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <h2 id="fiyat-basligi" className="sr-only">
        Fiyat ve kalkışlar
      </h2>
      {/* Büyük rakam her şey dahil fiyat (Turlar sayfasındaki kartlarla aynı); tahminse "≈" ve "Tahmini". */}
      <p className="text-3xl font-bold tracking-tight text-ink">
        <HerSeyDahilFiyat tur={tur} />{" "}
        <span className="ml-0.5 text-base font-normal text-ink-soft">kişi başı</span>
      </p>
      {tahmini ? (
        <>
          <p className="mt-1 text-sm text-ink-soft">Tahmini, her şey dahil</p>
          <p className="text-sm text-ink-soft">
            Acentanın fiyatı: <strong className="font-semibold text-ink">{tl(tur.fiyat)}</strong>’den başlıyor
          </p>
        </>
      ) : (
        <p className="mt-1 text-sm text-ink-soft">Acentanın fiyatı, her şey dahil</p>
      )}

      <details className="group mt-3 rounded-xl border border-line">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-3 text-sm font-semibold text-brand hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
          Nasıl hesapladık?
          <AsagiIkonu className="h-5 w-5 shrink-0 transition group-open:rotate-180" />
        </summary>
        <div className="border-t border-line px-3 pb-3 pt-2 text-sm text-ink">
          <table className="w-full">
            <caption className="sr-only">Her şey dahil fiyatın dökümü, kişi başı</caption>
            <tbody>
              <tr>
                <th scope="row" className="py-1 pr-3 text-left font-normal">
                  Acentanın fiyatı
                </th>
                <td className="whitespace-nowrap py-1 text-right tabular-nums">{tl(tur.fiyat)}</td>
              </tr>
              {kalemler.map((kalem) => (
                <tr key={kalem.kalem}>
                  <th scope="row" className="py-1 pr-3 text-left font-normal">
                    + {kalem.ad}
                    <span className="block text-xs text-ink-soft">{kalem.aciklama} (tahmini)</span>
                  </th>
                  <td className="whitespace-nowrap py-1 text-right align-top tabular-nums">{tl(kalem.tutar)}</td>
                </tr>
              ))}
              <tr className="border-t border-line font-semibold">
                <th scope="row" className="pb-1 pr-3 pt-2 text-left">
                  Her şey dahil
                </th>
                <td className="whitespace-nowrap pb-1 pt-2 text-right tabular-nums">
                  <HerSeyDahilFiyat tur={tur} />
                </td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-xs leading-5 text-ink-soft">
            {tahmini
              ? `Acentanın fiyatına, fiyata dahil olmayan ama turda ödeyeceğin kalemler için bizim tahminimizi ekledik${
                  kalemToplami !== tur.herSeyDahil ? " ve yüze yuvarladık" : ""
                }. Tahminler acentanın teklifi değildir. `
              : "Bu turda takip ettiğimiz kalemlerin hepsi acentanın fiyatına dahil; biz bir şey eklemedik. "}
            <Link href="/nasil-calisir/" className="font-semibold text-brand underline-offset-2 hover:underline">
              Nasıl çalışır?
            </Link>
          </p>
        </div>
      </details>

      <h3 className="mt-5 text-sm font-semibold text-ink">Sıradaki kalkışlar</h3>
      {kalkislar.length === 0 ? (
        <p className="mt-2 text-sm text-ink-soft">Şu an yayında kalkış tarihi yok.</p>
      ) : (
        <ul className="mt-2 space-y-1.5 text-sm text-ink">
          {kalkislar.map((tarih) => {
            const donemler = tarihinDonemleri(tarih);
            return (
              <li key={tarih} className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span>
                  {tarihYaz(tarih)} <span className="text-ink-soft">{gunAdi.format(tarihNesnesi(tarih))}</span>
                </span>
                {donemler.length > 0 && (
                  <span className="rounded-full bg-accent-soft px-2 text-xs font-semibold leading-5 text-ink">
                    {donemler.join(", ")}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-2 text-sm text-ink-soft">
        {tur.kalkis} kalkışlı · {ulasimAdlari[tur.ulasim]}
      </p>

      {/* Telefonda bu düğme alttaki sabit şeritte. */}
      <div className={altSeritVar ? "mt-5 hidden lg:block" : "mt-5"}>
        <AcentaDugmesi tur={tur} className="w-full" />
      </div>
      {!tur.adres && (
        <p className={`mt-1.5 text-center text-xs text-ink-soft ${altSeritVar ? "hidden lg:block" : ""}`}>
          Örnek veri: acentanın sayfası yok.
        </p>
      )}

      {/* Fiyat ve tarih değişebilir: son kontrol, teyit notu ve "satış yok" fiyatın yanında durur (docs/DENETIM.md). */}
      <ul className="mt-4 space-y-1 text-xs leading-5 text-ink-soft">
        <li>Son kontrol: {tarihYaz(sonKontrol)}. Fiyatı ve tarihleri acentadan teyit et.</li>
        <li>Bu sitede satış yapılmaz; rezervasyon ve ödeme acentanın sitesinde.</li>
      </ul>

      <div className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
        {/* Acentanın başvurusu tura bağlı gelsin diye İletişim bu turla açılır (iletisim.md). */}
        <p className="flex flex-wrap items-center gap-x-3">
          <Link
            href={`/iletisim/?${new URLSearchParams({ konu: "acenta", tur: tur.id }).toString()}`}
            className="inline-flex min-h-6 items-center font-semibold text-brand hover:text-brand-strong"
          >
            Bu tur sizin mi? Düzenleyin ya da kaldırın ›
          </Link>
          <Link href="/acentalar/" className="inline-flex min-h-6 items-center text-xs text-ink-soft underline underline-offset-2 hover:text-ink">
            Nasıl çalışır?<span className="sr-only"> (acentalar için)</span>
          </Link>
        </p>
        <p className="text-xs">
          <YanlisBilgiBaglantisi href={yanlisBilgiAdresi({ tur: tur.id })} neIcin={`${tur.ad}, ${tur.acenta}`} />
        </p>
      </div>
    </div>
  );
}

function AyniRotadakiTurlar({
  tur,
  rotaAdi,
  satirlar,
  sira,
  toplam,
}: { tur: Tur; rotaAdi: string } & ReturnType<typeof ayniRotadakiTurlar>) {
  return (
    <>
      <p className="text-base text-ink">
        {toplam === 1
          ? "Bu rotada şimdilik yalnızca bu tur var."
          : sira === 1
            ? `Bu tur, ${rotaAdi} rotasındaki ${toplam} tur içinde her şey dahil fiyatı en uygun olan.`
            : `Bu tur, ${rotaAdi} rotasındaki ${toplam} tur içinde her şey dahil fiyata göre ${sira}. sırada.`}
      </p>
      {toplam > 1 && (
        <ol aria-label={`${rotaAdi}: her şey dahil fiyata göre sıralı turlar`} className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
          {satirlar.map((satir, i) => {
            const buTur = satir.tur.id === tur.id;
            const arayaBosluk = i > 0 && satir.sira > satirlar[i - 1].sira + 1;
            return (
              <li
                key={satir.tur.id}
                className={`grid grid-cols-[2rem_minmax(0,1fr)_auto] items-baseline gap-x-3 px-3 py-3 ${
                  buTur ? "bg-brand-soft" : ""
                } ${arayaBosluk ? "border-t-2 border-dashed" : ""}`}
              >
                <span className="text-sm tabular-nums text-ink-soft">{satir.sira}.</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">
                    {satir.tur.acenta}
                    {satir.tur.reklam && <ReklamEtiketi />}
                    {buTur && (
                      <>
                        {" "}
                        <span className="ml-0.5 inline-block rounded-full bg-brand px-2 align-[1px] text-[11px] font-semibold leading-4 text-white">
                          Bu tur
                        </span>
                      </>
                    )}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {satir.tur.ad} · {satir.tur.gece} gece · {satir.tur.kalkis} kalkışlı · {ulasimAdlari[satir.tur.ulasim]}
                  </p>
                </div>
                <div className="text-right">
                  <p className="whitespace-nowrap text-base font-bold tabular-nums text-ink">
                    <HerSeyDahilFiyat tur={satir.tur} />
                  </p>
                  {!buTur && (
                    <Link
                      href={`/turlar/${satir.tur.id}/`}
                      className="inline-flex min-h-6 items-center text-xs font-semibold text-brand underline-offset-2 hover:underline"
                    >
                      Ayrıntılar<span className="sr-only">: {satir.tur.ad}, {satir.tur.acenta}</span>
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {toplam > satirlar.length && (
        <p className="mt-3">
          <Link href={`/turlar/?rota=${tur.rota}`} className="inline-flex min-h-6 items-center text-sm font-semibold text-brand hover:text-brand-strong">
            {toplam} turun hepsini karşılaştır ›
          </Link>
        </p>
      )}
      <p className="mt-2 text-xs text-ink-soft">Fiyatlar kişi başı. ≈ işaretli rakamlar bizim tahminimizi içerir.</p>
    </>
  );
}
