"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AraIkonu, CarpiIkonu } from "@/components/ikonlar";
import { AcilirMenu, SecenekListesi } from "@/components/turlar/acilir-menu";
import { YerHaritasi } from "@/components/yerler/yer-haritasi";
import { YerKarti } from "@/components/yerler/yer-karti";
import {
  BOS_YER_FILTRELERI,
  filtreVarMi,
  yerAdresiniOku,
  yerAdresiniYaz,
  yerleriSirala,
  yerleriSuz,
  yerSiralamaAdlari,
  type YerFiltreleri,
  type YerSiralamasi,
} from "@/components/yerler/yer-aramasi-durumu";
import { bolgeBul, bolgeler, type BolgeId, type IlAdi } from "@/data/iller";
import { kategoriler, type Kategori } from "@/data/yerler";
import { site } from "@/lib/site";

const darEkran = () => window.matchMedia("(max-width: 63.98rem)").matches;

const CIP_SINIFI = "inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 text-sm font-semibold transition";
const cipRengi = (etkin: boolean) =>
  etkin ? "border-brand bg-brand-soft text-brand-strong" : "border-line bg-surface text-ink hover:border-ink";

/**
 * Gezilecek yerler: Turlar sayfasıyla aynı iskelet (Zillow düzeni). Üstte arama ve filtreler, solda harita,
 * sağda yer kartları. Telefonda önce liste; alttaki "Haritada gör" düğmesi haritayı tam ekran açar.
 */
