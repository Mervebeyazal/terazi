// UX yasaları katmanı: tuvali ölçer, ihlali söyler, onaylı bir ayarla düzeltme önerir.
// Her şey deterministiktir. Eşikler bu projenin tasarım kararıdır, yasaların kendisi değildir.
import { POOL, TEMALAR } from './pool.js';
import { COLORS } from './parse.js';
export const VARSAYILAN = { secenek: 6, liste: 7, buton: 2, hedef: 44 };
export const ESIK = { ...VARSAYILAN }; // yönetici panelinden değişebilir
export const YASALAR = {
  hick: { ad: 'Hick', konu: 'Seçenek sayısı' },
  fitts: { ad: 'Fitts', konu: 'Hedef boyutu' },
  miller: { ad: 'Miller', konu: 'Gruplama' },
  jakob: { ad: 'Jakob', konu: 'Alışılmış yer' },
  kontrast: { ad: 'Kontrast', konu: 'Okunabilirlik (WCAG)' }
};
export const HEDEF_PX = { 'küçük': 31, orta: 48, 'büyük': 56 }; // styles: index.html .btn yükseklikleri
export const bit = (n) => Math.log2(n + 1); // Hick-Hyman: eşit olasılıklı n seçenek
export const GRUP = 5; // gruplanmış menüde açıkta kalan madde

const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const oran = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const tr = (n, d = 1) => n.toFixed(d).replace('.', ',');

export function tart(canvas, tema = 'sade') {
  const T = TEMALAR[tema];
  const out = [], add = (yasa, c, kod, mesaj, cozum) => out.push({ yasa, id: c?.id ?? null, kod: `${kod}:${c?.id ?? ''}`, mesaj, cozum });
  for (const c of canvas) {
    const p = c.props, ad = POOL[c.type].ad;
    if (c.type === 'menu' && p.maddeler.length > ESIK.secenek && p.gruplama !== 'açık')
      add('hick', c, 'menu', `Menüde ${p.maddeler.length} seçenek var. Karar yükü ${tr(bit(p.maddeler.length))} bit; gruplarsan ilk bakışta ${GRUP + 1} seçenek ve ${tr(bit(GRUP + 1))} bit kalır.`, { ad: 'Fazlasını “Diğer” altında grupla', props: { gruplama: 'açık' } });
    if (c.type === 'liste' && p.maddeler.length > ESIK.liste && p.gruplama !== 'açık')
      add('miller', c, 'liste', `Liste ${p.maddeler.length} maddelik tek blok. Gruplara bölünen bilgi daha kolay taranır ve hatırlanır.`, { ad: 'Dörderli gruplara böl', props: { gruplama: 'açık' } });
    if (c.type === 'buton' && HEDEF_PX[p.boyut] < ESIK.hedef)
      add('fitts', c, 'hedef', `Buton yüksekliği ${HEDEF_PX[p.boyut]} px olur; önerilen en az ${ESIK.hedef} px. Hedef küçüldükçe ona ulaşmak zorlaşır.`, { ad: 'Orta boy yap', props: { boyut: 'orta' } });
    if (c.type === 'menu' && canvas.indexOf(c) > 0 && canvas.slice(0, canvas.indexOf(c)).some((x) => x.type !== 'menu'))
      add('jakob', c, 'menusira', 'Menü sayfanın başında değil. İnsanlar onu başka sitelerde alıştıkları yerde, en üstte arar.', { ad: 'Menüyü en üste al', sira: 'bas' });
    if (c.type === 'alt' && canvas.slice(canvas.indexOf(c) + 1).some((x) => x.type !== 'alt'))
      add('jakob', c, 'altsira', 'Alt bilgi sayfanın sonunda değil. İnsanlar onu en altta bekler, altındakileri gözden kaçırabilir.', { ad: 'Alt bilgiyi sona al', sira: 'son' });
    if (!['buton', 'gorsel', 'pasta'].includes(c.type)) {
      const alt = c.type === 'alt', fg = COLORS[p.renk] ?? (alt ? T.altFg : T.fg), bg = COLORS[p.zemin] ?? (alt ? T.altBg : c.type === 'kart' ? T.soft : T.bg);
      const o = oran(fg, bg), gerek = c.type === 'baslik' && p.boyut !== 'küçük' ? 3 : 4.5;
      if (o < gerek) add('kontrast', c, 'kontrast', `${ad} yazısının kontrastı ${tr(o)}:1; en az ${tr(gerek)}:1 gerekir.`, onar(p, bg, gerek));
    }
  }
  const b = canvas.filter((c) => c.type === 'buton');
  if (b.length > ESIK.buton) add('hick', null, `buton${b.length}`, `Sayfada ${b.length} buton yarışıyor. Hangisinin asıl eylem olduğu belirsizleşir.`, null);
  return out;
}
function onar(p, bg, gerek) { // onaylı renklerden okunaklı olanı seçer
  if (!('renk' in p)) return null;
  const renk = ['siyah', 'beyaz'].find((r) => oran(COLORS[r], bg) >= gerek);
  return renk ? { ad: `Yazıyı ${renk} yap`, props: { renk } } : null;
}
// Çözümü kopyaya uygular; yalnızca tanımlı özellik ve sıra değişir.
export function coz(canvas, ihlaller) {
  let next = structuredClone(canvas);
  for (const { id, cozum } of ihlaller) {
    if (!cozum) continue;
    const c = next.find((x) => x.id === id);
    if (cozum.props) Object.assign(c.props, cozum.props);
    if (cozum.sira) { next = next.filter((x) => x !== c); if (cozum.sira === 'bas') next.unshift(c); else next.push(c); }
  }
  return next;
}
export const puan = (ihlaller) => Math.max(0, 100 - 20 * ihlaller.length);
// Yeni niyetin doğurduğu ihlaller: önceden var olanlar yeniden sorulmaz.
export function yeniIhlal(once, sonra, t1 = 'sade', t2 = t1) { const eski = new Set(tart(once, t1).map((x) => x.kod)); return tart(sonra, t2).filter((x) => !eski.has(x.kod)); }
