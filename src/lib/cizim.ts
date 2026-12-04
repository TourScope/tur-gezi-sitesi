import { MAP_HEIGHT, MAP_WIDTH, project } from "@/lib/turkiye-harita";

/** Bir yerin konumu: önce boylam, sonra enlem (Google Haritalar'daki sıranın tersi). */
export type Konum = readonly [boylam: number, enlem: number];

export function noktalaraCevir(konumlar: readonly Konum[]): [number, number][] {
  return konumlar.map(([boylam, enlem]) => project(boylam, enlem));
}

/** Noktalardan geçen yumuşak bir çizgi üretir (Catmull-Rom eğrisi). */
export function yumusakCizgi(noktalar: [number, number][]): string {
  if (noktalar.length === 0) return "";
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(noktalar[0][0])},${f(noktalar[0][1])}`;
  for (let i = 0; i < noktalar.length - 1; i++) {
    const p0 = noktalar[i - 1] ?? noktalar[i];
    const p1 = noktalar[i];
    const p2 = noktalar[i + 1];
    const p3 = noktalar[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${f(c1x)},${f(c1y)} ${f(c2x)},${f(c2y)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}

/** Haritanın üstüne konan etiketler için konumu yüzde olarak verir. */
export function yuzdeKonum(konum: Konum): { left: string; top: string } {
  const [x, y] = project(konum[0], konum[1]);
  return {
    left: `${((x / MAP_WIDTH) * 100).toFixed(2)}%`,
    top: `${((y / MAP_HEIGHT) * 100).toFixed(2)}%`,
  };
}
