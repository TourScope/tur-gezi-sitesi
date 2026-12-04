# Gerçek tur verisi

Sahibi: Veri ekibi. Tipler `src/lib/tipler/`, veri bu klasörde. Kurallar: [docs/EKIP.md](../../docs/EKIP.md).

## Dosyalar

| Dosya | Ne var |
| --- | --- |
| `src/lib/tipler/tur-ilani.ts` | `Acenta`, `TurIlani`, `Durak` tipleri |
| `src/lib/tipler/her-sey-dahil.ts` | Her şey dahil tahmini, tahmin tablosu, aynı rotayı tek kartta toplama (`rotayaGoreGrupla`) |
| `kapadokya/acentalar.ts` | 19 acenta, Bakanlık kaydıyla |
| `kapadokya/ilanlar.ts` | 20 ilan, 11 acentadan |
| `kapadokya/duraklar.ts` | Durak sözlüğü (ad, il, konum) |
| `dogrula.mjs` | Denetim betiği: `node scripts/veri/dogrula.mjs` |

## İlan nasıl girilir

1. Acenta Bakanlığın [acenta sorgusunda](https://yatirimisletmeleruygulama.kultur.gov.tr/acente.web.sorgu/sorgu/acentesorgu) "GEÇERLİ" mi? Değilse ilan girilmez. Kayıttaki unvanları ve sorgu tarihini `acentalar.ts`'e yaz. Sorgu sayfası bu ortamdan kapalı; tarayıcıdan yapılır.
2. Acentanın tur sayfasından yalnızca bilgiyi al: duraklar, gece ve gün sayısı, kalkış şehirleri, tarihler, kişi başı iki kişilik oda fiyatı (en ucuz otel), dahil olanlar. Program metni, başlık ve fotoğraf kopyalanmaz; `ad` kendi kısa cümlemizdir.
3. Sayfada çelişki varsa (başlıkta 1 gece, programda 2 gece gibi) programa göre gir, `not` alanına yaz.
4. `node scripts/veri/dogrula.mjs` çalıştır; hata kalmasın.

## Öğün sayma kuralı (her şey dahil fiyat için)

- **Kahvaltı:** turun ilk sabahı otelde değilse 1 eksik.
- **Öğle:** fiyata dahil değilse, bölgede geçen her gün için 1 eksik.
- **Akşam:** yalnızca acenta "son gün akşam yemeği dahil değil" diye yazıyorsa 1 eksik. Dönüş akşamı evde yenecekse sayılmaz.
- Müze girişleri dahil değilse Müzekart (300 TL), milli park girişi dahil değilse tahmini park ücreti eklenir.
- Balon, ATV, Türk gecesi eklenmez: isteğe bağlıdır, `istegeBagli` alanında listelenir.

Tahmin tutarları `TAHMINLER` tablosunda, kaynak ve güven düzeyiyle. Güveni "düşük" olanlar (kahvaltı, öğle, milli park) ilk fırsatta gerçek fiyatla değiştirilmeli.

## Aynı tur, birden çok acenta

Bazı acentalar aynı programı satıyor. Aynı tur kodu ya da birebir aynı kalkış noktaları ve saatleri görülünce ilanlara aynı `ortakProgram` anahtarı verilir. Şu an Kapadokya'da iki ortak program var (anahtarlar `ilanlar.ts` içinde). Kamuya açık belgelerde ve sitede acenta adları "aynı programı satıyor" diye yan yana yazılmaz; site yalnızca "bu tur N acentada" der.

## Bakım

- Son kontrolü 14 günü geçen ilan, denetim betiğinde uyarı verir; yeniden bakılır ya da kaldırılır.
- Bakanlık sorgusu ayda bir yenilenir.
- "Bu tur sizin mi?" ile gelen kaldırma isteği 48 saat içinde `durum: "kaldirildi"` yapılır.
