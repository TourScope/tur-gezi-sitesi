// Tur sayfasının (/turlar/[tur], docs/sayfalar/tur-detay.md) hesapları. Şimdilik örnek veriyle çalışır; gerçek
// veriye geçince yalnızca buradaki kaynaklar değişir (Veri ekibinin `@/data/ilanlar` modeli).
import { donemler } from "@/data/donemler";
import { rotalar, type Durak, type Rota } from "@/data/rotalar";
import { turlar, ulasimAdlari, type Tur } from "@/data/turlar";
import { dahilAdlari, dahilSirasi } from "@/data/karsilastirma";
import { turlariSirala } from "@/lib/tur-aramasi";

export const turBul: ReadonlyMap<string, Tur> = new Map(turlar.map((tur) => [tur.id, tur]));
export const rotaBul: ReadonlyMap<string, Rota> = new Map(rotalar.map((rota) => [rota.slug, rota]));

/** Turun durakları, programdaki sırayla. Örnek veride rotanın durakları; gerçek veride ilanın kendi durakları. */
export function turunDuraklari(tur: Tur): Durak[] {
  return rotaBul.get(tur.rota)?.duraklar ?? [];
}

export type Gun = { gun: number; duraklar: { sira: number; durak: Durak }[] };

/**
 * Durakları turun günlerine böler (gün sayısı = gece + 1). Örnek veride gün bilgisi olmadığı için duraklar sırayla ve
 * eşit dağıtılır; artan duraklar ilk günlere gider, son gün dönüşe kalabilir. `sira` haritadaki numaradır (1'den).
 */
export function gunlereBol(duraklar: readonly Durak[], gece: number): Gun[] {
  const gunSayisi = gece + 1;
  const taban = Math.floor(duraklar.length / gunSayisi);
  const artan = duraklar.length % gunSayisi;
  const gunler: Gun[] = [];
  let i = 0;
  for (let g = 0; g < gunSayisi; g++) {
    const adet = taban + (g < artan ? 1 : 0);
    gunler.push({ gun: g + 1, duraklar: duraklar.slice(i, i + adet).map((durak, k) => ({ sira: i + k + 1, durak })) });
    i += adet;
  }
  return gunler;
}

/** Kalkış tarihinin denk geldiği tatil dönemleri ("Ramazan Bayramı"), donemler.ts'teki resmi tarihlere göre. */
export function tarihinDonemleri(tarih: string): string[] {
  return donemler.filter((donem) => donem.baslangic <= tarih && tarih <= donem.bitis).map((donem) => donem.ad);
}

export type AyniRotadakiTurlar = {
  /** Her şey dahil fiyata göre ucuzdan pahalıya ilk birkaç tur; bu tur aralarında değilse sonuna eklenir. */
  satirlar: { tur: Tur; sira: number }[];
  /** Bu turun sırası (1'den) ve rotadaki tur sayısı. */
  sira: number;
  toplam: number;
};

/** Aynı rotadaki turlar, Turlar sayfasındaki "Fiyat (artan)" sıralamasıyla (aynı rakamda acentanın kendi fiyatı önce). */
export function ayniRotadakiTurlar(tur: Tur, enFazla = 5): AyniRotadakiTurlar {
  const sirali = turlariSirala(
    turlar.filter((t) => t.rota === tur.rota),
    "fiyat-artan",
  );
  const sira = sirali.findIndex((t) => t.id === tur.id) + 1;
  const satirlar = sirali.slice(0, enFazla).map((t, i) => ({ tur: t, sira: i + 1 }));
  if (sira > enFazla) satirlar.push({ tur, sira });
  return { satirlar, sira, toplam: sirali.length };
}

/** "İstanbul, Ankara ve İzmir" gibi. */
function listele(adlar: string[]): string {
  if (adlar.length <= 1) return adlar.join("");
  return `${adlar.slice(0, -1).join(", ")} ve ${adlar[adlar.length - 1]}`;
}

/**
 * Turun kısa özeti, yalnızca veriden ve kendi cümlelerimizle (acentanın program metni kopyalanmaz). Özel adlara ek
 * getirmemek için cümleler "İstanbul kalkışlı" gibi kalıplarla kurulur.
 */
export function turOzeti(tur: Tur): string[] {
  const duraklar = turunDuraklari(tur).map((d) => d.ad);
  const dahil = dahilSirasi.filter((k) => tur.dahil.includes(k)).map((k) => dahilAdlari[k].toLocaleLowerCase("tr-TR"));
  const haric = dahilSirasi.filter((k) => !tur.dahil.includes(k)).map((k) => dahilAdlari[k].toLocaleLowerCase("tr-TR"));
  const cumleler = [
    `${tur.kalkis} kalkışlı, ${ulasimAdlari[tur.ulasim].toLocaleLowerCase("tr-TR")} ${tur.gece} gecelik bir tur.`,
    `Rotada ${duraklar.length} durak var: ${listele(duraklar)}.`,
  ];
  cumleler.push(
    haric.length === 0
      ? `Fiyata ${listele(dahil)} dahil.`
      : `Fiyata ${listele(dahil)} dahil; ${listele(haric)} dahil değil.`,
  );
  return cumleler;
}
