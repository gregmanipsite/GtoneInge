# Edit audio: pass 2 [79.61,95.10) then pass 1 [33.66,61.05): same bar position (lag 61.440 s)
import os, numpy as np, soundfile as sf, subprocess
from scipy.signal import fftconvolve
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',os.environ['RUSH'],'-ar','48000','-ac','2','st.wav'],check=True)
x,sr=sf.read('st.wav'); S0,CUT,LAG,END,OUT=79.61,95.10,61.44,61.05,3.2
i=lambda t:int(round(t*sr)); xf=i(.06)
a=x[i(S0):i(CUT)+xf].copy(); b=x[i(CUT-LAG):i(END)].copy()
r=np.linspace(0,np.pi/2,xf)[:,None]
body=np.concatenate([a[:-xf],a[-xf:]*np.cos(r)+b[:xf]*np.sin(r),b[xf:]])
f=i(.004); body[:f]*=np.linspace(0,1,f)[:,None]
n=len(body); out=np.zeros((n+i(OUT),2)); out[:n]=body
# end: quick fade, then a room tail made from the last second (the song is cut, not finished)
k=i(.18); out[n-k:n]*=np.linspace(1,0,k)[:,None]**.7
rng=np.random.default_rng(3); L=i(2.4); ir=rng.normal(size=(L,2))*np.exp(-np.arange(L)/sr/.42)[:,None]
last=x[i(END-.75):i(END)]*np.hanning(i(END)-i(END-.75))[:,None]
wet=np.stack([fftconvolve(last[:,c],ir[:,c]) for c in (0,1)],1); wet*=np.abs(last).max()*.32/np.abs(wet).max()
p=n-i(.75); m=min(len(wet),len(out)-p); out[p:p+m]+=wet[:m]
sf.write('edit_raw.wav',out,sr,subtype='FLOAT'); print('body',n/sr,'total',len(out)/sr,'splice',CUT-S0)
subprocess.run('ffmpeg -loglevel error -y -i edit_raw.wav -af "highpass=f=60,volume=11.4dB,alimiter=limit=0.78:attack=3:release=60:level=false:latency=1" -ar 48000 -c:a pcm_s16le edit.wav',shell=True,check=True)
