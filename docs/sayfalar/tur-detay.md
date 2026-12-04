# Tur sayfası (/turlar/[tur]): öneri

Durum: **öneri, Emre'nin kararını bekliyor.** Karar verilmeden kodlanmaz. Sahibi (karar olursa): Harita ve Turlar ekibi. Tel kafes: [belge](https://claude.ai/artifact/GrFJbufTk8GKQMm9qTNRmE), "Tur detay sayfası".

**Neden:** rota haritası, gün gün duraklar ve her şey dahil fiyatın açıklaması karta sığmıyor; her turun kendi adresi olunca paylaşılır ve ileride aramada bulunur; yasal notlar için yer açılır; aynı rotayı yapan diğer acentalar yan yana görünür.

**Turlar sayfasıyla ilişkisi:** Turlar listesi rotaya göre gruplu ([turlar.md](turlar.md)); açılan karşılaştırma tablosunun her satırında ve tek tur kartında küçük bir "Ayrıntılar" bağlantısı tur sayfasını açar; "Acentada incele" yerinde kalır. "Turlar'a dön" önceki filtrelerle açar.

1. **Üst:** "‹ Turlar'a dön", tur adı ve gece sayısı, acenta adı, belge numarası, "Belgesi Bakanlık kaydında doğrulandı (tarih)". Reklamlı ilanda "Reklam" etiketi başlığın yanında.
2. **Sol:** rota haritası (numaralı duraklar); gün gün duraklar; fiyata dahil olanlar ve olmayanlar yan yana; aynı rotadaki diğer acentalar (her şey dahil fiyata göre sıralı); kendi cümlemizle kısa özet.
3. **Sağ (kayarken sabit):** kişi başı fiyat; her şey dahil tahmini fiyat ve "Nasıl hesapladık?"; sıradaki kalkışlar, kalkış şehri, ulaşım; "Acentanın sayfasına git ↗"; "Son kontrol (tarih), fiyatı acentadan teyit edin"; "Bu sitede satış yapılmaz"; "Bu tur sizin mi? Düzenleyin ya da kaldırın"; "Yanlış bilgi bildir" (İletişim'i `?konu=yanlis-bilgi&tur=<tur-id>` ile açar).

**Telefonda:** tek sütun; dahil olanlar ve diğer acentalar açılır kapanır; fiyat ve "Acentaya ↗" alttaki sabit şeritte.

**Sayfada ne yok:** satın al ya da rezervasyon düğmesi; acentanın program metni ve fotoğrafları (telif).

**Sonraya:** Zillow'daki gibi haritanın üstünde açılan pencere görünümü, aynı adresle.

**Kabul ölçütleri:**

- [ ] Tek dış düğme "Acentanın sayfasına git"; satın al ya da rezervasyon yok.
- [ ] Son kontrol, "fiyatı acentadan teyit edin" ve "bu sitede satış yapılmaz" fiyatın yanında.
- [ ] Reklamlı ilanda "Reklam" etiketi var.
- [ ] "Turlar'a dön" önceki filtreleri geri getiriyor.
- [ ] Telefonda fiyat ve düğme alttaki sabit şeritte.
