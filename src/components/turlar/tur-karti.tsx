import { TurkiyeHaritasi } from "@/components/harita/turkiye-haritasi";
import type { Rota } from "@/data/rotalar";
import { ulasimAdlari, type Tur } from "@/data/turlar";
import { tl } from "@/lib/bicim";

const gunAy = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" });

function sonKontrol(gun: number): string {
  if (gun === 0) return "Bugün kontrol edildi";
  if (gun === 1) return "Dün kontrol edildi";
  return `${gun} gün önce kontrol edildi`;
}

type Props = {
  tur: Tur;
  rota: Rota;
  vurgulu: boolean;
  onVurgula: (slug: string | null) => void;
  onHaritadaGoster: (slug: string) => void;
};

/**
 * Zillow'daki ilan kartı gibi: rotanın haritası, büyük rakamla her şey dahil fiyat (tahminse "≈" ile), süre, kalkış, duraklar
 * ve acenta. Geniş ekranda harita üstte (dikey kart); telefonda harita solda küçük, kart kısa (yatay kart),
 * böylece ilk ekranda birden fazla tur görünür.
 */
export function TurKarti({ tur, rota, vurgulu, onVurgula, onHaritadaGoster }: Props) {
  const duraklar = rota.duraklar.map((d) => d.ad).join(" › ");
  const kontrol = sonKontrol(tur.sonKontrol);
  // Acentanın fiyatına dahil olmayan kalemleri biz tahmin edip ekliyorsak büyük rakam bizim tahminimizdir.
  const tahmini = tur.herSeyDahil > tur.fiyat;
  return (
    <article
      onMouseEnter={() => onVurgula(tur.rota)}
      onMouseLeave={() => onVurgula(null)}
      className={`group relative grid h-full grid-cols-[5.5rem_minmax(0,1fr)] content-start gap-x-3 overflow-hidden rounded-xl border bg-surface p-2.5 shadow-sm transition hover:shadow-lg sm:flex sm:flex-col sm:p-0 ${
        vurgulu ? "border-ink" : "border-line"
      }`}
    >
      <div className="relative aspect-[4/3] self-start overflow-hidden rounded-lg bg-paper sm:aspect-[16/9] sm:self-stretch sm:rounded-none">
        <TurkiyeHaritasi
          baslik={`${rota.ad} rotası: ${rota.duraklar.map((d) => d.ad).join(", ")}`}
          rotalar={[{ id: rota.slug, duraklar: rota.duraklar.map((d) => d.konum) }]}
          boyut="kucuk"
          yakinlastir
          className="h-full w-full transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute left-2.5 top-2.5 hidden rounded-md bg-surface/95 px-2 py-1 text-xs font-semibold text-ink shadow-sm sm:block">
          {kontrol}
        </span>
        <span className="absolute right-2.5 top-2.5 hidden rounded-md bg-ink/85 px-2 py-1 text-xs font-semibold text-white sm:block">
          {rota.kisaAd}
        </span>
      </div>

      {/*
        Büyük rakam her şey dahil fiyat; sıralama, bütçe ve haritadaki etiketler de buna bakar. Bizim tahminimizse
        rakamın önünde "≈" ve hemen altında "Tahmini" yazar, acentanın kendi fiyatı ayrı satırda durur: tahmin
        acentanın teklifi gibi okunmasın (Denetim ve Araştırma, ön değerlendirme).
      */}
      <div className="min-w-0 sm:px-3.5 sm:pt-3">
        <p className="text-xl font-bold leading-tight tracking-tight text-ink sm:text-[1.4rem]">
          {tahmini && (
            <>
              <span aria-hidden="true">≈ </span>
              <span className="sr-only">yaklaşık </span>
            </>
          )}
          {tl(tur.herSeyDahil)}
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
          <p className="min-w-0 truncate">
            Kalkış: {tur.tarihler.map((t) => gunAy.format(new Date(`${t}T12:00:00Z`))).join(" · ")}
          </p>
          <p className="shrink-0 sm:hidden">{kontrol}</p>
        </div>
      </div>

      {/* Fiyat ve tarih değişebilir: her ilanda son kontrol tarihiyle birlikte bu not durur (docs/DENETIM.md). */}
      <div className="col-span-2 mt-2 flex items-baseline justify-between gap-3 border-t border-line pt-1.5 text-[11px] text-ink-soft sm:mx-3.5 sm:mb-3 sm:mt-3 sm:pt-2">
        <p className="min-w-0 truncate font-semibold uppercase tracking-wide">{tur.acenta}</p>
        <p className="shrink-0">Fiyatı acentadan teyit et</p>
      </div>
      {/* Kartın tamamı tıklanır: harita bu turun rotasına yakınlaşır. */}
      <button
        type="button"
        onClick={() => onHaritadaGoster(tur.rota)}
        onFocus={() => onVurgula(tur.rota)}
        onBlur={() => onVurgula(null)}
        className="absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <span className="sr-only">
          {tur.ad}, {tur.acenta}, {tahmini ? "tahmini toplam yaklaşık" : "her şey dahil"} {tl(tur.herSeyDahil)}: rotayı
          haritada göster
        </span>
      </button>
    </article>
  );
}
