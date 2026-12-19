import json,re,numpy as np
from scipy.io import wavfile
sr,x=wavfile.read('n.wav');x=x/32768.
hop=240;n=len(x)//hop
db=20*np.log10(np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1))+1e-9);sil=db<-42
idx=np.where(~sil)[0];s0=idx[0]*.01;s1=(idx[-1]+1)*.01
P=[];i=0
while i<n:
    if sil[i]:
        j=i
        while j<n and sil[j]:j+=1
        if (j-i)>=8 and i*.01>s0 and j*.01<s1:P.append((i*.01,j*.01))
        i=j
    else:i+=1
C=json.load(open('c.json'))
def syl(t):return max(1,len(re.findall(r'[aeiou]+',t.lower())))
w=[syl(c['text']) for c in C];K=len(C);M=len(P)
ss=(s1-s0)-sum(b-a for a,b in P);rate=sum(w)/ss
cum=np.zeros(M+2)
def speech(a,b): return (b-a)-sum(q-p for p,q in P if p>=a and q<=b)
INF=1e18;dp=np.full((K,M+1),INF);bp=np.zeros((K,M+1),int)
st=lambda j:s0 if j<0 else P[j][1]
en=lambda j:s1 if j>=M else P[j][0]
S={}
for a in range(-1,M):
    for b in range(a+1,M+1):S[a,b]=speech(st(a),en(b))
for i in range(K):
    e=w[i]/rate;t=C[i]['text'].rstrip('"')[-1]
    for j in range(M+1):
        if (i==K-1)!=(j==M):continue
        bonus=0
        if j<M:
            d=P[j][1]-P[j][0]
            bonus=-3*min(d,1) if t in '.!?:' else (-1.2*min(d,.6) if t==',' else 1.5*d)
        for pj in ([-1] if i==0 else range(j)):
            prev=0 if i==0 else dp[i-1][pj]
            if prev>=INF:continue
            inner=sum(max(0,P[k][1]-P[k][0]-.4)*4 for k in range(pj+1,min(j,M)))
            c=prev+(S[pj,j]-e)**2/max(e,.5)*3+bonus+inner
            if c<dp[i][j]:dp[i][j]=c;bp[i][j]=pj
j=M;path=[M]
for i in range(K-1,0,-1):j=bp[i][j];path.append(j)
path=path[::-1];prev=-1;out=[]
for c,j in zip(C,path):
    a,b=st(prev),en(j);prev=j;out.append(dict(c,t0=round(a,2),t1=round(b,2)))
    print(c['id'],f"{a:.2f}-{b:.2f}",f"{syl(c['text'])/max(.1,b-a):.1f}",c['text'])
json.dump(out,open('al.json','w'),ensure_ascii=False)
print(M,K,len(x)/sr)
