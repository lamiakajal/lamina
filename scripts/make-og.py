"""Draws the social preview picture for every language into public/og/<code>.jpg.

Needs Python with Playwright and Chromium, and fonts for the scripts used (Noto Sans CJK for Chinese,
a Bengali and an Arabic font). Run from the project folder:  python3 scripts/make-og.py
The pictures are committed, so this only has to be run when the words or the design change.
"""
import base64, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og"
OUT.mkdir(parents=True, exist_ok=True)

TEXT = {
    "en": ("A concept by Lamia Kajal", "A descent through the ocean's layers", "ltr", "'Helvetica Neue', Arial, sans-serif"),
    "bn": ("একটি ধারণা, লামিয়া কাজলের", "সমুদ্রের স্তরে স্তরে এক যাত্রা", "ltr", "'Noto Sans Bengali', FreeSerif, serif"),
    "zh": ("Lamia Kajal 的概念作品", "穿越海洋层带的下潜之旅", "ltr", "'Noto Sans CJK SC', sans-serif"),
    "ar": ("فكرة من Lamia Kajal", "رحلة عبر طبقات المحيط", "rtl", "'Noto Naskh Arabic', FreeSerif, serif"),
    "ur": ("Lamia Kajal کا تصوراتی منصوبہ", "سمندر کی تہوں سے گزرتا ایک سفر", "rtl", "'Noto Naskh Arabic', FreeSerif, serif"),
    "it": ("Un concept di Lamia Kajal", "Una discesa attraverso gli strati dell'oceano", "ltr", "'Helvetica Neue', Arial, sans-serif"),
    "de": ("Ein Konzept von Lamia Kajal", "Ein Abstieg durch die Schichten des Ozeans", "ltr", "'Helvetica Neue', Arial, sans-serif"),
}

photo = base64.b64encode((ROOT / "public" / "scenes" / "jellyfish.jpg").read_bytes()).decode()

PAGE = """<html><body style="margin:0"><div dir="{dir}" lang="{lang}" style="position:relative;width:1200px;height:630px;overflow:hidden;
font-family:{font};color:#fff;background:linear-gradient(180deg,#1796b3 0%,#0b5a8a 35%,#052443 65%,#000204 100%)">
<img src="data:image/jpeg;base64,{photo}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:{flip}">
<div style="position:absolute;inset:0;background:linear-gradient(to {side},rgba(3,8,13,.82) 0%,rgba(3,8,13,.4) 55%,rgba(3,8,13,0) 100%)"></div>
<div style="position:absolute;inset:0;padding:64px 72px;display:flex;flex-direction:column;justify-content:flex-end">
  <div style="font-size:{eyebrow}px;letter-spacing:{ls}px;opacity:.88;text-transform:{tt}">{eyebrow_text}</div>
  <div style="font-family:'Helvetica Neue',Arial,sans-serif;font-size:170px;font-weight:700;line-height:1;margin-top:14px;letter-spacing:6px">LAMINA</div>
  <svg width="1056" height="40" viewBox="0 0 1056 40" style="margin-top:6px"><path d="M0 20 Q 66 0 132 20 T 264 20 T 396 20 T 528 20 T 660 20 T 792 20 T 924 20 T 1056 20" fill="none" stroke="#9ff0ff" stroke-width="3"/></svg>
  <div style="font-size:42px;margin-top:14px;opacity:.95;line-height:1.35">{tagline}</div>
</div></div></body></html>"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    for code, (eyebrow, tagline, direction, font) in TEXT.items():
        latin = code in ("en", "it", "de")
        html = PAGE.format(
            flip="scaleX(-1)" if direction == "rtl" else "none", dir=direction, lang=code, font=font, photo=photo, side="left" if direction == "rtl" else "right",
            eyebrow=26 if latin else 30, ls=7 if latin else 0, tt="uppercase" if latin else "none",
            eyebrow_text=eyebrow, tagline=tagline,
        )
        page.set_content(html)
        page.wait_for_timeout(300)
        page.screenshot(path=str(OUT / f"{code}.jpg"), type="jpeg", quality=84)
        print("wrote", code)
    browser.close()
