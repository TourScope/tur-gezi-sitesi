import Link from "next/link";
import { simgeler } from "@/components/anasayfa/turkiye-simgeleri";
import { rotalar } from "@/data/rotalar";
import { yerBul } from "@/data/yerler";
import { noktalaraCevir, yumusakCizgi } from "@/lib/cizim";
import { project, TURKIYE_PATH } from "@/lib/turkiye-harita";

// Ana sayfanın arka planı: sade bir Türkiye silueti, üstünde gerçek konumlarında kendi çizdiğimiz simgeler ve verideki
// bütün rotalar (kesik çizgi, sayfa açılınca bir kez çizilir). Girişteki "… rota" sayısı da aynı listeden sayıldığı için
// haritadaki çizgi sayısı o sayıyla hep aynı. Çizimin kendisi süs, ekran okuyuculardan gizli. Her simgenin üstünde kendi
// yer sayfasına bir bağlantı var ("Haritadaki yerler"): fareyle üstüne gelince ya da klavyeyle odaklanınca simge parlar
// ve yerin adı çıkar, tıklayınca yer sayfası açılır. Bağlantılar sayfada aramadan sonra gelir. Rota çizgileri tıklanmaz.

/** Kesik çizgiyle gösterilen rotalar: hepsi, en çok turu olan önce çizilir. */
const cizilecekRotalar = [...rotalar].sort((a, b) => b.turSayisi - a.turSayisi);

/** Haritanın görünen kısmı (turkiye-harita.ts'nin 1000×447'lik çiziminde): Türkiye ve üstündeki simgeler. */
const GORUNUM = { x: 0, y: 10, w: 1000, h: 430 };

/**
 * Geniş ekranda arama kutusunun oturduğu boş şerit (Orta Anadolu'nun kuzeyi): Safranbolu simgesinin altından
 * Kapadokya'daki balonun üstüne kadar, Ayasofya ile Sümela'nın arası. Bu kutunun içinde simge yok. Kahraman bölümü
 * arama kutusunu şeridin ortasına yerleştirir; harita burada soluklaşır.
 */
export const ARAMA_SERIDI = { x: 203, y: 81, w: 500, h: 129 };

/** Arama kutusu şeridin ortasında, şeridin bu kadarı genişliğinde. */
const KUTU_ORANI = 0.9;

/** Şeridin ortası ve arama kutusunun genişliği, haritanın görünen kısmına göre yüzde olarak (CSS'te kullanmak için). */
export const aramaSeridiYuzde = {
  ortaX: ((ARAMA_SERIDI.x + ARAMA_SERIDI.w / 2 - GORUNUM.x) / GORUNUM.w) * 100,
  ortaY: ((ARAMA_SERIDI.y + ARAMA_SERIDI.h / 2 - GORUNUM.y) / GORUNUM.h) * 100,
  genislik: ((ARAMA_SERIDI.w * KUTU_ORANI) / GORUNUM.w) * 100,
};

/**
 * Geniş ekranda rota çizgilerinin silindiği yer: arama kutusu (çipler ve bağlantı dahil) ve çevresinde küçük bir pay.
 * Kutu yatayda şeridin `KUTU_ORANI` kadarı, dikeyde şeridin neredeyse tamamı (1280'de). Kenarı yumuşak: çizgiler
 * kutunun altından geçip çıkıyor gibi görünür, çiplerin arkasında kalabalık olmaz.
 */
const PAY = 8;
const SILINEN = {
  x: ARAMA_SERIDI.x + (ARAMA_SERIDI.w * (1 - KUTU_ORANI)) / 2 - PAY,
  y: ARAMA_SERIDI.y - PAY,
  w: ARAMA_SERIDI.w * KUTU_ORANI + 2 * PAY,
  h: ARAMA_SERIDI.h + 2 * PAY,
};

/**
 * Renkler ve rota çizgisinin bir kez çizilmesi. Hareket azaltılmışsa çizgiler baştan tam görünür. Sondaki kural: simge,
 * bağlantısının üstüne gelinince ya da klavyeyle odaklanınca beyaz ve kalın çizilir.
 */
