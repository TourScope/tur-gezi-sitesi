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
    turlar/         Turlar sayfasının parçaları: arama kutusu, filtre menüleri, tur kartı
    harita/         Türkiye haritaları (Turlar sayfasındaki etkileşimli harita ve basit SVG harita)
  data/             Bölgeler ve iller (iller.ts) ile ÖRNEK veriler: rotalar, turlar, yerler, karşılaştırma, notlar
  lib/              Yardımcılar: site adı ve menü (site.ts), para biçimi, tur arama ve filtreleri, harita çizimi ve stili
  types/            Kendi tür tanımı olmayan paketler için kısa tanımlar
public/harita/      Harita verileri: il sınırları (iller.topo.json), şehir, ilçe ve kasaba adları (yerlesimler.json),
                    yakınlaşınca beliren yollar, göller ve köy adları (ayrintilar.pmtiles)
scripts/            Küçük betikler: harita-iscisi.mjs derlemeden önce kendiliğinden çalışır, öbürleri elle
                    (yerlesimleri-cikar.mjs, harita-ayrintilari.mjs...)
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

Büyük harita Turlar sayfasında (`/turlar`), Zillow'daki düzende: üstte arama ve filtreler, solda harita, sağda tur kartları. Geniş ekranda sayfa kaymaz, sadece liste kendi içinde kayar. Ana sayfada harita yok; oradaki büyük arama çubuğu bu sayfaya götürür (`/turlar/?nereye=Nevşehir` gibi).

- İl ve bölge sınırları belli. Bir ile tıklayınca harita oraya yakınlaşır, o ilin ilçe ve kasaba adları çıkar, liste o ilde durağı olan turlara iner; seçili il ya da bölgenin çevresinde koyu çizgi durur, dışı hafifçe koyulaşır. `Esc` önce seçili rotayı, sonra seçimi kaldırır.
- İl seçmeden yakınlaşınca da önce şehir, sonra ilçe adları çıkar. Daha yakında ana yollar, göller, barajlar ve nehirler, yerleşim ve korunan alanlar, kasaba ve köy adları belirir; kıyılar ve adalar ayrıntılı çizilir. Uzaktan bakınca harita sade kalır.
- Rotalar haritada yeşil çizgi (kalkış durağı içi dolu), en düşük fiyatları beyaz etiket. Etikete tıklayınca liste o rotanın turlarına iner; bir kartın üstüne gelince rotası haritada öne çıkar, karta tıklayınca harita rotaya yakınlaşır.
- Etiketler üst üste binmez: yer kalmayan küçük koyu noktaya döner (önce seçili rota, sonra turu çok olan, sonra ucuz olan fiyatını gösterir), yakınlaşınca fiyat geri gelir. Noktanın üstüne gelince ya da klavyeyle odaklanınca tam etiket görünür. Ekranda "≈" ile bir fiyat varsa sol altta "≈ tahmini, her şey dahil" notu çıkar.
- Telefon ve tablette (1024 px altı) etikete, noktaya ya da rota çizgisine dokununca alttan rotanın kartı açılır (`src/components/turlar/rota-alt-karti.tsx`): fiyat, durak sayısı, gece, en yakın kalkış ve "N turu gör" (tek tur varsa "Turu incele"). Adres değişmez; X, aşağı kaydırma, Esc ya da haritada boş yere dokunma kapatır.
- Arama, filtreler ve sıralama adrese yazılır; adres paylaşılınca aynı görünüm açılır.
- Telefonda liste ile harita arasında alttaki düğmeyle geçilir. Harita ancak açılınca yüklenir.

Ayrıntılar:

