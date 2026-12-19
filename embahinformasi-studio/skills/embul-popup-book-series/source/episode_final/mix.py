"""Mix: user's narration (untouched) + synthesized score + procedural foley -> mix.wav (48k stereo)."""
import sys, json, numpy as np
sys.path.insert(0, '/root/lemo-opuscar')
from core.audio import sfx as S, pluck as P
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfilt
SR = S.SR; DUR = 178.0; N = int(DUR * SR)
ev = json.load(open('events.json'))['ev']
rng = np.random.default_rng(5)

# ---- voice
sr0, v = wavfile.read('voice/n.wav'); v = v.astype(np.float32)
if v.ndim > 1: v = v.mean(1)
if v.dtype != np.float32 or np.abs(v).max() > 1.5: v = v / 32768.0
voice = resample_poly(v, SR // sr0, 1).astype(np.float32)
V = np.zeros((N, 2), np.float32); n = min(N, len(voice)); V[:n, 0] = voice[:n]; V[:n, 1] = voice[:n]
# voice envelope for ducking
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
# 1 Pagi 0-27.4 (100 bpm): determined music box + pizzicato bass
mel = ['E5','G5','C6','G5','E5','D5','G5',None, 'F5','A5','C6','A5','F5','E5','D5',None,
       'E5','G5','C6','E6','D6','C6','G5',None, 'A5','G5','F5','E5','D5','E5','C5',None]
seq('music_box', mel * 3, .3, .3, .62, 1.0, 27.4)
for i, p in enumerate(['C3','G3','C3','G3','F3','C4','F3','C4','C3','G3','A3','E3','F3','G3','C3','G3'] * 4):
    at = .3 + i * .6
    if at < 27.4: note('upright_bass_pizz', p, at, .6, .9)
# 2 Ingatan 28.4-38.4: reversed, detuned music box
tmp = np.zeros((int(10 * SR), 2), np.float32)
for at, p in [(.5,'E5'),(2.0,'G5'),(3.4,'D5'),(4.9,'F5'),(6.3,'C5'),(7.8,'A4')]:
    S.add(tmp, resample_poly(P.pluck('music_box', p, None, .7), 94, 100).astype(np.float32), at, 1.0)
tmp = tmp[::-1]; s0 = int(28.4 * SR); M[s0:s0 + len(tmp)] += tmp[:N - s0] * .9
# 3 Mencari 39.8-62 (108 bpm): curious pizzicato + kalimba
seq('upright_bass_pizz', ['A3','C4','E4','C4','A3','C4','Eb4','C4','A3','B3','D4','F4','E4','C4','B3','A3'] * 6, 39.9, .2778, .7, 1.0, 62.0, .12)
seq('kalimba', ['A4','E5','A4','E5','C5','E5','C5','E5'] * 10, 40.0, .5556, .45, .7, 62.0, .15)
for at in (49.5, 52.1): S.add(M, P.pluck('kalimba', 'E6', None, .9), at, 1.0)
# 4 Belakang warung 63-74.3: sparse suspense, then silence, then relief
for at, p in [(63.6,'A4'),(66.4,'E4'),(69.0,'G4'),(71.2,'D4'),(73.0,'E4')]: note('music_box', p, at, .45, 1.0)
S.add(M, P.strum('harp', ['C4','G4','D5','A5'], 2.5, .6, spread=.08), 74.55, 1.0)
for at, p in [(77.0,'C5'),(77.6,'E5'),(78.2,'G5')]: note('kalimba', p, at, .5, .8)
seq('upright_bass_pizz', ['C3','G3','C3','G3','F3','C4','F3','C4'], 78.6, .45, .6, .9, 83.0, .2)
# 5 Diam 83.5-87.5: silence, single low notes
note('music_box', 'A3', 83.7, .4, .9); note('music_box', 'E3', 85.6, .35, .9)
# 6 Penjelasan 87.8-99.4 (112 bpm): bouncy pizzicato
seq('upright_bass_pizz', ['D3','A3','D3','A3','G3','D4','G3','D4','A3','E4','A3','E4','D3','A3','D3','A3'] * 3, 87.8, .2679, .8, 1.0, 99.2, .12)
seq('kalimba', ['F5','A5','D6','A5','F5','A5','C6','A5'] * 8, 88.0, .2679, .5, .7, 99.2, .12)
# 7 Kejutan dan tawa 100.8-128 (120 bpm): bright
arp = ['C4','E4','G4','C5','G4','E4','G4','C5']
for bar in range(14):
    t0 = 100.8 + bar * 2.0; shf = [0,0,2,2,4,4,5,5,7,7,5,5,2,0][bar]
    for i, p in enumerate(arp):
        at = t0 + i * .25
        if at < 128.6: note('kalimba', P.midi(p) + shf, at, .5 + .02 * (bar % 4), .85, .2)
    if t0 < 128.6: note('upright_bass_pizz', ['C3','C3','D3','D3','E3','E3','F3','F3','G3','G3','F3','F3','D3','C3'][bar], t0, .7, .9)
for at in (125.0, 125.5): 
    for p in ('C5','E5','G5','C6'): S.add(M, P.pluck('kalimba', p, None, .95), at, .7)
# 8 Hangat 128.8-165 (guitar chords + music box)
chs = [['C4','E4','G4','C5'],['G3','B3','D4','G4'],['A3','C4','E4','A4'],['F3','A3','C4','F4']]
for i in range(int((164.6 - 128.8) / 2.4)):
    S.add(M, P.strum('nylon_guitar', chs[i % 4], 2.2, .55, spread=.03), 128.8 + i * 2.4, 1.0)
seq('music_box', ['E5','D5','C5','D5','E5','G5','E5','C5'] * 12, 129.5, .6, .45, .7, 164.5)
# 9 Penutup 165.9-177.6
for i, ch in enumerate([['C4','E4','G4','C5'],['G3','B3','D4','G4'],['A3','C4','E4','A4'],['F3','A3','C4','F4'],['C4','E4','G4','C5']]):
    S.add(M, P.strum('nylon_guitar', ch, 2.0, .62, spread=.03), 165.9 + i * 2.2, 1.0)
seq('music_box', ['E6','D6','C6','D6','E6','G6','E6','C6'] * 2, 166.2, .35, .6, .8, 176.5)
S.add(M, P.strum('nylon_guitar', ['C3','G3','C4','E4','G4','C5'], 2.5, .65, spread=.04), 176.8, 1.1)
note('music_box', 'C6', 177.2, .6, .9)
M *= .85
M[:] = M * duck[:, None]
M[int(177.9*SR):] *= 0

# ---- foley
F = np.zeros((N, 2), np.float32)
def f(x, at, gain=1.0, pan=0.0): S.add(F, x.astype(np.float32), at, gain, pan)
for e in ev:
    t, ty = e['t'], e['type']; d = e.get('d', .4)
    if ty == 'creak': f(S.creak(), t, .5); f(S.creak(), t + .5, .4)
    elif ty == 'thump': f(S.thump(1, 60), t, .8)
    elif ty == 'pop': f(S.pop(), t, .5); f(S.clack(.9), t + .05, .35)
    elif ty == 'page': f(S.whoosh(max(.3, d), 1.0), t, .55); f(S.clack(.6), t + d * .9, .25)
    elif ty == 'tab': f(S.whoosh(max(.3, d), 1.0), t, .22); [f(S.click(.8 + .1 * i), t + i * d / 6, .18) for i in range(6)]
    elif ty in ('tap', 'tap2'): f(S.clack(1.2), t, .45)
    elif ty == 'drop': f(S.clack(.8), t, .6); f(S.thump(.8, 90), t, .4)
    elif ty == 'ding': f(S.ding(), t, .45)
    elif ty == 'swish': f(S.whoosh(.25, 1.0), t, .5)
    elif ty == 'snap': f(S.click(.9), t, .8); f(S.clack(.7), t + .02, .5)
    elif ty == 'bang': f(S.thump(1, 85), t, .85); f(S.clack(.6), t, .5)
    elif ty == 'tink': f(S.ding(), t, .22)
    elif ty == 'note': pass
    elif ty == 'signdrop': f(S.thump(1, 75), t, .7); f(S.clack(.7), t, .5); f(S.ding(), t + .02, .18)
    elif ty == 'bell': f(S.ding(), t, .5); f(S.ding(), t + .35, .35)
    elif ty == 'pop2': f(S.pop(), t, .5)
    elif ty == 'blipstart': pass
# no tick
# keep the foley quiet during narration pauses? duck lightly under voice
F *= (1 - .65 * np.clip(g * 1.6, 0, 1))[:, None]

# ---- sum
mix = V * 1.0 + M * .75 + F * .30
# gentle limiter
mix = S.limit(mix[:, 0], .93)[:, None] * np.ones((1, 2)) if False else mix
for c in (0, 1): mix[:, c] = S.limit(mix[:, c], .93)
wavfile.write('mix.wav', SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('voice rms %.3f music rms %.3f foley rms %.3f' % tuple(np.sqrt((x**2).mean()) for x in (V, M, F)))
