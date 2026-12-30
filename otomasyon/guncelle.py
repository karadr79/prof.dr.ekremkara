#!/usr/bin/env python3
"""Sitenin "Güncel" bölümüne yeni içerik ekler (index.html + en.html).

Kullanım:
  python3 otomasyon/guncelle.py --seri asistan --tarih 2026-12-22 \
      --img img/son/asistan-karti-2026-12-22.png \
      --tr "Türkçe başlık" --en "English title"

Seriler: asistan | hasta | gunun | haftalik | hh (haftalık hasta bilgilendirme)

Kurallar:
- "Güncel" listesinde her seriden yalnızca en yeni öğe durur. Yeni öğe gelince
  aynı serinin önceki öğesi arşivde kendi grubunun en üstüne taşınır, sayılar güncellenir.
- hh: aynı tarihli görseller birlikte listede durur; yeni haftanın ilk görseli gelince
  önceki haftanınkiler "Önceki haftalar" arşivine taşınır.
- Aynı görsel yolu sitede zaten varsa hiçbir şey yapmaz (tekrar çalıştırmaya dayanıklı).
"""
import argparse, html, re, sys
from datetime import date
from pathlib import Path

try:
    from PIL import Image
except ImportError:  # boyutlar zorunlu değil
    Image = None

ROOT = Path(__file__).resolve().parent.parent
AYLAR_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

SERI = {
    "asistan": dict(tr="Asistan Eğitim Kartı:", en="Resident education card:", sum_tr="Kartı gör", sum_en="View card",
                    grp=0, alt_tr="Asistan Eğitim Kartı", alt_en="Resident education card (Turkish)", arsiv_tr="", arsiv_en=""),
    "hasta": dict(tr="Hasta eğitimi:", en="Patient education (Turkish):", sum_tr="Kartı gör", sum_en="View card",
                  grp=1, alt_tr="Hasta eğitimi kartı", alt_en="Patient education card (Turkish)", arsiv_tr="", arsiv_en=""),
    "haftalik": dict(tr="Haftanın öne çıkan çalışmaları:", en="Highlights of the week:", sum_tr="Görseli gör", sum_en="View image",
                     grp=2, alt_tr="Haftanın öne çıkan çalışmaları", alt_en="Highlights of the week", arsiv_tr="Haftanın öne çıkanları, ", arsiv_en="Highlights of the week, "),
    "gunun": dict(tr="Günün öne çıkan çalışması:", en="Paper of the day:", sum_tr="Görseli gör", sum_en="View image",
                  grp=2, alt_tr="Günün öne çıkan çalışması", alt_en="Paper of the day", arsiv_tr="Günün çalışması: ", arsiv_en="Paper of the day: "),
}

def tr_tarih(d): return d.strftime("%d.%m.%Y")
def en_tarih(d): return f"{d.day} {AYLAR_EN[d.month-1]} {d.year}"
def esc(t): return html.escape(t, quote=True)

def boyut(img):
    if Image is None: return ""
    try:
        with Image.open(ROOT / img) as im: return f' width="{im.width}" height="{im.height}"'
    except Exception: return ""

def ab(img, alt, dl_txt, maxw=True):
    st = ' style="max-width:480px"' if maxw else ""
    name = Path(img).name
    return (f'<div class="ab" style="padding-left:0"><img class="aimg" src="{img}" alt="{esc(alt)}" loading="lazy" decoding="async"{boyut(img)}{st}>'
            f'<a class="dl" target="_blank" rel="noopener" href="{img}" data-src="{img}" data-name="{name}">{dl_txt}</a></div>')

def son_li(tarih_txt, etiket, baslik, summ, img, alt, dl_txt, en=False):
    w, fs, pad = ("100px", "13px", "9px") if en else ("104px", "13.5px", "10px")
    lbl = f'<span style="font-weight:600">{esc(etiket)}</span> ' if etiket else ""
    return (f'<li style="display:flex;flex-wrap:wrap;gap:2px 16px;padding:{pad} 0;border-top:1px solid var(--line)">'
            f'<span style="flex:0 0 {w};color:var(--muted);font-size:{fs}">{tarih_txt}</span><span style="flex:1 1 {"280px" if en else "300px"}">'
            f'{lbl}{esc(baslik)}<details class="ai" style="margin-top:4px"><summary style="padding:4px 0">{summ}</summary>'
            f'{ab(img, alt, dl_txt)}</details></span></li>')

