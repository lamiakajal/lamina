"""Draws the README banner and the mockups in docs/ from the site's own media.

Needs: ffmpeg, Python with playwright (and Chromium), and optionally the Instrument Serif font installed
(Georgia is used if it is not). Run from the repository root:  python3 scripts/make-readme-art.py
The mockups are illustrations built from the real videos and animal photos; they are not screenshots of the live site.
"""
import pathlib, random, subprocess, tempfile
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "docs"
TMP = pathlib.Path(tempfile.mkdtemp())
URL = lambda p: (ROOT / p).as_uri()

def frame(video, name, t=2):
    dst = TMP / f"{name}.jpg"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(t), "-i", str(ROOT / "public/video" / f"{video}.mp4"),
                    "-frames:v", "1", "-vf", "scale=1800:-1", str(dst)], check=True)
    return dst.as_uri()

F = {n: frame(v, n) for n, v in [("surface", "hero-surface"), ("reef", "reef"), ("twilight", "twilight-seamount"),
                                 ("midnight", "water-midnight"), ("abyss", "water-abyss"), ("vents", "vent-field"), ("hadal", "hadal-dark")]}
C = lambda n: URL(f"public/creatures/{n}.webp")

BASE = """
<style>
@font-face{font-family:"IS";src:local("Instrument Serif"),local("InstrumentSerif-Regular")}
*{box-sizing:border-box;margin:0}
body{background:#03080d;color:#f4f7f8;font-family:"DM Sans","Manrope",system-ui,sans-serif;overflow:hidden}
.serif{font-family:"Instrument Serif","IS",Georgia,serif;font-weight:400}
.mono{font-family:"IBM Plex Mono","DejaVu Sans Mono",monospace;letter-spacing:.16em;text-transform:uppercase}
.aqua{color:#6fe3d4}.brass{color:#e8c27a}
.glass{background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.03)),rgba(4,16,26,.42);border:1px solid rgba(255,255,255,.18);border-radius:22px;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 24px 60px -28px rgba(0,8,16,.7);backdrop-filter:blur(8px)}
.abs{position:absolute}
.fish{position:absolute;filter:drop-shadow(0 10px 14px rgba(0,10,20,.55))}
.btn{display:inline-block;border-radius:999px;padding:12px 22px;font-size:14px;letter-spacing:.04em}
.btn.solid{background:#6fe3d4;color:#03212a;font-weight:700;box-shadow:0 0 24px rgba(111,227,212,.55)}
.btn.line{border:1px solid rgba(255,255,255,.7);background:rgba(255,255,255,.1)}
</style>"""

def snow(n, w, h, seed=3, r=(1, 2.6)):
    rnd = random.Random(seed)
    return "".join(f'<i class="abs" style="left:{rnd.uniform(0,w):.0f}px;top:{rnd.uniform(0,h):.0f}px;width:{(s:=rnd.uniform(*r)):.1f}px;height:{s:.1f}px;border-radius:50%;background:rgba(220,245,250,{rnd.uniform(.25,.7):.2f})"></i>' for _ in range(n))

def bg_stack(w, h, names):
    """Several video frames blended top to bottom, so one picture shows the whole descent."""
    out = f'<div class="abs" style="inset:0;background:url({F[names[0]]}) center/cover"></div>'
    n = len(names)
    for i, nm in enumerate(names[1:], 1):
        a, b = (i - .5) / (n - 1), (i + .5) / (n - 1)
        out += (f'<div class="abs" style="inset:0;background:url({F[nm]}) center/cover;'
                f'-webkit-mask-image:linear-gradient(to bottom,transparent {a*100:.0f}%,#000 {b*100:.0f}%);'
                f'mask-image:linear-gradient(to bottom,transparent {a*100:.0f}%,#000 {b*100:.0f}%)"></div>')
    return out

