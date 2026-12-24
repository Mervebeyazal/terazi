// "Kendin dene": aynı işi iki hâlde yaptırır ve süreyi ölçer. Sonuç ne çıkarsa o yazılır.
export const TUR = 6;
const orta = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
// İlk iki tur alıştırmadır ve sayılmaz; sıra ABBA düzeninde döner ki yorulma tek tarafa yazılmasın.
export const sira = (n = TUR) => ['a', 'b', ...Array.from({ length: n * 2 }, (_, i) => 'abba'[i % 4])];
export function ozet(olcum) {
  const say = olcum.slice(2), f = (k) => { const x = say.filter((o) => o.kosul === k); return { ms: Math.round(orta(x.map((o) => o.ms))), hata: x.reduce((s, o) => s + o.hata, 0) }; };
  const a = f('a'), b = f('b'), fark = Math.round((a.ms - b.ms) / a.ms * 100);
  return { a, b, fark, yorum: fark >= 5 ? `Önerilen hâlde %${fark} daha hızlıydın.` : fark <= -5 ? `Bu kez kendi isteğin %${-fark} daha hızlı çıktı. Öneriyi kabul etmek zorunda değilsin.` : 'Belirgin bir fark çıkmadı. Karar senin.' };
}
