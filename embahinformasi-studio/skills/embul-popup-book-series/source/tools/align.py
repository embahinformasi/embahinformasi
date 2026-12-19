# Align script clauses to pauses in the narration (no ASR available): duration-model DP.
import sys, re, json, numpy as np
from scipy.io import wavfile
wav=sys.argv[1]
sr,x=wavfile.read(wav); x=x.astype(float)/32768.0; x=x.mean(1) if x.ndim>1 else x
hop=int(sr*0.01); n=len(x)//hop
db=20*np.log10(np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1))+1e-9)
thr=-45; sil=db<thr
# speech start/end
idx=np.where(~sil)[0]; s0=idx[0]*0.01; s1=(idx[-1]+1)*0.01
P=[];i=0
while i<n:
    if sil[i]:
        j=i
        while j<n and sil[j]: j+=1
        d=(j-i)*0.01
        if d>=0.2 and i*0.01>s0 and j*0.01<s1: P.append((i*0.01,j*0.01))
        i=j
    else:i+=1
C=json.load(open(sys.argv[2]))   # list of {id,text}
def syl(t):
    t=re.sub(r'[^a-zA-Z ]',' ',t.lower()); return max(1,sum(len(re.findall(r'[aeiou]+',w)) for w in t.split()))
w=np.array([syl(c['text'])+ (0.9 if re.search(r'[,.!?:…]$',c['text']) else 0) *0 for c in C],float)
K=len(C); M=len(P)
# global rate: syllables per second of speech (excluding pauses used)
rate=w.sum()/((s1-s0)-0.55*(K-1)*0.8)
for it in range(4):
    INF=1e18
    dp=np.full((K,M+1),INF); bp=np.zeros((K,M+1),int)
    # segment i spans from start_i to end_i. boundary k = pause index. clause i ends at pause b_i start, next starts at pause b_i end.
    def seg(i,pa,pb): # pa: prev pause idx (-1 start), pb: next pause idx (M = end)
        a=s0 if pa<0 else P[pa][1]; b=s1 if pb>=M else P[pb][0]
        return b-a
    # dp[i][j]: clause i ends at pause j (j=M means end of speech for last)
    for j in range(M+1):
        if i==0: pass
    for i in range(K):
        for j in range(M+1):
            if i==K-1 and j!=M: continue
            if i<K-1 and j==M: continue
            if i==0:
                d=seg(i,-1,j); e=w[i]/rate
                dp[i][j]=(d-e)**2/ max(e,0.5)
            else:
                best=INF;bj=-1
                for pj in range(j):
                    if dp[i-1][pj]>=INF: continue
                    d=seg(i,pj,j); e=w[i]/rate
                    if d<=0.2: continue
                    c=dp[i-1][pj]+(d-e)**2/max(e,0.5)
                    # prefer long pauses at sentence ends, short at commas
                    if j<M:
                        pd=P[j][1]-P[j][0]; end=C[i]['text'].rstrip()[-1]
                        if end in '.!?': c-=1.2*min(pd,1.0)
                        else: c+=0.6*max(0,pd-0.5)
                    if c<best: best=c;bj=pj
                dp[i][j]=best;bp[i][j]=bj
    j=M; path=[M]
    for i in range(K-1,0,-1):
        j=bp[i][j]; path.append(j)
    path=path[::-1]  # path[i]=pause idx at end of clause i
    out=[];prev=-1
    for i in range(K):
        a=s0 if prev<0 else P[prev][1]; b=s1 if path[i]>=M else P[path[i]][0]
        out.append((a,b)); prev=path[i]
    tot=sum(b-a for a,b in out); rate=w.sum()/tot
res=[]
for c,(a,b) in zip(C,out):
    res.append({'id':c['id'],'text':c['text'],'t0':round(a,2),'t1':round(b,2)})
    print(f"{c['id']:>4} {a:6.2f}-{b:6.2f} ({b-a:4.2f}s, {syl(c['text'])/(b-a):4.1f} syl/s)  {c['text']}")
json.dump({'s0':s0,'s1':s1,'clauses':res,'pauses':P},open(sys.argv[3],'w'),indent=1,ensure_ascii=False)
