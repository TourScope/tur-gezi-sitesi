# Tur sayfası (/turlar/[tur])

Durum: **onaylandı** (Emre, 5 Aralık 2026: "ikisi de, bu sırayla"). Sahibi: Harita ve Turlar ekibi.

**Sıra:** 1) her turun kendi adresi olan sayfa (bu tarif); 2) sonra Turlar'da karta ya da "Ayrıntılar"a tıklayınca aynı içerik haritanın üstünde pencerede açılır ve adres çubuğu yine `/turlar/<tur>` olur (Zillow gibi). Adres doğrudan açılınca ya da paylaşılınca pencere değil tam sayfa gelir. Pencere kapanınca ya da geri basınca Turlar aynı filtrelerle ve harita aynı konumda kalır. Tel kafes: [belge](https://claude.ai/artifact/GrFJbufTk8GKQMm9qTNRmE), "Tur detay sayfası".

**Neden:** rota haritası, gün gün duraklar ve her şey dahil fiyatın açıklaması karta sığmıyor; her turun kendi adresi olunca paylaşılır ve ileride aramada bulunur; yasal notlar için yer açılır; aynı rotayı yapan diğer acentalar yan yana görünür.

**Turlar sayfasıyla ilişkisi:** Turlar listesi rotaya göre gruplu ([turlar.md](turlar.md)); açılan karşılaştırma tablosunun her satırında ve tek tur kartında küçük bir "Ayrıntılar" bağlantısı tur sayfasını açar; "Acentada incele" yerinde kalır. "Turlar'a dön" önceki filtrelerle açar.

1. **Üst:** "‹ Turlar'a dön", tur adı ve gece sayısı, acenta adı, belge numarası, "Belgesi Bakanlık kaydında doğrulandı (tarih)". Reklamlı ilanda "Reklam" etiketi başlığın yanında.
2. **Sol:** rota haritası (numaralı duraklar); gün gün duraklar; fiyata dahil olanlar ve olmayanlar yan yana; aynı rotadaki diğer acentalar (her şey dahil fiyata göre sıralı); kendi cümlemizle kısa özet.
3. **Sağ (kayarken sabit):** kişi başı fiyat; her şey dahil tahmini fiyat ve "Nasıl hesapladık?"; sıradaki kalkışlar, kalkış şehri, ulaşım; "Acentanın sayfasına git ↗"; "Son kontrol (tarih), fiyatı acentadan teyit edin"; "Bu sitede satış yapılmaz"; "Bu tur sizin mi? Düzenleyin ya da kaldırın"; "Yanlış bilgi bildir" (İletişim'i `?konu=yanlis-bilgi&tur=<tur-id>` ile açar).

**Telefonda:** tek sütun; dahil olanlar ve diğer acentalar açılır kapanır; fiyat ve "Acentaya ↗" alttaki sabit şeritte.

**Sayfada ne yok:** satın al ya da rezervasyon düğmesi; acentanın program metni ve fotoğrafları (telif).

**Pencere (2. adım) kabul ölçütleri:** pencere açıkken adres `/turlar/<tur>`; Esc ve geri tuşu pencereyi kapatır; odak pencerede tutulur; kapanınca odak tıklanan karta döner; telefonda pencere yerine tam sayfa açılır.

**Kabul ölçütleri:**

- [ ] Tek dış düğme "Acentanın sayfasına git"; satın al ya da rezervasyon yok.
- [ ] Son kontrol, "fiyatı acentadan teyit edin" ve "bu sitede satış yapılmaz" fiyatın yanında.
- [ ] Reklamlı ilanda "Reklam" etiketi var.
- [ ] "Turlar'a dön" önceki filtreleri geri getiriyor.
- [ ] Telefonda fiyat ve düğme alttaki sabit şeritte.

## Uygulama kararları (PR #22, Ürün ve UX kabul etti)

- Büyük rakam her şey dahil tahmini fiyat, acentanın başlangıç fiyatı altında (kartlarla aynı).
- Bölüm adı "Aynı rotadaki turlar": ilk 5 tur ve bu tur ("Bu tur" etiketiyle); üstünde sıralama cümlesi, sonda "N turun hepsini karşılaştır".
- Doğrudan açılınca geri bağlantısı "‹ <Rota> turları" ve o rotanın turlarını açar; Turlar'dan gelince "‹ Turlar'a dön" aynı filtrelerle açar.
- "Bu tur sizin mi? Düzenleyin ya da kaldırın" İletişim'i `?konu=acenta&tur=<tur-id>` ile açar (başvuru tura bağlı gelsin diye); Acentalar için sayfasına giden küçük "Nasıl çalışır?" bağlantısı yanında.
- Kaydet sağ üstte, kalp ve "Kaydet" yazısı; durum dolu kalple ve ekran okuyucuya basılı bilgisiyle verilir.
- Özet yalnızca veriden kurulan cümle (kalkış, ulaşım, gece, durak sayısı, dahil olanlar).
- **Duraklar:** gün bilgisi veride yoksa duraklar günlere dağıtılmaz; "Duraklar (sırayla)" başlığıyla numaralı liste gösterilir. Gün başlığı yalnızca veride gün bilgisi varsa çıkar (uydurma bilgi gösterilmez).
- Kalkış tarihi bir tatile denk geliyorsa yanında dönem etiketi (dönem dosyasından).
- Hitap: ziyaretçiye "sen", acentaya "siz".
