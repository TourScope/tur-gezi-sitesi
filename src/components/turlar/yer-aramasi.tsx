"use client";

import { useId, useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { AraIkonu, CarpiIkonu } from "@/components/ikonlar";
import { onerileriBul, sadelestir, type Oneri } from "@/lib/tur-aramasi";

const TUR_ADLARI: Record<Oneri["tur"], string> = { il: "İl", bolge: "Bölge", rota: "Rota", yer: "Yer" };

type Props = {
  deger: string;
  onDegistir: (deger: string) => void;
  onSec: (oneri: Oneri) => void;
  /** Öneri seçmeden aramaya basılınca. */
  onGonder: (metin: string) => void;
  onTemizle?: () => void;
  /** Ana sayfadaki büyük arama kutusu. */
  buyuk?: boolean;
  placeholder?: string;
  className?: string;
  /** Verilirse form JavaScript olmadan da bu adrese gider (`nereye` değeriyle). */
  action?: string;
};

/** Yazılan metnin öneride geçen kısmını kalın yazar. */
function Vurgulu({ metin, aranan }: { metin: string; aranan: string }) {
  const sade = sadelestir(metin);
  const parca = sadelestir(aranan);
  const yer = parca ? sade.indexOf(parca) : -1;
  // Sadeleştirme harf sayısını değiştirmediği sürece aynı yerden kesilebilir.
  if (yer < 0 || sade.length !== metin.length) return <>{metin}</>;
  return (
    <>
      {metin.slice(0, yer)}
      <strong className="font-semibold text-ink">{metin.slice(yer, yer + parca.length)}</strong>
      {metin.slice(yer + parca.length)}
    </>
  );
}

/**
 * "Nereye?" arama kutusu: yazdıkça il, bölge, rota ve gezilecek yer önerir (Zillow'daki adres arama gibi).
 * Ok tuşları ve Enter ile seçilebilir.
 */
export function YerAramasi({
  deger,
  onDegistir,
  onSec,
  onGonder,
  onTemizle,
  buyuk = false,
  placeholder = "İl, bölge, rota ya da gezilecek yer yaz",
  className = "",
  action,
}: Props) {
  const kimlik = useId();
  const listeKimligi = `${kimlik}-oneriler`;
  const [acik, setAcik] = useState(false);
  const [etkin, setEtkin] = useState(-1);
  const oneriler = useMemo(() => onerileriBul(deger), [deger]);
  const listeAcik = acik && deger.trim().length > 0;

  const sec = (oneri: Oneri) => {
    setAcik(false);
    setEtkin(-1);
    onSec(oneri);
  };

  const tusaBasildi = (olay: KeyboardEvent<HTMLInputElement>) => {
    if (olay.key === "ArrowDown" || olay.key === "ArrowUp") {
      olay.preventDefault();
      setAcik(true);
      if (oneriler.length === 0) return;
      // -1 hiçbir öneri seçili değil demek; sondan sonra yine başa (-1) döner.
      const adim = olay.key === "ArrowDown" ? 1 : -1;
      const n = oneriler.length + 1;
      setEtkin((simdiki) => ((((simdiki + 1 + adim) % n) + n) % n) - 1);
    } else if (olay.key === "Escape") {
      setAcik(false);
      setEtkin(-1);
    }
  };

  const gonder = (olay: FormEvent<HTMLFormElement>) => {
    olay.preventDefault();
    const oneri = listeAcik && etkin >= 0 ? oneriler[etkin] : undefined;
    if (oneri) {
      sec(oneri);
      return;
    }
    setAcik(false);
    onGonder(deger.trim());
  };

  const etkinOneri = listeAcik && etkin >= 0 && etkin < oneriler.length ? etkin : -1;

  return (
    <form
      role="search"
      aria-label="Tur ara"
      action={action}
      method="get"
      onSubmit={gonder}
      className={`relative ${className}`}
    >
      <label htmlFor={kimlik} className="sr-only">
        Nereye?
      </label>
      <input
        id={kimlik}
        name="nereye"
        type="text"
        role="combobox"
        aria-expanded={listeAcik}
        aria-controls={listeKimligi}
        aria-autocomplete="list"
        aria-activedescendant={etkinOneri >= 0 ? `${listeKimligi}-${etkinOneri}` : undefined}
        autoComplete="off"
        spellCheck={false}
        value={deger}
        placeholder={placeholder}
        onChange={(olay) => {
          onDegistir(olay.target.value);
          setAcik(true);
          setEtkin(-1);
        }}
        onFocus={() => setAcik(true)}
        onBlur={() => setAcik(false)}
        onKeyDown={tusaBasildi}
        className={
          buyuk
            ? "h-16 w-full rounded-2xl border-0 bg-surface pl-5 pr-28 text-lg text-ink shadow-2xl placeholder:text-ink-soft/80 focus:outline-none focus:ring-4 focus:ring-white/40 sm:h-[4.25rem]"
            : "h-11 w-full rounded-lg border border-line bg-surface pl-3.5 pr-20 text-[15px] text-ink placeholder:text-ink-soft/80 focus:border-ink focus:outline-none"
        }
      />
      <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-1.5">
        {deger && onTemizle && (
          <button
            type="button"
            onClick={onTemizle}
            className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-paper hover:text-ink"
          >
            <CarpiIkonu className="h-4 w-4" />
            <span className="sr-only">Aramayı temizle</span>
          </button>
        )}
        <button
          type="submit"
          className={
            buyuk
              ? "grid h-12 w-12 place-items-center rounded-xl bg-brand text-white transition hover:bg-brand-strong sm:h-[3.25rem] sm:w-[3.25rem]"
              : "grid h-8 w-9 place-items-center rounded-md text-ink transition hover:bg-paper"
          }
        >
          <AraIkonu className={buyuk ? "h-6 w-6" : "h-5 w-5"} />
          <span className="sr-only">Ara</span>
        </button>
      </div>

      <ul
        id={listeKimligi}
        role="listbox"
        aria-label="Öneriler"
        hidden={!listeAcik || oneriler.length === 0}
        className="absolute inset-x-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-xl border border-line bg-surface py-1.5 text-left shadow-2xl"
      >
        {oneriler.map((oneri, sira) => (
          <li
            key={`${oneri.tur}-${oneri.ad}`}
            id={`${listeKimligi}-${sira}`}
            role="option"
            aria-selected={sira === etkinOneri}
            // Odak kutudan çıkmadan seçilsin diye fare basılınca seçilir.
            onMouseDown={(olay) => {
              olay.preventDefault();
              sec(oneri);
            }}
            onMouseEnter={() => setEtkin(sira)}
            className={`flex cursor-pointer items-center gap-3 px-3.5 py-2.5 ${sira === etkinOneri ? "bg-paper" : ""}`}
          >
            <span className="w-11 shrink-0 rounded bg-brand-soft px-1.5 py-0.5 text-center text-[11px] font-semibold text-brand-strong">
              {TUR_ADLARI[oneri.tur]}
            </span>
            <span className="min-w-0 flex-1 truncate text-[15px] text-ink-soft">
              <Vurgulu metin={oneri.ad} aranan={deger} />
            </span>
            <span className="shrink-0 text-xs text-ink-soft">{oneri.ek}</span>
          </li>
        ))}
      </ul>
      {listeAcik && oneriler.length === 0 && (
        <p className="absolute inset-x-0 top-full z-50 mt-2 rounded-xl border border-line bg-surface px-4 py-3 text-left text-sm text-ink-soft shadow-2xl">
          “{deger.trim()}” için bir il, bölge ya da rota bulamadık.
        </p>
      )}
    </form>
  );
}
