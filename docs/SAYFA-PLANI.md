# Sayfa planı

Çalışma sırası: önce ana sayfa, sonra sekmeler. Her adım ayrı bir dalda hazırlanır ve inceleme isteğiyle (pull request) gelir; Denetim geçince sahibi ekip ana dala ekler (kurallar: [EKIP.md](EKIP.md)). Her sayfanın ayrıntılı tarifi [sayfalar/](sayfalar/) klasöründe. Ana dala eklenen her şey <https://tourscope.github.io/tur-gezi-sitesi/> adresinde kendiliğinden yayınlanır.

| Sayfa | Adres | Durum |
| --- | --- | --- |
| Ana sayfa | `/` | Tasarlandı (örnek veriyle) |
| Turlar | `/turlar` | Tasarlandı (örnek veriyle); [eklemelerin tarifi hazır](sayfalar/turlar.md): rotaya göre gruplu liste, "Ne zaman?" filtresi |
| Gezilecek yerler | `/yerler`, `/yerler/[yer]` | Yer tutucu; [tarif hazır](sayfalar/yerler.md) |
| Gezgin notları | `/notlar` | Yer tutucu |
| Nasıl çalışır | `/nasil-calisir` | Yer tutucu; [tarif hazır](sayfalar/nasil-calisir.md) |
| Acentalar için | `/acentalar` | Yer tutucu; [tarif hazır](sayfalar/acentalar.md) |
| İletişim | `/iletisim` | Yer tutucu; [tarif hazır](sayfalar/iletisim.md) |
| Tur sayfası | `/turlar/[tur]` | [Tarif hazır](sayfalar/tur-detay.md): önce sayfa, sonra harita üstü pencere (Emre onayladı) |
| Tur bulucu | `/tur-bulucu` | [Tarif hazır](sayfalar/tur-bulucu.md): 5 soruda 3 rota, yapay zeka yok (Emre onayladı, 12 Aralık 2026) |
| Kullanım şartları, KVKK, Çerezler | `/kullanim-sartlari`, `/kvkk`, `/cerezler` | [Taslak tarif](sayfalar/hukuki-sayfalar.md); metinler yayından önce avukat okuması bekliyor |

Yer tutucu sayfalar, sayfada ne olacağını madde madde yazar. Menüdeki bütün bağlantılar şimdiden çalışır.

## Ana sayfa (yukarıdan aşağıya)

