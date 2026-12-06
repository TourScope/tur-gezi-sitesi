// Acenta sitelerini ve ilan bağlantılarını (kaynakUrl) dener: node scripts/veri/baglantilari-dene.mjs
// Kırık bağlantı (4xx/5xx, erişilemiyor ya da başka alan adına yönlenme) varsa çıkış kodu 1.
// Haftalık GitHub işi (.github/workflows/veri-baglantilari.yml) çalıştırır; geliştirme kabında acenta siteleri vekil
// sunucuda engelli olduğundan yerelde sonuç vermeyebilir.
import { acentalar } from "../../src/data/ilanlar/acentalar.ts";
import { kapadokyaIlanlari } from "../../src/data/ilanlar/kapadokya.ts";
import { doguEkspresiIlanlari } from "../../src/data/ilanlar/dogu-ekspresi.ts";
import { gapIlanlari } from "../../src/data/ilanlar/gap.ts";
import { karadenizIlanlari } from "../../src/data/ilanlar/karadeniz.ts";

const ilanlar = [...kapadokyaIlanlari, ...doguEkspresiIlanlari, ...gapIlanlari, ...karadenizIlanlari];

const TARAYICI = "Mozilla/5.0 (compatible; tur-gezi-sitesi baglanti kontrolu)";
const alan = (u) => new URL(u).hostname.replace(/^www\./, "");

async function dene(url) {
  for (let deneme = 1; deneme <= 2; deneme++) {
    try {
      const yanit = await fetch(url, { redirect: "follow", headers: { "user-agent": TARAYICI }, signal: AbortSignal.timeout(20_000) });
      if (yanit.status >= 400) return `HTTP ${yanit.status}`;
      if (alan(yanit.url) !== alan(url)) return `başka siteye yönlendi: ${yanit.url}`;
      return null;
    } catch (e) {
      if (deneme === 2) return `erişilemedi (${e.cause?.code ?? e.name})`;
    }
  }
}

const hedefler = [
  ...acentalar.map((a) => ({ ad: `acenta ${a.id}`, url: a.site })),
  ...ilanlar.filter((i) => i.durum !== "kaldirildi").map((i) => ({ ad: `ilan ${i.id}`, url: i.kaynakUrl })),
];

const kiriklar = [];
for (const h of hedefler) {
  const sorun = await dene(h.url);
  if (sorun) kiriklar.push(`${h.ad}: ${sorun} — ${h.url}`);
}

console.log(`${hedefler.length} bağlantı denendi, ${kiriklar.length} sorunlu.`);
for (const k of kiriklar) console.log(`  ✗ ${k}`);
process.exit(kiriklar.length ? 1 : 0);
