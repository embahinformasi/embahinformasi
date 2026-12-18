"""Mix: user's narration (untouched) + synthesized score + procedural foley -> mix.wav (48k stereo)."""
import sys, json, numpy as np
sys.path.insert(0, '/root/lemo-opuscar')
from core.audio import sfx as S, pluck as P
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfilt
SR = S.SR; DUR = 128.6; N = int(DUR * SR)
ev = json.load(open('events.json'))['ev']
rng = np.random.default_rng(5)

# ---- voice (all five voices already assembled on one timeline, levels untouched)
sr0, v = wavfile.read('voice/narasi_full.wav'); v = v.astype(np.float32)
if v.ndim > 1: v = v.mean(1)
v = v / 32768.0
voice = resample_poly(v, SR // sr0, 1).astype(np.float32)
V = np.zeros((N, 2), np.float32); n = min(N, len(voice)); V[:n, 0] = voice[:n]; V[:n, 1] = voice[:n]
env = np.abs(V[:, 0]); k = int(.12 * SR); env = np.convolve(env, np.ones(k) / k, 'same')
env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
a = np.exp(-1 / (.05 * SR)); r = np.exp(-1 / (.5 * SR)); g = np.zeros(N, np.float32); e = 0.0
for i in range(0, N, 24):
    c = env[i]; e = a * e + (1 - a) * c if c > e else r * e + (1 - r) * c; g[i:i + 24] = e
duck = 1 - .80 * np.clip(g * 1.6, 0, 1)

# ---- music
M = np.zeros((N, 2), np.float32)
def note(inst, p, at, vel=.7, gain=1.0, dur=None, pan=0.0):
    S.add(M, P.pluck(inst, p, dur, vel), at, gain, pan)
def seq(inst, notes, t0, step, vel=.7, gain=1.0, t1=1e9, dur=None):
    for i, p in enumerate(notes):
        at = t0 + i * step
        if at >= t1: break
        if p: note(inst, p, at, vel * (.85 + .15 * (i % 2 == 0)), gain, dur)
# A pagi 0.3-19.2 (100 bpm): curious music box + pizzicato bass
mel = ['E5','G5','C6','G5','E5','D5','G5',None, 'F5','A5','C6','A5','F5','E5','D5',None,
       'E5','G5','C6','E6','D6','C6','G5',None, 'A5','G5','F5','E5','D5','E5','C5',None]
seq('music_box', mel * 2, .3, .3, .62, 1.0, 19.2)
for i, p in enumerate(['C3','G3','C3','G3','F3','C4','F3','C4','C3','G3','A3','E3','F3','G3','C3','G3'] * 3):
    at = .3 + i * .6
    if at < 19.2: note('upright_bass_pizz', p, at, .6, .9)
# B panik + investigators 20.6-41.6 (120 bpm): punchy pizzicato + kalimba
seq('upright_bass_pizz', ['A3','C4','E4','C4','A3','C4','Eb4','C4','A3','B3','D4','F4','E4','C4','B3','A3'] * 6, 20.6, .25, .75, 1.0, 41.6, .12)
seq('kalimba', ['A4','E5','A4','E5','C5','E5','C5','E5'] * 12, 21.0, .5, .45, .7, 41.6, .15)
# C night stakeout 43-62.8: sparse and suspenseful, silence before the creaks
for at, p in [(43.2,'E4'),(45.4,'G4'),(47.4,'B4'),(48.9,'A4'),(50.0,'E4')]: note('music_box', p, at, .42, .9)
for i in range(10): note('upright_bass_pizz', 'E2', 54.9 + i * (.62 - .04 * i), .55 + .03 * i, .9, .3)      # heartbeat while the fence moves
for at, p in [(58.2,'B3'),(59.1,'B3')]: note('music_box', p, at, .4, .8)
seq('upright_bass_pizz', ['E3','E3','G3','E3','A3','E3','B3','E3'] * 4, 60.3, .125, .8, 1.0, 62.7, .08)         # rushing out
# D reveal 63.4-98.3
S.add(M, P.strum('harp', ['C4','G4','D5','A5'], 2.5, .6, spread=.08), 65.5, 1.0)
for at, p in [(67.4,'A4'),(69.2,'F4'),(70.6,'E4')]: note('music_box', p, at, .4, .8)
S.add(M, P.strum('harp', ['C4','E4','G4','C5','E5','G5'], 1.5, .7, spread=.05), 72.65, 1.0)
for bar in range(int((98.3 - 72.8) / 2.0)):                                                              # comic bounce 120 bpm
    t0 = 72.8 + bar * 2.0; shf = [0,0,2,2,5,5,2,0,0,0,2,2,5,5,7,5][bar % 16]
    for i, p in enumerate(['C4','E4','G4','C5','G4','E4','G4','C5']):
        at = t0 + i * .25
        if at < 98.3: note('kalimba', P.midi(p) + shf, at, .5 + .02 * (bar % 4), .7, .2)
    note('upright_bass_pizz', ['C3','C3','D3','D3','F3','F3','D3','C3'][bar % 8], t0, .7, .9); note('upright_bass_pizz', ['G3','G3','A3','A3','C3','C3','G3','G3'][bar % 8], t0 + 1.0, .6, .8)
# E solution 99.6-113.3: warm nylon guitar + music box
chs = [['C4','E4','G4','C5'],['G3','B3','D4','G4'],['A3','C4','E4','A4'],['F3','A3','C4','F4']]
for i in range(int((113.3 - 99.8) / 2.4)): S.add(M, P.strum('nylon_guitar', chs[i % 4], 2.2, .55, spread=.03), 99.8 + i * 2.4, 1.0)
seq('music_box', ['E5','D5','C5','D5','E5','G5','E5','C5'] * 4, 100.5, .6, .45, .7, 113.3)
note('kalimba', 'C6', 99.9, .8, .9); note('kalimba', 'E6', 100.0, .8, .8)
# F new problem + laughter 114.6-124.5: question, then bright bounce
for at, p in [(114.7,'D4'),(115.4,'Eb4')]: note('music_box', p, at, .45, .9)
for bar in range(5):
    t0 = 117.1 + bar * 1.5
    for i, p in enumerate(['G4','B4','D5','G5','D5','B4']):
        at = t0 + i * .25
        if at < 124.5: note('kalimba', p, at, .55, .85, .2)
    if t0 < 124.5: note('upright_bass_pizz', ['G3','D3','G3','D3','C3'][bar], t0, .7, .9)
S.add(M, P.strum('nylon_guitar', ['C3','G3','C4','E4','G4','C5'], 2.5, .65, spread=.04), 124.8, 1.1)
note('music_box', 'C6', 125.6, .6, .9); note('music_box', 'G5', 126.6, .5, .7)
M *= .85
M[:] = M * duck[:, None]
M[int(128.0 * SR):] *= 0

# ---- foley
F = np.zeros((N, 2), np.float32)
def f(x, at, gain=1.0, pan=0.0): S.add(F, x.astype(np.float32), at, gain, pan)
def bleat(dur=.95, f0=340):
    n_ = int(dur * SR); t = np.arange(n_) / SR
    fr = f0 * (1 + .07 * np.sin(2 * np.pi * 5.5 * t)) * (1 - .3 * t / dur)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    x = sum(np.sin(h * ph) / h for h in range(1, 28))
    x = x * (.55 + .45 * np.sin(2 * np.pi * 30 * t))
    b1 = butter(2, [650 / (SR / 2), 1100 / (SR / 2)], 'band', output='sos'); b2 = butter(2, [1700 / (SR / 2), 2700 / (SR / 2)], 'band', output='sos')
    y = sosfilt(b1, x) + .6 * sosfilt(b2, x) + .15 * x
    y *= np.minimum(1, t / .04) * np.minimum(1, (dur - t) / .15)
    return (y / (np.abs(y).max() + 1e-9) * .8).astype(np.float32)
def rub():
    n_ = int(.2 * SR); t = np.arange(n_) / SR
    x = rng.standard_normal(n_); sos = butter(2, [900 / (SR / 2), 3200 / (SR / 2)], 'band', output='sos'); x = sosfilt(sos, x)
    return (x * np.sin(np.pi * t / .2) ** 1.5 * .5).astype(np.float32)
def zap(dur=1.1):
    n_ = int(dur * SR); t = np.arange(n_) / SR
    x = rng.standard_normal(n_) * np.sign(np.sin(2 * np.pi * 110 * t)) + .5 * np.sin(2 * np.pi * 120 * t)
    x = sosfilt(butter(2, 700 / (SR / 2), 'high', output='sos'), x)
    gate = (np.sin(2 * np.pi * 14 * t + 3 * np.sin(2 * np.pi * 3 * t)) > -.2).astype(np.float32)
    return (x * gate * np.exp(-t * 1.5) * .35).astype(np.float32)
for e in ev:
    t, ty = e['t'], e['type']; d = e.get('d', .4)
    if ty == 'creak': f(S.creak(), t, .55); f(S.creak(), t + .45, .4)
    elif ty == 'thump': f(S.thump(1, 60), t, .8)
    elif ty == 'pop': f(S.pop(), t, .5); f(S.clack(.9), t + .05, .35)
    elif ty == 'page': f(S.whoosh(max(.3, d), 1.0), t, .55); f(S.clack(.6), t + d * .9, .25)
    elif ty in ('tap', 'tap2'): f(S.clack(1.2), t, .45)
    elif ty == 'drop': f(S.clack(.8), t, .6); f(S.thump(.8, 90), t, .4)
    elif ty == 'ding': f(S.ding(), t, .45)
    elif ty == 'swish': f(S.whoosh(.25, 1.0), t, .5)
    elif ty == 'snap': f(S.click(.9), t, .8); f(S.clack(.7), t + .02, .5)
    elif ty == 'bang': f(S.thump(1, 85), t, .85); f(S.clack(.6), t, .5)
    elif ty == 'tink': f(S.ding(), t, .22)
    elif ty == 'signdrop': f(S.thump(1, 75), t, .7); f(S.clack(.7), t, .5); f(S.ding(), t + .02, .18)
    elif ty == 'bell': f(S.ding(), t, .5); f(S.ding(), t + .35, .35)
    elif ty == 'pop2': f(S.pop(), t, .5)
    elif ty == 'bleat': f(bleat(.95, 330 + 25 * ((int(t * 10) % 3) - 1)), t, .55)
    elif ty == 'rub': f(rub(), t, .4)
    elif ty == 'zap': f(zap(), t, .55)
# night crickets (spread 2 and the first lit seconds)
for c in range(3):
    ph0 = rng.uniform(0, .6); per = .62 + .05 * c; fr = 4300 + 260 * c
    t_ = 43.0 + ph0
    while t_ < 71.0:
        if not (52.0 < t_ < 56.0):
            for j in range(3):
                n_ = int(.028 * SR); tt = np.arange(n_) / SR
                chirp = (np.sin(2 * np.pi * fr * tt) * np.sin(np.pi * tt / .028)).astype(np.float32) * .05
                f(chirp, t_ + j * .05, .6 if t_ < 63 else .35)
        t_ += per
F *= (1 - .65 * np.clip(g * 1.6, 0, 1))[:, None]

# ---- sum
mix = V * 1.0 + M * .75 + F * .30
for c in (0, 1): mix[:, c] = S.limit(mix[:, c], .93)
wavfile.write('mix.wav', SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('voice rms %.3f music rms %.3f foley rms %.3f' % tuple(np.sqrt((x**2).mean()) for x in (V, M, F)))
