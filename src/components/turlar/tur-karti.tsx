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

/** Zillow'daki ilan kartı gibi: üstte rotanın haritası, altında fiyat, süre, kalkış ve acenta. */
export function TurKarti({ tur, rota, vurgulu, onVurgula, onHaritadaGoster }: Props) {
  return (
    <article
      onMouseEnter={() => onVurgula(tur.rota)}
      onMouseLeave={() => onVurgula(null)}
      className={`group relative flex flex-col overflow-hidden rounded-xl border bg-surface shadow-sm transition hover:shadow-lg ${
        vurgulu ? "border-ink" : "border-line"
      }`}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-paper">
        <TurkiyeHaritasi
          baslik={`${rota.ad} rotası: ${rota.duraklar.map((d) => d.ad).join(", ")}`}
          rotalar={[{ id: rota.slug, duraklar: rota.duraklar.map((d) => d.konum) }]}
          boyut="kucuk"
          yakinlastir
          className="h-full w-full transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute left-2.5 top-2.5 rounded-md bg-surface/95 px-2 py-1 text-xs font-semibold text-ink shadow-sm">
          {sonKontrol(tur.sonKontrol)}
        </span>
        <span className="absolute right-2.5 top-2.5 rounded-md bg-ink/85 px-2 py-1 text-xs font-semibold text-white">
          {rota.kisaAd}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-3.5 pb-3 pt-3">
        <p className="text-[1.4rem] font-bold leading-tight tracking-tight text-ink">
          {tl(tur.fiyat)}
          <span className="ml-1.5 text-sm font-normal text-ink-soft">kişi başı</span>
        </p>
        <p className="mt-1 text-sm text-ink">
          <strong className="font-semibold">{tur.gece}</strong> gece
          <span className="mx-1.5 text-line">|</span>
          {tur.kalkis} kalkışlı
          <span className="mx-1.5 text-line">|</span>
          {ulasimAdlari[tur.ulasim]}
        </p>
        <h2 className="mt-1 truncate text-sm text-ink-soft">{tur.ad}</h2>
        <p className="mt-2 text-xs text-ink-soft">
          Her şey dahil yaklaşık <strong className="font-semibold text-ink">{tl(tur.herSeyDahil)}</strong>
        </p>
        <p className="mt-0.5 text-xs text-ink-soft">
          Kalkış: {tur.tarihler.map((t) => gunAy.format(new Date(`${t}T12:00:00Z`))).join(" · ")}
        </p>
        <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-line pt-2 text-[11px] text-ink-soft">
          <p className="truncate font-semibold uppercase tracking-wide">{tur.acenta}</p>
          {/* Fiyat ve tarih değişebilir: her ilanda son kontrol tarihiyle birlikte bu not durur (docs/DENETIM.md). */}
          <p className="shrink-0">Fiyatı acentadan teyit et</p>
        </div>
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
          {tur.ad}, {tur.acenta}, {tl(tur.fiyat)}: rotayı haritada göster
        </span>
      </button>
    </article>
  );
}
