# Assemble Narator + Ibu Anti + Embul into one narration timeline (24 kHz) and write timeline json.
import json, numpy as np
from scipy.io import wavfile
SR=24000
def rd(p):
    sr,x=wavfile.read(p); assert sr==SR; return x.astype(np.float32)/32768
N=rd('voice/n.wav'); E=rd('voice/e.wav'); I=rd('voice/i.wav')
tn=json.load(open('tn.json')); te=json.load(open('te.json')); ti=json.load(open('ti.json'))
Cn={c['id']:dict(c) for c in tn['clauses']}
# manual fix of the dramatic stretch n14-n16 (see notes): B=n14+n15, C+D=n16
B0,B1=47.05,51.96; mid=B0+(B1-B0)*14/25
Cn['n14'].update(t0=B0,t1=round(mid,2)); Cn['n15'].update(t0=round(mid+.1,2),t1=B1); Cn['n16'].update(t0=52.75,t1=58.24)
cut1=68.6; cut2=74.6; pad=.25
seg1=N[:int(cut1*SR)]; seg2=N[int(cut1*SR):int(cut2*SR)]; seg3=N[int(cut2*SR):]
z=lambda s:np.zeros(int(s*SR),np.float32)
parts=[seg1,z(pad),I,z(pad),seg2,z(pad),E,z(pad),seg3]
out=np.concatenate(parts)
tail=z(max(0,140.0-len(out)/SR))
out=np.concatenate([out,tail])
wavfile.write('voice/narasi_full.wav',SR,(np.clip(out,-1,1)*32767).astype(np.int16))
oI=cut1+pad; d1=oI+len(I)/SR+pad-cut1       # narrator t>=cut1 shifts by d1
oE=cut2+d1+pad; d2=oE+len(E)/SR+pad-cut2    # narrator t>=cut2 shifts by d2
def sh(t): return t if t<cut1 else (t+d1 if t<cut2 else t+d2)
cl=[]
for k,c in Cn.items():
    n=int(k[1:]); d=0 if c['t0']<cut1 else (d1 if c['t0']<cut2 else d2)
    cl.append(dict(id=k,who='N',text=c['text'],t0=round(c['t0']+d,2),t1=round(c['t1']+d,2)))
for c in ti['clauses']: cl.append(dict(id=c['id'],who='I',text=c['text'],t0=round(c['t0']+oI,2),t1=round(c['t1']+oI,2)))
for c in te['clauses']: cl.append(dict(id=c['id'],who='E',text=c['text'],t0=round(c['t0']+oE,2),t1=round(c['t1']+oE,2)))
cl.sort(key=lambda c:c['t0'])
json.dump(dict(dur=round(len(out)/SR,2),oI=oI,oE=oE,d1=d1,d2=d2,clauses=cl),open('timeline.json','w'),indent=1,ensure_ascii=False)
print('dur',len(out)/SR,'oI',oI,'oE',oE,'d1',d1,'d2',d2)
for c in cl: print(c['id'],c['who'],c['t0'],c['t1'],c['text'][:50])