# ---------------------------------------------------------------- banner
def banner():
    fish = [("clownfish", 612, 46, 104), ("blue-tang", 760, 78, 118), ("mahi-mahi", 880, 34, 150), ("blue-shark", 630, 140, 220),
            ("blue-whale", 790, 182, 290), ("hatchetfish", 960, 236, 92), ("lanternfish", 700, 262, 118),
            ("atolla-jelly", 1008, 270, 68), ("anglerfish", 620, 320, 160), ("dumbo-octopus", 880, 306, 88), ("fangtooth", 990, 362, 100)]
    fx = "".join(f'<img class="fish" src="{C(n)}" style="left:{x}px;top:{y}px;width:{w}px">' for n, x, y, w in fish)
    ticks = "".join(f'<div class="abs mono" style="right:26px;top:{y}px;font-size:9px;color:rgba(255,255,255,.75);display:flex;gap:8px;align-items:center">{t}<i style="width:18px;height:1px;background:rgba(255,255,255,.6)"></i></div>'
                    for t, y in [("0 m", 24), ("200 m", 110), ("1,000 m", 200), ("4,000 m", 292), ("11,000 m", 384)])
    return f"""<html><head>{BASE}</head><body style="width:1200px;height:420px;position:relative">
    {bg_stack(1200, 420, ["surface", "twilight", "midnight", "abyss"])}
    <div class="abs" style="inset:0;background:linear-gradient(90deg,rgba(2,10,16,.82) 0%,rgba(2,10,16,.55) 34%,rgba(2,10,16,0) 62%)"></div>
    <div class="abs" style="left:-100px;top:-40px;width:900px;height:260px;opacity:.5;background:repeating-linear-gradient(106deg,rgba(220,250,255,0) 0 40px,rgba(220,250,255,.16) 70px,rgba(220,250,255,0) 110px 190px);-webkit-mask-image:linear-gradient(#000,transparent);mask-image:linear-gradient(#000,transparent)"></div>
    {snow(70, 1200, 420)}
    {fx}{ticks}
    <div class="abs" style="left:56px;top:84px;width:520px">
      <div class="mono aqua" style="font-size:11px">An ocean descent · 0 to 11,000 m</div>
      <div class="serif" style="font-size:132px;line-height:1;margin-top:6px">Lamina</div>
      <div class="serif" style="font-size:27px;font-style:italic;opacity:.95;margin-top:2px">Scroll. Sink. Meet what the ocean keeps below.</div>
      <div style="margin-top:20px;display:flex;gap:8px;flex-wrap:wrap;font-size:11px">
        {"".join(f'<span class="glass" style="border-radius:99px;padding:6px 12px">{t}</span>' for t in ["85+ animals","7 languages","Live ocean data","Dive mode","Works offline"])}
      </div>
    </div></body></html>"""

# ---------------------------------------------------------------- browser frame
def browser(inner, url="lamina-lamiakajal.vercel.app", w=1280, h=800):
    return f"""<html><head>{BASE}</head><body style="width:{w}px;height:{h}px;background:linear-gradient(135deg,#0a3b52,#03080d);position:relative">
    <div class="abs" style="left:40px;top:34px;right:40px;bottom:34px;border-radius:16px;overflow:hidden;box-shadow:0 40px 90px -20px rgba(0,0,0,.8);border:1px solid rgba(255,255,255,.2)">
      <div style="height:38px;background:#10202b;display:flex;align-items:center;gap:8px;padding:0 14px">
        <i style="width:11px;height:11px;border-radius:50%;background:#ff6159"></i><i style="width:11px;height:11px;border-radius:50%;background:#febc2e"></i><i style="width:11px;height:11px;border-radius:50%;background:#28c840"></i>
        <div style="margin:0 auto;background:#061018;border-radius:8px;padding:5px 90px;font-size:12px;color:rgba(255,255,255,.7)">{url}</div>
      </div>
      <div style="position:relative;height:calc(100% - 38px);overflow:hidden">{inner}</div>
    </div></body></html>"""

def hud(depth, zone, pct):
    return f"""<div class="abs glass mono" style="left:22px;top:20px;padding:12px 16px;font-size:10px;line-height:1.9"><div class="aqua">{zone}</div><div style="font-size:22px;letter-spacing:.02em" class="serif">{depth}</div></div>
    <div class="abs" style="right:20px;top:60px;bottom:60px;width:3px;background:rgba(255,255,255,.2);border-radius:3px"><i class="abs" style="left:0;top:0;width:3px;height:{pct}%;background:#6fe3d4;border-radius:3px"></i></div>"""

