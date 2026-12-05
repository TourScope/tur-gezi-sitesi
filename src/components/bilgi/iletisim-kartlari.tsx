"use client";

import { useSearchParams } from "next/navigation";
import { rotalar } from "@/data/rotalar";
import { turlar } from "@/data/turlar";
import { site } from "@/lib/site";

type Konu = "genel" | "yanlis-bilgi" | "acenta";

const konular: { id: Konu; baslik: string; metin: string; konuSatiri: string; sablon: string }[] = [
  {
    id: "genel",
    baslik: "Soru ya da öneri",
    metin: "Siteyle ilgili bir sorunuz, öneriniz ya da fark ettiğiniz bir hata varsa.",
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
 * &tur=<tur-id> de varsa "Yanlış bilgi" e-postasına turun adı ve acentası yazılır.
 * JS çalışmazsa kartlar vurgusuz görünür, bağlantılar yine çalışır.
 */
export function IletisimKartlari() {
  const parametreler = useSearchParams();
  const secili = parametreler.get("konu");
  // TODO: #19 eklenince src/lib/tur-aramasi.ts içindeki bildirilenTur() kullanılacak.
  const tur = turlar.find((t) => t.id === parametreler.get("tur"));
  const rota = tur ? undefined : rotalar.find((r) => r.slug === parametreler.get("rota"));

  return (
    <ul className="space-y-3">
      {konular.map((konu) => {
        const vurgulu = konu.id === secili;
        let { konuSatiri, sablon } = konu;
        if (konu.id === "yanlis-bilgi" && tur) {
          konuSatiri = `Yanlış bilgi: ${tur.ad} (${tur.acenta})`;
          sablon = `Tur: ${tur.ad}, ${tur.acenta} (kimlik: ${tur.id})\nSayfa: ${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/turlar/?rota=${tur.rota}\n\nNe yanlış:\nDoğrusu ne (kaynağıyla):\n`;
        }
        if (konu.id === "yanlis-bilgi" && rota) {
          konuSatiri = `Yanlış bilgi: ${rota.ad} turları`;
          sablon = `Rota: ${rota.ad}\nSayfa: ${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/turlar/?rota=${rota.slug}\n\nHangi tur ya da acenta:\nNe yanlış:\nDoğrusu ne (kaynağıyla):\n`;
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
              {vurgulu && tur && konu.id === "yanlis-bilgi" && (
                <span className="mt-2 block text-sm text-ink">
                  Bildirilen tur: <strong className="font-semibold">{tur.ad}</strong>, {tur.acenta}
                </span>
              )}
              {vurgulu && rota && konu.id === "yanlis-bilgi" && (
                <span className="mt-2 block text-sm text-ink">
                  Bildirilen rota: <strong className="font-semibold">{rota.ad}</strong>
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
            className="block rounded-2xl border border-line bg-surface p-5 transition hover:border-ink"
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
