# Denetim kontrol listesi

Her PR, Emre'ye gitmeden önce Denetim ekibi tarafından bu listeyle denetlenir. Geçen PR'a "Denetim: geçti" yorumu yazılır. Hukuki maddeler ön değerlendirmedir, avukat görüşü değildir.

## Kod ve derleme

- [ ] Otomatik kontrol ("Denetle ve derle") yeşil.
- [ ] `npm ci`, `npm run lint`, `npm run build`, ardından `npx tsc --noEmit` temiz.
- [ ] PR tek işi yapıyor ve yalnızca sahibinin dosya alanına dokunuyor (bkz. `docs/EKIP.md`); ortak dosyaya dokunuyorsa nedeni açıklamada yazılı.
- [ ] Koda şifre, anahtar ya da kişisel bilgi yazılmamış (depo herkese açık).

## Tarayıcıda deneme

Statik çıktı (`out/`) yerel sunucuda Playwright ile açılır.

- [ ] Ekran boyutları: 1920×945, 1280×720, 1024×700 ve iPhone 13.
- [ ] Sayfa hatası ve konsol hatası yok.
- [ ] Dış sunucuya istek yok (yazı tipi, betik, harita, ölçüm).
- [ ] Yatay taşma yok.
- [ ] Değişen akış klavyeyle de yapılabiliyor (Tab sırası, Enter, Esc).
- [ ] Fareyle de denenir: görünen ve tıklanır gibi duran her öğenin (simge, harita etiketi, kart) üstüne fare tek tek götürülür. Her biri bir tepki veriyor (imleç, parlama, ad etiketi) ve tıklayınca doğru yere gidiyor. Bağlantı listesini saymak yetmez; Playwright'ta öğenin birkaç noktasında `document.elementFromPoint` ile üstteki öğe kontrol edilir (sayfa `behavior: "instant"` ile kaydırılarak).
- [ ] Aynı görünen öğelerden bazıları bilerek tepkisiz bırakıldıysa (ör. sayfası olmayan yer), bu PR'da ve onay kartında açıkça yazılır; ziyaretçiye bozuk gibi görünüp görünmeyeceği tartışılır.

## Erişilebilirlik ve hız

- [ ] axe-core (WCAG 2 A/AA): ciddi ya da kritik bulgu yok.
- [ ] Görsellerin ve haritaların metin karşılığı var; başlık sırası doğru.
- [ ] Sayfanın JS boyutu not edilir; belirgin artış açıklanır.

## Hukuki çizgi

- [ ] Satış, rezervasyon ve ödeme yok; satın almanın acentanın sitesinde olduğu yazıyor.
- [ ] Site `noindex`; "Tasarım aşaması" bandı ve örnek veri etiketleri duruyor.
- [ ] Acenta sitelerinden kopyalanmış program metni ya da fotoğraf yok.
- [ ] Tur ilanlarında "son kontrol" tarihi ve "fiyatı acentadan teyit edin" notu var.
- [ ] Acenta rozeti "Belgesi Bakanlık kaydında doğrulandı (tarih)" diyor; TÜRSAB adı ya da logosu kullanılmıyor.
- [ ] Reklam her zaman "Reklam" etiketli.
- [ ] Çerez kullanan ölçüm ya da reklam betiği yok. Eklenirse rızadan önce çalışmıyor ve Kabul / Reddet / Tercihler düğmeleri eşit.
- [ ] Dış sunucudan yazı tipi ya da betik çeken yeni bağımlılık yok.
- [ ] İletişim formu varsa yanında aydınlatma metni bağlantısı var.
- [ ] E-posta listesi formu varsa onay kutusu önceden işaretli değil.
- [ ] Kullanılan veri ve kütüphanelerin lisansı ve atfı yerinde (ör. OpenStreetMap ODbL).

## Eklemeden sonra

- [ ] Canlı sitede (https://tourscope.github.io/tur-gezi-sitesi/) değişen sayfa açılıp kontrol edilir: sayfaların açılması yetmez, değişen etkileşim (fare, tıklama, pencere) canlıda da bir kez denenir.
