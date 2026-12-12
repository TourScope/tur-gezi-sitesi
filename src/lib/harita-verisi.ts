import type { Feature, FeatureCollection, LineString, MultiLineString, MultiPolygon, Point, Polygon, Position } from "geojson";
import polylabel from "polylabel";
import { feature, mesh } from "topojson-client";
import type { GeometryCollection, GeometryObject, Topology } from "topojson-specification";
import { ilKoduylaBul, type BolgeId } from "@/data/iller";
import { rotalar } from "@/data/rotalar";
import { yerBul, yerler } from "@/data/yerler";
import type { Konum } from "@/lib/cizim";

/** Haritada bir alan: [[batı, güney], [doğu, kuzey]] (boylam, enlem). */
export type Kutu = [[number, number], [number, number]];

/** Bütün Türkiye'yi içine alan kutu. */
export const TURKIYE_KUTUSU: Kutu = [
  [25.66, 35.82],
  [44.81, 42.1],
];

/**
 * Komşu ülkelerin çizildiği alan (scripts/komsulari-cikar.mjs içindeki KUTU ile aynı). Harita bunun dışını
 * hiç göstermez: kaydırınca ya da uzaklaşınca kara kesik kesik bitmez.
 */
export const KOMSU_KUTUSU: Kutu = [
  [16.5, 22],
  [54, 53],
];

type IlOzellikleri = { kod: number };
type IllerTopolojisi = Topology<{ iller: GeometryCollection<IlOzellikleri> }>;

export type IlOzelligi = { kod: number; ad: string; bolge: BolgeId };

/** Haritada il adının yazılacağı yer. `yaricap`: o noktanın ilin kenarına uzaklığı (derece), yazı sığıyor mu diye. */
export type IlEtiketi = { kod: number; ad: string; konum: [number, number]; yaricap: number };

export type HaritaVerisi = {
  iller: FeatureCollection<Polygon | MultiPolygon, IlOzelligi>;
  /** İki ili ayıran bütün sınırlar. */
  ilSinirlari: Feature<MultiLineString>;
  /** Sadece iki bölgeyi ayıran sınırlar (daha kalın çizilir). */
  bolgeSinirlari: Feature<MultiLineString>;
  /** Türkiye'nin dış çizgisi: kıyılar ve komşu ülkelerle sınır. */
  ulkeSiniri: Feature<MultiLineString>;
  ilEtiketleri: IlEtiketi[];
  ilKutulari: Map<number, Kutu>;
  bolgeKutulari: Map<BolgeId, Kutu>;
  /** Seçili ilin ya da bölgenin komşularıyla olan sınırını çizmek için. */
  topoloji: IllerTopolojisi;
};

function ilKodu(geometri: GeometryObject): number | undefined {
  return (geometri.properties as Partial<IlOzellikleri> | undefined)?.kod;
}

function ilBolgesi(geometri: GeometryObject): BolgeId | undefined {
  const kod = ilKodu(geometri);
  return kod === undefined ? undefined : ilKoduylaBul.get(kod)?.bolge;
}

function kutulariBirlestir(a: Kutu | undefined, b: Kutu): Kutu {
  if (!a) return b;
  return [
    [Math.min(a[0][0], b[0][0]), Math.min(a[0][1], b[0][1])],
    [Math.max(a[1][0], b[1][0]), Math.max(a[1][1], b[1][1])],
  ];
}

/** Bir halkanın kabaca alanı (derece kare); sadece parçaları büyüklüğe göre sıralamak için. */
function halkaAlani(halka: Position[]): number {
  let alan = 0;
  for (let i = 0, j = halka.length - 1; i < halka.length; j = i++) {
    alan += (halka[j][0] - halka[i][0]) * (halka[j][1] + halka[i][1]);
  }
  return Math.abs(alan / 2);
}

