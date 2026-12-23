// POST /api/decide — karar modeli: TypeSafe Jev (System One). Anahtar yalnızca sunucuda.
// Model metin üretmez; yalnızca verilen seçeneklerden birini ve olasılıkları döndürür.
import { POOL, ACTIONS, SETTINGS } from '../pool.js';

export function buildRequest(intent, canvas, enabled, model = 'jev-latest') {
  const comp = Object.fromEntries(enabled.map((id) => [id, `${POOL[id].ad}. Özellikleri: ${Object.keys(POOL[id].props).join(', ')}`]));
  comp.YOK = 'İstenen şey onaylı bileşenlerden hiçbiri değil ya da niyet belirsiz';
  return {
    model,
    state: { niyet: intent, tuval: canvas.map((c) => POOL[c.type].ad) },
    questions: {
      component: { type: 'choice', instructions: 'Niyet hangi onaylı bileşenle ilgili? Emin değilsen YOK seç.', criteria: comp },
      action: { type: 'choice', instructions: 'Niyet tuvalde hangi işlemi istiyor?', criteria: ACTIONS },
      ...Object.fromEntries(Object.entries(SETTINGS).map(([name, s]) => [name, { type: 'choice', instructions: s.soru, criteria: { ...Object.fromEntries(s.secenek.map((o) => [o, o])), YOK: 'Niyet bu ayardan söz etmiyor' } }]))
    }
  };
}

export async function decide(body, { env = process.env, fetchImpl = fetch } = {}) {
  const intent = body && typeof body.intent === 'string' ? body.intent.trim() : '';
  const enabled = Array.isArray(body?.enabled) ? body.enabled.filter((id) => Object.hasOwn(POOL, id)) : [];
  const canvas = Array.isArray(body?.canvas) ? body.canvas.filter((c) => c && Object.hasOwn(POOL, c.type)).slice(0, 40) : [];
  if (!intent || intent.length > 300 || !enabled.length) return { status: 400, body: { error: 'geçersiz girdi' } };
  if (!env.TYPESAFE_API_KEY) return { status: 503, body: { error: 'anahtar yok' } };
  try {
    const res = await fetchImpl('https://api.typesafe.ai/v1/systemone', {
      method: 'POST', signal: AbortSignal.timeout(4000),
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.TYPESAFE_API_KEY },
      body: JSON.stringify(buildRequest(intent, canvas, enabled, env.JEV_MODEL || 'jev-latest'))
    });
    if (!res.ok) return { status: 502, body: { error: 'sağlayıcı hatası ' + res.status } };
    const { answers } = await res.json();
    const c = answers?.component, a = answers?.action;
    const ok = (x, list) => x && list.includes(x.choice) && x.probabilities;
    if (!ok(c, [...enabled, 'YOK']) || !ok(a, Object.keys(ACTIONS))) return { status: 502, body: { error: 'geçersiz model çıktısı' } };
    const settings = {};
    for (const [name, s] of Object.entries(SETTINGS)) {
      const x = answers[name];
      if (ok(x, [...s.secenek, 'YOK'])) settings[name] = x.probabilities;
    }
    return { status: 200, body: { component: c.probabilities, action: a.probabilities, settings, engine: 'jev (System One)' } };
  } catch {
    return { status: 504, body: { error: 'zaman aşımı veya ağ hatası' } };
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'yalnızca POST' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const out = await decide(body);
  res.status(out.status).json(out.body);
}