- **Kod:** `src/components/harita/tur-haritasi.tsx` (harita, il ve ilçe adları, fiyat etiketleri), `src/components/turlar/tur-aramasi.tsx` (sayfa düzeni, filtreler, liste), `src/lib/tur-aramasi.ts` (süzme, sıralama, arama önerileri, adres), `src/lib/harita-stili.ts` (renkler ve katmanlar), `src/lib/harita-verisi.ts` (il sınırları, il adlarının yeri, yer adlarının yüklenmesi).
- **Bölgeler ve iller:** `src/data/iller.ts`. Bir ilin bölgesini buradan değiştirmek yeter; bölge sınırları kendiliğinden uyar. Rotalardaki her durağın ve her gezilecek yerin hangi ilde olduğu da yazılı (`il`); yanlış yazılan il adı derlemede hata verir.
- **Dışarıdan altlık harita çekilmez:** deniz, komşu ülkeler, Türkiye ve iller, yakınlaşınca beliren ayrıntılar da sitenin kendi dosyalarından çizilir. Bir harita hizmetine bağlı değil, anahtar ya da ücret gerekmez, o hizmet kapanınca bozulmaz. Görünüm sade: deniz ve komşu ülkeler yalnızca çerçeve (ülke adı yazılmaz), Türkiye beyaz, renk yalnızca rotalarda ve fiyat etiketlerinde. Renkler `src/app/globals.css` içinde (`--color-harita-*`, bkz. `docs/TASARIM.md`), katmanlar `src/lib/harita-stili.ts` dosyasında; deniz, kara ve sınır renkleri kartlardaki küçük haritalarla ortak (`src/lib/harita-renkleri.ts`). Turlar, Gezilecek yerler ve tur sayfasındaki haritalar aynı stili, aynı ayrıntıları ve aynı şehir ve ilçe adlarını kullanır (`src/components/harita/yerlesim-adlari.ts`); adlar haritanın kendi noktalarına ve durak adlarına binmez. Köşedeki kaynak yazısı (“© OpenStreetMap katkıda bulunanlar · Protomaps · Natural Earth”) ilk açılışta görünür; dar ya da alçak haritada (telefonda dik ya da yatay, tur sayfasında hep) 5 saniye sonra ya da harita kaydırılınca “i” düğmesine katlanır ([OpenStreetMap'in kaynak gösterme kuralı](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)).
- **Harita kütüphanesi:** [MapLibre GL JS](https://maplibre.org) (açık kaynak, ücretsiz). Arka planda çalışan parçası (`public/harita/maplibre-gl-worker.js`) her `npm run dev` ve `npm run build` sırasında `scripts/harita-iscisi.mjs` ile kendiliğinden kopyalanır, depoya eklenmez.
- **İl adlarının yeri:** her ilin en büyük parçasında kenarlardan en uzak nokta, [polylabel](https://github.com/mapbox/polylabel) ile (ISC lisansı) sayfa açılırken hesaplanır. Yazılar birbirinin üstüne binmesin diye sığmayanlar o yakınlıkta gizlenir.
- **Şehir, ilçe ve kasaba adları:** [OpenStreetMap](https://www.openstreetmap.org) verisi, Geofabrik'in Türkiye “places” dosyasından (`gis_osm_places_free_1`). 82 şehir (81 il merkezi ve Gebze) ile 922 ilçe merkezi ve kasaba, nüfuslarıyla `public/harita/yerlesimler.json` dosyasında (40 KB); köy ve mahalleler alınmadı. Geofabrik dosyası sınırın biraz ötesini de içerdiği için adında hiç Latin harfi olmayan yerler (Suriye ve Irak'taki birkaç kasaba) alınmaz. Dosya şu komutla yeniden üretilir (`.shp` dosyasının yanında aynı adlı `.dbf` dosyası da olmalı):

  ```bash
  node scripts/yerlesimleri-cikar.mjs <klasör>/gis_osm_places_free_1.shp
  ```

  OpenStreetMap verisi [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) lisanslı. Bu yüzden haritanın köşesindeki “© OpenStreetMap katkıda bulunanlar” yazısı ve bağlantısı kalmalı; `yerlesimler.json` da ODbL altında kalır, değiştirilip paylaşılırsa aynı lisansla paylaşılır (ön değerlendirme, avukat görüşü değil).
- **Komşu ülkeler:** Natural Earth 1:10m ülke sınırlarının Türkiye görüşü (`ne_10m_admin_0_countries_tur`, kamu malı), `public/harita/komsular.json` (82 KB). Türkiye'ye değen sınırlar il dosyasındakiyle birebir aynı noktalardan geçer (yakınlaşınca arada boşluk olmaz); Kıbrıs adası tek parça, içinde sınır çizgisi yok. Dosya şu komutla yeniden üretilir (mapshaper'ı npx ile çalıştırır):

  ```bash
  node scripts/komsulari-cikar.mjs <klasör>/ne_10m_admin_0_countries_tur.geojson
  ```

- **Yakınlaşınca beliren ayrıntılar:** [OpenStreetMap](https://www.openstreetmap.org) verisi, [Protomaps](https://protomaps.com)'in OpenStreetMap'ten ürettiği dünya haritasından (`v4.pmtiles`, Source Cooperative'de herkese açık) Türkiye'ye değen karolar kesilerek `public/harita/ayrintilar.pmtiles` dosyasında (8,4 MB; şimdiki dosyadaki veri 31 Mart 2026 tarihli). İçinde OpenStreetMap kıyıları (kara parçaları Türkiye ve komşu diye ayrılmış, kara sınırını geçen parça sınır boyunca bölünmüş; Kardak Türkiye'nin), göller ve barajlar, nehirler, otoyol, devlet ve il yolları, yerleşim ve korunan alanlar, sitenin kendi listesinde olmayan kasaba ve köy adları var. Yalnızca Türkiye'deki adlar alınır: komşu ülkedeki ya da yerel adı başka yazıyla (Arapça, Kiril, Yunanca…) olanlar atılır. Tarayıcı dosyanın tamamını indirmez, yalnızca ekrandaki karoların baytlarını ister (HTTP Range): harita ilk açılınca yaklaşık 50 KB, yakınlaşılan her görünümde 25–95 KB. Dosyayı okuyan [pmtiles](https://github.com/protomaps/PMTiles) paketi (BSD lisansı). Yazılar sitenin zaten indirdiği Inter dosyalarıyla çizilir, ayrı yazı tipi indirilmez.

  Dosya derlemede üretilmez, depoya eklenir: üretmek dünya dosyasından parça parça okur, yarım dakika kadar sürer ve [go-pmtiles](https://github.com/protomaps/go-pmtiles) ister. Yılda bir iki kez şu komutla yenilenir (Natural Earth küçük adalar dosyası, adaların hangi ülkenin olduğunu söylemek için; nasıl indirileceği betiğin başında):

  ```bash
  node scripts/harita-ayrintilari.mjs <klasör>/ne_10m_admin_0_scale_rank_minor_islands.geojson
  ```

  Veri ODbL lisanslı (yukarıdaki yer adları gibi): haritanın köşesindeki “© OpenStreetMap katkıda bulunanlar” ve Protomaps yazıları kalmalı, `ayrintilar.pmtiles` da ODbL altında kalır (ön değerlendirme, avukat görüşü değil).
- **İl sınırları:** [Natural Earth](https://www.naturalearthdata.com) 1:10m il sınırları (kamu malı), `public/harita/iller.topo.json` (78 KB). Ülke ve il ölçeğinde yeterli; en çok yakınlaşınca kıyılar biraz köşeli görünür. Dosya [mapshaper](https://mapshaper.org) ile şu komutla üretildi:

  ```bash
  npx mapshaper@0.8.5 -i ne_10m_admin_1_states_provinces.geojson \
    -filter "adm0_a3 == 'TUR'" -rename-layers iller \
    -each "kod = +iso_3166_2.slice(3)" -filter-fields kod -clean \
    -o public/harita/iller.topo.json format=topojson quantization=100000
  ```

Ana sayfadaki popüler rotalar ve gezilecek yerler bölümleriyle tur kartlarındaki küçük haritalar basit SVG çizimler (`src/components/harita/turkiye-haritasi.tsx`); Türkiye sınırı `src/lib/turkiye-siniri.ts` içinde, her sayfada bir kez bulunur. Rota kartlarındaki haritalar büyük haritanın görünümünde: il sınırları ve komşu ülkeler `public/harita/kucuk-harita-cevresi.svg` dosyasından gelir (22 KB, tarayıcı bir kez indirir; gelmezse kartta deniz ve Türkiye kalır). İkisi büyük haritanın il ve komşu dosyalarından üretilir, Türkiye'nin kara sınırı ikisinde aynı noktalardan geçer. O dosyalar değişince şu komutla yeniden üretilir:

```bash
node scripts/kucuk-harita-cevresi.mjs
```

Etkileşimli harita yüklenirken ya da açılamazsa da bu basit harita görünür.

Ana sayfanın arka planındaki Türkiye haritası ve üstündeki 15 simge (Ayasofya, Efes, Anıtkabir, Kapadokya, Nemrut…) de kodla çizildi (`src/components/anasayfa/turkiye-arka-plani.tsx` ve `turkiye-simgeleri.ts`): fotoğraf ya da başkasının çizimi yok. Türkiye sınırı yukarıdaki basit haritanınki, rotalar `src/data/rotalar.ts`'ten.

## Yayından önce

- [ ] Tasarım şeridini kaldır: `src/components/tasarim-bandi.tsx` ve `layout.tsx` içindeki kullanımı
- [ ] `layout.tsx` içindeki `robots: { index: false }` ayarını kaldır
- [ ] Kullanım şartları, KVKK ve çerez metinlerini bir hukukçuyla hazırla
- [ ] Marka adı için TÜRKPATENT ve alan adı kontrolü
- [ ] Örnek verileri gerçek verilerle değiştir