function kutuHesapla(geometri: Polygon | MultiPolygon): Kutu {
  let bati = Infinity;
  let guney = Infinity;
  let dogu = -Infinity;
  let kuzey = -Infinity;
  const halkalar: Position[][] = geometri.type === "Polygon" ? geometri.coordinates : geometri.coordinates.flat();
  for (const halka of halkalar) {
    for (const [boylam, enlem] of halka) {
      bati = Math.min(bati, boylam);
      dogu = Math.max(dogu, boylam);
      guney = Math.min(guney, enlem);
      kuzey = Math.max(kuzey, enlem);
    }
  }
  return [
    [bati, guney],
    [dogu, kuzey],
  ];
}

/**
 * İl sınırları dosyasını (TopoJSON) haritanın kullandığı biçime çevirir.
 * İllerin adı ve bölgesi src/data/iller.ts dosyasından eklenir.
 */
export function topolojidenUret(topo: IllerTopolojisi): HaritaVerisi {
  const nesne = topo.objects.iller;

  const iller: HaritaVerisi["iller"] = {
    type: "FeatureCollection",
    features: [],
  };
  const ilKutulari = new Map<number, Kutu>();
  const bolgeKutulari = new Map<BolgeId, Kutu>();
  const ilEtiketleri: IlEtiketi[] = [];
  for (const parca of feature(topo, nesne).features) {
    const il = parca.properties ? ilKoduylaBul.get(parca.properties.kod) : undefined;
    const geometri = parca.geometry;
    if (!il || (geometri.type !== "Polygon" && geometri.type !== "MultiPolygon")) continue;
    iller.features.push({
      type: "Feature",
      properties: { kod: il.kod, ad: il.ad, bolge: il.bolge },
      geometry: geometri,
    });
    const kutu = kutuHesapla(geometri);
    ilKutulari.set(il.kod, kutu);
    bolgeKutulari.set(il.bolge, kutulariBirlestir(bolgeKutulari.get(il.bolge), kutu));

    // İl adı, ilin en büyük parçasının "en iç" noktasına yazılır (kıvrık illerde bile karada kalır).
    const parcalar = geometri.type === "Polygon" ? [geometri.coordinates] : geometri.coordinates;
    const enBuyuk = parcalar.reduce((a, b) => (halkaAlani(b[0]) > halkaAlani(a[0]) ? b : a));
    const nokta = polylabel(enBuyuk, 0.01);
    ilEtiketleri.push({ kod: il.kod, ad: il.ad, konum: [nokta[0], nokta[1]], yaricap: nokta.distance });
  }

  return {
    iller,
    ilSinirlari: { type: "Feature", properties: {}, geometry: mesh(topo, nesne, (a, b) => a !== b) },
    bolgeSinirlari: {
      type: "Feature",
      properties: {},
      geometry: mesh(topo, nesne, (a, b) => a !== b && ilBolgesi(a) !== ilBolgesi(b)),
    },
    ulkeSiniri: { type: "Feature", properties: {}, geometry: mesh(topo, nesne, (a, b) => a === b) },
    ilEtiketleri,
    ilKutulari,
    bolgeKutulari,
    topoloji: topo,
  };
}

/** Seçili ilin ya da bölgenin dış çizgisi (komşu illerle sınırı ve kıyısı). */
export function secimSiniri(
  veri: HaritaVerisi,
  secim: { tur: "il"; kod: number } | { tur: "bolge"; bolge: BolgeId },
): Feature<MultiLineString> {
  const icinde =
    secim.tur === "il"
      ? (geometri: GeometryObject) => ilKodu(geometri) === secim.kod
      : (geometri: GeometryObject) => ilBolgesi(geometri) === secim.bolge;
  return {
    type: "Feature",
    properties: {},
    geometry: mesh(veri.topoloji, veri.topoloji.objects.iller, (a, b) => (a === b ? icinde(a) : icinde(a) !== icinde(b))),
  };
}

export async function haritaVerisiniYukle(adres: string, signal?: AbortSignal): Promise<HaritaVerisi> {
  const yanit = await fetch(adres, { signal });
  if (!yanit.ok) throw new Error(`İl sınırları yüklenemedi (${yanit.status})`);
  return topolojidenUret((await yanit.json()) as IllerTopolojisi);
}

