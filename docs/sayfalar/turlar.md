# Turlar (/turlar)

Sahibi: Harita ve Turlar ekibi. Bugünkü hali PR #3 ile geldi (Zillow düzeni: üstte arama ve filtreler, solda tam ekran Türkiye haritası, sağda kartlar; telefonda önce liste, "Haritada gör" ile harita). Bu tarif, o halin üstüne gelecek eklemeleri anlatır. Kaynak: Fikir ekibinin önerileri F1, F4, F5 (yalnızca kaydet), F7, F9 (Ürün ve UX kabul etti, 4 Aralık 2026).

Sıra: 1) rotaya göre gruplu liste, 2) "Ne zaman?" filtresi ve Ulaşım filtresi, 3) ana sayfa çipleri, 4) yanlış bilgi bağlantısı, 5) kaydet, 6) harita görünümü ve telefonda harita. Her biri ayrı PR olabilir.

## 0. Yer süzgeci ve aramada yer seçimi

- `?yer=<slug>` adresi listeyi o gezilecek yere uğrayan turlara indirir, haritayı o yerin rotalarına yakınlaştırır (PR #13). Gruplu görünümde de aynı süzgeç geçerli.
- Ana sayfadaki büyük aramada ve Turlar'daki aramada sayfası olan bir gezilecek yer (ör. Göbeklitepe) seçilince doğrudan `?yer=<slug>` açılır. Sayfası olmayan duraklar (ör. Tuz Gölü) eskisi gibi bulunduğu ille açılır.
- Seçili yer filtre çubuğunda kaldırılabilir bir çip olarak görünür ("Göbeklitepe ✕").

## 1. Rotaya göre gruplu liste (F1)

**Neden:** aynı rotayı yapan acentaların kartları birbirinin aynısı görünüyor; sitenin asıl işi olan "bir rota, çok acenta" karşılaştırması bugün yalnızca ana sayfadaki örnek tabloda var.

- **Varsayılan görünüm gruplu.** Her rota tek kart: rotanın küçük haritası, rota adı, "N acenta", her şey dahil fiyat aralığı ("yaklaşık X – Y TL"), gece aralığı, en yakın kalkış, kalkış şehirleri. Kart başlığında en uygun her şey dahil fiyat öne çıkar.
- **Kartı açınca** (aynı yerde aşağı doğru açılır, sayfa değişmez): o rotanın bütün turları bir karşılaştırma tablosunda. Sütunlar: acenta, gece, kalkış şehri, ulaşım, başlangıç fiyatı, her şey dahil tahmini fiyat, sıradaki kalkış, son kontrol, "Acentada incele ↗". Satırlar her şey dahil fiyata göre sıralı. Tur sayfası olursa her satırda "Ayrıntılar" bağlantısı.
- **Filtreler gruba da uygulanır:** acenta sayısı ve fiyat aralığı yalnızca filtreye uyan turlardan hesaplanır; hiç turu kalmayan rota listeden düşer.
- **"Tek tek göster" anahtarı** listenin üstünde, sıralamanın yanında. Seçilince bugünkü tur kartları gelir. Seçim adrese yazılır (`?gorunum=tek`).
- **Sıralama (gruplu):** Önerilen, Fiyat (rotanın en uygun her şey dahil fiyatı), Süre, Acenta sayısı.
- **Harita:** gruplu kart üstüne gelinince ya da açılınca rota çizgisi öne çıkar (bugünkü kart davranışı).
- **Rotası eşleşmeyen tur** (ileride gerçek veride olacak): kendi başına tek kart olarak listenin sonunda, "Bu tur için karşılaştırma yok" notuyla.
- **Telefonda:** gruplu kart tam genişlik; açılınca tablo yerine alt alta küçük satır kartları (acenta, her şey dahil fiyat, gece, "Acentada incele").
- **Uygulama kararları (PR #14, Ürün ve UX kabul etti):** tablo yalnızca kart en az 48rem genişken çıkar; daha dar kartta (dizüstü dahil) aynı içerik satır kartlarıyla gelir. Tabloda düğme yazısı "İncele ↗", ekran okuyucu acenta adıyla tam cümle okur. Geniş ekranda rota kartı açılınca harita o rotaya yakınlaşır. Haritadaki fiyat etiketi ya da `?rota=` o rotanın kartını açık getirir. Gruplu "Önerilen" sırası ana sayfadaki rota sırasıyla aynı. Örnek veride "Acentada incele" pasif ve "Örnek veri" notlu.
- **Arama önerisi:** bir gezilecek yerle aynı noktadaki durak ayrıca önerilmez (ör. "efes" yazınca yalnızca yer sayfası olan "Efes Antik Kenti").

**Kabul ölçütleri:**

- [ ] Sayfa gruplu açılır; 104 örnek tur 6 rota kartında toplanır.
- [ ] Bir filtre seçilince grup kartındaki acenta sayısı ve fiyat aralığı değişir.
- [ ] "Tek tek göster" bugünkü kart listesini getirir; adres paylaşılınca aynı görünüm açılır.
- [ ] Açılan tabloda en uygun her şey dahil fiyat en üstte; her satırda son kontrol tarihi var.
- [ ] Ücretli bir ilan olursa satırında "Reklam" etiketi var ve tablonun sırasını değiştirmez.
- [ ] Klavyeyle kart açılıp kapanır (Enter, Esc).

## 2. "Ne zaman?" ve Ulaşım filtreleri (F4, F7 için)

- **Ne zaman?** açılır menüsü, iki bölüm: önümüzdeki 12 ay (ay adı ve yıl) ve dönemler: Yılbaşı, Yarıyıl tatili, Ramazan Bayramı, 23 Nisan, 19 Mayıs, Kurban Bayramı, Yaz tatili. Seçilen ayda ya da dönemde en az bir kalkış tarihi olan turlar kalır.
- **Dönem tarihleri tek bir veri dosyasında** durur (ör. `src/data/donemler.ts`, Harita ve Turlar'ın alanı). Bayram tarihleri Diyanet takviminden, okul dönemleri MEB çalışma takviminden alınır; dosyada her dönemin kaynağı ve kontrol tarihi yazar. Geçmiş dönemler menüde görünmez.
- **Ulaşım** filtresi: Otobüsle, Uçakla, Trenle (veride zaten var).
- Telefonda iki filtre de yana kayan düğmeler arasında.
- **Uygulama kararları (PR #15, Ürün ve UX kabul etti):** "Sömestir" yerine MEB'in resmî adı "Yarıyıl tatili". Aralıklar tatile çıkılan günleri kapsar: bayramlarda arife, okul tatillerinde karne günü dahil; kural menüde tek cümleyle yazar. Yaz tatilinin eylül ucu MEB'in yeni yıl takvimi çıkınca eklenir. Bilgisayarda "Ne zaman?" iki sütunlu panel (solda tatiller tarih aralığıyla, sağda aylar).
- "Bayramda" çipi (bölüm 3) en yakın bayramı aynı dönem dosyasından okur.

**Kabul ölçütleri:**

- [ ] "Ramazan Bayramı" seçilince yalnızca o tarih aralığında kalkışı olan turlar kalır; adres paylaşılınca aynı seçim açılır.
- [ ] Bugünden önce biten dönem menüde yok.
- [ ] Her dönemin kaynağı veri dosyasında yazılı.

## 3. Ana sayfa arama çipleri (F7)

Ana sayfadaki büyük arama çubuğunun altında 4 hazır çip. Tıklayınca Turlar sayfası o süzgeçle açılır:

| Çip | Açılan süzgeç |
| --- | --- |
| Bayramda | Ne zaman: en yakın bayram |
| Kısa turlar | Süre: 1-3 gece |
| 10.000 TL altı | Bütçe: 10.000 TL |
| Trenle | Ulaşım: Trenle |

- Çipler bölüm 2 eklenmeden gelmez ("Bayramda" ve "Trenle" ona bağlı).
- Telefonda çipler tek satırda yana kayar.

## 4. Yanlış bilgi bildir (F9)

- Açılan karşılaştırma tablosunun ve tek tur kartının altında küçük bir "Yanlış bilgi bildir" bağlantısı.
- Tek tur kartındaki bağlantı İletişim sayfasını `?konu=yanlis-bilgi&tur=<tur-id>` ile açar; e-posta konu satırına tur adı ve acenta yazılır. Açılan karşılaştırma tablosu bütün rotaya ait olduğu için onun altındaki bağlantı `?konu=yanlis-bilgi&rota=<slug>` gönderir; konu satırına rota adı yazılır (bkz. [iletisim.md](iletisim.md)).

## 5. Kaydet (F5'in ilk yarısı)

- Her tur kartında, karşılaştırma tablosunun her satırında ve tur sayfasında bir kalp düğmesi ("Kaydet" / "Kaydedildi").
- Üst menüde kalp simgesi ve kaydedilen tur sayısı; tıklayınca kaydedilenler Turlar sayfasında açılır (`?kayitli=1`), tek tek görünümde.
- Hesap yok. Kayıt tarayıcının yerel deposunda (localStorage) durur.
- **Araştırma'nın şartları (ön değerlendirme):** yalnızca tur kimlikleri tutulur; kişisel veri tutulmaz ve hiçbir sunucuya gönderilmez; listenin başında "Listeyi temizle" düğmesi var; ziyaretçinin kendi kullandığı, kesinlikle gerekli bir özellik olduğu için onay bandı gerekmez. Çerez politikasına bunu anlatan bir satır eklenir (Bilgi sayfaları ekibi).
- Kaydedilen tur artık yoksa listede "Bu tur kaldırıldı" diye görünür ve tek tıkla listeden çıkar.
- **Uygulama kararları (PR #21, Ürün ve UX kabul etti):** kalp tek tur kartında sağ üst köşede, karşılaştırma satırında "İncele"nin solunda; dolu/boş kalp, üstüne gelince "Kaydet" / "Kaydedildi". Üst menüde sayı 0 iken yalnızca boş kalp. Kaydedilenler görünümünde başlık "Kaydedilen turlar", "Yalnızca bu tarayıcıda saklanır, hesap gerekmez." notu, "Listeyi temizle" ve "Bütün turlar"; filtre, sıralama ve harita yalnızca kaydedilenler içinde çalışır. Kalbi boşaltılan tur sayfa yenilenene kadar listede kalır (geri alınabilsin). Kaldırılan tur: "Bu tur kaldırıldı. Acenta bu turu artık yayınlamıyor ya da tarihleri bitti." ve "Listeden çıkar". Boş liste: "Kaydettiğin tur yok. Beğendiğin turun kalbine dokun, burada görünsün."

**Kabul ölçütleri:**

- [ ] Yerel depoda yalnızca tur kimlikleri var; ağ isteği yok.
- [ ] "Listeyi temizle" her şeyi siler; sayfa yenilenince liste boş.
- [ ] Kalp düğmesi klavyeyle çalışır ve ekran okuyucuya durumunu söyler.

## 6. Harita görünümü ve telefonda harita

Emre 6 Aralık 2026'da "Sade, denizler ve komşularla" yönünü seçti. Renkler, katmanlar ve komşu ülke verisi Harita ve Turlar ekibinin tarifinde: proje dosyalarında `turla-tasarim/harita-yonleri/tarif.md`. Bu bölüm yalnızca kullanıcının gördüğü davranışı anlatır.

**Görünüm (1. adım):**
- Zemin sakin, renk yalnızca veride (rota çizgisi, fiyat etiketi).
- Başlangıç görünümü Türkiye sınırlarına sığar, kenarda küçük pay ve üstteki düğmeler için yer kalır. Komşu ülkeler ve denizler yalnızca çerçevedir; haritada ülke adı yazılmaz. Kıbrıs tek parça çizilir, içinde sınır çizgisi olmaz.
- Fiyat kuralları aynen geçerli: "≈" ve "tahmini, her şey dahil".

**Telefonda alttan kart (2. adım):**
- Bir rota çizgisine, fiyat etiketine ya da mini işarete dokununca alttan o rotanın kartı açılır. Harita kartın üstünde kalan alana göre rotayı sığdırır.
- Kart içeriği: rota adı, "≈ X TL'den · tahmini, her şey dahil", durak sayısı, gece aralığı, en yakın kalkış.
- Düğme: "N turu gör" (listeye, o rotanın grubu açık şekilde gider). Rotada tek tur varsa "Turu incele" (`/turlar/[tur]`).
- Kart açıkken "Listeyi gör" düğmesi gizlenir. Kart ekranın en fazla %40'ını kaplar.
- Kapatma: X düğmesi (44 px), aşağı kaydırma ya da haritada boş yere dokunma. Adres değişmez, tarayıcı geçmişine kayıt eklenmez.
- Erişilebilirlik: kart açılınca odak kart başlığına geçer, kapanınca dokunulan etikete döner. Kart `role="region"` taşır ve aria-label'ı rota adıdır.
- Masaüstünde (1024 px ve üstü) kart yok; şimdiki davranış kalır.

**Mini işaretler (2. adım):**
- Fiyat etiketleri üst üste binerse bazıları küçük noktaya döner; yakınlaşınca fiyat geri gelir.
- Hangi etiketin fiyatı görünür kalacağı şu sırayla belirlenir: önce seçili rota, sonra tur sayısı fazla olan, sonra ucuz olan.
- Nokta 12 px görünür, dokunma alanı 44 px'tir. Noktaya dokununca da aynı kart açılır.

**Gerçek veriyle (3. adım):** her tur kendi duraklarından çizilir. Aynı durak sırasındaki turlar tek çizgi olur ve "N tur" yazar. Aynı yere düşen etiketler birleşir ("3 rota · 7.900 TL'den").

**Kabul ölçütleri:**

- [ ] Telefonda (390 px) ilk açılışta Türkiye ekran genişliğini doldurur.
- [ ] Hiçbir fiyat etiketi başka bir etiketin üstüne binmez.
- [ ] Kart ve "Listeyi gör" aynı anda görünmez; kart üç yoldan da kapanır.
- [ ] Kart klavyeyle ve ekran okuyucuyla kullanılabilir; odak doğru yere döner.
- [ ] Dış harita servisine istek yok; harita altında OpenStreetMap ve Natural Earth yazısı var.

## Bu tarifte olmayanlar

- **Farklı rotalardaki turları yan yana karşılaştırma:** şimdilik yok; aynı rotadaki karşılaştırmayı gruplu görünüm yapıyor. Gerçek kullanımda istenirse yeniden ele alınır.
