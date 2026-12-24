# Terazi — Niyetini tartan sayfa kurucu

MYAZ381 Deneyim Mühendisliği · Ödev 8 · Merve Zeynep Beyazal (251478115)

Boş tuvalde her niyet, onaylı havuzdan tek bir bileşen ekler ya da tek bir bileşeni değiştirir. Terazi'nin farkı: niyeti uygulamadan önce UX yasalarıyla tartar. Sayfa zarar görecekse itiraz eder, onaylı bir ayarla çözüm önerir ve kararı kullanıcıya bırakır.

**Niyet → karar → tartma → aksiyon.** Bileşen, metin veya kod üretilmez.

## Yasalar (`yasalar.js`)
| Yasa | Ne ölçülür | İtiraz | Öneri |
|---|---|---|---|
| Hick | Menüdeki seçenek ve sayfadaki buton sayısı | 6'dan çok menü maddesi, 2'den çok buton | Fazlasını "Diğer" altında grupla |
| Fitts | Butonun yüksekliği | 44 px'in altı | Orta boy yap |
| Miller | Tek blok hâlindeki liste | 7'den çok madde | Dörderli gruplara böl |
| Jakob | Menünün ve alt bilginin yeri | Menü başta, alt bilgi sonda değilse | Alışılmış yerine taşı |
| Kontrast | Yazı ve zemin kontrastı (WCAG) | Metinde 4,5:1, büyük başlıkta 3:1 altı | Okunaklı onaylı renk |

Karar yükü, eşit olasılıklı seçenekler varsayımıyla log2(n+1) olarak gösterilir. Hick ve Miller eşikleri bu projenin tasarım kararıdır; "7±2" menüler için bir üst sınır değildir. UX puanı da projeye özeldir: 100 eksi uyarı başına 20.

Eşikler ekrandaki "Yasa ayarları" bölümünden değiştirilebilir.

## Söylemekle kalmaz, yaşatır
- **Yan yana:** İtirazda "Senin isteğin" ve "Terazinin önerisi" gerçek bileşenlerle, UX puanlarıyla birlikte gösterilir.
- **Kendin dene:** Fitts ve Kontrast itirazlarında kullanıcı iki hâli de dener. İlk iki tur alıştırmadır, sonra her hâl ABBA düzeniyle altışar kez ölçülür ve ortancalar karşılaştırılır. Sonuç öneriyi desteklemese de olduğu gibi yazılır. Bu, tek kişilik küçük bir denemedir; genel kanıt değildir.
- **Karar raporu:** Her niyet, seçim, sonuç (uygulandı, öneri kabul, itiraza rağmen, vazgeçildi) ve varsa ölçüm JSON olarak iner.
- **Temalar:** Sade, sıcak, gece, canlı. Tema değişikliği de tartılır; siyah başlık gece temasında itiraz doğurur.
- **Sayfayı indir:** Sonuç tek HTML dosyası olarak alınır (Bootstrap CDN'den yüklenir).

## Nasıl çalışır
1. **Karar:** `api/decide.js`, niyeti TypeSafe Jev (System One) karar modeline sorar: hangi bileşen, hangi işlem, hangi ayar. Yanıt yalnızca kapalı listelerden ve olasılıklardan oluşur.
2. **Yedek:** Anahtar yoksa ya da servis yanıt vermezse yerel kural motoru çalışır. Ekranda hangi motorun karar verdiği yazar.
3. **Değerler:** Yazı, renk ve veri kullanıcının cümlesinden alınır (`parse.js`).
4. **Tartma:** Niyet önce kopya üzerinde denenir. Yeni bir uyarı doğuyorsa sorulur; aynı girdi her zaman aynı sonucu verir.
5. **Havuz:** Bootstrap 5 (MIT) tabanlı 10 bileşen (pasta grafik ve görsel alanı CSS ile eklendi), yalnızca tanımlı özellikler (`pool.js`).
6. **Belirsizlik:** Emin değilse tahmin etmez, sorar. Tanımlı olmayan özelliği uygulamaz. Tuvalde olmayan bileşen için "Ekleyeyim mi?" der.

## Örnek akış
`üst menü ekle: Ana sayfa, Program, Ekip, Galeri, Blog, İletişim` → `menüye Mağaza ekle` (Hick) → `başlık ekle` → `başlığı sarı yap` (Kontrast) → `buton ekle` → `butonu küçük yap` (Fitts) → `başlığı italik yap` (özellik yok) → `video ekle` (listede yok)

## Çalıştırma
- Test: `npm test`
- Yayın: depoyu Vercel'e aktar, ortam değişkenine `TYPESAFE_API_KEY` ekle. Anahtarı depoya koyma.
- Yerelde: `vercel dev` ya da herhangi bir statik sunucu (statik sunucuda yerel motor çalışır).

## Sınırlar
Jev çağrısı bu projede yalnızca sahte yanıtla test edildi. Değer ayrıştırma belirli cümle kalıplarını anlar. Fitts denetimi yalnızca hedef yüksekliğine bakar, uzaklığı ölçmez. Kullanıcı testi yapılmadı.

`Kendin dene` Hick, Miller ve Jakob için yoktur; bunları birkaç saniyelik bir denemeyle adil ölçmek mümkün görünmedi.

## Yapay zekâ beyanı
Tasarım, kod, testler ve bu README Claude (Anthropic) tarafından hazırlandı.
