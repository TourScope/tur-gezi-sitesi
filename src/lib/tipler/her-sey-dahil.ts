// Her şey dahil tahmini fiyat ve aynı rotadaki ilanları gruplama. Sahibi: Veri ekibi.
//
// Her şey dahil = kişi başı fiyat + fiyata dahil olmayan öğünler + (dahil değilse) müze ve milli park
// girişleri. Balon, ATV gibi isteğe bağlı etkinlikler eklenmez: herkes yapmaz.
// Tutarlar TAHMİNDİR; kaynakları ve güven düzeyi aşağıda. Sitede "Nasıl hesapladık?" bu tabloyu anlatır.
import type { Kalem, Kalkis, TurIlani } from "./tur-ilani";

export type Tahmin = { tutar: number; kaynak: string; guven: "orta" | "dusuk" };

type TahminTablosu = Record<"kahvalti" | "ogle" | "aksam" | "girisler" | "milliPark", Tahmin>;

/**
 * Kişi başı ek tutar tahminleri (TL). Son gözden geçirme: 2026-12-04. Kapadokya için toplandı; başka
 * bir rota için ayrı tablo yoksa bu kullanılır (Doğu Ekspresi ve GAP için şimdilik aynı).
 */
export const VARSAYILAN_TAHMIN: TahminTablosu = {
  kahvalti: { tutar: 300, kaynak: "Yol üstü tesis kahvaltısı, ekip tahmini", guven: "dusuk" },
  ogle: { tutar: 500, kaynak: "Tur güzergâhındaki lokanta menüsü, ekip tahmini (esnaf lokantası 200-250 TL, tur restoranı daha pahalı)", guven: "dusuk" },
  aksam: { tutar: 700, kaynak: "Orta düzey restoran, 600-800 TL aralığının ortası (toursce.com, 2026)", guven: "orta" },
  girisler: { tutar: 300, kaynak: "Müzekart, T.C. vatandaşları için 300 TL (Euronews, 9 Kasım 2026). Acentalar da Müzekart öneriyor.", guven: "orta" },
  milliPark: { tutar: 150, kaynak: "Milli park ve vadi girişleri (ör. Göreme Tarihi Milli Parkı), ekip tahmini; DKMP tarifesinden doğrulanacak", guven: "dusuk" },
};

/** Yurt dışına geçen turlarda yolcunun ödediği çıkış harcı (TL). Her yıl 1 Ocak'ta değişir; güncelleyin. */
export const YURT_DISI_CIKIS_HARCI: Tahmin = {
  tutar: 1250,
  kaynak: "Yurt Dışına Çıkış Harcı Uygulama Genel Tebliğinde Değişiklik Yapılmasına Dair Tebliğ (Seri No: 1), Resmî Gazete 31.12.2025, sayı 33124 (5. mük.): 2026 için 1.250 TL. Zorunlu yurt dışı sağlık sigortası eklenmedi.",
  guven: "orta",
};

/** Rotaya özel tahmin tabloları. Boşsa VARSAYILAN_TAHMIN kullanılır. */
export const TAHMINLER: Record<string, TahminTablosu> = {};

export type HerSeyDahilKalemi = { ad: string; adet: number; tutar: number };

/**
 * Bir kalkış için her şey dahil tahmini ve dökümü. Döküm, "Nasıl hesapladık?" kutusunda gösterilir.
 * Eklenen kalem yoksa toplam acentanın fiyatının aynısıdır (yuvarlanmaz) ve `tahminiKalemVar` false olur;
 * kart "≈" işaretini buna göre koyar.
 */
