import type { Metadata } from "next";
import { Suspense } from "react";
import { SiradakiSayfa } from "@/components/siradaki-sayfa";
import { rotalar, temaAdlari, type Tema } from "@/data/rotalar";
import { tl } from "@/lib/bicim";

export const metadata: Metadata = { title: "Turlar" };

type Parametreler = Record<string, string | string[] | undefined>;

/** Ana sayfadaki aramadan ya da rota kartlarından gelen değerleri okunur hale getirir. */
function aramaOzeti(parametreler: Parametreler) {
  const oku = (anahtar: string) => {
    const deger = parametreler[anahtar];
    return typeof deger === "string" && deger.trim() !== "" ? deger.trim() : undefined;
  };

  const satirlar: { etiket: string; deger: string }[] = [];

  const rota = rotalar.find((r) => r.slug === oku("rota"));
  if (rota) satirlar.push({ etiket: "Rota", deger: rota.ad });

  const nereye = oku("nereye");
  if (nereye) satirlar.push({ etiket: "Nereye", deger: nereye });

  const butce = Number(oku("butce"));
  if (butce > 0) satirlar.push({ etiket: "Bütçe", deger: `${tl(butce)}’ye kadar` });

  const tema = oku("tema");
  if (tema && tema in temaAdlari) satirlar.push({ etiket: "Neyi seversin", deger: temaAdlari[tema as Tema] });

  return satirlar;
}

/** Adres satırındaki arama değerleri yalnızca istek anında bilinir; bu yüzden Suspense içinde okunur. */
async function GelenArama({ searchParams }: Pick<PageProps<"/turlar">, "searchParams">) {
  const arama = aramaOzeti(await searchParams);
  if (arama.length === 0) return null;

  return (
    <div className="mt-6 rounded-2xl border border-brand/30 bg-brand-soft p-5 text-sm text-ink">
      <p className="font-semibold">Aramandan gelenler (bu sayfa hazır olunca bunlara göre süzülecek):</p>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        {arama.map((satir) => (
          <div key={satir.etiket} className="contents">
            <dt className="text-ink-soft">{satir.etiket}</dt>
            <dd className="font-medium">{satir.deger}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function TurlarSayfasi({ searchParams }: PageProps<"/turlar">) {
  return (
    <SiradakiSayfa
      baslik="Turlar"
      aciklama="Solda tur kartları, sağda harita. Haritayı kaydırdıkça liste de değişecek."
      planlananlar={[
        "Solda tur kartları, sağda rotaların çizildiği gerçek harita (yakınlaştırılabilir)",
        "Filtreler: kalkış şehri, tarih, gece sayısı, bütçe, tema, fiyata dahil olanlar",
        "Sıralama: her şey dahil tahmini fiyat, başlangıç fiyatı, süre",
        "Aynı rotadaki turları yan yana koyan karşılaştırma tablosu",
        "Telefonda harita ile liste arasında tek düğmeyle geçiş",
      ]}
    >
      <Suspense fallback={null}>
        <GelenArama searchParams={searchParams} />
      </Suspense>
    </SiradakiSayfa>
  );
}
