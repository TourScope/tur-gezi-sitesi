// Tur arama sayfasının (Turlar) durumu: harita seçimi, filtreler, sıralama ve adres satırı.
import { bolgeBul, bolgeler, ilAdiylaBul, ilKoduylaBul, iller, type BolgeId } from "@/data/iller";
import { rotalar, temaAdlari, type Rota, type Tema } from "@/data/rotalar";
import { turlar, type Tur } from "@/data/turlar";
import { uzaklik, yerBul, yerinTurlari, yerler } from "@/data/yerler";

/** Haritada neyin seçili olduğu: bütün Türkiye, bir bölge ya da bir il. */
export type Secim = { tur: "turkiye" } | { tur: "bolge"; bolge: BolgeId } | { tur: "il"; kod: number };

export const TURKIYE: Secim = { tur: "turkiye" };

export type Sure = "kisa" | "orta" | "uzun";

export const sureSecenekleri: { deger: Sure; etiket: string; uyar: (gece: number) => boolean }[] = [
  { deger: "kisa", etiket: "1-3 gece", uyar: (gece) => gece <= 3 },
  { deger: "orta", etiket: "4-5 gece", uyar: (gece) => gece >= 4 && gece <= 5 },
  { deger: "uzun", etiket: "6 gece ve üstü", uyar: (gece) => gece >= 6 },
];

export const butceSecenekleri = [10000, 15000, 20000, 30000] as const;

export type Siralama = "onerilen" | "fiyat-artan" | "fiyat-azalan" | "sure" | "tarih" | "acenta";

export const siralamaAdlari: Record<Siralama, string> = {
  onerilen: "Önerilen",
  "fiyat-artan": "En uygun fiyat (tahmini toplam)",
  "fiyat-azalan": "En yüksek fiyat (tahmini toplam)",
  sure: "En kısa süre",
  tarih: "En yakın kalkış",
  acenta: "En çok acenta",
};

/**
 * Liste görünümü: varsayılan olarak her rota tek kart (aynı rotadaki acentalar açılan tabloda yan yana),
 * "Tek tek göster" ile her tur ayrı kart (`?gorunum=tek`). Tarif: docs/sayfalar/turlar.md, bölüm 1.
 */
export type ListeGorunumu = "gruplu" | "tek";

/** Her görünümde seçilebilen sıralamalar (gruplu görünümde fiyat, rotanın en uygun her şey dahil fiyatıdır). */
export const gorunumSiralamalari: Record<ListeGorunumu, Siralama[]> = {
  gruplu: ["onerilen", "fiyat-artan", "sure", "acenta"],
  tek: ["onerilen", "fiyat-artan", "fiyat-azalan", "sure", "tarih"],
};

/** Görünüm değişince seçili sıralama o görünümde yoksa "Önerilen"e döner. */
export function gecerliSiralama(siralama: Siralama, gorunum: ListeGorunumu): Siralama {
  return gorunumSiralamalari[gorunum].includes(siralama) ? siralama : "onerilen";
}

export type Filtreler = {
  /** Seçili rota (haritadaki fiyat etiketine tıklayınca). */
  rota: string | null;
  butce: number | null;
  sure: Sure | null;
  tema: Tema | null;
  kalkis: string | null;
  /** Bir gezilecek yere uğrayan turlar (yer sayfasındaki "N turu haritada gör" düğmesinden gelir, `?yer=efes`). */
  yer: string | null;
};

export const BOS_FILTRELER: Filtreler = { rota: null, butce: null, sure: null, tema: null, kalkis: null, yer: null };

/** Bir rotanın seçili il ya da bölgeden geçip geçmediği. */
export function rotaSecimdenGeciyor(slug: string, secim: Secim): boolean {
  if (secim.tur === "turkiye") return true;
  const rota = rotalar.find((r) => r.slug === slug);
  if (!rota) return false;
  return rota.duraklar.some((durak) => {
    const il = ilAdiylaBul.get(durak.il);
    return secim.tur === "il" ? il?.kod === secim.kod : il?.bolge === secim.bolge;
  });
}

const rotaBul = new Map(rotalar.map((rota) => [rota.slug, rota]));

/**
 * Bir yere uğrayan turların kimlikleri. Yerler ekibinin yardımcısıyla (yerinTurlari) hesaplanır ki yer
 * sayfasındaki "N turu haritada gör" sayısı ile buradaki liste her zaman aynı olsun.
 */
