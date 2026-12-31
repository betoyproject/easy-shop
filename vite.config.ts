import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import groupImage from "./api/group-image.ts";
import productImage from "./api/product-image.ts";
import {
    defineConfig,
    loadEnv,
    type ViteDevServer,
    type PreviewServer,
} from "vite";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";

function installUploads(server: ViteDevServer | PreviewServer) {
    const env = loadEnv(server.config.mode, server.config.envDir, "CLOUDINARY_");
    for (const [key, value] of Object.entries(env)) process.env[key] ??= value;
    server.middlewares.use("/api/group-image", groupImage);
    server.middlewares.use("/api/product-image", productImage);
}
export default defineConfig({
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
        },
    },
    devtools: {
        apply: "serve",
    },
    plugins: [
        tailwindcss(),
        {
            name: "group-images",
            configureServer: installUploads,
            configurePreviewServer: installUploads,
        },
        react(),
        babel({ presets: [reactCompilerPreset()] }),
    ],
});
