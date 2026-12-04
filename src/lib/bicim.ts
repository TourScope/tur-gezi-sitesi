const sayi = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });

/** 24900 sayısını "24.900 TL" olarak yazar. */
export function tl(deger: number): string {
  return `${sayi.format(deger)} TL`;
}

/** [3, 5] aralığını "3-5 gece" olarak yazar. */
export function geceAraligi([enAz, enCok]: readonly [number, number]): string {
  return enAz === enCok ? `${enAz} gece` : `${enAz}-${enCok} gece`;
}