const yerTurKimlikleri = new Map<string, Set<string>>();
function yerinTurKimlikleri(slug: string): Set<string> {
  let kimlikler = yerTurKimlikleri.get(slug);
  if (!kimlikler) {
    kimlikler = new Set(yerinTurlari(slug).map((tur) => tur.id));
    yerTurKimlikleri.set(slug, kimlikler);
  }
  return kimlikler;
}

export function turlariSuz(secim: Secim, filtreler: Filtreler): Tur[] {
  const sure = sureSecenekleri.find((s) => s.deger === filtreler.sure);
  return turlar.filter(
    (tur) =>
      rotaSecimdenGeciyor(tur.rota, secim) &&
      (!filtreler.rota || tur.rota === filtreler.rota) &&
      (!filtreler.butce || tur.herSeyDahil <= filtreler.butce) &&
      (!sure || sure.uyar(tur.gece)) &&
      (!filtreler.tema || (rotaBul.get(tur.rota)?.temalar.includes(filtreler.tema) ?? false)) &&
      (!filtreler.kalkis || tur.kalkis === filtreler.kalkis) &&
      (!filtreler.yer || yerinTurKimlikleri(filtreler.yer).has(tur.id)),
  );
}

/**
 * Her şey dahil fiyat bizim tahminimizi içeriyor mu: acentanın fiyatına dahil olmayan kalemleri biz ekledik mi?
 * Öyleyse rakamın önünde "≈" ve "Tahmini" yazar. (Gerçek veride bu, rakama bakılarak değil `tahminiKalemVar`
 * alanından okunacak.)
 */
export function tahminiFiyatMi(tur: Tur): boolean {
  return tur.herSeyDahil > tur.fiyat;
}

export function turlariSirala(liste: Tur[], siralama: Siralama): Tur[] {
  const kopya = [...liste];
  switch (siralama) {
    case "fiyat-artan":
      // Aynı rakamda acentanın kendi fiyatı, tahmin içerenden önce gelir (haritadaki fiyat etiketiyle aynı seçim).
      return kopya.sort(
        (a, b) =>
          a.herSeyDahil - b.herSeyDahil || Number(tahminiFiyatMi(a)) - Number(tahminiFiyatMi(b)) || a.fiyat - b.fiyat,
      );
    case "fiyat-azalan":
      return kopya.sort((a, b) => b.herSeyDahil - a.herSeyDahil || b.fiyat - a.fiyat);
    case "sure":
      return kopya.sort((a, b) => a.gece - b.gece || a.herSeyDahil - b.herSeyDahil);
    case "tarih":
      return kopya.sort((a, b) => a.tarihler[0].localeCompare(b.tarihler[0]) || a.herSeyDahil - b.herSeyDahil);
    default:
      return kopya.sort((a, b) => a.sira - b.sira);
  }
}

/** Bir rotanın listede kalan turları ve karşılaştırma kartında yazanlar. */
export type RotaGrubu = {
  rota: Rota;
  /** Her şey dahil fiyata göre sıralı (en uygun en üstte). */
  turlar: Tur[];
  acentaSayisi: number;
  /** En uygun ve en yüksek her şey dahil fiyat. */
  fiyatAraligi: [number, number];
  geceAraligi: [number, number];
  /** En yakın kalkış tarihi (YYYY-AA-GG). */
  enYakinKalkis: string;
  /** Kalkış şehirleri, en çok turu olandan başlayarak. */
  kalkislar: string[];
};

const rotaSirasi = new Map(rotalar.map((rota, sira) => [rota.slug, sira]));

/**
 * Listede kalan turları rotaya göre toplar: her rota tek kart. Filtreler önce uygulandığı için acenta sayısı ve
 * fiyat aralığı yalnızca filtreye uyan turlardan hesaplanır; hiç turu kalmayan rota listede olmaz. Rotası
 * bilinmeyen tur (tek tek görünümde olduğu gibi) gösterilmez; gerçek veride böyle turlar için tarif ayrı bir kart
 * istiyor ("Bu tur için karşılaştırma yok"), veri bağlanırken eklenecek.
 */