def arsiv_li(tarih_txt, baslik, img, dl_txt):
    return (f'<li><details class="ai"><summary><span class="ad">{tarih_txt}</span><span>{esc(baslik)}</span></summary>'
            f'{ab(img, baslik, dl_txt, maxw=False)}</details></li>')

def sayac_arttir(text, pattern):
    """'<summary>Ad (N)</summary>' biçimindeki ilk eşleşmenin sayısını 1 artırır."""
    def f(m): return f"{m.group(1)}({int(m.group(2)) + 1}){m.group(3)}"
    new, n = re.subn(pattern, f, text, count=1)
    if n != 1: sys.exit(f"sayaç bulunamadı: {pattern}")
    return new

LI_RE = re.compile(r'<li style="display:flex.*?</li>', re.S)

def li_bilgi(li):
    """Güncel listesindeki bir <li>'den tarih, etiket, başlık, img, dl metni çıkarır."""
    tarih = re.search(r'<span style="flex:0 0 \d+px[^"]*">([^<]+)</span>', li).group(1)
    et = re.search(r'<span style="font-weight:600">([^<]*)</span>', li)
    m = re.search(r'<span style="flex:1 1 \d+px">(?:<span style="font-weight:600">[^<]*</span> )?(.*?)<details', li, re.S)
    img = re.search(r'<img class="aimg" src="([^"]+)"', li).group(1)
    dl = re.search(r'<a class="dl"[^>]*>([^<]*)</a>', li)
    return dict(tarih=tarih, etiket=et.group(1) if et else "", baslik=html.unescape(m.group(1).strip()), img=img,
                dl=dl.group(1) if dl else "İndir")

def guncel_ekle(s, bas, bit, seri, d, img, baslik, en):
    cfg = SERI[seri]
    a, b = s.index(f"<!-- {bas} -->"), s.index(f"<!-- {bit} -->")
    blok = s[a:b]
    etiket = cfg["en" if en else "tr"]
    tarih_txt = en_tarih(d) if en else tr_tarih(d)
    dl_txt = "Download" if en else "İndir"
    alt = f'{cfg["alt_en" if en else "alt_tr"]}: {baslik}'
    yeni = son_li(tarih_txt, etiket, baslik, cfg["sum_en" if en else "sum_tr"], img, alt, dl_txt, en)
    tasinan = None
    for li in LI_RE.findall(blok):
        if f'<span style="font-weight:600">{esc(etiket)}</span>' in li or f'<span style="font-weight:600">{etiket}</span>' in li:
            tasinan = li_bilgi(li); blok = blok.replace(li, "", 1); break
    ul_ac = re.search(r'<ul[^>]*>\n?', blok)
    blok = blok[:ul_ac.end()] + yeni + "\n" + blok[ul_ac.end():]
    blok = re.sub(r"\n{2,}", "\n", blok)
    blok = re.sub(r'(Son güncelleme: )[\d.]+', lambda m: m.group(1) + tr_tarih(d), blok)
    s = s[:a] + blok + s[b:]
    if s.find("Last updated:") >= 0 and en:
        s = re.sub(r'(Last updated: )\d{1,2} \w{3} \d{4}', lambda m: m.group(1) + en_tarih(d), s, count=1)
    if tasinan:
        s = arsive_tasi(s, seri, tasinan, en)
    return s

def arsive_tasi(s, seri, bilgi, en):
    cfg = SERI[seri]
    bas, bit = ("teaching-archive:start", "teaching-archive:end") if en else ("egitim-arsiv:basla", "egitim-arsiv:bitis")
    a, b = s.index(f"<!-- {bas} -->"), s.index(f"<!-- {bit} -->")
    blok = s[a:b]
    gruplar = [m for m in re.finditer(r'<details class="arsv"><summary>[^<]*\(\d+\)</summary><ul class="al">', blok)]
    g = gruplar[cfg["grp"]]
    baslik = cfg["arsiv_en" if en else "arsiv_tr"] + bilgi["baslik"]
    li = arsiv_li(bilgi["tarih"], baslik, bilgi["img"], bilgi["dl"])
    blok = blok[:g.end()] + li + blok[g.end():]
    # grup ve toplam sayaçları
    grup_bas = blok[g.start():g.end()]
    yeni_bas = re.sub(r'\((\d+)\)', lambda m: f"({int(m.group(1)) + 1})", grup_bas, count=1)
    blok = blok[:g.start()] + yeni_bas + blok[g.end():]
    blok = sayac_arttir(blok, r'(<details class="arsiv"><summary>[^<(]*)\((\d+)\)(</summary>)')
    return s[:a] + blok + s[b:]

