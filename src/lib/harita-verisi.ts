import type { Feature, FeatureCollection, LineString, MultiLineString, MultiPolygon, Point, Polygon, Position } from "geojson";
import { feature, mesh } from "topojson-client";
import type { GeometryCollection, GeometryObject, Topology } from "topojson-specification";
import { bolgeBul, ilKoduylaBul, type BolgeId } from "@/data/iller";
import { rotalar } from "@/data/rotalar";
import { yerler } from "@/data/yerler";
import type { Konum } from "@/lib/cizim";

/** Haritada bir alan: [[batı, güney], [doğu, kuzey]] (boylam, enlem). */
export type Kutu = [[number, number], [number, number]];

/** Bütün Türkiye'yi içine alan kutu. */
export const TURKIYE_KUTUSU: Kutu = [
  [25.66, 35.82],
  [44.81, 42.1],
];

type IlOzellikleri = { kod: number };
type IllerTopolojisi = Topology<{ iller: GeometryCollection<IlOzellikleri> }>;

export type IlOzelligi = { kod: number; ad: string; bolge: BolgeId; renk: string };

export type HaritaVerisi = {
  iller: FeatureCollection<Polygon | MultiPolygon, IlOzelligi>;
  /** İki ili ayıran bütün sınırlar. */
  ilSinirlari: Feature<MultiLineString>;
  /** Sadece iki bölgeyi ayıran sınırlar (daha kalın çizilir). */
  bolgeSinirlari: Feature<MultiLineString>;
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
 * İllerin adı, bölgesi ve rengi src/data/iller.ts dosyasından eklenir.
 */
export function topolojidenUret(topo: IllerTopolojisi): HaritaVerisi {
  const nesne = topo.objects.iller;

  const iller: HaritaVerisi["iller"] = {
    type: "FeatureCollection",
    features: [],
  };
  const ilKutulari = new Map<number, Kutu>();
  const bolgeKutulari = new Map<BolgeId, Kutu>();
  for (const parca of feature(topo, nesne).features) {
    const il = parca.properties ? ilKoduylaBul.get(parca.properties.kod) : undefined;
    const geometri = parca.geometry;
    if (!il || (geometri.type !== "Polygon" && geometri.type !== "MultiPolygon")) continue;
    iller.features.push({
      type: "Feature",
      properties: { kod: il.kod, ad: il.ad, bolge: il.bolge, renk: bolgeBul.get(il.bolge)?.renk ?? "#999999" },
      geometry: geometri,
    });
    const kutu = kutuHesapla(geometri);
    ilKutulari.set(il.kod, kutu);
    bolgeKutulari.set(il.bolge, kutulariBirlestir(bolgeKutulari.get(il.bolge), kutu));
  }

  return {
    iller,
    ilSinirlari: { type: "Feature", properties: {}, geometry: mesh(topo, nesne, (a, b) => a !== b) },
    bolgeSinirlari: {
      type: "Feature",
      properties: {},
      geometry: mesh(topo, nesne, (a, b) => a !== b && ilBolgesi(a) !== ilBolgesi(b)),
    },
    ilKutulari,
    bolgeKutulari,
    topoloji: topo,
  };
}

/**
 * Seçili ilin ya da bölgenin komşu illerle olan sınırı. Kıyı çizgisi bilerek çizilmez:
 * kıyıyı altlık harita daha doğru gösteriyor, kaba bir çizgi denizin üstüne taşmasın.
 */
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
    geometry: mesh(veri.topoloji, veri.topoloji.objects.iller, (a, b) => a !== b && icinde(a) !== icinde(b)),
  };
}

export async function haritaVerisiniYukle(adres: string, signal?: AbortSignal): Promise<HaritaVerisi> {
  const yanit = await fetch(adres, { signal });
  if (!yanit.ok) throw new Error(`İl sınırları yüklenemedi (${yanit.status})`);
  return topolojidenUret((await yanit.json()) as IllerTopolojisi);
}

/** Durakları yumuşak bir eğriyle birleştirir (ana sayfadaki çizimle aynı Catmull-Rom eğrisi). */
function yumusakHat(duraklar: readonly Konum[], adim = 14): Position[] {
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

export const rotaDuraklari: FeatureCollection<Point, { slug: string; ad: string }> = {
  type: "FeatureCollection",
  features: rotalar.flatMap((rota) =>
    rota.duraklar.map((durak) => ({
      type: "Feature" as const,
      properties: { slug: rota.slug, ad: durak.ad },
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