export function rotayaGoreGrupla(liste: Tur[]): RotaGrubu[] {
  const rotaninTurlari = new Map<string, Tur[]>();
  for (const tur of liste) {
    if (!rotaBul.has(tur.rota)) continue;
    const turlar = rotaninTurlari.get(tur.rota);
    if (turlar) turlar.push(tur);
    else rotaninTurlari.set(tur.rota, [tur]);
  }
  return [...rotaninTurlari].map(([slug, turlar]): RotaGrubu => {
    const sirali = turlariSirala(turlar, "fiyat-artan");
    const sehirler = new Map<string, number>();
    for (const tur of turlar) sehirler.set(tur.kalkis, (sehirler.get(tur.kalkis) ?? 0) + 1);
    const geceler = turlar.map((tur) => tur.gece);
    return {
      rota: rotaBul.get(slug)!,
      turlar: sirali,
      acentaSayisi: new Set(turlar.map((tur) => tur.acenta)).size,
      fiyatAraligi: [sirali[0].herSeyDahil, sirali[sirali.length - 1].herSeyDahil],
      geceAraligi: [Math.min(...geceler), Math.max(...geceler)],
      enYakinKalkis: turlar.map((tur) => tur.tarihler[0]).sort()[0],
      kalkislar: [...sehirler].sort((a, b) => b[1] - a[1]).map(([sehir]) => sehir),
    };
  });
}

/**
 * Gruplu görünümün sıralaması. Önerilen: rotalar.ts'deki sıra (ana sayfadaki rota kartlarıyla aynı); fiyat: rotanın en
 * uygun her şey dahil fiyatı; süre: en kısa turu; acenta: rotada kaç acentanın turu olduğu.
 */
export function gruplariSirala(gruplar: RotaGrubu[], siralama: Siralama): RotaGrubu[] {
  const sira = (g: RotaGrubu) => rotaSirasi.get(g.rota.slug) ?? 0;
  const kopya = [...gruplar];
  switch (siralama) {
    case "fiyat-artan":
      return kopya.sort((a, b) => a.fiyatAraligi[0] - b.fiyatAraligi[0] || sira(a) - sira(b));
    case "sure":
      return kopya.sort((a, b) => a.geceAraligi[0] - b.geceAraligi[0] || a.fiyatAraligi[0] - b.fiyatAraligi[0]);
    case "acenta":
      return kopya.sort((a, b) => b.acentaSayisi - a.acentaSayisi || a.fiyatAraligi[0] - b.fiyatAraligi[0]);
    default:
      return kopya.sort((a, b) => sira(a) - sira(b));
  }
}

/** Bir rotanın haritadaki fiyat etiketi: en uygun her şey dahil fiyat ve bu rakamın bizim tahminimiz olup olmadığı. */
export type RotaFiyati = { fiyat: number; tahmini: boolean };

/**
 * Listede kalan turların rotaları ve her rotanın en uygun her şey dahil fiyatı (haritadaki fiyat
 * etiketleri için). Kartlardaki büyük rakamla aynı olsun diye başlangıç fiyatına değil buna bakılır.
 * Aynı rakamda biri tahmin biri acentanın fiyatıysa acentanın fiyatı seçilir.
 */
export function rotaFiyatlari(liste: Tur[]): Map<string, RotaFiyati> {
  const fiyatlar = new Map<string, RotaFiyati>();
  for (const tur of liste) {
    const tahmini = tahminiFiyatMi(tur);
    const onceki = fiyatlar.get(tur.rota);
    if (!onceki || tur.herSeyDahil < onceki.fiyat || (tur.herSeyDahil === onceki.fiyat && !tahmini)) {
      fiyatlar.set(tur.rota, { fiyat: tur.herSeyDahil, tahmini });
    }
  }
  return fiyatlar;
}

