// Ana sayfadaki Türkiye haritasının simgeleri. Hepsini kodla, ince çizgiyle kendimiz çizdik: fotoğraf ya da başkasının
// çizimi yok. Her simge 40×40'lık bir kutuda; tabanının ortası (20, 40) simgenin gerçek konumuna oturur.
import type { Konum } from "@/lib/cizim";

export type Simge = {
  id: string;
  ad: string;
  /** Simgenin durduğu yer (boylam, enlem). */
  konum: Konum;
  /** Arkada kalan çizgiler (dağ, tepe, kayalık): önce çizilir, öndeki parçaların altında kalır. */
  arka?: string;
  /**
   * Önde duran parçaların içi: kara rengiyle doldurulur ki arkalarındaki çizgiler (dağ, tepe, rota) görünmesin.
   * `arka`dan sonra, `cizgi`den önce çizilir.
   */
  dolgu?: string;
  /** Öndeki çizgiler (dolgusuz). */
  cizgi: string;
  /** Telefonda gösterilen birkaç simgeden biri mi? */
  telefonda?: boolean;
  /**
   * Simgenin bağlandığı yer sayfası (`src/data/yerler.ts`'teki slug). Her simge bir yer sayfasına bağlanır: üstüne
   * gelince tepki vermeyen simge bozuk görünür. Sayfası olmayan bir yerin simgesi eklenmez; yerler.ts'te yoksa derleme
   * hata verir.
   */
  yer: string;
  /**
   * Simgenin adı altında değil üstünde çıksın: altında arama kutusu (geniş ekranda Safranbolu, Sümela) ya da hemen altında
   * başka bir simge (Nemrut'un altında Göbeklitepe, Ani'nin altında İshak Paşa) olanlarda.
   */
  etiketUstte?: boolean;
};

