import { cssRengi } from "@/lib/tasarim-renkleri";

/**
 * Büyük haritaların (harita-stili.ts) zemin renkleri. Değerler src/app/globals.css'teki `--color-harita-*`
 * renklerinden çalışırken okunur; kartlardaki küçük SVG haritalar (turkiye-haritasi.tsx) aynı renkleri
 * `fill-harita-*` sınıflarıyla alır. Emre'nin seçtiği "Sade, denizler ve komşularla" yönü.
 */
export function haritaZemini() {
  return {
    deniz: cssRengi("harita-deniz"),
    komsu: cssRengi("harita-komsu"),
    komsuSiniri: cssRengi("harita-komsu-siniri"),
    kara: cssRengi("harita-kara"),
    ilSiniri: cssRengi("harita-il-siniri"),
    bolgeSiniri: cssRengi("harita-bolge-siniri"),
    ulkeSiniri: cssRengi("harita-ulke-siniri"),
  };
}
