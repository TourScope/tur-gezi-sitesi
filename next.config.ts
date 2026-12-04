import type { NextConfig } from "next";

// GitHub Pages siteyi https://tourscope.github.io/tur-gezi-sitesi/ adresinde, yani bir alt klasörde yayınlar.
// Yayın sırasında PAGES_BASE_PATH="/tur-gezi-sitesi" verilir (.github/workflows/yayinla.yml).
// Bilgisayarda çalışırken boş kalır ve site http://localhost:3000 adresinde açılır.
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // Site şimdilik tamamen statik: `npm run build` sonunda `out/` klasörüne düz HTML, CSS ve JS dosyaları çıkar.
  // Sunucu gerektiren bir özellik (veritabanı, giriş vb.) eklenince bu satır kaldırılıp site başka bir yere taşınır.
  output: "export",
  trailingSlash: true,
  basePath,
  // Formlar gibi Next.js'in kendiliğinden düzeltmediği adresler için tarayıcı tarafında da kullanılır.
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
