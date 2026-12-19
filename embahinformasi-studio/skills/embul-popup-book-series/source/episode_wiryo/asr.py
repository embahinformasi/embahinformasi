import sherpa_onnx,json,numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
sr,x=wavfile.read('n.wav');x=(x/32768.).astype('float32')
P=[(5.21,.66),(9.37,.81),(16.33,.83),(19.35,.87),(21.6,.64),(24.69,.62),(27.29,1.22),(34.8,1.11),(36.75,.54),(41.22,.54),(43.81,1.01),(46.97,.55),(52.14,.96),(56.03,.72),(60.6,1.02),(68.69,.78),(75.55,1.11),(84.83,1.02),(91.19,.62),(93.52,.98),(96.46,.8),(102.92,.9),(104.68,.75),(110.81,.93),(116.2,.74),(120.1,.46),(129.24,1.07)]
B=[0]+[a+d/2 for a,d in P]+[len(x)/sr]
d='sherpa-onnx-whisper-small/small-'
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',language='id',num_threads=1)
for a,b in zip(B,B[1:]):
    s=r.create_stream();s.accept_waveform(16000,resample_poly(x[int(a*sr):int(b*sr)],2,3).astype('float32'));r.decode_stream(s)
    print(f"{a:.2f}-{b:.2f}",s.result.text,flush=True)
