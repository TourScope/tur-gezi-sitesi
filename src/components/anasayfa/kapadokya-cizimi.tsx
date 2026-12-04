// Ana sayfanın arka planındaki çizim: gün batımında Kapadokya, peri bacaları ve bölge renklerinde balonlar.
// Fotoğraf yerine kodla çizildi (lisans derdi yok, her ekranda keskin, birkaç KB). Gerçek bir fotoğraf
// eklenince bu bileşen <img> ile değiştirilebilir.

const GENISLIK = 1600;
const YUKSEKLIK = 700;

/** [x, yükseklik, genişlik, şapkalı mı] */
type Baca = [number, number, number, boolean];

/** Peri bacası: yukarı doğru incelen yumuşak bir koni; bazılarının tepesinde şapka taşı. */
function bacaYolu([x, h, w, sapkali]: Baca, zemin: number): string {
  const tepe = zemin - h;
  const yarim = w / 2;
  const boyun = sapkali ? w * 0.13 : w * 0.06;
  const govde = [
    `M${x - yarim},${zemin}`,
    `C${x - yarim * 0.55},${zemin - h * 0.35} ${x - boyun * 1.6},${tepe + h * 0.35} ${x - boyun},${tepe + h * 0.08}`,
    `Q${x},${tepe - (sapkali ? 0 : w * 0.12)} ${x + boyun},${tepe + h * 0.08}`,
    `C${x + boyun * 1.6},${tepe + h * 0.35} ${x + yarim * 0.55},${zemin - h * 0.35} ${x + yarim},${zemin}`,
    "Z",
  ].join(" ");
  if (!sapkali) return govde;
  const sapka = w * 0.24;
  return `${govde} M${x - sapka},${tepe + 4} Q${x},${tepe - w * 0.2} ${x + sapka},${tepe + 4} Q${x},${tepe + w * 0.04} ${x - sapka},${tepe + 4} Z`;
}

/** Bacaların durduğu dalgalı zemin. */
function zeminYolu(zemin: number, dalga: number, kayma: number): string {
  const noktalar: string[] = [`M0,${YUKSEKLIK}`, `L0,${zemin}`];
  for (let x = 0; x <= GENISLIK; x += 100) {
    noktalar.push(`L${x},${zemin + Math.sin((x + kayma) / 170) * dalga}`);
  }
  noktalar.push(`L${GENISLIK},${YUKSEKLIK}`, "Z");
  return noktalar.join(" ");
}

const UZAK: Baca[] = [
  [40, 90, 70, false], [120, 120, 60, true], [230, 80, 80, false], [330, 110, 54, true], [450, 70, 90, false],
  [560, 100, 58, true], [690, 85, 76, false], [800, 125, 60, true], [930, 75, 88, false], [1040, 105, 56, true],
  [1150, 90, 74, false], [1260, 130, 60, true], [1370, 80, 86, false], [1480, 115, 58, true], [1580, 90, 70, false],
];

const ORTA: Baca[] = [
  [-10, 115, 96, true], [150, 90, 84, false], [280, 130, 80, true], [420, 85, 104, false], [560, 120, 74, true],
  [700, 98, 92, false], [840, 138, 80, true], [990, 90, 96, false], [1120, 128, 78, true], [1270, 104, 88, false],
  [1410, 142, 82, true], [1560, 98, 98, false],
];

const YAKIN: Baca[] = [
  [60, 150, 130, true], [250, 110, 150, false], [430, 165, 120, true], [640, 100, 170, false], [860, 140, 130, true],
  [1060, 115, 160, false], [1250, 175, 130, true], [1450, 125, 150, false], [1620, 160, 130, true],
];

/** [x, y, yarıçap, renk] — renkler haritadaki 7 bölgenin renkleri. */
const BALONLAR: [number, number, number, string][] = [
  [1180, 300, 64, "#f0843c"],
  [1400, 250, 38, "#dbb436"],
  [1000, 380, 28, "#de5f73"],
  [1300, 430, 22, "#22a99c"],
  [1520, 360, 26, "#4f86e8"],
  [1080, 230, 15, "#9474d4"],
  [1590, 470, 12, "#4fae55"],
  [1260, 520, 10, "#4f86e8"],
];

function Balon({ x, y, r, renk }: { x: number; y: number; r: number; renk: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r})`}>
      <path
        d="M0,-1.05 C0.62,-1.05 1,-0.62 1,-0.12 C1,0.38 0.55,0.66 0.3,0.95 L-0.3,0.95 C-0.55,0.66 -1,0.38 -1,-0.12 C-1,-0.62 -0.62,-1.05 0,-1.05 Z"
        fill={renk}
      />
      <path d="M0,-1.05 C0.32,-0.6 0.32,0.5 0.13,0.95 L-0.13,0.95 C-0.32,0.5 -0.32,-0.6 0,-1.05 Z" fill="#fff" opacity="0.22" />
      <path
        d="M0,-1.05 C0.62,-1.05 1,-0.62 1,-0.12 C1,0.38 0.55,0.66 0.3,0.95 L-0.3,0.95 C-0.55,0.66 -1,0.38 -1,-0.12 C-1,-0.62 -0.62,-1.05 0,-1.05 Z"
        fill="url(#kc-balon-golge)"
      />
      <path d="M-0.29,0.95 L-0.17,1.32 M0.29,0.95 L0.17,1.32" stroke="#3a2630" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <rect x="-0.19" y="1.3" width="0.38" height="0.24" rx="0.05" fill="#4a3026" />
    </g>
  );
}

export function KapadokyaCizimi({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${GENISLIK} ${YUKSEKLIK}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient id="kc-gok" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a3239" />
          <stop offset="0.42" stopColor="#17575b" />
          <stop offset="0.72" stopColor="#b9765a" />
          <stop offset="0.9" stopColor="#eab184" />
          <stop offset="1" stopColor="#f4cb98" />
        </linearGradient>
        <radialGradient id="kc-gunes" cx="1200" cy="600" r="520" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffe6b8" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#ffc98d" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffc98d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kc-balon-golge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
      </defs>

      <rect width={GENISLIK} height={YUKSEKLIK} fill="url(#kc-gok)" />
      <rect width={GENISLIK} height={YUKSEKLIK} fill="url(#kc-gunes)" />

      {BALONLAR.slice(4).map(([x, y, r, renk]) => (
        <g key={`${x}-${y}`} opacity="0.75">
          <Balon x={x} y={y} r={r} renk={renk} />
        </g>
      ))}

      <path d={zeminYolu(600, 10, 0)} fill="#c98b6f" opacity="0.6" />
      {UZAK.map((b) => (
        <path key={`u${b[0]}`} d={bacaYolu(b, 606)} fill="#b77a66" opacity="0.75" />
      ))}

      {BALONLAR.slice(0, 4).map(([x, y, r, renk]) => (
        <Balon key={`${x}-${y}`} x={x} y={y} r={r} renk={renk} />
      ))}

      <path d={zeminYolu(640, 12, 400)} fill="#8a5450" />
      {ORTA.map((b) => (
        <path key={`o${b[0]}`} d={bacaYolu(b, 648)} fill="#8a5450" />
      ))}

      <path d={zeminYolu(672, 8, 900)} fill="#3d2834" />
      {YAKIN.map((b) => (
        <path key={`y${b[0]}`} d={bacaYolu(b, 680)} fill="#3d2834" />
      ))}
    </svg>
  );
}
