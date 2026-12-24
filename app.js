import { POOL, PROPS, TEMALAR } from './pool.js';
import { parse, localDecide, COLORS } from './parse.js';
import { tart, puan, yeniIhlal, coz, oran, YASALAR, GRUP, ESIK, VARSAYILAN, HEDEF_PX } from './yasalar.js';
import { sira, ozet } from './deney.js';
const $ = (s) => document.querySelector(s);
const el = (tag, p = {}, ...kids) => { const e = Object.assign(document.createElement(tag), p); e.append(...kids); return e; };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
let canvas = load('terazi_tuval', []), enabled = load('terazi_havuz', Object.keys(POOL)).filter((id) => POOL[id]), selected = null, history = [], tema = load('terazi_tema', 'sade'), defter = load('terazi_defter', []), kayit = null;
if (!TEMALAR[tema]) tema = 'sade';
for (const [k, v] of Object.entries(load('terazi_esik', {}))) if (k in ESIK && v > 0) ESIK[k] = v;
const save = () => { try { localStorage.setItem('terazi_tuval', JSON.stringify(canvas)); localStorage.setItem('terazi_havuz', JSON.stringify(enabled)); localStorage.setItem('terazi_tema', JSON.stringify(tema)); localStorage.setItem('terazi_defter', JSON.stringify(defter.slice(0, 60))); } catch { say('Kayıt alanı dolu; Sayfayı indir ile sakla.'); } };
const snap = () => { history.push(JSON.stringify({ canvas, tema })); if (history.length > 30) history.shift(); };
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
  const issues = new Set(tart(canvas, tema).map((x) => x.id));
  $('#count').textContent = (canvas.length ? canvas.length + ' bileşen' : 'Boş sayfa') + ' · ' + TEMALAR[tema].ad + ' tema';
  giydir($('#canvas'), tema);
  $('#canvas').replaceChildren(...(canvas.length ? canvas.map((c, i) => {
    const block = blok(c, genislik(canvas, i));
    block.dataset.name = POOL[c.type].ad; block.classList.toggle('sel', c.id === selected); block.classList.toggle('warn', issues.has(c.id));
    block.onclick = () => { if (selected !== c.id) { selected = c.id; render(); say(POOL[c.type].ad + ' seçildi.'); } };
    return block;
  }) : [el('p', { className: 'empty', textContent: 'Boş tuval. Aşağıya niyetini yaz ya da bir örneğe tıkla.' })]));
  $('#log').replaceChildren(...defter.slice(0, 20).map((k) => el('li', { textContent: k.niyet }, el('small', { textContent: `${k.secim} · ${k.sonuc}` }))));
}
function giydir(node, t) { const T = TEMALAR[t]; for (const [k, v] of Object.entries({ bg: T.bg, fg: T.fg, soft: T.soft, pac: T.ac, pon: ustu(T.ac), 'alt-bg': T.altBg, 'alt-fg': T.altFg, pfont: T.font })) node.style.setProperty('--' + k, v); }
const ustu = (hex) => oran('#ffffff', hex) >= oran('#111111', hex) ? '#ffffff' : '#111111';
// Art arda gelen kartlar yan yana dizilir (en çok üç).
function genislik(list, i) {
  if (list[i].type !== 'kart') return 6;
  let a = i, b = i; while (list[a - 1]?.type === 'kart') a--; while (list[b + 1]?.type === 'kart') b++;
  const n = b - a + 1, satir = Math.floor((i - a) / 3), kalan = Math.min(3, n - satir * 3); return 6 / kalan;
}
function blok(c, span = 6) {
  const inner = content(c), p = c.props, block = el('div', { className: 'block' }, inner), kutu = ['buton', 'kart', 'gorsel'].includes(c.type) ? inner : block;
  block.dataset.type = c.type; block.style.setProperty('--span', span);
  if (p.zemin) kutu.style.background = COLORS[p.zemin];
  if (p.hizalama) block.style.textAlign = { sol: 'left', orta: 'center', 'sağ': 'right' }[p.hizalama];
  if (p.renk) { if (c.type === 'buton') { inner.style.background = COLORS[p.renk]; inner.style.color = ustu(COLORS[p.renk]); if (p.renk === 'beyaz') inner.style.border = '1px solid #111'; } else kutu.style.color = COLORS[p.renk]; }
  if (p.kose) kutu.style.borderRadius = p.kose === 'yuvarlak' ? '14px' : '0';
  if (p.boyut && p.boyut !== 'orta') {
    if (c.type === 'buton') inner.classList.add(p.boyut === 'büyük' ? 'btn-lg' : 'btn-sm');
    else inner.style.fontSize = p.boyut === 'büyük' ? (c.type === 'baslik' ? '60px' : '21px') : (c.type === 'baslik' ? '26px' : '13px');
  }
  return block;
}
function renderScale() {
  const list = tart(canvas, tema), score = puan(list);
  $('#score').textContent = canvas.length ? score : '–';
  $('#beam').style.transform = `rotate(${Math.min(list.length * 5, 18)}deg)`;
  $('#laws').replaceChildren(...Object.entries(YASALAR).map(([id, y]) => {
    const mine = list.filter((x) => x.yasa === id);
    return el('li', { className: mine.length ? 'bad' : 'ok' }, el('b', { textContent: y.ad }), el('span', { textContent: y.konu }), el('em', { textContent: !canvas.length ? '–' : mine.length ? mine.length + ' uyarı' : 'Dengede' }),
      ...mine.map((x) => el('p', { textContent: x.mesaj }, )), ...mine.filter((x) => x.cozum).map((x) => el('button', { type: 'button', textContent: x.cozum.ad, onclick: () => fix(x) })));
  }));
}
function fix(x) { snap(); canvas = coz(canvas, [x]); save(); render(); say('Düzeltildi: ' + x.cozum.ad + '.'); }
function sonuc(t) { if (kayit) { kayit.sonuc = t; save(); } }
// İki hâli gerçek bileşenlerle yan yana gösterir.
function onizle(list, t, news) {
  if (news.some((n) => n.cozum?.sira)) return el('ol', { className: 'order' }, ...list.map((c) => el('li', { className: news.some((n) => n.id === c.id) ? 'hit' : '', textContent: POOL[c.type].ad })));
  const ids = new Set(news.map((n) => n.id)), show = list.filter((c) => ids.has(c.id) || (ids.has(null) && c.type === 'buton')).slice(0, 3);
  const page = el('div', { className: 'page mini', inert: true }, ...show.map((c) => blok(c))); giydir(page, t); return page;
}
// Niyet önce kopya üzerinde denenir; yeni bir ihlal doğuruyorsa kullanıcıya sorulur.
function propose(next, focus, message, yeniTema = tema) {
  const news = yeniIhlal(canvas, next, tema, yeniTema), before = puan(tart(canvas, tema)), after = puan(tart(next, yeniTema));
  const kapat = () => { $('#objection').hidden = true; };
  const commit = (list, msg, s) => { snap(); canvas = list; tema = yeniTema; selected = focus; kapat(); sonuc(s); save(); render(); say(msg); };
  if (!news.length) return commit(next, message, 'uygulandı');
  const cozumlu = news.filter((n) => n.cozum), repaired = coz(next, news), ad = [...new Set(cozumlu.map((n) => n.cozum.ad))].join(' + ');
  const taraf = (baslik, onz, p, dugme) => el('div', { className: 'side' }, el('div', { className: 'pct' }, el('b', { textContent: baslik }), el('span', { textContent: 'UX puanı ' + p })), onz, dugme);
  const isle = (pick, text, main, onclick) => { const b = el('button', { type: 'button', className: main ? 'main' : '', textContent: text, onclick }); b.dataset.pick = pick; return b; };
  const vazgec = () => { kapat(); sonuc('vazgeçildi'); render(); say('Vazgeçildi, tuval değişmedi.'); };
  const dene = news.find((n) => ['fitts', 'kontrast'].includes(n.yasa) && n.cozum), kanit = el('p', { className: 'effect' });
  $('#objection').replaceChildren(el('div', { className: 'who', textContent: 'Terazi itiraz ediyor · ' + [...new Set(news.map((n) => YASALAR[n.yasa].ad))].join(', ') }), ...news.slice(0, 2).map((n) => el('p', { textContent: n.mesaj })), ...(news.length > 2 ? [el('p', { textContent: `Aynı niyet ${news.length - 2} uyarı daha doğuruyor.` })] : []),
    el('div', { className: 'sides' }, taraf('Senin isteğin', onizle(next, yeniTema, news), after, isle('yine', 'Yine de uygula', false, () => commit(next, message + ' İtiraza rağmen uygulandı.', 'itiraza rağmen uygulandı'))),
      cozumlu.length ? taraf('Terazinin önerisi', onizle(repaired, yeniTema, news), puan(tart(repaired, yeniTema)), isle('oneri', ad, true, () => commit(repaired, message + ' Terazinin önerisi uygulandı.', 'öneri kabul edildi')))
        : taraf('Şimdiki hâli', onizle(canvas, tema, news), before, isle('oneri', 'Böyle kalsın', true, vazgec))),
    kanit, el('div', { className: 'acts' }, ...(dene ? [isle('dene', 'İkisini kendin dene', false, () => deney(dene, next, repaired, yeniTema, (o) => { kanit.textContent = `Senin ölçümün: isteğin ${o.a.ms} ms, öneri ${o.b.ms} ms. ${o.yorum}`; if (kayit) { kayit.olcum = o; save(); } }))] : []), ...(cozumlu.length ? [isle('vaz', 'Vazgeç', false, vazgec)] : [])));
  $('#objection').hidden = false; say('Karar senin.');
}
// Fitts: beliren düğmeye bas. Kontrast: istenen sözcüğü bul. İki hâl de gerçek ölçü ve renklerle gösterilir.
const SOZ = ['masa', 'kalem', 'deniz', 'kitap', 'orman', 'cadde', 'bulut', 'köprü'];
function deney(n, next, repaired, t, bitti) {
  const d = $('#lab'), alan = $('#field'), plan = sira(), olcum = []; let i = 0, hata = 0, bas = 0;
  const hal = { a: next.find((c) => c.id === n.id), b: repaired.find((c) => c.id === n.id) }, fitts = n.yasa === 'fitts';
  giydir(alan, t); alan.style.background = 'var(--bg)';
  $('#labtext').textContent = fitts ? 'Düğme belirince olabildiğince hızlı bas. 14 kısa tur.' : 'Üstte yazan sözcüğü bulup ona bas. 14 kısa tur.';
  const ciz = (k) => {
    const c = hal[k]; let hedef;
    if (fitts) {
      const b = blok({ ...c, props: { ...c.props, hizalama: 'sol' } }).firstChild; b.classList.add('target'); alan.append(b);
      b.style.left = Math.random() * Math.max(0, alan.clientWidth - b.offsetWidth) + 'px'; b.style.top = Math.random() * Math.max(0, alan.clientHeight - b.offsetHeight) + 'px'; hedef = b;
    } else {
      const soz = [...SOZ].sort(() => Math.random() - 0.5).slice(0, 6), ara = soz[Math.floor(Math.random() * 6)], T = TEMALAR[t], alt = c.type === 'alt';
      $('#labtext').textContent = 'Bul ve bas: ' + ara;
      const g = el('div', { className: 'words' }, ...soz.map((w) => el('button', { type: 'button', textContent: w }))); g.style.color = COLORS[c.props.renk] ?? (alt ? T.altFg : T.fg); g.style.background = COLORS[c.props.zemin] ?? (alt ? T.altBg : c.type === 'kart' ? T.soft : T.bg);
      alan.append(g); hedef = [...g.children].find((x) => x.textContent === ara);
    }
    hata = 0; bas = performance.now();
    alan.onpointerdown = (e) => { if (hedef.contains(e.target)) { olcum.push({ kosul: k, ms: performance.now() - bas, hata }); alan.onpointerdown = null; i++; adim(); } else hata++; };
  };
  const adim = () => {
    alan.replaceChildren(); $('#labn').textContent = `${Math.min(i, plan.length)} / ${plan.length}`;
    if (i < plan.length) return setTimeout(() => d.open && ciz(plan[i]), 450 + Math.random() * 350);
    const o = ozet(olcum), en = Math.max(o.a.ms, o.b.ms), satir = (ad, x) => { const f = el('i'); f.style.width = x.ms / en * 100 + '%'; return el('div', {}, el('div', { className: 'pct' }, el('span', { textContent: ad }), el('b', { textContent: `${x.ms} ms` + (x.hata ? ` · ${x.hata} ıskalama` : '') })), el('div', { className: 'bar' }, f)); };
    alan.append(el('div', { className: 'result' }, satir('Senin isteğin', o.a), satir('Terazinin önerisi', o.b), el('p', { textContent: o.yorum }), el('small', { textContent: 'Her hâl için 6 turun ortancası. Tek kişilik küçük bir deneme, genel kanıt değildir.' })));
    $('#labtext').textContent = 'Senin sonucun'; bitti(o);
  };
  d.showModal(); adim();
}
$('#labclose').onclick = () => { $('#field').onpointerdown = null; $('#lab').close(); };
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
  if (type === 'kart' && values.maddeler?.length === 2) { const { maddeler, ...rest } = values; values = { ...rest, metin: maddeler[0], aciklama: maddeler[1] }; }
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
    const next = structuredClone(canvas); if (action === 'sil') next.splice(i, 1); else [next[i], next[j]] = [next[j], next[i]];
    return propose(next, action === 'sil' ? null : c.id, def.ad + (action === 'sil' ? ' silindi.' : ' taşındı.'));
  }
  if (action === 'degistir' && !wanted.length) return say(refused.length ? `${def.ad} bileşeninde “${refused.map((k) => k === 'yok' ? values.yok : PROPS[k]).join(', ')}” özelliği yok. İzinli: ${Object.keys(def.props).map((k) => PROPS[k]).join(', ')}.` : `${def.ad} için neyi değiştireceğimi anlayamadım. İzinli: ${Object.keys(def.props).map((k) => PROPS[k]).join(', ')}.`);
  if (action === 'degistir' && !c) {
    return say(`Tuvalde ${def.ad} yok. Ekleyeyim mi?`, el('button', { type: 'button', textContent: 'Evet, ekle', onclick: () => apply(type, 'ekle', values) }), el('button', { type: 'button', textContent: 'Hayır', onclick: () => say('Tamam, eklemedim.') }));
  }
  const next = structuredClone(canvas);
  if (action === 'ekle') {
    c = { id: crypto.randomUUID(), type, props: structuredClone(def.props) }; added = true;
    const son = next.at(-1)?.type === 'alt' && type !== 'alt'; if (type === 'menu') next.unshift(c); else if (son) next.splice(-1, 0, c); else next.push(c);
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
  for (const [k, o] of Object.entries(d.settings ?? {})) { const [v, q] = best(o); if (k === 'tema' && best(d.component)[0] !== 'YOK') continue; if (v !== 'YOK' && q >= 0.6 && !(k in values) && !(k === 'renk' && 'zemin' in values)) values[k] = v; }
  let [type, p] = best(d.component); const [action] = best(d.action);
  showDecision(d, values);
  kayit = { niyet: intent, secim: values.tema ? 'Tema' : `${POOL[type]?.ad ?? 'Listede yok'} %${Math.round(p * 100)}`, sonuc: 'uygulanmadı', motor: d.engine }; defter.unshift(kayit); save(); render();
  if (values.tema) return propose(structuredClone(canvas), selected, `${TEMALAR[values.tema].ad} tema uygulandı.`, values.tema);
  // "onu yeşil yap": bileşen adı yoksa seçili olanı kullan
  const sel = canvas.find((c) => c.id === selected);
  if (type === 'YOK' && sel && action !== 'ekle' && /(^| )(onu|bunu|rengini|zeminini|yazısını)/i.test(intent)) { type = sel.type; p = 1; }
  if (type === 'YOK' || !enabled.includes(type) || p < 0.6) {
    return say('Emin değilim ya da onaylı listede yok. Tahmin etmiyorum, sen seç:', ...enabled.map((id) => el('button', { type: 'button', textContent: POOL[id].ad, onclick: () => apply(id, action, values) })));
  }
  apply(type, action, values);
};
$('#undo').onclick = () => { if (!history.length) return say('Geri alınacak bir şey yok.'); $('#objection').hidden = true; ({ canvas, tema } = JSON.parse(history.pop())); save(); render(); say('Geri alındı.'); };
$('#clear').onclick = () => { if (!canvas.length) return; snap(); canvas = []; selected = null; save(); render(); say('Tuval temizlendi. Geri al ile dönebilirsin.'); };
const indir = (ad, metin, tur) => el('a', { href: URL.createObjectURL(new Blob([metin], { type: tur })), download: ad }).click();
$('#report').onclick = () => { const l = tart(canvas, tema); indir('karar-raporu.json', JSON.stringify({ puan: puan(l), uyarilar: l.map(({ yasa, mesaj }) => ({ yasa, mesaj })), kurallar: ESIK, tema, kararlar: defter, tuval: canvas }, null, 2), 'application/json'); };
$('#export').onclick = () => {
  if (!canvas.length) return say('Önce tuvale bir bileşen ekle.');
  const page = $('#canvas').cloneNode(true); page.removeAttribute('id'); page.className = 'page'; page.querySelectorAll('.block').forEach((b) => { b.className = 'block'; b.removeAttribute('data-name'); });
  const ad = canvas.find((c) => c.type === 'menu')?.props.metin ?? canvas.find((c) => c.type === 'baslik')?.props.metin ?? 'Sayfam';
  indir('sayfam.html', '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + el('title', { textContent: ad }).outerHTML + '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3/dist/css/bootstrap.min.css"><style>body{margin:0;background:' + TEMALAR[tema].bg + '}' + $('#pagecss').textContent + '</style></head><body>' + page.outerHTML + '</body></html>', 'text/html'); say('sayfam.html indirildi.');
};
// Yönetici: yasa eşikleri
const KURAL = { secenek: 'Hick: menüde en çok seçenek', buton: 'Hick: sayfada en çok buton', liste: 'Miller: tek blokta en çok madde', hedef: 'Fitts: en az buton yüksekliği (px)' };
function renderRules() { $('#rules').replaceChildren(...Object.entries(KURAL).map(([k, ad]) => el('label', {}, ad, el('input', { type: 'number', min: 1, max: 99, value: ESIK[k], onchange: (e) => { const v = Math.round(+e.target.value); if (v > 0 && v < 100) ESIK[k] = v; e.target.value = ESIK[k]; try { localStorage.setItem('terazi_esik', JSON.stringify(ESIK)); } catch { /* kayıt kapalı */ } render(); } })))); }
$('#rulereset').onclick = () => { Object.assign(ESIK, VARSAYILAN); try { localStorage.removeItem('terazi_esik'); } catch { /* kayıt kapalı */ } renderRules(); render(); };
renderRules();
render(); renderPool();
$('#chips').append(...['üst menü ekle: Ana sayfa, Program, Ekip, Galeri, Blog, İletişim', 'menüye Mağaza ekle', 'başlık ekle', 'başlığı sarı yap', 'buton ekle', 'butonu küçük yap', 'temayı gece yap'].map((t) => el('button', { type: 'button', textContent: t, onclick: () => { $('#q').value = t; $('#f').requestSubmit(); } })));
for (const [id, on] of [['desk', false], ['mob', true]]) $('#' + id).onclick = () => { $('#frame').classList.toggle('mobile', on); $('#desk').ariaPressed = String(!on); $('#mob').ariaPressed = String(on); };
// 'oneri' / 'yine' : itiraz gelirse demoda basılacak düğme
const DEMO = [['üst menü ekle: Ana sayfa, Program, Ekip, Galeri, Blog, İletişim'], ['menüde Kampüs Şenliği yaz'], ['menüye Mağaza ekle', 'oneri'], ['başlık ekle'], ['başlığı Üç gün, tek kampüs yap'], ['başlığı sarı yap', 'oneri'], ['buton ekle'], ['butonda Bilet al yazsın'], ['butonu küçük yap', 'oneri'], ['kart ekle: Konserler, Her akşam ana sahnede'], ['kart ekle: Atölyeler, Gündüz bahçede'], ['kart ekle: Yemek, Kulüplerin stantlarında'], ['alt bilgi ekle: Kampüs Şenliği 2026'], ['temayı gece yap', 'oneri'], ['menüyü aşağı taşı', 'yine'], ['menüyü yukarı taşı'], ['başlığı italik yap'], ['video ekle']];
$('#demo').onclick = async () => {
  if (canvas.length && !confirm('Demo boş tuvalden başlar. Tuval temizlensin mi? (Geri al ile dönebilirsin.)')) return;
  snap(); canvas = []; tema = 'sade'; selected = null; save(); render(); $('#demo').disabled = true;
  for (const [intent, answer] of DEMO) {
    for (let i = 1; i <= intent.length; i++) { $('#q').value = intent.slice(0, i); await new Promise((r) => setTimeout(r, 40)); }
    await $('#f').onsubmit(new Event('submit', { cancelable: true }));
    await new Promise((r) => setTimeout(r, answer ? 3200 : 1300));
    if (answer && !$('#objection').hidden) { $('#objection').querySelector(`[data-pick=${answer}]`).click(); await new Promise((r) => setTimeout(r, 1600)); }
  }
  $('#demo').disabled = false;
};
