#!/usr/bin/env node
// Tiny static server for previewing dist/ locally: npm run site:preview  (then open http://localhost:8080/)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(fileURLToPath(new URL('..', import.meta.url)), 'dist');
const port = Number(process.env.PORT) || 8080;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain' };

createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/shiporix-ai-engineering-toolkit\//, '/'); // the published path prefix
  if (p.endsWith('/')) p += 'index.html';
  const file = normalize(join(dist, p));
  if (!file.startsWith(dist)) { res.writeHead(403).end('forbidden'); return; }
  let body;
  try { body = await readFile(file); } catch {
    const page = await readFile(join(dist, '404.html')).catch(() => 'not found');
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }).end(page);
    return;
  }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }).end(body);
}).listen(port, '127.0.0.1', () => console.log(`Preview: http://localhost:${port}/  (run "npm run site" first)`));
