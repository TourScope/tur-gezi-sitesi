import Link from "next/link";
import { BolumBasligi } from "@/components/bolum-basligi";
import { TurkiyeHaritasi } from "@/components/harita/turkiye-haritasi";
import { turSayisi, yerler as tumYerler, type Yer } from "@/data/yerler";
import { yuzdeKonum } from "@/lib/cizim";
import { MAP_HEIGHT, MAP_WIDTH } from "@/lib/turkiye-harita";

/** Ana sayfada yalnızca öne çıkan yerler gösterilir; hepsi Gezilecek yerler sayfasında. */
const yerler = tumYerler.filter((yer) => yer.onecikan);

const etiketKaydirma: Record<NonNullable<Yer["etiketYonu"]>, string> = {
  sag: "translate-x-3 -translate-y-1/2",
  sol: "-translate-x-[calc(100%+0.75rem)] -translate-y-1/2",
  ust: "-translate-x-1/2 -translate-y-[calc(100%+0.6rem)]",
  alt: "-translate-x-1/2 translate-y-2.5",
};

// Listedeki ya da haritadaki bir yerin üstüne gelince haritada o yerin noktası öne çıkar (JavaScript gerekmez).
const vurguKurallari =
  ".tg-yerler:has([data-yer]:hover) [data-nokta]{opacity:.25}" +
  yerler.map((yer) => `.tg-yerler:has([data-yer="${yer.slug}"]:hover) [data-nokta="${yer.slug}"]{opacity:1}`).join("");

export function YerlerOnizleme() {
  return (
    <section aria-labelledby="gezilecek-yerler" className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
      <BolumBasligi
        id="gezilecek-yerler"
        ust="Turla değil, kendi başına mı?"
        baslik="Gezilecek yerleri keşfet"
        aciklama="Her yerin kısa tarihçesi, en iyi mevsimi ve oraya uğrayan turlar tek kartta. Turla da gidebilirsin, kendi başına da."
        baglanti={{ href: "/yerler", label: "Bütün yerler" }}
      />

      <div className="tg-yerler mt-10 grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:items-center">
        <style>{vurguKurallari}</style>
        <div className="rounded-3xl border border-line bg-surface p-3 sm:p-5">
          <div className="relative" style={{ aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}>
            <TurkiyeHaritasi
              baslik="Türkiye haritası üzerinde altı gezilecek yer"
              noktalar={yerler.map((yer) => ({ id: yer.slug, konum: yer.konum }))}
              className="absolute inset-0 h-full w-full"
            />
            {yerler.map((yer) => (
              <Link
                key={yer.slug}
                href={`/yerler/${yer.slug}`}
                data-yer={yer.slug}
                style={yuzdeKonum(yer.konum)}
                className={`absolute hidden whitespace-nowrap rounded-md bg-surface/95 px-1.5 py-0.5 text-xs font-semibold text-ink shadow-sm ring-1 ring-line transition hover:text-accent sm:block ${etiketKaydirma[yer.etiketYonu ?? "sag"]}`}
              >
                {yer.ad}
              </Link>
            ))}
          </div>
          <p className="mt-3 px-1 text-xs text-ink-soft">
            Turuncu noktalar gezilecek yerler. Bir yerin adına tıklayınca sayfası açılır.
          </p>
        </div>

        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {yerler.map((yer) => (
            <li key={yer.slug}>
              <Link
                href={`/yerler/${yer.slug}`}
                data-yer={yer.slug}
                className="group flex items-center gap-3 px-4 py-3 transition hover:bg-paper"
              >
                <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent ring-4 ring-accent/15" />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-semibold text-ink group-hover:text-accent">{yer.ad}</span>
                    <span className="text-xs text-ink-soft">{yer.il}</span>
                    {yer.unesco && (
                      <span className="rounded-full bg-accent-soft px-1.5 py-px text-[0.65rem] font-semibold tracking-wide text-accent">
                        UNESCO
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-ink-soft">{yer.ozet}</span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-brand">{turSayisi(yer.slug)} tur</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
