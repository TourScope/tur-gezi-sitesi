import { kategoriBul, type Kategori } from "@/data/yerler";

/**
 * Fotoğrafı olmayan yerler için kategori renginde sade bir çizim (tarif: "Görseli olmayan yerde kategori
 * renginde sade bir çizim"). Fotoğraflar lisansı netleşince eklenecek.
 */
export function YerCizimi({ kategori, className = "" }: { kategori: Kategori; className?: string }) {
  // Renk globals.css'teki kategori rengi (var(--color-kategori-*)): SVG'ye `color` olarak verilir, şekiller
  // currentColor ile boyanır.
  const renk = kategoriBul.get(kategori)?.renk ?? "var(--color-ink-soft)";
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className} style={{ color: renk }}>
      <rect width="320" height="180" fill="currentColor" opacity="0.14" />
      <circle cx="248" cy="52" r="20" fill="currentColor" opacity="0.35" />
      {kategori === "tarih" && (
        <g fill="currentColor" opacity="0.55">
          <rect x="70" y="150" width="180" height="10" />
          <rect x="78" y="62" width="164" height="12" />
          <polygon points="74,62 160,32 246,62" />
          {[92, 124, 156, 188, 220].map((x) => (
            <rect key={x} x={x} y="76" width="12" height="72" />
          ))}
        </g>
      )}
      {kategori === "doga" && (
        <g fill="currentColor">
          <polygon points="0,180 90,70 150,140 210,60 320,180" opacity="0.45" />
          <polygon points="0,180 60,120 120,180" opacity="0.6" />
          <polygon points="200,180 260,110 320,180" opacity="0.6" />
        </g>
      )}
      {kategori === "deniz" && (
        <g fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" opacity="0.55">
          <path d="M0 120 Q40 104 80 120 T160 120 T240 120 T320 120" />
          <path d="M0 146 Q40 130 80 146 T160 146 T240 146 T320 146" />
          <path d="M0 170 Q40 154 80 170 T160 170 T240 170 T320 170" />
        </g>
      )}
      {kategori === "inanc" && (
        <g fill="currentColor" opacity="0.55">
          <rect x="110" y="96" width="100" height="64" />
          <path d="M110 96 A50 50 0 0 1 210 96 Z" />
          <rect x="226" y="54" width="12" height="106" />
          <rect x="146" y="124" width="28" height="36" className="fill-white" opacity="0.6" />
        </g>
      )}
    </svg>
  );
}
