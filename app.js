import { POOL, PROPS } from './pool.js';
import { parse, localDecide, COLORS } from './parse.js';
const $ = (s) => document.querySelector(s);
const el = (tag, p = {}, ...kids) => { const e = Object.assign(document.createElement(tag), p); e.append(...kids); return e; };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
let canvas = load('nt_canvas', []), enabled = load('nt_pool', Object.keys(POOL)).filter((id) => POOL[id]), selected = null, history = [];
const save = () => { try { localStorage.setItem('nt_canvas', JSON.stringify(canvas)); localStorage.setItem('nt_pool', JSON.stringify(enabled)); } catch { say('Kayıt alanı dolu; JSON indir ile sakla.'); } };
const snap = () => { history.push(JSON.stringify(canvas)); if (history.length > 30) history.shift(); };
const say = (t, ...btns) => $('#msg').replaceChildren(t + ' ', ...btns);

function content(c) {
  const p = c.props;
  if (c.type === 'menu') return el('nav', { className: 'navbar border-bottom' }, el('span', { className: 'navbar-brand', textContent: p.metin }), el('ul', { className: 'nav' }, ...p.maddeler.map((x) => el('li', { className: 'nav-item' }, el('span', { className: 'nav-link text-reset', textContent: x })))));
  if (c.type === 'baslik') return el('h2', { textContent: p.metin });
  if (c.type === 'metin' || c.type === 'alt') return el('p', { textContent: p.metin });
  if (c.type === 'buton') return el('span', { className: 'btn btn-dark', textContent: p.metin });
  if (c.type === 'kart') return el('div', { className: 'card' }, el('div', { className: 'card-body' }, el('h5', { className: 'card-title', textContent: p.metin }), el('p', { className: 'card-text', textContent: p.aciklama })));
  if (c.type === 'liste') return el('ul', { className: 'list-group' }, ...p.maddeler.map((x) => el('li', { className: 'list-group-item', textContent: x })));
  if (c.type === 'tablo') return p.veri.length ? el('table', { className: 'table table-bordered' }, el('tbody', {}, ...p.veri.map(([a, b]) => el('tr', {}, el('td', { textContent: a }), el('td', { textContent: b }))))) : el('p', { textContent: 'Veri yok. Örnek: tabloya veri ekle: elma 3, armut 5' });
  if (c.type === 'pasta') {
    const total = p.veri.reduce((s, x) => s + x[1], 0); if (!total) return el('p', { textContent: p.metin + ': veri yok. Örnek: pasta grafik verisi: kadın 12, erkek 8' });
    const tones = ['#1b1b1b', '#c8611a', '#1d5fbf', '#1e6b3a', '#8a8a8a', '#b3261e']; let at = 0;
    const stops = p.veri.map((x, i) => { const from = at; at += x[1] / total * 100; return `${tones[i % 6]} ${from}% ${at}%`; });
    const pie = el('div', { className: 'pie' }); pie.style.background = `conic-gradient(${stops.join(',')})`;
    return el('div', {}, el('h3', { textContent: p.metin }), pie, el('ul', { className: 'legend' }, ...p.veri.map((x, i) => { const li = el('li', { textContent: `■ ${x[0]}: ${x[1]} (%${Math.round(x[1] / total * 100)})` }); li.style.color = tones[i % 6]; return li; })));
  }
  if (c.type === 'fiyat') return el('div', { className: 'card price' }, el('div', { className: 'card-body' }, el('h5', { textContent: p.metin }), el('div', { className: 'amount', textContent: p.fiyat }),
    el('ul', { className: 'checks' }, ...p.maddeler.map((x) => el('li', { textContent: x }))), el('span', { className: 'btn btn-dark w-100', textContent: 'Seç' })));
  if (c.type === 'odeme') {
    // Demo: alanlar kapalıdır; hiçbir kart bilgisi alınmaz ve ödeme yapılmaz.
    const field = (label, hint, cls) => el('label', { className: cls }, label, el('input', { className: 'form-control', placeholder: hint, disabled: true }));
    return el('div', { className: 'card pay' }, el('div', { className: 'card-body' }, el('div', { className: 'payhead' }, el('h5', { textContent: p.metin }), el('span', { className: 'badge text-bg-warning', textContent: 'DEMO' })),
      el('div', { className: 'paygrid' }, field('Ad soyad', 'Ad Soyad', 'wide'), field('Kart numarası', '•••• •••• •••• ••••', 'wide'), field('Son kullanma', 'AA/YY', ''), field('Güvenlik kodu', '•••', '')),
      el('div', { className: 'paytotal' }, el('span', { textContent: 'Toplam' }), el('strong', { textContent: p.fiyat })), el('span', { className: 'btn btn-dark w-100', textContent: 'Ödemeyi tamamla' }),
      el('small', { textContent: 'Demo ekranıdır: kart bilgisi alınmaz, ödeme yapılmaz.' })));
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
  renderProps();
  $('#count').textContent = canvas.length ? canvas.length + ' bileşen' : 'Boş sayfa';
  $('#canvas').replaceChildren(...(canvas.length ? canvas.map((c) => {
    const inner = content(c), p = c.props, block = el('div', { className: 'block' + (c.id === selected ? ' sel' : '') }, inner);
    block.dataset.type = c.type; block.dataset.name = POOL[c.type].ad;
    block.onclick = () => { if (selected !== c.id) { selected = c.id; render(); say(POOL[c.type].ad + ' seçildi.'); } };
    if (p.zemin) block.style.background = COLORS[p.zemin];
    if (p.hizalama) block.style.textAlign = { sol: 'left', orta: 'center', 'sağ': 'right' }[p.hizalama];
    const target = c.type === 'buton' ? inner : (c.type === 'fiyat' || c.type === 'odeme') ? inner.querySelector('.btn') : block;
    if (p.renk) { if (target !== block) { target.style.background = target.style.borderColor = COLORS[p.renk]; target.style.color = ['sarı', 'beyaz'].includes(p.renk) ? '#111' : '#fff'; if (p.renk === 'beyaz') target.style.border = '1px solid #111'; } else target.style.color = COLORS[p.renk]; }
    if (p.kose) { const box = ['buton', 'kart', 'gorsel', 'fiyat', 'odeme'].includes(c.type) ? inner : block; box.style.borderRadius = p.kose === 'yuvarlak' ? '18px' : '0'; }
    if (p.boyut && p.boyut !== 'orta') {
      if (c.type === 'buton') inner.classList.add(p.boyut === 'büyük' ? 'btn-lg' : 'btn-sm');
      else inner.style.fontSize = p.boyut === 'büyük' ? (c.type === 'baslik' ? '46px' : '22px') : (c.type === 'baslik' ? '20px' : '13px');
    }
    return block;
  }) : [el('p', { className: 'empty', textContent: 'Boş tuval. Aşağıya niyetini yaz ya da bir örneğe tıkla.' })]));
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
    el('p', { textContent: 'Uygulanacak değerler: ' + (Object.keys(values).length ? Object.entries(values).map(([k, v]) => `${PROPS[k] ?? 'Tanımsız özellik'} = ${Array.isArray(v) ? v.map((x) => [x].flat().join(' ')).join(', ') : v}`).join('; ') : 'yok') }));
}
const best = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
function pickTarget(type, intent) {
  const same = canvas.filter((c) => c.type === type), n = /ikinci/i.test(intent) ? 1 : /üçüncü/i.test(intent) ? 2 : /(^| )ilk/i.test(intent) ? 0 : null;
  return n !== null ? same[n] : same.find((c) => c.id === selected) ?? same.at(-1);
}
function apply(type, action, values) {
  if (type === 'buton' && values.zemin) { const { zemin, ...rest } = values; values = { ...rest, renk: zemin }; }
  if ((type === 'fiyat' || type === 'odeme') && values.metin && /fiyat[ıi]|tutar|ücret|\d\s*(tl|₺|lira)/i.test(lastIntent)) { const { metin, ...rest } = values; values = { ...rest, fiyat: metin }; }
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
  snap();
  if (action === 'ekle') {
    c = { id: crypto.randomUUID(), type, props: structuredClone(def.props) }; added = true;
    if (type === 'menu') canvas.unshift(c); else canvas.push(c);
  }
  wanted.forEach((k) => { c.props[k] = values[k]; });
  selected = c.id; save(); render();
  say(`${def.ad} ${added ? 'eklendi' : 'güncellendi'}.` + (refused.length ? ` “${refused.map((k) => k === 'yok' ? values.yok : PROPS[k]).join(', ')}” bu bileşende yok, uygulanmadı.` : ''));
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
  $('#q').value = ''; say('Karar veriliyor…'); lastIntent = intent;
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
$('#undo').onclick = () => { if (!history.length) return say('Geri alınacak bir şey yok.'); canvas = JSON.parse(history.pop()); save(); render(); say('Geri alındı.'); };
$('#clear').onclick = () => { if (!canvas.length) return; snap(); canvas = []; selected = null; save(); render(); say('Tuval temizlendi. Geri al ile dönebilirsin.'); };
$('#export').onclick = () => { const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ havuz: enabled, tuval: canvas }, null, 2)], { type: 'application/json' })), download: 'tuval.json' }); a.click(); };
render(); renderPool();
$('#chips').append(...['üst menü ekle', 'başlık ekle', 'başlığı Samsung yap', 'fiyat kartı ekle', 'ödeme formu ekle', 'buton ekle', 'pasta grafik ekle: kadın 12, erkek 8'].map((t) => el('button', { type: 'button', textContent: t, onclick: () => { $('#q').value = t; $('#f').requestSubmit(); } })));
for (const [id, on] of [['desk', false], ['mob', true]]) $('#' + id).onclick = () => { $('#frame').classList.toggle('mobile', on); $('#desk').ariaPressed = String(!on); $('#mob').ariaPressed = String(on); };
const DEMO = ['üst menü ekle', 'menüde Mavi Fincan yaz', 'başlık ekle', 'başlığı Günün en güzel molası yap', 'başlığı ortala', 'fiyat kartı ekle', 'fiyat kartında fiyatı 250 TL yap', 'fiyat kartında Kahve kulübü yaz', 'ödeme formu ekle', 'ödeme formunda tutarı 250 TL yap', 'ödeme formunu yeşil yap', 'alt bilgi ekle', 'alt bilgiyi Mavi Fincan 2026 yap', 'video ekle'];
$('#demo').onclick = async () => {
  if (canvas.length && !confirm('Demo boş tuvalden başlar. Tuval temizlensin mi? (Geri al ile dönebilirsin.)')) return;
  snap(); canvas = []; selected = null; save(); render(); $('#demo').disabled = true;
  for (const intent of DEMO) {
    for (let i = 1; i <= intent.length; i++) { $('#q').value = intent.slice(0, i); await new Promise((r) => setTimeout(r, 40)); }
    await $('#f').onsubmit(new Event('submit', { cancelable: true }));
    await new Promise((r) => setTimeout(r, 1400));
  }
  $('#demo').disabled = false;
};
