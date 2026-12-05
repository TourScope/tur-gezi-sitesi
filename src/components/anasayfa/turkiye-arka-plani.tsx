import { simgeler } from "@/components/anasayfa/turkiye-simgeleri";
import { rotalar } from "@/data/rotalar";
import { noktalaraCevir, yumusakCizgi } from "@/lib/cizim";
import { project, TURKIYE_PATH } from "@/lib/turkiye-harita";

// Ana sayfanın arka planı: sade bir Türkiye silueti, üstünde gerçek konumlarında kendi çizdiğimiz simgeler ve turların
// en çok gittiği birkaç rota (kesik çizgi, sayfa açılınca bir kez çizilir). Süs: ekran okuyuculardan gizli, tıklanmaz.

/** Kesik çizgiyle gösterilen rotalar (rotalar.ts). */
const ROTALAR = ["kapadokya", "ege-antik-kentler", "karadeniz-yaylalari", "gap-mardin", "dogu-ekspresi"];

/** Haritanın görünen kısmı (turkiye-harita.ts'nin 1000×447'lik çiziminde): Türkiye ve üstündeki simgeler. */
const GORUNUM = { x: 0, y: 10, w: 1000, h: 430 };

/**
 * Geniş ekranda arama kutusunun oturduğu boş şerit (Orta Anadolu'nun kuzeyi): Safranbolu simgesinin altından
 * Kapadokya'daki balonun üstüne kadar, Ayasofya ile Sümela'nın arası. Bu kutunun içinde simge yok. Kahraman bölümü
 * arama kutusunu şeridin ortasına yerleştirir; harita burada soluklaşır.
 */
export const ARAMA_SERIDI = { x: 203, y: 81, w: 500, h: 129 };

/** Şeridin ortası ve genişliği, haritanın görünen kısmına göre yüzde olarak (CSS'te kullanmak için). */
export const aramaSeridiYuzde = {
  ortaX: ((ARAMA_SERIDI.x + ARAMA_SERIDI.w / 2 - GORUNUM.x) / GORUNUM.w) * 100,
  ortaY: ((ARAMA_SERIDI.y + ARAMA_SERIDI.h / 2 - GORUNUM.y) / GORUNUM.h) * 100,
  genislik: (ARAMA_SERIDI.w / GORUNUM.w) * 100,
};

/** Renkler ve rota çizgisinin bir kez çizilmesi. Hareket azaltılmışsa çizgiler baştan tam görünür. */
const STIL = `
.ta{--ta-kara:#0f454d;--ta-kenar:rgb(255 255 255/.16);--ta-simge:#efe3cd;--ta-rota:#f29a55;--ta-zemin:#0a3239}
.ta-kara{fill:var(--ta-kara);stroke:var(--ta-kenar);stroke-width:1;vector-effect:non-scaling-stroke}
.ta-dolgu{fill:var(--ta-kara)}
.ta-cizgi{fill:none;stroke:var(--ta-simge);stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.ta-arka{opacity:.7}
.ta-nokta{fill:var(--ta-simge)}
.ta-rota{fill:none;stroke:var(--ta-rota);stroke-width:1.6;stroke-dasharray:1.5 5;stroke-linecap:round;vector-effect:non-scaling-stroke}
.ta-durak{fill:var(--ta-rota)}
.ta-sis{stop-color:var(--ta-zemin)}
.ta-maske{fill:none;stroke:#fff;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:0}
@media (prefers-reduced-motion:no-preference){
  .ta-maske{stroke-dashoffset:1;animation:ta-ciz 1.8s cubic-bezier(.45,0,.25,1) forwards}
}
@keyframes ta-ciz{to{stroke-dashoffset:0}}
`;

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
  const rotaCizimleri = ROTALAR.flatMap((slug) => {
    const rota = rotalar.find((r) => r.slug === slug);
    if (!rota) return [];
    const noktalar = noktalaraCevir(rota.duraklar.map((durak) => durak.konum));
    return [{ slug, d: yumusakCizgi(noktalar), noktalar }];
  });

  return (
    <svg
      viewBox={`${GORUNUM.x} ${GORUNUM.y} ${GORUNUM.w} ${GORUNUM.h}`}
      aria-hidden="true"
      focusable="false"
      className={`ta block h-auto w-full select-none ${className}`}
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
          <radialGradient id={`${onEk}-sis`}>
            <stop offset="0" className="ta-sis" stopOpacity={0.9} />
            <stop offset="0.6" className="ta-sis" stopOpacity={0.7} />
            <stop offset="1" className="ta-sis" stopOpacity={0} />
          </radialGradient>
        )}
      </defs>

      <path d={TURKIYE_PATH} className="ta-kara" />

      {rotaCizimleri.map(({ slug, d, noktalar }) => (
        <g key={slug} mask={`url(#${onEk}-${slug})`}>
          <path d={d} className="ta-rota" />
          {noktalar.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={noktaYaricapi * 0.8} className="ta-durak" />
          ))}
        </g>
      ))}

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
          <g key={simge.id}>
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
  );
}
