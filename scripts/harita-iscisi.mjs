// MapLibre haritasının arka planda çalışan parçasını (worker) public/harita klasörüne kopyalar.
// "npm run dev" ve "npm run build" bunu kendiliğinden çalıştırır; elle çalıştırmaya gerek yok.
// Dosya her seferinde yüklü MapLibre sürümünden yeniden üretildiği için depoya eklenmez (.gitignore).
import { mkdir, readFile, writeFile } from "node:fs/promises";

const kaynak = new URL("../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url);
const klasor = new URL("../public/harita/", import.meta.url);
const hedef = new URL("maplibre-gl-worker.js", klasor);

const kod = await readFile(kaynak, "utf8");
await mkdir(klasor, { recursive: true });
// Kaynak haritası (source map) satırı yayında olmayan bir dosyayı gösterdiği için çıkarılır.
await writeFile(hedef, kod.replace(/\n\/\/# sourceMappingURL=\S+\s*$/, "\n"));
console.log("MapLibre worker hazır: public/harita/maplibre-gl-worker.js");