export function herSeyDahil(
  ilan: TurIlani,
  kalkis: Kalkis,
): { toplam: number; dokum: HerSeyDahilKalemi[]; tahminiKalemVar: boolean } {
  const t = TAHMINLER[ilan.rota] ?? VARSAYILAN_TAHMIN;
  const dahilMi = (k: Kalem) => ilan.dahil.includes(k);
  const dokum: HerSeyDahilKalemi[] = [
    { ad: "Kahvaltı", adet: ilan.eksikOgunler.kahvalti, tutar: t.kahvalti.tutar },
    { ad: "Öğle yemeği", adet: ilan.eksikOgunler.ogle, tutar: t.ogle.tutar },
    { ad: "Akşam yemeği", adet: ilan.eksikOgunler.aksam, tutar: t.aksam.tutar },
    { ad: "Müze girişleri (Müzekart)", adet: dahilMi("girisler") ? 0 : 1, tutar: t.girisler.tutar },
    { ad: "Milli park girişleri", adet: dahilMi("milliPark") ? 0 : 1, tutar: t.milliPark.tutar },
    { ad: "Yurt dışı çıkış harcı", adet: ilan.yurtDisi?.length ? 1 : 0, tutar: YURT_DISI_CIKIS_HARCI.tutar },
  ].filter((k) => k.adet > 0);
  if (dokum.length === 0) return { toplam: kalkis.fiyat, dokum, tahminiKalemVar: false };
  const ek = dokum.reduce((top, k) => top + k.adet * k.tutar, 0);
  return { toplam: Math.round((kalkis.fiyat + ek) / 50) * 50, dokum, tahminiKalemVar: true };
}

/** İlanın bugünden sonraki en ucuz kalkışı; kalkışı kalmamışsa null. */
export function enUcuzKalkis(ilan: TurIlani, bugun: string): Kalkis | null {
  const ileri = ilan.kalkislar.filter((k) => k.tarih >= bugun);
  if (ileri.length === 0) return null;
  return ileri.reduce((a, b) => (b.fiyat < a.fiyat ? b : a));
}

export type RotaGrubu = {
  /** Grup anahtarı: rota + otel gecesi + ulaşım. Aynı anahtar tek kartta gösterilir. */
  anahtar: string;
  rota: string;
  otelGecesi: number;
  ulasim: TurIlani["ulasim"];
  /** Her şey dahil fiyata göre ucuzdan pahalıya. */
  ilanlar: { ilan: TurIlani; kalkis: Kalkis; herSeyDahil: number }[];
  enDusukHerSeyDahil: number;
  acentaSayisi: number;
};

/**
 * Aynı rotada, aynı gece sayısında ve aynı ulaşımla giden ilanları tek grupta toplar (Fikir ekibi F1)
 * ve grupları da içleri de her şey dahil fiyata göre sıralar (F2). Kaldırılmış ve kalkışı kalmamış
 * ilanlar dışarıda kalır.
 */
export function rotayaGoreGrupla(ilanlar: TurIlani[], bugun: string): RotaGrubu[] {
  const gruplar = new Map<string, RotaGrubu>();
  for (const ilan of ilanlar) {
    if (ilan.durum === "kaldirildi") continue;
    const kalkis = enUcuzKalkis(ilan, bugun);
    if (!kalkis) continue;
    const anahtar = `${ilan.rota}-${ilan.otelGecesi}-gece-${ilan.ulasim}`;
    const grup =
      gruplar.get(anahtar) ??
      { anahtar, rota: ilan.rota, otelGecesi: ilan.otelGecesi, ulasim: ilan.ulasim, ilanlar: [], enDusukHerSeyDahil: Infinity, acentaSayisi: 0 };
    grup.ilanlar.push({ ilan, kalkis, herSeyDahil: herSeyDahil(ilan, kalkis).toplam });
    gruplar.set(anahtar, grup);
  }
  return [...gruplar.values()]
    .map((g) => {
      const sirali = [...g.ilanlar].sort((a, b) => a.herSeyDahil - b.herSeyDahil);
      return { ...g, ilanlar: sirali, enDusukHerSeyDahil: sirali[0].herSeyDahil, acentaSayisi: new Set(sirali.map((x) => x.ilan.acenta)).size };
    })
    .sort((a, b) => a.enDusukHerSeyDahil - b.enDusukHerSeyDahil);
}