export function YerAramasi() {
  const parametreler = useSearchParams();
  const [ilk] = useState(() => yerAdresiniOku(new URLSearchParams(parametreler.toString())));
  const [filtreler, setFiltreler] = useState<YerFiltreleri>(ilk.filtreler);
  const [siralama, setSiralama] = useState<YerSiralamasi>(ilk.siralama);
  const [secili, setSecili] = useState<string | null>(null);
  const [vurgulu, setVurgulu] = useState<string | null>(null);
  const [gorunum, setGorunum] = useState<"liste" | "harita">("liste");

  const suzulmus = useMemo(() => yerleriSuz(filtreler), [filtreler]);
  const sirali = useMemo(() => yerleriSirala(suzulmus, siralama), [suzulmus, siralama]);
  const seciliYer = secili ? suzulmus.find((y) => y.slug === secili) : undefined;

  // Arama ve filtreler adrese yazılır: paylaşılan adres aynı görünümü açar.
  useEffect(() => {
    window.history.replaceState(null, "", `${window.location.pathname}${yerAdresiniYaz({ filtreler, siralama })}`);
  }, [filtreler, siralama]);

  const degistir = (degisiklik: Partial<YerFiltreleri>) => {
    setFiltreler((f) => ({ ...f, ...degisiklik }));
    setSecili(null);
  };

  const kategoriDegistir = (k: Kategori) =>
    degistir({
      kategoriler: filtreler.kategoriler.includes(k)
        ? filtreler.kategoriler.filter((x) => x !== k)
        : [...filtreler.kategoriler, k],
    });

  const temizle = () => degistir(BOS_YER_FILTRELERI);

  // Haritada bir noktaya tıklayınca listedeki kart görünür ve vurgulanır.
  const yerSec = (slug: string) => {
    setSecili(slug);
    if (darEkran()) return; // Telefonda kart haritanın altında çıkar.
    requestAnimationFrame(() =>
      document.getElementById(`yer-${slug}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
    );
  };

  const baslik = filtreler.il
    ? `${filtreler.il} · gezilecek yerler`
    : filtreler.bolge
      ? `${bolgeBul.get(filtreler.bolge)?.ad} Bölgesi · gezilecek yerler`
      : "Türkiye’de gezilecek yerler";

  return (
    <div
      data-gorunum={gorunum}
      className="tg-arama flex flex-col bg-surface data-[gorunum=harita]:min-h-0 data-[gorunum=harita]:flex-1 lg:min-h-0 lg:flex-1"
    >
      {/* Arama ve filtreler */}
      <div className="sticky top-16 z-40 border-b border-line bg-surface lg:static lg:z-20">
        <div className="flex flex-col gap-2 px-4 py-2.5 lg:flex-row lg:items-center lg:px-5">
          <form role="search" onSubmit={(olay) => olay.preventDefault()} className="relative lg:w-[20rem] xl:w-[24rem]">
            <label htmlFor="yer-ara" className="sr-only">
              Yer ya da il adı
            </label>
            <AraIkonu className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft" />
            <input
              id="yer-ara"
              type="search"
              value={filtreler.ara}
              onChange={(olay) => degistir({ ara: olay.target.value })}
              placeholder="Yer ya da il ara"
              autoComplete="off"
              className="h-11 w-full rounded-lg border border-line bg-surface pl-11 pr-10 text-[15px] text-ink placeholder:text-ink-soft focus:border-ink focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {filtreler.ara && (
              <button
                type="button"
                onClick={() => degistir({ ara: "" })}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-ink-soft hover:bg-paper hover:text-ink"
              >
                <CarpiIkonu className="h-4 w-4" />
                <span className="sr-only">Aramayı temizle</span>
              </button>
            )}
          </form>

          <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-0.5 lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0">
            <div role="group" aria-label="Kategori" className="flex shrink-0 gap-2">
              {kategoriler.map((k) => {
                const etkin = filtreler.kategoriler.includes(k.id);
                return (
                  <button
                    key={k.id}
                    type="button"
                    aria-pressed={etkin}
                    onClick={() => kategoriDegistir(k.id)}
                    className={`${CIP_SINIFI} ${cipRengi(etkin)}`}
                  >
                    <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: k.renk }} />
                    {k.ad}
                  </button>
                );
              })}
            </div>
            <AcilirMenu
              baslik="Bölge"
              etiket={filtreler.bolge ? (bolgeBul.get(filtreler.bolge)?.ad ?? "Bölge") : "Bölge"}
              etkin={filtreler.bolge !== null}
            >
              {(kapat) => (
                <SecenekListesi<BolgeId>
                  secenekler={[
                    { deger: null, etiket: "Tüm Türkiye" },
                    ...bolgeler.map((b) => ({ deger: b.id, etiket: b.ad, renk: b.renk })),
                  ]}
                  deger={filtreler.bolge}
                  onSec={(bolge) => {
                    degistir({ bolge, il: null });
                    kapat();
                  }}
                />
              )}
            </AcilirMenu>
            <button
              type="button"
              aria-pressed={filtreler.unesco}
              onClick={() => degistir({ unesco: !filtreler.unesco })}
              className={`${CIP_SINIFI} ${cipRengi(filtreler.unesco)}`}
            >
              UNESCO listesinde
            </button>
            <button
              type="button"
              aria-pressed={filtreler.turlu}
              onClick={() => degistir({ turlu: !filtreler.turlu })}
              className={`${CIP_SINIFI} ${cipRengi(filtreler.turlu)}`}
            >
              Turu olanlar
            </button>
            {filtreVarMi(filtreler) && (
              <button
                type="button"
                onClick={temizle}
                className="shrink-0 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold text-brand transition hover:bg-brand-soft"
              >
                Temizle
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={`${gorunum === "harita" ? "flex min-h-0 flex-1 flex-col" : ""} lg:flex lg:min-h-0 lg:flex-1 lg:flex-row`}>
        {gorunum === "harita" && <h1 className="sr-only lg:hidden">{baslik}, harita görünümü</h1>}

        <YerHaritasi
          className={`${gorunum === "harita" ? "min-h-0 flex-1" : "hidden"} lg:block lg:min-w-0 lg:flex-1`}
          yerler={suzulmus}
          il={filtreler.il}
          bolge={filtreler.bolge}
          onIlSec={(il: IlAdi | null) => degistir({ il, ara: "" })}
          secili={secili}
          onYerSec={yerSec}
          vurgulu={vurgulu}
          onVurgula={setVurgulu}
        />

        {/* Telefonda haritada seçilen yerin kartı haritanın altında çıkar. */}
        {gorunum === "harita" && seciliYer && (
          <div className="relative border-t border-line bg-surface p-3 pb-24 lg:hidden">
            <button
              type="button"
              onClick={() => setSecili(null)}
              className="absolute right-5 top-5 z-20 rounded-full bg-surface/95 p-1.5 text-ink shadow"
            >
              <CarpiIkonu className="h-4 w-4" />
              <span className="sr-only">Kartı kapat</span>
            </button>
            <div className="[&_.aspect-\[16\/9\]]:hidden">
              <YerKarti yer={seciliYer} />
            </div>
          </div>
        )}

        <section
          aria-labelledby="yer-listesi-basligi"
          className={`${gorunum === "harita" ? "hidden" : ""} lg:flex lg:w-[46%] lg:min-w-[34rem] lg:max-w-[52rem] lg:flex-col lg:overflow-y-auto lg:border-l lg:border-line`}
        >
          <div className="px-4 pb-24 pt-5 lg:flex-1 lg:px-5 lg:pb-8">
            <h1 id="yer-listesi-basligi" className="text-xl font-bold tracking-tight text-ink md:text-2xl">
              {baslik}
            </h1>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p className="text-sm text-ink-soft" aria-live="polite">
                {sirali.length} yer
              </p>
              <label className="flex items-center gap-2 text-sm text-ink-soft">
                Sırala
                <select
                  value={siralama}
                  onChange={(olay) => setSiralama(olay.target.value as YerSiralamasi)}
                  className="rounded-lg border border-line bg-surface py-1.5 pl-2 pr-7 text-sm font-semibold text-ink focus:border-ink focus:outline-none"
                >
                  {(Object.keys(yerSiralamaAdlari) as YerSiralamasi[]).map((s) => (
                    <option key={s} value={s}>
                      {yerSiralamaAdlari[s]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {sirali.length > 0 ? (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(15.5rem,1fr))]">
                {sirali.map((yer) => (
                  <li key={yer.slug}>
                    <YerKarti yer={yer} vurgulu={secili === yer.slug || vurgulu === yer.slug} onVurgula={setVurgulu} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-line p-8 text-center">
                <p className="font-semibold text-ink">Bu filtrelerle yer bulunamadı.</p>
                <p className="mt-1 text-sm text-ink-soft">Filtreleri gevşetmeyi ya da haritada başka bir ili seçmeyi dene.</p>
                <button
                  type="button"
                  onClick={temizle}
                  className="mt-4 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
                >
                  Temizle
                </button>
              </div>
            )}

            <p className="mt-8 text-xs leading-relaxed text-ink-soft">
              Yer bilgileri kısa ve geneldir; saat ve giriş ücreti için her yerin sayfasındaki resmi bağlantıya bak. Tur
              sayıları ve fiyatlar örnektir.
            </p>
          </div>
          <ListeAltligi />
        </section>
      </div>

      <button
        type="button"
        onClick={() => {
          window.scrollTo(0, 0);
          setGorunum((g) => (g === "liste" ? "harita" : "liste"));
        }}
        className="fixed bottom-7 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white shadow-xl transition hover:bg-ink/90 lg:hidden"
      >
        {gorunum === "liste" ? "Haritada gör" : `Listeyi gör (${sirali.length} yer)`}
      </button>
    </div>
  );
}

/** Geniş ekranda sayfa kaymadığı için sitenin alt bilgisi gizlenir, kısa hali listenin sonunda durur. */
function ListeAltligi() {
  const baglantilar = [
    { href: "/nasil-calisir", label: "Nasıl çalışır" },
    { href: "/acentalar", label: "Acentalar için" },
    { href: "/iletisim", label: "İletişim" },
    { href: "/kullanim-sartlari", label: "Kullanım şartları" },
    { href: "/kvkk", label: "KVKK" },
    { href: "/cerezler", label: "Çerezler" },
  ];
  return (
    <footer className="hidden border-t border-line bg-paper px-5 py-5 lg:block">
      <p className="mb-3 text-sm leading-relaxed text-ink-soft">
        {site.name}, Türkiye’deki turları karşılaştıran bağımsız bir rehberdir. Seyahat acentası değildir ve satış
        yapmaz; satın alma her zaman acentanın kendi sitesinde olur.
      </p>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
        {baglantilar.map((b) => (
          <li key={b.href}>
            <Link href={b.href} className="transition hover:text-ink">
              {b.label}
            </Link>
          </li>
        ))}
      </ul>
    </footer>
  );
}

export function YerAramasiIskeleti() {
  return (
    <div className="tg-arama flex flex-col bg-surface lg:min-h-0 lg:flex-1">
      <div className="h-[6.75rem] border-b border-line lg:h-[4.25rem]" />
      <div className="lg:flex lg:min-h-0 lg:flex-1">
        <div className="hidden bg-[#eceae3] lg:block lg:flex-1" />
        <div className="px-4 py-6 text-sm text-ink-soft lg:w-[46%] lg:min-w-[34rem] lg:max-w-[52rem]" role="status">
          Yerler yükleniyor…
        </div>
      </div>
    </div>
  );
}
