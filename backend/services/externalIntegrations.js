import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const MANAGED_KEYS = [
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
  'OPENWEATHER_API_KEY',
  'TELEGRAM_BOT_TOKEN',
  'TELEGRAM_CHAT_ID',
  'TWILIO_ACCOUNT_SID',
  'TWILIO_AUTH_TOKEN',
  'TWILIO_FROM_NUMBER',
  'TWILIO_TO_NUMBER',
  'JWT_SECRET'
];

let weatherCache = { data: null, fetchedAt: 0 };

const isConfigured = (val) => {
  if (!val) return false;
  const trimmed = String(val).trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('your_') || trimmed.includes('<')) return false;
  return true;
};

/**
 * Watch backend/.env so adding, editing, or removing API keys takes effect immediately
 */
export const watchEnvFile = () => {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;

  let debounceTimer = null;
  const reloadEnv = () => {
    try {
      const parsed = dotenv.parse(fs.readFileSync(envPath, 'utf8'));
      MANAGED_KEYS.forEach((key) => {
        if (parsed[key] !== undefined && parsed[key] !== '') {
          process.env[key] = parsed[key];
        } else {
          delete process.env[key];
        }
      });
      weatherCache = { data: null, fetchedAt: 0 };
      const status = getIntegrationsStatus();
      const active = Object.entries(status).filter(([, on]) => on).map(([name]) => name);
      console.log(`[Config] Live-reloaded .env | Active APIs: ${active.length ? active.join(', ') : 'none (built-in mode)'}`);
    } catch (err) {
      console.warn('[Config] Failed to reload .env:', err.message);
    }
  };

  try {
    fs.watch(envPath, () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(reloadEnv, 250);
    });
  } catch (err) {
    console.warn('[Config] .env file watcher unavailable:', err.message);
  }
};

export const getIntegrationsStatus = () => ({
  gemini: isConfigured(process.env.GEMINI_API_KEY),
  openWeather: isConfigured(process.env.OPENWEATHER_API_KEY),
  telegram: isConfigured(process.env.TELEGRAM_BOT_TOKEN) && isConfigured(process.env.TELEGRAM_CHAT_ID),
  twilio:
    isConfigured(process.env.TWILIO_ACCOUNT_SID) &&
    isConfigured(process.env.TWILIO_AUTH_TOKEN) &&
    isConfigured(process.env.TWILIO_FROM_NUMBER) &&
    isConfigured(process.env.TWILIO_TO_NUMBER)
});

/**
 * Real-time Google Gemini AI chat using live FloodGuard station telemetry context
 */
