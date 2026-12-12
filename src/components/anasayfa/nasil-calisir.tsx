import { KART } from "@/components/ui/kart";

/** Üç adım: ana sayfada ve Nasıl çalışır sayfasında aynı metin. */
export const adimlar = [
  {
    baslik: "Ara",
    metin: "Nereye gitmek istediğini, bütçeni ve neyi sevdiğini söyle. Uyan turlar haritada belirsin.",
  },
  {
    baslik: "Karşılaştır",
    metin: "Rotaları haritada gör. Fiyata neyin dahil olduğunu ve her şey dahil tahmini fiyatı yan yana koy.",
  },
  {
    baslik: "Acentada incele",
    metin: "Beğendiğin turu acentanın kendi sitesinde incele. Satın alma ve ödeme orada yapılır.",
  },
];

export function NasilCalisir() {
  return (
    <section id="nasil-calisir" aria-labelledby="nasil-calisir-baslik" className="border-y border-line bg-brand-soft/60">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
        <p className="text-sm font-semibold text-brand">Nasıl çalışır?</p>
        <h2
          id="nasil-calisir-baslik"
          className="mt-2 max-w-2xl font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl"
        >
          Üç adımda doğru tur
        </h2>
        <ol className="mt-8 grid gap-3 md:mt-10 md:grid-cols-3 md:gap-5">
          {adimlar.map((adim, sira) => (
            <li
              key={adim.baslik}
              className={`${KART} flex gap-4 p-5 md:flex-col md:gap-0 md:p-6`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand font-display text-lg font-semibold text-white">
                {sira + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-ink md:mt-4">{adim.baslik}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft md:mt-2">{adim.metin}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
