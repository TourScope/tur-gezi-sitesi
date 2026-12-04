// polylabel paketi kendi tür tanımıyla gelmiyor; sitede kullanılan kısmı burada tanımlı.
declare module "polylabel" {
  /** Çokgenin içinde yazı koymaya en uygun nokta; `distance` o noktanın en yakın kenara uzaklığı. */
  export default function polylabel(
    polygon: number[][][],
    precision?: number,
    debug?: boolean,
  ): [number, number] & { distance: number };
}
