import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TurIcerigi } from "@/components/tur-sayfasi/tur-icerigi";
import { TurlaraDon } from "@/components/tur-sayfasi/turlara-don";
import { turlar } from "@/data/turlar";
import { tl } from "@/lib/bicim";
import { bugunuBul, tahminiFiyatMi } from "@/lib/tur-aramasi";
import { rotaBul, turBul, turOzeti } from "@/lib/tur-sayfasi";

// Örnek turların sayfaları önceden hazırlanır. Listede olmayan bir adres 404 sayfasına düşer.
export const dynamicParams = false;

export function generateStaticParams() {
  return turlar.map((tur) => ({ tur: tur.id }));
}

export async function generateMetadata({ params }: PageProps<"/turlar/[tur]">): Promise<Metadata> {
  const { tur: id } = await params;
  const tur = turBul.get(id);
  if (!tur) return {};
  return {
    title: `${tur.ad}, ${tur.acenta}`,
    description: `${turOzeti(tur).join(" ")} Her şey dahil ${tahminiFiyatMi(tur) ? "yaklaşık " : ""}${tl(tur.herSeyDahil)}, kişi başı. Satış acentanın sitesinde.`,
  };
}

/**
 * Bir turun kendi adresindeki sayfası (docs/sayfalar/tur-detay.md). İçerik `TurIcerigi`nde; Turlar'da karta ya da
 * "Ayrıntılar"a tıklayınca geniş ekranda aynı içerik haritanın üstünde pencerede açılır (`tur-penceresi.tsx`).
 */
export default async function TurSayfasi({ params }: PageProps<"/turlar/[tur]">) {
  const { tur: id } = await params;
  const tur = turBul.get(id);
  const rota = tur ? rotaBul.get(tur.rota) : undefined;
  if (!tur || !rota) notFound();

  return (
    <TurIcerigi
      tur={tur}
      rota={rota}
      // Statik site her gece yeniden hazırlanır: "bugün" önce sitenin hazırlandığı gün, tarayıcıda ziyaretçinin bugünü.
      bugun={bugunuBul()}
      geri={
        <nav aria-label="Yol gösterici" className="text-sm">
          <TurlaraDon rota={rota.slug} rotaAdi={rota.ad} />
        </nav>
      }
    />
  );
}
