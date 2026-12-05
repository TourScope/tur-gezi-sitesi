import Link from "next/link";
import { AnaArama } from "@/components/anasayfa/ana-arama";
import { HazirAramalar } from "@/components/anasayfa/hazir-aramalar";
import { KapadokyaCizimi } from "@/components/anasayfa/kapadokya-cizimi";
import { OkIkonu } from "@/components/ikonlar";
import { rotalar } from "@/data/rotalar";
import { toplamAcenta, toplamTur } from "@/data/turlar";

/** Ana sayfanın girişi (Zillow'daki gibi): büyük başlık ve tek bir arama kutusu. Harita Turlar sayfasında. */
export function Kahraman() {
  return (
    <section className="relative isolate bg-[#0a3239]">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <KapadokyaCizimi className="h-full w-full" />
        {/* Yazılar her ekranda okunsun diye soldan koyulaşan bir perde. */}
        <div className="absolute inset-0 bg-[#08272d]/45 md:bg-transparent md:bg-gradient-to-r md:from-[#08272d]/80 md:via-[#08272d]/35 md:to-transparent" />
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-16 md:px-6 md:pb-32 md:pt-24">
        <p className="text-sm font-semibold text-white/85">
          {rotalar.length} rota · {toplamTur} tur · {toplamAcenta} acenta
        </p>
        <h1 className="mt-3 max-w-2xl font-display text-[2.7rem] font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl md:text-7xl">
          Turlar. Rotalar. Gezilecek yerler.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">
          Türkiye’deki turları tek haritada karşılaştır. Beğendiğin turu acentanın kendi sitesinde incele.
        </p>
        <AnaArama className="mt-8 max-w-2xl" />
        <HazirAramalar className="mt-3" />
        <Link
          href="/turlar"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white/90 underline-offset-4 transition hover:text-white hover:underline"
        >
          Ya da bütün turları haritada gör
          <OkIkonu className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
