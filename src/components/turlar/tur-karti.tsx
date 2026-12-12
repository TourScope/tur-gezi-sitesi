import Link from "next/link";
import { TurkiyeHaritasi } from "@/components/harita/turkiye-haritasi";
import { KaydetDugmesi } from "@/components/turlar/kaydet-dugmesi";
import type { Rota } from "@/data/rotalar";
import { ulasimAdlari, type Tur } from "@/data/turlar";
import { tl } from "@/lib/bicim";
import { tahminiFiyatMi } from "@/lib/tur-aramasi";

const gunAy = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" });

/** "2026-12-11" tarihini "11 Ara" olarak yazar. */
export function kisaTarih(tarih: string): string {
  return gunAy.format(new Date(`${tarih}T12:00:00Z`));
}

/** Bilginin en son ne zaman kontrol edildiği, kısa hali: "Bugün", "Dün", "3 gün önce". */
export function kontrolGunu(gun: number): string {
  if (gun === 0) return "Bugün";
  if (gun === 1) return "Dün";
  return `${gun} gün önce`;
}

export function sonKontrol(gun: number): string {
  return `${kontrolGunu(gun)} kontrol edildi`;
}

/** Ücretli öne çıkarılan ilanın etiketi. Sıralamayı değiştirmez; yalnızca hangi ilanın reklam olduğunu söyler. */
export function ReklamEtiketi() {
  // Baştaki boşluk ekran okuyucunun acenta adıyla etiketi tek kelime gibi okumaması için.
  return (
    <>
      {" "}
      <span className="ml-0.5 inline-block rounded border border-line bg-paper px-1.5 align-[1px] text-[10px] font-semibold uppercase leading-4 tracking-wide text-ink-soft">
        Reklam
      </span>
    </>
  );
}

/** Her şey dahil fiyat; bizim tahminimizi içeriyorsa önünde "≈", ekran okuyucuda "yaklaşık". */
export function HerSeyDahilFiyat({ tur }: { tur: Tur }) {
  return (
    <>
      {tahminiFiyatMi(tur) && (
        <>
          <span aria-hidden="true">≈ </span>
          <span className="sr-only">yaklaşık </span>
        </>
      )}
      {tl(tur.herSeyDahil)}
    </>
  );
}

type Props = {
  tur: Tur;
  rota: Rota;
  vurgulu: boolean;
  onVurgula: (slug: string | null) => void;
};

/**
 * İletişim sayfasındaki "Yanlış bilgi" kartını bu tur ya da rota için açan adres (docs/sayfalar/turlar.md bölüm 4,
 * iletisim.md): `/iletisim/?konu=yanlis-bilgi&tur=kapadokya-3`. Karşılaştırma tablosu tek bir tura değil rotaya ait
 * olduğu için oradan `rota=<slug>` gider.
 */
export function yanlisBilgiAdresi(hedef: { tur: string } | { rota: string }): string {
  return `/iletisim/?${new URLSearchParams({ konu: "yanlis-bilgi", ...hedef }).toString()}`;
}

/** Tur sayfasını açan küçük "Ayrıntılar" bağlantısı (docs/sayfalar/tur-detay.md). Ekran okuyucu hangi tur olduğunu da duyar. */
export function AyrintilarBaglantisi({ tur, className = "" }: { tur: Pick<Tur, "id" | "ad" | "acenta">; className?: string }) {
  return (
    <Link
      href={`/turlar/${tur.id}/`}
      className={`inline-flex min-h-6 items-center gap-0.5 whitespace-nowrap font-semibold text-brand underline-offset-2 transition hover:text-brand-strong hover:underline ${className}`}
    >
      Ayrıntılar
      <span className="sr-only">
        : {tur.ad}, {tur.acenta}
      </span>
      <span aria-hidden="true">›</span>
    </Link>
  );
}