/** Durakları yumuşak bir eğriyle birleştirir (ana sayfadaki çizimle aynı Catmull-Rom eğrisi). */
export function yumusakHat(duraklar: readonly Konum[], adim = 14): Position[] {
  if (duraklar.length < 3) return duraklar.map(([boylam, enlem]) => [boylam, enlem]);
  const hat: Position[] = [];
  for (let i = 0; i < duraklar.length - 1; i++) {
    const p0 = duraklar[i - 1] ?? duraklar[i];
    const p1 = duraklar[i];
    const p2 = duraklar[i + 1];
    const p3 = duraklar[i + 2] ?? p2;
    for (let j = 0; j < adim; j++) {
      const t = j / adim;
      const nokta = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      hat.push([nokta(p0[0], p1[0], p2[0], p3[0]), nokta(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  const son = duraklar[duraklar.length - 1];
  hat.push([son[0], son[1]]);
  return hat;
}

export const rotaCizgileri: FeatureCollection<LineString, { slug: string }> = {
  type: "FeatureCollection",
  features: rotalar.map((rota) => ({
    type: "Feature",
    properties: { slug: rota.slug },
    geometry: { type: "LineString", coordinates: yumusakHat(rota.duraklar.map((durak) => durak.konum)) },
  })),
};

/** Rotaların durakları. `ilk`: turun kalktığı durak (haritada içi dolu çizilir). */
export const rotaDuraklari: FeatureCollection<Point, { slug: string; ad: string; ilk: boolean }> = {
  type: "FeatureCollection",
  features: rotalar.flatMap((rota) =>
    rota.duraklar.map((durak, sira) => ({
      type: "Feature" as const,
      properties: { slug: rota.slug, ad: durak.ad, ilk: sira === 0 },
      geometry: { type: "Point" as const, coordinates: [durak.konum[0], durak.konum[1]] },
    })),
  ),
};

export const yerNoktalari: FeatureCollection<Point, { slug: string; ad: string; il: string }> = {
  type: "FeatureCollection",
  features: yerler.map((yer) => ({
    type: "Feature",
    properties: { slug: yer.slug, ad: yer.ad, il: yer.il },
    geometry: { type: "Point", coordinates: [yer.konum[0], yer.konum[1]] },
  })),
};

/** Her rotanın duraklarını içine alan kutu: bir tur kartına tıklayınca harita oraya yakınlaşır. */
export const rotaKutulari = new Map<string, Kutu>(
  rotalar.map((rota) => {
    const boylamlar = rota.duraklar.map((durak) => durak.konum[0]);
    const enlemler = rota.duraklar.map((durak) => durak.konum[1]);
    return [
      rota.slug,
      [
        [Math.min(...boylamlar), Math.min(...enlemler)],
        [Math.max(...boylamlar), Math.max(...enlemler)],
      ],
    ];
  }),
);

/**
 * Bir gezilecek yere uğrayan rotaları ve yerin kendisini içine alan kutu (Turlar sayfasına yer sayfasından
 * gelince harita buraya yakınlaşır). O yere uğrayan rota yoksa yerin çevresi gösterilir.
 */
export function yerKutusu(slug: string): Kutu | undefined {
  const yer = yerBul.get(slug);
  if (!yer) return undefined;
  const [boylam, enlem] = yer.konum;
  const kutular = yer.rotalar.flatMap((rota) => {
    const kutu = rotaKutulari.get(rota);
    return kutu ? [kutu] : [];
  });
  if (kutular.length === 0) {
    return [
      [boylam - 0.8, enlem - 0.5],
      [boylam + 0.8, enlem + 0.5],
    ];
  }
  return [
    [Math.min(boylam, ...kutular.map((k) => k[0][0])), Math.min(enlem, ...kutular.map((k) => k[0][1]))],
    [Math.max(boylam, ...kutular.map((k) => k[1][0])), Math.max(enlem, ...kutular.map((k) => k[1][1]))],
  ];
}

/** Türkiye'nin çevresindeki ülkeler: yalnızca çerçeve, adları yazılmaz. */
export type Komsular = {
  ulkeler: FeatureCollection<Polygon | MultiPolygon>;
  /** İki komşu ülkeyi ayıran sınırlar (kıyılar ve Türkiye sınırı hariç; Türkiye sınırı il dosyasından çizilir). */
  sinirlar: Feature<MultiLineString>;
};

type KomsuTopolojisi = Topology<{ komsular: GeometryCollection }>;

/** public/harita/komsular.json dosyasını okur (scripts/komsulari-cikar.mjs üretir). */
export async function komsulariYukle(adres: string, signal?: AbortSignal): Promise<Komsular> {
  const yanit = await fetch(adres, { signal });
  if (!yanit.ok) throw new Error(`Komşu ülkeler yüklenemedi (${yanit.status})`);
  const topo = (await yanit.json()) as KomsuTopolojisi;
  const nesne = topo.objects.komsular;
  return {
    ulkeler: feature(topo, nesne) as FeatureCollection<Polygon | MultiPolygon>,
    sinirlar: { type: "Feature", properties: {}, geometry: mesh(topo, nesne, (a, b) => a !== b) },
  };
}

/**
 * Türkiye'nin dış çizgisinden yalnızca komşu ülkelerle ortak kısım: kara sınırı. Büyük harita yakınlaşınca kıyıları
 * OpenStreetMap'ten çizer (harita-ayrintilari.ts), kaba dış çizginin kıyı kısmı o zaman gizlenir, bu çizgi kalır. İl ve
 * komşu dosyaları Türkiye sınırında aynı noktalardan geçtiği için ortak noktalar birebir eşleşir.
 */
export function karaSiniri(ulkeSiniri: Feature<MultiLineString>, komsular: Komsular | null): Feature<MultiLineString> {
  const parcalar: Position[][] = [];
  if (komsular) {
    const anahtar = ([boylam, enlem]: Position) => `${boylam.toFixed(5)},${enlem.toFixed(5)}`;
    const komsuNoktalari = new Set<string>();
    for (const ulke of komsular.ulkeler.features) {
      const g = ulke.geometry;
      for (const cokgen of g.type === "Polygon" ? [g.coordinates] : g.coordinates) {
        for (const halka of cokgen) for (const nokta of halka) komsuNoktalari.add(anahtar(nokta));
      }
    }
    for (const cizgi of ulkeSiniri.geometry.coordinates) {
      let parca: Position[] = [];
      for (const nokta of cizgi) {
        if (komsuNoktalari.has(anahtar(nokta))) {
          parca.push(nokta);
          continue;
        }
        if (parca.length > 1) parcalar.push(parca);
        parca = [];
      }
      if (parca.length > 1) parcalar.push(parca);
    }
  }
  return { type: "Feature", properties: {}, geometry: { type: "MultiLineString", coordinates: parcalar } };
}

/** Haritada yazılan şehir ve ilçe adları (OpenStreetMap). `sehir`: il merkezi ya da büyükşehir. */
export type Yerlesim = { ad: string; sehir: boolean; il: number; konum: [number, number]; nufus: number };

type YerlesimDosyasi = { yerler: [string, number, number, number, number, number][] };

/** public/harita/yerlesimler.json dosyasını okur (scripts/yerlesimleri-cikar.mjs üretir). */
export async function yerlesimleriYukle(adres: string, signal?: AbortSignal): Promise<Yerlesim[]> {
  const yanit = await fetch(adres, { signal });
  if (!yanit.ok) throw new Error(`Yerleşim adları yüklenemedi (${yanit.status})`);
  const dosya = (await yanit.json()) as YerlesimDosyasi;
  return dosya.yerler.map(([ad, tur, il, boylam, enlem, nufus]) => ({
    ad,
    sehir: tur === 0,
    il,
    konum: [boylam, enlem],
    nufus,
  }));
}
