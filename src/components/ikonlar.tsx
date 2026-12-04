// Sitede kullanılan küçük çizgi ikonlar. Hepsi metin rengini alır (currentColor).
import type { SVGProps } from "react";

type IkonProps = SVGProps<SVGSVGElement>;

function Ikon({ children, ...props }: IkonProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function AraIkonu(props: IkonProps) {
  return (
    <Ikon {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </Ikon>
  );
}

export function TikIkonu(props: IkonProps) {
  return (
    <Ikon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Ikon>
  );
}

export function CarpiIkonu(props: IkonProps) {
  return (
    <Ikon {...props}>
      <path d="M7 7l10 10M17 7 7 17" />
    </Ikon>
  );
}

export function KalkanIkonu(props: IkonProps) {
  return (
    <Ikon {...props}>
      <path d="M12 3.5 19 6v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6l7-2.5Z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </Ikon>
  );
}

export function FisIkonu(props: IkonProps) {
  return (
    <Ikon {...props}>
      <path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2v-17Z" />
      <path d="M9 8.5h6M9 12h6M9 15.5h3.5" />
    </Ikon>
  );
}

export function SaatIkonu(props: IkonProps) {
  return (
    <Ikon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Ikon>
  );
}

export function YonlendirIkonu(props: IkonProps) {
  return (
    <Ikon {...props}>
      <path d="M13.5 5.5H18.5V10.5" />
      <path d="M18.5 5.5 11 13" />
      <path d="M17 13.5V18a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V8.5A1.5 1.5 0 0 1 6 7h4.5" />
    </Ikon>
  );
}

export function KonumIkonu(props: IkonProps) {
  return (
    <Ikon {...props}>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </Ikon>
  );
}

export function OkIkonu(props: IkonProps) {
  return (
    <Ikon {...props}>
      <path d="M5 12h13M13 6.5 18.5 12 13 17.5" />
    </Ikon>
  );
}

export function AsagiIkonu(props: IkonProps) {
  return (
    <Ikon {...props}>
      <path d="m7 10 5 5 5-5" />
    </Ikon>
  );
}
