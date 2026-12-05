import { defineConfig, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config();

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    const maxBytes = 12 * 1024 * 1024;

    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf-8');
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });

    req.on('error', reject);
  });
}

function createVercelAdapter(req: IncomingMessage, res: ServerResponse, body: unknown, urlObj: URL) {
  const query: Record<string, string | string[]> = {};
  urlObj.searchParams.forEach((value, key) => {
    const existing = query[key];
    if (existing === undefined) {
      query[key] = value;
    } else if (Array.isArray(existing)) {
      existing.push(value);
    } else {
      query[key] = [existing, value];
    }
  });

  const vercelReq = Object.assign(req, { body, query });

  let statusCode = 200;
  const vercelRes = {
    status(code: number) {
      statusCode = code;
      res.statusCode = code;
      return vercelRes;
    },
    setHeader(name: string, value: string | number | readonly string[]) {
      res.setHeader(name, value);
      return vercelRes;
    },
    json(data: unknown) {
      res.statusCode = statusCode;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
      return vercelRes;
    },
    send(data: unknown) {
      res.statusCode = statusCode;
      if (Buffer.isBuffer(data) || typeof data === 'string') {
        res.end(data);
      } else {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(data));
      }
      return vercelRes;
    },
  };

  return { vercelReq, vercelRes };
}

function attachDemoMiddleware(middlewares: ViteDevServer['middlewares'], demoRoot: string) {
  middlewares.use('/demo', (req, res, next) => {
    const cleanPath = (req.url || '/').split('?')[0];
    const safeRel = path.normalize(cleanPath).replace(/^(\.\.[/\\])+/, '');
    const filePath = path.join(demoRoot, safeRel);
    if (!filePath.startsWith(demoRoot) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      next();
      return;
    }
    const stat = fs.statSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Accept-Ranges', 'bytes');

    const rangeHeader = req.headers.range;
    if (rangeHeader && stat.size > 0) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
      if (match) {
        const start = match[1] ? Number.parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(Number.parseInt(match[2], 10), stat.size - 1) : stat.size - 1;
        if (start >= 0 && start <= end && start < stat.size) {
          res.statusCode = 206;
          res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
          res.setHeader('Content-Length', end - start + 1);
          fs.createReadStream(filePath, { start, end }).pipe(res);
          return;
        }
        res.statusCode = 416;
        res.setHeader('Content-Range', `bytes */${stat.size}`);
        res.end();
        return;
      }
    }

    res.setHeader('Content-Length', stat.size);
    fs.createReadStream(filePath).pipe(res);
  });
}

function rebornLocalPlugin(): Plugin {
  const rootDir = __dirname;
  const demoRoot = path.resolve(rootDir, 'demo');

  return {
    name: 'reborn-local-api-and-demo',
    configureServer(server) {
      attachDemoMiddleware(server.middlewares, demoRoot);

      server.middlewares.use('/api', async (req, res, next) => {
        const urlObj = new URL(req.url || '/', 'http://localhost');
        const routeName = urlObj.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
        if (!routeName || routeName.startsWith('_')) {
          next();
          return;
        }

        const handlerFile = path.resolve(rootDir, 'api', `${routeName}.ts`);
        if (!fs.existsSync(handlerFile)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: `API route /api/${routeName} not found` }));
          return;
        }

        try {
          const body = req.method === 'GET' || req.method === 'HEAD' ? {} : await readJsonBody(req);
          const mod = await server.ssrLoadModule(`/api/${routeName}.ts`);
          const handler = mod.default;
          if (typeof handler !== 'function') {
            throw new Error(`Handler in api/${routeName}.ts has no default export`);
          }
          const { vercelReq, vercelRes } = createVercelAdapter(req, res, body, urlObj);
          await handler(vercelReq, vercelRes);
        } catch (err) {
          console.error('[Dev API error]', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Internal server error',
              })
            );
          }
        }
      });
    },
    configurePreviewServer(server) {
      attachDemoMiddleware(server.middlewares, demoRoot);
    },
    closeBundle() {
      const distDemo = path.resolve(rootDir, 'dist', 'demo');
      if (fs.existsSync(demoRoot)) {
        fs.cpSync(demoRoot, distDemo, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), rebornLocalPlugin()],
});
