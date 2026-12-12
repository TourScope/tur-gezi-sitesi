/**
 * Sitenin renkleri src/app/globals.css dosyasında tanımlı (docs/TASARIM.md). Büyük haritalar (MapLibre) renkleri CSS
 * sınıfıyla alamaz, çizim stiline renk kodu verilmesi gerekir: bu yardımcı o kodu çalışırken globals.css'ten okur.
 * Böylece bir renk yalnızca bir yerde yazılı kalır.
 *
 * Yalnızca tarayıcıda çalışır (haritalar zaten tarayıcıda kurulur). Bir renk bulunamazsa `yedek` döner; o durumda
 * harita yine çizilir, renk yanlış olsa da boş kalmaz.
 */
export function cssRengi(ad: string, yedek = "#16202e"): string {
  if (typeof document === "undefined") return yedek;
  const deger = getComputedStyle(document.documentElement).getPropertyValue(`--color-${ad}`).trim();
  return deger || yedek;
}
