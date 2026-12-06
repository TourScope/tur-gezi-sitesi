"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent as TiklamaOlayi,
  type PointerEvent as BasmaOlayi,
  type RefObject,
} from "react";
import { CarpiIkonu } from "@/components/ikonlar";
import { TurIcerigi } from "@/components/tur-sayfasi/tur-icerigi";
import { site } from "@/lib/site";
import { rotaBul, turBul } from "@/lib/tur-sayfasi";

/** Bir turun kendi sayfasının adresi: /turlar/<tur>/ (sitenin alt klasörüyle de). Turlar listesinin adresi /turlar/. */
export const TUR_ADRESI = /\/turlar\/([^/?#]+)\/?$/;

/** Pencere yalnızca harita ile listenin yan yana olduğu genişlikte açılır; daha dar ekranda tur sayfası açılır. */
const genisEkran = () => window.matchMedia("(min-width: 64rem)").matches;

/** Adres satırının durumundaki tur: pencere açıkken eklenen kayıtta var, listenin kendi kaydında yok. */
function penceredekiTur(durum: unknown): string | null {
  const id = (durum as { turPenceresi?: unknown } | null)?.turPenceresi;
  return typeof id === "string" && turBul.has(id) ? id : null;
}

/** Tıklanan bağlantı bu sitedeki bir tur sayfasına gidiyorsa: bağlantı ve turun kimliği. */
function turBaglantisi(olay: TiklamaOlayi): { a: HTMLAnchorElement; id: string } | null {
  // Yeni sekmede ya da pencerede açmak (Ctrl, Cmd, Shift, orta tuş) tarayıcıya kalır.
  if (olay.defaultPrevented || olay.button !== 0 || olay.metaKey || olay.ctrlKey || olay.shiftKey || olay.altKey) {
    return null;
  }
  const a = (olay.target as Element).closest("a[href]");
  if (!(a instanceof HTMLAnchorElement) || a.target || a.hasAttribute("download") || a.origin !== window.location.origin) {
    return null;
  }
  const eslesme = TUR_ADRESI.exec(a.pathname);
  return eslesme && turBul.has(eslesme[1]) ? { a, id: eslesme[1] } : null;
}

/** Tıklama pencerenin dışında mı (arkadaki karartmada): pencerenin kendi boş yeri sayılmaz. */
function disarida(olay: TiklamaOlayi | BasmaOlayi): boolean {
  const kutu = olay.currentTarget.getBoundingClientRect();
  return olay.clientX < kutu.left || olay.clientX > kutu.right || olay.clientY < kutu.top || olay.clientY > kutu.bottom;
}

type Ayarlar = {
  /** Penceredeki kalkışların ve son kontrolün hesaplandığı gün. */
  bugun: string;
  /** Pencereyi açan bağlantı artık sayfada yoksa odağın döneceği yer (listenin başlığı). */
  yedekOdak: RefObject<HTMLElement | null>;
};

/**
 * Turlar'da tur sayfasını haritanın üstünde pencerede açar (docs/sayfalar/tur-detay.md, 2. adım). Geniş ekranda karta
 * ya da "Ayrıntılar"a tıklayınca sayfa değişmez: adres satırı /turlar/<tur>/ olur, içerik turun sayfasıyla aynı. Esc,
 * geri tuşu, kapat düğmesi, "Turlar’a dön" ve pencerenin dışına tıklamak pencereyi kapatır; filtreler, liste ve harita
 * olduğu yerde kalır, odak tıklanan karta döner. Adres doğrudan açılınca, sayfa yenilenince ya da dar ekranda (telefon
 * ve tablet) turun kendi sayfası açılır.
 *
 * `listeTiklamasi` listenin kapsayıcısına `onClickCapture` olarak verilir: kartlardaki bağlantılar olduğu gibi kalır,
 * geniş ekranda tıklama sayfaya gitmek yerine pencereyi açar.
 */
export function useTurPenceresi({ bugun, yedekOdak }: Ayarlar) {
  // Pencerenin adres kaydına geri gelinmişse (örneğin penceredeki bir bağlantıdan dönülünce) pencere açık başlar.
  const [acikTur, setAcikTur] = useState<string | null>(() =>
    typeof window !== "undefined" && TUR_ADRESI.test(window.location.pathname)
      ? penceredekiTur(window.history.state)
      : null,
  );
  const pencereRef = useRef<HTMLDialogElement>(null);
  const baslikRef = useRef<HTMLHeadingElement>(null);
  /** Pencereyi açan bağlantı: pencere kapanınca odak ona döner. */
  const acanRef = useRef<HTMLElement | null>(null);
  /** Olay dinleyicileri için açık tur. */
  const acikRef = useRef<string | null>(null);
  /** Fare pencerenin dışında basıldıysa: içeride başlayıp dışarıda biten sürükleme pencereyi kapatmasın. */
  const distaBasildiRef = useRef(false);
  /** Pencere açılmadan önceki sekme başlığı; pencere açıkken dolu. */
  const eskiBaslikRef = useRef<string | null>(null);
  /** Kapatmak için geri gidildi, tarayıcı henüz dönmedi: Esc'ye üst üste basmak listeden de geri gitmesin. */
  const kapaniyorRef = useRef(false);

  // Geri ve ileri tuşları: adres kaydında tur varsa pencere o turla açık, yoksa kapalı.
  useEffect(() => {
    const dinle = (olay: PopStateEvent) => {
      kapaniyorRef.current = false;
      setAcikTur(penceredekiTur(olay.state));
    };
    window.addEventListener("popstate", dinle);
    return () => window.removeEventListener("popstate", dinle);
  }, []);

  useLayoutEffect(() => {
    acikRef.current = acikTur;
    const pencere = pencereRef.current;
    const tur = acikTur ? turBul.get(acikTur) : undefined;
    if (!pencere) return;
    if (tur) {
      eskiBaslikRef.current ??= document.title;
      document.title = `${tur.ad}, ${tur.acenta} · ${site.name}`;
      if (!pencere.open) pencere.showModal();
      // Yeni açılınca ya da penceredeki başka bir tura geçince başa dönülür; ekran okuyucu turun adını duyar.
      pencere.scrollTop = 0;
      baslikRef.current?.focus({ preventScroll: true });
    } else {
      // Tarayıcı pencereyi kendisi de kapatmış olabilir (aşağıdaki `onClose`).
      if (pencere.open) pencere.close();
      if (eskiBaslikRef.current === null) return;
      document.title = eskiBaslikRef.current;
      eskiBaslikRef.current = null;
      // Liste olduğu yerde kalır: odak karta döner ama liste kaymaz.
      const hedef = acanRef.current?.isConnected ? acanRef.current : yedekOdak.current;
      hedef?.focus({ preventScroll: true });
      acanRef.current = null;
    }
  }, [acikTur, yedekOdak]);

  /** Kapat düğmesi, "Turlar’a dön", Esc ve dışarı tıklama geri tuşu gibi çalışır: adres satırı da listeye döner. */
  const kapat = () => {
    if (kapaniyorRef.current) return;
    if (penceredekiTur(window.history.state)) {
      kapaniyorRef.current = true;
      window.history.back();
    } else {
      setAcikTur(null);
    }
  };

  const listeTiklamasi = (olay: TiklamaOlayi) => {
    if (!genisEkran()) return;
    const hedef = turBaglantisi(olay);
    if (!hedef) return;
    olay.preventDefault();
    acanRef.current = hedef.a;
    kapaniyorRef.current = false;
    window.history.pushState({ turPenceresi: hedef.id }, "", hedef.a.href);
    setAcikTur(hedef.id);
  };

  // Penceredeki "Aynı rotadaki turlar"dan başka bir tur: pencere o turla yenilenir, geri tuşu yine listeye döner.
  const pencereTiklamasi = (olay: TiklamaOlayi) => {
    const hedef = turBaglantisi(olay);
    if (!hedef) return;
    olay.preventDefault();
    window.history.replaceState({ turPenceresi: hedef.id }, "", hedef.a.href);
    setAcikTur(hedef.id);
  };

  const tur = acikTur ? turBul.get(acikTur) : undefined;
  const rota = tur ? rotaBul.get(tur.rota) : undefined;

  const pencere = (
    <dialog
      ref={pencereRef}
      aria-labelledby="tur-basligi"
      onCancel={(olay) => {
        // Esc: tarayıcı değil biz kapatırız ki adres satırı da listeye dönsün.
        olay.preventDefault();
        kapat();
      }}
      onClose={() => {
        // Tarayıcı pencereyi kendisi kapattıysa (Esc'ye üst üste basılınca olabilir) adres satırı da listeye döner.
        if (acikRef.current) kapat();
      }}
      onPointerDown={(olay) => {
        distaBasildiRef.current = olay.target === olay.currentTarget && disarida(olay);
      }}
      onClick={(olay) => {
        if (distaBasildiRef.current && olay.target === olay.currentTarget && disarida(olay)) kapat();
        distaBasildiRef.current = false;
      }}
      onClickCapture={pencereTiklamasi}
      // Arkadaki karartma sitenin koyu rengi (ink, #16202e): ::backdrop bazı tarayıcılarda renk değişkenlerini almadığı
      // için değeri doğrudan yazılı.
      className="m-auto h-[calc(100dvh-2rem)] max-h-none w-[min(76rem,calc(100vw-3rem))] max-w-none overflow-y-auto overscroll-contain rounded-2xl border-0 bg-surface p-0 text-ink shadow-2xl backdrop:bg-[rgb(22_32_46/0.6)]"
    >
      {tur && rota && (
        <TurIcerigi
          key={tur.id}
          tur={tur}
          rota={rota}
          bugun={bugun}
          pencerede
          baslikRef={baslikRef}
          geri={
            <button
              type="button"
              onClick={kapat}
              className="inline-flex min-h-6 items-center rounded text-sm font-medium text-brand hover:text-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <span aria-hidden="true" className="mr-1">
                ‹
              </span>
              Turlar’a dön
            </button>
          }
          sag={
            <button
              type="button"
              onClick={kapat}
              title="Kapat"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <CarpiIkonu className="h-5 w-5" />
              <span className="sr-only">Pencereyi kapat</span>
            </button>
          }
        />
      )}
    </dialog>
  );

  return { listeTiklamasi, pencere };
}
