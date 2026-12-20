import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { crawlerFiles } from "./scripts/crawlerFiles";

export default defineConfig(({ isSsrBuild }) => ({
  publicDir: isSsrBuild ? false : "public",
  plugins: [react(), !isSsrBuild && crawlerFiles()],
}));