def hero_desktop():
    inner = f"""<div class="abs" style="inset:0;background:url({F['surface']}) center/cover"></div>
    <div class="abs" style="inset:0;background:linear-gradient(180deg,rgba(2,12,20,.15),rgba(2,12,20,.55))"></div>
    {hud("0 m", "Sunlight zone", 0)}
    <img class="fish" src="{C('mahi-mahi')}" style="left:820px;top:150px;width:240px"><img class="fish" src="{C('blue-tang')}" style="left:1010px;top:330px;width:150px"><img class="fish" src="{C('clownfish')}" style="left:700px;top:430px;width:120px">
    <div class="abs" style="left:90px;top:150px;width:640px">
      <div class="mono aqua" style="font-size:12px">An ocean descent · 0 to 11,000 m</div>
      <div class="serif" style="font-size:76px;line-height:1.04;margin-top:14px">Everything the ocean keeps beneath its <i>surface</i></div>
      <div style="margin-top:18px;font-size:16px;line-height:1.6;opacity:.92;width:520px">One scroll, five layers, and eleven thousand metres of water, light and life.</div>
      <div style="margin-top:26px;display:flex;gap:12px"><span class="btn line">Begin the descent</span><span class="btn solid">Guided dive</span></div>
    </div>{snow(40,1200,760,5)}"""
    return browser(inner)

def zone_desktop():
    inner = f"""<div class="abs" style="inset:0;background:url({F['midnight']}) center/cover"></div>
    <div class="abs" style="inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(1,6,10,0) 35%,rgba(1,6,10,.8) 100%)"></div>
    {hud("1,480 m", "Midnight zone", 38)}
    <img class="fish" src="{C('anglerfish')}" style="left:760px;top:250px;width:330px"><img class="fish" src="{C('atolla-jelly')}" style="left:1020px;top:90px;width:130px"><img class="fish" src="{C('dumbo-octopus')}" style="left:600px;top:80px;width:150px">
    <div class="abs glass" style="left:80px;top:150px;width:470px;padding:30px"><div class="mono brass" style="font-size:11px">Midnight zone · 1,000 to 4,000 m</div>
      <div class="serif" style="font-size:52px;line-height:1.05;margin-top:12px">Light is a thing animals make</div>
      <div style="font-size:14px;line-height:1.65;opacity:.9;margin-top:14px">No sunlight has ever reached here. Most animals carry their own lamps, and the dark is lit by living light.</div>
      <div style="display:flex;gap:26px;margin-top:20px;font-size:12px" class="mono"><span><b class="aqua">Light</b><br>none</span><span><b class="aqua">Pressure</b><br>101 to 401 atm</span><span><b class="aqua">Temp</b><br>2 to 4 °C</span></div></div>
    {snow(90,1200,760,9)}"""
    return browser(inner)

def guide_desktop():
    names = [("blue-shark", "Blue shark", "Prionace glauca"), ("anglerfish", "Anglerfish", "Melanocetus johnsonii"), ("dumbo-octopus", "Dumbo octopus", "Grimpoteuthis"),
             ("clownfish", "Clownfish", "Amphiprion ocellaris"), ("lanternfish", "Lanternfish", "Myctophidae"), ("atolla-jelly", "Atolla jelly", "Atolla wyvillei")]
    cards = "".join(f"""<div class="glass" style="padding:14px;height:228px"><div style="height:124px;display:grid;place-items:center"><img src="{C(f)}" style="max-width:88%;max-height:116px;filter:drop-shadow(0 8px 12px rgba(0,0,0,.5))"></div>
      <div style="font-size:16px;font-weight:600;margin-top:10px">{n}</div><div class="serif aqua" style="font-style:italic;font-size:17px">{l}</div><div class="mono" style="font-size:9px;margin-top:8px;opacity:.7">Seen ✓ · Read more</div></div>""" for f, n, l in names)
    inner = f"""<div class="abs" style="inset:0;background:linear-gradient(180deg,#06303f,#03080d)"></div>
    <div class="abs" style="left:60px;right:60px;top:28px"><div class="mono brass" style="font-size:11px">Field guide</div><div class="serif" style="font-size:46px;margin-top:4px">Every animal on the way down</div>
    <div style="display:flex;gap:10px;margin:12px 0;font-size:12px"><span class="glass" style="padding:9px 18px;border-radius:99px;width:260px;opacity:.8">Search animals…</span>{"".join(f'<span class="glass" style="padding:9px 14px;border-radius:99px">{t}</span>' for t in ["All","Sunlight","Twilight","Midnight","Abyss","Hadal","Legends"])}</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px">{cards}</div></div>"""
    return browser(inner)

