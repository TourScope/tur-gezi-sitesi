# Gerçek tur verisi

Sahibi: Veri ekibi. Tipler `src/lib/tipler/`, veri `src/data/ilanlar/`, denetim betiği bu klasörde. Sayfalar veriyi `@/data/ilanlar` ile alır. Kurallar: [docs/EKIP.md](../../docs/EKIP.md).

## Dosyalar

| Dosya | Ne var |
| --- | --- |
| `src/lib/tipler/tur-ilani.ts` | `Acenta`, `TurIlani`, `Durak` tipleri |
| `src/lib/tipler/her-sey-dahil.ts` | Her şey dahil tahmini, tahmin tablosu, aynı rotayı tek kartta toplama (`rotayaGoreGrupla`) |
| `src/data/ilanlar/acentalar.ts` | 24 acenta, Bakanlık kaydıyla (bütün bölgeler) |
| `src/data/ilanlar/duraklar.ts` | Durak sözlüğü (ad, il, konum), bütün bölgeler |
| `src/data/ilanlar/kapadokya.ts` | 20 ilan |
| `src/data/ilanlar/dogu-ekspresi.ts` | 8 ilan |
| `src/data/ilanlar/gap.ts` | 6 ilan |
| `src/data/ilanlar/karadeniz.ts` | 4 ilan (kış; tarihlerin çoğu Mart'tan sonra) |
| `src/data/ilanlar/index.ts` | Hepsini birleştirir: `ilanlar`, `acentalar`, `duraklar` |
| `dogrula.mjs` | Denetim betiği: `node scripts/veri/dogrula.mjs` |

## İlan nasıl girilir

1. Acenta Bakanlığın [acenta sorgusunda](https://yatirimisletmeleruygulama.kultur.gov.tr/acente.web.sorgu/sorgu/acentesorgu) "GEÇERLİ" mi? Değilse ilan girilmez. Kayıttaki unvanları ve sorgu tarihini `acentalar.ts`'e yaz. Sorgu sayfası bulut ortamından kapalı; tarayıcıdan yapılır. Ad aramasında eşleşme kesin değilse (ör. kayıttaki ad sitedeki markadan farklı) ilan girilmez.
2. Acentanın tur sayfasından yalnızca bilgiyi al: duraklar, gece ve gün sayısı, kalkış şehirleri, tarihler, kişi başı iki kişilik oda fiyatı (en ucuz otel), dahil olanlar. Program metni, başlık ve fotoğraf kopyalanmaz; `ad` kendi kısa cümlemizdir.
   Programda günler belliyse `gunler` de doldurulur: her gün o günün durakları, sırayla; durak olmayan gün (ör. yolda geçen ilk gece, dönüş) `[]`. Uzunluğu `toplamGun`, birleşimi `duraklar` ile aynı olmalı. Program yönü tarihe göre değişiyorsa (ör. bazı GAP turları Gaziantep ya da Adana'dan döner) `gunler` boş bırakılır; sayfa durakları tek liste gösterir.
3. Sayfada çelişki varsa (başlıkta 1 gece, programda 2 gece gibi) programa göre gir, `not` alanına yaz.
4. `node scripts/veri/dogrula.mjs` çalıştır; hata kalmasın.

## Öğün sayma kuralı (her şey dahil fiyat için)

- **Kahvaltı:** turun ilk sabahı otelde değilse 1 eksik.
- **Öğle:** fiyata dahil değilse, bölgede geçen her gün için 1 eksik.
- **Akşam:** yalnızca acenta "son gün akşam yemeği dahil değil" diye yazıyorsa 1 eksik. Dönüş akşamı evde yenecekse sayılmaz.
- Trende yenen öğünler de sayılır.
- Yurt dışına geçen turlarda (`yurtDisi`, ör. Batum) çıkış harcı eklenir. Yurt dışı sağlık sigortası eklenmez, kartta uyarı olarak gösterilir.
- `rota`, `src/data/rotalar.ts` içindeki slug'lardan biri olmalı.
- Müze girişleri dahil değilse Müzekart (300 TL), milli park girişi dahil değilse tahmini park ücreti eklenir.
- Balon, ATV, Türk gecesi eklenmez: isteğe bağlıdır, `istegeBagli` alanında listelenir.

Tahmin tutarları `TAHMINLER` tablosunda, kaynak ve güven düzeyiyle. Güveni "düşük" olanlar (kahvaltı, öğle, milli park) ilk fırsatta gerçek fiyatla değiştirilmeli.

## Aynı tur, birden çok acenta

Bazı acentalar aynı programı satıyor. Aynı tur kodu ya da birebir aynı kalkış noktaları ve saatleri görülünce ilanlara aynı `ortakProgram` anahtarı verilir. Şu an Kapadokya'da iki, Doğu Ekspresi'nde bir, GAP'ta bir ortak program var (anahtarlar bölge dosyalarında). Kamuya açık belgelerde ve sitede acenta adları "aynı programı satıyor" diye yan yana yazılmaz; site yalnızca "bu tur N acentada" der.

## Eskimiş ilan kuralı

`src/lib/tipler/ilan-gorunurlugu.ts` bir ilanın sitede nasıl görüneceğini söyler (`ilanGorunurlugu`, `gorunenIlanlar`):

- Kaldırılan ya da bütün kalkışları geçmiş ilan gizlenir.
- Son kontrolü 14 günü geçen ilan "bilgi eski olabilir" etiketiyle gösterilir.
- Son kontrolü 30 günü geçen ilan gizlenir.

## Yeniden kontrol düzeni

- Kim: Veri ekibi (Claude). Emre'nin zamanı gerekmez.
- Ne sıklıkla: her ilan 14 günde bir. Açılıştan sonra yük bölünür: her hafta ilanların yarısı (yaklaşık 20 ilan).
- Nasıl: acenta sayfası WebFetch ile okunur; fiyat, tarih, dahil olanlar, duraklar ve `gunler` karşılaştırılır, `sonKontrol` o gün yapılır. WebFetch'in açamadığı siteler ve ayda bir Bakanlık sorgusu Emre'nin Chrome'u (Claude in Chrome) üzerinden yapılır.
- Bağlantılar: `.github/workflows/veri-baglantilari.yml` her pazartesi `scripts/veri/baglantilari-dene.mjs` ile acenta ve ilan bağlantılarını dener; kırmızıysa o hafta ilk iş kırık bağlantı düzeltilir ya da ilan kaldırılır.

## Bakım

- Son kontrolü 14 günü geçen ilan, denetim betiğinde uyarı verir; yeniden bakılır ya da kaldırılır.
- Bakanlık sorgusu ayda bir yenilenir.
- Her yıl 1 Ocak'ta yurt dışı çıkış harcı (`YURT_DISI_CIKIS_HARCI`) ve Müzekart ücreti Resmî Gazete / Bakanlık duyurusuna göre güncellenir.
- "Bu tur sizin mi?" ile gelen kaldırma isteği 48 saat içinde `durum: "kaldirildi"` yapılır.

## Gerçek veri açılışı (Emre onay verince)

Harita ve Turlar ekibiyle aynı gün, üç bölge birlikte açılır. Açılıştan önceki 48 saat içinde:

1. Bakanlık sorgusu bütün acentalar için yenilenir; `GEÇERLİ` olmayan acentanın ilanları `kaldirildi` yapılır, `SORGU` tarihi güncellenir.
2. Her ilan acentanın sayfasında yeniden açılır: fiyat, tarihler, dahil olanlar, duraklar ve `gunler`. Geçmiş kalkışlar silinir, satışı kapanan ilan `kaldirildi` olur, `sonKontrol` o gün yapılır.
3. `node scripts/veri/dogrula.mjs` uyarısız geçmeli (son kontrol ve Bakanlık sorgusu uyarısı dahil).
4. Kalkışı kalmayan rota için Harita ve Turlar'a haber verilir (sayfada "İlk tarihler … açılıyor" kartı).
5. Veri PR'ı Denetim'e gider; siteye bağlayan PR ile aynı toplu onayda birleşir.
