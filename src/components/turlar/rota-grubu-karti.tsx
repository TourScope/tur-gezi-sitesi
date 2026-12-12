"use client";

import { useId, useRef } from "react";
import { TurkiyeHaritasi } from "@/components/harita/turkiye-haritasi";
import { KaydetDugmesi } from "@/components/turlar/kaydet-dugmesi";
import { AsagiIkonu, YonlendirIkonu } from "@/components/ikonlar";
import {
  AyrintilarBaglantisi,
  HerSeyDahilFiyat,
  kisaTarih,
  kontrolGunu,
  ReklamEtiketi,
  sonKontrol,
  yanlisBilgiAdresi,
  YanlisBilgiBaglantisi,
} from "@/components/turlar/tur-karti";
import { ulasimAdlari, type Tur, type Ulasim } from "@/data/turlar";
import { geceAraligi, tl } from "@/lib/bicim";
import { tahminiFiyatMi, type RotaGrubu } from "@/lib/tur-aramasi";

const ulasimKisa: Record<Ulasim, string> = { otobus: "Otobüs", ucak: "Uçak", tren: "Tren" };

type Props = {
  grup: RotaGrubu;
  acik: boolean;
  vurgulu: boolean;
  onAcKapat: (slug: string) => void;
  onVurgula: (slug: string | null) => void;
  onHaritadaGoster: (slug: string) => void;
};

/**
 * Gruplu listede bir rota: aynı rotayı yapan bütün acentaların turları tek kartta (docs/sayfalar/turlar.md, F1).
 * Kartta en uygun her şey dahil fiyat, acenta sayısı, gece aralığı ve en yakın kalkış; kart açılınca aynı yerde
 * aşağı doğru karşılaştırma tablosu (dar yerde alt alta satır kartları) gelir. Filtreler önce uygulandığı için
 * buradaki her rakam yalnızca filtreye uyan turlardan hesaplanır.
 */
