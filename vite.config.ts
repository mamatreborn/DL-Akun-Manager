import { defineConfig } from "vite";

const host = process.env.TAURI_DEV_HOST;

export default defineConfig({
  clearScreen: false,
  // v0.6.8-ID: kunci pengaturan build produksi — minify aktif, tanpa
  // sourcemap (lebih kecil di APK), tanpa laporan gzip (build CI lebih cepat).
  // pdfjs-dist sudah di-lazy-load lewat dynamic import di main.ts.
  build: {
    minify: "esbuild",
    sourcemap: false,
    reportCompressedSize: false,
  },
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
});
