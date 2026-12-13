import type { Metadata } from "next";
import { BilgiBolumu, BilgiSayfasi } from "@/components/bilgi/bilgi-sayfasi";
import { TaslakNotu } from "@/components/bilgi/hukuki-sayfa";
import { site } from "@/lib/site";
import { KART } from "@/components/ui/kart";

export const metadata: Metadata = { title: "Çerez politikası" };

/** src/lib/kayitlar.ts içindeki anahtar adıyla aynı olmalı. */
const KAYIT_ANAHTARI = "kayitli-turlar";

const satirlar = [
  { ad: KAYIT_ANAHTARI, neIcin: "Kaydettiğin turları hatırlamak", nerede: "Tarayıcının yerel deposu", sure: "Sen silene kadar" },
  {
    ad: "GoatCounter (planlanan)",
    neIcin: "Sayfa görüntülemelerini saymak",
    nerede: "Sayacın sunucusu; çerez yok",
    sure: "Hizmetin kendi saklama süresi",
  },
];

export default function CerezlerSayfasi() {
  return (
    <BilgiSayfasi ust="Yasal" baslik="Çerez politikası" giris={<TaslakNotu sonGuncelleme="2026-12-06" />}>
      <BilgiBolumu id="cerez-yok" baslik="Çerez kullanmıyoruz">
        <p>
          {site.name} çerez kullanmaz. Onay gerektiren bir çerez ya da izleme olmadığı için sitede çerez onay bandı da
          yoktur.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="kaydedilen-turlar" baslik="Kaydedilen turlar (tarayıcının yerel deposu)">
        <p>
          “Kaydet” ile kaydettiğin turların kimlikleri yalnızca senin tarayıcında, yerel depoda (
          <code className="rounded bg-surface px-1 text-sm text-ink">localStorage</code>, anahtar adı{" "}
          <code className="rounded bg-surface px-1 text-sm text-ink">{KAYIT_ANAHTARI}</code>) tutulur. Kişisel veri
          içermez ve hiçbir sunucuya gönderilmez.
        </p>
        <p>
          Kaydedilen turlar sayfasındaki “Listeyi temizle” düğmesiyle ya da tarayıcının site verilerini silerek
          kaldırabilirsin. Senin istediğin bir işlev olduğu için ayrıca onay gerektirmez.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="planlanan" baslik="Kullanmayı planladığımız: ziyaretçi sayacı">
        <p>
          Sayfa görüntülemelerini saymak için çerez kullanmayan bir sayaç (GoatCounter) eklemeyi planlıyoruz. Çerez
          bırakmaz; sayım sırasında IP adresin ve tarayıcı bilgin sayacın sunucusunda işlenir. Sayaç henüz siteye
          eklenmedi.
        </p>
      </BilgiBolumu>

      <BilgiBolumu id="tablo" baslik="Özet">
        <div className={`${KART} overflow-x-auto`} tabIndex={0} aria-label="Özet tablo">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="border-b border-line text-ink">
              <tr>
                {["Ad", "Ne için", "Nerede tutulur", "Ne kadar süre"].map((b) => (
                  <th key={b} scope="col" className="px-4 py-3 font-semibold">
                    {b}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {satirlar.map((s) => (
                <tr key={s.ad}>
                  <th scope="row" className="px-4 py-3 font-semibold text-ink">
                    {s.ad}
                  </th>
                  <td className="px-4 py-3">{s.neIcin}</td>
                  <td className="px-4 py-3">{s.nerede}</td>
                  <td className="px-4 py-3">{s.sure}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </BilgiBolumu>
    </BilgiSayfasi>
  );
}
