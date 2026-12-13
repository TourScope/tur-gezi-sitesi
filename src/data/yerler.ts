// ÖRNEK VERİ: Yer metinleri İçerik ekibinin taslağı gelene kadar Yerler ekibinin kısa, genel yazısıdır;
// Vikipedi'den kopyalanmadı. Uzaklıklar yaklaşıktır. Saat ve giriş ücreti bilerek yazılmaz: resmi sayfaya
// bağlanır (docs/sayfalar/yerler.md). Bir yere uğrayan turlar `rotalar` alanından hesaplanır; Turlar
// sayfasının "yer" süzgeci de aynı yardımcıyı (yerinTurlari) kullanır, böylece sayılar her yerde tutar.
import { ilAdiylaBul, type BolgeId, type IlAdi } from "@/data/iller";
import { turlar, type Tur } from "@/data/turlar";
import type { Konum } from "@/lib/cizim";

export type Kategori = "tarih" | "doga" | "deniz" | "inanc";

export const kategoriler: { id: Kategori; ad: string; renk: string }[] = [
  { id: "tarih", ad: "Tarih", renk: "var(--color-kategori-tarih)" },
  { id: "doga", ad: "Doğa", renk: "var(--color-kategori-doga)" },
  { id: "deniz", ad: "Deniz", renk: "var(--color-kategori-deniz)" },
  { id: "inanc", ad: "İnanç", renk: "var(--color-kategori-inanc)" },
];

export const kategoriBul = new Map(kategoriler.map((k) => [k.id, k]));

export type ResmiBaglanti = { ad: string; url: string };

export type Yer = {
  slug: string;
  ad: string;
  il: IlAdi;
  kategoriler: Kategori[];
  unesco?: boolean;
  /** Kartta görünen tek cümle. */
  ozet: string;
  konum: Konum;
  /** Bu yere uğrayan rotalar (rotalar.ts içindeki slug'lar). Tur sayısı buradan hesaplanır. */
  rotalar: string[];
  /** Ana sayfadaki önizlemede gösterilenler. */
  onecikan?: boolean;
  /** Ana sayfa önizlemesinde adın noktanın hangi yanında duracağı. */
  etiketYonu?: "sag" | "sol" | "ust" | "alt";
  /** Neden görülmeli: 2-3 cümle. */
  neden: string;
  /** Kısa tarihçe: en fazla 150 kelime. */
  tarihce: string;
  mevsim: string;
  /** Saat ve giriş ücreti için bağlantı. */
  resmi: ResmiBaglanti;
  /** Nasıl gidilir: en yakın havalimanı, otogar, il merkezine uzaklık. */
  ulasim: string[];
  /** Bilgilerin son kontrol tarihi (YYYY-AA-GG). */
  sonKontrol: string;
};

/** İl Kültür ve Turizm Müdürlüğü sitesi (adresleri "il.ktb.gov.tr" biçimindedir). */
const ktb = (il: string, alanAdi: string): ResmiBaglanti => ({
  ad: `${il} İl Kültür ve Turizm Müdürlüğü`,
  url: `https://${alanAdi}.ktb.gov.tr/`,
});

const KONTROL = "2026-12-04";

