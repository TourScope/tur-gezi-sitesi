import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiradakiSayfa } from "@/components/siradaki-sayfa";
import { yerler } from "@/data/yerler";

// Örnek yerlerin sayfaları önceden hazırlanır. Listede olmayan bir adres 404 sayfasına düşer.
export const dynamicParams = false;

export function generateStaticParams() {
  return yerler.map((yer) => ({ slug: yer.slug }));
}

export async function generateMetadata({ params }: PageProps<"/yerler/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const yer = yerler.find((y) => y.slug === slug);
  return { title: yer?.ad };
}

export default async function YerSayfasi({ params }: PageProps<"/yerler/[slug]">) {
  const { slug } = await params;
  const yer = yerler.find((y) => y.slug === slug);
  if (!yer) notFound();

  return (
    <SiradakiSayfa
      baslik={yer.ad}
      aciklama={`${yer.il}. ${yer.ozet}`}
      planlananlar={[
        "Kısa tarihçe ve neden görülmeli",
        "En iyi mevsim, ziyaret saatleri ve giriş ücreti (resmi kaynağa bağlantıyla)",
        "Nasıl gidilir: en yakın havalimanı, otogar ve yol",
        `Buraya uğrayan turlar (örnekte ${yer.turSayisi} tur)`,
        "Yakındaki diğer yerler ve gezgin notları",
      ]}
    />
  );
}
