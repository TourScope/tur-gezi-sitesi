"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import type { Map as MaplibreHaritasi } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { TurkiyeHaritasi } from "@/components/harita/turkiye-haritasi";
import type { Konum } from "@/lib/cizim";
import { haritaStiliniKur, TURKCE_METINLER } from "@/lib/harita-stili";
import { haritaVerisiniYukle, KOMSU_KUTUSU, komsulariYukle, yumusakHat, type Kutu } from "@/lib/harita-verisi";

// Site GitHub Pages'te bir alt klasörde yayınlandığı için dosya adreslerinin başına o klasör eklenir.
const TABAN = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Durum = "yukleniyor" | "hazir" | "hata";

type Props = {
  /** Ekran okuyucu için haritanın anlatımı: "Kapadokya rotası: 1 Ankara, 2 Tuz Gölü, …". */
  baslik: string;
  /** Programdaki sırayla duraklar; haritadaki numaralar bu sıradır (1'den). */
  duraklar: { ad: string; konum: Konum }[];
  className?: string;
};

/** İki numara ekranda bundan yakınsa (piksel) tek etikette birleşir: "5, 6". */
const BIRLESME_UZAKLIGI = 26;

const NUMARA_SINIFI =
  "absolute left-0 top-0 flex h-6 min-w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center whitespace-nowrap rounded-full border-2 border-white bg-ink px-1.5 text-xs font-bold leading-none text-white shadow-md";
const AD_SINIFI =
  "absolute left-0 top-0 whitespace-nowrap rounded bg-white/90 px-1 text-[11px] font-semibold leading-4 text-ink shadow-sm";

type Dikdortgen = { sol: number; ust: number; sag: number; alt: number };
const cakisir = (a: Dikdortgen, b: Dikdortgen) => a.sol < b.sag && b.sol < a.sag && a.ust < b.alt && b.ust < a.alt;

function kutuBul(konumlar: readonly Konum[]): Kutu {
  const boylamlar = konumlar.map(([boylam]) => boylam);
  const enlemler = konumlar.map(([, enlem]) => enlem);
  return [
    [Math.min(...boylamlar), Math.min(...enlemler)],
    [Math.max(...boylamlar), Math.max(...enlemler)],
  ];
}

/**
 * Tur sayfasındaki rota haritası: Turlar haritasıyla aynı çizim (yalnızca Türkiye ve il sınırları, dışarıdan altlık
 * yok), üstünde yalnızca bu turun çizgisi ve numaralı duraklar. Harita yüklenene kadar (ya da tarayıcı çizemezse)
 * aynı rotanın basit çizimi görünür. Sayfa kayarken harita kaymasın diye yakınlaştırmak için Ctrl (telefonda iki
 * parmak) gerekir.
 */
