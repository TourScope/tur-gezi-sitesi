// Acenta sitelerini ve ilan bağlantılarını (kaynakUrl) dener: node scripts/veri/baglantilari-dene.mjs
// Kırık bağlantı (4xx/5xx, erişilemiyor ya da başka alan adına yönlenme) varsa çıkış kodu 1.
// 401/403/429 çoğu zaman bot engelidir (site tarayıcıda açılır): uyarı sayılır, elle tarayıcıdan bakılır.
// Haftalık GitHub işi (.github/workflows/veri-baglantilari.yml) çalıştırır; geliştirme kabında acenta siteleri vekil
// sunucuda engelli olduğundan yerelde sonuç vermeyebilir.
import { acentalar } from "../../src/data/ilanlar/acentalar.ts";
import { kapadokyaIlanlari } from "../../src/data/ilanlar/kapadokya.ts";
import { doguEkspresiIlanlari } from "../../src/data/ilanlar/dogu-ekspresi.ts";
import { gapIlanlari } from "../../src/data/ilanlar/gap.ts";
import { karadenizIlanlari } from "../../src/data/ilanlar/karadeniz.ts";

const ilanlar = [...kapadokyaIlanlari, ...doguEkspresiIlanlari, ...gapIlanlari, ...karadenizIlanlari];

const TARAYICI = "Mozilla/5.0 (compatible; tur-gezi-sitesi baglanti kontrolu)";
const BOT_ENGELI = new Set([401, 403, 429]);
const alan = (u) => new URL(u).hostname.replace(/^www\./, "");

async function dene(url) {
  for (let deneme = 1; deneme <= 2; deneme++) {
    try {
      const yanit = await fetch(url, { redirect: "follow", headers: { "user-agent": TARAYICI }, signal: AbortSignal.timeout(20_000) });
      if (BOT_ENGELI.has(yanit.status)) return { uyari: `HTTP ${yanit.status} (büyük ihtimalle bot engeli, tarayıcıdan bakın)` };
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
const uyarilar = [];
for (const h of hedefler) {
  const sorun = await dene(h.url);
  if (sorun?.uyari) uyarilar.push(`${h.ad}: ${sorun.uyari} — ${h.url}`);
  else if (sorun) kiriklar.push(`${h.ad}: ${sorun} — ${h.url}`);
}

console.log(`${hedefler.length} bağlantı denendi, ${kiriklar.length} kırık, ${uyarilar.length} uyarı.`);
for (const k of kiriklar) console.log(`  ✗ ${k}`);
for (const u of uyarilar) console.log(`  ! ${u}`);
if (uyarilar.length && process.env.GITHUB_STEP_SUMMARY) {
  const { appendFileSync } = await import("node:fs");
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Elle bakılacak bağlantılar\n\n${uyarilar.map((u) => `- ${u}`).join("\n")}\n`);
}
process.exit(kiriklar.length ? 1 : 0);
