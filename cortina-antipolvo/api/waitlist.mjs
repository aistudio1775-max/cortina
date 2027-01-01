import crypto from 'node:crypto';

const LIST_KEY = 'cortina_antipolvo:waitlist';
const INDEX_KEY = 'cortina_antipolvo:waitlist:by_email';
const DEFAULT_ADMIN_SECRET = 'cortina2027';

const UNIT_PRICE = 19.99;
const PACK_2_PRICE = 33.99;
const PACK_3_PRICE = 44.99;

function calculatePricing(units) {
  const n = Math.max(1, Math.min(500, Math.floor(Number(units) || 1)));
  const packs3 = Math.floor(n / 3);
  const rem = n % 3;

  const remPrice = rem === 2 ? PACK_2_PRICE : rem === 1 ? UNIT_PRICE : 0;
  const total = Math.round((packs3 * PACK_3_PRICE + remPrice) * 100) / 100;
  const regularTotal = Math.round(n * UNIT_PRICE * 100) / 100;
  const savings = Math.max(0, Math.round((regularTotal - total) * 100) / 100);

  let packLabel = '1 unit';
  if (n === 1) packLabel = '1 unit (19.99 €)';
  else if (n === 2) packLabel = 'Pack 2 (33.99 €)';
  else if (n === 3) packLabel = 'Pack 3 (44.99 €)';
  else packLabel = `${n} units`;

  return { total, regularTotal, savings, packLabel };
}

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
  const url =
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    '';
  const token =
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    '';

  if (!url || !token) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return {
      url: parsed.origin + parsed.pathname.replace(/\/+$/, ''),
      token,
    };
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
    const text = await response.text().catch(() => '');
    throw new Error(`Upstash Redis error (${response.status}): ${text.slice(0, 120)}`);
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
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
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
  const unitsNum = Number(body?.units);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneDigits = phone.replace(/\D/g, '');

  if (name.length < 2) {
    return {
      error:
        lang === 'ES'
          ? 'Introduce tu nombre completo.'
          : 'Please enter your full name.',
    };
  }
  if (!emailRegex.test(email)) {
    return {
      error:
        lang === 'ES'
          ? 'Introduce un correo electrónico válido.'
          : 'Please enter a valid email address.',
    };
  }
  if (phoneDigits.length < 7 || phone.length > 40) {
    return {
      error:
        lang === 'ES'
          ? 'Introduce un teléfono de contacto válido.'
          : 'Please enter a valid phone number.',
    };
  }
  if (!Number.isInteger(unitsNum) || unitsNum < 1 || unitsNum > 500) {
    return {
      error:
        lang === 'ES'
          ? 'Selecciona entre 1 y 500 unidades.'
          : 'Please choose between 1 and 500 units.',
    };
  }
  if (city.length < 2) {
    return {
      error:
        lang === 'ES'
          ? 'Introduce tu ciudad.'
          : 'Please enter your city.',
    };
  }

  const pricing = calculatePricing(unitsNum);

  return {
    data: {
      id: `CA-${Date.now().toString(36).toUpperCase()}-${crypto
        .randomBytes(2)
        .toString('hex')
        .toUpperCase()}`,
      createdAt: new Date().toISOString(),
      name,
      email,
      phone,
      units: unitsNum,
      packLabel: pricing.packLabel,
      estimatedTotal: pricing.total,
      estimatedSavings: pricing.savings,
      city,
      lang,
    },
  };
}

function parseEntries(rawItems) {
  return (Array.isArray(rawItems) ? rawItems : [])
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
}

