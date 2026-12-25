# İçerik serileri: ortak kurallar

Bu dosya, Prof. Dr. Ekrem Kara'nın akademik sitesini (karadr79/prof.dr.ekremkara, GitHub Pages) besleyen zamanlanmış görevlerin ortak kurallarıdır. Her görev çalışmaya başlamadan önce bu dosyayı baştan sona okur.

## 1. Ortak içerik kuralları

- Dil: Türkçe; TDK ve yerleşik tıp terminolojisi. Terimler KDIGO/KDOQI/ERA/ASN/ISN ile uyumlu (ör. "akut böbrek hasarı", "akut renal yetmezlik" değil).
- Doğruluk: bilgi uydurma yok. Her sayı, doz, eşik ve öneri güncel bir kılavuza veya hakemli kaynağa dayanır; kaynak kartın altında Vancouver biçiminde, PMID veya DOI ile yazılır. Emin olunmayan bilgi karta girmez.
- Kaynak önceliği: güncel kılavuz (KDIGO, ERA, ASN, ESC/ESH, ADA vb.) → NEJM, Lancet, JAMA, JASN, Kidney Int, NDT, AJKD, CJASN, CKJ; son 5 yıl öncelikli. Preprint (medRxiv/bioRxiv) kullanılmaz.
- PubMed bağlayıcısı varsa onu kullan; yoksa web araması. Künyeyi (yazar, dergi, yıl, PMID/DOI) yayın sayfasından doğrula.
- Tekrar yok: yeni konu seçmeden önce `index.html` içindeki başlıkları tara (Güncel listesi ve arşiv). Son 6 ayda işlenmiş bir konuyu yeniden işleme.
- İngilizce başlıklar (`--en`): Türkçeden kelimesi kelimesine çeviri değil, anadil düzeyinde akademik İngilizce. Amerikan yazımı (hemodialysis, anemia, center), yalnızca ilk harf büyük; terimler KDIGO ile uyumlu. Ad daima "Prof. Dr. Ekrem Kara".
- Hasta materyali jargonsuz, kısa cümleli ve doğru olur; tanı/tedavi önerisi değil bilgilendirmedir.

## 2. Görsel kimlik

Örnekler (aynı tarzı sürdür):
- Asistan kartı: `img/son/asistan-karti-2026-12-14.png`
- Hasta eğitimi (soru-cevap): `img/hasta-son.png`
- Günün çalışması infografiği: `otomasyon/ornek-gunun.png` (9:16 Instagram hikâyesi düzeni; HTML şablonu `otomasyon/sablon-gunun.html`). Eski dikey örnek `img/lit/gunun-2026-12-10.png` artık kullanılmaz.
- Haftanın öne çıkanları: `img/lit/haftalik-2026-12-25.png` (9:16; eski uzun dikey `haftalik-2026-12-11.jpg` artık kullanılmaz)
- Haftalık hasta bilgilendirme (kare): `img/haftalik-hasta/2026-12-14-diyaliz.png`

