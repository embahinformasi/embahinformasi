import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly,butter,lfilter
SR=48000;_,v=wavfile.read('n.wav');v=resample_poly(v/32768.,2,1);N=len(v)
m=np.zeros(N+SR*3);f=np.zeros_like(m);R=np.random.default_rng(3)
hz=lambda n:440*2**((n-69)/12)
def add(b,t,s):
    i=int(t*SR)
    if i<len(b):s=s[:len(b)-i];b[i:i+len(s)]+=s
def note(n,d=1.4,dec=4,harm=((1,1),(2,.25),(3.01,.12))):
    t=np.arange(int(d*SR))/SR
    return sum(a*np.sin(2*np.pi*hz(n)*h*t) for h,a in harm)*np.exp(-dec*t)*np.minimum(1,t/.004)
def music(a,b,root,scale,bpm,kind):
    step=60/bpm/2;t=a;i=0;pat=[0,2,4,2,5,4,2,1]
    while t<b-.2:
        deg=pat[i%8]+(2 if (i//16)%2 else 0);n=root+12*(deg//len(scale))+scale[deg%len(scale)]
        if kind!='sparse' or i%4==0:add(m,t,.16*note(n+12,1.6,3.5))
        if i%4==0:add(m,t,.20*note(root-12+[0,5,3,7][(i//8)%4],1.0,4,((1,1),(2,.4))))
        if kind=='bright' and i%2==1:add(m,t,.08*note(n,0.3,16,((1,1),(3,.3),(5,.2))))
        t+=step;i+=1
MAJ=[0,2,4,7,9];MIN=[0,3,5,7,10];MYS=[0,1,5,7,8]
music(0,16.5,62,MIN,96,'soft');music(16.9,27.6,57,MYS,70,'sparse');music(28,35.3,64,MIN,110,'bright');music(36.8,52.2,57,MYS,72,'sparse')
music(52.8,61,62,MAJ,88,'soft');music(61.4,75.8,60,MIN,76,'soft');music(76.3,85,65,MAJ,104,'bright');music(85.6,93.7,57,MYS,70,'sparse')
music(94.2,103,65,MAJ,66,'soft');music(105.2,111,62,MAJ,104,'bright');music(111.5,116.4,57,MYS,60,'sparse');music(120.2,123.4,57,MYS,60,'sparse')
music(123.6,129.6,67,MAJ,150,'bright');music(130,139.7,65,MAJ,108,'bright')
def whoosh(d=.45):
    n=int(d*SR);x=R.standard_normal(n);b,a=butter(2,[700/24000,4000/24000],'band')
    return lfilter(b,a,x)*np.sin(np.linspace(0,np.pi,n))**2
for t in [5.55,9.8,16.75,19.8,27.95,35.4,44.4,52.7,61.2,69.2,76.15,85.4,94.1,103.4,111.3,123.5,129.9]:add(f,t,.35*whoosh())
for k,t in enumerate([.2,.38,.56,.74,.92]):add(f,t+.75,.3*note(55+k*3,.2,25))
for t,n in [(29.6,43),(37.4,84),(89.8,79),(117.2,88),(117.35,93),(130.1,84)]:add(f,t,.35*note(n,2,2.5,((1,1),(2.76,.3))))
for i in range(7):add(f,120.6+i*.38,.9*note(40-i//3,.15,35)*(1-i*.11))
for i in range(22):add(f,124.3+i*.23,.5*note(45+(i%2)*3,.1,45))
for t in [106,106.7,107.4]:add(f,t,.4*note(50,.15,35,((1,1),(2.7,.6))))
m,f=m[:N],f[:N]
env=np.convolve(np.abs(v),np.ones(4800)/4800,'same');g=np.clip(env/.03,0,1);g=np.convolve(g,np.ones(9600)/9600,'same')
sil=np.ones(N)
for a,b in [(16.3,17.0),(116.3,117.15)]:sil[int(a*SR):int(b*SR)]=.15
out=v+m*.55*(1-.6*g)*sil+f*.30*(1-.5*g)
out/=max(1,np.abs(out).max()/.95)
wavfile.write('mix.wav',SR,(out*32767).astype('int16'))
