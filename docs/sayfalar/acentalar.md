# Acentalar için (/acentalar)

Sahibi: Bilgi sayfaları ekibi. Tel kafes: [belge](https://claude.ai/artifact/GrFJbufTk8GKQMm9qTNRmE), "Bilgi sayfaları: ortak kalıp".

**Amacı:** acentaların ilanlarını kendilerinin sahiplenip güncel tutması. Sayfa yüz yüze görüşme olmadan ikna etmeli. Site şimdilik statik: giriş ve acenta paneli yok, başvuru İletişim üzerinden gelir.

1. **Başlık:** "Turlarınız zaten burada. İlanınızı ücretsiz sahiplenin." ve Başvur düğmesi.
2. **Ne kazanırsınız:** üç kutu: doğru bilgi (fiyat, tarih, dahil olanları siz güncellersiniz); ziyaretçi ("Acentada incele" doğrudan sizin sitenize gider); istatistik (ileride).
3. **Üç adım:** başvur (unvan, Bakanlık belge numarası, web sitesi); doğrula (belge numarası Bakanlık kaydıyla karşılaştırılır); güncelle.
4. **Kurallar:** satış her zaman acentanın kendi sitesinde; ücretli ilan her zaman "Reklam" etiketli ve sıralamayı gizlice değiştirmez; belge numarası ve unvan ilanda görünür; yanlış ya da eski bilgi bildirilirse ilan işaretlenir.
5. **Sık sorulanlar:** Ücretli mi? (şimdilik ücretsiz) İlanımı kaldırabilir miyim? (evet, tek e-postayla) Bilgiyi nereden aldınız? (Nasıl çalışır'a bağlantı)
6. **Başvur düğmesi tekrar:** `/iletisim?konu=acenta` açar.

**Kabul ölçütleri:**

- [ ] "Ücretsiz" ve "satış sizin sitenizde" ilk ekranda görünüyor.
- [ ] TÜRSAB adı ya da logosu yok; doğrulama "Bakanlık kaydı" diliyle anlatılıyor.
- [ ] Henüz olmayan özellikler (istatistik, öne çıkan ilan) "ileride" diye işaretli.
- [ ] Başvur düğmesi İletişim'i doğru konuyla açıyor.

**Sonraya:** acenta girişi ve her acentanın kendi vitrin sayfası sunucu ve giriş sistemi gerektiriyor; Vercel'e geçişten sonra ayrı tarifle gelir.
