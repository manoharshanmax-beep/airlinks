import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    {
      name: "airlinks-local-api",
      async configureServer(server) {
        const { local } = await import("./server/local.js");
        const service = local({
          ...process.env,
          ...loadEnv(mode, process.cwd(), ""),
        });
        server.middlewares.use(async (req, res, next) => {
          if (!req.url.startsWith("/api/")) return next();
          try {
            const parts = [];
            let sum = 0;
            for await (const chunk of req) {
              sum += chunk.length;
              if (sum > 1000000) {
                res.writeHead(413);
                return res.end();
              }
              parts.push(chunk);
            }
            const data = Buffer.concat(parts);
            const origin = "http://" + req.headers.host;
            const result = await service(
              new Request(new URL(req.url, origin), {
                method: req.method,
                headers: req.headers,
                ...(data.length ? { body: data } : {}),
              }),
            );
            res.writeHead(result.status, Object.fromEntries(result.headers));
            res.end(Buffer.from(await result.arrayBuffer()));
          } catch {
            res.writeHead(503);
            res.end();
          }
        });
      },
    },
  ],
  server: { allowedHosts: true },
  build: { outDir: "dist/client" },
}));
