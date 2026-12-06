import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BilgiBolumu, BilgiSayfasi } from "@/components/bilgi/bilgi-sayfasi";
import { IletisimKartlari, IletisimKartlariYedek } from "@/components/bilgi/iletisim-kartlari";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "İletişim",
  description: "Soru, yanlış bilgi bildirimi ya da acenta başvurusu için bize yazın.",
};

export default function IletisimSayfasi() {
  return (
    <BilgiSayfasi
      ust="İletişim"
      baslik="Ne hakkında yazmak istersin?"
      giris={<p>Konuyu seç; e-posta programın konu satırı ve kısa bir şablonla açılır.</p>}
    >
      <BilgiBolumu id="konular" baslik="Konular">
        <Suspense fallback={<IletisimKartlariYedek />}>
          <IletisimKartlari />
        </Suspense>
      </BilgiBolumu>

      <BilgiBolumu id="eposta" baslik="E-posta adresi">
        <p>E-posta programın açılmazsa adresi kopyalayıp yazabilirsin:</p>
        <p className="rounded-2xl border border-line bg-surface px-5 py-4 font-mono text-base text-ink select-all">
          {site.eposta}
        </p>
        {site.eposta.endsWith("@example.com") && (
          <p className="text-sm">Tasarım aşaması: bu adres yer tutucudur, alan adı alınınca gerçek adres gelecek.</p>
        )}
      </BilgiBolumu>

      <section aria-label="Notlar" className="space-y-3 rounded-2xl border border-line bg-surface px-5 py-4 text-sm leading-relaxed text-ink-soft">
        <p>
          <strong className="font-semibold text-ink">Tur satmayız.</strong> Rezervasyon, ödeme, iptal ve iade için turu
          satın aldığın acentaya yaz.
        </p>
        <p>
          Gönderdiğin e-postadaki kişisel verilerin nasıl işlendiği{" "}
          <Link href="/kvkk" className="font-semibold text-brand-strong underline">
            KVKK aydınlatma metninde
          </Link>{" "}
          anlatılır.
        </p>
      </section>
    </BilgiSayfasi>
  );
}
