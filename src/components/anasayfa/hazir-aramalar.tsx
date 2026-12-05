import Link from "next/link";
import {
  BOS_FILTRELER,
  EN_YAKIN_BAYRAM,
  TURKIYE,
  adresiYaz,
  bugunuBul,
  enYakinBayram,
  type Filtreler,
} from "@/lib/tur-aramasi";

type HazirArama = { etiket: string; filtre: Partial<Filtreler> };

// docs/sayfalar/turlar.md, bölüm 3 (F7). Her çip Turlar sayfasını o süzgeçle açar; adres Turlar sayfasının kendi
// adres yazıcısıyla kurulur, iki sayfa aynı biçimi kullanır.
const hazirAramalar: HazirArama[] = [
  // Hangi bayram olduğu Turlar sayfasında ziyaretçinin gününe göre bulunur (ana sayfa derlemede donar).
  { etiket: "Bayramda", filtre: { zaman: EN_YAKIN_BAYRAM } },
  { etiket: "Kısa turlar", filtre: { sure: "kisa" } },
  { etiket: "10.000 TL altı", filtre: { butce: 10000 } },
  { etiket: "Trenle", filtre: { ulasim: "tren" } },
];

function adres(filtre: Partial<Filtreler>): string {
  const sorgu = adresiYaz({
    secim: TURKIYE,
    filtreler: { ...BOS_FILTRELER, ...filtre },
    siralama: "onerilen",
    listeGorunumu: "gruplu",
  });
  return `/turlar/${sorgu}`;
}

/** Ana sayfadaki arama kutusunun altındaki hazır aramalar. Telefonda tek satırda yana kayar. */
export function HazirAramalar({ className = "" }: { className?: string }) {
  // Dönem dosyasında önümüzde bayram kalmadıysa (dosya güncellenmemişse) "Bayramda" gösterilmez.
  const bayramVar = enYakinBayram(bugunuBul()) !== undefined;
  const gorunenler = hazirAramalar.filter((arama) => bayramVar || arama.filtre.zaman !== EN_YAKIN_BAYRAM);

  return (
    <ul
      aria-label="Hazır aramalar"
      className={`-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:px-0 ${className}`}
    >
      {gorunenler.map((arama) => (
        <li key={arama.etiket} className="shrink-0">
          <Link
            href={adres(arama.filtre)}
            className="inline-flex items-center whitespace-nowrap rounded-full border border-white/35 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white hover:bg-white/20"
          >
            {arama.etiket}
          </Link>
        </li>
      ))}
    </ul>
  );
}
