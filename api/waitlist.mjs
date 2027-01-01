import crypto from 'node:crypto';

const REDIS_KEY = 'cortina_antipolvo:waitlist';
const DEFAULT_ADMIN_SECRET = 'cortina2027';

function calculatePricing(units) {
  const n = Number(units) || 1;
  const packs3 = Math.floor(n / 3);
  const rem = n % 3;
  const total = Math.round((packs3 * 44.99 + (rem === 2 ? 33.99 : rem === 1 ? 19.99 : 0)) * 100) / 100;
  const regularTotal = Math.round(n * 19.99 * 100) / 100;
  const savings = Math.max(0, Math.round((regularTotal - total) * 100) / 100);
  return { total, savings };
}

// In-memory fallback used only when Upstash Redis env vars are not configured.
// Keeps local previews and fresh deployments testable until Redis is linked.
const memoryStore = (globalThis.__cortinaAntipolvoWaitlist ??= []);

function setCommonHeaders(res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

function sendJson(res, status, payload) {
  setCommonHeaders(res);
  res.statusCode = status;
  res.end(JSON.stringify(payload));
}

function getUpstashConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  if (!url || !token) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return { url: parsed.origin + parsed.pathname.replace(/\/+$/, ''), token };
  } catch {
    return null;
  }
}

async function runUpstashCommand(config, command) {
  const response = await fetch(config.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  if (!response.ok) {
    throw new Error(`Upstash Redis error (${response.status})`);
  }
  return response.json();
}

function safeCompareSecret(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false;
  const hashA = crypto.createHash('sha256').update(provided).digest();
  const hashB = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function extractAdminToken(req) {
  const auth = req.headers?.authorization || req.headers?.Authorization || '';
  if (typeof auth === 'string' && auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  const headerSecret = req.headers?.['x-admin-secret'];
  if (typeof headerSecret === 'string' && headerSecret.trim()) {
    return headerSecret.trim();
  }
  return '';
}

function sanitizeText(value, maxLength = 120) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}');
  }
  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > 64 * 1024) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

function validateReservation(body) {
  const name = sanitizeText(body?.name, 100);
  const email = sanitizeText(body?.email, 160).toLowerCase();
  const phone = sanitizeText(body?.phone, 40);
  const city = sanitizeText(body?.city, 100);
  const langRaw = sanitizeText(body?.lang, 4).toUpperCase();
  const lang = langRaw === 'ES' ? 'ES' : 'EN';
  const colorRaw = sanitizeText(body?.color, 10).toUpperCase();
  const color = colorRaw === 'RED' || colorRaw === 'ROJO' ? 'RED' : 'BLACK';
  const unitsNum = Number(body?.units);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneDigits = phone.replace(/\D/g, '');

  if (name.length < 2) {
    return { error: lang === 'ES' ? 'Introduce tu nombre completo.' : 'Please enter your full name.' };
  }
  if (!emailRegex.test(email)) {
    return { error: lang === 'ES' ? 'Introduce un correo electrónico válido.' : 'Please enter a valid email address.' };
  }
  if (phoneDigits.length < 7 || phone.length > 40) {
    return { error: lang === 'ES' ? 'Introduce un teléfono de contacto válido.' : 'Please enter a valid phone number.' };
  }
  if (!Number.isInteger(unitsNum) || unitsNum < 1 || unitsNum > 500) {
    return { error: lang === 'ES' ? 'Selecciona entre 1 y 500 unidades.' : 'Please choose between 1 and 500 units.' };
  }
  if (city.length < 2) {
    return { error: lang === 'ES' ? 'Introduce tu ciudad.' : 'Please enter your city.' };
  }

  const pricing = calculatePricing(unitsNum);

  return {
    data: {
      id: `CA-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      createdAt: new Date().toISOString(),
      name,
      email,
      phone,
      units: unitsNum,
      color,
      estimatedTotal: pricing.total,
      city,
      lang,
    },
  };
}

export default async function handler(req, res) {
  const method = (req.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    res.statusCode = 204;
    res.end();
    return;
  }

  const upstash = getUpstashConfig();

  if (method === 'POST') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      if (err?.message === 'PAYLOAD_TOO_LARGE') {
        return sendJson(res, 413, { ok: false, error: 'Request payload is too large.' });
      }
      return sendJson(res, 400, { ok: false, error: 'Invalid JSON request body.' });
    }

    const result = validateReservation(body);
    if (result.error) {
      return sendJson(res, 400, { ok: false, error: result.error });
    }

    const entry = result.data;

    // Always log to Vercel Runtime Logs for instant visibility
    console.log(
      `🟢 [NUEVA RESERVA - CORTINA ANTIPOLVO] ID=${entry.id} | Idioma=${entry.lang} | Color=${entry.color === 'RED' ? 'Rojo' : 'Negro'} | Nombre=${entry.name} | Correo=${entry.email} | Teléfono=${entry.phone} | Unidades=${entry.units} | Total=${entry.estimatedTotal.toFixed(2)} € | Ciudad=${entry.city} | Fecha=${entry.createdAt}`
    );

    let storage = 'runtime-memory';
    let persistentWarning = false;

    if (upstash) {
      try {
        await runUpstashCommand(upstash, ['LPUSH', REDIS_KEY, JSON.stringify(entry)]);
        storage = 'upstash';
      } catch (err) {
        console.error('[CORTINA ANTIPOLVO] Failed to persist reservation to Upstash Redis:', err?.message || err);
        memoryStore.unshift(entry);
        if (memoryStore.length > 1000) memoryStore.length = 1000;
        storage = 'runtime-memory';
        persistentWarning = true;
      }
    } else {
      memoryStore.unshift(entry);
      if (memoryStore.length > 1000) memoryStore.length = 1000;
    }

    return sendJson(res, 201, {
      ok: true,
      storage,
      persistentWarning,
      reservation: entry,
    });
  }

  if (method === 'GET') {
    const adminSecret = process.env.ADMIN_SECRET || DEFAULT_ADMIN_SECRET;
    const provided = extractAdminToken(req);

    if (!safeCompareSecret(provided, adminSecret)) {
      return sendJson(res, 401, {
        ok: false,
        error: 'Unauthorized. Invalid admin password.',
      });
    }

    let entries = [];
    let storage = 'runtime-memory';

    if (upstash) {
      try {
        const result = await runUpstashCommand(upstash, ['LRANGE', REDIS_KEY, '0', '999']);
        const rawItems = Array.isArray(result?.result) ? result.result : [];
        entries = rawItems
          .map((item) => {
            if (typeof item === 'string') {
              try {
                return JSON.parse(item);
              } catch {
                return null;
              }
            }
            return item;
          })
          .filter((item) => item && typeof item === 'object');
        storage = 'upstash';
      } catch (err) {
        console.error('[CORTINA ANTIPOLVO] Failed to read Upstash Redis:', err?.message || err);
        entries = [...memoryStore];
        storage = 'runtime-memory';
      }
    } else {
      entries = [...memoryStore];
    }

    return sendJson(res, 200, {
      ok: true,
      storage,
      count: entries.length,
      reservations: entries,
    });
  }

  res.setHeader('Allow', 'GET, POST, OPTIONS');
  return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
}