export const yerler: Yer[] = [
  {
    slug: "ani-oren-yeri",
    ad: "Ani Ören Yeri",
    il: "Kars",
    kategoriler: ["tarih"],
    unesco: true,
    ozet: "Bin bir kiliseli şehir olarak bilinen Orta Çağ kenti, Arpaçay kıyısında.",
    konum: [43.57, 40.51],
    rotalar: ["dogu-ekspresi"],
    onecikan: true,
    etiketYonu: "alt",
    neden:
      "Geniş bir yaylada, sınır nehrinin kıyısında yıkık kiliseler, cami ve surlar yan yana durur. Kalabalık değildir; kışın karla bambaşka bir görüntüsü olur.",
    tarihce:
      "Ani, 10. ve 11. yüzyılda Bagratlı Ermeni krallığının başkenti olarak büyüdü ve ticaret yolu üstünde zengin bir şehir oldu. 1064'te Selçuklular aldı; sonra Gürcü ve Moğol yönetimleri geldi. Ebul Menuçehr Camii, Anadolu'daki ilk Türk camilerinden sayılır. Depremler ve ticaret yollarının değişmesiyle şehir zamanla terk edildi. 2016'da UNESCO Dünya Mirası Listesi'ne girdi.",
    mevsim: "Mayıs-Ekim arası rahat gezilir; kışın soğuk ama karlı manzarasıyla Doğu Ekspresi turlarının durağıdır.",
    resmi: ktb("Kars", "kars"),
    ulasim: ["En yakın havalimanı: Kars Harakani Havalimanı", "Otogar: Kars otogarı", "Kars il merkezine yaklaşık 45 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "cildir-golu",
    ad: "Çıldır Gölü",
    il: "Ardahan",
    kategoriler: ["doga"],
    ozet: "Kışın donan, üstünde atlı kızakların gezdiği büyük dağ gölü.",
    konum: [43.23, 41.03],
    rotalar: ["dogu-ekspresi"],
    neden:
      "Kışın göl donar; buzun üstünde atlı kızağa binilir ve buzda açılan deliklerden balık tutulur. Yazın sakin, yeşil kıyıları vardır.",
    tarihce:
      "Doğu Anadolu'nun yüksek bir yaylasındaki tatlı su gölüdür. Kıyısındaki köylerde balıkçılık ve hayvancılık sürer. Göldeki Akçakale Adası'nda Orta Çağ'dan kalma kale kalıntıları bulunur. Buz üstünde balık avı, bölgenin bilinen kış geleneklerindendir.",
    mevsim: "Ocak-Mart arası buz ve kızak için; Haziran-Eylül arası yeşil yayla için.",
    resmi: ktb("Ardahan", "ardahan"),
    ulasim: ["En yakın havalimanı: Kars Harakani Havalimanı", "Kars'a yaklaşık 60 km", "Ardahan il merkezine yaklaşık 50 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "sumela-manastiri",
    ad: "Sümela Manastırı",
    il: "Trabzon",
    kategoriler: ["tarih", "inanc", "doga"],
    ozet: "Altındere Vadisi'nde sarp bir kayalığa kurulmuş manastır.",
    konum: [39.66, 40.69],
    rotalar: ["karadeniz-yaylalari"],
    onecikan: true,
    etiketYonu: "sol",
    neden:
      "Ormanla kaplı bir vadinin üstünde, kayaya yapışmış gibi duran yapısı Karadeniz'in en bilinen manzaralarındandır. İçerideki freskler ve yol boyunca vadi ayrıca görülmeye değer.",
    tarihce:
      "Rivayete göre manastır 4. yüzyılda kuruldu ve Meryem Ana'ya adandı; bugün görülen yapıların çoğu sonraki yüzyıllara aittir. Osmanlı döneminde de ayakta kaldı. 1920'lerde terk edildi. Uzun bir restorasyondan sonra yeniden ziyarete açıldı; Altındere Vadisi Milli Parkı içindedir.",
    mevsim: "Mayıs-Ekim; kışın yol ve yürüyüş bölümü kar nedeniyle zorlaşabilir.",
    resmi: ktb("Trabzon", "trabzon"),
    ulasim: ["En yakın havalimanı: Trabzon Havalimanı", "Otogar: Trabzon otogarı, oradan Maçka'ya", "Trabzon il merkezine yaklaşık 45 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "uzungol",
    ad: "Uzungöl",
    il: "Trabzon",
    kategoriler: ["doga"],
    ozet: "Dik vadide, ahşap evler ve camisiyle bilinen dağ gölü.",
    konum: [40.29, 40.62],
    rotalar: ["karadeniz-yaylalari"],
    neden:
      "Sisli yamaçlar, gölün kıyısındaki cami ve ahşap evler Karadeniz turlarının en çok fotoğraflanan durağıdır. Çevresindeki yaylalara yürüyüş yolları çıkar.",
    tarihce:
      "Göl, vadiye düşen bir heyelanın dereyi kapatmasıyla oluştu. Çevresi uzun süre yaylacılık yapılan bir köydü; son yıllarda turizmle hızla büyüdü. Bugün özel çevre koruma kurallarına tabidir.",
    mevsim: "Mayıs-Ekim; yaz aylarında kalabalık olur.",
    resmi: ktb("Trabzon", "trabzon"),
    ulasim: ["En yakın havalimanı: Trabzon Havalimanı", "Otogar: Trabzon otogarı, oradan Çaykara'ya", "Trabzon il merkezine yaklaşık 100 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "ayder-yaylasi",
    ad: "Ayder Yaylası",
    il: "Rize",
    kategoriler: ["doga"],
    ozet: "Kaçkar Dağları'nın eteğinde şelaleli, kaplıcalı yayla.",
    konum: [41.1, 40.95],
    rotalar: ["karadeniz-yaylalari"],
    neden:
      "Kaçkarlar'a çıkan yürüyüşlerin başladığı yerdir; şelaleler, ahşap yayla evleri ve kaplıcasıyla bilinir. Yaz şenliklerinde horon ve tulum duyulur.",
    tarihce:
      "Yüzyıllardır yaz aylarında hayvanların çıkarıldığı bir yayladır. Kaçkar Dağları Milli Parkı'nın sınırındadır. Sıcak su kaynakları eskiden beri kullanılır.",
    mevsim: "Haziran-Eylül; kışın yol açık olsa da tesislerin çoğu kapalıdır.",
    resmi: ktb("Rize", "rize"),
    ulasim: ["En yakın havalimanı: Rize-Artvin Havalimanı", "Otogar: Rize otogarı, oradan Çamlıhemşin'e", "Rize il merkezine yaklaşık 85 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "gobeklitepe",
    ad: "Göbeklitepe",
    il: "Şanlıurfa",
    kategoriler: ["tarih"],
    unesco: true,
    ozet: "Bilinen en eski anıtsal yapılardan biri; yaklaşık 11.500 yıllık.",
    konum: [38.92, 37.22],
    rotalar: ["gap-mardin"],
    onecikan: true,
    etiketYonu: "alt",
    neden:
      "İnsanların henüz tarım yapmadığı bir dönemde dikilmiş dev taşları görmek, tarih kitaplarındaki sıralamayı yeniden düşündürür. Taşlardaki hayvan kabartmaları yakından görülebilir.",
    tarihce:
      "Göbeklitepe'deki yapılar MÖ 10. bin yıla tarihlenir. T biçimli dikili taşlar daireler halinde dizilmiştir ve üzerlerinde tilki, yaban domuzu, yılan gibi hayvan kabartmaları vardır. Kazılar 1995'te Klaus Schmidt'in öncülüğünde başladı ve sürüyor. 2018'de UNESCO Dünya Mirası Listesi'ne girdi.",
    mevsim: "Mart-Mayıs ve Ekim-Kasım; yazın gün ortası çok sıcaktır.",
    resmi: ktb("Şanlıurfa", "sanliurfa"),
    ulasim: ["En yakın havalimanı: Şanlıurfa GAP Havalimanı", "Otogar: Şanlıurfa otogarı", "Şanlıurfa il merkezine yaklaşık 18 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "harran",
    ad: "Harran",
    il: "Şanlıurfa",
    kategoriler: ["tarih"],
    ozet: "Konik kubbeli kerpiç evleriyle bilinen çok eski bir yerleşim.",
    konum: [39.03, 36.86],
    rotalar: ["gap-mardin"],
    neden:
      "Kümbet denen konik kubbeli evler başka yerde kolay görülmez. Ören yerinde eski üniversitenin ve kalenin kalıntıları gezilir.",
    tarihce:
      "Harran, binlerce yıldır yerleşim gören bir ova kentidir ve Ay tanrısı Sin'e tapınılan bir merkez olarak bilinir. İslam döneminde bilim ve çeviri çalışmalarıyla tanındı. Kerpiç kümbet evler bölgenin sıcak iklimine uygun bir yapım geleneğidir.",
    mevsim: "Mart-Mayıs ve Ekim-Kasım; yazın çok sıcaktır.",
    resmi: ktb("Şanlıurfa", "sanliurfa"),
    ulasim: ["En yakın havalimanı: Şanlıurfa GAP Havalimanı", "Otogar: Şanlıurfa otogarı", "Şanlıurfa il merkezine yaklaşık 45 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "mardin-eski-sehir",
    ad: "Mardin eski şehir",
    il: "Mardin",
    kategoriler: ["tarih", "inanc"],
    ozet: "Mezopotamya ovasına bakan yamaçta taş evler, medreseler ve kiliseler.",
    konum: [40.73, 37.31],
    rotalar: ["gap-mardin"],
    neden:
      "Dar taş sokaklar, kemerli evler ve ovaya bakan teraslar akşamüstü ışığında çok güzeldir. Cami, medrese ve kiliseler birkaç sokak içinde gezilir.",
    tarihce:
      "Mardin, yüzyıllar boyunca farklı inançlardan toplulukların birlikte yaşadığı bir şehir oldu. Artuklular döneminde önemli yapılar kazandı; Zinciriye ve Kasımiye medreseleri bunların en bilinenlerindendir. Süryani kiliseleri ve taş işçiliği şehrin kimliğidir.",
    mevsim: "Mart-Mayıs ve Eylül-Kasım.",
    resmi: ktb("Mardin", "mardin"),
    ulasim: ["En yakın havalimanı: Mardin Havalimanı", "Otogar: Mardin otogarı", "Eski şehir il merkezindedir"],
    sonKontrol: KONTROL,
  },
  {
    slug: "midyat",
    ad: "Midyat",
    il: "Mardin",
    kategoriler: ["tarih", "inanc"],
    ozet: "Süryani taş konakları, telkari ustaları ve yakındaki eski manastırlar.",
    konum: [41.34, 37.42],
    rotalar: ["gap-mardin"],
    neden:
      "Taş konakların avluları ve telkari gümüş işçiliği Midyat'a özgüdür. Yakınındaki Mor Gabriel Manastırı hâlâ kullanılan çok eski manastırlardandır.",
    tarihce:
      "Midyat, Tur Abdin denen ve Süryani kültürünün merkezi olan bölgededir. Taş konaklar ve kiliseler bu geleneği yansıtır. Mor Gabriel Manastırı 4. yüzyılın sonunda kuruldu.",
    mevsim: "Mart-Mayıs ve Eylül-Kasım.",
    resmi: ktb("Mardin", "mardin"),
    ulasim: ["En yakın havalimanı: Mardin Havalimanı", "Otogar: Midyat otogarı", "Mardin il merkezine yaklaşık 65 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "goreme",
    ad: "Göreme",
    il: "Nevşehir",
    kategoriler: ["tarih", "doga"],
    unesco: true,
    ozet: "Peri bacaları ve kaya kiliseleriyle Kapadokya'nın kalbi.",
    konum: [34.83, 38.64],
    rotalar: ["kapadokya"],
    onecikan: true,
    etiketYonu: "ust",
    neden:
      "Peri bacaları, vadiler ve kayaya oyulmuş kiliselerdeki freskler bir arada görülür. Gün doğumunda balonların kalktığı manzara Türkiye'nin en bilinen görüntülerindendir.",
    tarihce:
      "Bölgedeki yumuşak kaya, Erciyes ve Hasandağı gibi volkanların küllerinden oluştu; rüzgâr ve yağmur onu peri bacalarına dönüştürdü. İnsanlar bu kayaya ev, kilise ve ambar oydu. Bizans döneminde yapılan kaya kiliselerinin çoğu bugün Göreme Açık Hava Müzesi'ndedir. Bölge 1985'te UNESCO Dünya Mirası Listesi'ne girdi.",
    mevsim: "Nisan-Haziran ve Eylül-Kasım; balon uçuşları hava koşuluna bağlıdır.",
    resmi: ktb("Nevşehir", "nevsehir"),
    ulasim: [
      "En yakın havalimanları: Kapadokya Havalimanı ve Kayseri Havalimanı",
      "Otogar: Nevşehir otogarı",
      "Nevşehir il merkezine yaklaşık 12 km",
    ],
    sonKontrol: KONTROL,
  },
  {
    slug: "derinkuyu",
    ad: "Derinkuyu Yeraltı Şehri",
    il: "Nevşehir",
    kategoriler: ["tarih"],
    unesco: true,
    ozet: "Kayaya oyulmuş, katlar halinde inen yeraltı şehri.",
    konum: [34.73, 38.37],
    rotalar: ["kapadokya"],
    neden:
      "Dar tünellerden inip ahırları, ambarları ve havalandırma bacalarını görmek, insanların burada nasıl saklandığını gözünüzde canlandırır. Kapalı alanlardan hoşlanmayanlar için dar geçitler zor olabilir.",
    tarihce:
      "Yumuşak tüf kayaya oyulmuş yeraltı şehri çok katlıdır; havalandırma bacaları, su kuyuları ve geçitleri kapatan taş kapılar vardır. Bizans döneminde baskınlardan korunmak için kullanıldığı düşünülür. Göreme ve Kapadokya kaya alanlarıyla birlikte UNESCO listesindedir.",
    mevsim: "Tüm yıl; içerisi yazın serin, kışın ılıktır.",
    resmi: ktb("Nevşehir", "nevsehir"),
    ulasim: ["En yakın havalimanları: Kapadokya Havalimanı ve Kayseri Havalimanı", "Otogar: Nevşehir otogarı", "Nevşehir il merkezine yaklaşık 30 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "ihlara-vadisi",
    ad: "Ihlara Vadisi",
    il: "Aksaray",
    kategoriler: ["doga", "tarih"],
    ozet: "Melendiz Çayı'nın oyduğu, kaya kiliseli derin kanyon.",
    konum: [34.3, 38.25],
    rotalar: ["kapadokya"],
    neden:
      "Derenin kenarında ağaçlar arasında yürünen sakin bir patikadır; yamaçlardaki kaya kiliselerine merdivenlerle çıkılır. Kapadokya'nın kalabalığından uzak bir gün geçirilir.",
    tarihce:
      "Kanyon, Melendiz Çayı'nın volkanik kayayı aşındırmasıyla oluştu. Bizans döneminde keşişler yamaçlara çok sayıda kilise ve yaşam alanı oydu; bazılarında fresk kalmıştır.",
    mevsim: "Nisan-Haziran ve Eylül-Ekim; yürüyüş için rahat ayakkabı gerekir.",
    resmi: ktb("Aksaray", "aksaray"),
    ulasim: ["En yakın havalimanı: Kapadokya Havalimanı", "Otogar: Aksaray otogarı", "Aksaray il merkezine yaklaşık 40 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "efes",
    ad: "Efes Antik Kenti",
    il: "İzmir",
    kategoriler: ["tarih"],
    unesco: true,
    ozet: "Celsus Kütüphanesi'yle bilinen antik liman kenti.",
    konum: [27.34, 37.94],
    rotalar: ["ege-antik-kentler"],
    onecikan: true,
    etiketYonu: "sag",
    neden:
      "Mermer caddelerde yürürken kütüphane, tiyatro ve yamaç evleri sırayla karşınıza çıkar. Antik bir şehrin ne kadar büyük olabildiğini en iyi gösteren yerlerdendir.",
    tarihce:
      "Efes, İyonya'nın önemli kentlerinden biriydi; yakınındaki Artemis Tapınağı dünyanın yedi harikasından sayılırdı. Roma döneminde Asya eyaletinin en büyük şehirlerinden oldu; Celsus Kütüphanesi 2. yüzyılda yapıldı. Limanı zamanla alüvyonla dolunca kent önemini yitirdi. 2015'te UNESCO Dünya Mirası Listesi'ne girdi.",
    mevsim: "Nisan-Haziran ve Eylül-Kasım; yazın sabah erken gidilmeli.",
    resmi: ktb("İzmir", "izmir"),
    ulasim: ["En yakın havalimanı: İzmir Adnan Menderes Havalimanı", "Otogar: Selçuk otogarı", "İzmir il merkezine yaklaşık 75 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "afrodisias",
    ad: "Afrodisias",
    il: "Aydın",
    kategoriler: ["tarih"],
    unesco: true,
    ozet: "Afrodit'e adanmış, heykelleri ve stadyumuyla bilinen antik kent.",
    konum: [28.72, 37.71],
    rotalar: ["ege-antik-kentler"],
    neden:
      "Antik çağın en iyi korunmuş stadyumlarından biri ve müzesindeki heykeller görülmeye değer. Efes'e göre çok daha sakindir.",
    tarihce:
      "Kent, aşk tanrıçası Afrodit'e adanmış tapınağıyla tanındı. Roma döneminde mermer ocaklarına yakınlığı sayesinde ünlü bir heykel okulu gelişti. Anıtsal Tetrapylon kapısı ve stadyum kentin simgeleridir. 2017'de UNESCO Dünya Mirası Listesi'ne girdi.",
    mevsim: "Nisan-Haziran ve Eylül-Kasım.",
    resmi: ktb("Aydın", "aydin"),
    ulasim: ["En yakın havalimanı: Denizli Çardak Havalimanı", "Otogar: Karacasu otogarı", "Aydın il merkezine yaklaşık 100 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "pamukkale",
    ad: "Pamukkale ve Hierapolis",
    il: "Denizli",
    kategoriler: ["doga", "tarih"],
    unesco: true,
    ozet: "Beyaz travertenler ve hemen üstündeki antik kent.",
    konum: [29.12, 37.92],
    rotalar: ["ege-antik-kentler"],
    neden:
      "Kireçli sıcak suyun bıraktığı bembeyaz basamaklarda çıplak ayakla yürünür. Üstteki Hierapolis antik kentinin tiyatrosu ve antik havuz aynı gezide görülür.",
    tarihce:
      "Travertenler, kalsiyumlu sıcak suların binlerce yıl boyunca akıp çökelmesiyle oluştu. Hierapolis kenti MÖ 2. yüzyılda kuruldu ve şifalı sularıyla tanındı. Alan 1988'de UNESCO Dünya Mirası Listesi'ne girdi.",
    mevsim: "Nisan-Haziran ve Eylül-Kasım; gün batımı en güzel saattir.",
    resmi: ktb("Denizli", "denizli"),
    ulasim: ["En yakın havalimanı: Denizli Çardak Havalimanı", "Otogar: Denizli otogarı", "Denizli il merkezine yaklaşık 20 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "kekova",
    ad: "Kekova",
    il: "Antalya",
    kategoriler: ["deniz", "tarih"],
    ozet: "Batık kent kalıntıları ve sakin koylarıyla bilinen kıyı.",
    konum: [29.86, 36.19],
    rotalar: ["likya-kiyilari"],
    onecikan: true,
    etiketYonu: "alt",
    neden:
      "Tekneyle gidilen berrak sularda, suyun altında kalmış duvar ve merdivenler görülür. Kaleköy'ün tepesindeki kaleden koyların manzarası çok güzeldir.",
    tarihce:
      "Bölgede Likya döneminden kalma yerleşimler vardı; depremlerle kıyının bir bölümü suya gömüldü. Kaleköy'deki Simena kalesi ve kaya mezarları bu dönemden kalmadır. Alan koruma altındadır; batık kalıntıların üstünde yüzmek ve dalmak yasaktır.",
    mevsim: "Mayıs-Ekim; tekne turları havaya bağlıdır.",
    resmi: ktb("Antalya", "antalya"),
    ulasim: ["En yakın havalimanları: Antalya Havalimanı ve Dalaman Havalimanı", "Otogar: Demre otogarı, oradan Üçağız'a", "Antalya il merkezine yaklaşık 150 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "olimpos",
    ad: "Olimpos",
    il: "Antalya",
    kategoriler: ["tarih", "deniz", "doga"],
    ozet: "Ormanlık vadide antik kent kalıntıları, hemen yanında uzun bir kumsal.",
    konum: [30.47, 36.4],
    rotalar: ["likya-kiyilari"],
    neden:
      "Antik kalıntılar ağaçların ve derenin arasında, denize birkaç adımda durur. Akşam yakındaki Yanartaş'ta kayalardan çıkan doğal alevler görülür.",
    tarihce:
      "Olimpos, Likya Birliği'nin önemli kentlerinden biriydi. Roma ve Bizans dönemlerinde de yaşadı; liman kenti olarak ticaret yaptı. Yakındaki Yanartaş'ta topraktan sızan gaz binlerce yıldır yanmaktadır.",
    mevsim: "Nisan-Ekim.",
    resmi: ktb("Antalya", "antalya"),
    ulasim: ["En yakın havalimanı: Antalya Havalimanı", "Otogar: Antalya otogarı, oradan Kumluca yönüne", "Antalya il merkezine yaklaşık 80 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "oludeniz",
    ad: "Ölüdeniz",
    il: "Muğla",
    kategoriler: ["deniz", "doga"],
    ozet: "Durgun lagünü ve üstünden yamaç paraşütü yapılan Babadağ'ıyla ünlü koy.",
    konum: [29.12, 36.55],
    rotalar: ["likya-kiyilari"],
    neden:
      "Lagünün sakin, turkuaz suyu yüzmek için çok rahattır. Babadağ'dan paraşütle süzülenler koyun üstünü renklendirir; yakındaki Kelebekler Vadisi'ne tekneyle gidilir.",
    tarihce:
      "Ölüdeniz lagünü tabiat parkı olarak korunur. Çevresi Likya Yolu yürüyüş rotasının başladığı bölgedir.",
    mevsim: "Mayıs-Ekim.",
    resmi: ktb("Muğla", "mugla"),
    ulasim: ["En yakın havalimanı: Dalaman Havalimanı", "Otogar: Fethiye otogarı", "Fethiye merkezine yaklaşık 15 km; Muğla il merkezine yaklaşık 150 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "nemrut-dagi",
    ad: "Nemrut Dağı",
    il: "Adıyaman",
    kategoriler: ["tarih"],
    unesco: true,
    ozet: "Zirvesinde dev taş başların durduğu, gün doğumuyla ünlü dağ.",
    konum: [38.74, 37.98],
    rotalar: [],
    neden:
      "Dağın tepesinde, devrilmiş dev heykel başlarının arasında gün doğumunu ya da batımını izlemek unutulmaz bir deneyimdir.",
    tarihce:
      "Kommagene Kralı I. Antiokhos, MÖ 1. yüzyılda dağın zirvesine kendi mezarı için yapay bir tepe ve çevresine tanrı ve kendi heykellerini yaptırdı. Heykellerin başları zamanla yere düştü. Alan 1987'de UNESCO Dünya Mirası Listesi'ne girdi.",
    mevsim: "Mayıs-Ekim; kışın zirve yolu kapanır.",
    resmi: ktb("Adıyaman", "adiyaman"),
    ulasim: ["En yakın havalimanı: Adıyaman Havalimanı", "Otogar: Kahta otogarı", "Adıyaman il merkezine yaklaşık 85 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "safranbolu",
    ad: "Safranbolu",
    il: "Karabük",
    kategoriler: ["tarih"],
    unesco: true,
    ozet: "Osmanlı konakları ve taş sokaklarıyla korunmuş bir çarşı kenti.",
    konum: [32.69, 41.24],
    rotalar: [],
    neden:
      "Çarşıda ve sokaklarda yürürken eski bir Osmanlı kasabasındaymış gibi hissettirir. Konaklarda kalınabilir; lokum ve safran alınır.",
    tarihce:
      "Safranbolu, kervan yolu üzerinde gelişen bir ticaret kentiydi. 1640'larda yapılan Cinci Hanı ile çoğu 18. ve 19. yüzyıldan kalan ahşap ve kerpiç konaklar bugüne iyi korunmuş olarak geldi. Kent 1994'te UNESCO Dünya Mirası Listesi'ne girdi.",
    mevsim: "Tüm yıl; ilkbahar ve sonbahar en rahatıdır.",
    resmi: ktb("Karabük", "karabuk"),
    ulasim: ["En yakın havalimanı: Zonguldak Havalimanı", "Otogar: Safranbolu otogarı", "Karabük il merkezine yaklaşık 10 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "ayasofya",
    ad: "Ayasofya",
    il: "İstanbul",
    kategoriler: ["tarih", "inanc"],
    unesco: true,
    ozet: "Yaklaşık 1.500 yıllık kubbesiyle İstanbul'un simgesi.",
    konum: [28.98, 41.01],
    rotalar: [],
    neden:
      "Dev kubbenin altında durmak, yapının hem kilise hem cami olarak geçirdiği yüzyılları bir arada hissettirir. Sultanahmet'teki diğer yapılarla aynı gün gezilir.",
    tarihce:
      "Bugünkü yapı 537'de Bizans İmparatoru Justinianus döneminde kilise olarak tamamlandı. 1453'te camiye çevrildi. 1934'te müze oldu, 2020'den beri yeniden camidir. İstanbul'un Tarihi Alanları 1985'ten beri UNESCO Dünya Mirası Listesi'ndedir.",
    mevsim: "Tüm yıl; namaz vakitlerinde ziyaret kısıtlanır.",
    resmi: ktb("İstanbul", "istanbul"),
    ulasim: ["En yakın havalimanları: İstanbul Havalimanı ve Sabiha Gökçen Havalimanı", "Otogar: Büyük İstanbul Otogarı", "Tarihi yarımadada, Sultanahmet'te"],
    sonKontrol: KONTROL,
  },
  {
    slug: "troya",
    ad: "Troya Antik Kenti",
    il: "Çanakkale",
    kategoriler: ["tarih"],
    unesco: true,
    ozet: "İlyada destanının geçtiği, üst üste kurulmuş katmanlarıyla antik kent.",
    konum: [26.24, 39.96],
    rotalar: [],
    neden:
      "Binlerce yıl boyunca aynı tepeye üst üste kurulan şehirlerin katmanları açıkça görülür. Yakındaki Troya Müzesi buluntuları anlatır.",
    tarihce:
      "Hisarlık Tepesi'nde dört bin yılı aşkın süre boyunca üst üste dokuz ana yerleşim katmanı oluştu. Homeros'un İlyada destanı bu kenti anlatır. İlk büyük kazılar 1870'lerde yapıldı. Alan 1998'de UNESCO Dünya Mirası Listesi'ne girdi.",
    mevsim: "Nisan-Haziran ve Eylül-Kasım.",
    resmi: ktb("Çanakkale", "canakkale"),
    ulasim: ["En yakın havalimanı: Çanakkale Havalimanı", "Otogar: Çanakkale otogarı", "Çanakkale il merkezine yaklaşık 30 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "akdamar-adasi",
    ad: "Akdamar Adası",
    il: "Van",
    kategoriler: ["inanc", "tarih"],
    ozet: "Van Gölü'nde, taş kabartmalı Orta Çağ kilisesinin bulunduğu ada.",
    konum: [43.03, 38.34],
    rotalar: [],
    neden:
      "Tekneyle gidilen adada kilisenin dış duvarlarındaki kabartmalar ayrıntılı ve iyi korunmuştur. Arkada karlı dağlar, önde gölün mavisi vardır.",
    tarihce:
      "Kutsal Haç Kilisesi 10. yüzyılın başında Vaspurakan Kralı Gagik döneminde yapıldı. Dış cephesindeki İncil sahneleri ve hayvan kabartmalarıyla bilinir. 2007'de restore edildi.",
    mevsim: "Mayıs-Ekim; tekne seferleri havaya bağlıdır.",
    resmi: ktb("Van", "van"),
    ulasim: ["En yakın havalimanı: Van Ferit Melen Havalimanı", "Otogar: Van otogarı, oradan Gevaş iskelesine", "Van il merkezine yaklaşık 45 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "mevlana-muzesi",
    ad: "Mevlana Müzesi",
    il: "Konya",
    kategoriler: ["inanc", "tarih"],
    ozet: "Mevlana Celaleddin Rumi'nin türbesi ve yeşil kubbeli dergâhı.",
    konum: [32.5, 37.87],
    rotalar: [],
    neden:
      "Yeşil kubbenin altındaki türbe ve derviş odaları Mevlevi geleneğini yakından anlatır. Aralık ayındaki anma törenlerinde sema izlenebilir.",
    tarihce:
      "Mevlana 1273'te Konya'da öldü ve buraya defnedildi. Türbe ve çevresindeki dergâh yüzyıllar boyunca Mevlevi tarikatının merkezi oldu. 1927'den beri müze olarak ziyaret edilir.",
    mevsim: "Tüm yıl; 7-17 Aralık arası anma törenleri yapılır.",
    resmi: ktb("Konya", "konya"),
    ulasim: ["En yakın havalimanı: Konya Havalimanı", "Otogar: Konya otogarı", "Konya il merkezindedir"],
    sonKontrol: KONTROL,
  },
  {
    slug: "abant-golu",
    ad: "Abant Gölü",
    il: "Bolu",
    kategoriler: ["doga"],
    ozet: "Çam ormanlarıyla çevrili, etrafında yürünen dağ gölü.",
    konum: [31.28, 40.61],
    rotalar: [],
    neden:
      "Gölün çevresindeki yaklaşık yedi kilometrelik yol yürüyüş ve bisiklet için uygundur. İstanbul ile Ankara arasında kısa bir kaçamak olarak sık seçilir.",
    tarihce: "Göl, bir heyelanın vadiyi kapatmasıyla oluştu. Çevresi tabiat parkı olarak korunur.",
    mevsim: "Tüm yıl; sonbahar renkleri ve karlı kış manzarası ayrı güzeldir.",
    resmi: ktb("Bolu", "bolu"),
    ulasim: ["En yakın havalimanları: İstanbul Sabiha Gökçen ve Ankara Esenboğa", "Otogar: Bolu otogarı", "Bolu il merkezine yaklaşık 30 km"],
    sonKontrol: KONTROL,
  },
  {
    slug: "aspendos",
    ad: "Aspendos Antik Tiyatrosu",
    il: "Antalya",
    kategoriler: ["tarih"],
    ozet: "Roma döneminden kalma, bugün de sahne olarak kullanılan çok iyi korunmuş tiyatro.",
    konum: [31.17, 36.94],
    rotalar: [],
    neden:
      "Sahne binası ve oturma basamakları neredeyse bütünüyle ayaktadır; bir Roma tiyatrosunun gerçekte nasıl göründüğünü en iyi burada görürsünüz. Yakındaki su kemerleri ve Köprüçay üzerindeki Selçuklu köprüsü aynı gezide görülür.",
    tarihce:
      "Aspendos, Köprüçay (antik adıyla Eurymedon) kıyısında kurulmuş bir Pamfilya kentiydi. Tiyatro, 2. yüzyılda Roma İmparatoru Marcus Aurelius döneminde mimar Zenon tarafından yapıldı. Selçuklular döneminde kervansaray olarak kullanıldı ve onarıldı; bu sayede bugüne iyi korunmuş olarak geldi. Kentin yukarı bölümünde bazilika, agora ve uzun su kemerlerinin kalıntıları bulunur.",
    mevsim: "Nisan-Haziran ve Eylül-Kasım; yazın gün ortası çok sıcaktır, yaz akşamları tiyatroda gösteriler olabilir.",
    resmi: ktb("Antalya", "antalya"),
    ulasim: ["En yakın havalimanı: Antalya Havalimanı", "Otogar: Antalya otogarı, oradan Serik yönüne", "Antalya il merkezine yaklaşık 45 km"],
    sonKontrol: "2026-12-06",
  },
  {
    slug: "ishak-pasa-sarayi",
    ad: "İshak Paşa Sarayı",
    il: "Ağrı",
    kategoriler: ["tarih"],
    ozet: "Ağrı Dağı'na bakan bir yamaçta, Osmanlı, Selçuklu ve İran izlerini taşıyan saray.",
    konum: [44.13, 39.52],
    // Örnek Doğu Ekspresi rotasında Doğubayazıt durağı yok; rota durağı eklenince buraya "dogu-ekspresi" yazılır.
    rotalar: [],
    neden:
      "Kayalık bir yamaca kurulmuş taş saray, arkasındaki dağlar ve aşağıdaki ovayla birlikte çok etkileyici bir görüntü verir. Kapılardaki taş süslemeler, harem bölümü ve cami ayrıntılı işçiliğiyle görülmeye değer.",
    tarihce:
      "Saray, 18. yüzyılda bölgenin yöneticileri tarafından yaptırıldı; yapımı birkaç kuşak sürdü ve 1784'te İshak Paşa döneminde tamamlandı. İpek Yolu üzerindeki bu yerleşimde Osmanlı, Selçuklu, Ermeni ve İran mimarisinin izleri bir arada görülür. Selamlık, harem, cami, türbe ve mutfak bölümleri vardır. Avlunun bir kısmı koruma amacıyla şeffaf bir çatıyla örtülmüştür.",
    mevsim: "Mayıs-Ekim; kışın çok soğuk ve karlıdır.",
    resmi: ktb("Ağrı", "agri"),
    ulasim: ["En yakın havalimanları: Ağrı Ahmed-i Hani Havalimanı ve Iğdır Havalimanı", "Otogar: Doğubayazıt otogarı", "Doğubayazıt merkezine yaklaşık 6 km; Ağrı il merkezine yaklaşık 100 km"],
    sonKontrol: "2026-12-06",
  },
  {
    slug: "anitkabir",
    ad: "Anıtkabir",
    il: "Ankara",
    kategoriler: ["tarih"],
    ozet: "Atatürk'ün anıt mezarı; Rasattepe'de, Ankara'ya bakan geniş bir alanda.",
    konum: [32.8378, 39.9256],
    // Örnek rotalar Ankara'dan geçiyor ama Anıtkabir'i durak olarak saymıyor; durak eklenince rota buraya yazılır.
    rotalar: [],
    neden:
      "Cumhuriyet'in kurucusu Mustafa Kemal Atatürk'ün mezarını ziyaret etmek, Türkiye tarihini yerinde hissetmenin en doğrudan yollarından biridir. Aslanlı Yol'dan Tören Meydanı'na yürüyüş, Şeref Holü ve altındaki Atatürk ve Kurtuluş Savaşı Müzesi aynı ziyarette görülür.",
    tarihce:
      "Atatürk 10 Kasım 1938'de İstanbul'da vefat etti; naaşı geçici olarak Ankara'daki Etnografya Müzesi'ne konuldu. Anıt mezar için uluslararası bir proje yarışması açıldı; jürinin öne çıkardığı üç proje arasından hükümet, mimarlar Emin Onat ve Orhan Arda'nın projesini seçti. Rasattepe'de yapımına 1944'te başlandı; naaşı 10 Kasım 1953'te büyük bir törenle Anıtkabir'e taşındı. Alanda İsmet İnönü'nün mezarı da bulunur. Anıt, eski Anadolu uygarlıklarından ve Türk mimarisinden izler taşıyan sade ve anıtsal bir üslupla yapıldı.",
    mevsim: "Tüm yıl; 10 Kasım ve milli bayramlarda çok kalabalık olur, resmi törenler yapılır.",
    resmi: { ad: "Anıtkabir Komutanlığı", url: "https://www.anitkabir.tsk.tr/" },
    ulasim: ["En yakın havalimanı: Ankara Esenboğa Havalimanı", "Otogar: Ankara AŞTİ otogarı", "Ankara il merkezindedir; Tandoğan metro durağına yürüme mesafesinde"],
    sonKontrol: "2026-12-12",
  },
];

export const yerBul = new Map(yerler.map((yer) => [yer.slug, yer]));

/** Bir yere uğrayan turlar (Turlar sayfasının "yer" süzgeci de bunu kullanır). */
export function yerinTurlari(slug: string): Tur[] {
  const yer = yerBul.get(slug);
  if (!yer || yer.rotalar.length === 0) return [];
  return turlar.filter((tur) => yer.rotalar.includes(tur.rota));
}

const turSayilari = new Map(yerler.map((yer) => [yer.slug, yerinTurlari(yer.slug).length]));

export function turSayisi(slug: string): number {
  return turSayilari.get(slug) ?? 0;
}

export function yerinBolgesi(yer: Yer): BolgeId | undefined {
  return ilAdiylaBul.get(yer.il)?.bolge;
}

/** İki yer arasındaki uzaklık (km, kuş uçuşu). */
export function uzaklik(a: Konum, b: Konum): number {
  const r = Math.PI / 180;
  const x = (b[0] - a[0]) * r * Math.cos(((a[1] + b[1]) / 2) * r);
  const y = (b[1] - a[1]) * r;
  return Math.sqrt(x * x + y * y) * 6371;
}

/** Bir yere en yakın diğer yerler. */
export function yakindakiYerler(yer: Yer, adet = 4, sart: (y: Yer) => boolean = () => true): Yer[] {
  return yerler
    .filter((y) => y.slug !== yer.slug && sart(y))
    .sort((a, b) => uzaklik(yer.konum, a.konum) - uzaklik(yer.konum, b.konum))
    .slice(0, adet);
}
