import cv2,numpy as np,sys,json
from multiprocessing import Pool
import os
P=os.path.join(os.environ['OLIVIER_VIDEO'],'public/assets/olivier/'); N=1287
cv2.setNumThreads(1)
def src(f):
    t=f/30
    return ('B',round((79.61+t)*30)-2385) if t<15.49 else ('A',round((33.66+t-15.49)*30)-990)
K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))
M=cv2.imread('mask.png',0); M=cv2.dilate(M,np.ones((9,9),np.uint8)); M[:600]=0
M=cv2.resize(M[34:994,18:558][:,::-1],(1080,1920)); M=(cv2.GaussianBlur(cv2.morphologyEx(M,cv2.MORPH_CLOSE,np.ones((41,41),np.uint8)),(0,0),9)/255.)[1240:1600,:,None]
def heal(im):
    # erase the blotches left where the burnt-in caption was: smooth them across, keep vertical shading
    b=im[1240:1600]; sm=cv2.GaussianBlur(cv2.medianBlur(b,41),(0,0),16); im[1240:1600]=(b*(1-M)+sm*M).astype(np.uint8); return im
def job(r):
    caps={}; out=[]
    for f in r:
        tag,i=src(f)
        if tag not in caps:
            c=cv2.VideoCapture(f'clean_{tag}.mp4'); a=cv2.VideoCapture(f'alpha_{tag}.mp4'); c.set(1,i); a.set(1,i); caps[tag]=[c,a,i]
        c,a,_=caps[tag]; ok,im=c.read(); ok2,al=a.read()
        if not(ok and ok2): print('miss',f,tag,i); continue
        im=im[34:994,18:558][:,::-1]; al=al[34:994,18:558,0][:,::-1]
        im=cv2.resize(im,(1080,1920),interpolation=cv2.INTER_LANCZOS4); im=cv2.addWeighted(im,1.55,cv2.GaussianBlur(im,(0,0),2.4),-.55,0); im=heal(im)
        al=cv2.resize(al,(1080,1920),interpolation=cv2.INTER_CUBIC)
        # keep the main body only (no floating specks)
        n,lab,st,_c=cv2.connectedComponentsWithStats((al>90).astype(np.uint8)); 
        keep=np.zeros_like(al); 
        for j in range(1,n):
            if st[j,4]>9000: keep[lab==j]=255
        al=np.minimum(al,cv2.dilate(keep,np.ones((9,9),np.uint8)))
        af=np.clip((al.astype(np.float32)-40)/190,0,1)
        cv2.imwrite(P+f'bg/{f:04d}.jpg',im,[1,90])
        cv2.imwrite(P+f'cut/{f:04d}.webp',np.dstack([im,(af*255).astype(np.uint8)]),[64,84])
        o=cv2.dilate((af>.45).astype(np.uint8)*255,K); o=cv2.GaussianBlur(o,(0,0),1.6).astype(np.float32)/255
        rgb=im*af[...,None]+255*(1-af[...,None])
        cv2.imwrite(P+f'stk/{f:04d}.webp',np.dstack([rgb,np.maximum(o,af)*255]).astype(np.uint8),[64,84])
        ys=np.where((af>.5).sum(1)>30)[0]; top=int(ys[0]); band=(af[top+120:top+420]>.5).any(0); xs=np.where((af[top+60:top+300]>.5).mean(0)>.5)[0]
        out.append((f,int(xs.mean()) if len(xs) else 430,top))
    return out
if __name__=='__main__':
    ch=[range(s,min(s+54,N)) for s in range(0,N,54)]
    with Pool(4) as p: h=sorted(sum(p.map(job,ch,1),[]))
    a=np.array(h,float); k=np.hanning(13); k/=k.sum()
    for c in(1,2): a[:,c]=np.convolve(np.pad(a[:,c],6,'edge'),k,'valid')
    json.dump([[round(x),round(y)] for _,x,y in a],open(os.path.join(os.environ['OLIVIER_VIDEO'],'src/olivier/head.json'),'w')); print(len(h),a[::120].round().tolist())
