# Renders the five ocean loops (one per zone) into seamless wav files.
# Usage: python scripts/render-music.py <zone 0-4> out.wav, then encode with ffmpeg (libmp3lame, 80k).
# Needs numpy and scipy.
import numpy as np, sys
from scipy.signal import butter, sosfilt
SR = 32000
rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# (bpm, rest chance, tune level, pad level, bars[(chord, tune[(note,start,len)])], body hz, body gain, drone hz, drone gain, bubble every s, waves)
Z = [
 (60,0,.11,.075,[([48,55,59,64],[(76,0,1.5),(72,1.5,.5),(74,2,1),(71,3,1)]),([45,52,55,60,64],[(69,0,1),(72,1,1),(76,2,1.5),(74,3.5,.5)]),([41,48,52,57,64],[(72,0,1.5),(69,1.5,.5),(67,2,1),(69,3,1)]),([43,50,55,59,64],[(67,0,1),(71,1,1),(74,2,2)])],900,.10,98,0,1.4,.55),
 (52,.1,.095,.075,[([45,52,55,59,64],[(76,0,2),(72,2,1),(71,3,1)]),([41,48,52,57,64],[(69,0,2),(72,2,2)]),([48,55,59,64],[(67,0,1.5),(71,1.5,.5),(72,2,2)]),([40,47,52,55,62],[(71,0,1),(69,1,1),(64,2,2)])],600,.16,82,.03,2.2,.12),
 (44,.3,.085,.08,[([38,45,48,53,60],[(69,0,2),(65,2,2)]),([34,46,50,53,57],[(62,0,2),(65,2,1),(67,3,1)]),([41,48,52,57],[(64,0,3),(60,3,1)]),([36,43,52,59],[(62,0,2),(60,2,2)])],360,.18,65,.05,5,.02),
 (38,.45,.075,.085,[([29,36,41,48,52],[(60,0,4)]),([26,38,45,48,53],[(57,0,2),(53,2,2)]),([34,41,46,50,57],[(62,0,4)]),([36,43,48,53],[(60,0,2),(57,2,2)])],220,.17,52,.07,9,0),
 (32,.6,.06,.09,[([24,31,36,43],[(55,0,4)]),([24,31,36,43],[(48,0,4)]),([22,29,36,41],[(53,0,4)]),([24,31,36,43],[(60,0,4)])],150,.14,41,.08,16,0),
]
CYCLES = 2

def add(buf, t, sig):
    n = len(buf); i = int(t * SR) % n
    idx = (np.arange(len(sig)) + i) % n
    np.add.at(buf, idx, sig)

def env_pad(n, a, r):
    e = np.ones(n); na = int(a*SR); nr = int(r*SR)
    e[:na] = np.linspace(0,1,na)**1.5
    e[-nr:] = np.minimum(e[-nr:], np.linspace(1,0,nr)**1.5)
    return e

def shaped_noise(n, lp_hz):
    spec = rng.normal(size=n//2+1) + 1j*rng.normal(size=n//2+1)
    f = np.fft.rfftfreq(n, 1/SR); f[0] = 1
    spec *= 1/np.sqrt(f) / (1 + (f/lp_hz)**4)
    spec[0] = 0
    x = np.fft.irfft(spec, n); return x / np.abs(x).max()

def reverb(x, seconds, dark):
    n = len(x); ir_n = int(seconds*SR)
    outs = []
    for ch in range(2):
        d = rng.normal(size=ir_n)
        sos = butter(2, dark, fs=SR, output="sos"); d = sosfilt(sos, d)
        d *= (1 - np.arange(ir_n)/ir_n) ** 2.6
        ir = np.zeros(n); ir[:ir_n] = d
        outs.append(np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(ir), n))
    o = np.array(outs); return o / (np.abs(o).max() + 1e-9) * np.abs(x).max() * 1.8

def render(zi):
    bpm, rest, tl, pl, bars, body, bg, dr, dg, bub, waves = Z[zi]
    beat = 60 / bpm; L = beat * 16 * CYCLES; n = int(L * SR)
    t = np.arange(n) / SR
    pad = np.zeros(n); tune = np.zeros(n)
    for c in range(CYCLES):
        for b, (chord, notes) in enumerate(bars):
            t0 = (c*4 + b) * 4 * beat
            dur = 4 * beat + 1.6
            tt = np.arange(int(dur*SR)) / SR
            for m in chord:
                f = hz(m); s = 0
                for det in (-3, 0, 3):
                    s = s + np.sin(2*np.pi*f*2**(det/1200)*tt + rng.uniform(0, 6.28))
                s = s/3 + .25*np.sin(2*np.pi*2*f*tt)
                add(pad, t0, s * env_pad(len(tt), 1.4, 1.6) / len(chord)**.5 * pl)
            for note, st, ln in notes:
                if rng.random() < rest: continue
                f = hz(note); d = 2.2 + ln*.5; tn = np.arange(int(d*SR)) / SR
                s = np.sin(2*np.pi*f*tn) + .3*np.sin(2*np.pi*2*f*tn)*np.exp(-tn*3) + .1*np.sin(2*np.pi*3*f*tn)*np.exp(-tn*5)
                e = np.minimum(1, tn/.012) * np.exp(-tn*1.7)
                add(tune, t0 + st*beat, s*e*tl)
    music = reverb(pad + tune, 3.6, 1800) * .85 + (pad + tune) * .5
    # slow breathing in the pad so the loop never feels static
    music *= 1 + .08*np.sin(2*np.pi*t/ (beat*8))
    bed = shaped_noise(n, body) * bg * .55
    drone = (np.sin(2*np.pi*dr*t) + np.sin(2*np.pi*dr*1.004*t) + .4*np.sin(2*np.pi*dr*2*t)) * dg * .35
    bub_b = np.zeros(n)
    k = 0.0
    while True:
        k += rng.uniform(.6, 1.4) * bub
        if k > L - 1: break
        f = rng.uniform(260, 680); d = .14; tn = np.arange(int(d*SR))/SR
        ph = 2*np.pi*np.cumsum(f*(1 + 2*tn/d*.8)/SR)
        add(bub_b, k, np.sin(ph) * np.exp(-tn*26) * .05)
    wv = np.zeros(n)
    if waves:
        swell = (np.sin(2*np.pi*t/ (L/ (3*CYCLES)) ) * .5 + .5) ** 2
        wv = shaped_noise(n, 700) * swell * waves * .22
    mono = bed + drone + bub_b + wv
    L_, R_ = music[0] + mono, music[1] + mono * .92
    out = np.stack([L_, R_])
    out *= .7 / np.abs(out).max()
    return out

if __name__ == "__main__":
    import wave
    zi = int(sys.argv[1]); o = render(zi)
    pcm = (o.T * 32767).astype("<i2")
    with wave.open(sys.argv[2], "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