const STIL = `
.ta{--ta-kara:var(--color-giris-kara);--ta-kenar:rgb(255 255 255/.16);--ta-simge:var(--color-giris-simge);--ta-kalinlik:1.3;--ta-rota:var(--color-giris-rota);--ta-zemin:var(--color-giris-zemin)}
.ta-kara{fill:var(--ta-kara);stroke:var(--ta-kenar);stroke-width:1;vector-effect:non-scaling-stroke}
.ta-dolgu{fill:var(--ta-kara)}
.ta-cizgi{fill:none;stroke:var(--ta-simge);stroke-width:var(--ta-kalinlik);stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.ta-arka{opacity:.7}
.ta-nokta{fill:var(--ta-simge)}
.ta-rota{fill:none;stroke:var(--ta-rota);stroke-width:1.6;stroke-dasharray:1.5 5;stroke-linecap:round;vector-effect:non-scaling-stroke}
.ta-durak{fill:var(--ta-rota)}
.ta-sis{stop-color:var(--ta-zemin)}
.ta-maske{fill:none;stroke:#fff;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:0}
@media (prefers-reduced-motion:no-preference){
  .ta-maske{stroke-dashoffset:1;animation:ta-ciz 1.8s cubic-bezier(.45,0,.25,1) forwards}
  .ta-cizgi,.ta-nokta{transition:stroke .15s,stroke-width .15s,fill .15s}
}
@keyframes ta-ciz{to{stroke-dashoffset:0}}
${simgeler
  .map((simge) => `.ta-alan:has(a[data-simge="${simge.id}"]:is(:hover,:focus-visible)) g[data-simge="${simge.id}"]`)
  .join(",")}{--ta-simge:#fff;--ta-kalinlik:2}
`;

/** Bağlantı kutusunun yarısı (en az 22 px), CSS'te: kutu haritanın kenarına bundan fazla yaklaşmaz. */
const yari = (yuzde: number) => `max(1.375rem, ${(yuzde / 2).toFixed(2)}%)`;

type Props = {
  /** Telefonda: birkaç büyük simge, arama şeridi yok. */
  telefon?: boolean;
  className?: string;
};

