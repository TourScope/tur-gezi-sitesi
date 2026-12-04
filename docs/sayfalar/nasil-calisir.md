# Nasıl çalışır (/nasil-calisir)

Sahibi: Bilgi sayfaları ekibi. Tel kafes: [belge](https://claude.ai/artifact/GrFJbufTk8GKQMm9qTNRmE), "Bilgi sayfaları: ortak kalıp".

**Amacı:** güven. Ziyaretçi "site neden bedava, fiyatlar doğru mu, sıralamayı kim belirliyor" sorularına tek sayfada cevap bulur.

**Ortak kalıp (üç bilgi sayfası):** masaüstünde ortada tek sütun (en fazla 720 px), telefonda aynı sıra. Sayfa bir sonraki adımla biter.

1. **Başlık ve tek cümle:** tur satmayız; turları yan yana gösterir, sizi acentanın kendi sitesine göndeririz.
2. **Üç adım:** Ara, Karşılaştır, Acentada incele (ana sayfadaki üç adımla aynı metin).
3. **Turları nereden alıyoruz:** Araştırma'nın veri yolu kararı kesinleşince yazılır; o zamana kadar "örnek veri" açıklaması.
4. **Her şey dahil tahmini fiyat:** bir örnek hesap (başlangıç fiyatı + dahil olmayan kalemlerin tahmini = yaklaşık toplam) ve "tahmindir, acentadan teyit edin" notu.
5. **Sıralama ve Reklam etiketi:** varsayılan sıra neye göre; ücretli ilan etiketinin küçük bir örneği.
6. **Son kontrol tarihi ve belge doğrulama:** her ilanda neyin, ne zaman kontrol edildiği.
7. **Sık sorulanlar:** açılır kapanır 5 soru: Rezervasyon yapabilir miyim? Fiyat neden farklı çıktı? Acenta güvenilir mi? İlanımı nasıl kaldırırım? Site nasıl para kazanıyor?
8. **"Yanlış bilgi bildir" düğmesi:** `/iletisim?konu=yanlis-bilgi` açar.

**Kabul ölçütleri:**

- [ ] Satış yapılmadığı ilk ekranda yazıyor.
- [ ] Örnek hesap, Turlar sayfasındaki hesap kuralıyla aynı.
- [ ] Sık sorulanlar klavyeyle açılıp kapanır.
- [ ] Hukuki ifadeler Araştırma notuna dayanır ve yayından önce avukat okuması listesine alınır.