/** Batıdan doğuya. */
export const simgeler: Simge[] = [
  {
    id: "truva",
    ad: "Truva",
    yer: "troya",
    konum: [26.24, 39.96],
    cizgi: [
      "M13,27V20.5L9.5,12.8L5,14.8L3.8,12.6L8.3,9.2L9.3,6.8L10.9,9.4L16.3,20.5H31V27Z",
      "M31,21.2Q34,22.5 33.6,26.5",
      "M13,23.8H20.5M24.5,23.8H31",
      "M20.5,21.8H24.5V25.6H20.5Z",
      "M7.3,11.5a.5,.5 0 1,0 1,0a.5,.5 0 1,0 -1,0",
      "M15,27V35.5M18.5,27V35.5M26,27V35.5M29.5,27V35.5",
      "M9,35.5H34V37.5H9Z",
      "M11.1,39a1.4,1.4 0 1,0 2.8,0a1.4,1.4 0 1,0 -2.8,0",
      "M29.1,39a1.4,1.4 0 1,0 2.8,0a1.4,1.4 0 1,0 -2.8,0",
    ].join(""),
  },
  {
    id: "ayasofya",
    ad: "Ayasofya",
    yer: "ayasofya",
    konum: [28.98, 41.01],
    telefonda: true,
    cizgi: [
      "M2,40H38",
      "M9,40V29H31V40",
      "M13,29V26.5H27V29",
      "M13,26.5C13,19.5 27,19.5 27,26.5",
      "M20,21.3V18.5",
      "M13,27.2Q10,27.5 9,29M27,27.2Q30,27.5 31,29",
      "M18,40V35.5Q20,33.3 22,35.5V40",
      "M12,34.5V33Q13,32 14,33V34.5M26,34.5V33Q27,32 28,33V34.5",
      "M4,40V15M3,15L4,10.5L5,15Z",
      "M6.5,40V19M5.7,19L6.5,15.5L7.3,19Z",
      "M33.5,40V19M32.7,19L33.5,15.5L34.3,19Z",
      "M36,40V15M35,15L36,10.5L37,15Z",
      "M3,22H5M5.7,25H7.3M32.7,25H34.3M35,22H37",
    ].join(""),
  },
  {
    id: "efes",
    ad: "Efes",
    yer: "efes",
    konum: [27.34, 37.94],
    telefonda: true,
    cizgi: [
      "M3,40H37M5,38H35",
      "M6,25H34V26.5H6Z",
      "M8,38V26.5M10,38V26.5M15,38V26.5M17,38V26.5M23,38V26.5M25,38V26.5M30,38V26.5M32,38V26.5",
      "M11.5,38V33Q12.5,31.6 13.5,33V38M18.8,38V32Q20,30.4 21.2,32V38M26.5,38V33Q27.5,31.6 28.5,33V38",
      "M11.5,25V17M13.5,25V17M19,25V17M21,25V17M26.5,25V17M28.5,25V17",
      "M10,15.8H30V17H10Z",
      "M17.5,15.8L20,12.3L22.5,15.8",
      "M10.3,15.8Q12.5,12.8 14.7,15.8M25.3,15.8Q27.5,12.8 29.7,15.8",
    ].join(""),
  },
  {
    id: "pamukkale",
    ad: "Pamukkale",
    yer: "pamukkale",
    konum: [29.12, 37.92],
    cizgi: [
      "M1,40H39",
      "M2,40C6.5,35.5 9.5,22 13.5,15.5C16,11.5 24,11.5 26.5,15.5C30.5,22 33.5,35.5 38,40",
      "M15,16.5Q17.5,19.5 20,16.5Q22.5,19.5 25,16.5",
      "M11,23.5Q14,27 17,23.5Q20,27 23,23.5Q26,27 29,23.5",
      "M7,31Q10.25,34.6 13.5,31Q16.75,34.6 20,31Q23.25,34.6 26.5,31Q29.75,34.6 33,31",
      "M17.5,18.6V21.5M22.5,18.6V21.5M14,25.6V28.8M20,25.6V28.8M26,25.6V28.8",
    ].join(""),
  },
  {
    id: "aspendos",
    ad: "Aspendos",
    yer: "aspendos",
    konum: [31.17, 36.94],
    cizgi: [
      "M1,40H39",
      "M4,33A16,16 0 0 1 36,33",
      "M8,33A12,12 0 0 1 32,33",
      "M12,33A8,8 0 0 1 28,33",
      "M20,17V25M8.7,21.7L14.3,27.3M31.3,21.7L25.7,27.3",
      "M4,33H36V40H4Z",
      "M9,40V37Q11,35 13,37V40M18,40V37Q20,35 22,37V40M27,40V37Q29,35 31,37V40",
    ].join(""),
  },
  {
    id: "mevlana",
    ad: "Mevlana",
    yer: "mevlana-muzesi",
    konum: [32.5, 37.87],
    cizgi: [
      "M3,40H37",
      "M7,40V31H33V40",
      "M9,31Q11.5,27.6 14,31M26,31Q28.5,27.6 31,31",
      "M16,31V22.5H24V31",
      "M15.5,22.5L20,7.5L24.5,22.5Z",
      "M17.6,22.5L20,7.5M22.4,22.5L20,7.5M20,22.5V7.5",
      "M20,7.5V4.5",
      "M19,29V27Q20,25.8 21,27V29",
      "M11,40V36.5Q12,35.3 13,36.5V40M27,40V36.5Q28,35.3 29,36.5V40",
    ].join(""),
  },
  {
    id: "safranbolu",
    ad: "Safranbolu",
    yer: "safranbolu",
    etiketUstte: true,
    konum: [32.69, 41.25],
    cizgi: [
      "M3,40H37",
      "M11,40V28H29V40",
      "M18,40V35H22V40",
      "M13,33H16V36H13ZM24,33H27V36H24Z",
      "M7,28V19H33V28Z",
      "M11,32L7.6,28.2M29,32L32.4,28.2",
      "M10,21.5H14V25.5H10ZM18,21.5H22V25.5H18ZM26,21.5H30V25.5H26Z",
      "M4,19L12,12.5H28L36,19Z",
      "M25,12.5V9.5H27V12.5",
    ].join(""),
  },
  // Şeref Holü'nün Tören Meydanı'na bakan ön cephesi: sekiz kare sütun, düz çatı, önünde geniş merdiven.
  {
    id: "anitkabir",
    ad: "Anıtkabir",
    yer: "anitkabir",
    konum: [32.8378, 39.9256],
    telefonda: true,
    cizgi: [
      "M1,40H39",
      "M4,40V34.5H36V40",
      "M8,34.5V40M32,34.5V40M8,35.6H32M8,36.7H32M8,37.8H32M8,38.9H32",
      "M6,34.5V25M7.4,34.5V25M9.8,34.5V25M11.2,34.5V25M13.6,34.5V25M15,34.5V25M17.4,34.5V25M18.8,34.5V25",
      "M21.2,34.5V25M22.6,34.5V25M25,34.5V25M26.4,34.5V25M28.8,34.5V25M30.2,34.5V25M32.6,34.5V25M34,34.5V25",
      "M5,25H35V22H5Z",
    ].join(""),
  },
  {
    id: "kapadokya",
    ad: "Kapadokya",
    yer: "goreme",
    konum: [34.83, 38.64],
    telefonda: true,
    cizgi: [
      "M1,40H39",
      "M1.5,40C4,35 5.6,31 6.4,27.8H10.2C11,31 12.6,35 15.1,40",
      "M4.8,27.8Q8.3,23.4 11.8,27.8Z",
      "M15.2,40C16.8,36.8 17.4,33.6 18.6,31.6C19.8,33.6 20.4,36.8 22,40",
      "M26.4,40C29,35.6 30.4,32 31.2,29.2H34.8C35.6,32 37,35.6 39.4,40",
      "M29.6,29.2Q33,24.8 36.4,29.2Z",
      "M21.5,5C15.8,5 14.3,10.5 16.6,14.4C18,16.8 19.6,18.4 20,20H23C23.4,18.4 25,16.8 26.4,14.4C28.7,10.5 27.2,5 21.5,5Z",
      "M21.5,5.1C19.4,8 19.4,15.5 20.4,20M21.5,5.1C23.6,8 23.6,15.5 22.6,20",
      "M20,20L20.4,22.6M23,20L22.6,22.6",
      "M20.2,22.6H22.8V24.6H20.2Z",
    ].join(""),
  },
  {
    id: "nemrut",
    ad: "Nemrut",
    yer: "nemrut-dagi",
    etiketUstte: true,
    konum: [38.74, 37.98],
    telefonda: true,
    dolgu: [
      "M5,40V33.5C5,31.5 5.5,30.5 6,29.8L10,20.5L14,29.8C14.5,30.5 15,31.5 15,33.5V40Z",
      "M20,40V32C20,30 20.5,28.6 21.3,27.6L26.5,14.5L31.7,27.6C32.5,28.6 33,30 33,32V40Z",
    ].join(""),
    arka: "M3,27L19,8.5L35,27",
    cizgi: [
      "M1,40H39",
      "M5,40V33.5C5,30.3 7.4,28.6 10,28.6C12.6,28.6 15,30.3 15,33.5V40",
      "M6,29.8L10,20.5L14,29.8",
      "M7.8,33.2H8.8M11.2,33.2H12.2M10,33.6V35.4M8.9,36.8H11.1",
      "M20,40V32C20,28.2 23,26 26.5,26C30,26 33,28.2 33,32V40",
      "M21.3,27.6L26.5,14.5L31.7,27.6",
      "M23.5,31.5H25M28,31.5H29.5M26.5,32V34.3M25.2,36H27.8M24,38.2V40M26.5,38.6V40M29,38.2V40",
    ].join(""),
  },
  {
    id: "gobeklitepe",
    ad: "Göbeklitepe",
    yer: "gobeklitepe",
    konum: [38.92, 37.22],
    dolgu: [
      "M18.3,35.5V17.5H14V13.5H26V17.5H21.7V35.5Z",
      "M8.2,37V24.5H5.5V21.5H13.5V24.5H10.8V37Z",
      "M29.2,37V24.5H26.5V21.5H34.5V24.5H31.8V37Z",
    ].join(""),
    arka: "M3,35A17,4.5 0 0 1 37,35",
    cizgi: [
      "M3,35A17,4.5 0 0 0 37,35",
      "M18.3,35.5V17.5M21.7,35.5V17.5M14,17.5H26V13.5H14Z",
      "M18.8,26Q20,27.2 21.2,26",
      "M8.2,37V24.5M10.8,37V24.5M5.5,24.5H13.5V21.5H5.5Z",
      "M29.2,37V24.5M31.8,37V24.5M26.5,24.5H34.5V21.5H26.5Z",
    ].join(""),
  },
  {
    id: "sumela",
    ad: "Sümela",
    yer: "sumela-manastiri",
    etiketUstte: true,
    konum: [39.66, 40.69],
    telefonda: true,
    dolgu: [
      "M3,18.5L5,16.5H21L23,18.5H22V28.5L20,31.5H6L4,28.5V18.5Z",
      "M1.5,40L4.2,33L6.9,40ZM6.4,40L9.2,34.2L12,40Z",
    ].join(""),
    arka: [
      "M13,40L11.5,33.5L13.5,27L11.5,20L14,13L12.5,7.5L16.5,3.5L21.5,6L25.5,2.5L30.5,6.5L34,5L37.5,10L36.5,17.5L38.5,24L37.5,32L39,40",
      "M21,10L23.5,14.5M30,12L28.5,17M27,24L30,28.5M24.5,33L26,37",
    ].join(""),
    cizgi: [
      "M1,40H39",
      "M3,18.5L5,16.5H21L23,18.5M4,18.5V28.5H22V18.5",
      "M6.5,23V21.2Q7.5,20 8.5,21.2V23M11.5,23V21.2Q12.5,20 13.5,21.2V23M16.5,23V21.2Q17.5,20 18.5,21.2V23",
      "M4,25.2H22",
      "M4,28.5L6,31.5H20L22,28.5M9,31.5V28.5M13,31.5V28.5M17,31.5V28.5",
      "M1.5,40L4.2,33L6.9,40M6.4,40L9.2,34.2L12,40",
    ].join(""),
  },
  {
    id: "mardin",
    ad: "Mardin",
    yer: "mardin-eski-sehir",
    konum: [40.74, 37.31],
    cizgi: [
      "M1,40H39",
      "M3,40V33H13V40",
      "M9,33V27H19V33",
      "M15,27V21.5H25V27",
      "M6.5,40V36.5Q7.75,35 9,36.5V40",
      "M11.5,31V29.5Q12.5,28.4 13.5,29.5V31M15.5,31V29.5Q16.5,28.4 17.5,29.5V31",
      "M18,25.5V24Q19,22.9 20,24V25.5M21.5,25.5V24Q22.5,22.9 23.5,24V25.5",
      "M21,40V33H30V40",
      "M22.5,33Q25.5,28.5 28.5,33",
      "M24,40V37Q25.5,35.5 27,37V40",
      "M32.6,40V12M34.4,40V12",
      "M31.8,18.5H35.2M31.8,26H35.2",
      "M32.6,12L33.5,8.5L34.4,12",
    ].join(""),
  },
  {
    id: "ani",
    ad: "Ani",
    yer: "ani-oren-yeri",
    etiketUstte: true,
    konum: [43.57, 40.51],
    cizgi: [
      "M2,40H38",
      "M8,40V22L14,16L20,21L22.4,19.4L23.6,22.2L26,21L27.4,23.8L30,24.6V40",
      "M11,38V27Q12.5,24.6 14,27V38M16,38V27Q17.5,24.6 19,27V38",
      "M23,31V28.5Q24.5,26.6 26,28.5V31",
      "M21.5,40V35.5Q23,33.8 24.5,35.5V40",
      "M31.5,40V30.5H33V32H34.6V30.5H36.2V32H37.8V30.5H38.6V40",
      "M3.5,40L4.5,38.6H6L6.8,40",
    ].join(""),
  },
  {
    id: "ishak-pasa",
    ad: "İshak Paşa Sarayı",
    yer: "ishak-pasa-sarayi",
    konum: [44.12, 39.52],
    telefonda: true,
    dolgu: [
      "M5,40V31H35V40Z",
      "M10,31V28.5H16V31Z",
      "M23,31V29H31V31ZM23.5,29C23.5,24.8 30.5,24.8 30.5,29Z",
      "M33,31V20L33.8,16.5L34.6,20V31Z",
    ].join(""),
    arka: [
      "M0,31L13,8L20.5,16.5L25.5,13L40,31",
      "M9.3,14.5L11.2,16L13,14L14.8,16.2L16.6,14.2L18.1,13.8",
    ].join(""),
    cizgi: [
      "M1,40H39",
      "M5,40V31H35V40",
      "M10,31V28.5H16V31M11.5,40V34Q13,32 14.5,34V40",
      "M23,31V29H31V31M23.5,29C23.5,24.8 30.5,24.8 30.5,29M27,25.9V24",
      "M33,31V20M34.6,31V20M33,20L33.8,16.5L34.6,20M33,23.5H34.6M33,27H34.6",
      "M19,36.5V35Q20,34 21,35V36.5M25,36.5V35Q26,34 27,35V36.5",
    ].join(""),
  },
];
