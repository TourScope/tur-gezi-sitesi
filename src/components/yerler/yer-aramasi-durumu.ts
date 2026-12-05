// Gezilecek yerler sayfasının durumu: arama, filtreler, sıralama ve adres satırı.
import { bolgeler, ilAdiylaBul, type BolgeId, type IlAdi } from "@/data/iller";
import { kategoriler, turSayisi, yerinBolgesi, yerler, type Kategori, type Yer } from "@/data/yerler";
import { sadelestir } from "@/lib/tur-aramasi";

export type YerSiralamasi = "onerilen" | "en-cok-tur" | "a-z";

export const yerSiralamaAdlari: Record<YerSiralamasi, string> = {
  onerilen: "Önerilen",
  "en-cok-tur": "En çok tur uğrayan",
  "a-z": "A'dan Z'ye",
};

export type YerFiltreleri = {
  /** Serbest metin: yer ya da il adı. */
  ara: string;
  /** Haritada tıklanan il. */
  il: IlAdi | null;
  kategoriler: Kategori[];
  bolge: BolgeId | null;
  unesco: boolean;
  turlu: boolean;
};

export const BOS_YER_FILTRELERI: YerFiltreleri = {
  ara: "",
  il: null,
  kategoriler: [],
  bolge: null,
  unesco: false,
  turlu: false,
};

export function yerleriSuz(f: YerFiltreleri): Yer[] {
  const aranan = sadelestir(f.ara);
  return yerler.filter(
    (yer) =>
      (!aranan || sadelestir(yer.ad).includes(aranan) || sadelestir(yer.il).includes(aranan)) &&
      (!f.il || yer.il === f.il) &&
      (f.kategoriler.length === 0 || yer.kategoriler.some((k) => f.kategoriler.includes(k))) &&
      (!f.bolge || yerinBolgesi(yer) === f.bolge) &&
      (!f.unesco || yer.unesco === true) &&
      (!f.turlu || turSayisi(yer.slug) > 0),
  );
}

const harfSirasi = new Intl.Collator("tr-TR");

export function yerleriSirala(liste: Yer[], siralama: YerSiralamasi): Yer[] {
  const kopya = [...liste];
  if (siralama === "a-z") return kopya.sort((a, b) => harfSirasi.compare(a.ad, b.ad));
  if (siralama === "en-cok-tur") {
    return kopya.sort((a, b) => turSayisi(b.slug) - turSayisi(a.slug) || harfSirasi.compare(a.ad, b.ad));
  }
  // Önerilen: öne çıkanlar, sonra turu olanlar, sonra UNESCO listesindekiler; veri dosyasındaki sıra korunur.
  const puan = (yer: Yer) => (yer.onecikan ? 4 : 0) + (turSayisi(yer.slug) > 0 ? 2 : 0) + (yer.unesco ? 1 : 0);
  return kopya.sort((a, b) => puan(b) - puan(a));
}

export function filtreVarMi(f: YerFiltreleri): boolean {
  return f.ara !== "" || f.il !== null || f.kategoriler.length > 0 || f.bolge !== null || f.unesco || f.turlu;
}

export type YerAramaDurumu = { filtreler: YerFiltreleri; siralama: YerSiralamasi };

/** Adres satırını okur: ?ara=&il=&kategori=tarih,doga&bolge=&unesco=1&turlu=1&sirala= */
export function yerAdresiniOku(p: URLSearchParams): YerAramaDurumu {
  const il = p.get("il");
  const bolge = p.get("bolge");
  const sirala = p.get("sirala");
  const kategoriKimlikleri = new Set(kategoriler.map((k) => k.id));
  return {
    filtreler: {
      ara: p.get("ara")?.trim() ?? "",
      il: il && ilAdiylaBul.has(il as IlAdi) ? (il as IlAdi) : null,
      kategoriler: (p.get("kategori") ?? "")
        .split(",")
        .filter((k): k is Kategori => kategoriKimlikleri.has(k as Kategori)),
      bolge: bolge && bolgeler.some((b) => b.id === bolge) ? (bolge as BolgeId) : null,
      unesco: p.get("unesco") === "1",
      turlu: p.get("turlu") === "1",
    },
    siralama: sirala && sirala in yerSiralamaAdlari ? (sirala as YerSiralamasi) : "onerilen",
  };
}

export function yerAdresiniYaz({ filtreler: f, siralama }: YerAramaDurumu): string {
  const p = new URLSearchParams();
  if (f.ara) p.set("ara", f.ara);
  if (f.il) p.set("il", f.il);
  if (f.kategoriler.length) p.set("kategori", f.kategoriler.join(","));
  if (f.bolge) p.set("bolge", f.bolge);
  if (f.unesco) p.set("unesco", "1");
  if (f.turlu) p.set("turlu", "1");
  if (siralama !== "onerilen") p.set("sirala", siralama);
  const metin = p.toString();
  return metin ? `?${metin}` : "";
}