export function RotaGrubuKarti({ grup, acik, vurgulu, onAcKapat, onVurgula, onHaritadaGoster }: Props) {
  const { rota, turlar } = grup;
  const panelId = useId();
  const dugmeRef = useRef<HTMLButtonElement>(null);
  // Turlar her şey dahil fiyata göre sıralı: ilki en uygunu, kartın büyük rakamı o.
  const enUygun = turlar[0];
  const [enAz, enCok] = grup.fiyatAraligi;
  const duraklar = rota.duraklar.map((d) => d.ad).join(" › ");

  return (
    <article
      onMouseEnter={() => onVurgula(rota.slug)}
      onMouseLeave={() => onVurgula(null)}
      onKeyDown={(olay) => {
        // Esc açık karşılaştırmayı kapatır, odak kartın düğmesine döner.
        if (olay.key === "Escape" && acik) {
          olay.preventDefault();
          onAcKapat(rota.slug);
          dugmeRef.current?.focus();
        }
      }}
      className={`overflow-hidden rounded-xl border bg-surface shadow-sm transition hover:shadow-lg ${
        vurgulu ? "border-ink" : "border-line"
      }`}
    >
      {/* Kartın üst kısmının tamamı açma düğmesine bağlı (düğmenin ::after katmanı); küçük harita ayrı düğme. */}
      <div className="relative">
        <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 p-2.5 sm:grid-cols-[9.5rem_minmax(0,1fr)_auto] sm:gap-x-4 sm:p-3">
          <button
            type="button"
            onClick={() => onHaritadaGoster(rota.slug)}
            aria-label={`${rota.ad} rotasını haritada göster`}
            className="relative z-10 row-span-2 aspect-[4/3] self-start overflow-hidden rounded-lg bg-[#d8e3e7] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <TurkiyeHaritasi
              baslik={`${rota.ad} rotası: ${rota.duraklar.map((d) => d.ad).join(", ")}`}
              rotalar={[{ id: rota.slug, duraklar: rota.duraklar.map((d) => d.konum) }]}
              boyut="kucuk"
              yakinlastir
              cevre
              className="h-full w-full"
            />
          </button>

          <div className="min-w-0 sm:col-start-2 sm:row-start-1">
            <h2 className="truncate text-base font-semibold leading-snug text-ink sm:text-lg">{rota.ad}</h2>
            <p className="hidden truncate text-xs text-ink-soft sm:block" title={duraklar}>
              {duraklar}
            </p>
          </div>

          {/* Kartın başında en uygun her şey dahil fiyat; tahminse "≈" ve "Tahmini" (tur kartıyla aynı dil). */}
          <div className="col-start-2 row-start-2 min-w-0 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:text-right">
            <p className="text-xl font-bold leading-tight tracking-tight text-ink sm:text-[1.4rem]">
              <HerSeyDahilFiyat tur={enUygun} />
              <span className="ml-1.5 text-sm font-normal text-ink-soft sm:hidden">kişi başı</span>
            </p>
            <p className="hidden text-xs leading-4 text-ink-soft sm:block">kişi başı, en uygun</p>
            <p className="text-xs leading-4 text-ink-soft">
              {tahminiFiyatMi(enUygun) ? "Tahmini, her şey dahil" : "Her şey dahil"}
              <span className="sm:hidden">, en uygun</span>
            </p>
          </div>

          <div className="col-span-2 row-start-3 mt-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-2 sm:mt-1">
            {/* Her bilgi kendi içinde bölünmez; satır yalnızca ayraçlarda kırılır. */}
            <p className="text-sm text-ink">
              <span className="whitespace-nowrap">
                <strong className="font-semibold">{grup.acentaSayisi} acenta</strong>, {turlar.length} tur
              </span>{" "}
              <Ayrac />{" "}
              <span className="whitespace-nowrap">{geceAraligi(grup.geceAraligi)}</span> <Ayrac />{" "}
              <span className="whitespace-nowrap">En yakın kalkış {kisaTarih(grup.enYakinKalkis)}</span>
            </p>
            <p className="truncate text-xs text-ink-soft">
              {turlar.length > 1 && (
                <>
                  {turlar.some(tahminiFiyatMi) ? "Yaklaşık " : ""}
                  {enAz === enCok ? tl(enAz) : `${tl(enAz)} – ${tl(enCok)}`}
                  {" · "}
                </>
              )}
              {grup.kalkislar.join(", ")} kalkışlı
            </p>
          </div>
        </div>

        <button
          ref={dugmeRef}
          type="button"
          aria-expanded={acik}
          aria-controls={panelId}
          onClick={() => onAcKapat(rota.slug)}
          onFocus={() => onVurgula(rota.slug)}
          onBlur={() => onVurgula(null)}
          className="flex w-full items-center justify-between gap-3 border-t border-line px-3 py-2.5 text-sm font-semibold text-brand transition after:absolute after:inset-0 hover:bg-brand-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
        >
          <span>
            <span className="sr-only">{rota.ad}: </span>
            {acik ? "Karşılaştırmayı kapat" : turlar.length > 1 ? `${turlar.length} turu karşılaştır` : "Turu gör"}
          </span>
          <AsagiIkonu className={`h-5 w-5 shrink-0 transition ${acik ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Açılan karşılaştırma. Kart genişse tablo, darsa (telefon, küçük dizüstü) alt alta satır kartları. */}
      <div id={panelId} hidden={!acik} className="@container border-t border-line">
        {acik && (
          <>
            <div className="hidden overflow-x-auto @min-[48rem]:block">
              <KarsilastirmaTablosu grup={grup} />
            </div>
            <div className="@min-[48rem]:hidden">
              <KarsilastirmaSatirlari grup={grup} />
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line bg-paper px-3 py-2 text-xs leading-relaxed text-ink-soft">
              <p className="min-w-0 flex-1 basis-80">
                Fiyatlar kişi başı, her şey dahil fiyata göre sıralı. ≈ işaretli rakamlara acentanın fiyatına dahil
                olmayan kalemler için bizim tahminimiz eklendi; fiyatı acentadan teyit et.
                {turlar.some((tur) => !tur.adres) && " Örnek veride acentaların sayfası yok; “İncele” şimdilik pasif."}
              </p>
              <YanlisBilgiBaglantisi
                href={yanlisBilgiAdresi({ rota: rota.slug })}
                neIcin={`${rota.ad} karşılaştırması`}
                className="ml-auto"
              />
            </div>
          </>
        )}
      </div>
    </article>
  );
}

function Ayrac() {
  return (
    <span aria-hidden="true" className="mx-0.5 text-line">
      |
    </span>
  );
}

/** En uygun her şey dahil fiyatlı satırlar (birden fazla tur varsa). */
function enUygunMu(grup: RotaGrubu, tur: Tur): boolean {
  return grup.turlar.length > 1 && tur.herSeyDahil === grup.fiyatAraligi[0];
}

function EnUygunEtiketi() {
  return (
    <span className="inline-block whitespace-nowrap rounded-full bg-brand px-2 py-px text-[11px] font-semibold leading-4 text-white">
      En uygun
    </span>
  );
}

/**
 * Turun acentanın sitesindeki sayfası. Satın alma her zaman orada olur. Ücretli ilanın bağlantısı "sponsored"
 * işaretlidir. Örnek veride sayfa olmadığı için düğme pasif görünür.
 */
function AcentaBaglantisi({ tur, kisa = false }: { tur: Tur; kisa?: boolean }) {
  const sinif =
    "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold transition";
  const yazi = kisa ? "İncele" : "Acentada incele";
  if (!tur.adres) {
    return (
      <span
        title="Örnek veri: acentanın sayfası yok"
        className={`${sinif} cursor-not-allowed border-dashed border-ink-soft/40 text-ink-soft`}
      >
        {yazi}
        <YonlendirIkonu className="h-3.5 w-3.5" />
        <span className="sr-only">: örnek veri, {tur.acenta} sayfası yok</span>
      </span>
    );
  }
  return (
    <a
      href={tur.adres}
      target="_blank"
      rel={tur.reklam ? "sponsored noopener" : "noopener"}
      className={`${sinif} border-brand text-brand hover:bg-brand hover:text-white`}
    >
      {yazi}
      <YonlendirIkonu className="h-3.5 w-3.5" />
      <span className="sr-only">
        : {tur.acenta}
        {kisa ? ", acentanın sitesinde" : ""} (yeni sekmede açılır)
      </span>
    </a>
  );
}

/** Geniş kartta karşılaştırma tablosu: sütunlar tarifteki sırayla, satırlar her şey dahil fiyata göre. */
function KarsilastirmaTablosu({ grup }: { grup: RotaGrubu }) {
  const hucre = "px-2 py-2.5";
  return (
    <table className="w-full text-left text-sm text-ink">
      <caption className="sr-only">
        {grup.rota.ad}: {grup.turlar.length} tur, kişi başı her şey dahil fiyata göre sıralı, en uygunu en üstte
      </caption>
      <thead className="bg-paper text-xs text-ink-soft">
        <tr className="align-bottom">
          <th scope="col" className="py-2 pl-3 pr-2 font-semibold">
            Acenta
          </th>
          <th scope="col" className="px-2 py-2 font-semibold">
            Gece
          </th>
          <th scope="col" className="px-2 py-2 font-semibold">
            Kalkış
          </th>
          <th scope="col" className="px-2 py-2 font-semibold">
            Ulaşım
          </th>
          <th scope="col" className="px-2 py-2 text-right font-semibold">
            Acentanın fiyatı
          </th>
          <th scope="col" className="px-2 py-2 text-right font-semibold">
            Her şey dahil
          </th>
          <th scope="col" className="px-2 py-2 font-semibold">
            Sıradaki kalkış
          </th>
          <th scope="col" className="px-2 py-2 font-semibold">
            Son kontrol
          </th>
          <th scope="col" className="py-2 pl-2 pr-3">
            <span className="sr-only">Kaydet ve acentanın sayfası</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {grup.turlar.map((tur) => (
          <tr key={tur.id} className="align-top">
            <th scope="row" className="min-w-[7.5rem] py-2.5 pl-3 pr-2 font-normal">
              <span className="font-semibold">{tur.acenta}</span>
              {tur.reklam && <ReklamEtiketi />}
              <span className="mt-0.5 block text-xs text-ink-soft">{tur.ad}</span>
              <AyrintilarBaglantisi tur={tur} className="text-xs" />
            </th>
            <td className={`${hucre} tabular-nums`}>{tur.gece}</td>
            <td className={`${hucre} whitespace-nowrap`}>{tur.kalkis}</td>
            <td className={`${hucre} whitespace-nowrap`}>{ulasimKisa[tur.ulasim]}</td>
            <td className={`${hucre} whitespace-nowrap text-right tabular-nums`}>{tl(tur.fiyat)}</td>
            <td className={`${hucre} whitespace-nowrap text-right font-bold tabular-nums`}>
              <HerSeyDahilFiyat tur={tur} />
              {enUygunMu(grup, tur) && (
                <span className="mt-1 block">
                  <EnUygunEtiketi />
                </span>
              )}
            </td>
            <td className={`${hucre} whitespace-nowrap`}>{kisaTarih(tur.tarihler[0])}</td>
            <td className={`${hucre} whitespace-nowrap text-xs leading-5 text-ink-soft`}>{kontrolGunu(tur.sonKontrol)}</td>
            <td className="py-2 pl-2 pr-3 text-right">
              <div className="flex items-center justify-end gap-1">
                <KaydetDugmesi tur={tur} bicim="satir" />
                <AcentaBaglantisi tur={tur} kisa />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Dar kartta (telefon, küçük dizüstü) tablo yerine alt alta küçük satır kartları; içerik tabloyla aynı. */
function KarsilastirmaSatirlari({ grup }: { grup: RotaGrubu }) {
  return (
    <ul aria-label={`${grup.rota.ad}: her şey dahil fiyata göre sıralı turlar`} className="divide-y divide-line">
      {grup.turlar.map((tur) => (
        <li key={tur.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 px-3 py-3">
          <p className="min-w-0 text-sm font-semibold text-ink">
            {tur.acenta}
            {tur.reklam && <ReklamEtiketi />}
            {enUygunMu(grup, tur) && (
              <>
                {" "}
                <span className="ml-0.5 align-[1px]">
                  <EnUygunEtiketi />
                </span>
              </>
            )}
          </p>
          <p className="text-right text-base font-bold leading-tight text-ink">
            <HerSeyDahilFiyat tur={tur} />
          </p>
          <p className="min-w-0 truncate text-xs text-ink-soft">{tur.ad}</p>
          <p className="text-right text-xs text-ink-soft">
            {tahminiFiyatMi(tur) ? (
              <>
                Acentanın fiyatı <span className="font-semibold text-ink">{tl(tur.fiyat)}</span>
              </>
            ) : (
              "Her şey dahil"
            )}
          </p>
          <p className="col-span-2 mt-1 text-sm text-ink">
            {tur.gece} gece · {tur.kalkis} kalkışlı · {ulasimAdlari[tur.ulasim]} ·{" "}
            <span className="whitespace-nowrap">Sıradaki kalkış {kisaTarih(tur.tarihler[0])}</span>
          </p>
          <p className="col-span-2 text-[11px] text-ink-soft">{sonKontrol(tur.sonKontrol)}</p>
          <div className="col-span-2 mt-1.5 flex items-center justify-between gap-3">
            <AyrintilarBaglantisi tur={tur} className="text-xs" />
            <div className="flex items-center gap-1.5">
              <KaydetDugmesi tur={tur} bicim="satir" />
              <AcentaBaglantisi tur={tur} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
