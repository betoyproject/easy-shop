import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import groupImage from "./api/group-image.ts";
import {
  defineConfig,
  loadEnv,
  type ViteDevServer,
  type PreviewServer,
} from "vite";

function installUploads(server: ViteDevServer | PreviewServer) {
  const env = loadEnv(server.config.mode, server.config.envDir, "CLOUDINARY_");
  for (const [key, value] of Object.entries(env)) process.env[key] ??= value;
  server.middlewares.use("/api/group-image", groupImage);
}
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [
    {
      name: "group-images",
      configureServer: installUploads,
      configurePreviewServer: installUploads,
    },
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
});
