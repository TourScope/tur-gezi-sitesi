import { FisIkonu, KalkanIkonu, SaatIkonu, YonlendirIkonu } from "@/components/ikonlar";

const ilkeler = [
  {
    Ikon: YonlendirIkonu,
    baslik: "Satış yapmıyoruz",
    metin: "Karşılaştırırız. Satın alma her zaman acentanın kendi sitesinde olur.",
  },
  {
    Ikon: KalkanIkonu,
    baslik: "Belgesi görünen acentalar",
    metin: "Her ilanda acentanın Bakanlık belge numarası yazar.",
  },
  {
    Ikon: FisIkonu,
    baslik: "Her şey dahil fiyat",
    metin: "Dahil olmayan yemek ve girişler eklenmiş tahmini fiyatı gösteririz.",
  },
  {
    Ikon: SaatIkonu,
    baslik: "Son kontrol tarihi",
    metin: "Her ilanda bilginin en son ne zaman kontrol edildiği yazar.",
  },
];

/** Sitenin dört ilkesi: kullanıcıya neden güvenebileceğini söyler. */
export function GuvenSeridi() {
  return (
    <section aria-label="İlkelerimiz" className="border-b border-line bg-surface">
      <ul className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
        {ilkeler.map(({ Ikon, baslik, metin }) => (
          <li key={baslik} className="flex gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Ikon className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-semibold text-ink">{baslik}</span>
              <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{metin}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
