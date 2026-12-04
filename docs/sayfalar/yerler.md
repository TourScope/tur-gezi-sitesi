# Gezilecek yerler

Sahibi: Yerler ekibi. Tel kafes: [belge](https://claude.ai/artifact/GrFJbufTk8GKQMm9qTNRmE), "Gezilecek yerler" ve "Yer sayfası" bölümleri.

## /yerler

**Amacı:** Türkiye'de görülecek yerleri haritada göstermek ve her yerden o yere uğrayan turlara geçiş vermek.

**Düzen:** Turlar sayfasıyla aynı iskelet: üstte arama ve filtreler, solda tam ekran harita, sağda kartlar. Geniş ekranda sayfa kaymaz, liste kendi içinde kayar. Harita parçası Harita ve Turlar ekibinindir; Yerler ekibi kendi nokta katmanını verir.

1. **Arama ve filtreler:** yer ya da il adı; Kategori (Tarih, Doğa, Deniz, İnanç; birden fazla seçilebilir); Bölge; "UNESCO listesinde"; "Turu olanlar"; Temizle.
2. **Harita (sol):** yalnızca Türkiye ve il sınırları. Her yer kategori renginde bir nokta. İle tıklayınca yakınlaşır ve liste o ile iner. Noktanın üstüne gelince küçük kutu (ad, il, kaç tur uğruyor); tıklayınca listedeki kartı öne getirir ve vurgular. Üst üste binen noktalar sayılı bir kümede toplanır.
3. **Liste (sağ):** başlık ve yer sayısı; sıralama: Önerilen, En çok tur uğrayan, A'dan Z'ye. Kart: görsel, ad, il, kategori ve UNESCO rozetleri, tek cümle özet, "N tur uğruyor". Karta tıklayınca yer sayfası açılır; "N tur" bağlantısı Turlar sayfasını o yere süzülü açar.
4. **Adres:** arama ve filtreler adrese yazılır; paylaşılan adres aynı görünümü açar.

**Telefonda:** önce liste; filtreler yana kayan düğmeler. Altta hep görünen "Haritada gör" düğmesi haritayı tam ekran açar; seçilen yerin kartı haritanın altında çıkar.

**Boş ve hata durumları:** sonuç yoksa "Bu filtrelerle yer bulunamadı" ve Temizle. Harita açılamazsa liste çalışmaya devam eder, haritanın yerinde kısa bir not çıkar. Görseli olmayan yerde kategori renginde sade bir çizim.

**İçerik kuralları:** yer metinleri bizim yazımız; Vikipedi metni kopyalanmaz. Fotoğraf ya bizim ya da lisansı uygun ve kaynağı yazılı. Renk tek başına anlam taşımaz: rozette kategori adı da yazar.

**Kabul ölçütleri:**

- [ ] 1920 × 945 ekranda boş kenar yok; sayfa kaymaz, yalnızca liste kayar.
- [ ] Filtre seçilince harita ve liste birlikte değişir; paylaşılan adres aynı görünümü açar.
- [ ] Noktaya tıklayınca listede o kart görünür ve vurgulanır.
- [ ] 390 px telefonda yatay kaydırma yok; "Haritada gör" her zaman görünür.
- [ ] Filtreler ve kartlar klavyeyle kullanılabilir.
- [ ] Örnek veri etiketi ve harita kaynak yazısı duruyor.

## /yerler/[yer]

**Amacı:** bir yeri kısa ve güvenilir biçimde anlatmak ve o yere uğrayan turlara geçirmek. Haritalı değil, okunan bir sayfa.

**Düzen:** masaüstünde iki sütun: solda bilgi, sağda sayfa kayarken yerinde duran "Buraya uğrayan turlar" kutusu. Telefonda tek sütun; tur kutusu "Neden görülmeli"nin hemen altına iner.

1. **Yol gösterici:** Gezilecek yerler › il › yer. Telefonda yalnızca "‹ Gezilecek yerler".
2. **Başlık:** yer adı, il, kategori rozetleri, varsa UNESCO rozeti.
3. **Büyük görsel:** altında fotoğrafın kaynağı.
4. **Neden görülmeli:** 2-3 cümle.
5. **Kısa tarihçe:** en fazla 150 kelime.
6. **Ziyaret bilgileri:** en iyi mevsim; saat ve giriş ücreti rakam olarak yazılmaz, resmi sayfaya bağlanır; son kontrol tarihi.
7. **Nasıl gidilir:** en yakın havalimanı, otogar, il merkezine uzaklık.
8. **Buraya uğrayan turlar (sağ kutu):** en uygun 2-3 tur (fiyat, gece, rota, acenta) ve "N turu haritada gör" düğmesi (Turlar'ı bu yere süzülü açar). Altında küçük harita: yer ve yakındaki yerler.
9. **Yakındaki yerler:** 3-4 kart; telefonda yana kayar.
10. **Gezgin notları:** bu yerle ilgili onaylı notlar. Gezgin notları sayfası gelene kadar bölüm gizli.

**Boş ve hata durumları:** bu yere uğrayan tur yoksa "Şu an bu yere uğrayan tur yok" ve turu olan en yakın yerin bağlantısı. Olmayan adres 404'e düşer. Görsel yoksa kategori çizimi.

**Kabul ölçütleri:**

- [ ] Masaüstünde tur kutusu sayfa kayarken görünür kalır; telefonda "Neden görülmeli"nin altında.
- [ ] "N turu haritada gör" Turlar sayfasını bu yere süzülü açar ve sayı tutar.
- [ ] Her yer sayfasının kendi başlığı ve açıklaması var.
- [ ] Fotoğraf kaynağı ve resmi bağlantılar görünür; giriş ücreti rakam olarak yazılmamış.
- [ ] 390 px telefonda yatay kaydırma yok.

**Bağımlılıklar:** yer metinleri İçerik ekibinden; tur kartı Harita ve Turlar ekibinden; Turlar sayfasının "yer" süzgecini kabul etmesi (Harita ve Turlar); "Yer" veri tanımı Veri ekibinden; kart ve rozet Çekirdek'in ortak parçalarından.
