/**
 * Haritaların zemin renkleri: büyük harita (harita-stili.ts) ve kartlardaki küçük SVG haritalar
 * (turkiye-haritasi.tsx) aynı görünsün diye tek yerde. Emre'nin seçtiği "Sade, denizler ve komşularla" yönü.
 * Deniz rengi Tailwind sınıflarında da yazılı (bg-[#d8e3e7]): sınıf adı derlenirken okunduğu için oradan alınamıyor.
 */
export const HARITA_ZEMINI = {
  deniz: "#d8e3e7",
  komsu: "#e6e3db",
  komsuSiniri: "#d6d1c4",
  kara: "#fdfcf9",
  ilSiniri: "#e3dfd4",
  bolgeSiniri: "#cfc8b7",
  ulkeSiniri: "#9a927f",
} as const;
