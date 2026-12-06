# Hukuki sayfalar (/cerezler, /kvkk, /kullanim-sartlari)

> **Avukat okuması bekleyen taslak.** Bu tarif ve bu sayfalardaki metinler ön değerlendirmedir, hukuki görüş değildir. Yayından önce avukat okur; o zamana kadar her üç sayfanın en üstünde aynı not görünür.

Sahibi: Bilgi sayfaları ekibi. Kalıp: bilgi sayfalarının ortak kalıbı ([nasil-calisir.md](nasil-calisir.md)): ortada tek sütun, en fazla 720 px. Kaynak: Araştırma ekibinin ön değerlendirmesi ([Araştırma 1](https://claude.ai/artifact/RhjCA4G2xJhGvB6vgLvjuE)).

## Ortak kurallar

- Sayfanın en üstünde sarı zeminli not: "Bu metin taslaktır ve yayından önce hukukçu tarafından gözden geçirilecektir." Avukat onayı gelince kalkar.
- Başlığın altında "Son güncelleme: <tarih>" satırı.
- Site adı, iletişim e-postası ve veri sorumlusu bilgisi metne elle yazılmaz; `src/lib/site.ts`'ten gelir. Bugün e-posta yer tutucudur (`iletisim@example.com`).
- **Bilinmeyeni uydurma:** veri sorumlusunun kim olduğu (şirket, şahıs, adres, MERSİS) henüz kararlaştırılmadı. Metinde bunun yerine görünür bir yer tutucu durur: "[Veri sorumlusu: karar bekliyor]". Bu karar Emre'ye yayından önce sorulacak (Araştırma listesinde).
- Yalnızca sitede bugün gerçekten olan ya da kararlaştırılan şeyler yazılır. Olmayan özellik (form, e-posta listesi, üyelik, reklam çerezi) anlatılmaz.

## /cerezler (Çerez politikası)

Bilinen gerçekler:

1. **Site çerez kullanmaz.** Onay bandı yoktur, çünkü onay gerektiren çerez ya da izleme yoktur.
2. **Kaydedilen turlar (yerel depo):** "Kaydet" ile kaydedilen turların kimlikleri yalnızca ziyaretçinin tarayıcısında, yerel depoda (`localStorage`, anahtar adı `kayitli-turlar`) tutulur. Kişisel veri içermez, hiçbir sunucuya gönderilmez. "Listeyi temizle" düğmesiyle ya da tarayıcının site verilerini silerek kaldırılabilir. Ziyaretçinin kendi istediği bir işlev olduğu için onay gerektirmez (ön değerlendirme).
3. **Ziyaretçi sayacı (GoatCounter):** sayfa görüntülemelerini saymak için çerezsiz bir sayaç kullanılacak. Çerez bırakmaz; sayım sırasında IP adresi ve tarayıcı bilgisi sayacın sunucusunda işlenir. Sayaç henüz siteye eklenmedi; bu madde sayaç eklenince görünür olur (o zamana kadar "Kullanmayı planladığımız" başlığı altında).
4. Sayfada küçük bir tablo: Ad · Ne için · Nerede tutulur · Ne kadar süre.

| Ad | Ne için | Nerede | Süre |
| --- | --- | --- | --- |
| `kayitli-turlar` | Kaydettiğin turları hatırlamak | Tarayıcının yerel deposu | Sen silene kadar |
| GoatCounter (planlanan) | Sayfa görüntülemelerini saymak | Sayacın sunucusu; çerez yok | Hizmetin kendi saklama süresi |

## /kvkk (Kişisel verilerin korunması, aydınlatma metni)

Bilinen gerçekler:

1. **Veri sorumlusu:** yer tutucu ("[Veri sorumlusu: karar bekliyor]").
2. **Hangi veriler, ne zaman:**
    - Ziyaretçi sayacı (planlanan): IP adresi ve tarayıcı bilgisi, sayfa sayımı için.
    - İletişim: ziyaretçi e-posta ile yazarsa, e-posta adresi ve mesajı yalnızca cevap vermek için.
    - Kaydedilen turlar kişisel veri değildir ve bize gelmez (bkz. /cerezler).
3. **Yurt dışına aktarım:** sayacın sunucuları Türkiye dışında olabilir. Bu madde avukat listesinde (KVKK md. 9); metinde "avukat görüşü bekleniyor" notuyla durur.
4. **Haklar:** KVKK md. 11'deki haklar kısa bir listeyle ve başvuru yolu olarak iletişim e-postası.
5. Bugün olmayanlar yazılmaz: iletişim formu, e-posta listesi, üyelik. Bunlar gelince bu sayfa güncellenir.

## /kullanim-sartlari (Kullanım şartları)

Bilinen gerçekler (sitenin kendi kuralları):

1. **Site tur satmaz.** Rezervasyon ve ödeme alınmaz; "İncele" ya da "Acentanın sayfasına git" düğmesi ziyaretçiyi acentanın kendi sitesine gönderir. Satın alma, iptal ve iade acenta ile ziyaretçi arasındadır.
2. **Bilgi doğruluğu:** her ilanda son kontrol tarihi yazar; fiyatlar ve tarihler değişebilir, ziyaretçi acentadan teyit eder. "Her şey dahil" fiyat bir tahmindir.
3. **Acenta doğrulaması:** "Belgesi Bakanlık kaydında doğrulandı (tarih)" ifadesinin anlamı. Örnek veri döneminde doğrulama henüz yapılmadığı için bu madde "planlanan" diye işaretli durur.
4. **Reklam:** ücretli ilanlar her zaman "Reklam" etiketi taşır (bugün ücretli ilan yok).
5. **İçerik:** tur özetleri bizim cümlelerimizdir; acentaların metin ve fotoğrafları kopyalanmaz. Bir acenta ilanını düzeltmek ya da kaldırmak isterse İletişim üzerinden yazar.
6. **Harita verisi:** il sınırları Natural Earth, yer adları OpenStreetMap katkıda bulunanlar (ODbL).
7. **Yanlış bilgi bildirimi:** İletişim sayfasındaki "Yanlış bilgi bildir" yolu.

## Kabul ölçütleri

- [ ] Üç sayfada da en üstte "taslak, avukat okuması bekliyor" notu var.
- [ ] Veri sorumlusu bilgisi uydurulmamış; görünür yer tutucu duruyor.
- [ ] Çerez sayfasındaki anahtar adı koddaki (`src/lib/kayitlar.ts`) adla aynı.
- [ ] GoatCounter maddesi, sayaç eklenene kadar "planlanan" olarak işaretli.
- [ ] Site adı ve e-posta `site.ts`'ten geliyor.
- [ ] Alt bilgideki bağlantılar üç sayfayı açıyor.

## Avukat listesi (yayından önce)

Veri sorumlusunun kimliği, KVKK md. 9 yurt dışı aktarım (sayaç), localStorage'ın onaysız kullanımı, kullanım şartlarındaki sorumluluk sınırları, acenta bilgilerinin yayımlanması.
