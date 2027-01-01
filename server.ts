import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import waitlistHandler from './api/waitlist.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');
const publicDir = path.join(__dirname, 'public');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use(express.json({limit: '64kb'}));

// Serverless waitlist API (/api/waitlist) matching Vercel deployment
app.all('/api/waitlist', async (req: Request, res: Response) => {
  await waitlistHandler(req, res);
});

// Clean URL route for /admin -> admin.html matching vercel.json
app.get(['/admin', '/admin.html'], (_req: Request, res: Response) => {
  const distAdmin = path.join(distDir, 'admin.html');
  const publicAdmin = path.join(publicDir, 'admin.html');
  res.sendFile(fs.existsSync(distAdmin) ? distAdmin : publicAdmin);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production' && !fs.existsSync(path.join(distDir, 'index.html'))) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.use(express.static(publicDir));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cortina Antipolvo server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
