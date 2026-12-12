# Sayfa tarifleri

Her dosya bir sayfanın tarifidir: amaç, bölümler yukarıdan aşağıya, telefonda düzen, boş ve hata durumları, kabul ölçütleri. Tel kafes çizimleri: [Turla sayfa tarifleri](https://claude.ai/artifact/GrFJbufTk8GKQMm9qTNRmE). Sahibi Ürün ve UX ekibi; geliştirici ekip tarifi birebir uygular, değişiklik gerekiyorsa Ürün ve UX'e yazar.

Bütün sayfalarda: satış, rezervasyon ve ödeme yok; reklam her zaman "Reklam" etiketli; bilgi içeren her kartta son kontrol tarihi; örnek veri etiketi yayına kadar kalır; `noindex`. Site adı metne elle yazılmaz, `src/lib/site.ts`'ten gelir (ad değişebilir). Acenta doğrulaması "Bakanlık kaydı" diliyle anlatılır; TÜRSAB adı ve logosu kullanılmaz.

| Tarif | Sayfa | Durum |
| --- | --- | --- |
| [turlar.md](turlar.md) | `/turlar` (eklemeler) | Tarif hazır |
| [yerler.md](yerler.md) | `/yerler`, `/yerler/[yer]` | Tarif hazır |
| [nasil-calisir.md](nasil-calisir.md) | `/nasil-calisir` | Tarif hazır |
| [acentalar.md](acentalar.md) | `/acentalar` | Tarif hazır |
| [iletisim.md](iletisim.md) | `/iletisim` | Tarif hazır |
| [tur-detay.md](tur-detay.md) | `/turlar/[tur]` | Onaylandı: önce sayfa, sonra harita üstü pencere |
| [tur-bulucu.md](tur-bulucu.md) | `/tur-bulucu` | Tarif hazır (Emre onayladı, F15 ilk adım); sırası planlamada |
| [hukuki-sayfalar.md](hukuki-sayfalar.md) | `/cerezler`, `/kvkk`, `/kullanim-sartlari` | Taslak, avukat okuması bekliyor |
