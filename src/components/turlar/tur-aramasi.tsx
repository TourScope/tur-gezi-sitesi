"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { rotaEtiketi, TurHaritasi, type KameraIstegi } from "@/components/harita/tur-haritasi";
import { CarpiIkonu, KonumIkonu } from "@/components/ikonlar";
import { TUR_ADRESI, useTurPenceresi } from "@/components/tur-sayfasi/tur-penceresi";
import { AcilirMenu, SecenekListesi } from "@/components/turlar/acilir-menu";
import { RotaAltKarti } from "@/components/turlar/rota-alt-karti";
import { RotaGrubuKarti } from "@/components/turlar/rota-grubu-karti";
import { TurKarti } from "@/components/turlar/tur-karti";
import { YerAramasi } from "@/components/turlar/yer-aramasi";
import { bolgeBul, bolgeler, ilKoduylaBul, type BolgeId } from "@/data/iller";
import { rotalar, temaAdlari, type Tema } from "@/data/rotalar";
import { kalkisSehirleri, turlar, ulasimAdlari, type Ulasim } from "@/data/turlar";
import { turSayisi, yerBul, yerler } from "@/data/yerler";
import { tl } from "@/lib/bicim";
import { kaydiSil, kayitlariTemizle, kayitliIdleriOku } from "@/lib/kayitlar";
import { sonTurAramasiniYaz } from "@/lib/son-arama";
import { site } from "@/lib/site";
import {
  adresiOku,
  adresiYaz,
  BOS_FILTRELER,
  bugunuBul,
  butceSecenekleri,
  donemAraligi,
  gecerliSiralama,
  gelecekDonemler,
  gorunumSiralamalari,
  gruplariSirala,
  metniCoz,
  odakBostaKalirsa,
  onumuzdekiAylar,
  rotaFiyatlari,
  rotayaGoreGrupla,
  secimAdi,
  siralamaAdlari,
  sureSecenekleri,
  turlariSirala,
  turlariSuz,
  TURKIYE,
  zamanAdi,
  type Filtreler,
  type ListeGorunumu,
  type Oneri,
  type Secim,
  type Siralama,
  type Sure,
} from "@/lib/tur-aramasi";

/** Listede bir seferde gösterilen tur sayısı. */
const SAYFA = 24;

const rotaBul = new Map(rotalar.map((rota) => [rota.slug, rota]));
const turKimlikleri = new Set(turlar.map((tur) => tur.id));

/**
 * Aramanın adres satırına en son yazdığı sorgu. Sayfadaki bir bağlantıyla aynı sayfaya başka bir adresle gelinince
 * (üst menüdeki "Turlar" ya da kalp) sorgu bundan farklı olur ve arama o adresten baştan kurulur.
 */
let yazilanSorgu: string | null = null;

/** Telefon ve tablet: harita ile liste ayrı görünümlerde, haritada rotaya dokununca alttan kart açılır. */
const DAR_EKRAN = "(max-width: 63.98rem)";
const darEkran = () => window.matchMedia(DAR_EKRAN).matches;
const darEkranAboneligi = (bildir: () => void) => {
  const sorgu = window.matchMedia(DAR_EKRAN);
  sorgu.addEventListener("change", bildir);
  return () => sorgu.removeEventListener("change", bildir);
};
/** Ekran telefon ya da tablet genişliğindeyse `true`; ekran döndürülünce ya da pencere daralınca güncellenir. */
const useDarEkran = () => useSyncExternalStore(darEkranAboneligi, darEkran, () => false);

/**
 * Turlar sayfası, Zillow'un arama sayfası gibi: üstte arama ve filtreler, solda ekranı dolduran Türkiye
 * haritası, sağda tur kartları. Telefonda liste ile harita arasında alttaki düğmeyle geçilir.
 *
 * Arama durumunu adres satırına kendisi yazar. Next.js aynı sayfaya başka bir sorguyla gelinince (üst menüdeki
 * "Turlar" ya da kalp bağlantısı) sayfayı yeniden kurmadığı için, adres aramanın yazmadığı bir sorguya dönünce
 * arama baştan kurulur.
 */
export function TurAramasi() {
  const yol = usePathname();
  const adrestekiSorgu = useSearchParams().toString();
  const [kurulus, setKurulus] = useState({ sorgu: adrestekiSorgu, anahtar: 0 });
  // Tur penceresi açıkken adres satırı pencereye ait (/turlar/<tur>/): arama o adresi kendi sorgusu saymaz, olduğu gibi
  // kalır. Pencere kapanınca adres satırı aramanın son sorgusuna döner.
  const sorgu = TUR_ADRESI.test(yol) ? kurulus.sorgu : adrestekiSorgu;
  if (sorgu !== kurulus.sorgu) {
    setKurulus({ sorgu, anahtar: sorgu === yazilanSorgu ? kurulus.anahtar : kurulus.anahtar + 1 });
  }
  return <Arama key={kurulus.anahtar} />;
}

