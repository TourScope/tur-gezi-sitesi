import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { YerTurKutusu } from "@/components/yerler/yer-tur-kutusu";
import { KategoriRozeti, UnescoRozeti } from "@/components/yerler/rozetler";
import { YerCizimi } from "@/components/yerler/yer-cizimi";
import { YerKarti } from "@/components/yerler/yer-karti";
import { turSayisi, yakindakiYerler, yerBul, yerler } from "@/data/yerler";

// Örnek yerlerin sayfaları önceden hazırlanır. Listede olmayan bir adres 404 sayfasına düşer.
export const dynamicParams = false;

export function generateStaticParams() {
  return yerler.map((yer) => ({ slug: yer.slug }));
}

export async function generateMetadata({ params }: PageProps<"/yerler/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const yer = yerBul.get(slug);
  if (!yer) return {};
  return { title: `${yer.ad}, ${yer.il}`, description: `${yer.ozet} Neden görülmeli, kısa tarihçe, ziyaret bilgileri ve buraya uğrayan turlar.` };
}

const tarihBicimi = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Bolum({ baslik, children }: { baslik: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-6">
      <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{baslik}</h2>
      <div className="mt-3 text-base leading-relaxed text-ink">{children}</div>
    </section>
  );
}

/** Bir gezilecek yerin sayfası: solda okunan bilgi, sağda sayfa kayarken yerinde duran "Buraya uğrayan turlar" kutusu. */
export default async function YerSayfasi({ params }: PageProps<"/yerler/[slug]">) {
  const { slug } = await params;
  const yer = yerBul.get(slug);
  if (!yer) notFound();

  const yakindakiler = yakindakiYerler(yer, 4);
  const turluEnYakin = turSayisi(yer.slug) === 0 ? yakindakiYerler(yer, 1, (y) => turSayisi(y.slug) > 0)[0] : undefined;
  const ilAdresi = `/yerler/?ara=${encodeURIComponent(yer.il)}`;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 md:px-6 md:pt-8">
      <nav aria-label="Yol gösterici" className="text-sm text-ink-soft">
        <Link href="/yerler/" className="font-medium text-brand hover:text-brand-strong sm:hidden">
          ‹ Gezilecek yerler
        </Link>
        <ol className="hidden items-center gap-2 sm:flex">
          <li>
            <Link href="/yerler/" className="font-medium text-brand hover:text-brand-strong">
              Gezilecek yerler
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li>
            <Link href={ilAdresi} className="font-medium text-brand hover:text-brand-strong">
              {yer.il}
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="text-ink">
            {yer.ad}
          </li>
        </ol>
      </nav>

      <header className="mt-4">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl">{yer.ad}</h1>
        <p className="mt-2 text-lg text-ink-soft">{yer.il}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {yer.kategoriler.map((k) => (
            <KategoriRozeti key={k} kategori={k} />
          ))}
          {yer.unesco && <UnescoRozeti />}
        </div>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
        {/* Görsel ve "Neden görülmeli": telefonda tur kutusu bunun hemen altına iner. */}
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <figure>
            <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-line bg-paper">
              <YerCizimi kategori={yer.kategoriler[0]} className="h-full w-full" />
            </div>
            <figcaption className="mt-2 text-xs text-ink-soft">
              Görsel: fotoğraf eklenene kadar örnek çizim. Fotoğraflar ya bizim ya da lisansı uygun ve kaynağı yazılı olacak.
            </figcaption>
          </figure>
          <section className="mt-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">Neden görülmeli</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink">{yer.neden}</p>
          </section>
        </div>

        <aside
          aria-labelledby="yer-turlari-basligi"
          className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
        >
          <YerTurKutusu yer={yer} turluEnYakin={turluEnYakin} yakindakiler={yakindakiler} />
        </aside>

        <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-2">
          <Bolum baslik="Kısa tarihçe">
            <p>{yer.tarihce}</p>
          </Bolum>

          <Bolum baslik="Ziyaret bilgileri">
            <dl className="grid gap-4 sm:grid-cols-[10rem_1fr]">
              <dt className="font-semibold">En iyi mevsim</dt>
              <dd>{yer.mevsim}</dd>
              <dt className="font-semibold">Saat ve giriş ücreti</dt>
              <dd>
                Değişebildiği için burada yazmıyoruz. Güncel bilgi için{" "}
                <a href={yer.resmi.url} target="_blank" rel="noopener" className="font-semibold text-brand underline hover:text-brand-strong">
                  {yer.resmi.ad}
                </a>{" "}
                sayfasına bak.
              </dd>
              <dt className="font-semibold">Son kontrol</dt>
              <dd>{tarihBicimi.format(new Date(`${yer.sonKontrol}T12:00:00Z`))}</dd>
            </dl>
          </Bolum>

          <Bolum baslik="Nasıl gidilir">
            <ul className="list-disc space-y-1.5 pl-5">
              {yer.ulasim.map((satir) => (
                <li key={satir}>{satir}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-ink-soft">Uzaklıklar yaklaşıktır; yola çıkmadan önce güncel yol durumuna bak.</p>
          </Bolum>
        </div>
      </div>

      <section aria-labelledby="yakindaki-yerler" className="mt-14">
        <h2 id="yakindaki-yerler" className="font-display text-2xl font-semibold tracking-tight text-ink">
          Yakındaki yerler
        </h2>
        <ul className="-mx-4 mt-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {yakindakiler.map((y) => (
            <li key={y.slug} className="w-64 shrink-0 snap-start sm:w-auto">
              <YerKarti yer={y} baslikDuzeyi="h3" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
