"""Mix: user's narration (untouched) + synthesized score + procedural foley -> mix.wav (48k stereo)."""
import sys, json, numpy as np
sys.path.insert(0, '/root/lemo-opuscar')
from core.audio import sfx as S, pluck as P
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfilt
SR = S.SR; DUR = 140.0; N = int(DUR * SR)
ev = json.load(open('events.json'))['ev']
rng = np.random.default_rng(5)

# ---- voice
sr0, v = wavfile.read('voice/narasi_full.wav'); v = v.astype(np.float32)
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
# Pagi 0-26.6, 100bpm
mel = ['E5','G5','C6','G5','E5','D5','G5',None, 'F5','A5','C6','A5','F5','E5','D5',None,
       'E5','G5','C6','E6','D6','C6','G5',None, 'A5','G5','F5','E5','D5','E5','C5',None]
seq('music_box', mel * 3, .3, .3, .62, 1.0, 26.6)
for i, p in enumerate(['C3','G3','C3','G3','F3','C4','F3','C4','C3','G3','A3','E3','F3','G3','C3','G3'] * 3):
    at = .3 + i * .6
    if at < 26.6: note('upright_bass_pizz', p, at, .6, .9)
# Tahan 27-33.3 (single glock notes), silence 33.5-35.2
for at, p in [(27.3,'E5'),(29.0,'F5'),(30.8,'E5'),(32.4,'D5')]: note('kalimba', p, at, .45, .8)
# Panik 35.4-58.0, 132bpm
pan_notes = ['A3','C4','E4','C4','A3','C4','Eb4','C4','A3','B3','D4','F4','E4','C4','B3','A3'] * 7
seq('upright_bass_pizz', pan_notes, 35.4, .2273, .8, 1.0, 58.0, .12)
seq('kalimba', ['A4','E5','A4','E5','C5','E5','C5','E5'] * 13, 35.6, .4545, .5, .7, 58.0, .15)
for at in (52.9, 54.1, 55.3, 56.5): S.add(M, P.pluck('kalimba', 'E6', None, .9), at, 1.1)
# Hening 59-79 (sparse)
for at, p in [(60.0,'A4'),(63.5,'E4'),(66.8,'G4'),(72.2,'D4'),(76.0,'E4')]: note('music_box', p, at, .5 if at < 68 else .35, 1.0)
# Ingatan: reversed, detuned music box 89.6-97.6
tmp = np.zeros((int(9 * SR), 2), np.float32)
for at, p in [(.5,'E5'),(1.9,'G5'),(3.2,'D5'),(4.6,'F5'),(5.9,'C5'),(7.2,'A4')]:
    S.add(tmp, resample_poly(P.pluck('music_box', p, None, .7), 94, 100).astype(np.float32), at, 1.0)
tmp = tmp[::-1]; s0 = int(89.4 * SR); M[s0:s0 + len(tmp)] += tmp[:N - s0] * .9
# Ragu 97.8-106, 84bpm
seq('upright_bass_pizz', ['D3','Eb3','D3','Eb3','F3','E3','D3','Db3','D3','Eb3','D3','Db3'], 97.8, .714, .7, 1.0, 106.0, .2)
# Pilihan 107.4-129 96bpm
arp = ['C4','E4','G4','C5','G4','E4','G4','C5']
for bar in range(9):
    t0 = 107.5 + bar * 2.5; sh = [0,0,2,2,4,4,5,5,7][bar]
    for i, p in enumerate(arp):
        at = t0 + i * .3125
        if at < 129: note('kalimba', P.midi(p) + sh, at, .5 + .03 * bar, .85, .2)
    if t0 < 129: note('upright_bass_pizz', ['C3','C3','D3','D3','E3','E3','F3','F3','G3'][bar], t0, .7, .9)
for at in (121.72, 125.39):
    for p in ('C5','E5','G5','C6'): S.add(M, P.pluck('kalimba', p, None, .95), at, .8)
# Tahan 2: hanging chord 129.3-131.8
S.add(M, P.strum('harp', ['C4','G4','D5','A5'], 3.0, .6, spread=.09), 129.3, 1.0)
# Penutup 132-139.7
for i, ch in enumerate([['C4','E4','G4','C5'],['G3','B3','D4','G4'],['A3','C4','E4','A4'],['F3','A3','C4','F4'],['C4','E4','G4','C5']]):
    S.add(M, P.strum('nylon_guitar', ch, 1.5, .62, spread=.03), 132.0 + i * 1.5, 1.0)
seq('music_box', ['E6','D6','C6','D6','E6','G6','E6','C6'] * 2, 132.2, .3, .6, .8, 138.2)
S.add(M, P.strum('nylon_guitar', ['C3','G3','C4','E4','G4','C5'], 2.5, .65, spread=.04), 138.5, 1.1)
note('music_box', 'C6', 139.1, .6, .9)
M *= .85
M[:] = M * duck[:, None]
M[int(139.85*SR):] *= 0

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
for i in range(int((78.6 - 68.99) / .09)):
    if rng.random() > .12: f(S.click(1.8 + rng.random() * .5), 68.99 + i * .09, .10)
# paper bed (very soft) + clock tick
bed = S.bp(S.noise(DUR), 800, 5000) * .004
for i in range(0, N, SR): pass
bedst = np.stack([bed, bed * .9], 1).astype(np.float32)[:N]
env_bed = np.ones(N, np.float32); env_bed[int(27*SR):int(35*SR)] = .3
F += bedst * env_bed[:, None] * 0
tick = S.step(1.0)
for k in range(0, 140):
    at = k * 1.0 + .5; gain = .05
    if 58.2 <= at <= 59.0 or 79.0 <= at <= 79.9 or 33.5 <= at <= 35.2: gain = .10
    f(tick * (1 if k % 2 == 0 else .75), at, gain)
# keep the foley quiet during narration pauses? duck lightly under voice
F *= (1 - .65 * np.clip(g * 1.6, 0, 1))[:, None]

# ---- sum
mix = V * 1.0 + M * .75 + F * .30
# gentle limiter
mix = S.limit(mix[:, 0], .93)[:, None] * np.ones((1, 2)) if False else mix
for c in (0, 1): mix[:, c] = S.limit(mix[:, c], .93)
wavfile.write('mix.wav', SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print('voice rms %.3f music rms %.3f foley rms %.3f' % tuple(np.sqrt((x**2).mean()) for x in (V, M, F)))
