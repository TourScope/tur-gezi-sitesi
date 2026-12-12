import Link from "next/link";
import { TurkiyeHaritasi } from "@/components/harita/turkiye-haritasi";
import { rotalar } from "@/data/rotalar";
import { turSayisi, yerinTurlari, type Yer } from "@/data/yerler";
import { tl } from "@/lib/bicim";

const rotaBul = new Map(rotalar.map((rota) => [rota.slug, rota]));

type Props = {
  yer: Yer;
  /** Bu yere tur yoksa: turu olan en yakın yer. */
  turluEnYakin?: Yer;
  yakindakiler: Yer[];
};

/** Yer sayfasının sağındaki kutu: en uygun 2-3 tur, "N turu haritada gör" ve küçük harita. */
export function YerTurKutusu({ yer, turluEnYakin, yakindakiler }: Props) {
  const turlar = yerinTurlari(yer.slug);
  // Turlar sayfasıyla aynı: büyük rakam her şey dahil (tahmini) fiyat, sıralama da ona göre.
  const enUygunlar = [...turlar].sort((a, b) => a.herSeyDahil - b.herSeyDahil || a.sira - b.sira).slice(0, 3);
  const turlarAdresi = `/turlar/?yer=${yer.slug}`;

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <h2 id="yer-turlari-basligi" className="text-lg font-bold text-ink">
        Buraya uğrayan turlar
      </h2>

      {turlar.length > 0 ? (
        <>
          <p className="mt-1 text-sm text-ink-soft">En uygun fiyatlı {enUygunlar.length} tur</p>
          <ul className="mt-3 divide-y divide-line">
            {enUygunlar.map((tur) => (
              <li key={tur.id} className="group relative py-3">
                <p className="text-lg font-bold leading-tight text-ink">
                  {tur.herSeyDahil > tur.fiyat && (
                    <>
                      <span aria-hidden="true">≈ </span>
                      <span className="sr-only">yaklaşık </span>
                    </>
                  )}
                  {tl(tur.herSeyDahil)} <span className="text-sm font-normal text-ink-soft">kişi başı</span>
                </p>
                {tur.herSeyDahil > tur.fiyat ? (
                  <p className="text-xs leading-4 text-ink-soft">
                    Tahmini, her şey dahil · Acentanın fiyatı: <strong className="font-semibold text-ink">{tl(tur.fiyat)}</strong>’den başlıyor
                  </p>
                ) : (
                  <p className="text-xs leading-4 text-ink-soft">Acentanın fiyatı, her şey dahil</p>
                )}
                <p className="mt-0.5 text-sm text-ink">
                  {/* Satırın tamamı turun kendi sayfasını açar. */}
                  <Link
                    href={`/turlar/${tur.id}/`}
                    className="after:absolute after:inset-0 after:rounded-lg group-hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brand"
                  >
                    {tur.gece} gece · {rotaBul.get(tur.rota)?.ad}
                  </Link>
                </p>
                <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">{tur.acenta}</p>
              </li>
            ))}
          </ul>
          <Link
            href={turlarAdresi}
            className="mt-2 flex w-full items-center justify-center rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-strong"
          >
            {turSayisi(yer.slug)} turu haritada gör
          </Link>
          <p className="mt-2 text-xs text-ink-soft">Fiyatlar örnektir ve değişebilir; satın almadan önce acentadan teyit et.</p>
        </>
      ) : (
        <div className="mt-2 text-sm text-ink">
          <p>Şu an bu yere uğrayan tur yok.</p>
          {turluEnYakin && (
            <p className="mt-2">
              Turu olan en yakın yer:{" "}
              <Link href={`/yerler/${turluEnYakin.slug}/`} className="font-semibold text-brand underline hover:text-brand-strong">
                {turluEnYakin.ad}
              </Link>{" "}
              ({turSayisi(turluEnYakin.slug)} tur)
            </p>
          )}
        </div>
      )}

      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-harita-deniz">
        <TurkiyeHaritasi
          baslik={`${yer.ad} ve yakınındaki yerler: ${yakindakiler.slice(0, 3).map((y) => y.ad).join(", ")}`}
          noktalar={[yer, ...yakindakiler.slice(0, 3)].map((y) => ({ id: y.slug, konum: y.konum }))}
          boyut="kucuk"
          yakinlastir
          cevre
          className="h-auto w-full"
        />
      </div>
      <p className="mt-1.5 text-xs text-ink-soft">{yer.ad} ve yakınındaki yerler</p>
    </div>
  );
}