export function RotaHaritasi({ baslik, duraklar, className = "" }: Props) {
  const kapRef = useRef<HTMLDivElement>(null);
  const [durum, setDurum] = useState<Durum>("yukleniyor");

  useEffect(() => {
    const kap = kapRef.current;
    if (!kap || duraklar.length === 0) return;
    const denetleyici = new AbortController();
    let iptal = false;
    let harita: MaplibreHaritasi | null = null;

    async function kur() {
      const [ml, veri, komsular] = await Promise.all([
        import("maplibre-gl"),
        haritaVerisiniYukle(`${TABAN}/harita/iller.topo.json`, denetleyici.signal),
        komsulariYukle(`${TABAN}/harita/komsular.json`, denetleyici.signal).catch(() => null),
      ]);
      if (iptal || !kap) return;
      ml.setWorkerUrl(`${TABAN}/harita/maplibre-gl-worker.js?v=${ml.getVersion()}`);

      const konumlar = duraklar.map((durak) => durak.konum);
      const pay = Math.round(Math.min(56, Math.max(28, kap.clientWidth * 0.07)));
      const stil = haritaStiliniKur(veri, komsular);
      // Bütün rotalar yerine yalnızca bu turun çizgisi; duraklar aşağıda numaralı etiketlerle yazılır.
      stil.sources.rotalar = {
        type: "geojson",
        data: { type: "Feature", properties: { slug: "tur" }, geometry: { type: "LineString", coordinates: yumusakHat(konumlar) } },
      };
      stil.sources.duraklar = { type: "geojson", data: { type: "FeatureCollection", features: [] } };

      const h = new ml.Map({
        container: kap,
        style: stil,
        bounds: kutuBul(konumlar),
        // Sağda yakınlaştırma düğmeleri, altta kaynak yazısı var: rota onların altında kalmasın.
        fitBoundsOptions: { padding: { top: pay, left: pay, right: pay + 40, bottom: pay + 16 }, maxZoom: 9 },
        maxBounds: KOMSU_KUTUSU,
        maxZoom: 11,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        renderWorldCopies: false,
        cooperativeGestures: true,
        attributionControl: { compact: true, customAttribution: "Sınırlar: Natural Earth" },
        locale: TURKCE_METINLER,
      });
      harita = h;
      h.touchZoomRotate.disableRotation();
      h.keyboard.disableRotation();
      h.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
      h.getCanvas().setAttribute("aria-label", baslik);

      // Numaralar haritanın üstünde ayrı bir katmanda; ekran okuyucu durakları sayfadaki listeden okur.
      const katman = document.createElement("div");
      katman.className = "pointer-events-none absolute inset-0 overflow-hidden";
      katman.setAttribute("aria-hidden", "true");
      h.getCanvasContainer().appendChild(katman);
      // Her durağın bir numarası ve adı; bir grupta birden fazla durak olabilir (aşağıda).
      const etiketler = duraklar.map(() => {
        const numara = document.createElement("div");
        numara.className = NUMARA_SINIFI;
        const ad = document.createElement("div");
        ad.className = AD_SINIFI;
        katman.append(ad, numara);
        return { numara, ad };
      });

      /**
       * Uzaktan bakınca birbirine çok yakın duraklar (Göreme ile Avanos gibi) tek etikette toplanır: "5, 6";
       * yakınlaşınca ayrılır. Numaralar hep görünür; adlar numaranın sağına, yer yoksa soluna yazılır, orada da yer
       * yoksa yazılmaz (adlar sayfadaki listede de var).
       */
      const yerlestir = () => {
        const gruplar: { x: number; y: number; uyeler: number[] }[] = [];
        duraklar.forEach((durak, i) => {
          const { x, y } = h.project([durak.konum[0], durak.konum[1]]);
          const yakin = gruplar.find((g) => Math.hypot(g.x - x, g.y - y) < BIRLESME_UZAKLIGI);
          if (yakin) yakin.uyeler.push(i);
          else gruplar.push({ x, y, uyeler: [i] });
        });
        for (const { numara, ad } of etiketler) {
          numara.style.display = "none";
          ad.style.display = "none";
        }
        const dolu: Dikdortgen[] = [];
        const yerlesenler = gruplar.map((grup) => {
          const { numara, ad } = etiketler[grup.uyeler[0]];
          numara.style.display = "";
          numara.textContent = grup.uyeler.map((i) => i + 1).join(", ");
          numara.style.left = `${grup.x.toFixed(1)}px`;
          numara.style.top = `${grup.y.toFixed(1)}px`;
          const yariGenislik = numara.offsetWidth / 2;
          dolu.push({ sol: grup.x - yariGenislik, ust: grup.y - 12, sag: grup.x + yariGenislik, alt: grup.y + 12 });
          ad.textContent = grup.uyeler.map((i) => duraklar[i].ad).join(", ");
          return { grup, ad, yariGenislik };
        });
        const genislik = kap.clientWidth;
        const yukseklik = kap.clientHeight;
        for (const { grup, ad, yariGenislik } of yerlesenler) {
          ad.style.display = "";
          const adGenisligi = ad.offsetWidth;
          const ust = grup.y - 8;
          const secenekler = [grup.x + yariGenislik + 3, grup.x - yariGenislik - 3 - adGenisligi];
          const sol = secenekler.find((x) => {
            const kutu = { sol: x - 2, ust, sag: x + adGenisligi + 2, alt: ust + 16 };
            return kutu.sol >= 0 && kutu.sag <= genislik && kutu.ust >= 0 && kutu.alt <= yukseklik && !dolu.some((d) => cakisir(d, kutu));
          });
          if (sol === undefined) {
            ad.style.display = "none";
            continue;
          }
          ad.style.left = `${sol.toFixed(1)}px`;
          ad.style.top = `${ust.toFixed(1)}px`;
          dolu.push({ sol: sol - 2, ust, sag: sol + adGenisligi + 2, alt: ust + 16 });
        }
      };
      yerlestir();
      h.on("move", yerlestir);
      h.on("resize", yerlestir);
      h.once("load", () => {
        if (iptal) return;
        // Kaynak yazısı başta kapalı (yalnızca "i" düğmesi): küçük haritada rotanın üstüne binmesin.
        kap.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
        yerlestir();
        setDurum("hazir");
      });
    }

    kur().catch((hata: unknown) => {
      if (iptal || (hata instanceof DOMException && hata.name === "AbortError")) return;
      setDurum("hata");
    });

    return () => {
      iptal = true;
      denetleyici.abort();
      harita?.remove();
    };
  }, [baslik, duraklar]);

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-line bg-harita-deniz ${className}`}>
      <div ref={kapRef} className="h-full w-full" />
      {/* Harita hazır olana kadar (ya da çizilemezse) aynı rotanın basit çizimi; hazır olunca yavaşça kaybolur. */}
      <div
        aria-hidden={durum === "hazir"}
        className={`absolute inset-0 bg-harita-deniz transition-opacity duration-500 ${durum === "hazir" ? "pointer-events-none opacity-0" : ""}`}
      >
        <TurkiyeHaritasi
          baslik={baslik}
          rotalar={[{ id: "tur", duraklar: duraklar.map((durak) => durak.konum) }]}
          yakinlastir
          cevre
          className="h-full w-full"
        />
      </div>
    </div>
  );
}
