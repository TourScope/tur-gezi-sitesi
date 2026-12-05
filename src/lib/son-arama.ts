// Turlar sayfasındaki son arama (adresin sorgu kısmı, ör. "?butce=10000&gorunum=tek"). Tur sayfasındaki
// "Turlar’a dön" bununla önceki filtreleri geri getirir (docs/sayfalar/tur-detay.md). Yalnızca sayfa açıkken bellekte
// durur: tarayıcıya ya da bir sunucuya kaydedilmez, sayfa yenilenince sıfırlanır.
let sonSorgu: string | null = null;

export function sonTurAramasiniYaz(sorgu: string): void {
  sonSorgu = sorgu;
}

/** Bu ziyarette Turlar sayfası hiç açılmadıysa null. */
export function sonTurAramasi(): string | null {
  return sonSorgu;
}
