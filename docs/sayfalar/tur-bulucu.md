# Tur bulucu (/tur-bulucu)

Sahibi: Harita ve Turlar ekibi (sayfa ve eşleştirme), İçerik ekibi ("gezgin tipi" metinleri). Kaynak: Fikir ekibinin F15 önerisi ([öneri](https://claude.ai/artifact/CBxhVBtTWkCXYfsBmH4WPd)); Emre 12 Aralık 2026'da onayladı. İlk adımda yapay zeka yok. Bir ay sonra kullanım sayılarına bakılıp karar verilecek.

**Sıra:** yayın öncesi işlerin önüne geçmez; ne zaman yapılacağına planlama karar verir.

## Amaç

Ne istediğini bilmeyen ziyaretçi 5 dokunuşta kendine uyan 3 rotayı görür. Sonra Turlar sayfasına o seçimlerle geçer. Yazı yazmak yok, hesap yok, satış yok.

## Temel kural: cevap = filtre

Her cevap Turlar sayfasındaki bir filtrenin bir değeridir (`src/lib/tur-aramasi.ts`, `adresiOku`). Yeni veri alanı gerekmez. "Bütün uygun turları haritada gör" düğmesi aynı turları gösterir: bulucunun bulduğu ile Turlar sayfasının gösterdiği hiç ayrışmaz. "Fark etmez" o filtreyi boş bırakır.

Fikir önerisindeki "Kimle gidiyorsun?" sorusu çıkarıldı, çünkü veride karşılığı yok. Sorup cevabı kullanmamak ziyaretçiyi yanıltır. Onun yerine kalkış şehri soruluyor; gerçek eşleştirmede en çok işe yarayan cevap bu. "Baharda" seçeneği de çıkarıldı, çünkü tek bir filtre değerine denk gelmiyor.

## Sorular

Her ekranda bir soru vardır. Seçeneğe dokununca sonraki soruya geçilir. Her soruda "Fark etmez" seçeneği olur.

| # | Soru | Seçenekler | Filtre |
| --- | --- | --- | --- |
| 1 | Ne zaman gitmek istersin? | Bu ay · Gelecek ay · en yakın 2 tatil dönemi (ör. "Yarıyıl tatili, 17–30 Oca") · Fark etmez | `zaman` (ay `2027-01` ya da dönem kimliği, `donemler.ts`) |
| 2 | Ruhun ne çekiyor? | `temaAdlari`'ndaki temalar (Tarih ve kültür, Doğa ve yayla, Kar ve kış, Deniz ve koy, Lezzet, İnanç) · Fark etmez | `tema` |
| 3 | Kaç gece kaçabilirsin? | 1-3 gece · 4-5 gece · 6 gece ve üstü · Fark etmez | `sure` (`kisa`, `orta`, `uzun`) |
| 4 | Kişi başı bütçen ne kadar? | 10.000 TL'ye kadar · 15.000 · 20.000 · 30.000 · Fark etmez | `butce` (`butceSecenekleri`, her şey dahil tahmini toplam) |
| 5 | Nereden yola çıkacaksın? | Turların kalkış şehirleri, en çok turu olan 5'i önce, gerisi "Başka şehir" altında · Fark etmez | `kalkis` |

- **Seçenekler veriden gelir.** Bitmiş dönem, hiç turu olmayan tema ya da kalkış şehri gösterilmez. Gerçek veri gelince liste kendiliğinden değişir.
- Seçeneğin yanında tur sayısı yazmaz.
- **Görsel:** her seçenekte kodla çizilmiş küçük bir simge olur. Ana sayfa simgeleriyle aynı çizgide olur; fotoğraf ya da başkasının çizimi kullanılmaz. Seçenek metni İçerik ekibinin elinden geçer ama filtre değeri değişmez.

## Ekran düzeni

- **Giriş:** ana sayfada, arama çiplerinin altında "Kararsız mısın? 5 soruda sana tur bulalım" düğmesi; `/tur-bulucu` açılır. Turlar sayfasında sonuç çıkmadığında da "Tur bulucuyu dene" bağlantısı olur.
- **Soru ekranı:**
  - Üstte ilerleme ("2 / 5" ve çubuk) ile "Geri" düğmesi.
  - Ortada büyük soru başlığı; altında seçenekler. Seçenekler telefonda tek sütun, geniş ekranda 2 ya da 3 sütun.
  - Her seçenek en az 56 px yüksekliğinde.
  - Sayfa tek sütundur, en fazla 720 px genişliktedir, Turlar'ın filtre çubuğu yoktur.
- **Geri:** "Geri" önceki soruya döner, önceki cevap seçili görünür. Tarayıcının geri düğmesi bulucudan çıkar; sorular arası geçiş tarayıcı geçmişine yazılmaz.
- **Hareket:** sorular arasında kısa kayma olur; hareket azaltılmışsa geçiş anında yapılır.

## Sonuç ekranı

Yukarıdan aşağıya:

1. **Gezgin tipi:** büyük başlık ve tek cümle (ör. "Sen bir *Kar Ekspresi Romantiği*sin").
   - Tip yalnızca 2. sorunun (tema) cevabından seçilir: 6 tema ve "Fark etmez" için 7 tip.
   - Metinleri İçerik ekibi yazar, cinsiyet ve yaş varsaymaz, "sen" diye hitap eder.
   - Tip yalnızca süstür, sıralamayı değiştirmez.
   - Metinler (taslak: Fikir ekibi, İçerik ekibi açılınca gözden geçirebilir):

     | Tema | Tip | Cümle |
     | --- | --- | --- |
     | tarih | Zaman Yolcusu | Taş sokaklarda yürüyüp her duvarın ardındaki hikâyeyi merak edersin. |
     | doga | Yayla Ruhu | Sisli bir sabah, yeşil bir yamaç ve sıcak bir çay sana yeter. |
     | kis | Kar Gezgini | Karla kaplı bozkırı izlemek için kışı beklersin. |
     | deniz | Koy Kâşifi | Antik bir kentin taşlarında yürür, günü masmavi bir koyda bitirirsin. |
     | lezzet | Lezzet Avcısı | Bir şehri önce mutfağından, sofrasından ve çarşısından tanırsın. |
     | inanc | Huzur Arayıcısı | Eski ibadet yerlerinin sessizliğinde biraz durmak sana iyi gelir. |
     | Fark etmez | Meraklı Gezgin | Nereye gittiğin değil, yola çıkmak önemli. Sana birkaç farklı rota seçtik. |

     "Kar Gezgini" cümlesinde tren geçmez, çünkü kış rotalarının hepsi trenli değil.
2. **"Cevapların" satırı:** cevaplar küçük çipler halinde ("Yarıyıl tatili · Kar ve kış · 1-3 gece · 20.000 TL'ye kadar · Ankara"). Bir çipe dokununca o soru yeniden açılır, cevap değiştirilince sonuç ekranına geri dönülür.
3. **En uygun 3 rota kartı:**
   - Bütün cevaplara uyan en az bir turu olan rotalar listelenir.
   - Sıra: rotanın uyan turları içindeki en düşük her şey dahil tahmini fiyat, eşitse en yakın kalkış.
   - Tema "Fark etmez" ise 3 kart mümkün olduğunca farklı temalardan seçilir: aynı sırayla gidilir, ana teması (`temalar[0]`) daha önce seçilen bir kartınkiyle aynı olan rota atlanır; 3'e tamamlanamazsa atlananlar sırayla eklenir.
   - Her kartta:
     - rotanın küçük haritası, rota adı;
     - "≈ X TL'den · tahmini, her şey dahil" (uyan turlardan hesaplanır);
     - "N tur uyuyor", en yakın uyan kalkış tarihi;
     - **"Neden sana uygun"** satırı, cevaplardan kurulur: "Yarıyıl tatilinde kalkışı var · 3 gece · bütçene uyuyor · Ankara kalkışlı". "Fark etmez" denen soru bu satırda geçmez.
   - Karta tıklayınca Turlar sayfası açılır. Adreste aynı filtreler ve `&rota=<slug>` olur, o rotanın grubu açık gelir. Rotada uyan tek tur varsa `/turlar/[tur]` açılır.
   - 3'ten az rota uyuyorsa uyan kadar kart gösterilir.
4. **"Bütün uygun turları haritada gör (N tur)":** `/turlar/?zaman=…&tema=…&sure=…&butce=…&kalkis=…` adresine gider. "Fark etmez" denen filtreler adrese yazılmaz.
5. **Paylaş:** "WhatsApp'ta paylaş" ve "Bağlantıyı kopyala". Telefonda tarayıcının paylaşma menüsü varsa (`navigator.share`) o açılır.
   - Mesaj: "Ben *Kar Ekspresi Romantiği* çıktım. Sen ne çıkacaksın? <bağlantı>". Site adı `site.ts`'ten alınır.
   - WhatsApp bağlantısı `https://wa.me/?text=…` olur. Yalnızca tıklanınca açılır, sayfaya dış betik eklenmez.
6. **Yeniden başla** bağlantısı.

Örnek veri döneminde sonuç ekranında da "Örnek veri" notu durur.

**Paylaşılan bağlantıyı açan kişi:** sonuç ekranını görür, en üstte "Arkadaşın *Kar Ekspresi Romantiği* çıktı. Sen de çöz" düğmesi olur. Kartlar ve harita düğmesi normal çalışır.

## Hiç sonuç çıkmazsa

Boş ekran hiç çıkmaz. Cevaplar sırayla gevşetilir ve sonuç veren ilk gevşetme önerilir:

1. kalkış "Fark etmez",
2. bütçe bir üst basamak,
3. süre "Fark etmez",
4. zaman "Fark etmez",
5. tema "Fark etmez".

Metin: "Bu cevaplarla tur bulamadık. Bütçeyi 20.000 TL'ye çıkarırsan 2 rota var." ve "Öyle göster" düğmesi. Düğme o cevabı değiştirir ve sonucu gösterir; cevap çipinde değişen cevap belirgin olur.

Hiçbir gevşetme sonuç vermezse "Bu cevaplara yakın tur yok. Bunlara da bakabilirsin" başlığıyla ana sayfadaki popüler rotalardan ilk 3'ü gösterilir.

Gezgin tipi her durumda gösterilir.

## Veri ve gizlilik

- Cevaplar yalnızca tarayıcıda kalır. Sunucuya gönderilmez, yerel depoya (localStorage) yazılmaz, sayfa kapanınca silinir.
- Sonuç ekranının adresi cevapları `#` sonrasına yazar (`/tur-bulucu/#zaman=…&tema=…`). Sayfa yenilenince ve paylaşılınca sonuç aynı açılır. `#` sonrası tarayıcıdan sunucuya gitmez.
- "Haritada gör" ile Turlar'a geçince filtreler, Turlar'ın bugünkü gibi normal adres parametresine yazılır.
- Kişisel veri sorulmaz. Ad, e-posta, telefon yok.

## Sayım (GoatCounter)

GoatCounter henüz kurulu değil (Çekirdek'in yayın öncesi işi, Fikir F10). Bulucu ondan önce gelirse olay adları şimdiden yazılır ve GoatCounter gelince çalışır. Sayılanlar yalnızca olay adıdır; cevaplar sayılmaz.

| Olay | Ne zaman |
| --- | --- |
| `bulucu-basladi` | 1. soruda bir seçeneğe dokununca (sayfayı açmak sayılmaz) |
| `bulucu-bitti` | Sonuç ekranı ilk kez gösterilince (paylaşılan bağlantıyla açılan sayılmaz) |
| `bulucu-sonuc-yok` | Gevşetme önerisi gösterilince |
| `bulucu-rota-karti` | Sonuçtaki bir rota kartına tıklayınca |
| `bulucu-haritada-gor` | "Bütün uygun turları haritada gör" tıklanınca |
| `bulucu-paylas` | Paylaş ya da kopyala tıklanınca |
| `bulucu-acenta` | Bulucudan gelen ziyaretçi Turlar ya da tur sayfasında "Acentada incele"ye tıklayınca |

**`bulucu-acenta` nasıl bilinir:** bulucudan çıkan bağlantılar `&kaynak=bulucu` taşır. Turlar ve tur sayfası bu değer varken "Acentada incele" olayını `bulucu-acenta` adıyla sayar. Değer ziyaretçi filtre değiştirince de kalır, ama yeni bir sayfa açılınca gider. Çerez ya da yerel depo kullanılmaz.

Bir ay sonra bakılacak üç oran şunlar: başlayanların bitirme oranı, bitirenlerin karta ya da haritaya geçme oranı, bunların acentaya tıklama oranı.

## Kurallar

- Satış ve rezervasyon yok. Son adım her zaman Turlar ya da tur sayfasındaki "Acentada incele".
- Fiyatlar "≈ … tahmini, her şey dahil" kuralıyla verilir. Fiyat, tarih ve acenta adı hep veriden gelir; bulucu kendi metnine rakam yazmaz.
- Reklamlı ilan sıralamada öne konmaz. Gösterilirse "Reklam" etiketi taşır.
- Gezgin tipi metinleri İçerik ekibinden gelir. Abartılı vaat ("en iyi tur", "kaçırma") içermez.

## Erişilebilirlik

- Her soru bir `fieldset`, başlığı `legend` olur. Seçenekler radyo grubu gibi çalışır: ok tuşlarıyla gezilir, Enter ya da Boşluk ile seçilip ilerlenir.
- Soru değişince odak yeni sorunun başlığına geçer. "Soru 2 / 5" ekran okuyucuya duyurulur.
- Sonuç ekranında odak gezgin tipi başlığına geçer.
- Dokunma hedefleri en az 44 px. Odak halkası görünür. Renk tek başına bilgi taşımaz.

## Kabul ölçütleri

- [ ] Ana sayfadaki düğme `/tur-bulucu`'yu açar; 5 soru klavyeyle ve telefonda (390 px) sonuna kadar çözülür.
- [ ] Her cevap Turlar'daki bir filtre değeri. "Haritada gör"ün açtığı liste, bulucudaki rota kartlarının hepsini içerir.
- [ ] Bitmiş dönem ve turu olmayan seçenek görünmez.
- [ ] Hiçbir cevap birleşiminde boş ekran çıkmaz. Gevşetme önerisi ya da popüler rotalar gösterilir.
- [ ] Paylaşılan bağlantı aynı sonucu açar ve "Sen de çöz" düğmesini gösterir.
- [ ] Ağ isteği yok (GoatCounter gelince yalnızca onun sayım isteği); yerel depoya yazılmıyor; cevaplar sunucuya giden adreste yok.
- [ ] GoatCounter olay adları tablodaki gibi.
- [ ] Gezgin tipi sıralamayı etkilemiyor; reklamlı ilan öne geçmiyor.

## Bu tarifte olmayanlar

- **Yapay zeka sohbeti (F15 B):** bir ay sonra sayılara bakılarak Emre karar verir. Sunucu, aylık ücret ve KVKK yurt dışı aktarımı gerektirir.
- **"Kimle gidiyorsun?" ve tempo:** veride karşılığı yok. Gerçek veride "yavaş tempo" ya da "aileye uygun" gibi bir alan olursa soru olarak geri gelebilir.