export const askGemini = async (userMessage, contextSummary, lang = 'en') => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!isConfigured(apiKey)) {
    return { usedGemini: false };
  }

  const configuredModel = (process.env.GEMINI_MODEL || '').trim();
  const modelsToTry = [
    ...(configuredModel && configuredModel !== 'gemini-2.5-flash' ? [configuredModel] : []),
    'gemini-3.5-flash-lite',
    'gemini-3.0-flash-lite',
    'gemini-2.5-flash'
  ].filter((m, idx, arr) => arr.indexOf(m) === idx);

  const LANG_INSTRUCTIONS = {
    en: 'Respond in clear, natural English.',
    te: 'Respond in clear, natural Telugu (తెలుగు script).',
    hi: 'Respond in clear, natural Hindi (हिंदी Devanagari script).',
    ta: 'Respond in clear, natural Tamil (தமிழ் script).',
    kn: 'Respond in clear, natural Kannada (ಕನ್ನಡ script).',
    ml: 'Respond in clear, natural Malayalam (മലയാളം script).',
    es: 'Respond in clear, natural Spanish (Español).',
    fr: 'Respond in clear, natural French (Français).'
  };
  const langInstruction = LANG_INSTRUCTIONS[lang] || LANG_INSTRUCTIONS.en;

  const systemPrompt = [
    'You are FloodGuard AI, a friendly, real-time municipal hydrological and emergency operations assistant for Vijayawada (Krishna River & Budameru Basin).',
    langInstruction,
    'Respond naturally to greetings or casual questions too, and whenever the user asks about flood conditions, stations, alerts, or evacuation, answer concisely and accurately using the live telemetry context below.',
    '',
    'LIVE BASIN TELEMETRY CONTEXT:',
    contextSummary
  ].join('\n');

  let lastError = 'Gemini request failed';

  for (const model of modelsToTry) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nUser: ${userMessage}` }]
            }
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 450
          }
        }),
        signal: AbortSignal.timeout(12000)
      });

      if (!response.ok) {
        const errText = await response.text();
        console.warn(`[Gemini API] Model ${model} HTTP ${response.status}: ${errText.slice(0, 200)}`);
        lastError = `Gemini HTTP ${response.status}`;
        if (response.status === 404) continue; // Try next model automatically
        return { usedGemini: false, error: lastError };
      }

      const data = await response.json();
      const reply = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join('\n').trim();
      if (!reply) {
        lastError = 'Empty Gemini response';
        continue;
      }

      return { usedGemini: true, model, reply };
    } catch (err) {
      console.warn(`[Gemini API] Model ${model} failed:`, err.message);
      lastError = err.message;
    }
  }

  return { usedGemini: false, error: lastError };
};

/**
 * Real-time weather & rainfall data from OpenWeatherMap for Vijayawada Krishna Basin
 */
export const fetchLiveWeather = async (lat = 16.5062, lon = 80.6480) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!isConfigured(apiKey)) {
    return { live: false, provider: 'Built-in Simulator', message: 'Set OPENWEATHER_API_KEY in backend/.env for live weather' };
  }

  const now = Date.now();
  if (weatherCache.data && now - weatherCache.fetchedAt < 60_000) {
    return weatherCache.data;
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) {
      return { live: false, provider: 'OpenWeatherMap', error: `HTTP ${response.status}` };
    }

    const raw = await response.json();
    const result = {
      live: true,
      provider: 'OpenWeatherMap',
      city: raw.name || 'Vijayawada',
      tempC: raw.main?.temp ?? null,
      humidity: raw.main?.humidity ?? null,
      pressureHpa: raw.main?.pressure ?? null,
      windSpeedMs: raw.wind?.speed ?? null,
      rainfall1hMm: raw.rain?.['1h'] ?? 0,
      condition: raw.weather?.[0]?.main || 'Clear',
      description: raw.weather?.[0]?.description || 'clear sky',
      fetchedAt: new Date().toISOString()
    };

    weatherCache = { data: result, fetchedAt: now };
    return result;
  } catch (err) {
    return { live: false, provider: 'OpenWeatherMap', error: err.message };
  }
};

/**
 * Send real-time alert via Telegram Bot API
 */
export const sendTelegramAlert = async (message) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!isConfigured(token) || !isConfigured(chatId)) {
    return { channel: 'telegram', sent: false, reason: 'not_configured' };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: `🚨 FloodGuard AI Alert\n\n${message}`
      }),
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
      return { channel: 'telegram', sent: false, reason: `HTTP ${response.status}` };
    }
    return { channel: 'telegram', sent: true };
  } catch (err) {
    return { channel: 'telegram', sent: false, reason: err.message };
  }
};

/**
 * Send real-time SMS alert via Twilio REST API
 */
export const sendTwilioSms = async (message) => {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const auth = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  const to = process.env.TWILIO_TO_NUMBER;
  if (!isConfigured(sid) || !isConfigured(auth) || !isConfigured(from) || !isConfigured(to)) {
    return { channel: 'twilio_sms', sent: false, reason: 'not_configured' };
  }

  try {
    const basicAuth = Buffer.from(`${sid}:${auth}`).toString('base64');
    const body = new URLSearchParams({
      From: from,
      To: to,
      Body: `FloodGuard AI: ${message}`
    });

    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: body.toString(),
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
      return { channel: 'twilio_sms', sent: false, reason: `HTTP ${response.status}` };
    }
    return { channel: 'twilio_sms', sent: true };
  } catch (err) {
    return { channel: 'twilio_sms', sent: false, reason: err.message };
  }
};

export const dispatchExternalAlert = async (message) => {
  const results = await Promise.all([sendTelegramAlert(message), sendTwilioSms(message)]);
  const delivered = results.filter((r) => r.sent);
  return {
    liveDeliveredCount: delivered.length,
    channels: results
  };
};
