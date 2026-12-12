// Küçük SVG haritaların izdüşümü (Mercator; Türkiye 0..MAP_WIDTH, 0..MAP_HEIGHT kutusuna sığar). Türkiye çizimi
// (TURKIYE_PATH) ve kartlardaki komşular scripts/kucuk-harita-cevresi.mjs ile bu sayılarla üretilir: sayılar
// değişirse o betik yeniden çalıştırılır.

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 447;

const LON_MIN = 25.37;
const LAT_MAX = 42.39;
const SCALE = 50.63291139240507;
const RAD = Math.PI / 180;

function mercatorY(lat: number): number {
  return Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2)) / RAD;
}

/** Boylam ve enlemi harita çiziminin (0..MAP_WIDTH, 0..MAP_HEIGHT) koordinatlarına çevirir. */
export function project(lon: number, lat: number): [number, number] {
  return [(lon - LON_MIN) * SCALE, (mercatorY(LAT_MAX) - mercatorY(lat)) * SCALE];
}

export { TURKIYE_PATH } from "@/lib/turkiye-siniri";
