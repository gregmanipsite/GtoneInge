import cv2,numpy as np,sys
c=cv2.VideoCapture(sys.argv[1]); fr=[]
for i in range(0,2960,37):
    c.set(1,i); ok,f=c.read()
    if ok: fr.append(f)
a=np.stack(fr); p=np.percentile(a.min(-1),12,axis=0).astype(np.uint8); m=np.median(a,axis=0).astype(np.uint8)
mask=np.zeros(p.shape,np.uint8)
def box(x0,y0,x1,y1,blur,th,grow):
    r=p[y0:y1,x0:x1].astype(np.float32); d=r-cv2.medianBlur(p,blur)[y0:y1,x0:x1]
    mm=(d>th).astype(np.uint8)*255; mask[y0:y1,x0:x1]=cv2.dilate(mm,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(grow,grow)))
box(70,695,505,745,51,28,13); box(185,745,345,785,51,28,13); box(30,115,145,155,41,18,11)
cv2.ellipse(mask,(367,765),(21,21),0,0,360,255,-1); cv2.ellipse(mask,(165,137),(21,23),0,0,360,255,-1)
cv2.imwrite('mask.png',mask)
out=[]
for i in (0,20,40,65):
    f=fr[i]; out.append(cv2.inpaint(f,mask,5,cv2.INPAINT_TELEA))
cv2.imwrite('mcheck.png',np.hstack([cv2.cvtColor(mask,cv2.COLOR_GRAY2BGR)]+out))