Kurallar:
- TÜM PNG görseller Instagram hikâyesine sığacak boyutta olur (kullanıcı isteği, 25.12.2026): sabit 1080×1920 CSS px (9:16), `python3 otomasyon/gorsel.py kart.html ÇIKTI.png --hikaye` → 2160×3840 px. Uzun dikey (`--genislik`) veya kare (`--kare`) çıktı üretme. İçerik taşarsa yazıyı küçültme, metni kısalt (gövde ≥18, başlık ≥24 CSS px). Haftanın öne çıkanları örneği: `img/lit/haftalik-2026-12-25.png` (çalışma başına: tasarım etiketi, soru biçiminde başlık, renkli ana bulgu satırı, tek satır özet, "Klinik mesaj", PMID).
- Kartı tek dosyalık HTML olarak yaz ve yukarıdaki komutla PNG'ye çevir.
- Yazı tipi: sistemdeki "Inter" (başlıklarda 700–800). Dış yazı tipi veya görsel bağlantısı kullanma.
- Günün çalışması kartı Instagram hikâyesi formatındadır (kullanıcı isteği, 22.12.2026; kare değil): sabit 1080×1920 CSS px (9:16), `python3 otomasyon/gorsel.py kart.html ÇIKTI.png --hikaye` → 2160×3840 px. İçerik 1920 px'i aşarsa betik hata verir; yazı tipini küçültmek yerine metni kısalt (vurgulu bölümler ≥19, ikincil kutular ≥16 CSS px). Vurgu üç bölümdedir (kullanıcı isteği): ÇALIŞMANIN AMACI (tam genişlik, büyük ve kalın), ANA BULGU (anahtar sayılar kalın ve renkli; orman grafiği/tablo) ve LİTERATÜRE VE KLİNİĞE KATKI (tam genişlik; "Literatüre katkı" ve "Kliniğe katkı" iki sütun). Düzen sırası: başlık; üç sayı kutusu; amaç; küçük PICO kutuları (popülasyon, maruziyet, sonlanım; üç sütun); ana bulgu (kalan boşluğu doldurur); literatüre ve kliniğe katkı; tek satırlık sınırlılık; künye; imza. Kliniğe katkıda istatistiksel ve klinik anlamlılığı ayır. `otomasyon/sablon-gunun.html` dosyasını kopyalayıp içeriği değiştirerek başla.
- Okunabilirlik: gövde metni en az 15 CSS px; kartın tamamı tek ekranda telefonla okunabilir olmalı. Taşan/kesilen metin olmamalı; PNG'yi oluşturduktan sonra görüntüyü açıp kontrol et.
- İmza bloğu (asistan ve literatür kartlarında altta, ortalı):
  "Prof. Dr. Ekrem KARA" / "İç Hastalıkları ve Nefroloji Uzmanı" / "RTEÜ Tıp Fakültesi · Nefroloji Bilim Dalı".
- Hasta kartlarında altta: "Bu içerik bilgilendirme amaçlıdır; tanı ve tedavi için doktorunuza danışın." ve "Prof. Dr. Ekrem KARA, İç Hastalıkları ve Nefroloji Uzmanı".

## 3. Dosya adları

| Seri | Görsel yolu |
|---|---|
| Asistan Eğitim Kartı | `img/son/asistan-karti-YYYY-AA-GG.png` |
| Hasta eğitimi (soru-cevap) | `img/hasta/hasta-egitimi-YYYY-AA-GG.png` |
| Günün öne çıkan çalışması | `img/lit/gunun-YYYY-AA-GG.png` |
| Haftanın öne çıkan çalışmaları | `img/lit/haftalik-YYYY-AA-GG.png` |
| Haftalık hasta bilgilendirme | `img/haftalik-hasta/YYYY-AA-GG-kisa-ad.png` |

## 4. Siteye ekleme (her seferinde aynı yol)

1. Depoyu ekle ve klonla: `add_repo` (owner `karadr79`, repo `prof.dr.ekremkara`, access `push`), sonra aracın verdiği klon komutunu çalıştır.
2. Görseli üret ve yukarıdaki yola koy.
3. Siteyi güncelle (HTML'i elle düzenleme; yalnızca bu betik):
   `python3 otomasyon/guncelle.py --seri SERİ --tarih YYYY-AA-GG --img YOL --tr "Türkçe başlık" --en "English title"`
   Seri değerleri: `asistan`, `hasta`, `gunun`, `haftalik`, `hh`.
   Betik Türkçe ve İngilizce sayfayı birlikte günceller, önceki içeriği arşive taşır ve sayaçları artırır.
4. Kontrol: `git diff --stat` yalnızca yeni görseli, `index.html` ve `en.html`'i göstermeli.
5. Gönder: `git add -A && git commit -m "SERİ: başlık (YYYY-AA-GG)" && git -c push.negotiate=true push`. Push reddedilirse bir kez `git pull --rebase` yapıp yeniden dene.
6. GitHub Pages birkaç dakikada yayına alır: https://karadr79.github.io/prof.dr.ekremkara/

Siteye ekleme yapılamazsa (erişim, push hatası): görseli kullanıcıya dosya olarak gönder, nedenini tek cümleyle yaz; içerik kaybolmasın.

## 5. Bildirim

Her çalışmanın sonunda kullanıcıya kısa bir mesaj: hangi içerik eklendi (başlık), görsel dosyası ve site bağlantısı. Uzun açıklama yok.