/** Küçük "Yanlış bilgi bildir" bağlantısı. Ekran okuyucu hangi tur ya da rota için olduğunu da duyar. */
export function YanlisBilgiBaglantisi({
  href,
  neIcin,
  className = "",
}: {
  href: string;
  neIcin: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-6 items-center whitespace-nowrap text-ink-soft underline decoration-ink-soft/40 underline-offset-2 transition hover:text-ink hover:decoration-ink ${className}`}
    >
      Yanlış bilgi bildir<span className="sr-only">: {neIcin}</span>
    </Link>
  );
}

/**
 * Zillow'daki ilan kartı gibi: rotanın haritası, büyük rakamla her şey dahil fiyat (tahminse "≈" ile), süre, kalkış, duraklar
 * ve acenta. Geniş ekranda harita üstte (dikey kart); telefonda harita solda küçük, kart kısa (yatay kart),
 * böylece ilk ekranda birden fazla tur görünür.
 */
export function TurKarti({ tur, rota, vurgulu, onVurgula }: Props) {
  const duraklar = rota.duraklar.map((d) => d.ad).join(" › ");
  const kontrol = sonKontrol(tur.sonKontrol);
  // Acentanın fiyatına dahil olmayan kalemleri biz tahmin edip ekliyorsak büyük rakam bizim tahminimizdir.
  const tahmini = tahminiFiyatMi(tur);
  return (
    <article
      onMouseEnter={() => onVurgula(tur.rota)}
      onMouseLeave={() => onVurgula(null)}
      className={`group relative grid h-full grid-cols-[5.5rem_minmax(0,1fr)] content-start gap-x-3 overflow-hidden rounded-xl border bg-surface p-2.5 shadow-sm transition hover:shadow-lg sm:flex sm:flex-col sm:p-0 ${
        vurgulu ? "border-ink" : "border-line"
      }`}
    >
      <div className="relative aspect-[4/3] self-start overflow-hidden rounded-lg bg-[#d8e3e7] sm:aspect-[16/9] sm:self-stretch sm:rounded-none">
        <TurkiyeHaritasi
          baslik={`${rota.ad} rotası: ${rota.duraklar.map((d) => d.ad).join(", ")}`}
          rotalar={[{ id: rota.slug, duraklar: rota.duraklar.map((d) => d.konum) }]}
          boyut="kucuk"
          yakinlastir
          cevre
          className="h-full w-full transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute left-2.5 top-2.5 hidden rounded-md bg-surface/95 px-2 py-1 text-xs font-semibold text-ink shadow-sm sm:block">
          {kontrol}
        </span>
        <span className="absolute bottom-2.5 right-2.5 hidden rounded-md bg-ink/85 px-2 py-1 text-xs font-semibold text-white sm:block">
          {rota.kisaAd}
        </span>
      </div>

      {/*
        Büyük rakam her şey dahil fiyat; sıralama, bütçe ve haritadaki etiketler de buna bakar. Bizim tahminimizse
        rakamın önünde "≈" ve hemen altında "Tahmini" yazar, acentanın kendi fiyatı ayrı satırda durur: tahmin
        acentanın teklifi gibi okunmasın (Denetim ve Araştırma, ön değerlendirme).
      */}
      <div className="min-w-0 sm:px-3.5 sm:pt-3">
        {/* Telefonda sağ üst köşede kalp düğmesi var: büyük rakam onun altına girmesin. */}
        <p className="pr-10 text-xl font-bold leading-tight tracking-tight text-ink sm:pr-0 sm:text-[1.4rem]">
          <HerSeyDahilFiyat tur={tur} />
          <span className="ml-1.5 text-sm font-normal text-ink-soft">kişi başı</span>
        </p>
        {tahmini ? (
          <>
            <p className="mt-0.5 text-xs leading-4 text-ink-soft">Tahmini, her şey dahil</p>
            <p className="text-xs leading-4 text-ink-soft">
              Acentanın fiyatı: <strong className="font-semibold text-ink">{tl(tur.fiyat)}</strong>’den başlıyor
            </p>
          </>
        ) : (
          <p className="mt-0.5 text-xs leading-4 text-ink-soft">Acentanın fiyatı, her şey dahil</p>
        )}
      </div>

      <div className="col-span-2 mt-1.5 min-w-0 sm:mt-1 sm:flex-1 sm:px-3.5">
        <p className="text-sm text-ink">
          <strong className="font-semibold">{tur.gece}</strong> gece
          <span className="mx-1.5 text-line">|</span>
          {tur.kalkis} kalkışlı
          <span className="mx-1.5 text-line">|</span>
          {ulasimAdlari[tur.ulasim]}
        </p>
        {/* Telefonda tur adı ile duraklar tek satırda; geniş ekranda iki satır. */}
        <h2 className="truncate text-xs text-ink-soft sm:mt-0.5 sm:text-sm">
          <span className="font-semibold text-ink sm:font-normal sm:text-ink-soft">{tur.ad}</span>
          <span className="sm:hidden"> · {duraklar}</span>
        </h2>
        <p className="hidden truncate text-xs text-ink-soft sm:block" title={duraklar}>
          {duraklar}
        </p>
        <div className="mt-0.5 flex items-baseline justify-between gap-3 text-xs text-ink-soft">
          <p className="min-w-0 truncate">Kalkış: {tur.tarihler.map(kisaTarih).join(" · ")}</p>
          <p className="shrink-0 sm:hidden">{kontrol}</p>
        </div>
      </div>

      {/* Fiyat ve tarih değişebilir: her ilanda son kontrol tarihiyle birlikte bu not durur (docs/DENETIM.md). */}
      <div className="col-span-2 mt-2 flex items-baseline justify-between gap-3 border-t border-line pt-1.5 text-[11px] text-ink-soft sm:mx-3.5 sm:mb-3 sm:mt-3 sm:pt-2">
        <p className="min-w-0 truncate font-semibold uppercase tracking-wide">
          {tur.acenta}
          {tur.reklam && <ReklamEtiketi />}
        </p>
        <p className="shrink-0">Fiyatı acentadan teyit et</p>
      </div>
      {/*
        Kartın tamamı tıklanır: turun sayfasını açar. Turlar'da geniş ekranda sayfa değişmez, aynı içerik haritanın
        üstünde pencerede açılır (tur-detay.md). Üstüne gelince ya da odaklanınca rota haritada öne çıkar.
      */}
      <Link
        href={`/turlar/${tur.id}/`}
        onFocus={() => onVurgula(tur.rota)}
        onBlur={() => onVurgula(null)}
        className="absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <span className="sr-only">
          {tur.ad}, {tur.acenta}
          {tur.reklam ? " (reklam)" : ""}, {tahmini ? "tahmini toplam yaklaşık" : "her şey dahil"} {tl(tur.herSeyDahil)}:
          ayrıntılar
        </span>
      </Link>
      {/* Kalp: telefonda kartın, geniş ekranda haritanın sağ üst köşesinde; kartı kaplayan bağlantının önünde. */}
      <KaydetDugmesi tur={tur} className="absolute right-2.5 top-2.5 z-10" />
      {/*
        "Ayrıntılar" tur sayfasını, "Yanlış bilgi bildir" İletişim'i açar. Kartı kaplayan bağlantının önünde durur (z-10),
        kendi başına tıklanır. Sayfa sırasında kartın bağlantısından sonra gelir: Tab önce kartın kendisine, sonra kalbe, sonra bunlara uğrar.
      */}
      <div className="relative z-10 col-span-2 -mb-1 flex items-center justify-between gap-3 text-[11px] sm:mx-3.5 sm:-mt-2 sm:mb-1.5">
        <AyrintilarBaglantisi tur={tur} className="text-xs" />
        <YanlisBilgiBaglantisi href={yanlisBilgiAdresi({ tur: tur.id })} neIcin={`${tur.ad}, ${tur.acenta}`} />
      </div>
    </article>
  );
}
