// Hukuki sayfaların (/cerezler, /kvkk, /kullanim-sartlari) ortak parçaları. Tarif: docs/sayfalar/hukuki-sayfalar.md.
import { site } from "@/lib/site";

const tarihBicimi = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Avukat onayı gelene kadar üç sayfanın en üstünde durur. */
export function TaslakNotu({ sonGuncelleme }: { sonGuncelleme: string }) {
  return (
    <>
      <p role="note" className="rounded-xl border border-uyari-cizgi bg-uyari-zemin px-4 py-3 text-sm font-medium text-ink">
        Bu metin taslaktır ve yayından önce hukukçu tarafından gözden geçirilecektir.
      </p>
      <p className="mt-3 text-sm">Son güncelleme: {tarihBicimi.format(new Date(`${sonGuncelleme}T12:00:00Z`))}</p>
    </>
  );
}

/** Veri sorumlusu kararlaştırılana kadar görünür yer tutucu; bilgi uydurulmaz. */
export function VeriSorumlusu() {
  return site.veriSorumlusu ? (
    <>{site.veriSorumlusu}</>
  ) : (
    <mark className="rounded bg-uyari-vurgu px-1 font-semibold text-ink">[Veri sorumlusu: karar bekliyor]</mark>
  );
}

export function Eposta() {
  return (
    <a href={`mailto:${site.eposta}`} className="font-semibold text-brand-strong underline">
      {site.eposta}
    </a>
  );
}