function Arama() {
  const parametreler = useSearchParams();
  /** Ziyaretçinin bugünü: "Ne zaman?" menüsünde geçmiş aylar ve bitmiş tatiller görünmez. */
  const [bugun] = useState(bugunuBul);
  const [ilk] = useState(() => adresiOku(new URLSearchParams(parametreler.toString()), bugun));
  const aylar = useMemo(() => onumuzdekiAylar(bugun), [bugun]);
  const tatiller = useMemo(() => gelecekDonemler(bugun), [bugun]);

  const [secim, setSecim] = useState<Secim>(ilk.secim);
  const [filtreler, setFiltreler] = useState<Filtreler>(ilk.filtreler);
  const [siralama, setSiralama] = useState<Siralama>(ilk.siralama);
  /** Gruplu: her rota tek kart, açılınca acentaların karşılaştırması. Tek: her tur ayrı kart. */
  const [listeGorunumu, setListeGorunumu] = useState<ListeGorunumu>(ilk.listeGorunumu);
  /** Üst menüdeki kalpten gelindi: yalnızca kaydedilen turlar, tek tek görünümde (turlar.md bölüm 5). */
  const [kayitliGorunum, setKayitliGorunum] = useState(ilk.kayitli ?? false);
  /**
   * Kaydedilenler listesindeki turlar: liste açıldığında kayıtlı olanlar. Kalbi boşaltılan tur sayfa yenilenene kadar
   * listede kalır, yanlışlıkla çıkarılan geri kaydedilebilsin.
   */
  const [listedekiKayitlar, setListedekiKayitlar] = useState<string[]>(() => (ilk.kayitli ? kayitliIdleriOku() : []));
  /** Gruplu görünümde açık olan rota kartları, açılış sırasıyla. Adresten rota gelirse o kart açık başlar. */
  const [acikRotalar, setAcikRotalar] = useState<string[]>(() => (ilk.filtreler.rota ? [ilk.filtreler.rota] : []));
  const [aramaMetni, setAramaMetni] = useState(ilk.aranan);
  const [bulunamayan, setBulunamayan] = useState(ilk.bulunamayan);
  const [vurguluRota, setVurguluRota] = useState<string | null>(null);
  const [kameraIstegi, setKameraIstegi] = useState<KameraIstegi | null>(null);
  const [gorunum, setGorunum] = useState<"liste" | "harita">("liste");
  /** Telefonda haritada dokunulan rota: alttan kartı açılır (turlar.md §6). Adrese yazılmaz. */
  const [kartRota, setKartRota] = useState<string | null>(null);
  const darEkranMi = useDarEkran();
  const [gosterilen, setGosterilen] = useState(SAYFA);
  const filtreSirasiRef = useRef<HTMLDivElement>(null);
  const listeBasligiRef = useRef<HTMLHeadingElement>(null);
  /** Geniş ekranda karta ya da "Ayrıntılar"a tıklayınca tur sayfası haritanın üstünde pencerede açılır. */
  const { listeTiklamasi, pencere } = useTurPenceresi({ bugun, yedekOdak: listeBasligiRef });
  /** Filtre sırasındaki ilk düğme: yer düğmesi ya da Temizle kalkınca odak buraya geçer. */
  const ilkFiltre = () => filtreSirasiRef.current?.querySelector<HTMLElement>("button");

  const suzulmus = useMemo(() => {
    const hepsi = turlariSuz(secim, filtreler);
    return kayitliGorunum ? hepsi.filter((tur) => listedekiKayitlar.includes(tur.id)) : hepsi;
  }, [secim, filtreler, kayitliGorunum, listedekiKayitlar]);
  /** Kaydedilenler her zaman tek tek gösterilir; sıralama da o görünümün seçeneklerinden olur. */
  const gorunurListe: ListeGorunumu = kayitliGorunum ? "tek" : listeGorunumu;
  const gecerliSira = gecerliSiralama(siralama, gorunurListe);
  const sirali = useMemo(() => turlariSirala(suzulmus, gecerliSira), [suzulmus, gecerliSira]);
  const fiyatlar = useMemo(() => rotaFiyatlari(suzulmus), [suzulmus]);
  const gruplar = useMemo(() => gruplariSirala(rotayaGoreGrupla(suzulmus), gecerliSira), [suzulmus, gecerliSira]);
  /** Kaydedilmiş ama artık sitede olmayan turlar ("Bu tur kaldırıldı"). */
  const kaldirilanlar = kayitliGorunum ? listedekiKayitlar.filter((id) => !turKimlikleri.has(id)) : [];
  /** Haritada öne çıkan rota: üstüne gelinen kart yoksa en son açılan rota kartı. */
  const sonAcikRota =
    gorunurListe === "gruplu" ? ([...acikRotalar].reverse().find((slug) => fiyatlar.has(slug)) ?? null) : null;
  const seciliRota = filtreler.rota ? rotaBul.get(filtreler.rota) : undefined;
  const seciliYer = filtreler.yer ? yerBul.get(filtreler.yer) : undefined;
  /** Alttaki kartın rotası: yalnızca telefonda harita görünümünde ve rota filtrelerden sonra listede kalıyorsa. */
  const kartGrubu =
    darEkranMi && gorunum === "harita" && kartRota ? gruplar.find((grup) => grup.rota.slug === kartRota) : undefined;
  /** Rota seçimi kalkınca arama kutusunda kalan yazı: yer, il ya da bölge adı. */
  const genelAramaMetni = seciliYer ? seciliYer.ad : secim.tur === "turkiye" ? "" : secimAdi(secim);

  // Arama adres satırına yazılır: sayfa yenilenince ya da bağlantı paylaşılınca aynı arama açılır.
  useEffect(() => {
    // Tur penceresinin adresindeyken yazılmaz (adres pencereye ait). Adres listeye dönünce arama oradan baştan kurulur.
    if (TUR_ADRESI.test(window.location.pathname)) {
      yazilanSorgu = null;
      return;
    }
    const yeni = adresiYaz({ secim, filtreler, siralama, listeGorunumu, kayitli: kayitliGorunum });
    yazilanSorgu = yeni.replace(/^\?/, "");
    sonTurAramasiniYaz(yeni);
    window.history.replaceState(null, "", `${window.location.pathname}${yeni}`);
  }, [secim, filtreler, siralama, listeGorunumu, kayitliGorunum]);

  // Haritada il ya da bölge seçmek yeni bir arama gibidir: rota ve yer seçimi kalkar.
  const secimiDegistir = (yeni: Secim) => {
    setSecim(yeni);
    setFiltreler((f) => ({ ...f, rota: null, yer: null }));
    setAramaMetni(yeni.tur === "turkiye" ? "" : secimAdi(yeni));
    setBulunamayan(null);
    setGosterilen(SAYFA);
  };

  const rotaSec = (slug: string | null) => {
    setFiltreler((f) => ({ ...f, rota: slug }));
    // Rota seçmek o rotanın karşılaştırmasını istemek demek: gruplu görünümde kartı açık gelir.
    if (slug) setAcikRotalar((a) => (a.includes(slug) ? a : [...a, slug]));
    setAramaMetni(slug ? (rotaBul.get(slug)?.ad ?? "") : genelAramaMetni);
    setBulunamayan(null);
    setGosterilen(SAYFA);
  };

  /** Sayfası olan bir gezilecek yer seçilince (aramada ya da adresten): o yere uğrayan turlar. */
  const yerSec = (slug: string) => {
    setSecim(TURKIYE);
    setFiltreler((f) => ({ ...f, rota: null, yer: slug }));
    setAramaMetni(yerBul.get(slug)?.ad ?? "");
    setBulunamayan(null);
    setGosterilen(SAYFA);
  };

  /** Yer süzgecini kaldırır (filtre çubuğundaki yer düğmesi, haritadaki yazının çarpısı, Esc). */
  const yerKaldir = () => {
    setFiltreler((f) => ({ ...f, yer: null }));
    setAramaMetni(seciliRota ? seciliRota.ad : secim.tur === "turkiye" ? "" : secimAdi(secim));
    setGosterilen(SAYFA);
  };

  const filtreDegistir = (degisiklik: Partial<Filtreler>) => {
    setFiltreler((f) => ({ ...f, ...degisiklik }));
    setGosterilen(SAYFA);
  };

  const oneriSec = (oneri: Oneri) => {
    if (oneri.tur === "rota") {
      setSecim(TURKIYE);
      setFiltreler((f) => ({ ...f, yer: null }));
      rotaSec(oneri.slug);
    } else if (oneri.tur === "bolge") {
      secimiDegistir({ tur: "bolge", bolge: oneri.bolge });
    } else if (oneri.tur === "yer" && oneri.slug) {
      yerSec(oneri.slug);
    } else {
      secimiDegistir({ tur: "il", kod: oneri.kod });
    }
  };

  const hepsiniTemizle = () => {
    setSecim(TURKIYE);
    setFiltreler(BOS_FILTRELER);
    setAramaMetni("");
    setBulunamayan(null);
    setGosterilen(SAYFA);
  };

  /** Gruplu görünümde rota kartını açar ya da kapatır; geniş ekranda açılınca harita o rotaya yakınlaşır. */
  const rotaAcKapat = (slug: string) => {
    const acilacak = !acikRotalar.includes(slug);
    setAcikRotalar((a) => (a.includes(slug) ? a.filter((s) => s !== slug) : [...a, slug]));
    if (acilacak && !darEkran()) setKameraIstegi((onceki) => ({ slug, sayac: (onceki?.sayac ?? 0) + 1 }));
  };

  /** Kaydedilenlerden bütün turlara döner; seçili filtreler kalır. */
  const kayitlidanCik = () => {
    setKayitliGorunum(false);
    setGosterilen(SAYFA);
  };

  const listeyiTemizle = () => {
    kayitlariTemizle();
    setListedekiKayitlar([]);
    odakBostaKalirsa(() => listeBasligiRef.current);
  };

  const kaldirilaniCikar = (id: string) => {
    kaydiSil(id);
    setListedekiKayitlar((liste) => liste.filter((x) => x !== id));
    odakBostaKalirsa(() => listeBasligiRef.current);
  };

  const gorunumDegistir = (yeni: ListeGorunumu) => {
    setListeGorunumu(yeni);
    // İki görünümün sıralama seçenekleri farklı: diğerinde olmayan seçim "Önerilen"e döner.
    setSiralama((s) => gecerliSiralama(s, yeni));
    setGosterilen(SAYFA);
  };

  /** Alttaki kartı kapatır; odak kartı açan etikete (küçük noktaysa noktaya) döner. */
  const kartiKapat = () => {
    if (!kartGrubu) return;
    const slug = kartGrubu.rota.slug;
    setKartRota(null);
    requestAnimationFrame(() => rotaEtiketi(slug)?.focus({ preventScroll: true }));
  };

  /** Karttaki "N turu gör": liste o rotanın turlarıyla (gruplu görünümde kartı açık) gelir, odak listenin başlığında. */
  const kartinTurlari = (slug: string) => {
    rotaSec(slug);
    setKartRota(null);
    setGorunum("liste");
    window.scrollTo(0, 0);
    requestAnimationFrame(() => listeBasligiRef.current?.focus({ preventScroll: true }));
  };

  const haritadaGoster = (slug: string) => {
    setKameraIstegi((onceki) => ({ slug, sayac: (onceki?.sayac ?? 0) + 1 }));
    if (darEkran()) {
      window.scrollTo(0, 0);
      setGorunum("harita");
    }
  };

  const baslik = kayitliGorunum
    ? "Kaydedilen turlar"
    : seciliRota
      ? `${seciliRota.ad} turları`
      : seciliYer
        ? `${seciliYer.ad} turları`
        : secim.tur === "turkiye"
          ? "Türkiye’deki turlar"
          : `${secimAdi(secim)} turları`;
  const filtreVar =
    secim.tur !== "turkiye" || Object.values(filtreler).some((deger) => deger !== null) || aramaMetni !== "";
  const seciliIl = secim.tur === "il" ? ilKoduylaBul.get(secim.kod) : undefined;
  const ilinYerleri = seciliIl ? yerler.filter((yer) => yer.il === seciliIl.ad) : [];
  const seciliBolge: BolgeId | null = secim.tur === "bolge" ? secim.bolge : null;

  return (
    <div
      data-gorunum={gorunum}
      className="tg-arama flex flex-col bg-surface data-[gorunum=harita]:min-h-0 data-[gorunum=harita]:flex-1 lg:min-h-0 lg:flex-1"
    >
      {/* Arama ve filtreler */}
      {/* z-40: açılan filtre menüsü telefonda alttaki "Haritada gör" düğmesinin de üstünde kalsın. */}
      {/* Yatay telefonda (kisa) arama ve süzgeçler tek satır: harita ve liste için yer kalsın. */}
      <div className="sticky top-16 z-40 border-b border-line bg-surface lg:static lg:z-20">
        <div className="flex flex-col gap-2 px-4 py-2.5 lg:flex-row lg:items-center lg:px-5 kisa:flex-row kisa:items-center">
          <YerAramasi
            className="lg:w-[22rem] xl:w-[26rem] kisa:w-72 kisa:shrink-0"
            deger={aramaMetni}
            onDegistir={setAramaMetni}
            onSec={oneriSec}
            onGonder={(metin) => {
              const oneri = metniCoz(metin);
              if (oneri) oneriSec(oneri);
              else if (!metin) secimiDegistir(TURKIYE);
              else setBulunamayan(metin);
            }}
            onTemizle={() => {
              setAramaMetni("");
              setBulunamayan(null);
              if (filtreler.rota || filtreler.yer) filtreDegistir({ rota: null, yer: null });
              if (secim.tur !== "turkiye") secimiDegistir(TURKIYE);
            }}
          />
          <div
            ref={filtreSirasiRef}
            className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-0.5 lg:mx-0 lg:min-w-0 lg:flex-1 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0 kisa:ml-0 kisa:min-w-0 kisa:flex-1 kisa:pl-0"
          >
            {seciliYer && (
              <button
                type="button"
                onClick={() => {
                  yerKaldir();
                  odakBostaKalirsa(ilkFiltre);
                }}
                className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-brand bg-brand-soft pl-3 pr-2.5 text-sm font-semibold text-brand-strong transition hover:border-brand-strong"
              >
                <KonumIkonu className="h-4 w-4" />
                {seciliYer.ad}
                <CarpiIkonu className="h-4 w-4" />
                <span className="sr-only">: yer süzgecini kaldır</span>
              </button>
            )}
            <AcilirMenu
              baslik="Bölge"
              etiket={seciliBolge ? (bolgeBul.get(seciliBolge)?.ad ?? "Bölge") : "Bölge"}
              etkin={seciliBolge !== null}
            >
              {(kapat) => (
                <SecenekListesi<BolgeId>
                  secenekler={[
                    { deger: null, etiket: "Tüm Türkiye" },
                    // Haritada bölge rengi yok (sade görünüm), menüde de renk noktası yok.
                    ...bolgeler.map((b) => ({ deger: b.id, etiket: b.ad })),
                  ]}
                  deger={seciliBolge}
                  onSec={(bolge) => {
                    secimiDegistir(bolge ? { tur: "bolge", bolge } : TURKIYE);
                    kapat();
                  }}
                />
              )}
            </AcilirMenu>
            <AcilirMenu
              baslik="Ne zaman?"
              etiket={filtreler.zaman ? zamanAdi(filtreler.zaman) : "Ne zaman?"}
              etkin={filtreler.zaman !== null}
              genis
            >
              {(kapat) => {
                const sec = (zaman: string | null) => {
                  filtreDegistir({ zaman });
                  kapat();
                };
                return (
                  <>
                    <SecenekListesi<string>
                      secenekler={[{ deger: null, etiket: "Fark etmez" }]}
                      deger={filtreler.zaman}
                      onSec={sec}
                    />
                    <div className="mt-2 grid gap-x-2 gap-y-3 border-t border-line pt-2 lg:grid-cols-2">
                      <div>
                        {tatiller.length > 0 && (
                          <>
                            <p
                              id="ne-zaman-tatiller"
                              className="px-3 pb-1 pt-1 text-xs font-semibold uppercase tracking-wide text-ink-soft"
                            >
                              Tatiller
                            </p>
                            <SecenekListesi<string>
                              baslikId="ne-zaman-tatiller"
                              secenekler={tatiller.map((donem) => ({
                                deger: donem.id,
                                etiket: donem.ad,
                                ek: donemAraligi(donem),
                              }))}
                              deger={filtreler.zaman}
                              onSec={sec}
                            />
                          </>
                        )}
                        {/* Bilgisayarda tatil sütununun altındaki boşlukta durur, kaydırmadan görünür. */}
                        <p
                          className={`px-3 pb-1 text-xs leading-relaxed text-ink-soft ${
                            tatiller.length > 0 ? "mt-2 border-t border-line pt-2" : "pt-1"
                          }`}
                        >
                          Kalkış tarihlerinden biri seçtiğin ayda ya da tatilde olan turlar kalır. Bayramlarda arife,
                          okul tatillerinde karne günü dahil.
                        </p>
                      </div>
                      <div>
                        <p id="ne-zaman-aylar" className="px-3 pb-1 pt-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                          Aylar
                        </p>
                        <SecenekListesi<string>
                          baslikId="ne-zaman-aylar"
                          secenekler={aylar.map((ay) => ({ deger: ay.id, etiket: ay.ad }))}
                          deger={filtreler.zaman}
                          onSec={sec}
                        />
                      </div>
                    </div>
                  </>
                );
              }}
            </AcilirMenu>
            <AcilirMenu
              baslik="Bütçe (kişi başı, tahmini toplam)"
              etiket={filtreler.butce ? `${tl(filtreler.butce)}’ye kadar` : "Bütçe"}
              etkin={filtreler.butce !== null}
            >
              {(kapat) => (
                <SecenekListesi<number>
                  secenekler={[
                    { deger: null, etiket: "Fark etmez" },
                    ...butceSecenekleri.map((b) => ({ deger: b, etiket: `${tl(b)}’ye kadar` })),
                  ]}
                  deger={filtreler.butce}
                  onSec={(butce) => {
                    filtreDegistir({ butce });
                    kapat();
                  }}
                />
              )}
            </AcilirMenu>
            <AcilirMenu
              baslik="Süre"
              etiket={sureSecenekleri.find((s) => s.deger === filtreler.sure)?.etiket ?? "Süre"}
              etkin={filtreler.sure !== null}
            >
              {(kapat) => (
                <SecenekListesi<Sure>
                  secenekler={[{ deger: null, etiket: "Fark etmez" }, ...sureSecenekleri]}
                  deger={filtreler.sure}
                  onSec={(sure) => {
                    filtreDegistir({ sure });
                    kapat();
                  }}
                />
              )}
            </AcilirMenu>
            <AcilirMenu
              baslik="Neyi seversin?"
              etiket={filtreler.tema ? temaAdlari[filtreler.tema] : "Neyi seversin?"}
              etkin={filtreler.tema !== null}
            >
              {(kapat) => (
                <SecenekListesi<Tema>
                  secenekler={[
                    { deger: null, etiket: "Hepsi" },
                    ...(Object.keys(temaAdlari) as Tema[]).map((t) => ({ deger: t, etiket: temaAdlari[t] })),
                  ]}
                  deger={filtreler.tema}
                  onSec={(tema) => {
                    filtreDegistir({ tema });
                    kapat();
                  }}
                />
              )}
            </AcilirMenu>
            <AcilirMenu
              baslik="Kalkış şehri"
              etiket={filtreler.kalkis ? `${filtreler.kalkis} kalkışlı` : "Kalkış"}
              etkin={filtreler.kalkis !== null}
            >
              {(kapat) => (
                <SecenekListesi<string>
                  secenekler={[
                    { deger: null, etiket: "Fark etmez" },
                    ...kalkisSehirleri.map((s) => ({ deger: s, etiket: s })),
                  ]}
                  deger={filtreler.kalkis}
                  onSec={(kalkis) => {
                    filtreDegistir({ kalkis });
                    kapat();
                  }}
                />
              )}
            </AcilirMenu>
            <AcilirMenu
              baslik="Ulaşım"
              etiket={filtreler.ulasim ? ulasimAdlari[filtreler.ulasim] : "Ulaşım"}
              etkin={filtreler.ulasim !== null}
            >
              {(kapat) => (
                <SecenekListesi<Ulasim>
                  secenekler={[
                    { deger: null, etiket: "Fark etmez" },
                    ...(Object.keys(ulasimAdlari) as Ulasim[]).map((u) => ({ deger: u, etiket: ulasimAdlari[u] })),
                  ]}
                  deger={filtreler.ulasim}
                  onSec={(ulasim) => {
                    filtreDegistir({ ulasim });
                    kapat();
                  }}
                />
              )}
            </AcilirMenu>
            {filtreVar && (
              <button
                type="button"
                onClick={() => {
                  hepsiniTemizle();
                  odakBostaKalirsa(ilkFiltre);
                }}
                className="shrink-0 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold text-brand transition hover:bg-brand-soft"
              >
                Temizle
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={`${gorunum === "harita" ? "flex min-h-0 flex-1" : ""} lg:flex lg:min-h-0 lg:flex-1`}>
        {/* Telefonda harita görünümünde listenin başlığı gizli; ekran okuyucular için sayfanın başlığı burada. */}
        {gorunum === "harita" && <h1 className="sr-only lg:hidden">{baslik}, harita görünümü</h1>}

        {/* Harita: geniş ekranda solda; telefonda "Harita" düğmesiyle açılır ve ekranı doldurur. */}
        <TurHaritasi
          className={`${gorunum === "harita" ? "flex-1" : "hidden"} lg:block lg:min-w-0 lg:flex-1`}
          secim={secim}
          onSecim={secimiDegistir}
          fiyatlar={fiyatlar}
          seciliRota={filtreler.rota}
          onRotaSec={rotaSec}
          vurguluRota={vurguluRota ?? kartGrubu?.rota.slug ?? sonAcikRota}
          onRotaVurgula={setVurguluRota}
          kameraIstegi={kameraIstegi}
          seciliYer={filtreler.yer}
          onYerKaldir={yerKaldir}
          kartModu={darEkranMi}
          kartRota={kartGrubu?.rota.slug ?? null}
          onKartAc={(slug) => (slug ? setKartRota(slug) : kartiKapat())}
        >
          {kartGrubu && <RotaAltKarti grup={kartGrubu} onKapat={kartiKapat} onTurlariGor={kartinTurlari} />}
        </TurHaritasi>

        {/* Tur listesi */}
        <section
          aria-labelledby="tur-listesi-basligi"
          onClickCapture={listeTiklamasi}
          className={`${gorunum === "harita" ? "hidden" : ""} lg:flex lg:w-[46%] lg:min-w-[34rem] lg:max-w-[52rem] lg:flex-col lg:overflow-y-auto lg:border-l lg:border-line`}
        >
          <div className="px-4 pb-24 pt-5 lg:flex-1 lg:px-5 lg:pb-8">
            <h1
              ref={listeBasligiRef}
              id="tur-listesi-basligi"
              tabIndex={-1}
              className="text-xl font-bold tracking-tight text-ink focus:outline-none md:text-2xl"
            >
              {baslik}
            </h1>
            {/* Kaydedilenler: liste yalnızca bu tarayıcıda durur (hesap yok, sunucuya gitmez). */}
            {kayitliGorunum && (
              <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
                <p>Yalnızca bu tarayıcıda saklanır, hesap gerekmez.</p>
                {listedekiKayitlar.length > 0 && (
                  <button
                    type="button"
                    onClick={listeyiTemizle}
                    className="inline-flex min-h-6 items-center font-semibold text-accent underline-offset-2 hover:underline"
                  >
                    Listeyi temizle
                  </button>
                )}
                <button
                  type="button"
                  onClick={kayitlidanCik}
                  className="inline-flex min-h-6 items-center font-semibold text-brand underline-offset-2 hover:underline"
                >
                  Bütün turlar
                </button>
              </div>
            )}
            {/* Yer sayfasından gelince: listenin neye göre süzüldüğü ve yer sayfasına dönüş. */}
            {seciliYer && (
              <p className="mt-0.5 text-sm text-ink-soft">
                Rotasında <strong className="font-semibold text-ink">{seciliYer.ad}</strong> ({seciliYer.il}) olan turlar
                {" · "}
                <Link
                  href={`/yerler/${seciliYer.slug}/`}
                  className="whitespace-nowrap font-semibold text-brand underline-offset-2 hover:underline"
                >
                  Yer sayfası
                </Link>
              </p>
            )}
            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
              <p className="shrink-0 text-sm text-ink-soft" aria-live="polite">
                {sirali.length} tur · {fiyatlar.size} rota
              </p>
              <div className="flex min-w-0 items-center gap-x-4">
                {/* Gruplu (varsayılan) ile tek tek tur kartları arasında geçiş; seçim adrese yazılır (?gorunum=tek). */}
                <button
                  type="button"
                  hidden={kayitliGorunum}
                  role="switch"
                  aria-checked={listeGorunumu === "tek"}
                  onClick={() => gorunumDegistir(listeGorunumu === "tek" ? "gruplu" : "tek")}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg py-1.5 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <span
                    aria-hidden="true"
                    className={`relative h-5 w-9 shrink-0 rounded-full border transition ${
                      listeGorunumu === "tek" ? "border-brand bg-brand" : "border-ink-soft bg-surface"
                    }`}
                  >
                    <span
                      className={`absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full transition-all ${
                        listeGorunumu === "tek" ? "left-[1.1rem] bg-white" : "left-0.5 bg-ink-soft"
                      }`}
                    />
                  </span>
                  Tek tek göster
                </button>
                <label className="flex min-w-0 items-center gap-2 text-sm text-ink-soft">
                  {/* Telefonda yer kalsın diye "Sırala" yazısı yalnızca ekran okuyucuya söylenir. */}
                  <span className="sr-only sm:not-sr-only">Sırala</span>
                  <select
                    value={gecerliSira}
                    onChange={(olay) => setSiralama(olay.target.value as Siralama)}
                    className="min-w-0 max-w-[12.5rem] truncate rounded-lg border border-line bg-surface py-1.5 pl-2 pr-7 text-sm font-semibold text-ink focus:border-ink focus:outline-none sm:max-w-none"
                  >
                    {gorunumSiralamalari[gorunurListe].map((s) => (
                      <option key={s} value={s}>
                        {siralamaAdlari[s]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {bulunamayan && (
              <p className="mt-4 rounded-xl bg-accent-soft p-3 text-sm text-ink">
                “{bulunamayan}” için bir il, bölge, rota ya da gezilecek yer bulamadık. Bütün turları gösteriyoruz.
              </p>
            )}

            {ilinYerleri.length > 0 && (
              <div className="mt-4 rounded-xl border border-line bg-paper p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                  {seciliIl?.ad} · gezilecek yerler
                </p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {ilinYerleri.map((yer) => (
                    <li key={yer.slug}>
                      <Link
                        href={`/yerler/${yer.slug}/`}
                        className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink transition hover:border-accent hover:text-accent"
                      >
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
                        {yer.ad}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {sirali.length > 0 && gorunurListe === "gruplu" ? (
              <ul className="mt-4 flex flex-col gap-3 sm:gap-4">
                {gruplar.map((grup) => (
                  <li key={grup.rota.slug}>
                    <RotaGrubuKarti
                      grup={grup}
                      acik={acikRotalar.includes(grup.rota.slug)}
                      vurgulu={vurguluRota === grup.rota.slug}
                      onAcKapat={rotaAcKapat}
                      onVurgula={setVurguluRota}
                      onHaritadaGoster={haritadaGoster}
                    />
                  </li>
                ))}
              </ul>
            ) : sirali.length > 0 || kaldirilanlar.length > 0 ? (
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-[repeat(auto-fill,minmax(16.5rem,1fr))]">
                {/* Kaydedilmiş ama artık sitede olmayan tur: tek tıkla listeden çıkar. */}
                {kaldirilanlar.map((id) => (
                  <li key={id}>
                    <div className="flex h-full flex-col items-start gap-1 rounded-xl border border-dashed border-line bg-paper p-4">
                      <p className="font-semibold text-ink">Bu tur kaldırıldı</p>
                      <p className="text-sm text-ink-soft">
                        Acenta bu turu artık yayınlamıyor ya da tarihleri bitti.
                      </p>
                      <button
                        type="button"
                        onClick={() => kaldirilaniCikar(id)}
                        className="mt-2 rounded-lg border border-ink px-3 py-1.5 text-sm font-semibold text-ink transition hover:bg-ink hover:text-white"
                      >
                        Listeden çıkar
                      </button>
                    </div>
                  </li>
                ))}
                {sirali.slice(0, gosterilen).map((tur) => {
                  const rota = rotaBul.get(tur.rota);
                  if (!rota) return null;
                  return (
                    <li key={tur.id}>
                      <TurKarti
                        tur={tur}
                        rota={rota}
                        vurgulu={vurguluRota === tur.rota}
                        onVurgula={setVurguluRota}
                      />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-line p-8 text-center">
                {kayitliGorunum && listedekiKayitlar.length === 0 ? (
                  <>
                    <p className="font-semibold text-ink">Kaydettiğin tur yok.</p>
                    <p className="mt-1 text-sm text-ink-soft">
                      Beğendiğin turun kalbine dokun, burada görünsün. Liste yalnızca bu tarayıcıda durur.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        kayitlidanCik();
                        hepsiniTemizle();
                        odakBostaKalirsa(() => listeBasligiRef.current);
                      }}
                      className="mt-4 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
                    >
                      Bütün turları göster
                    </button>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-ink">
                      {kayitliGorunum
                        ? "Kaydettiğin turlardan bu seçime uyan yok."
                        : seciliYer && turSayisi(seciliYer.slug) === 0
                          ? `Şu an rotasında ${seciliYer.ad} olan tur yok.`
                          : "Bu seçime uyan tur yok."}
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">
                      {seciliYer && turSayisi(seciliYer.slug) === 0
                        ? "Yer sayfasında turu olan en yakın yeri bulabilirsin."
                        : "Filtreleri gevşetmeyi ya da haritada başka bir ili seçmeyi dene."}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        hepsiniTemizle();
                        odakBostaKalirsa(() => listeBasligiRef.current);
                      }}
                      className="mt-4 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
                    >
                      {kayitliGorunum ? "Filtreleri temizle" : "Bütün turları göster"}
                    </button>
                  </>
                )}
              </div>
            )}

            {gorunurListe === "tek" && sirali.length > gosterilen && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => setGosterilen((n) => n + SAYFA)}
                  className="rounded-lg border border-ink px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-ink hover:text-white"
                >
                  Daha fazla tur göster ({sirali.length - gosterilen} tur daha)
                </button>
              </div>
            )}

            <p className="mt-8 text-xs leading-relaxed text-ink-soft">
              Kartlardaki büyük rakam kişi başı tahmini toplam fiyattır (≈): acentanın başlangıç fiyatına, turda dahil
              olmayan akşam yemekleri, müze girişleri, rehber ve dönüş yolunun tahmini eklenir. Bu tahmin bizimdir,
              acentanın teklifi değildir; acentanın kendi fiyatı her kartta ayrıca yazar. Sıralama, bütçe filtresi ve
              haritadaki fiyatlar da tahmini toplama göredir. Fiyat ve tarihler değişebilir; her kartta bilginin en son
              ne zaman kontrol edildiği yazar. Satın almadan önce fiyatı acentadan teyit et. Satın alma her zaman
              acentanın kendi sitesinde olur.
            </p>
          </div>
          <ListeAltligi />
        </section>
      </div>

      {/* Telefonda liste ile harita arasında geçiş (Zillow'daki gibi alttaki düğme). Alttaki rota kartı açıkken gizli.
          data-haritanin-ustunde: haritadaki fiyat etiketleri düğmenin altında kalmaz, noktaya döner. */}
      {!kartGrubu && (
        <button
          type="button"
          data-haritanin-ustunde=""
          onClick={() => {
            window.scrollTo(0, 0);
            setKartRota(null);
            setGorunum((g) => (g === "liste" ? "harita" : "liste"));
          }}
          className="fixed bottom-7 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white shadow-xl transition hover:bg-ink/90 lg:hidden"
        >
          {gorunum === "liste" ? "Haritada gör" : `Listeyi gör (${sirali.length} tur)`}
        </button>
      )}

      {pencere}
    </div>
  );
}

/**
 * Geniş ekranda sayfa kaymadığı için sitenin alt bilgisi gizlenir, kısa hali listenin sonunda durur
 * (Zillow'daki gibi). Turla'nın acenta olmadığı cümlesi burada da yazmalı.
 */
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

/** Adres satırı okunana kadar görünen iskelet (sayfa düzeni kaymasın diye aynı yapıda). */
export function TurAramasiIskeleti() {
  return (
    <div className="tg-arama flex flex-col bg-surface lg:min-h-0 lg:flex-1">
      {/* Arama ve süzgeç çubuğunun yüksekliği (ölçüldü): telefonda iki satır, yatay telefonda ve geniş ekranda tek. */}
      <div className="h-[7.4375rem] border-b border-line lg:h-[4.0625rem] kisa:h-[4.1875rem]" />
      <div className="lg:flex lg:min-h-0 lg:flex-1">
        <div className="hidden bg-harita-deniz lg:block lg:flex-1" />
        <div className="px-4 py-6 text-sm text-ink-soft lg:w-[46%] lg:min-w-[34rem] lg:max-w-[52rem]" role="status">
          Turlar yükleniyor…
        </div>
      </div>
    </div>
  );
}
