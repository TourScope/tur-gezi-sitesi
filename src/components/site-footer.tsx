import Link from "next/link";
import { Logo } from "@/components/logo";
import { site } from "@/lib/site";

const sutunlar = [
  {
    baslik: "Keşfet",
    baglantilar: [
      { href: "/turlar", label: "Turlar" },
      { href: "/yerler", label: "Gezilecek yerler" },
      { href: "/notlar", label: "Gezgin notları" },
    ],
  },
  {
    baslik: site.name,
    baglantilar: [
      { href: "/nasil-calisir", label: "Nasıl çalışır" },
      { href: "/acentalar", label: "Acentalar için" },
      { href: "/iletisim", label: "İletişim" },
    ],
  },
  {
    baslik: "Yasal",
    baglantilar: [
      { href: "/kullanim-sartlari", label: "Kullanım şartları" },
      { href: "/kvkk", label: "KVKK aydınlatma metni" },
      { href: "/cerezler", label: "Çerez politikası" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)] md:px-6">
        <div className="col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">
            {site.name}, Türkiye’deki turları karşılaştıran bağımsız bir rehberdir. Seyahat acentası değildir ve
            satış yapmaz; satın alma her zaman acentanın kendi sitesinde olur.
          </p>
        </div>
        {sutunlar.map((sutun) => (
          <div key={sutun.baslik}>
            <h2 className="text-sm font-semibold text-ink">{sutun.baslik}</h2>
            <ul className="mt-3 space-y-2">
              {sutun.baglantilar.map((baglanti) => (
                <li key={baglanti.href}>
                  <Link href={baglanti.href} className="text-sm text-ink-soft transition hover:text-brand">
                    {baglanti.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-ink-soft md:px-6">
          © 2026 {site.name} · Harita sınırları: Natural Earth
        </p>
      </div>
    </footer>
  );
}
