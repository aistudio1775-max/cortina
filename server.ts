import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import waitlistHandler from './cortina-antipolvo/api/waitlist.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectDir = path.join(__dirname, 'cortina-antipolvo');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use(express.json({limit: '64kb'}));

// Serverless waitlist API parity (/api/waitlist)
app.all('/api/waitlist', async (req: Request, res: Response) => {
  await waitlistHandler(req, res);
});

// Serve product images directly from cortina-antipolvo/images
app.use(
  '/images',
  express.static(path.join(projectDir, 'images'), {
    fallthrough: false,
    maxAge: '1h',
  })
);

// Clean URL routes matching vercel.json ("cleanUrls": true)
app.get('/admin', (_req: Request, res: Response) => {
  res.sendFile(path.join(projectDir, 'admin.html'));
});

app.get('/admin.html', (_req: Request, res: Response) => {
  res.sendFile(path.join(projectDir, 'admin.html'));
});

app.get(['/', '/index.html'], (_req: Request, res: Response) => {
  res.sendFile(path.join(projectDir, 'index.html'));
});

// Also serve static assets inside /cortina-antipolvo only for safe public files
app.use(express.static(path.join(__dirname, 'public')));

app.use((_req: Request, res: Response) => {
  res.sendFile(path.join(projectDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Cortina Antipolvo preview server listening on http://localhost:${PORT}`);
});