export function TurkiyeArkaPlani({ telefon = false, className = "" }: Props) {
  const onEk = telefon ? "ta-tel" : "ta-genis";
  // Simgenin boyu harita biriminde: telefonda harita küçük, simgeler büyük çizilir.
  const boy = telefon ? 76 : 44;
  const olcek = boy / 40;
  const noktaYaricapi = telefon ? 5 : 2.4;
  const gorunenler = telefon ? simgeler.filter((simge) => simge.telefonda) : simgeler;
  const rotaCizimleri = cizilecekRotalar.map((rota) => {
    const noktalar = noktalaraCevir(rota.duraklar.map((durak) => durak.konum));
    return { slug: rota.slug, d: yumusakCizgi(noktalar), noktalar };
  });
  // Simgelerin üstündeki bağlantılar: konum ve boy haritanın görünen kısmına göre yüzde, harita ne kadar büyürse
  // bağlantı da o kadar. Dokunmatik ekranda parmakla kolay basılsın diye en az 44 px.
  const baglantilar = gorunenler.map((simge) => {
    const yer = yerBul.get(simge.yer);
    if (!yer) throw new Error(`Ana sayfa haritası: "${simge.id}" simgesinin yer sayfası yok (${simge.yer}), yerler.ts'e bak.`);
    const [x, y] = project(simge.konum[0], simge.konum[1]);
    const ortaX = ((x - GORUNUM.x) / GORUNUM.w) * 100;
    return {
      simge,
      yer,
      ortaX,
      ortaY: ((y - boy / 2 - GORUNUM.y) / GORUNUM.h) * 100,
      genislik: (boy / GORUNUM.w) * 100,
      yukseklik: (boy / GORUNUM.h) * 100,
    };
  });

  return (
    <div className={className}>
      <div className="ta-alan relative">
        <svg
          viewBox={`${GORUNUM.x} ${GORUNUM.y} ${GORUNUM.w} ${GORUNUM.h}`}
          aria-hidden="true"
          focusable="false"
          className="ta block h-auto w-full select-none"
        >
          <style>{STIL}</style>
          <defs>
            {rotaCizimleri.map(({ slug, d }, i) => (
              <mask key={slug} id={`${onEk}-${slug}`} maskUnits="userSpaceOnUse" x={GORUNUM.x} y={GORUNUM.y} width={GORUNUM.w} height={GORUNUM.h}>
                <path
                  d={d}
                  pathLength={1}
                  className="ta-maske"
                  strokeWidth={telefon ? 30 : 16}
                  style={{ animationDelay: `${0.3 + i * 0.35}s` }}
                />
              </mask>
            ))}
            {!telefon && (
              <>
                <radialGradient id={`${onEk}-sis`}>
                  <stop offset="0" className="ta-sis" stopOpacity={0.9} />
                  <stop offset="0.6" className="ta-sis" stopOpacity={0.7} />
                  <stop offset="1" className="ta-sis" stopOpacity={0} />
                </radialGradient>
                <filter id={`${onEk}-yumusak`} x="-10%" y="-20%" width="120%" height="140%">
                  <feGaussianBlur stdDeviation={6} />
                </filter>
                {/* Beyaz yerde çizgi görünür, siyah yerde görünmez. Siyah kutu yalnızca geniş ekranda: daha dar ekranda
                    harita aramanın altında, çizgiler tam görünür. */}
                <mask id={`${onEk}-silinen`} maskUnits="userSpaceOnUse" x={GORUNUM.x} y={GORUNUM.y} width={GORUNUM.w} height={GORUNUM.h}>
                  <rect x={GORUNUM.x} y={GORUNUM.y} width={GORUNUM.w} height={GORUNUM.h} fill="#fff" />
                  <rect
                    x={SILINEN.x}
                    y={SILINEN.y}
                    width={SILINEN.w}
                    height={SILINEN.h}
                    rx={16}
                    fill="#000"
                    filter={`url(#${onEk}-yumusak)`}
                    className="hidden xl:inline"
                  />
                </mask>
              </>
            )}
          </defs>

          <path d={TURKIYE_PATH} className="ta-kara" />

          <g mask={telefon ? undefined : `url(#${onEk}-silinen)`}>
            {rotaCizimleri.map(({ slug, d, noktalar }) => (
              <g key={slug} mask={`url(#${onEk}-${slug})`}>
                <path d={d} className="ta-rota" />
                {noktalar.map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r={noktaYaricapi * 0.8} className="ta-durak" />
                ))}
              </g>
            ))}
          </g>

          {/* Arama kutusunun arkası soluk: kutunun çevresindeki çiplerin ve bağlantının altında çizgi kalabalığı olmasın. */}
          {!telefon && (
            <ellipse
              cx={ARAMA_SERIDI.x + ARAMA_SERIDI.w / 2}
              cy={ARAMA_SERIDI.y + ARAMA_SERIDI.h / 2}
              rx={ARAMA_SERIDI.w * 0.62}
              ry={ARAMA_SERIDI.h * 0.78}
              fill={`url(#${onEk}-sis)`}
              className="hidden xl:inline"
            />
          )}

          {gorunenler.map((simge) => {
            const [x, y] = project(simge.konum[0], simge.konum[1]);
            return (
              <g key={simge.id} data-simge={simge.id}>
                <g transform={`translate(${(x - 20 * olcek).toFixed(1)} ${(y - 40 * olcek).toFixed(1)}) scale(${olcek})`}>
                  {simge.arka && <path d={simge.arka} className="ta-cizgi ta-arka" />}
                  {simge.dolgu && <path d={simge.dolgu} className="ta-dolgu" />}
                  <path d={simge.cizgi} className="ta-cizgi" />
                </g>
                <circle cx={x} cy={y} r={noktaYaricapi} className="ta-nokta" />
              </g>
            );
          })}
        </svg>
        <nav aria-label="Haritadaki yerler">
          <ul>
            {baglantilar.map(({ simge, yer, ortaX, ortaY, genislik, yukseklik }) => (
              <li key={simge.id}>
                <Link
                  href={`/yerler/${yer.slug}/`}
                  data-simge={simge.id}
                  style={{
                    // Kenardaki simgede (telefonda İshak Paşa) 44 px'lik kutu haritadan taşmasın: kutu içeri itilir.
                    left: `clamp(${yari(genislik)}, ${ortaX.toFixed(2)}%, calc(100% - ${yari(genislik)}))`,
                    top: `clamp(${yari(yukseklik)}, ${ortaY.toFixed(2)}%, calc(100% - ${yari(yukseklik)}))`,
                    width: `max(2.75rem, ${genislik.toFixed(2)}%)`,
                    height: `max(2.75rem, ${yukseklik.toFixed(2)}%)`,
                  }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {/* Yerin adı: hep okunur (bağlantının adı), gözle yalnızca üstüne gelince ya da odaklanınca görünür.
                      Haritanın kenarındaki simgelerde ekrandan taşmasın diye simgenin kenarına yaslanır. */}
                  <span
                    className={`pointer-events-none absolute whitespace-nowrap rounded-md bg-giris-zemin px-2 py-1 text-xs font-semibold text-white opacity-0 shadow-lg ring-1 ring-white/20 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none ${
                      simge.etiketUstte ? "bottom-full mb-1" : "top-full mt-1"
                    } ${ortaX < 12 ? "left-0" : ortaX > 88 ? "right-0" : "left-1/2 -translate-x-1/2"}`}
                  >
                    {yer.ad}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
