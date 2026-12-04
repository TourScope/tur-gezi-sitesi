import Link from "next/link";
import { AramaKutusu } from "@/components/anasayfa/arama-kutusu";
import { TurkiyeHaritasi } from "@/components/harita/turkiye-haritasi";
import { rotalar, toplamAcenta, toplamTur } from "@/data/rotalar";
import { tl } from "@/lib/bicim";
import { yuzdeKonum } from "@/lib/cizim";
import { site } from "@/lib/site";
import { MAP_HEIGHT, MAP_WIDTH } from "@/lib/turkiye-harita";

// Bir fiyat etiketinin üstüne gelince o rota öne çıkar, diğerleri soluklaşır (JavaScript gerekmez).
const vurguKurallari =
  ".tg-harita:has([data-etiket]:hover) [data-rota]{opacity:.22}" +
  rotalar
    .map((rota) => `.tg-harita:has([data-etiket="${rota.slug}"]:hover) [data-rota="${rota.slug}"]{opacity:1}`)
    .join("");

export function Kahraman() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-6xl px-4 pb-14 pt-10 md:px-6 md:pb-16 md:pt-12">
        <p className="text-sm font-semibold text-brand">
          {rotalar.length} rota · {toplamTur} tur · {toplamAcenta} acenta
        </p>
        <h1 className="mt-3 max-w-3xl font-display lg:max-w-none text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
          Türkiye’deki turlar, tek haritada.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">{site.aciklama}</p>

        <AramaKutusu className="mt-8" />

        <div className="tg-harita mt-8 rounded-3xl border border-line bg-surface p-3 shadow-sm sm:p-5">
          <style>{vurguKurallari}</style>
          <div className="relative" style={{ aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}>
            <TurkiyeHaritasi
              baslik="Türkiye haritası üzerinde altı tur rotası"
              rotalar={rotalar.map((rota) => ({ id: rota.slug, duraklar: rota.duraklar.map((d) => d.konum) }))}
              className="absolute inset-0 h-full w-full"
            />
            {rotalar.map((rota) => (
              <Link
                key={rota.slug}
                href={`/turlar?rota=${rota.slug}`}
                data-etiket={rota.slug}
                style={yuzdeKonum(rota.etiket)}
                className="absolute hidden -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1.5 text-sm shadow-md transition hover:z-10 hover:border-brand hover:shadow-lg md:inline-flex"
              >
                <span className="font-semibold text-ink">{tl(rota.enDusukFiyat)}</span>
                <span className="text-ink-soft">{rota.kisaAd}</span>
              </Link>
            ))}
          </div>

          <ul className="mt-4 flex flex-wrap gap-2 md:hidden">
            {rotalar.map((rota) => (
              <li key={rota.slug}>
                <Link
                  href={`/turlar?rota=${rota.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-sm"
                >
                  <span className="text-ink-soft">{rota.kisaAd}</span>
                  <span className="font-semibold text-ink">{tl(rota.enDusukFiyat)}</span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-3 px-1 text-xs leading-relaxed text-ink-soft">
            Her çizgi bir tur rotası. Etikette o rotadaki en uygun başlangıç fiyatı yazıyor; üstüne gelince rota öne
            çıkar.
          </p>
        </div>
      </div>
    </section>
  );
}
