# Assemble Narator + Ibu Anti + Embul + Igit + Dudut into one narration timeline (24 kHz); write timeline.json
import json, numpy as np
from scipy.io import wavfile
SR=24000
def rd(k):
    sr,x=wavfile.read(f'voice/{k}.wav'); assert sr==SR; return x.astype(np.float32)/32768
N=rd('n'); E=rd('e'); I=rd('i'); G=rd('g'); D=rd('d')
z=lambda s:np.zeros(int(round(s*SR)),np.float32)
pad=.25
# narrator cut points (middle of long pauses), inserted voices
cuts=dict(A=19.83,B=25.55,C=40.98,D=71.43)
# [start,end) in each source (speech only, trimmed), plus clauses (src time)
IA=(0.03,4.52); IB=(5.12,8.34); EA=(0.02,3.32); EB=(4.03,6.36); DA=(0.03,3.62); DB=(4.44,8.50); GG=(0.02,3.36)
def cut(x,a,b): return x[int(a*SR):int(b*SR)]
# narrator clauses (src time)
NC=[
("n1",0.02,3.96,"Malam demi malam, ada kejadian aneh di rumah Ibu Anti."),
("n2a",4.64,5.52,"Setiap pagi,"),("n2b",5.80,8.04,"pagar rumahnya selalu berpindah tempat!"),
("n3a",8.34,9.21,"Hari pertama,"),("n3b",9.57,11.20,"pagarnya bergeser sedikit."),
("n4a",11.81,12.58,"Hari kedua,"),("n4b",12.81,14.44,"pindah sampai depan pohon."),
("n5",14.99,16.11,"Dan hari ketiga..."),
("n6",16.65,19.39,"Pagar itu malah menutupi jalan masuk rumah!"),
("n7a",20.26,21.48,"Embul yang penasaran"),("n7b",21.73,25.24,"akhirnya mengajak Igit dan Dudut menyelidiki kejadian tersebut."),
("n8",25.85,29.19,"Mereka sepakat berjaga malam untuk menangkap pelakunya."),
("n9a",29.88,30.61,"Tengah malam,"),("n9b",30.89,32.67,"suasana desa sangat sunyi."),
("n10a",33.32,33.96,"Tiba-tiba"),("n10b",34.16,35.23,"terdengar suara..."),
("n11a",36.01,36.71,"KREEEKK..."),("n11b",37.59,38.38,"KREEEKK..."),
("n12",38.62,40.71,"Pagar rumah mulai bergerak sendiri!"),
("n13",41.25,43.78,"Mereka langsung keluar untuk menangkap pelakunya."),
("n14",44.35,46.09,"Tapi saat lampu dinyalakan..."),
("n15",46.46,47.78,"Mereka semua terkejut!"),
("n16a",48.33,49.97,"Ternyata bukan pencuri,"),("n16b",50.17,51.18,"bukan hantu,"),("n16c",51.41,53.17,"apalagi makhluk misterius."),
("n17",53.63,57.19,"Pelakunya adalah seekor kambing besar milik Pak RT!"),
("n18",57.78,63.30,"Kambing itu ternyata sering menggaruk-garukkan badannya ke pagar sampai pagar bergeser."),
("n19a",63.56,64.75,"Lebih parahnya lagi,"),("n19b",65.08,68.71,"kambing itu selalu kembali karena mengira pagar rumah Ibu Anti"),("n19c",69.01,70.97,"adalah tempat garukan pribadinya!"),
("n20",71.89,73.42,"Embul akhirnya punya ide."),
("n21a",74.10,77.30,"Mereka memasang tiang kayu khusus di dekat kandang kambing"),("n21b",77.56,81.03,"agar kambing itu bisa menggaruk badan tanpa merusak pagar."),
("n22",81.80,86.06,"Sejak saat itu, pagar rumah Ibu Anti tidak pernah berpindah lagi."),
("n23",87.31,89.23,"Tapi ada satu masalah baru..."),
("n24",90.03,93.34,"Sekarang kambing Pak RT malah menggaruk tiang listrik!"),
("n25",93.71,97.26,"Aduh... ada-ada saja Desa Konoha!"),
]
VC={ # voice clauses (src time) per piece
'IA':('ibu',IA,[("ia1",0.03,0.55,"Embul!"),("ia2",0.95,2.67,"Ini pagar rumah Ibu pindah lagi!"),("ia3",2.99,4.52,"Siapa sih yang mindahin terus?!")]),
'IB':('ibu',IB,[("ib1",5.12,8.34,"Jadi selama ini kambing Pak RT yang bikin pagar Ibu berantakan?!")]),
'EA':('embul',EA,[("ea1",0.02,0.64,"Tenang, Bu!"),("ea2",0.97,3.32,"Kali ini Embul pasti menemukan pelakunya!")]),
'EB':('embul',EB,[("eb1",4.03,4.21,"Ssst!"),("eb2",4.59,5.06,"Itu dia!"),("eb3",5.36,6.36,"Cepat nyalakan lampunya!")]),
'G':('igit',GG,[("g1",0.02,0.48,"Bul,"),("g2",0.79,3.36,"jangan-jangan ini ulah pencuri pagar!")]),
'DA':('dudut',DA,[("da1",0.03,1.62,"Kalau hantunya mau pagar,"),("da2",1.95,3.62,"kasih saja pagar yang rusak!")]),
'DB':('dudut',DB,[("db1",4.44,5.01,"Lhooo!"),("db2",5.35,6.42,"Cuma kambing?!"),("db3",6.81,8.50,"Kukira monster pagar!")]),
}
SRC={'IA':I,'IB':I,'EA':E,'EB':E,'G':G,'DA':D,'DB':D}
# order: narrator range [a,b) or voice piece
order=[('N',0,cuts['A']),'IA',('N',cuts['A'],cuts['B']),'EA','G','DA',('N',cuts['B'],cuts['C']),'EB',('N',cuts['C'],cuts['D']) ]
# narrator segment between C and D has Dudut2 + Ibu2 inserted at end of n19 (cut D), then rest
order=[('N',0,cuts['A']),'IA',('N',cuts['A'],cuts['B']),'EA','G','DA',('N',cuts['B'],cuts['C']),'EB',('N',cuts['C'],cuts['D']),'DB','IB',('N',cuts['D'],98.0)]
parts=[];t=0.0;cl=[];ofs=[]
first=True
for o in order:
    if not first: parts.append(z(pad)); t+=pad
    first=False
    if isinstance(o,tuple):
        _,a,b=o; seg=N[int(a*SR):int(b*SR)]
        for id,c0,c1,tx in NC:
            if c0>=a-0.01 and c1<=b+0.01: cl.append(dict(id=id,who='N',text=tx,t0=round(t+c0-a,2),t1=round(t+c1-a,2)))
        parts.append(seg); t+=len(seg)/SR
    else:
        who,(a,b),cs=VC[o]; seg=cut(SRC[o],a,b)
        for id,c0,c1,tx in cs: cl.append(dict(id=id,who={'ibu':'I','embul':'E','igit':'G','dudut':'D'}[who],text=tx,t0=round(t+c0-a,2),t1=round(t+c1-a,2)))
        parts.append(seg); t+=len(seg)/SR
tail=4.0
parts.append(z(tail))
out=np.concatenate(parts)
wavfile.write('voice/narasi_full.wav',SR,(np.clip(out,-1,1)*32767).astype(np.int16))
cl.sort(key=lambda c:c['t0'])
json.dump(dict(dur=round(len(out)/SR,2),clauses=cl),open('timeline.json','w'),indent=1,ensure_ascii=False)
print('dur',len(out)/SR)
for c in cl: print(c['id'],c['who'],c['t0'],c['t1'],c['text'][:60])
