# İletişim (/iletisim)

Sahibi: Bilgi sayfaları ekibi. Tel kafes: [belge](https://claude.ai/artifact/GrFJbufTk8GKQMm9qTNRmE), "Bilgi sayfaları: ortak kalıp".

**Amacı:** üç tür mesajı doğru yere ulaştırmak: genel soru, yanlış bilgi bildirimi, acenta başvurusu.

**Karar:** ilk sürümde form yok, e-posta bağlantısı var. Form kişisel veri toplar; aydınlatma metni (KVKK) ve bir form hizmeti gerekir. Araştırma'nın KVKK notu ve form hizmeti seçimi gelince form ikinci adımda eklenir.

1. **Başlık:** "Ne hakkında yazmak istersin?"
2. **Üç konu kartı:** her biri e-posta programını konu satırı ve kısa bir şablonla açar. Yanlış bilgi: "Hangi tur ya da yer, ne yanlış, doğrusu ne". Acenta başvurusu: "Unvan, belge numarası, web sitesi". Adreste `?konu=yanlis-bilgi` ya da `?konu=acenta` varsa o kart vurgulu açılır. `?konu=acenta&tur=<tur-id>` gelirse acenta başvurusu e-postasına o turun adı ve adresi yazılır (tur sayfasındaki "Bu tur sizin mi?" bağlantısı). Adreste `&rota=<slug>` varsa konu satırına rota adı yazılır. Adreste `&tur=<tur-id>` de varsa "Yanlış bilgi" e-postasının konu satırına tur adı ve acenta, gövdesine turun adresi yazılır (Turlar ve tur sayfasındaki "Yanlış bilgi bildir" bağlantısı böyle gelir).
3. **E-posta adresi:** düz yazı olarak da görünür (kopyalanabilsin).
4. **Kısa notlar:** "Tur satmayız; rezervasyon ve iptal için acentaya yazın." ve KVKK metnine bağlantı.

**Boş ve hata durumları:** e-posta programı olmayan cihazda adres yazılı olduğu için kopyalanabilir.

**Kabul ölçütleri:**

- [ ] Koda kişisel e-posta yazılmıyor; adres `src/lib/site.ts`'ten gelir ve alan adı alınana kadar yer tutucudur.
- [ ] `?konu=…` doğru kartı vurguluyor; `&tur=…` ya da `&rota=…` varsa tur ya da rota adı e-postaya yazılıyor.
- [ ] Sayfada "tur satmayız" notu var.
