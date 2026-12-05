// Gerçek tur verisini denetler: node scripts/veri/dogrula.mjs [bugün YYYY-AA-GG]
// Hata varsa çıkış kodu 1. Uyarılar (ör. son kontrol 30 günü geçmiş) çıkışı bozmaz.
import { acentalar } from "../../src/data/ilanlar/acentalar.ts";
import { duraklar } from "../../src/data/ilanlar/duraklar.ts";
import { kapadokyaIlanlari } from "../../src/data/ilanlar/kapadokya.ts";
import { doguEkspresiIlanlari } from "../../src/data/ilanlar/dogu-ekspresi.ts";
import { gapIlanlari } from "../../src/data/ilanlar/gap.ts";
import { karadenizIlanlari } from "../../src/data/ilanlar/karadeniz.ts";

const ilanlar = [...kapadokyaIlanlari, ...doguEkspresiIlanlari, ...gapIlanlari, ...karadenizIlanlari];
const ROTALAR = ["kapadokya", "dogu-ekspresi", "gap-mardin", "karadeniz-yaylalari", "ege-antik-kentler", "likya-kiyilari"];
import { herSeyDahil, rotayaGoreGrupla } from "../../src/lib/tipler/her-sey-dahil.ts";

const bugun = process.argv[2] ?? new Date().toISOString().slice(0, 10);
const hatalar = [];
const uyarilar = [];
const TARIH = /^\d{4}-\d{2}-\d{2}$/;
const gunFarki = (a, b) => (Date.parse(b) - Date.parse(a)) / 86_400_000;

const acentaIdleri = new Set();
for (const a of acentalar) {
  if (acentaIdleri.has(a.id)) hatalar.push(`acenta ${a.id}: kimlik iki kez var`);
  acentaIdleri.add(a.id);
  if (a.bakanlik.durum !== "gecerli") hatalar.push(`acenta ${a.id}: Bakanlık kaydı GEÇERLİ değil`);
  if (!/^\d+$/.test(a.belgeNo)) hatalar.push(`acenta ${a.id}: belge no sayı değil`);
  if (gunFarki(a.bakanlik.sorguTarihi, bugun) > 31) uyarilar.push(`acenta ${a.id}: Bakanlık sorgusu 31 günden eski, yenileyin`);
  if (!a.site.startsWith("https://")) hatalar.push(`acenta ${a.id}: site https değil`);
}

const ilanIdleri = new Set();
for (const i of ilanlar) {
  const yer = `ilan ${i.id}`;
  if (ilanIdleri.has(i.id)) hatalar.push(`${yer}: kimlik iki kez var`);
  ilanIdleri.add(i.id);
  const acenta = acentalar.find((a) => a.id === i.acenta);
  if (!acenta) hatalar.push(`${yer}: acenta "${i.acenta}" listede yok`);
  else if (!i.kaynakUrl.startsWith(acenta.site)) hatalar.push(`${yer}: kaynak adresi acentanın sitesinde değil`);
  for (const d of i.duraklar) if (!(d in duraklar)) hatalar.push(`${yer}: durak "${d}" sözlükte yok`);
  if (!ROTALAR.includes(i.rota)) hatalar.push(`${yer}: rota "${i.rota}" src/data/rotalar.ts slug'larından biri değil`);
  if (i.gunler) {
    if (i.gunler.length !== i.toplamGun) hatalar.push(`${yer}: gunler ${i.gunler.length} gün, toplamGun ${i.toplamGun}`);
    if (i.gunler.flat().join() !== i.duraklar.join()) hatalar.push(`${yer}: gunler birleşince duraklar ile aynı sırada değil`);
  }
  if (i.duraklar.length < 2) hatalar.push(`${yer}: en az iki durak gerekli`);
  if (i.otelGecesi < 1 || i.toplamGun < i.otelGecesi) hatalar.push(`${yer}: gece/gün sayısı tutarsız`);
  if (!TARIH.test(i.sonKontrol)) hatalar.push(`${yer}: son kontrol tarihi biçimi yanlış`);
  if (gunFarki(i.sonKontrol, bugun) > 14) uyarilar.push(`${yer}: son kontrol 14 günden eski`);
  if (i.kalkislar.length === 0) hatalar.push(`${yer}: kalkış yok`);
  for (const k of i.kalkislar) {
    if (!TARIH.test(k.tarih)) hatalar.push(`${yer}: tarih biçimi yanlış (${k.tarih})`);
    if (!(k.fiyat > 500 && k.fiyat < 500_000)) hatalar.push(`${yer}: fiyat şüpheli (${k.fiyat})`);
  }
  if (!i.kalkislar.some((k) => k.tarih >= bugun)) uyarilar.push(`${yer}: ileri tarihli kalkışı kalmadı`);
  if (!i.dahil.includes("konaklama")) hatalar.push(`${yer}: konaklama dahil değil (bu tip konaklamalı turlar için)`);
  if (i.ulasim === "ucak" && !i.havayolu) hatalar.push(`${yer}: uçaklı turda havayolu yazılmamış`);
  for (const k of i.kalkislar) {
    const h = herSeyDahil(i, k);
    if (h.toplam < k.fiyat) hatalar.push(`${yer}: her şey dahil fiyat başlangıç fiyatından düşük`);
    if (!h.tahminiKalemVar && h.toplam !== k.fiyat) hatalar.push(`${yer}: eklenen kalem yokken toplam fiyattan farklı`);
  }
  if (i.ortakProgram && !ilanlar.some((o) => o !== i && o.ortakProgram === i.ortakProgram)) hatalar.push(`${yer}: ortak program tek ilanda`);
}

const gruplar = rotayaGoreGrupla(ilanlar, bugun);
console.log(`${acentalar.length} acenta, ${ilanlar.length} ilan, ${new Set(ilanlar.map((i) => i.acenta)).size} acentanın ilanı var.`);
console.log(`Bugün (${bugun}) gösterilecek ${gruplar.length} grup:`);
for (const g of gruplar) {
  console.log(`  ${g.anahtar}: ${g.ilanlar.length} ilan, ${g.acentaSayisi} acenta, her şey dahil ${g.enDusukHerSeyDahil.toLocaleString("tr-TR")} TL'den`);
}
for (const u of uyarilar) console.log(`UYARI ${u}`);
for (const h of hatalar) console.error(`HATA  ${h}`);
if (hatalar.length) process.exit(1);
console.log("Veri geçerli.");
