import os,librosa,numpy as np,json
y,sr=librosa.load('edit.wav',sr=44100); S=librosa.feature.melspectrogram(y=y,sr=sr,n_fft=4096,hop_length=1470,n_mels=36,fmin=70,fmax=7000)
d=librosa.power_to_db(S,ref=np.percentile(S,99)); v=np.clip((d+38)/38,0,1); v=(v-v.min(1,keepdims=True)*.6)
for i in range(1,v.shape[1]): v[:,i]=np.maximum(v[:,i],v[:,i-1]*.72)
json.dump(np.round(np.clip(v.T,0,1)[:1368],2).tolist(),open(os.path.join(os.environ['OLIVIER_VIDEO'],'src/olivier/spec.json'),'w'),separators=(',',':')); print(v.shape)
