// Her şey dahil tahmini fiyat ve aynı rotadaki ilanları gruplama. Sahibi: Veri ekibi.
//
// Her şey dahil = kişi başı fiyat + fiyata dahil olmayan öğünler + (dahil değilse) müze ve milli park
// girişleri. Balon, ATV gibi isteğe bağlı etkinlikler eklenmez: herkes yapmaz.
// Tutarlar TAHMİNDİR; kaynakları ve güven düzeyi aşağıda. Sitede "Nasıl hesapladık?" bu tabloyu anlatır.
import type { Kalem, Kalkis, TurIlani } from "./tur-ilani";

export type Tahmin = { tutar: number; kaynak: string; guven: "orta" | "dusuk" };

/** Bölgeye göre kişi başı ek tutar tahminleri (TL). Son gözden geçirme: 2026-12-04. */
export const TAHMINLER: Record<string, Record<"kahvalti" | "ogle" | "aksam" | "girisler" | "milliPark", Tahmin>> = {
  kapadokya: {
    kahvalti: { tutar: 300, kaynak: "Yol üstü tesis kahvaltısı, ekip tahmini", guven: "dusuk" },
    ogle: { tutar: 500, kaynak: "Tur güzergâhındaki lokanta menüsü, ekip tahmini (esnaf lokantası 200-250 TL, tur restoranı daha pahalı)", guven: "dusuk" },
    aksam: { tutar: 700, kaynak: "Orta düzey restoran, 600-800 TL aralığının ortası (toursce.com, 2026)", guven: "orta" },
    girisler: { tutar: 300, kaynak: "Müzekart, T.C. vatandaşları için 300 TL (Euronews, 9 Kasım 2026). Acentalar da Müzekart öneriyor.", guven: "orta" },
    milliPark: { tutar: 150, kaynak: "Göreme Tarihi Milli Parkı vadileri, ekip tahmini; DKMP tarifesinden doğrulanacak", guven: "dusuk" },
  },
};

export type HerSeyDahilKalemi = { ad: string; adet: number; tutar: number };

/** Bir kalkış için her şey dahil tahmini ve dökümü. Döküm, "Nasıl hesapladık?" kutusunda gösterilir. */
export function herSeyDahil(ilan: TurIlani, kalkis: Kalkis): { toplam: number; dokum: HerSeyDahilKalemi[] } {
  const t = TAHMINLER[ilan.rota];
  if (!t) throw new Error(`"${ilan.rota}" rotası için tahmin tablosu yok`);
  const dahilMi = (k: Kalem) => ilan.dahil.includes(k);
  const dokum: HerSeyDahilKalemi[] = [
    { ad: "Kahvaltı", adet: ilan.eksikOgunler.kahvalti, tutar: t.kahvalti.tutar },
    { ad: "Öğle yemeği", adet: ilan.eksikOgunler.ogle, tutar: t.ogle.tutar },
    { ad: "Akşam yemeği", adet: ilan.eksikOgunler.aksam, tutar: t.aksam.tutar },
    { ad: "Müze girişleri (Müzekart)", adet: dahilMi("girisler") ? 0 : 1, tutar: t.girisler.tutar },
    { ad: "Milli park girişleri", adet: dahilMi("milliPark") ? 0 : 1, tutar: t.milliPark.tutar },
  ].filter((k) => k.adet > 0);
  const ek = dokum.reduce((top, k) => top + k.adet * k.tutar, 0);
  return { toplam: Math.round((kalkis.fiyat + ek) / 50) * 50, dokum };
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
