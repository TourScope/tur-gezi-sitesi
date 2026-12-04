import { TURKIYE_PATH } from "@/lib/turkiye-harita";

/**
 * Türkiye sınırını sayfaya bir kez koyar. Sayfadaki bütün küçük ve büyük haritalar
 * bu çizimi <use href="#turkiye-sinir" /> ile tekrar kullanır, sayfa hafif kalır.
 */
export function TurkiyeSprite() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
      <defs>
        <path id="turkiye-sinir" d={TURKIYE_PATH} vectorEffect="non-scaling-stroke" />
      </defs>
    </svg>
  );
}
