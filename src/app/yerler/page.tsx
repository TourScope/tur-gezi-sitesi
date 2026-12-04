import type { Metadata } from "next";
import Link from "next/link";
import { SiradakiSayfa } from "@/components/siradaki-sayfa";
import { yerler } from "@/data/yerler";

export const metadata: Metadata = { title: "Gezilecek yerler" };

export default function YerlerSayfasi() {
  return (
    <SiradakiSayfa
      baslik="Gezilecek yerler"
      aciklama="Türkiye haritasında gezilecek yerler. Birine tıklayınca kısa tarihçesi, en iyi mevsimi ve oraya uğrayan turlar açılacak."
      planlananlar={[
        "Tam ekran harita; yerler kategoriye göre renkli noktalar (tarih, doğa, deniz, inanç)",
        "Bir yere tıklayınca yandan açılan kısa bilgi kartı",
        "İl ve kategoriye göre süzme, adla arama",
        "Her yer için “Buraya uğrayan turlar” bağlantısı",
      ]}
    >
      <div className="mt-6 rounded-2xl border border-line bg-surface p-5">
        <p className="text-sm font-semibold text-ink">Şimdilik örnek yerler:</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {yerler.map((yer) => (
            <li key={yer.slug}>
              <Link href={`/yerler/${yer.slug}`} className="text-sm font-medium text-brand hover:text-brand-strong">
                {yer.ad}
              </Link>
              <span className="text-sm text-ink-soft"> · {yer.il}</span>
            </li>
          ))}
        </ul>
      </div>
    </SiradakiSayfa>
  );
}