# ---------------------------------------------------------------- phones
def phone(inner, w=360, h=740):
    return f"""<div style="position:relative;width:{w}px;height:{h}px;border-radius:44px;background:#0a141b;border:9px solid #1b2a35;box-shadow:0 30px 70px -20px rgba(0,0,0,.85);overflow:hidden">
    <div class="abs" style="left:50%;top:10px;width:110px;height:26px;margin-left:-55px;background:#05090c;border-radius:99px;z-index:9"></div>{inner}</div>"""

def phones():
    live = f"""<div class="abs" style="inset:0;background:linear-gradient(180deg,#0a4a63,#03080d)"></div>
    <div class="abs" style="left:18px;right:18px;top:64px"><div class="mono aqua" style="font-size:9px">Live data</div><div class="serif" style="font-size:34px;line-height:1.05;margin-top:6px">The sea, right now</div>
    <div style="margin-top:14px;border:1px solid rgba(111,227,212,.45);background:rgba(111,227,212,.1);border-radius:20px;padding:14px">
      <div style="display:flex;flex-wrap:wrap;gap:6px">{"".join(f'<span style="border-radius:99px;padding:5px 9px;font-size:9.5px;border:1px solid {"#6fe3d4" if i==2 else "rgba(255,255,255,.4)"};background:{"#6fe3d4" if i==2 else "rgba(255,255,255,.05)"};color:{"#03212a" if i==2 else "#fff"};font-weight:{700 if i==2 else 400}">{t}</span>' for i,t in enumerate(["North Atlantic","Bay of Bengal","Mariana Trench","Coral Triangle"]))}</div>
      <div class="mono aqua" style="font-size:8.5px;margin-top:14px">● Right now in Mariana Trench</div>
      <div style="display:flex;gap:26px;margin-top:8px"><div><div class="mono" style="font-size:8px;opacity:.75">Surface water</div><div class="serif" style="font-size:31px">28.9 °C</div></div><div><div class="mono" style="font-size:8px;opacity:.75">Wave height</div><div class="serif" style="font-size:31px">1.4 m</div></div></div>
      <div style="font-size:11px;line-height:1.5;opacity:.92;margin-top:10px">The Challenger Deep is about 10,935 m down, the deepest known point of the ocean.</div>
      <svg viewBox="0 0 320 150" style="width:100%;margin-top:12px"><g stroke="#fff" stroke-opacity=".12"><path d="M8 12V128M82 12V128M148 12V128M220 12V128M312 12V128"/></g>
      <path d="M8 30C40 80 90 118 312 126" stroke="#6fe3d4" stroke-width="2" fill="none"/><path d="M8 126C120 118 220 80 312 14" stroke="#e8c27a" stroke-width="2" fill="none"/>
      <g transform="translate(150 0)"><path d="M0 12V128" stroke="#fff" stroke-dasharray="3 3"/><text x="5" y="20" fill="#fff" font-size="9">You are here</text></g></svg>
      <div style="font-size:9.5px;opacity:.85;display:flex;gap:14px"><span class="aqua">━ Temperature</span><span class="brass">━ Pressure</span></div></div>
    <div class="glass" style="margin-top:14px;padding:14px"><div class="mono brass" style="font-size:8.5px">Your dive log</div><div class="serif" style="font-size:22px;margin-top:4px">7 of 13 badges</div>
    <div style="display:flex;gap:7px;margin-top:10px">{"".join(f'<span style="width:30px;height:30px;border-radius:50%;border:2px solid {"#6fe3d4" if i<7 else "rgba(255,255,255,.3)"};background:{"#0f3a4d" if i<7 else "transparent"}"></span>' for i in range(10))}</div>
    <div style="margin-top:12px;display:inline-block;border-radius:99px;background:#6fe3d4;color:#03212a;font-weight:700;font-size:11px;padding:9px 14px">Download my certificate</div></div></div>"""
    dive = f"""<div class="abs" style="inset:0;background:url({F['reef']}) center/cover"></div><div class="abs" style="inset:0;background:radial-gradient(circle at 50% 52%,rgba(1,6,10,0) 22%,rgba(1,6,10,.82) 80%)"></div>
    <img class="fish" src="{URL('public/images/rides/submarine.webp')}" style="left:70px;top:290px;width:230px">
    <img class="fish" src="{C('blue-tang')}" style="left:230px;top:200px;width:90px"><img class="fish" src="{C('emperor-angelfish')}" style="left:36px;top:430px;width:100px">
    <div class="abs glass mono" style="left:14px;bottom:20px;width:190px;padding:10px;font-size:8.5px"><div style="display:flex;justify-content:space-between"><span>Air</span><span style="width:80px;height:6px;border-radius:9px;background:rgba(255,255,255,.2);margin-top:3px"><i style="display:block;width:72%;height:100%;background:#6fe3d4;border-radius:9px"></i></span></div><div style="margin-top:7px">62 m · 7 atm</div></div>
    <div class="abs" style="right:12px;top:70px;display:flex;flex-direction:column;gap:10px">{"".join(f'<span style="width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.6);background:rgba(255,255,255,.1);display:grid;place-items:center;font-size:14px">{s}</span>' for s in ["⚡","🔊","文"])}</div>"""
    guide = f"""<div class="abs" style="inset:0;background:url({F['twilight']}) center/cover"></div><div class="abs" style="inset:0;background:linear-gradient(180deg,rgba(2,12,20,.2),rgba(2,12,20,.7))"></div>
    <img class="fish" src="{C('hatchetfish')}" style="left:160px;top:150px;width:150px"><img class="fish" src="{C('lanternfish')}" style="left:30px;top:250px;width:140px">
    <div class="abs glass" style="left:16px;right:16px;bottom:24px;padding:16px"><div class="mono aqua" style="font-size:8.5px">Guided dive · 3 of 5 · Twilight</div><div class="serif" style="font-size:26px;line-height:1.1;margin-top:6px">Where the light runs out</div><div style="font-size:11.5px;font-style:italic;opacity:.9;margin-top:3px">Animals make their own light here.</div>
    <div style="display:flex;gap:8px;margin-top:12px;align-items:center">{"".join(f'<span style="width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.6);background:rgba(255,255,255,.1);display:grid;place-items:center;font-size:12px">{s}</span>' for s in ["❚❚","⏭","🔊"])}<span style="margin-left:auto;border:1px solid rgba(255,255,255,.5);border-radius:99px;padding:8px 14px;font-size:10px" class="mono">Stop</span></div></div>"""
    return f"""<html><head>{BASE}</head><body style="width:1280px;height:820px;background:linear-gradient(135deg,#0a3b52,#03080d);display:flex;gap:44px;align-items:center;justify-content:center">
    {phone(guide)}{phone(live)}{phone(dive)}</body></html>"""