HH_N = 5  # haftalık hasta listesinde yan yana görünen görsel sayısı; fazlası arşive gider

def hh_li(tarih_txt, baslik, img, en):
    dl_txt = "Download" if en else "İndir"
    alt = f"{baslik}, " + ("weekly patient information image (Turkish)" if en else "haftalık hasta bilgilendirme görseli")
    li = son_li(tarih_txt, "", baslik, "View image" if en else "Görseli gör", img, alt, dl_txt)
    li = li.replace("flex:1 1 280px", "flex:1 1 300px").replace("flex:0 0 100px", "flex:0 0 104px")
    return li.replace('<details class="ai" style="margin-top:4px">', '<details class="ai" open style="margin-top:4px">', 1)

HH_UL = re.compile(r'<ul style="list-style:none;margin:0;padding:0;font-size:15px">(.*?)</ul>', re.S)
HH_AR = re.compile(r'(<details class="arsiv"><summary>[^<(]*)\((\d+)\)(</summary><ul class="al">)')

def hh_duzenle(s, en, lis):
    """lis: en yeniden eskiye liste öğeleri. İlk HH_N listede kalır, fazlası arşivin başına gider."""
    kid = "weekly-patient" if en else "haftalik-hasta"
    a = s.index(f'<div id="{kid}"')
    m = HH_UL.search(s, a)
    kalan, eski = lis[:HH_N], lis[HH_N:]
    s = s[:m.start(1)] + "".join(kalan) + s[m.end(1):]
    if eski:
        dl_txt = "Download" if en else "İndir"
        am = HH_AR.search(s, a)
        ekle = "".join(arsiv_li(li_bilgi(li)["tarih"], li_bilgi(li)["baslik"], li_bilgi(li)["img"], dl_txt) for li in eski)
        s = s[:am.start()] + f"{am.group(1)}({int(am.group(2)) + len(eski)}){am.group(3)}" + ekle + s[am.end():]
    return s

def hh_ekle(s, d, img, baslik, en):
    kid = "weekly-patient" if en else "haftalik-hasta"
    a = s.index(f'<div id="{kid}"')
    m = HH_UL.search(s, a)
    tarih_txt = en_tarih(d) if en else tr_tarih(d)
    lis = LI_RE.findall(m.group(1))
    return hh_duzenle(s, en, [hh_li(tarih_txt, baslik, img, en)] + lis)

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--seri", required=True, choices=list(SERI) + ["hh"])
    p.add_argument("--tarih", default=date.today().isoformat())
    p.add_argument("--img", required=True, help="depo köküne göre yol, ör. img/son/asistan-karti-2026-12-22.png")
    p.add_argument("--tr", required=True); p.add_argument("--en", required=True)
    a = p.parse_args()
    d = date.fromisoformat(a.tarih)
    if not (ROOT / a.img).exists(): sys.exit(f"görsel yok: {a.img}")
    for fn, en in (("index.html", False), ("en.html", True)):
        path = ROOT / fn; s = path.read_text(encoding="utf-8")
        if f'src="{a.img}"' in s:
            print(f"{fn}: zaten var, atlandı"); continue
        if a.seri == "hh":
            s = hh_ekle(s, d, a.img, a.en if en else a.tr, en)
        else:
            bas, bit = ("teaching-latest:start", "teaching-latest:end") if en else ("egitim-son:basla", "egitim-son:bitis")
            s = guncel_ekle(s, bas, bit, a.seri, d, a.img, a.en if en else a.tr, en)
        path.write_text(s, encoding="utf-8"); print(f"{fn}: güncellendi")

if __name__ == "__main__":
    main()
