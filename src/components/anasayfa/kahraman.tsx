import Link from "next/link";
import type { CSSProperties } from "react";
import { AnaArama } from "@/components/anasayfa/ana-arama";
import { HazirAramalar } from "@/components/anasayfa/hazir-aramalar";
import { aramaSeridiYuzde, TurkiyeArkaPlani } from "@/components/anasayfa/turkiye-arka-plani";
import { OkIkonu } from "@/components/ikonlar";
import { rotalar } from "@/data/rotalar";
import { toplamAcenta, toplamTur } from "@/data/turlar";

/**
 * Ana sayfanın girişi (Zillow'daki gibi): büyük başlık ve tek bir arama kutusu. Arkada Türkiye haritası, üstünde
 * tarihi yerlerin simgeleri ve turların gittiği rotalar. Geniş ekranda başlık ve hazır aramalar ortada, arama kutusu
 * haritanın Safranbolu ile Anıtkabir arasındaki simgesiz şeridinde; telefonda ve tablette harita aramanın altında.
 */
export function Kahraman() {
  // Arama kutusu geniş ekranda haritanın boş şeridinin ortasına oturur (yüzdeler haritanın kendi ölçüsüne göre).
  // Harita da şeridin ortası sayfanın ortasına gelecek kadar kaydırılır.
  const serit = {
    "--serit-x": `${aramaSeridiYuzde.ortaX}%`,
    "--serit-y": `${aramaSeridiYuzde.ortaY}%`,
    "--serit-genislik": `${aramaSeridiYuzde.genislik}%`,
  } as CSSProperties;

  // Hazır aramalar ve bütün turlar bağlantısı. Aşağıda iki yerde; her genişlikte yalnızca biri görünür.
  const kisayollar = (
    <>
      <HazirAramalar className="mt-3 lg:justify-center xl:mt-0" />
      <Link
        href="/turlar"
        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white/90 underline-offset-4 transition hover:text-white hover:underline xl:mt-0"
      >
        Ya da bütün turları haritada gör
        <OkIkonu className="h-4 w-4" />
      </Link>
    </>
  );

  return (
    <section className="relative isolate overflow-x-clip bg-gradient-to-b from-giris-ust to-giris-alt xl:pb-8">
      <div className="mx-auto max-w-6xl px-4 pt-16 md:px-6 md:pt-24 lg:pt-14 lg:text-center xl:pt-12">
        <p className="text-sm font-semibold text-white/85">
          {rotalar.length} rota · {toplamTur} tur · {toplamAcenta} acenta
        </p>
        <h1 className="mt-3 max-w-2xl font-display text-[2.7rem] font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl md:text-7xl lg:max-w-none lg:text-5xl xl:text-6xl">
          Turlar. Rotalar. Gezilecek yerler.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85 lg:mx-auto lg:mt-4 lg:max-w-none">
          Türkiye’deki turları tek haritada karşılaştır. Beğendiğin turu acentanın kendi sitesinde incele.
        </p>
      </div>

      <div
        style={serit}
        className="relative pb-12 md:pb-16 xl:left-1/2 xl:mt-20 xl:w-[min(84rem,96vw)] xl:-translate-x-[var(--serit-x)] xl:pb-0"
      >
        {/* Geniş ekranda hazır aramalar ve bağlantı haritanın üstünde durur: arama kutusunun altı Anıtkabir'e kalır.
            Klavyeyle de göründükleri sırayla gelsinler diye bu kopya aramadan önce; telefon ve tablettekini aşağıda. */}
        <div className="hidden xl:absolute xl:bottom-full xl:left-[var(--serit-x)] xl:mb-5 xl:flex xl:w-max xl:-translate-x-1/2 xl:items-center xl:gap-5">
          {kisayollar}
        </div>
        <div className="mx-auto mt-8 max-w-6xl px-4 md:px-6 lg:text-center xl:absolute xl:left-[var(--serit-x)] xl:top-[var(--serit-y)] xl:z-10 xl:mt-0 xl:w-[var(--serit-genislik)] xl:max-w-none xl:-translate-x-1/2 xl:-translate-y-1/2 xl:px-0">
          <AnaArama className="max-w-2xl lg:mx-auto" />
        </div>
        <div className="mx-auto max-w-6xl px-4 md:px-6 lg:text-center xl:hidden">{kisayollar}</div>
        <TurkiyeArkaPlani telefon className="mt-8 px-1 md:hidden" />
        <TurkiyeArkaPlani className="mx-auto mt-12 hidden max-w-6xl px-6 md:block lg:mt-10 xl:mt-0 xl:max-w-none xl:px-0" />
      </div>
    </section>
  );
}
