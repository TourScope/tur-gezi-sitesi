"use client";

import { useSearchParams } from "next/navigation";
import { rotalar, temaAdlari, type Tema } from "@/data/rotalar";
import { tl } from "@/lib/bicim";

/**
 * Ana sayfadaki aramadan ya da rota kartlarından gelen değerleri okunur hale getirip gösterir.
 * Site statik olduğu için adres satırındaki değerler tarayıcıda okunur.
 */
export function GelenArama() {
  const parametreler = useSearchParams();
  const oku = (anahtar: string) => parametreler.get(anahtar)?.trim() || undefined;

  const satirlar: { etiket: string; deger: string }[] = [];

  const rota = rotalar.find((r) => r.slug === oku("rota"));
  if (rota) satirlar.push({ etiket: "Rota", deger: rota.ad });

  const nereye = oku("nereye");
  if (nereye) satirlar.push({ etiket: "Nereye", deger: nereye });

  const butce = Number(oku("butce"));
  if (butce > 0) satirlar.push({ etiket: "Bütçe", deger: `${tl(butce)}’ye kadar` });

  const tema = oku("tema");
  if (tema && tema in temaAdlari) satirlar.push({ etiket: "Neyi seversin", deger: temaAdlari[tema as Tema] });

  if (satirlar.length === 0) return null;

  return (
    <div className="mt-6 rounded-2xl border border-brand/30 bg-brand-soft p-5 text-sm text-ink">
      <p className="font-semibold">Aramandan gelenler (bu sayfa hazır olunca bunlara göre süzülecek):</p>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        {satirlar.map((satir) => (
          <div key={satir.etiket} className="contents">
            <dt className="text-ink-soft">{satir.etiket}</dt>
            <dd className="font-medium">{satir.deger}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
