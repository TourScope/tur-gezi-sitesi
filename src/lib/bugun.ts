/**
 * Ziyaretçinin bugünkü tarihi (YYYY-AA-GG, kendi saat diliminde). Veri dosyası içe aktarmaz: tarayıcıda "bugün"ü
 * yeniden hesaplayan küçük parçalar da bunu kullanabilsin, sayfaya bütün tur verisi gelmesin.
 */
export function bugunuBul(): string {
  const simdi = new Date();
  return `${simdi.getFullYear()}-${String(simdi.getMonth() + 1).padStart(2, "0")}-${String(simdi.getDate()).padStart(2, "0")}`;
}
