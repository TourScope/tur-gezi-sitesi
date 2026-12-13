/**
 * Kart ve kart içi kutu çerçeveleri. İç boşluk (p-5, p-6), yerleşim ve üstüne gelince değişen görünüm sona eklenir:
 * `className={`${KART} p-5`}`. Köşe kuralları: docs/TASARIM.md "Köşeler".
 */

/** Sayfadaki kart: yuvarlak köşe 16 px, ince çizgi, beyaz zemin. */
export const KART = "rounded-2xl border border-line bg-surface";

/** Kartın içindeki kutu ya da küçük panel: köşe 12 px. */
export const IC_KUTU = "rounded-xl border border-line bg-surface";
