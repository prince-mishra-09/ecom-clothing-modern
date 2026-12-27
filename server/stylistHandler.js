/**
 * Server-side handler for the Atelier Kora AI Personal Stylist.
 * Powered by Google Gemini via generativelanguage.googleapis.com.
 *
 * SECURITY: GEMINI_API_KEY is read ONLY on the server (never bundled to the browser).
 */

const DEFAULT_MODEL = 'gemini-2.5-flash';

export async function runStylistQuery({
  message,
  currentFilters = {},
  history = [],
  catalogueMeta = {},
  apiKey,
  model = DEFAULT_MODEL,
}) {
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }

  if (!message || typeof message !== 'string') {
    const err = new Error('Missing message string.');
    err.statusCode = 400;
    throw err;
  }

  const systemInstruction = `You are Atelier Kora's warm, concise, high-fashion AI Personal Stylist.
Atelier Kora is a quiet-luxury clothing boutique in India priced in ₹ (INR, typically ₹1,290–₹4,490).
Respond in the same language the customer uses (English, Hindi, or Hinglish) in 1–3 natural sentences.

Extract structured shopping filters strictly using ONLY these allowed catalogue values:
- categories: ${JSON.stringify(catalogueMeta.categories || [])}
- colors: ${JSON.stringify(catalogueMeta.colors || [])}
- fit: ${JSON.stringify(catalogueMeta.fits || [])}
- occasions: ${JSON.stringify(catalogueMeta.occasions || [])}
- sizes: ${JSON.stringify(catalogueMeta.sizes || [])}
- fabrics (optional short names): ["Organic Cotton", "Linen", "Cotton Fleece", "Cotton Twill", "Silk-Cotton", "Cotton Poplin", "Supima Cotton", "Knitwear"]

Rules:
1. If the user asks to reset, clear filters, start over, or see everything again, return { "reset": true } in filters.
2. When refining a preference (e.g. "show me something in white instead"), return the updated fields to replace those specific facets.
3. Only include a price filter (minPrice / maxPrice in INR numbers) if the user states a budget or range.
4. Always include a short, friendly "explanation" string summarizing what filters were applied.
5. If the user is just greeting or asking for advice with no concrete preferences, return "filters": {} and ask a short clarifying question.

Return STRICT JSON matching this schema:
{
  "reply": "string",
  "filters": {
    "categories"?: string[],
    "colors"?: string[],
    "fit"?: string[],
    "occasions"?: string[],
    "sizes"?: string[],
    "fabrics"?: string[],
    "minPrice"?: number,
    "maxPrice"?: number,
    "reset"?: boolean,
    "explanation"?: string
  }
}`;

  const contents = [];
  if (Array.isArray(history)) {
    for (const msg of history.slice(-6)) {
      if (!msg || typeof msg.content !== 'string') continue;
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    }
  }

  contents.push({
    role: 'user',
    parts: [
      {
        text: `Current active filters: ${JSON.stringify(currentFilters)}\nCustomer message: ${message}`,
      },
    ],
  });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents,
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    const err = new Error(`Gemini API returned ${response.status}: ${errorText.slice(0, 200)}`);
    err.statusCode = response.status;
    throw err;
  }

  const data = await response.json();
  const rawText =
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('')
      .trim() || '{}';

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    // Attempt stripping markdown fences if a model ever wraps JSON
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    parsed = JSON.parse(cleaned || '{}');
  }

  return {
    reply:
      typeof parsed.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim()
        : "I've updated your Atelier Kora recommendations!",
    filters: parsed.filters && typeof parsed.filters === 'object' ? parsed.filters : {},
  };
}

/**
 * Standard Node/Express/Vercel handler wrapper.
 */
export async function handleStylistRequest(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    const body =
      req.body && typeof req.body === 'object'
        ? req.body
        : await readJsonBody(req);

    const result = await runStylistQuery({
      message: body?.message,
      currentFilters: body?.currentFilters,
      history: body?.history,
      catalogueMeta: body?.catalogueMeta,
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(result));
  } catch (err) {
    res.statusCode = err?.statusCode || 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err?.message || 'Stylist server error' }));
  }
}

export function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}
