import numpy as np, subprocess
from scipy.io import wavfile
sr,v=wavfile.read('voice.wav'); v=v.astype(float)/32768
dur=115.0; N=int(dur*sr); V=np.zeros(N); V[:len(v)]=v
M=np.zeros(N); rng=np.random.default_rng(3)
def note(t,f,d=1.2,a=1.0):
    i=int(t*sr); n=min(int(d*sr),N-i)
    if n<=0: return
    u=np.arange(n)/sr
    M[i:i+n]+=a*(np.sin(2*np.pi*f*u)+.3*np.sin(2*np.pi*3*f*u)*np.exp(-u*8))*np.exp(-u*4)*np.minimum(1,u*200)
F=lambda m:440*2**((m-69)/12)
def part(t0,t1,chords,step,a):
    t=t0;k=0
    while t<t1:
        c=chords[(k//8)%len(chords)]; p=[0,1,2,1,3,2,1,2][k%8]
        note(t,F((c+[c[0]+12])[p]),1.2,a)
        if k%8==0: note(t,F(c[0]-24),2.0,a*.9)
        t+=step;k+=1
maj=[[72,76,79],[69,72,76],[65,69,72],[67,71,74]]; mino=[[69,72,76],[65,69,72],[64,67,71]]
part(0,14.3,mino,.24,.9);part(14.4,28.4,mino,.42,.7);part(28.5,62,maj,.28,1);part(62.2,65.9,mino,.6,.6);part(70.9,83.4,maj,.22,.9);part(83.6,114,maj,.28,1)
for t,f in [(28.7,84),(28.85,88),(29,91),(66.1,60),(66.25,54),(77.8,79),(77.95,84)]: note(t,F(f),1.5,1.6)
M*=.085/np.sqrt(np.mean(M**2))
# water splash foley after the sprayer starts
w=rng.standard_normal(N); w=np.diff(np.convolve(w,np.ones(6)/6,'same'),prepend=0)
t=np.arange(N)/sr; env=np.clip((t-42.9)*3,0,1)*np.clip(48-t,0,1); W=w*env*.06
speech=np.convolve((np.abs(V)>.02).astype(float),np.ones(int(.3*sr))/int(.3*sr),'same') if False else None
from scipy.ndimage import uniform_filter1d
s=np.clip(uniform_filter1d((uniform_filter1d(np.abs(V),int(.05*sr))>.012).astype(float),int(.35*sr))*1.5,0,1)
out=V+M*(.75-.5*s)+W*(1-.65*s)
out*=np.clip((dur-t)/1.0,0,1)
wavfile.write('mix.wav',sr,(np.clip(out,-1,1)*32767).astype(np.int16))
