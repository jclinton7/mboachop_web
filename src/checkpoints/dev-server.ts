// Start the project's own Vite dev server on a free port for a test.
import { createServer, type ViteDevServer } from "vite";

export async function startDevServer(): Promise<{
  origin: string;
  server: ViteDevServer;
}> {
  const server = await createServer({
    configFile: "vite.config.ts",
    logLevel: "silent",
    server: { port: 0, strictPort: false },
  });
  await server.listen();
  const address = server.httpServer?.address();
  if (!address || typeof address === "string") throw new Error("no port");
  return { origin: `http://localhost:${address.port}`, server };
}
