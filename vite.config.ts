import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readJsonBody, runStylistQuery } from './server/stylistHandler.js';

function atelierStylistApiPlugin(serverEnv: Record<string, string>) {
  const mount = (middlewares: {
    use: (
      path: string,
      handler: (
        req: import('http').IncomingMessage,
        res: import('http').ServerResponse,
        next: () => void
      ) => void
    ) => void;
  }) => {
    middlewares.use('/api/stylist', async (req, res, next) => {
      if (req.method !== 'POST') {
        if (req.method === 'GET') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              status: 'ok',
              configured: Boolean(serverEnv.GEMINI_API_KEY || process.env.GEMINI_API_KEY),
              model: serverEnv.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-2.5-flash',
            })
          );
          return;
        }
        next();
        return;
      }

      try {
        const body = await readJsonBody(req);
        const result = await runStylistQuery({
          message: body?.message,
          currentFilters: body?.currentFilters,
          history: body?.history,
          catalogueMeta: body?.catalogueMeta,
          apiKey: serverEnv.GEMINI_API_KEY || process.env.GEMINI_API_KEY,
          model: serverEnv.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        });

        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(result));
      } catch (err) {
        const errorObj = err as { statusCode?: number; message?: string };
        res.statusCode = errorObj.statusCode || 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: errorObj.message || 'Stylist server error' }));
      }
    });
  };

  return {
    name: 'atelier-stylist-api',
    configureServer(server: { middlewares: Parameters<typeof mount>[0] }) {
      mount(server.middlewares);
    },
    configurePreviewServer(server: { middlewares: Parameters<typeof mount>[0] }) {
      mount(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => {
  // Load ALL env vars (including server-only GEMINI_API_KEY) strictly inside Node.
  // Vite still only exposes VITE_* vars to client browser bundles.
  const serverEnv = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), tailwindcss(), atelierStylistApiPlugin(serverEnv)],
    server: {
      port: 5173,
      strictPort: false,
    },
  };
});
