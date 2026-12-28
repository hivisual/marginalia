import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite } from './build.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT || 4321);
const NO_WATCH = process.argv.includes('--no-watch');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/rss+xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

await buildSite();

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
    let cleanPath = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');

    // Support previewing with or without /marginalia/ subpath
    if (cleanPath === 'marginalia' || cleanPath.startsWith('marginalia/')) {
      cleanPath = cleanPath.replace(/^marginalia\/?/, '');
    }

    let filePath = path.join(DIST_DIR, cleanPath);
    if (!filePath.startsWith(DIST_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    let stat;
    try {
      stat = await fsp.stat(filePath);
    } catch {
      stat = null;
    }

    if (stat?.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    } else if (!stat && !path.extname(filePath)) {
      filePath = path.join(filePath, 'index.html');
    }

    const content = await fsp.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`[marginalia] Preview server running at http://localhost:${PORT}`);
});

if (!NO_WATCH) {
  let timer = null;
  const triggerRebuild = () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        await buildSite();
      } catch (err) {
        console.error('[marginalia] Rebuild error:', err);
      }
    }, 120);
  };

  for (const dir of ['content', 'src', 'public']) {
    const target = path.join(ROOT, dir);
    if (fs.existsSync(target)) {
      fs.watch(target, { recursive: true }, triggerRebuild);
    }
  }
  console.log('[marginalia] Watching content/, src/, public/ for changes...');
}
