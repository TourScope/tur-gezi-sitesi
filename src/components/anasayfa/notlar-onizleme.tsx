import { BolumBasligi } from "@/components/bolum-basligi";
import { ornekNotlar } from "@/data/notlar";
import { Rozet } from "@/components/ui/rozet";
import { KART } from "@/components/ui/kart";

export function NotlarOnizleme() {
  return (
    <section aria-labelledby="gezgin-notlari" className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
      <BolumBasligi
        id="gezgin-notlari"
        ust="Gezgin notları"
        baslik="Oraya gidenlerden kısa notlar"
        aciklama="Tarihçeyi her yerde bulursun. Burada, o yeri gezen birinin işine yarayan küçük bilgiler var. Her not yayından önce kontrol edilir."
        baglanti={{ href: "/notlar", label: "Bütün notlar" }}
      />
      <ul tabIndex={0} aria-label="Gezgin notları" className="-mx-4 mt-10 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0 focus-visible:outline-2 focus-visible:outline-brand">
        {ornekNotlar.map((not) => (
          <li key={not.id} className="w-[85%] shrink-0 snap-start md:w-auto">
            <figure className={`${KART} flex h-full flex-col p-6`}>
              <Rozet ton="notr" className="w-fit">
                {not.yer}
              </Rozet>
              <blockquote className="mt-4 flex-1 font-display text-lg leading-relaxed text-ink">
                “{not.metin}”
              </blockquote>
              <figcaption className="mt-5 text-sm text-ink-soft">
                {not.yazar} · {not.tarih}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
