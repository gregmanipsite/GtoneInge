# erase burnt-in text + matte; writes clean frames + alpha as lossless-ish mp4
import cv2,numpy as np,onnxruntime as o,sys,subprocess
src,a,b,tag=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
so=o.SessionOptions(); so.intra_op_num_threads=2
s=o.InferenceSession('rvm/rvm.onnx',so); r=[np.zeros((1,1,1,1),np.float32)]*4
m=cv2.imread('mask.png',0); m=cv2.dilate(m,np.ones((5,5),np.uint8))
def w(name,pix): return subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt',pix,'-s','576x1024','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','10','-g','15','-pix_fmt','yuv420p',name],stdin=subprocess.PIPE)
p1,p2=w(f'clean_{tag}.mp4','bgr24'),w(f'alpha_{tag}.mp4','gray')
rd=subprocess.Popen(['ffmpeg','-loglevel','error','-ss',str(a/30),'-i',src,'-frames:v',str(b-a),'-r','30','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
n=0
while True:
    d=rd.stdout.read(576*1024*3)
    if len(d)<576*1024*3: break
    f=np.frombuffer(d,np.uint8).reshape(1024,576,3)
    g=cv2.inpaint(f,m,4,cv2.INPAINT_TELEA)
    # soften the patched wall area (title) so no smear shows
    x=g[100:175,20:200]; mm=cv2.GaussianBlur(m[100:175,20:200],(15,15),0)[...,None]/255.; 
    g[100:175,20:200]=(x*(1-mm)+cv2.GaussianBlur(x,(31,31),0)*mm).astype(np.uint8)
    t=cv2.cvtColor(g,cv2.COLOR_BGR2RGB).transpose(2,0,1)[None].astype(np.float32)/255
    _,al,*r=s.run(None,{'src':t,'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':np.array([.5],np.float32)})
    p1.stdin.write(g.tobytes()); p2.stdin.write((al[0,0]*255).astype(np.uint8).tobytes()); n+=1
for p in(p1,p2): p.stdin.close(); p.wait()
print(tag,n)
