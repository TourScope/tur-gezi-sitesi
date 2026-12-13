"use client";

import { useSearchParams } from "next/navigation";
import { bildirilenTur } from "@/lib/tur-aramasi";
import { site } from "@/lib/site";
import { KART } from "@/components/ui/kart";

type Konu = "genel" | "yanlis-bilgi" | "acenta";

const konular: { id: Konu; baslik: string; metin: string; konuSatiri: string; sablon: string }[] = [
  {
    id: "genel",
    baslik: "Soru ya da öneri",
    metin: "Siteyle ilgili bir sorun, önerin ya da fark ettiğin bir hata varsa.",
    konuSatiri: "Soru / öneri",
    sablon: "Merhaba,\n\n",
  },
  {
    id: "yanlis-bilgi",
    baslik: "Yanlış bilgi bildir",
    metin: "Bir turun ya da yerin fiyatı, tarihi veya fiyata dahil olanları yanlışsa.",
    konuSatiri: "Yanlış bilgi",
    sablon: "Hangi tur ya da yer:\nNe yanlış:\nDoğrusu ne (kaynağıyla):\n",
  },
  {
    id: "acenta",
    baslik: "Acenta başvurusu",
    metin: "İlanınızı sahiplenmek, güncellemek ya da kaldırmak için.",
    konuSatiri: "Acenta başvurusu",
    sablon: "Unvan:\nBakanlık belge numarası:\nWeb sitesi:\nİsteğiniz (sahiplenme / güncelleme / kaldırma):\n",
  },
];

function mailto(konuSatiri: string, govde: string): string {
  return `mailto:${site.eposta}?subject=${encodeURIComponent(`${site.name}: ${konuSatiri}`)}&body=${encodeURIComponent(govde)}`;
}

/**
 * Üç konu kartı. Adreste ?konu=yanlis-bilgi ya da ?konu=acenta varsa o kart vurgulanır;
 * &tur=<tur-id> ya da &rota=<slug> de varsa e-postaya turun (ya da rotanın) adı ve sayfası yazılır.
 * JS çalışmazsa kartlar vurgusuz görünür, bağlantılar yine çalışır.
 */
export function IletisimKartlari() {
  const parametreler = useSearchParams();
  const secili = parametreler.get("konu");
  const bildirilen = bildirilenTur(new URLSearchParams(parametreler.toString()));
  const adres = (yol: string) => `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${yol}`;
  const baslik = bildirilen ? (bildirilen.tur ? `${bildirilen.tur} (${bildirilen.acenta})` : `${bildirilen.rota} turları`) : null;

  return (
    <ul className="space-y-3">
      {konular.map((konu) => {
        const vurgulu = konu.id === secili;
        let { konuSatiri, sablon } = konu;
        if (bildirilen && baslik && konu.id === "yanlis-bilgi") {
          konuSatiri = `Yanlış bilgi: ${baslik}`;
          sablon = `${bildirilen.tur ? "Tur" : "Rota"}: ${baslik}\nSayfa: ${adres(bildirilen.sayfa)}\n\n${bildirilen.tur ? "" : "Hangi tur ya da acenta:\n"}Ne yanlış:\nDoğrusu ne (kaynağıyla):\n`;
        }
        if (bildirilen?.tur && konu.id === "acenta") {
          konuSatiri = `Acenta başvurusu: ${baslik}`;
          sablon = `İlan: ${baslik}\nSayfa: ${adres(bildirilen.sayfa)}\n\n${konu.sablon}`;
        }
        return (
          <li key={konu.id}>
            <a
              href={mailto(konuSatiri, sablon)}
              aria-current={vurgulu ? "true" : undefined}
              className={`block rounded-2xl border p-5 transition hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                vurgulu ? "border-brand-strong bg-brand-soft ring-1 ring-brand-strong" : "border-line bg-surface"
              }`}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="font-semibold text-ink">{konu.baslik}</span>
                <span className="shrink-0 text-sm font-semibold text-brand-strong">E-posta yaz</span>
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{konu.metin}</span>
              {vurgulu && baslik && (konu.id === "yanlis-bilgi" || (konu.id === "acenta" && bildirilen?.tur)) && (
                <span className="mt-2 block text-sm text-ink">
                  {bildirilen?.tur ? "İlan" : "Rota"}: <strong className="font-semibold">{baslik}</strong>
                </span>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Sunucuda (ve JS gelene kadar) gösterilen vurgusuz hali. */
export function IletisimKartlariYedek() {
  return (
    <ul className="space-y-3">
      {konular.map((konu) => (
        <li key={konu.id}>
          <a
            href={mailto(konu.konuSatiri, konu.sablon)}
            className={`${KART} block p-5 transition hover:border-ink`}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="font-semibold text-ink">{konu.baslik}</span>
              <span className="shrink-0 text-sm font-semibold text-brand-strong">E-posta yaz</span>
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{konu.metin}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
