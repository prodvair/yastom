import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Из сборки убираем локальные секреты и служебные файлы PHP, чтобы они не уехали на хостинг.
const stripApiSecrets = () => ({
  name: "strip-api-secrets",
  apply: "build",
  closeBundle() {
    const api = path.resolve("dist/api");
    fs.rmSync(path.join(api, "config.php"), { force: true });
    const storage = path.join(api, "storage");
    if (fs.existsSync(storage)) {
      for (const f of fs.readdirSync(storage)) {
        if (f !== ".htaccess") fs.rmSync(path.join(storage, f), { recursive: true, force: true });
      }
    }
  },
});

export default defineConfig({
  plugins: [react(), stripApiSecrets()],
  server: {
    host: true,
    // В разработке форма уходит на локальный PHP (npm run dev:api). На хостинге то же делает .htaccess.
    proxy: {
      "/api/lead": { target: "http://localhost:8000", rewrite: () => "/api/lead.php" },
    },
  },
});