// Değerler yalnızca kullanıcının cümlesinden alınır; hiçbir metin üretilmez.
import { POOL, TEMALAR } from './pool.js';
export const COLORS = { 'kırmızı': '#b3261e', 'mavi': '#1d5fbf', 'lacivert': '#14315c', 'yeşil': '#1e6b3a', 'sarı': '#f2c230', 'turuncu': '#c8611a', 'siyah': '#111111', 'beyaz': '#ffffff', 'gri': '#6b6f76', 'kahverengi': '#6b4226', 'pembe': '#c2457a' };
export const low = (s) => s.toLocaleLowerCase('tr');
const has = (t, k) => (' ' + t.replace(/[^a-z0-9çğıöşü]+/g, ' ') + ' ').includes(' ' + k);
const SKIP = /^(bir|tane|adet|ilk|ikinci|üçüncü|son|bu|şu|o|metni(ni)?|yazı(sı)?(nı)?|adı(nı)?|ismi(ni)?|isim|olarak|diye|ekle|ekleyelim|koy|sil|kaldır|yap|yaz|yazsın|olsun|değiştir|rengi(ni)?|renk|lütfen)$/;

export function parse(intent) {
  const t = low(intent), head = t.split(':')[0], out = {};
  const color = Object.keys(COLORS).find((c) => has(head, c));
  if (color) { out[/zemin|arka ?plan/.test(head) ? 'zemin' : 'renk'] = color; }
  if (/ortala|ortaya|ortada/.test(head)) out.hizalama = 'orta';
  else if (/sağa|sağda/.test(head)) out.hizalama = 'sağ';
  else if (/sola|solda/.test(head)) out.hizalama = 'sol';
  if (has(head, 'yuvarlak')) out.kose = 'yuvarlak'; else if (has(head, 'kare') || has(head, 'keskin')) out.kose = 'kare';

  if (/büyüt|daha büyük|(^| )büyük|kocaman/.test(head)) out.boyut = 'büyük';
  else if (/küçült|(^| )küçük|ufak/.test(head)) out.boyut = 'küçük';
  else if (/orta boy/.test(head)) out.boyut = 'orta';
  if (out.boyut === 'orta') delete out.hizalama;

  const colon = intent.indexOf(':'), tail = colon > -1 ? intent.slice(colon + 1).trim() : '';
  if (tail) {
    const pairs = [...tail.matchAll(/([^\d,;]+?)\s*(\d+(?:[.,]\d+)?)\s*(?:[,;]|ve |$)/g)].map((m) => [m[1].trim(), +m[2].replace(',', '.')]).filter((p) => p[0]);
    if (pairs.length > 1) out.veri = pairs;
    const items = tail.split(/[,;]/).map((x) => x.trim()).filter(Boolean);
    if (items.length > 1) out.maddeler = items; else out.metin = tail;
  }
  const quoted = intent.match(/["“'‘]([^"”'’]{1,200})["”'’]/);
  if (quoted) out.metin = quoted[1];
  else if (!tail) {
    const m = intent.trim().replace(/[.!]+$/, '').match(/^(.*?)\s+(?:yap|yaz|yazsın|olsun|değiştir|güncelle)$/i);
    if (m) {
      const words = m[1].split(/\s+/);
      let named = false; // bileşen adı yalnızca bir kez atılır; sonrası yazılacak metindir
      const isTarget = (w) => {
        const x = low(w).replace(/[^a-zçğıöşü]/g, '');
        if (SKIP.test(x) || /^(açıklama|zemin|arka|plan|köşe|fiyat[ıi]|tutar|ücret[i])/.test(x)) return true;
        if (/^(üst|alt)$/.test(x) || /^bilgi(yi|de|ye|si|sini)$/.test(x)) return true;
        if (named || !Object.values(POOL).some((p) => p.k.some((k) => x.startsWith(k)))) return false;
        named = true; return true;
      };
      while (words.length && isTarget(words[0])) words.shift();
      while (words.length && /^(yazısı|olarak|diye)$/i.test(words.at(-1))) words.pop();
      const v = words.join(' '), lv = low(v);
      if (/^(italik|eğik|kalın|bold|altı çizili|gölgeli|saydam|şeffaf|animasyonlu)$/.test(lv)) out.yok = lv; // havuzda tanımlı olmayan özellik
      else if (v && !COLORS[lv] && !/^(daha )?(büyük|küçük|ufak|kocaman|orta boy)$/.test(lv) && !/^(yuvarlak|yuvarlak köşeli|kare|keskin|ortaya|sağa|sola|ortala)$/.test(lv)) out.metin = v;
    }
  }
  const ek = intent.match(/(?:menüye|listeye)\s+(.+?)\s+ekle(?:yelim)?$/i) ?? intent.match(/(?:menüye|listeye)\s+(?:madde\s+)?ekle\s*:\s*(.+)$/i);
  if (ek) { out.maddeEkle = ek[1].split(',').map((x) => x.trim()).filter(Boolean); delete out.metin; delete out.maddeler; delete out.veri; }
  if (/grupla/.test(head)) out.gruplama = /kaldır|kapat|çöz/.test(head) ? 'kapalı' : 'açık';
  if (/(^| )(tema|sayfa)/.test(head)) {
    const tema = Object.keys(TEMALAR).find((id) => TEMALAR[id].k.some((k) => has(head, k)));
    if (tema) return { tema };
  }
  if (out.metin && /açıklama/.test(head) && /kart/.test(head)) { out.aciklama = out.metin; delete out.metin; }
  return out;
}

// Anahtar yoksa çalışan yerel karar: yüzdeler eşleşen sözcük puanıdır.
export function localDecide(intent, canvas, enabled) {
  const v = parse(intent);
  let t = low(intent).split(':')[0].replace(/["“'‘][^"”'’]*["”'’]/g, ' ');
  if (v.maddeEkle) t = t.replace(low(v.maddeEkle.join(', ')), ' ');
  if (v.metin) t = t.replace(low(v.metin), ' '); // yazılacak metin bileşen adı sayılmaz
  const scores = {};
  for (const id of enabled) scores[id] = POOL[id].k.reduce((s, k) => s + (has(t, k) ? k.length : 0), 0);
  if (scores.metin && Object.entries(scores).some(([id, s]) => id !== 'metin' && s)) scores.metin = 0; // "kartın metni" -> kart
  if (scores.liste && scores.pasta) scores.liste = 0;
  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  const component = total ? Object.fromEntries(Object.entries(scores).map(([k, s]) => [k, s / total])) : { YOK: 1 };
  let action = 'degistir';
  if (/(^| )(ekle|koy|ekleyelim)/.test(t)) action = 'ekle';
  else if (/(^| )(sil|kaldır|çıkar)/.test(t) && !v.gruplama) action = 'sil';
  else if (/yukarı|üste taşı|başa al/.test(t)) action = 'yukari';
  else if (/aşağı|alta taşı|sona al/.test(t)) action = 'asagi';
  else if (/göster/.test(t) || (!canvas.length && total && !/(^| )(yap|yaz|yazsın|olsun|değiştir|güncelle)/.test(t))) action = 'ekle';
  const settings = Object.fromEntries(['tema', 'renk', 'hizalama', 'boyut', 'kose'].filter((k) => v[k]).map((k) => [k, { [v[k]]: 1 }]));
  return { component, action: { [action]: 1 }, settings, engine: 'yerel kural motoru' };
}
