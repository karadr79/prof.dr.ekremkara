#!/usr/bin/env python3
"""Bir HTML kart dosyasını PNG'ye çevirir (Chrome + Playwright).

Kullanım: python3 otomasyon/gorsel.py kart.html img/son/asistan-karti-2026-12-22.png [--genislik 800] [--kare]
- Genişlik CSS pikseli; çıktı 2x çözünürlüktedir (800 → 1600 px).
- --kare: 1080x1080 CSS (2160x2160 px) sabit kare; haftalık hasta görselleri için.
- --hikaye: 1080x1920 CSS (2160x3840 px) sabit 9:16 (Instagram hikâyesi); günün çalışması kartı için.
  İçerik 1920 px'i aşarsa betik hata verir; metni kısaltın.
- Yazı tipi olarak sistemde kurulu "Inter" kullanın; dış yazı tipi bağlantıları bu ortamda yüklenmez.
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright

async def main(src, out, w, kare, hikaye=False):
    async with async_playwright() as p:
        b = None
        for exe in ("/usr/bin/google-chrome", None):
            try:
                b = await p.chromium.launch(executable_path=exe, args=["--no-sandbox"]) if exe else await p.chromium.launch(args=["--no-sandbox"])
                break
            except Exception:
                continue
        if hikaye: vw, h = 1080, 1920
        elif kare: vw, h = 1080, 1080
        else: vw, h = w, 200
        pg = await b.new_page(viewport={"width": vw, "height": h}, device_scale_factor=2)
        await pg.goto(Path(src).resolve().as_uri())
        await pg.wait_for_timeout(400)
        if hikaye:
            sh = await pg.evaluate("document.documentElement.scrollHeight")
            if sh > 1920:
                await b.close(); sys.exit(f"HATA: içerik {sh} px, 1920 px'e sığmıyor; metni kısaltın.")
        Path(out).parent.mkdir(parents=True, exist_ok=True)
        await pg.screenshot(path=out, full_page=not (kare or hikaye))
        await b.close()

if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    w = int(sys.argv[sys.argv.index("--genislik") + 1]) if "--genislik" in sys.argv else 800
    if "--genislik" in sys.argv: a.remove(str(w))
    asyncio.run(main(a[0], a[1], w, "--kare" in sys.argv, "--hikaye" in sys.argv))
    print("yazıldı:", a[1])