/** Türkçe harfleri ve büyük-küçük farkını yok sayarak karşılaştırmak için. */
export function sadelestir(metin: string): string {
  return metin
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşüâîû’']/g, (h) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" })[h] ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Arama kutusundaki bir öneri: il, bölge, rota ya da bir yer. Sayfası olan bir gezilecek yer (`slug`) seçilince
 * o yere uğrayan turlar (`?yer=`), sayfası olmayan bir durak (ör. Tuz Gölü) seçilince bulunduğu il açılır.
 */
export type Oneri =
  | { tur: "il"; ad: string; ek: string; kod: number }
  | { tur: "bolge"; ad: string; ek: string; bolge: BolgeId }
  | { tur: "rota"; ad: string; ek: string; slug: string }
  | { tur: "yer"; ad: string; ek: string; kod: number; slug?: string };

const ONERILER: Oneri[] = (() => {
  const liste: Oneri[] = [];
  for (const il of iller) {
    liste.push({ tur: "il", ad: il.ad, ek: `${bolgeBul.get(il.bolge)?.ad} Bölgesi`, kod: il.kod });
  }
  for (const bolge of bolgeler) {
    liste.push({ tur: "bolge", ad: `${bolge.ad} Bölgesi`, ek: `${iller.filter((il) => il.bolge === bolge.id).length} il`, bolge: bolge.id });
  }
  for (const rota of rotalar) {
    liste.push({ tur: "rota", ad: rota.ad, ek: `Rota · ${rota.turSayisi} tur`, slug: rota.slug });
  }
  const eklenenYerler = new Set<string>();
  const yerEkle = (ad: string, ilAdi: string, slug?: string) => {
    const il = ilAdiylaBul.get(ilAdi);
    const anahtar = sadelestir(ad);
    if (!il || eklenenYerler.has(anahtar) || iller.some((i) => sadelestir(i.ad) === anahtar)) return;
    eklenenYerler.add(anahtar);
    liste.push({ tur: "yer", ad, ek: il.ad, kod: il.kod, slug });
  };
  for (const yer of yerler) yerEkle(yer.ad, yer.il, yer.slug);
  // Bir gezilecek yerin üstündeki durak ayrıca önerilmez: "Efes" durağı "Efes Antik Kenti" ile aynı yer;
  // "efes" yazınca o yer zaten önerilir ve seçilince yer süzgeci açılır.
  for (const rota of rotalar) {
    for (const durak of rota.duraklar) {
      if (yerler.some((yer) => uzaklik(yer.konum, durak.konum) < 3)) continue;
      yerEkle(durak.ad, durak.il);
    }
  }
  return liste;
})();

/** Yazılan metne uyan öneriler: önce adı metinle başlayanlar, sonra içinde geçenler. */
export function onerileriBul(metin: string, enCok = 8): Oneri[] {
  const aranan = sadelestir(metin);
  if (!aranan) return [];
  const baslayanlar: Oneri[] = [];
  const icerenler: Oneri[] = [];
  for (const oneri of ONERILER) {
    const ad = sadelestir(oneri.ad);
    if (ad.startsWith(aranan) || ad.split(" ").some((kelime) => kelime.startsWith(aranan))) baslayanlar.push(oneri);
    else if (ad.includes(aranan)) icerenler.push(oneri);
  }
  return [...baslayanlar, ...icerenler].slice(0, enCok);
}

/** Aramada Enter'a basılınca: metne tam uyan (yoksa ilk) öneri. */
export function metniCoz(metin: string): Oneri | null {
  const aranan = sadelestir(metin);
  if (!aranan) return null;
  const tamUyan = ONERILER.find((oneri) => {
    const ad = sadelestir(oneri.ad);
    return ad === aranan || ad.replace(/ bolgesi$/, "") === aranan;
  });
  return tamUyan ?? onerileriBul(metin, 1)[0] ?? null;
}

/** Seçimin kısa adı (liste başlığı ve haritadaki kutu için). */
export function secimAdi(secim: Secim): string {
  if (secim.tur === "il") return ilKoduylaBul.get(secim.kod)?.ad ?? "";
  if (secim.tur === "bolge") return `${bolgeBul.get(secim.bolge)?.ad ?? ""} Bölgesi`;
  return "Türkiye";
}

export type AramaDurumu = { secim: Secim; filtreler: Filtreler; siralama: Siralama; listeGorunumu: ListeGorunumu };

/**
 * Adres satırındaki değerleri okur. Ana sayfadaki aramadan `nereye`, rota kartlarından `rota`, yer sayfasından `yer` gelir.
 * Tanınmayan bir `nereye` metni `bulunamayan` olarak döner (kullanıcıya söylenir).
 */
export function adresiOku(parametreler: URLSearchParams): AramaDurumu & { aranan: string; bulunamayan: string | null } {
  let secim: Secim = TURKIYE;
  const filtreler: Filtreler = { ...BOS_FILTRELER };
  let bulunamayan: string | null = null;

  const nereye = parametreler.get("nereye")?.trim() ?? "";
  if (nereye) {
    const oneri = metniCoz(nereye);
    if (!oneri) bulunamayan = nereye;
    else if (oneri.tur === "yer" && oneri.slug) filtreler.yer = oneri.slug;
    else if (oneri.tur === "il" || oneri.tur === "yer") secim = { tur: "il", kod: oneri.kod };
    else if (oneri.tur === "bolge") secim = { tur: "bolge", bolge: oneri.bolge };
    else filtreler.rota = oneri.slug;
  }

  const rota = parametreler.get("rota");
  if (rota && rotaBul.has(rota)) filtreler.rota = rota;

  // Yer sayfasından gelince o yere uğrayan turlar; yer seçiliyse ayrıca il ya da bölge seçilmez.
  const yer = parametreler.get("yer");
  if (yer && yerBul.has(yer)) {
    filtreler.yer = yer;
    secim = TURKIYE;
    bulunamayan = null;
  } else if (yer) {
    bulunamayan ??= yer;
  }

  const butce = Number(parametreler.get("butce"));
  if (butce > 0) filtreler.butce = butce;

  const sure = parametreler.get("sure");
  if (sureSecenekleri.some((s) => s.deger === sure)) filtreler.sure = sure as Sure;

  const tema = parametreler.get("tema");
  if (tema && tema in temaAdlari) filtreler.tema = tema as Tema;

  const kalkis = parametreler.get("kalkis");
  if (kalkis && turlar.some((tur) => tur.kalkis === kalkis)) filtreler.kalkis = kalkis;

  const listeGorunumu: ListeGorunumu = parametreler.get("gorunum") === "tek" ? "tek" : "gruplu";
  const sirala = parametreler.get("sirala");
  const siralama = gecerliSiralama(sirala && sirala in siralamaAdlari ? (sirala as Siralama) : "onerilen", listeGorunumu);

  // Arama kutusunda en dar seçim yazar: rota, yer, il ya da bölge (sayfadaki seçimlerle aynı sıra).
  const aranan = filtreler.rota
    ? (rotaBul.get(filtreler.rota)?.ad ?? "")
    : filtreler.yer
      ? (yerBul.get(filtreler.yer)?.ad ?? "")
      : secim.tur !== "turkiye"
        ? secimAdi(secim)
        : nereye;
  return { secim, filtreler, siralama, listeGorunumu, aranan, bulunamayan };
}

/** Durumu adres satırına yazılacak hale getirir (paylaşılan bağlantı aynı aramayı açsın). */
export function adresiYaz({ secim, filtreler, siralama, listeGorunumu }: AramaDurumu): string {
  const p = new URLSearchParams();
  if (secim.tur === "il") p.set("nereye", ilKoduylaBul.get(secim.kod)?.ad ?? "");
  if (secim.tur === "bolge") p.set("nereye", secimAdi(secim));
  if (filtreler.yer) p.set("yer", filtreler.yer);
  if (filtreler.rota) p.set("rota", filtreler.rota);
  if (filtreler.butce) p.set("butce", String(filtreler.butce));
  if (filtreler.sure) p.set("sure", filtreler.sure);
  if (filtreler.tema) p.set("tema", filtreler.tema);
  if (filtreler.kalkis) p.set("kalkis", filtreler.kalkis);
  if (siralama !== "onerilen") p.set("sirala", siralama);
  if (listeGorunumu === "tek") p.set("gorunum", "tek");
  const metin = p.toString();
  return metin ? `?${metin}` : "";
}

/**
 * Tıklanan düğme kendini kaldırınca ya da gizlenince (yer düğmesi, Temizle, haritadaki çarpılı yazı) odak
 * sayfanın başına düşmesin: sayfa yeniden çizildikten sonra odak boşta kaldıysa verilen öğeye taşınır.
 */
export function odakBostaKalirsa(hedef: () => HTMLElement | null | undefined): void {
  requestAnimationFrame(() => {
    const etkin = document.activeElement;
    const bosta = !etkin || etkin === document.body || (etkin instanceof HTMLElement && etkin.checkVisibility?.() === false);
    if (bosta) hedef()?.focus({ preventScroll: true });
  });
}
