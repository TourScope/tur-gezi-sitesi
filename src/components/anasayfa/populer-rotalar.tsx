import Link from "next/link";
import { BolumBasligi } from "@/components/bolum-basligi";
import { TurkiyeHaritasi } from "@/components/harita/turkiye-haritasi";
import { rotalar } from "@/data/rotalar";
import { rotaEnUygunFiyatlari } from "@/data/turlar";
import { geceAraligi, tl } from "@/lib/bicim";
import { Rozet } from "@/components/ui/rozet";
import { KART } from "@/components/ui/kart";

export function PopulerRotalar() {
  return (
    <section aria-labelledby="populer-rotalar" className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
      <BolumBasligi
        id="populer-rotalar"
        ust="Rotalar"
        baslik="Popüler rotalar"
        aciklama="Aynı rotayı düzenleyen acentaları bir arada gör. Kartta rotanın haritası, tur sayısı ve en uygun her şey dahil fiyatı var."
        baglanti={{ href: "/turlar", label: "Tüm turlar" }}
      />
      {/* Telefonda kartlar yana kaydırılır; daha geniş ekranlarda ızgara olur. */}
      <ul className="-mx-4 mt-10 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
        {rotalar.map((rota) => (
          <li key={rota.slug} className="w-[82%] shrink-0 snap-start sm:w-auto">
            <Link
              href={`/turlar?rota=${rota.slug}`}
              className={`${KART} group flex h-full flex-col p-4 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg`}
            >
              <div className="overflow-hidden rounded-xl bg-harita-deniz">
                <TurkiyeHaritasi
                  baslik={`${rota.ad} rotası: ${rota.duraklar.map((d) => d.ad).join(", ")}`}
                  rotalar={[{ id: rota.slug, duraklar: rota.duraklar.map((d) => d.konum) }]}
                  boyut="kucuk"
                  yakinlastir
                  cevre
                  className="block w-full"
                />
              </div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-ink group-hover:text-brand">{rota.ad}</h3>
                <Rozet ton="acik" className="shrink-0">
                  {rota.sezon}
                </Rozet>
              </div>
              <p className="mt-1 text-sm text-ink-soft">
                {rota.turSayisi} tur · {geceAraligi(rota.gece)}
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{rota.ozet}</p>
              <p className="mt-4 text-sm text-ink-soft">
                Her şey dahil yaklaşık{" "}
                <span className="text-xl font-semibold text-ink">{tl(rotaEnUygunFiyatlari.get(rota.slug) ?? rota.enDusukFiyat)}</span>
                ’den
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