export default async function handler(req, res) {
  const method = (req.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, DELETE, OPTIONS');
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
        return sendJson(res, 413, {
          ok: false,
          error: 'Request payload is too large.',
        });
      }
      return sendJson(res, 400, {
        ok: false,
        error: 'Invalid JSON request body.',
      });
    }

    const result = validateReservation(body);
    if (result.error) {
      return sendJson(res, 400, { ok: false, error: result.error });
    }

    const entry = result.data;
    let storage = 'runtime-memory';
    let persistentWarning = false;
    let updatedExisting = false;

    if (upstash) {
      try {
        const existingIdRes = await runUpstashCommand(upstash, [
          'HGET',
          INDEX_KEY,
          entry.email,
        ]);
        const existingId =
          typeof existingIdRes?.result === 'string' ? existingIdRes.result : '';

        if (existingId) {
          const rawListRes = await runUpstashCommand(upstash, [
            'LRANGE',
            LIST_KEY,
            '0',
            '999',
          ]);
          const currentEntries = parseEntries(rawListRes?.result);
          const oldEntry = currentEntries.find((item) => item.id === existingId);

          if (oldEntry) {
            await runUpstashCommand(upstash, [
              'LREM',
              LIST_KEY,
              '0',
              JSON.stringify(oldEntry),
            ]);
            entry.id = oldEntry.id;
            updatedExisting = true;
          }
        }

        await runUpstashCommand(upstash, [
          'LPUSH',
          LIST_KEY,
          JSON.stringify(entry),
        ]);
        await runUpstashCommand(upstash, [
          'HSET',
          INDEX_KEY,
          entry.email,
          entry.id,
        ]);

        storage = 'upstash';
      } catch (err) {
        console.error(
          '[CORTINA ANTIPOLVO] Failed to persist reservation to Upstash Redis:',
          err?.message || err
        );
        memoryStore.unshift(entry);
        if (memoryStore.length > 1000) memoryStore.length = 1000;
        storage = 'runtime-memory';
        persistentWarning = true;
      }
    } else {
      const idx = memoryStore.findIndex((item) => item.email === entry.email);
      if (idx !== -1) {
        entry.id = memoryStore[idx].id;
        memoryStore.splice(idx, 1);
        updatedExisting = true;
      }
      memoryStore.unshift(entry);
      if (memoryStore.length > 1000) memoryStore.length = 1000;
    }

    console.log(
      `🟢 [RESERVA ${updatedExisting ? 'ACTUALIZADA' : 'NUEVA'} - CORTINA ANTIPOLVO] ID=${entry.id} | Storage=${storage} | Idioma=${entry.lang} | Nombre=${entry.name} | Correo=${entry.email} | Teléfono=${entry.phone} | Unidades=${entry.units} | Total=${entry.estimatedTotal.toFixed(2)} € | Ciudad=${entry.city}`
    );

    return sendJson(res, 201, {
      ok: true,
      updatedExisting,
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
        const result = await runUpstashCommand(upstash, [
          'LRANGE',
          LIST_KEY,
          '0',
          '999',
        ]);
        entries = parseEntries(result?.result);
        storage = 'upstash';
      } catch (err) {
        console.error(
          '[CORTINA ANTIPOLVO] Failed to read Upstash Redis:',
          err?.message || err
        );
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

  if (method === 'DELETE') {
    const adminSecret = process.env.ADMIN_SECRET || DEFAULT_ADMIN_SECRET;
    const provided = extractAdminToken(req);

    if (!safeCompareSecret(provided, adminSecret)) {
      return sendJson(res, 401, {
        ok: false,
        error: 'Unauthorized. Invalid admin password.',
      });
    }

    const urlObj = new URL(req.url || '/', 'http://localhost');
    const id = sanitizeText(urlObj.searchParams.get('id') || '', 80);

    if (!id) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Missing reservation id.',
      });
    }

    if (upstash) {
      try {
        const rawListRes = await runUpstashCommand(upstash, [
          'LRANGE',
          LIST_KEY,
          '0',
          '999',
        ]);
        const entries = parseEntries(rawListRes?.result);
        const target = entries.find((item) => item.id === id);

        if (!target) {
          return sendJson(res, 404, { ok: false, error: 'Reservation not found.' });
        }

        await runUpstashCommand(upstash, [
          'LREM',
          LIST_KEY,
          '0',
          JSON.stringify(target),
        ]);
        if (target.email) {
          await runUpstashCommand(upstash, ['HDEL', INDEX_KEY, target.email]);
        }

        return sendJson(res, 200, { ok: true, deletedId: id, storage: 'upstash' });
      } catch (err) {
        console.error(
          '[CORTINA ANTIPOLVO] Failed to delete reservation from Upstash Redis:',
          err?.message || err
        );
        return sendJson(res, 500, {
          ok: false,
          error: 'Failed to delete reservation.',
        });
      }
    }

    const idx = memoryStore.findIndex((item) => item.id === id);
    if (idx === -1) {
      return sendJson(res, 404, { ok: false, error: 'Reservation not found.' });
    }
    memoryStore.splice(idx, 1);
    return sendJson(res, 200, { ok: true, deletedId: id, storage: 'runtime-memory' });
  }

  res.setHeader('Allow', 'GET, POST, DELETE, OPTIONS');
  return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
}
