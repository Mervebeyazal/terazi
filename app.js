import { POOL, PROPS } from './pool.js';
import { parse, localDecide, COLORS } from './parse.js';
import { tart, puan, yeniIhlal, YASALAR, GRUP } from './yasalar.js';
const $ = (s) => document.querySelector(s);
const el = (tag, p = {}, ...kids) => { const e = Object.assign(document.createElement(tag), p); e.append(...kids); return e; };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
let canvas = load('terazi_tuval', []), enabled = load('terazi_havuz', Object.keys(POOL)).filter((id) => POOL[id]), selected = null, history = [];
const save = () => { try { localStorage.setItem('terazi_tuval', JSON.stringify(canvas)); localStorage.setItem('terazi_havuz', JSON.stringify(enabled)); } catch { say('Kayıt alanı dolu; JSON indir ile sakla.'); } };
const snap = () => { history.push(JSON.stringify(canvas)); if (history.length > 30) history.shift(); };
const say = (t, ...btns) => $('#msg').replaceChildren(t + ' ', ...btns);

const navItem = (x) => el('li', { className: 'nav-item' }, el('span', { className: 'nav-link text-reset', textContent: x }));
function menuItems(p) {
  if (p.gruplama !== 'açık' || p.maddeler.length <= GRUP + 1) return p.maddeler.map(navItem);
  const rest = p.maddeler.slice(GRUP);
  return [...p.maddeler.slice(0, GRUP).map(navItem), el('li', { className: 'nav-item more' }, el('details', {}, el('summary', { className: 'nav-link', textContent: `Diğer (${rest.length})` }), el('ul', {}, ...rest.map((x) => el('li', { textContent: x })))))];
}
function content(c) {
  const p = c.props;
  if (c.type === 'menu') return el('nav', { className: 'navbar border-bottom' }, el('span', { className: 'navbar-brand', textContent: p.metin }), el('ul', { className: 'nav' }, ...menuItems(p)));
  if (c.type === 'baslik') return el('h2', { textContent: p.metin });
  if (c.type === 'metin' || c.type === 'alt') return el('p', { textContent: p.metin });
  if (c.type === 'buton') return el('span', { className: 'btn btn-dark', textContent: p.metin });
  if (c.type === 'kart') return el('div', { className: 'card' }, el('div', { className: 'card-body' }, el('h5', { className: 'card-title', textContent: p.metin }), el('p', { className: 'card-text', textContent: p.aciklama })));
  if (c.type === 'liste') {
    const size = p.gruplama === 'açık' ? 4 : p.maddeler.length || 1, groups = [];
    for (let i = 0; i < p.maddeler.length; i += size) groups.push(el('ul', { className: 'list-group' }, ...p.maddeler.slice(i, i + size).map((x) => el('li', { className: 'list-group-item', textContent: x }))));
    return el('div', { className: 'groups' }, ...groups);
  }
  if (c.type === 'tablo') return p.veri.length ? el('table', { className: 'table table-bordered' }, el('tbody', {}, ...p.veri.map(([a, b]) => el('tr', {}, el('td', { textContent: a }), el('td', { textContent: b }))))) : el('p', { textContent: 'Veri yok. Örnek: tabloya veri ekle: elma 3, armut 5' });
  if (c.type === 'pasta') {
    const total = p.veri.reduce((s, x) => s + x[1], 0); if (!total) return el('p', { textContent: p.metin + ': veri yok. Örnek: pasta grafik verisi: kadın 12, erkek 8' });
    const tones = ['#1b1b1b', '#c8611a', '#1d5fbf', '#1e6b3a', '#8a8a8a', '#b3261e']; let at = 0;
    const stops = p.veri.map((x, i) => { const from = at; at += x[1] / total * 100; return `${tones[i % 6]} ${from}% ${at}%`; });
    const pie = el('div', { className: 'pie' }); pie.style.background = `conic-gradient(${stops.join(',')})`;
    return el('div', {}, el('h3', { textContent: p.metin }), pie, el('ul', { className: 'legend' }, ...p.veri.map((x, i) => { const li = el('li', { textContent: `■ ${x[0]}: ${x[1]} (%${Math.round(x[1] / total * 100)})` }); li.style.color = tones[i % 6]; return li; })));
  }
  const box = el('div', { className: 'img' }, p.src ? el('img', { src: p.src, alt: p.metin }) : p.metin + ' (seçmek için çift tıkla)');
  box.ondblclick = () => { const f = el('input', { type: 'file', accept: 'image/*' }); f.onchange = () => { const r = new FileReader(); r.onload = () => { snap(); p.src = r.result; save(); render(); }; r.readAsDataURL(f.files[0]); }; f.click(); };
  return box;
}
function renderProps() {
  const c = canvas.find((x) => x.id === selected);
  if (!c) return $('#props').replaceChildren(el('p', { textContent: 'Tuvalde bir bileşene tıkla.' }));
  const name = POOL[c.type].ad.toLocaleLowerCase('tr');
  const show = (v) => Array.isArray(v) ? (v.length ? v.map((x) => [x].flat().join(' ')).join(', ') : 'boş') : v || 'varsayılan';
  const ideas = { renk: 'rengi mavi olsun', hizalama: 'ortala', boyut: 'daha büyük olsun', kose: 'köşesi yuvarlak olsun', zemin: 'zemini sarı olsun' };
  $('#props').replaceChildren(el('dl', {}, ...Object.entries(c.props).filter(([k]) => k !== 'src').flatMap(([k, v]) => [el('dt', { textContent: PROPS[k] }), el('dd', { textContent: show(v) })])),
    ...Object.keys(c.props).filter((k) => ideas[k]).map((k) => el('button', { type: 'button', textContent: ideas[k], onclick: () => { $('#q').value = `${name} ${ideas[k]}`; $('#f').requestSubmit(); } })));
}
function render() {
  renderProps(); renderScale();
  const issues = new Set(tart(canvas).map((x) => x.id));
  $('#count').textContent = canvas.length ? canvas.length + ' bileşen' : 'Boş sayfa';
  $('#canvas').replaceChildren(...(canvas.length ? canvas.map((c) => {
    const inner = content(c), p = c.props, block = el('div', { className: 'block' + (c.id === selected ? ' sel' : '') }, inner);
    block.dataset.type = c.type; block.dataset.name = POOL[c.type].ad;
    block.onclick = () => { if (selected !== c.id) { selected = c.id; render(); say(POOL[c.type].ad + ' seçildi.'); } };
    if (p.zemin) block.style.background = COLORS[p.zemin];
    if (p.hizalama) block.style.textAlign = { sol: 'left', orta: 'center', 'sağ': 'right' }[p.hizalama];
    const target = c.type === 'buton' ? inner : block;
    if (p.renk) { if (target !== block) { target.style.background = target.style.borderColor = COLORS[p.renk]; target.style.color = ['sarı', 'beyaz'].includes(p.renk) ? '#111' : '#fff'; if (p.renk === 'beyaz') target.style.border = '1px solid #111'; } else target.style.color = COLORS[p.renk]; }
    if (p.kose) { const box = ['buton', 'kart', 'gorsel'].includes(c.type) ? inner : block; box.style.borderRadius = p.kose === 'yuvarlak' ? '18px' : '0'; }
    if (p.boyut && p.boyut !== 'orta') {
      if (c.type === 'buton') inner.classList.add(p.boyut === 'büyük' ? 'btn-lg' : 'btn-sm');
      else inner.style.fontSize = p.boyut === 'büyük' ? (c.type === 'baslik' ? '46px' : '22px') : (c.type === 'baslik' ? '20px' : '13px');
    }
    if (issues.has(c.id)) block.classList.add('warn');
    return block;
  }) : [el('p', { className: 'empty', textContent: 'Boş tuval. Aşağıya niyetini yaz ya da bir örneğe tıkla.' })]));
}
function renderScale() {
  const list = tart(canvas), score = puan(list);
  $('#score').textContent = canvas.length ? score : '–';
  $('#beam').style.transform = `rotate(${Math.min(list.length * 5, 18)}deg)`;
  $('#laws').replaceChildren(...Object.entries(YASALAR).map(([id, y]) => {
    const mine = list.filter((x) => x.yasa === id);
    return el('li', { className: mine.length ? 'bad' : 'ok' }, el('b', { textContent: y.ad }), el('span', { textContent: y.konu }), el('em', { textContent: !canvas.length ? '–' : mine.length ? mine.length + ' uyarı' : 'Dengede' }),
      ...mine.map((x) => el('p', { textContent: x.mesaj }, )), ...mine.filter((x) => x.cozum).map((x) => el('button', { type: 'button', textContent: x.cozum.ad, onclick: () => fix(x) })));
  }));
}
function fix(x) { snap(); Object.assign(canvas.find((c) => c.id === x.id).props, x.cozum.props); save(); render(); say('Düzeltildi: ' + x.cozum.ad + '.'); }
// Niyet önce kopya üzerinde denenir; yeni bir ihlal doğuruyorsa kullanıcıya sorulur.
function propose(next, focus, message) {
  const news = yeniIhlal(canvas, next), before = puan(tart(canvas)), after = puan(tart(next));
  const commit = (msg) => { snap(); canvas = next; selected = focus; $('#objection').hidden = true; save(); render(); say(msg); };
  if (!news.length) return commit(message);
  const x = news[0], repaired = structuredClone(next);
  news.filter((n) => n.cozum).forEach((n) => Object.assign(repaired.find((c) => c.id === n.id).props, n.cozum.props));
  const buttons = [];
  if (news.some((n) => n.cozum)) buttons.push(el('button', { type: 'button', className: 'main', textContent: news.filter((n) => n.cozum).map((n) => n.cozum.ad).join(' + '), onclick: () => { next = repaired; commit(message + ' Terazinin önerisi uygulandı.'); } }));
  buttons.push(el('button', { type: 'button', textContent: 'Yine de uygula', onclick: () => commit(message + ' İtiraza rağmen uygulandı.') }), el('button', { type: 'button', textContent: 'Vazgeç', onclick: () => { $('#objection').hidden = true; say('Vazgeçildi, tuval değişmedi.'); } }));
  $('#objection').replaceChildren(el('div', { className: 'who', textContent: 'Terazi itiraz ediyor · ' + [...new Set(news.map((n) => YASALAR[n.yasa].ad))].join(', ') }), ...news.map((n) => el('p', { textContent: n.mesaj })),
    el('div', { className: 'effect', textContent: `UX puanı ${before} → ${after}` + (news.some((n) => n.cozum) ? `, öneriyle ${puan(tart(repaired))}` : '') }), el('div', { className: 'acts' }, ...buttons));
  $('#objection').hidden = false; say('Karar senin.');
}
function renderPool() {
  $('#pool').replaceChildren(...Object.entries(POOL).map(([id, c]) => el('label', { title: Object.keys(c.props).map((k) => PROPS[k]).join(', ') },
    el('span', { className: 'ic', textContent: c.ad[0] }),
    el('span', {}, el('b', { textContent: c.ad }), el('small', { textContent: Object.keys(c.props).length + ' özellik' })),
    el('input', { type: 'checkbox', checked: enabled.includes(id), ariaLabel: c.ad + ' açık', onchange: (e) => { enabled = e.target.checked ? [...enabled, id] : enabled.filter((x) => x !== id); save(); } }))));
}
function showDecision(d, values) {
  const top = (o, names) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 3).filter((x) => x[1] > 0.005).flatMap(([k, v]) => {
    const fill = el('i'); fill.style.width = Math.round(v * 100) + '%';
    return [el('div', { className: 'pct' }, el('span', { textContent: names(k) }), el('span', { textContent: '%' + Math.round(v * 100) })), el('div', { className: 'bar' }, fill)];
  });
  $('#decision').replaceChildren(el('p', { textContent: 'Motor: ' + d.engine }), el('b', { textContent: 'Bileşen' }), ...top(d.component, (k) => POOL[k]?.ad ?? 'Listede yok'),
    el('b', { textContent: 'İşlem' }), ...top(d.action, (k) => ({ ekle: 'Ekle', degistir: 'Değiştir', sil: 'Sil', yukari: 'Yukarı', asagi: 'Aşağı' })[k]),
    ...Object.entries(d.settings ?? {}).filter(([, o]) => best(o)[0] !== 'YOK').flatMap(([k, o]) => [el('b', { textContent: PROPS[k] }), ...top(o, (x) => x === 'YOK' ? 'Yok' : x)]),
    el('p', { textContent: 'Uygulanacak değerler: ' + (Object.keys(values).length ? Object.entries(values).map(([k, v]) => `${k === 'maddeEkle' ? 'Eklenecek madde' : PROPS[k] ?? 'Tanımsız özellik'} = ${Array.isArray(v) ? v.map((x) => [x].flat().join(' ')).join(', ') : v}`).join('; ') : 'yok') }));
}
const best = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
function pickTarget(type, intent) {
  const same = canvas.filter((c) => c.type === type), n = /ikinci/i.test(intent) ? 1 : /üçüncü/i.test(intent) ? 2 : /(^| )ilk/i.test(intent) ? 0 : null;
  return n !== null ? same[n] : same.find((c) => c.id === selected) ?? same.at(-1);
}
function apply(type, action, values) {
  if (type === 'buton' && values.zemin) { const { zemin, ...rest } = values; values = { ...rest, renk: zemin }; }
  if (values.maddeEkle && 'maddeler' in POOL[type].props) {
    const t = pickTarget(type, lastIntent), items = values.maddeEkle;
    if (!t) return say(`Tuvalde ${POOL[type].ad} yok. Önce onu ekle.`);
    const next = structuredClone(canvas); next.find((x) => x.id === t.id).props.maddeler.push(...items);
    return propose(next, t.id, `${POOL[type].ad}: ${items.join(', ')} eklendi.`);
  }
  const def = POOL[type], intent = lastIntent; let c = pickTarget(type, intent), added = false;
  const wanted = Object.keys(values).filter((k) => k in def.props);
  const refused = Object.keys(values).filter((k) => !(k in def.props) && !(k === 'metin' && 'maddeler' in values) && !(k === 'maddeler' && 'veri' in values));
  if (action === 'sil' || action === 'yukari' || action === 'asagi') {
    if (!c) return say(`Tuvalde ${def.ad} yok.`);
    const i = canvas.indexOf(c), j = action === 'yukari' ? i - 1 : i + 1;
    if (action !== 'sil' && !canvas[j]) return say(def.ad + ' daha fazla taşınamaz.');
    snap(); if (action === 'sil') canvas.splice(i, 1); else [canvas[i], canvas[j]] = [canvas[j], canvas[i]];
    save(); render(); return say(def.ad + (action === 'sil' ? ' silindi.' : ' taşındı.'));
  }
  if (action === 'degistir' && !wanted.length) return say(refused.length ? `${def.ad} bileşeninde “${refused.map((k) => k === 'yok' ? values.yok : PROPS[k]).join(', ')}” özelliği yok. İzinli: ${Object.keys(def.props).map((k) => PROPS[k]).join(', ')}.` : `${def.ad} için neyi değiştireceğimi anlayamadım. İzinli: ${Object.keys(def.props).map((k) => PROPS[k]).join(', ')}.`);
  if (action === 'degistir' && !c) {
    return say(`Tuvalde ${def.ad} yok. Ekleyeyim mi?`, el('button', { type: 'button', textContent: 'Evet, ekle', onclick: () => apply(type, 'ekle', values) }), el('button', { type: 'button', textContent: 'Hayır', onclick: () => say('Tamam, eklemedim.') }));
  }
  const next = structuredClone(canvas);
  if (action === 'ekle') {
    c = { id: crypto.randomUUID(), type, props: structuredClone(def.props) }; added = true;
    if (type === 'menu') next.unshift(c); else next.push(c);
  } else c = next.find((x) => x.id === c.id);
  wanted.forEach((k) => { c.props[k] = values[k]; });
  propose(next, c.id, `${def.ad} ${added ? 'eklendi' : 'güncellendi'}.` + (refused.length ? ` “${refused.map((k) => k === 'yok' ? values.yok : PROPS[k]).join(', ')}” bu bileşende yok, uygulanmadı.` : ''));
}
let lastIntent = '';
async function decide(intent) {
  const body = { intent, enabled, canvas: canvas.map(({ type }) => ({ type })) };
  try { const r = await fetch('api/decide', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(5000) }); if (r.ok) return await r.json(); } catch { /* yerel motora düş */ }
  return localDecide(intent, canvas, enabled);
}
$('#f').onsubmit = async (e) => {
  e.preventDefault(); const intent = $('#q').value.trim(); if (!intent) return;
  if (!enabled.length) return say('Havuzda açık bileşen yok.');
  $('#q').value = ''; $('#objection').hidden = true; say('Karar veriliyor…'); lastIntent = intent;
  const d = await decide(intent), values = parse(intent);
  // Cümlede hazır sözcük yoksa ayarı karar modelinin seçimi belirler (yalnızca kapalı listeden).
  for (const [k, o] of Object.entries(d.settings ?? {})) { const [v, q] = best(o); if (v !== 'YOK' && q >= 0.6 && !(k in values) && !(k === 'renk' && 'zemin' in values)) values[k] = v; }
  let [type, p] = best(d.component); const [action] = best(d.action);
  showDecision(d, values);
  $('#log').prepend(el('li', { textContent: intent }, el('small', { textContent: (POOL[type]?.ad ?? 'Listede yok') + ' · %' + Math.round(p * 100) })));
  // "onu yeşil yap": bileşen adı yoksa seçili olanı kullan
  const sel = canvas.find((c) => c.id === selected);
  if (type === 'YOK' && sel && action !== 'ekle' && /(^| )(onu|bunu|rengini|zeminini|yazısını)/i.test(intent)) { type = sel.type; p = 1; }
  if (type === 'YOK' || !enabled.includes(type) || p < 0.6) {
    return say('Emin değilim ya da onaylı listede yok. Tahmin etmiyorum, sen seç:', ...enabled.map((id) => el('button', { type: 'button', textContent: POOL[id].ad, onclick: () => apply(id, action, values) })));
  }
  apply(type, action, values);
};
$('#undo').onclick = () => { if (!history.length) return say('Geri alınacak bir şey yok.'); $('#objection').hidden = true; canvas = JSON.parse(history.pop()); save(); render(); say('Geri alındı.'); };
$('#clear').onclick = () => { if (!canvas.length) return; snap(); canvas = []; selected = null; save(); render(); say('Tuval temizlendi. Geri al ile dönebilirsin.'); };
$('#export').onclick = () => { const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ puan: puan(tart(canvas)), ihlaller: tart(canvas).map(({ yasa, mesaj }) => ({ yasa, mesaj })), havuz: enabled, tuval: canvas }, null, 2)], { type: 'application/json' })), download: 'tuval.json' }); a.click(); };
render(); renderPool();
$('#chips').append(...['üst menü ekle: Ana sayfa, Program, Ekip, Galeri, Blog, İletişim', 'menüye Mağaza ekle', 'başlık ekle', 'başlığı sarı yap', 'buton ekle', 'butonu küçük yap'].map((t) => el('button', { type: 'button', textContent: t, onclick: () => { $('#q').value = t; $('#f').requestSubmit(); } })));
for (const [id, on] of [['desk', false], ['mob', true]]) $('#' + id).onclick = () => { $('#frame').classList.toggle('mobile', on); $('#desk').ariaPressed = String(!on); $('#mob').ariaPressed = String(on); };
// 'oneri' / 'yine' : itiraz gelirse demoda basılacak düğme
const DEMO = [['üst menü ekle: Ana sayfa, Program, Ekip, Galeri, Blog, İletişim'], ['menüde Kampüs Şenliği yaz'], ['menüye Mağaza ekle', 'oneri'], ['başlık ekle'], ['başlığı Üç gün, tek kampüs yap'], ['başlığı sarı yap', 'oneri'], ['buton ekle'], ['butonda Bilet al yazsın'], ['butonu küçük yap', 'yine'], ['başlığı italik yap'], ['video ekle']];
$('#demo').onclick = async () => {
  if (canvas.length && !confirm('Demo boş tuvalden başlar. Tuval temizlensin mi? (Geri al ile dönebilirsin.)')) return;
  snap(); canvas = []; selected = null; save(); render(); $('#demo').disabled = true;
  for (const [intent, answer] of DEMO) {
    for (let i = 1; i <= intent.length; i++) { $('#q').value = intent.slice(0, i); await new Promise((r) => setTimeout(r, 40)); }
    await $('#f').onsubmit(new Event('submit', { cancelable: true }));
    await new Promise((r) => setTimeout(r, answer ? 3200 : 1300));
    if (answer && !$('#objection').hidden) { const b = [...$('#objection').querySelectorAll('button')]; (answer === 'oneri' ? b[0] : b.find((x) => x.textContent === 'Yine de uygula')).click(); await new Promise((r) => setTimeout(r, 1600)); }
  }
  $('#demo').disabled = false;
};
