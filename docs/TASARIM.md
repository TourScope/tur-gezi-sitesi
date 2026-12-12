# Tasarım sistemi

Sitenin görünümünü tek yerden yönetmek için kurallar. Sahibi Çekirdek ve tasarım sistemi ekibidir. Bir kuralı değiştiren PR bu dosyayı da günceller.

Amaç: renk, yazı ya da marka değişince yalnızca `src/app/globals.css` değişsin, bileşenlere dokunulmasın.

## Renkler

Bütün renkler `src/app/globals.css` dosyasındaki `@theme static` bloğunda tanımlıdır. Bileşenlere renk kodu (`#0d7666`, `bg-[#d8e3e7]`, `rgb(...)`) yazılmaz; rengin adı kullanılır.

| Grup | Adlar | Nerede |
| --- | --- | --- |
| Zemin ve yazı | `surface`, `paper`, `ink`, `ink-soft`, `line` | Sayfa ve kartlar beyaz (`surface`); `paper` ara bantlar, çipler ve üstüne gelme için çok açık gri |
| Marka | `brand`, `brand-strong`, `brand-soft` | Düğmeler, bağlantılar, seçili durum, rota çizgileri |
| Vurgu | `accent`, `accent-soft` | Gezilecek yerler, UNESCO gibi rozetler |
| Uyarı | `uyari-zemin`, `uyari-cizgi`, `uyari-vurgu` | Taslak metin notları, karar bekleyen yerler |
| Logo | `logo-vurgu` | Logo işaretindeki son durak |
| Giriş bölümü | `giris-ust`, `giris-alt`, `giris-kara`, `giris-zemin`, `giris-simge`, `giris-rota` | Ana sayfanın koyu giriş bölümü ve Türkiye çizimi |
| Harita | `harita-deniz`, `harita-komsu`, `harita-komsu-siniri`, `harita-kara`, `harita-il-siniri`, `harita-bolge-siniri`, `harita-ulke-siniri`, `harita-yer`, `land`, `land-edge` | Büyük ve küçük haritalar |
| Harita ayrıntıları | `harita-anayol`, `harita-yol`, `harita-yerlesim`, `harita-korunan`, `harita-nehir`, `harita-yazi`, `harita-su-yazi` | Turlar haritasında yakınlaşınca beliren yollar, yerleşim ve korunan alanlar, nehirler, kasaba, köy ve göl adları |
| Kategori | `kategori-tarih`, `kategori-doga`, `kategori-deniz`, `kategori-inanc` | Gezilecek yer kategorileri |
| Bölge | `bolge-marmara` … `bolge-guneydogu-anadolu` | Bölge süzgecindeki noktalar |

Nasıl kullanılır:

- **Sınıfla:** `bg-brand`, `text-ink-soft`, `border-line`, SVG'de `fill-harita-deniz`, `stroke-white`.
- **Satır içi stil ve veri dosyaları:** `var(--color-kategori-tarih)`. `src/data/iller.ts` ve `src/data/yerler.ts` renkleri böyle tutar.
- **SVG'de değişken renk:** SVG'ye `style={{ color: renk }}` verilir, şekiller `fill="currentColor"` ile boyanır (`yer-cizimi.tsx`).
- **MapLibre haritaları:** Çizim stili renk kodu ister. `cssRengi("brand")` (`src/lib/tasarim-renkleri.ts`) kodu çalışırken globals.css'ten okur; zemin renkleri `haritaZemini()` (`src/lib/harita-renkleri.ts`) ile gelir. MapLibre'nin okuduğu renkler globals.css'te yalnızca `#rrggbb` olarak yazılır (MapLibre `var()` ya da `oklch` okuyamaz).
- **Yeni renk gerekirse** önce globals.css'e anlamlı bir adla eklenir, sonra kullanılır.

İzin verilen istisnalar:

- Beyaz (`white`, `#fff`): rota çizgilerinin altındaki beyaz kenar, koyu zemindeki çizgiler.
- SVG maskelerindeki `#fff` ve `#000`: renk değil, maskenin açık ve kapalı kısmı.
- Gölgelerdeki `rgb(22 32 46 / …)`: `ink` renginin saydam hali.
- `tur-penceresi.tsx` arka karartması: `::backdrop` bazı tarayıcılarda renk değişkeni almıyor.

## Yazı

- Gövde, arayüz ve başlıklar Inter (`font-sans`, başlıklarda `font-display`). Serif yazı (Fraunces, `font-logo`) yalnızca logodaki adda. İkisi `layout.tsx` içinde yüklenir.
- Boyutlar Tailwind ölçeğinden: `text-xs` (12 px), `text-sm`, `text-base` … `text-5xl`.
- **En küçük yazı 12 px (`text-xs`).** Rozet, etiket ve "son kontrol" gibi küçük yazılar da 12 px'in altına inmez.
- İstisna: harita üzerindeki il ve durak adları (`text-[10.5px]`, `text-[11px]`, büyük harf, beyaz kenarlı). Harita etiketleri yer için yarıştığı için küçük kalır; yakınlaşınca beliren köy ve göl adları da 11–11,5 px.
- Ana sayfa başlığı gibi büyük başlıklarda `text-[2.7rem]` türü özel boyutlar olabilir; başka yerde yeni özel boyut açılmaz.

## Köşeler

| Ölçü | Nerede |
| --- | --- |
| `rounded-full` | Düğmeler, çipler, rozetler, arama kutusu |
| `rounded-3xl` | Büyük koyu çağrı kutuları, ana sayfadaki büyük önizleme kutusu |
| `rounded-2xl` | Kartlar, açılır pencereler, büyük haritalar |
| `rounded-xl` | Kart içi kutular, küçük harita çerçeveleri |
| `rounded-lg` | Küçük görseller ve küçük kutular |
| `rounded-md`, `rounded` | Küçük etiketler (REKLAM), ipuçları, satır içi kod |

Yeni bir parça bu tablodaki rolüne göre köşe alır.

## Sırada

Renk yönü 2 (Emre'nin seçimi, 12 Aralık 2026): beyaz zemin, başlıklar Inter, marka yeşili aynı.

1. Ortak parçalar (`src/components/ui/`): düğme, çip, rozet, kart. Bugün bu parçalar her dosyada ayrı yazılmış.
