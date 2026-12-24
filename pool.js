// Onaylı bileşen havuzu: her bileşenin yalnızca burada tanımlı özellikleri vardır.
export const POOL = {
  menu:   { ad: 'Üst menü', k: ['menü', 'navbar', 'navigasyon', 'gezinme'], props: { metin: 'Site adı', maddeler: ['Ana sayfa', 'İletişim'], gruplama: 'kapalı', zemin: '', renk: '' } },
  baslik: { ad: 'Başlık', k: ['başlık', 'başlığ'], props: { metin: 'Başlık', renk: '', zemin: '', hizalama: 'sol', boyut: 'orta' } },
  metin:  { ad: 'Metin', k: ['metin', 'paragraf', 'açıklama'], props: { metin: 'Metin', renk: '', zemin: '', hizalama: 'sol', boyut: 'orta' } },
  buton:  { ad: 'Buton', k: ['buton', 'düğme'], props: { metin: 'Buton', renk: '', hizalama: 'sol', kose: 'yuvarlak', boyut: 'orta' } },
  gorsel: { ad: 'Görsel', k: ['görsel', 'resim', 'resm', 'fotoğraf', 'foto'], props: { metin: 'Görsel açıklaması', kose: 'kare' } },
  kart:   { ad: 'Kart', k: ['kart'], props: { metin: 'Kart başlığı', aciklama: 'Kart metni', zemin: '', renk: '', kose: 'yuvarlak' } },
  liste:  { ad: 'Liste', k: ['liste'], props: { maddeler: ['Madde 1', 'Madde 2'], gruplama: 'kapalı', renk: '' } },
  tablo:  { ad: 'Tablo', k: ['tablo', 'çizelge'], props: { veri: [], renk: '' } },
  pasta:  { ad: 'Pasta grafik', k: ['pasta', 'grafik', 'dağılım', 'yüzde pay', 'oran'], props: { metin: 'Dağılım', veri: [] } },
  alt:    { ad: 'Alt bilgi', k: ['alt bilgi', 'footer'], props: { metin: 'Alt bilgi', renk: '', zemin: '' } }
};
export const ACTIONS = {
  ekle: 'Tuvale yeni bir bileşen ekle', degistir: 'Tuvaldeki bir bileşenin özelliğini değiştir', sil: 'Bir bileşeni kaldır',
  yukari: 'Bir bileşeni yukarı taşı', asagi: 'Bir bileşeni aşağı taşı'
};
export const PROPS = { metin: 'Yazı', aciklama: 'Kart açıklaması', maddeler: 'Liste veya menü maddeleri', veri: 'Sayısal veri', renk: 'Yazı ya da buton rengi', zemin: 'Arka plan rengi', hizalama: 'Hizalama', kose: 'Köşe biçimi', boyut: 'Boyut', gruplama: 'Gruplama', tema: 'Sayfa teması' };
// Karar modelinin seçebileceği ayar değerleri (kapalı liste).
// Onaylı sayfa temaları.
export const TEMALAR = {
  sade:  { ad: 'Sade', k: ['sade', 'minimal', 'kurumsal'], bg: '#ffffff', fg: '#17212b', soft: '#f3f6f7', ac: '#1b4b5a', altBg: '#17212b', altFg: '#dfe6ea', font: '"Segoe UI", system-ui, sans-serif' },
  sicak: { ad: 'Sıcak', k: ['sıcak', 'samimi'], bg: '#fff8ee', fg: '#3a2417', soft: '#f6e6d0', ac: '#a4501e', altBg: '#3a2417', altFg: '#f6e6d0', font: 'Georgia, "Times New Roman", serif' },
  gece:  { ad: 'Gece', k: ['gece', 'koyu', 'karanlık'], bg: '#12181f', fg: '#eef2f5', soft: '#1f2a35', ac: '#8cc8ff', altBg: '#0b0f14', altFg: '#c9d4dc', font: '"Segoe UI", system-ui, sans-serif' },
  canli: { ad: 'Canlı', k: ['canlı', 'enerjik', 'eğlenceli'], bg: '#ffffff', fg: '#1f1a38', soft: '#fff0c2', ac: '#c62a61', altBg: '#1f1a38', altFg: '#fff0c2', font: '"Trebuchet MS", "Segoe UI", sans-serif' }
};
export const SETTINGS = {
  tema: { soru: 'Niyet bütün sayfanın temasını mı değiştiriyor? Hangi tema? Tek bir bileşenden söz ediyorsa YOK seç.', secenek: ['sade', 'sicak', 'gece', 'canli'] },
  renk: { soru: 'Niyet yazı ya da buton için hangi rengi istiyor?', secenek: ['kırmızı', 'mavi', 'lacivert', 'yeşil', 'sarı', 'turuncu', 'siyah', 'beyaz', 'gri', 'kahverengi', 'pembe'] },
  hizalama: { soru: 'Niyet hangi hizalamayı istiyor?', secenek: ['sol', 'orta', 'sağ'] },
  boyut: { soru: 'Niyet hangi boyutu istiyor?', secenek: ['küçük', 'orta', 'büyük'] },
  kose: { soru: 'Niyet hangi köşe biçimini istiyor?', secenek: ['yuvarlak', 'kare'] }
};
