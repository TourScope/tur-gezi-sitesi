import { noktalaraCevir, yumusakCizgi, type Konum } from "@/lib/cizim";
import { MAP_HEIGHT, MAP_WIDTH, project } from "@/lib/turkiye-harita";
import { CEVRE_KUTUSU } from "@/lib/turkiye-siniri";

export type HaritaRotasi = { id: string; duraklar: readonly Konum[] };
export type HaritaNoktasi = { id: string; konum: Konum };

type Props = {
  /** Ekran okuyucular için haritanın kısa anlatımı. */
  baslik: string;
  rotalar?: HaritaRotasi[];
  noktalar?: HaritaNoktasi[];
  /** Kartlardaki küçük haritalarda daireler biraz büyütülür ki görünsün. */
  boyut?: "buyuk" | "kucuk";
  /** Bütün Türkiye yerine rotanın geçtiği bölgeyi yakından gösterir. */
  yakinlastir?: boolean;
  /**
   * Türkiye'yi büyük haritadaki gibi denizin ortasında, il sınırları ve çevresindeki ülkelerle çizer (kartlar). Kap
   * haritadan daha uzunsa (4:3 kart gibi) üstte ve altta kalan boşlukta da deniz ve komşular görünür.
   */
  cevre?: boolean;
  className?: string;
};

type Kutu = { x: number; y: number; w: number; h: number };

const TUM_HARITA: Kutu = { x: 0, y: 0, w: MAP_WIDTH, h: MAP_HEIGHT };

/**
 * İl sınırları ve komşu ülkeler ayrı bir dosyada (scripts/kucuk-harita-cevresi.mjs üretir): her kartın içine yazılsa
 * sayfa kart başına büyürdü, böyle tarayıcı bir kez indirir. Gelmezse kartta deniz ve Türkiye kalır, rota yine okunur.
 * Site GitHub Pages'te bir alt klasörde yayınlandığı için adresin başına o klasör eklenir.
 */
const CEVRE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/harita/kucuk-harita-cevresi.svg`;

/**
 * Noktaları içine alan, kenarlarında biraz pay bırakan ve haritanın en-boy oranını koruyan kutu.
 * Çok küçük bölgelerde bile en az `enAzGenislik` kadar alan gösterilir ki kıyılar ve çevre tanınsın.
 */
function odakKutusu(noktalar: [number, number][], enAzGenislik = 380, pay = 55): Kutu {
  if (noktalar.length === 0) return TUM_HARITA;
  const xler = noktalar.map(([x]) => x);
  const yler = noktalar.map(([, y]) => y);
  const solX = Math.min(...xler) - pay;
  const sagX = Math.max(...xler) + pay;
  const ustY = Math.min(...yler) - pay;
  const altY = Math.max(...yler) + pay;
  const oran = MAP_WIDTH / MAP_HEIGHT;

  const w = Math.min(MAP_WIDTH, Math.max(sagX - solX, (altY - ustY) * oran, enAzGenislik));
  const h = w / oran;
  const x = Math.min(Math.max((solX + sagX) / 2 - w / 2, 0), MAP_WIDTH - w);
  const y = Math.min(Math.max((ustY + altY) / 2 - h / 2, 0), MAP_HEIGHT - h);
  return { x, y, w, h };
}

/** Türkiye haritası: üstüne tur rotaları ve gezilecek yer noktaları çizilir. */
export function TurkiyeHaritasi({
  baslik,
  rotalar = [],
  noktalar = [],
  boyut = "buyuk",
  yakinlastir = false,
  cevre = false,
  className = "",
}: Props) {
  const kucuk = boyut === "kucuk";

  const kutu = yakinlastir
    ? odakKutusu([
        ...rotalar.flatMap((rota) => noktalaraCevir(rota.duraklar)),
        ...noktalar.map((nokta) => project(nokta.konum[0], nokta.konum[1])),
      ])
    : TUM_HARITA;

  // Yakınlaştırınca daireler de büyür; ekranda aynı boyda kalsınlar diye yarıçapı küçültüyoruz.
  const olcek = kutu.w / MAP_WIDTH;
  const durakYaricapi = (kucuk ? 11 : 4.5) * olcek;
  const noktaYaricapi = (kucuk ? 13 : 7) * olcek;
  const f = (n: number) => n.toFixed(1);

  return (
    <svg
      viewBox={`${f(kutu.x)} ${f(kutu.y)} ${f(kutu.w)} ${f(kutu.h)}`}
      role="img"
      aria-label={baslik}
      className={className}
    >
      {cevre ? (
        // Büyük haritadaki sıra: deniz, komşu ülkeler ve aralarındaki sınırlar, Türkiye, il sınırları, ülke sınırı.
        <>
          <rect x={CEVRE_KUTUSU.x} y={CEVRE_KUTUSU.y} width={CEVRE_KUTUSU.w} height={CEVRE_KUTUSU.h} className="fill-harita-deniz" />
          <use href={`${CEVRE}#komsu-ulkeler`} className="fill-harita-komsu" />
          <use href={`${CEVRE}#komsu-sinirlari`} className="stroke-harita-komsu-siniri" strokeWidth={0.8} />
          <use href="#turkiye-sinir" className="fill-harita-kara" />
          <use href={`${CEVRE}#il-sinirlari`} className="stroke-harita-il-siniri" strokeWidth={0.8} />
          <use href="#turkiye-sinir" fill="none" className="stroke-harita-ulke-siniri" strokeWidth={1} />
        </>
      ) : (
        <use href="#turkiye-sinir" className="fill-land stroke-land-edge" strokeWidth={1} />
      )}

      {rotalar.map((rota) => {
        const duraklar = noktalaraCevir(rota.duraklar);
        const cizgi = yumusakCizgi(duraklar);
        return (
          <g key={rota.id} data-rota={rota.id}>
            <path
              d={cizgi}
              fill="none"
              className="stroke-white"
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={cizgi}
              fill="none"
              className="stroke-brand"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            {/* Büyük haritadaki gibi turun kalktığı ilk durağın içi dolu. */}
            {duraklar.map(([x, y], sira) => (
              <circle
                key={sira}
                cx={x}
                cy={y}
                r={durakYaricapi}
                className={sira === 0 ? "fill-brand stroke-brand" : "fill-surface stroke-brand"}
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        );
      })}

      {noktalar.map((nokta) => {
        const [x, y] = project(nokta.konum[0], nokta.konum[1]);
        return (
          <g key={nokta.id} data-nokta={nokta.id}>
            <circle cx={x} cy={y} r={noktaYaricapi * 1.9} className="fill-accent" opacity={0.15} />
            <circle
              cx={x}
              cy={y}
              r={noktaYaricapi}
              className="fill-accent stroke-surface"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          </g>
        );
      })}
    </svg>
  );
}
