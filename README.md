# Turla (çalışma adı)

Türkiye’deki turları tek haritada karşılaştıran site. Turla tur satmaz: farklı acentaların turlarını rota, fiyat ve fiyata dahil olanlarla yan yana gösterir, kullanıcıyı acentanın kendi sitesine yönlendirir.

> **Durum: tasarım aşaması.** Sitedeki bütün turlar, fiyatlar, acentalar ve notlar örnektir. İnceleme için <https://tourscope.github.io/tur-gezi-sitesi/> adresinde açık ama arama motorlarına kapalı (`noindex`).

## Bilgisayarında çalıştırma

Gerekenler: [Node.js](https://nodejs.org) 20.9 veya üstü.

```bash
npm install     # ilk seferde paketleri kurar
npm run dev     # geliştirme sunucusunu açar
```

Sonra tarayıcıda <http://localhost:3000> adresini aç. Dosyalarda yaptığın değişiklik sayfaya hemen yansır.

Diğer komutlar:

| Komut | Ne yapar |
| --- | --- |
| `npm run build` | Yayına hazır statik siteyi `out/` klasörüne üretir; tür ve derleme hatalarını da yakalar |
| `npm run start` | `out/` klasörünü <http://localhost:3000> adresinde açar (önce `build`) |
| `npm run lint` | Kod denetimi |

## Klasörler

```
src/
  app/              Sayfalar. Her klasör bir adres: app/turlar/page.tsx dosyası /turlar sayfasıdır
    layout.tsx      Bütün sayfalarda ortak kısım: yazı tipleri, üst menü, alt bilgi
    page.tsx        Ana sayfa; bölümlerin sırası burada
    globals.css     Renkler ve genel stiller
  components/       Sayfaları oluşturan parçalar
    anasayfa/       Ana sayfanın bölümleri
    harita/         Türkiye haritası
  data/             ÖRNEK veriler: rotalar, yerler, karşılaştırma, notlar
  lib/              Yardımcılar: site adı ve menü (site.ts), para biçimi, harita çizimi
docs/
  SAYFA-PLANI.md    Sayfaların planı, sırası ve alınan kararlar
```

## Sık yapılacak değişiklikler

**Marka adı:** `src/lib/site.ts` içindeki `name`. Logo yazısı, sayfa başlıkları ve metinlerdeki ad buradan gelir. Ada ek gelen yerleri ad değişince elle kontrol et (ör. `acenta-cagrisi.tsx` içindeki “Turla’da”). `yerler-onizleme.tsx` içinde adla yapılmış bir kelime oyunu var (“Turla değil, kendi başına mı?”). Logo işareti `src/components/logo.tsx` ve `src/app/icon.svg` içinde.

**Renkler:** `src/app/globals.css` içindeki `@theme` bloğu. `brand` ana yeşil, `accent` turuncu, `paper` sayfa zemini, `ink` yazı rengi.

**Yazı tipleri:** `src/app/layout.tsx`. Metinlerde Inter, başlıklarda Fraunces (Google Fonts, Türkçe karakter destekli).

**Örnek veriler:** `src/data/` altındaki dosyalar. Gerçek veri gelince bunların yerini alacak.

## Yayın (GitHub Pages)

Ana dala (`main`) eklenen her değişiklik GitHub Actions ile denetlenir, derlenir ve <https://tourscope.github.io/tur-gezi-sitesi/> adresinde yayınlanır. Ayarlar `.github/workflows/yayinla.yml` dosyasında. İnceleme isteklerinde (pull request) aynı denetim ve derleme çalışır ama yayın yapılmaz; hata varsa istekte kırmızı işaret görünür.

Site şimdilik tamamen statik (`next.config.ts` içinde `output: "export"`). Veritabanı ya da üyelik gibi sunucu gerektiren bir özellik eklenince site Vercel gibi bir yere taşınır.

Depo herkese açık: koda asla şifre, API anahtarı ya da kişisel bilgi yazılmaz.

## Harita

Türkiye sınırı [Natural Earth](https://www.naturalearthdata.com) verisinden (kamu malı) üretildi ve `src/lib/turkiye-harita.ts` içinde duruyor. Ana sayfadaki haritalar bu sınırın üstüne çizilen basit SVG’ler. Yakınlaştırılabilir gerçek harita (MapLibre) Turlar sayfasıyla gelecek.

## Yayından önce

- [ ] Tasarım şeridini kaldır: `src/components/tasarim-bandi.tsx` ve `layout.tsx` içindeki kullanımı
- [ ] `layout.tsx` içindeki `robots: { index: false }` ayarını kaldır
- [ ] Kullanım şartları, KVKK ve çerez metinlerini bir hukukçuyla hazırla
- [ ] Marka adı için TÜRKPATENT ve alan adı kontrolü
- [ ] Örnek verileri gerçek verilerle değiştir
