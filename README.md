# Niyet Tuvali — Niyetle Bileşen Seçen MVP

MYAZ381 Deneyim Mühendisliği · Ödev 8 · Merve Zeynep Beyazal (251478115)

Boş tuvalde her niyet, onaylı havuzdan tek bir bileşeni ekler ya da tek bir bileşeni değiştirir. Bileşen, metin veya kod üretilmez.

## Nasıl çalışır
1. **Karar:** `api/decide.js`, niyeti TypeSafe Jev (System One) karar modeline sorar: hangi bileşen, hangi işlem. Yanıt yalnızca tanımlı seçeneklerden ve olasılıklardan oluşur.
2. **Yedek:** Anahtar yoksa ya da servis yanıt vermezse yerel kural motoru çalışır. Ekranda hangi motorun karar verdiği yazar.
3. **Değerler:** Yazı, renk ve veri kullanıcının cümlesinden kurallarla alınır (`parse.js`).
4. **Ayar:** Renk, hizalama ve köşe biçimi de karar modeline kapalı liste olarak sorulur.
5. **Havuz:** Bootstrap 5 (MIT) tabanlı 12 bileşen (pasta grafik CSS ile eklenmiştir), her birinde yalnızca tanımlı özellikler (`pool.js`). Panelden bileşen açılıp kapatılabilir.
6. **Belirsizlik:** Emin değilse tahmin etmez, kullanıcıya sorar. Olmayan özelliği uygulamaz. Tuvalde olmayan bir bileşen değiştirilmek istenirse "Ekleyeyim mi?" diye sorar.

## Örnek akış
`başlık ekle` → `başlığı Samsung yap` → `buton ekle` → `butonda Menüyü incele yazsın` → `butonu yeşil yap` → `pasta grafik ekle: kadın 12, erkek 8` → `video ekle` (listede yok)

## Çalıştırma
- Test: `npm test`
- Yayın: depoyu Vercel'e aktar, ortam değişkenine `TYPESAFE_API_KEY` ekle. Anahtarı depoya koyma.
- Yerelde: `vercel dev` ya da herhangi bir statik sunucu (statik sunucuda yerel motor çalışır).

## Ödeme formu
Yalnızca görsel bir demodur: alanlar kapalıdır, kart bilgisi alınmaz, ödeme yapılmaz.

## Sınırlar
Jev çağrısı bu projede yalnızca sahte yanıtla test edildi. Değer ayrıştırma belirli cümle kalıplarını anlar. Kullanıcı testi yapılmadı.

## Yapay zekâ beyanı
Tasarım, kod, testler ve bu README Claude (Anthropic) tarafından hazırlandı.
