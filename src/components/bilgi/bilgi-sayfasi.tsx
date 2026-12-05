// Bilgi sayfalarının (Nasıl çalışır, Acentalar için, İletişim) ortak kalıbı: ortada tek sütun,
// en fazla 720 px; telefonda aynı sıra. Tarif: docs/sayfalar/nasil-calisir.md, "Ortak kalıp".

type SayfaProps = {
  ust: string;
  baslik: string;
  giris: React.ReactNode;
  children: React.ReactNode;
};

export function BilgiSayfasi({ ust, baslik, giris, children }: SayfaProps) {
  return (
    <article className="mx-auto max-w-[720px] px-4 py-12 md:px-6 md:py-20">
      <header>
        <p className="text-sm font-semibold text-brand-strong">{ust}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl">{baslik}</h1>
        <div className="mt-4 text-lg leading-relaxed text-ink-soft">{giris}</div>
      </header>
      <div className="mt-12 space-y-14">{children}</div>
    </article>
  );
}

type BolumProps = {
  id: string;
  baslik: string;
  children: React.ReactNode;
};

export function BilgiBolumu({ id, baslik, children }: BolumProps) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="scroll-mt-24 font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
        {baslik}
      </h2>
      <div className="mt-4 space-y-4 leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}
