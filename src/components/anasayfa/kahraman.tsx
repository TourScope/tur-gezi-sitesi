import { AramaKutusu } from "@/components/anasayfa/arama-kutusu";
import { KesifHaritasi } from "@/components/harita/kesif-haritasi";
import { TurkiyeHaritasi } from "@/components/harita/turkiye-haritasi";
import { rotalar, toplamAcenta, toplamTur } from "@/data/rotalar";
import { site } from "@/lib/site";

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

        <KesifHaritasi
          className="mt-8"
          yedek={
            <TurkiyeHaritasi
              baslik="Türkiye haritası üzerinde altı tur rotası"
              rotalar={rotalar.map((rota) => ({ id: rota.slug, duraklar: rota.duraklar.map((d) => d.konum) }))}
              className="h-auto w-full"
            />
          }
        />
      </div>
    </section>
  );
}