def certificate():
    return None  # drawn by the site's own code, see below

def certificate_png():
    """The real certificate, drawn by src/lib/certificate.ts in the browser."""
    import os, shutil
    esbuild = os.environ.get("ESBUILD") or shutil.which("esbuild")
    if not esbuild:
        print("esbuild not found: certificate mockup skipped")
        return
    js = TMP / "cert.js"
    subprocess.run([esbuild, str(ROOT / "src/lib/certificate.ts"), "--bundle", "--format=iife", "--global-name=C", f"--outfile={js}", "--log-level=error"], check=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page()
        page.set_content("<canvas id=c></canvas>")
        page.add_script_tag(path=str(js))
        data = page.evaluate("""() => { const c = document.getElementById('c');
          C.drawCertificate(c, {title:'Certificate of Descent', awarded:'Awarded to', name:'Lamia Kajal', deepestLabel:'Deepest milestone', deepest:'Abyss walker',
            animalsLabel:'Animals met', animals:'42 / 85', badgesLabel:'Badges', badges:'9 / 13', date:'23 December 2026', site:'lamina-lamiakajal.vercel.app', dir:'ltr'});
          return c.toDataURL('image/png'); }""")
        import base64
        (OUT / "mockups" / "certificate.png").write_bytes(base64.b64decode(data.split(",")[1]))
        print("wrote certificate.png")
        b.close()

certificate_png()

PAGES = {
    "banner.jpg": (banner(), 1200, 420, 2),
    "mockups/hero-desktop.jpg": (hero_desktop(), 1280, 800, 1.5),
    "mockups/midnight-desktop.jpg": (zone_desktop(), 1280, 800, 1.5),
    "mockups/field-guide-desktop.jpg": (guide_desktop(), 1280, 800, 1.5),
    "mockups/phones.jpg": (phones(), 1280, 820, 1.5),
}

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, (html, w, h, s) in PAGES.items():
        page = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=s)
        f = TMP / "page.html"
        f.write_text(html, encoding="utf8")
        page.goto(f.as_uri())
        page.wait_for_timeout(700)
        page.screenshot(path=str(OUT / name), type="jpeg", quality=86)
        page.close()
        print("wrote", OUT / name)
    b.close()
