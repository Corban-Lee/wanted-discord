import path from "path";
import { defineConfig, loadEnv } from 'vite';


export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "");

    return {
        server: {
            host: env.CLIENT_HOST,
            port: env.CLIENT_PORT,

            proxy: {
            "/colyseus": {
                target: `http://${env.SERVER_HOST}:${env.SERVER_PORT}`,
                changeOrigin: true,
                ws: true,
                rewrite: (path) => path.replace(/^\/colyseus/, ""),
            },
            },
    
            allowedHosts: [
                "localhost",
                ".trycloudflare.com",
                "wanted.cor.bz"
            ],
        },
        resolve: {
            alias: {
                "@server": path.resolve(__dirname, "../../apps/server/src")
            }
        }
    }
});