1. **Tasarım şeridi:** “örnek veri” uyarısı. Yayından önce kalkacak.
2. **Üst menü:** logo, Turlar, Gezilecek yerler, Gezgin notları, Nasıl çalışır, Acentalar için. Telefonda “Menü” düğmesi.
3. **Karşılama (Zillow'un ana sayfası gibi):** koyu yeşil zeminde Türkiye silueti (zeminden bir ton açık) ve üstünde gerçek konumlarında 15 tarihi simge (Truva, Ayasofya, Efes, Pamukkale, Aspendos, Mevlana, Safranbolu, Anıtkabir, Kapadokya, Nemrut, Göbeklitepe, Sümela, Mardin, Ani, İshak Paşa; Anıtkabir 12 Aralık 2026'da Emre'nin isteğiyle eklendi); hepsi kodla çizildi, fotoğraf ya da başkasının çizimi yok. Popüler rotalar ince kesik turuncu çizgi, açılışta bir kez çizilir (hareket azaltılmışsa durağan). Emre görünüşü onayladı (5 Aralık 2026). Büyük başlık ve tek bir büyük arama çubuğu (“Nereye gitmek istersin?”).
   - 1280 px ve üstünde başlık tek satır ve ortada, hazır çipler ve bağlantı başlığın altında; arama kutusu haritanın Safranbolu ile Anıtkabir arasındaki simgesiz şeridinde, altındaki çizgiler yumuşak bir maskeyle silinir. 1024 px ve altında harita aramanın altında; telefonda en fazla 7 simge.
   - Her simgenin bir yer sayfası olur ve simge o sayfaya bağlıdır (15'in 15'i). Sayfası olmayan simge derlemeyi durdurur, yani tepkisiz simge siteye çıkamaz. Yeni simge eklemek için önce yer sayfası yazılır. Üstüne gelince ya da klavyeyle odaklanınca simge parlar ve altında yer sayfasının adı küçük bir etiketle çıkar; tıklayınca `/yerler/<yer>` açılır. Ekran okuyucu ve klavye için bağlantılar aramadan, çiplerden ve "bütün turları haritada gör"den sonra gelen "Haritadaki yerler" bölümündedir; çizimin kendisi gizli kalır. Odak halkası görünür, dokunmatik hedef en az 44 px. Rota çizgileri tıklanmaz.
   - Yazdıkça il, bölge, rota ve gezilecek yer önerilir. Seçince Turlar sayfası o seçimle açılır (sayfası olan bir gezilecek yer seçilirse o yere uğrayan turlarla, `?yer=<slug>`; sayfası olmayan bir durak seçilirse bulunduğu ille).
   - Aramanın altında (1280 px ve üstünde başlığın altında) hazır çipler (Bayramda, Kısa turlar, 10.000 TL altı, Trenle) ve “Ya da bütün turları haritada gör” bağlantısı.
   - Çiplerin altında “Kararsız mısın? 5 soruda sana tur bulalım” düğmesi; [tur bulucu](sayfalar/tur-bulucu.md) açılır.
   - Etkileşimli büyük harita ana sayfada değil, Turlar sayfasında.
4. **Güven şeridi:** satış yapmıyoruz, belgesi görünen acentalar, her şey dahil fiyat, son kontrol tarihi.
5. **Popüler rotalar:** her kartta rotanın yakından haritası, tur sayısı, gece sayısı, sezon ve en düşük her şey dahil tahmini fiyat. Telefonda yana kayar.
6. **Örnek karşılaştırma:** aynı rota, farklı acentalar. Başlangıç fiyatı, fiyata dahil olanlar ve her şey dahil tahmini fiyat yan yana.
7. **Gezilecek yerler:** solda harita, sağda liste. Listede bir yerin üstüne gelince haritada noktası öne çıkar.
8. **Nasıl çalışır:** üç adım (Ara, Karşılaştır, Acentada incele).
9. **Gezgin notları:** kısa, onaylı notlar. Telefonda yana kayar.
10. **Acentalara çağrı:** ilanını ücretsiz sahiplen.
11. **Alt bilgi:** Turla’nın acenta olmadığı ve satış yapmadığı; hukuki sayfalar.

## Turlar sayfası (Zillow'un arama sayfası gibi)

- **Üstte:** arama kutusu ve filtreler: bölge, bütçe (her şey dahil fiyata göre), süre, “Neyi seversin?” (tema), kalkış şehri, “Temizle”.
- **Solda harita, sağda tur kartları.** Geniş ekranda sayfa kaymaz, liste kendi içinde kayar.
- **Harita:** sade zemin, denizler ve komşu ülkeler soluk çerçeve olarak görünür (ad yazılmaz), Türkiye açık renkli, il ve bölge sınırları ince çizgi; renk yalnızca rotalarda ve fiyat etiketlerinde (Emre seçti, 6 Aralık 2026; bkz. [sayfalar/turlar.md](sayfalar/turlar.md) 6. bölüm). Bir ile tıklayınca o ile yakınlaşır, ilçe ve kasaba adları çıkar, liste o ilin turlarına iner. Rotalar çizgi, en düşük fiyatları etiket; etikete tıklayınca liste o rotaya iner. “Gezilecek yerler” düğmesi yerleri haritada gösterir.
- **Kart:** rotanın küçük haritası; büyük rakam kişi başı her şey dahil tahmini fiyat, altında acentanın başlangıç fiyatı; gece sayısı, kalkış şehri, ulaşım, durak adları tek satırda, sıradaki kalkış tarihleri, acenta adı ve son kontrol. Telefonda yatay, kısa kart. Kartın üstüne gelince rota haritada öne çıkar. Tek tek görünümde karta tıklayınca 1024 px ve üstünde tur sayfası haritanın üstünde pencerede açılır, daha dar ekranda tam sayfa açılır; gruplu görünümde kart karşılaştırmayı açar, satırlardaki "Ayrıntılar" pencereyi açar (bkz. [sayfalar/tur-detay.md](sayfalar/tur-detay.md)). Haritadaki fiyat etiketleri de her şey dahil fiyatı gösterir.
- **Sıralama:** önerilen, her şey dahil fiyat (önce en uygun ya da en yüksek), süre, en yakın kalkış.
- **Adres:** arama ve filtreler adrese yazılır, paylaşılan adres aynı görünümü açar.
- **Yer süzgeci:** `?yer=<slug>` adresi listeyi o gezilecek yere uğrayan turlara indirir, haritayı o yerin rotalarına yakınlaştırır. Yer sayfasındaki "N turu haritada gör" bu adresi açar.
- **Telefonda:** önce liste; alttaki “Haritada gör” düğmesiyle harita tam ekran açılır. Haritada bir rotaya ya da etikete dokununca alttan rotanın kartı açılır; sığmayan fiyat etiketleri küçük noktaya döner.
- **Sonra:** tarih filtresi, fiyata dahil olanlara göre filtre, haritayı kaydırınca listenin de değişmesi, her tur için ayrı sayfa.

## Alınan kararlar

- **Satış yok.** Rezervasyon ve ödeme alınmaz. “Acentada incele” düğmesi acentanın kendi sitesine gider. Gerekçe: Seyahat Acentaları Yönetmeliği paket tur satışını acentalara bırakıyor (ön değerlendirme, avukat görüşü değil).
- **Reklam açıkça etiketlenir.** Ücretli ilanlar her zaman “Reklam” ya da “Öne çıkan” etiketi taşır; sıralamayı gizlice değiştirmez.
- **Her şey dahil tahmini fiyat:** başlangıç fiyatına, fiyata dahil olmayan kalemlerin (akşam yemekleri, müze girişleri, dönüş ulaşımı gibi) tahmini eklenir. Ana sıralama buna göre yapılır.
- **Son kontrol tarihi:** her ilanda bilginin en son ne zaman kontrol edildiği yazar.
- **Arama motorlarına kapalı:** site tamamlanana kadar `noindex`.
- **Harita:** MapLibre (açık kaynak) ile Türkiye çizilir, komşu ülkeler ve denizler yalnızca soluk çerçevedir; dışarıdan altlık harita çekilmez, harita hiçbir hizmete bağlı değil. İl sınırları ve komşu ülkeler Natural Earth (kamu malı). Şehir, ilçe ve kasaba adları OpenStreetMap verisinden (ODbL: haritada kaynak yazısı durur). Büyük harita ana sayfada değil, Turlar sayfasında. Ayrıntılar README’de.
- **Yayın yeri:** şimdilik GitHub Pages (ücretsiz). Bunun için depo herkese açık; koda şifre ya da gizli anahtar yazılmaz. Site statik olarak derleniyor; sunucu gerektiren özellikler gelince Vercel gibi bir yere taşınacak.
- **Ekip düzeni (4 Aralık 2026):** işler ekipler arasında bölünür; Denetim'den geçen PR'ı sahibi ekip ekler. Emre'ye yalnızca ad ve marka, büyük yön değişikliği, para ve hukuki taahhüt gider. Ayrıntı: [EKIP.md](EKIP.md).

## Bekleyen düzeltmeler

- **Rozet kontrastı (Çekirdek):** ana sayfadaki açık yeşil zeminli rozetlerde yazı kontrastı düşük (Denetim, axe: 10 öğe).
