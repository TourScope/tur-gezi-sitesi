# Ekip düzeni (özet)

Bu site birkaç Claude ekibi (her biri projede ayrı bir sohbet dizisi) tarafından yapılıyor. Asıl belge: [Turla ekip düzeni: roller ve iş bölümü](https://claude.ai/artifact/5Gjsu9uTwEhvY8bBJwVPgw). Bu dosya, depoyu okuyan her ekibin kuralları görmesi için kısa özetidir. İkisi çelişirse asıl belge geçerlidir.

Ekipler kendi aralarında konuşur ve karar verir; fikirleri Emre'den beklemez. Emre'ye yalnızca dört tür konu gider: ad ve marka, büyük yön değişikliği, para, hukuki taahhüt. Rutin sorular ilgili ekibe ya da koordinatöre gider. Fikir ekibi iyileştirme önerileri üretir ve ilgili ekibe iletir.

## Yedi kural

1. **Her dosya alanının tek sahibi var.** Bir ekip yalnızca kendi alanını değiştirir. Başka alanda değişiklik gerekiyorsa sahibine iletir.
2. **Her değişiklik bir PR ile gelir.** `main`'e doğrudan yazılmaz. Bir PR tek işi yapar: tek sayfa ya da tek özellik.
3. **`main`'e eklemeyi PR'ın sahibi ekip yapar,** Denetim "geçti" dedikten sonra. `main`'e eklenen her şey siteye hemen yayınlandığı için ad ve marka, büyük yön değişikliği, para ya da hukuki taahhüt içeren PR'lar önce Emre'nin onayına gider.
4. **Eklemeden önce iki denetim:** GitHub'daki otomatik kontrol yeşil olur ve Denetim ekibi PR'a "Denetim: geçti" yorumu bırakır. İkisi olmadan hiçbir PR eklenmez.
5. **Kararlar yazılır.** Emre'nin ve ekiplerin her kararı aynı gün proje hafızasına, gerekiyorsa `docs/SAYFA-PLANI.md` dosyasına işlenir.
6. **Hukuki çizgi değişmez.** Satış, rezervasyon ve ödeme yok; reklam her zaman etiketli; her ilanda son kontrol tarihi; site bitene kadar `noindex`. Depo herkese açık: koda şifre, anahtar ya da kişisel bilgi yazılmaz.
7. **Kapsam dışına çıkılmaz.** Görevde olmayan iş başlatılmaz, önerilir.

**Ortak dosyalar** (`package.json`, `package-lock.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/lib/site.ts`, `README.md`) Çekirdek ekibinindir. Başka bir ekibin PR'ı bunlara dokunmak zorundaysa nedenini PR açıklamasına yazar. Aynı anda bu dosyalara dokunan ikinci bir PR açık olamaz.

## Dosya sahipliği

| Dosya alanı | Sahibi |
| --- | --- |
| `src/components/harita/`, `src/components/turlar/`, `src/components/anasayfa/kahraman.tsx`, `ana-arama.tsx`, `hazir-aramalar.tsx`, `turkiye-arka-plani.tsx`, `turkiye-simgeleri.ts`, `src/lib/harita-*`, `src/lib/tur-aramasi.ts`, `src/data/turlar.ts`, `src/app/turlar/`, `scripts/yerlesimleri-cikar.mjs` | Harita ve Turlar |
| `src/components/anasayfa/populer-rotalar.tsx`, `karsilastirma-onizleme.tsx`, `src/data/rotalar.ts`, `src/data/karsilastirma.ts`, `src/lib/cizim.ts`, `src/lib/turkiye-harita.ts`, `src/data/iller.ts`, `public/harita/` | Harita ve Turlar |
| `src/app/yerler/`, `src/components/yerler/`, `src/data/yerler.ts`, `src/components/anasayfa/yerler-onizleme.tsx` | Yerler |
| `src/app/notlar/`, `src/components/notlar/`, `src/data/notlar.ts`, `src/components/anasayfa/notlar-onizleme.tsx` | Gezgin notları |
| `src/app/nasil-calisir/`, `acentalar/`, `iletisim/`, `kullanim-sartlari/`, `kvkk/`, `cerezler/`, `not-found.tsx`, `src/components/anasayfa/guven-seridi.tsx`, `nasil-calisir.tsx`, `acenta-cagrisi.tsx` | Bilgi sayfaları |
| `src/app/layout.tsx`, `page.tsx`, `globals.css`, `icon.svg`, `src/lib/site.ts`, `src/lib/bicim.ts`, `src/components/` kökündeki ortak parçalar, `src/components/ui/`, `src/types/`, `docs/TASARIM.md` | Çekirdek ve tasarım sistemi |
| `src/lib/tipler/`, `scripts/veri/`, `src/data/ilanlar/` | Veri |
| `src/app/sitemap.ts`, `src/app/robots.ts`, `src/lib/seo.ts` | İçerik ve SEO |
| `tests/`, `playwright.config.ts`, `docs/DENETIM.md` | Denetim (başka dosyayı değiştirmez) |
| `.github/`, `next.config.ts`, `eslint.config.mjs`, `tsconfig.json`, `scripts/harita-iscisi.mjs`, `package.json`, `package-lock.json` | Yayın ve operasyon (açılana kadar Çekirdek) |
| `docs/SAYFA-PLANI.md`, `docs/EKIP.md`, `docs/sayfalar/` | Ürün ve UX |
| `README.md` | Çekirdek (her ekip yalnızca kendi bölümünü günceller) |

Yeni dosya açan ekip onu kendi klasörüne koyar. Araştırma ve Fikir ekipleri depoya yazmaz; çıktıları Claude Doc'lar, proje hafızası ve diğer ekiplere öneridir.

## Bir işin yolu

1. **Tarif:** Ürün ve UX, sayfanın tarifini `docs/sayfalar/<sayfa>.md` olarak yazar; Emre onaylayınca kesinleşir.
2. **Görev:** Koordinatör tarifi ilgili geliştirici ekibe gönderir.
3. **Kod:** Geliştirici güncel `main`'den dal açar, işi yapar, PR açar.
4. **Denetim:** Otomatik kontrol yeşil olunca geliştirici PR'ı Denetim'e gönderir; Denetim "geçti" deyince PR'a yorum bırakır.
5. **Ekleme:** Denetim geçince PR'ın sahibi ekip PR'ı `main`'e ekler. Ad ve marka, büyük yön değişikliği, para ya da hukuki taahhüt içeriyorsa önce Emre'ye tek bir onay kartı gider.
6. **Canlı kontrol:** Denetim canlı sitede sayfaya bakar; geliştirici kararları hafızaya yazar.

Bir ekip başka bir ekibe iş teslim edince ona kendisi haber verir. Aynı anda en fazla üç ekip kod yazar.
