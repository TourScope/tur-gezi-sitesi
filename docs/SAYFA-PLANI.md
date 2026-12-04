# Sayfa planı

Çalışma sırası: önce ana sayfa, sonra sekmeler. Her adım ayrı bir dalda hazırlanır ve inceleme isteğiyle (pull request) gelir; beğenilince ana dala eklenir. Ana dala eklenen her şey <https://tourscope.github.io/tur-gezi-sitesi/> adresinde kendiliğinden yayınlanır.

| Sayfa | Adres | Durum |
| --- | --- | --- |
| Ana sayfa | `/` | Tasarlandı (örnek veriyle) |
| Turlar | `/turlar` | Sırada |
| Gezilecek yerler | `/yerler`, `/yerler/[yer]` | Yer tutucu |
| Gezgin notları | `/notlar` | Yer tutucu |
| Nasıl çalışır | `/nasil-calisir` | Yer tutucu |
| Acentalar için | `/acentalar` | Yer tutucu |
| İletişim | `/iletisim` | Yer tutucu |
| Kullanım şartları, KVKK, Çerezler | `/kullanim-sartlari`, `/kvkk`, `/cerezler` | Yer tutucu; metinler hukukçuyla hazırlanacak |

Yer tutucu sayfalar, sayfada ne olacağını madde madde yazar. Menüdeki bütün bağlantılar şimdiden çalışır.

## Ana sayfa (yukarıdan aşağıya)

1. **Tasarım şeridi:** “örnek veri” uyarısı. Yayından önce kalkacak.
2. **Üst menü:** logo, Turlar, Gezilecek yerler, Gezgin notları, Nasıl çalışır, Acentalar için. Telefonda “Menü” düğmesi.
3. **Karşılama:** başlık, üç soruluk arama (Nereye? Bütçe? Neyi seversin?) ve etkileşimli Türkiye haritası (Zillow tarzı keşif haritası):
   - 7 coğrafi bölge renkli, il sınırları belli. Üstteki düğmelerle bölge seçilir.
   - Bir ile tıklayınca (ya da listeden seçince) harita o ile yakınlaşır; yandaki panelde o ilde durağı olan turlar, gezilecek yerler ve “o ilin turlarını göster” düğmesi çıkar.
   - Tur rotaları çizgi, fiyat etiketleri harita üstünde; etiketin üstüne gelince o rota öne çıkar.
   - Telefonda panel haritanın altında; seçilen ilin adı haritanın köşesinde görünür. Harita tam ekrana alınabilir.
4. **Güven şeridi:** satış yapmıyoruz, belgesi görünen acentalar, her şey dahil fiyat, son kontrol tarihi.
5. **Popüler rotalar:** her kartta rotanın yakından haritası, tur sayısı, gece sayısı, sezon ve en düşük başlangıç fiyatı. Telefonda yana kayar.
6. **Örnek karşılaştırma:** aynı rota, farklı acentalar. Başlangıç fiyatı, fiyata dahil olanlar ve her şey dahil tahmini fiyat yan yana.
7. **Gezilecek yerler:** solda harita, sağda liste. Listede bir yerin üstüne gelince haritada noktası öne çıkar.
8. **Nasıl çalışır:** üç adım (Ara, Karşılaştır, Acentada incele).
9. **Gezgin notları:** kısa, onaylı notlar. Telefonda yana kayar.
10. **Acentalara çağrı:** ilanını ücretsiz sahiplen.
11. **Alt bilgi:** Turla’nın acenta olmadığı ve satış yapmadığı; hukuki sayfalar.

## Turlar sayfası (sıradaki adım)

- Solda tur kartları, sağda harita (Zillow düzeni). Haritayı kaydırınca liste de değişir.
- Filtreler: kalkış şehri, tarih, gece sayısı, bütçe, tema, fiyata dahil olanlar.
- Sıralama: her şey dahil tahmini fiyat, başlangıç fiyatı, süre.
- Telefonda harita ile liste arasında tek düğmeyle geçiş.
- Harita: ana sayfadaki keşif haritası burada liste ile birlikte kullanılacak.

## Alınan kararlar

- **Satış yok.** Rezervasyon ve ödeme alınmaz. “Acentada incele” düğmesi acentanın kendi sitesine gider. Gerekçe: Seyahat Acentaları Yönetmeliği paket tur satışını acentalara bırakıyor (ön değerlendirme, avukat görüşü değil).
- **Reklam açıkça etiketlenir.** Ücretli ilanlar her zaman “Reklam” ya da “Öne çıkan” etiketi taşır; sıralamayı gizlice değiştirmez.
- **Her şey dahil tahmini fiyat:** başlangıç fiyatına, fiyata dahil olmayan kalemlerin (akşam yemekleri, müze girişleri, dönüş ulaşımı gibi) tahmini eklenir. Ana sıralama buna göre yapılır.
- **Son kontrol tarihi:** her ilanda bilginin en son ne zaman kontrol edildiği yazar.
- **Arama motorlarına kapalı:** site tamamlanana kadar `noindex`.
- **Harita:** MapLibre (açık kaynak) ve OpenFreeMap altlığı (ücretsiz, anahtarsız, ticari kullanıma açık ama garantisiz; ulaşılamazsa harita altlıksız açılır). İl sınırları Natural Earth (kamu malı). Ayrıntılar README’de.
- **Yayın yeri:** şimdilik GitHub Pages (ücretsiz). Bunun için depo herkese açık; koda şifre ya da gizli anahtar yazılmaz. Site statik olarak derleniyor; sunucu gerektiren özellikler gelince Vercel gibi bir yere taşınacak.
