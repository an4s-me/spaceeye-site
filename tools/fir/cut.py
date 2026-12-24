"""Cuts the fir boughs drawn by ChatGPT (magenta sheets a-d.jpg) into small transparent WebP sprites -> src/art/firs.ts"""
import cv2, numpy as np, base64, io, json, sys
from PIL import Image
# name, sheet, x range, root point (where the bough leaves the trunk), output width
S = [('c0','a',(0,769),(408,96),300),('c1','c',(0,769),(399,96),300),('l0','c',(769,1538),(1450,176),300),('l1','b',(0,769),(712,200),300)]
# loose snow lifted off the two snowy boughs: name, sheet, x range, which piece by size, output width
N = [('n0','d',(769,1538),0,190),('n1','d',(769,1538),1,120)]
out, meta, prev = {}, {}, []
for n, sh, (x0,x1), (rx,ry), W in S:
    im = cv2.cvtColor(cv2.imread(sh+'.jpg'), cv2.COLOR_BGR2RGB)[:, x0:x1].astype(np.float32)
    R,G,B = im[...,0],im[...,1],im[...,2]
    a = 1-np.clip((np.minimum(R,B)-G+4)/236,0,1)
    a = np.clip((a-.46)/.46,0,1)
    k = np.maximum(a,.12)
    F = np.stack([(R-(1-k)*255)/k, G/k, (B-(1-k)*255)/k],-1); F=np.where(a[...,None]>.985,im,F); F=np.clip(F,0,255)
    g=F[...,1]; lum=g>168; snow=(F[...,0]>150)&(F[...,2]>150)
    F[...,0]=np.where(snow,np.minimum(F[...,0],g+3),np.minimum(F[...,0],g*.92)); F[...,2]=np.where(snow,np.minimum(F[...,2],g+22),np.minimum(F[...,2],g*.9))
    # keep only the biggest piece
    c,l,st,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8)); big=1+np.argmax(st[1:,4]); keep=cv2.dilate((l==big).astype(np.uint8),np.ones((3,3)))
    a*=keep
    # bleed colour outwards so scaled edges stay green
    hard=(a>.9).astype(np.uint8); fill=cv2.inpaint(F.astype(np.uint8),((a<=.75)&(cv2.dilate(hard,np.ones((9,9)))>0)).astype(np.uint8),3,cv2.INPAINT_TELEA).astype(np.float32); F=np.where((a>.75)[...,None],F,fill)
    ys,xs=np.where(a>.05); X0,X1,Y0,Y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    rgba=np.dstack([F*a[...,None],a*255])[Y0:Y1,X0:X1]; s=W/(X1-X0); H=round((Y1-Y0)*s)
    m=cv2.resize(rgba,(W,H),interpolation=cv2.INTER_AREA); al=np.maximum(m[...,3:]/255,1e-3); m=np.dstack([np.clip(m[...,:3]/al,0,255),m[...,3]]).round().astype(np.uint8); m[m[...,3]==0]=0
    p=Image.fromarray(m,'RGBA'); b=io.BytesIO(); p.save(b,'WEBP',quality=82,alpha_quality=80,method=6)
    # flat shadow shape, small and soft
    q=cv2.resize(m[...,3],(W//4,H//4),interpolation=cv2.INTER_AREA); sil=np.zeros((*q.shape,4),np.uint8); sil[...,:3]=(9,48,52); sil[...,3]=cv2.GaussianBlur(q,(0,0),.7); d=io.BytesIO(); Image.fromarray(sil,'RGBA').save(d,'WEBP',quality=60,alpha_quality=60,method=6)
    meta[n]=[W,H,round((rx-x0-X0)*s),round((ry-Y0)*s)]; out[n]=(b.getvalue(),d.getvalue()); prev.append(p); print(n,meta[n],len(b.getvalue()),len(d.getvalue()))
for n, sh, (x0,x1), pick, W in N:
    im = cv2.cvtColor(cv2.imread(sh+'.jpg'), cv2.COLOR_BGR2RGB)[:, x0:x1].astype(np.float32); lo=im.min(-1); hi=im.max(-1)
    m=((lo>118)&(hi-lo<74)&(im[...,1]>im[...,0]-14)).astype(np.uint8); m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5))),cv2.MORPH_CLOSE,np.ones((9,9)))
    c,l,st,_=cv2.connectedComponentsWithStats(m); b=1+np.argsort(-st[1:,4])[pick]; m=cv2.erode((l==b).astype(np.uint8),np.ones((5,5))); a=np.clip(cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6)*1.5-.25,0,1)
    F=cv2.inpaint(im.astype(np.uint8),((cv2.dilate(m,np.ones((13,13)))-cv2.erode(m,np.ones((3,3))))>0).astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32)
    F=cv2.GaussianBlur(F,(0,0),1.1); F=np.clip((F-150)*1.12+160,0,255); ys,xs=np.where(a>.05); X0,X1,Y0,Y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; H=round((Y1-Y0)*W/(X1-X0))
    q=cv2.resize(np.dstack([F*a[...,None],a*255])[Y0:Y1,X0:X1],(W,H),interpolation=cv2.INTER_AREA); al=np.maximum(q[...,3:]/255,1e-3); q=np.dstack([np.clip(q[...,:3]/al,0,255),q[...,3]]).round().astype(np.uint8); q[q[...,3]==0]=0
    p=Image.fromarray(q,'RGBA'); b=io.BytesIO(); p.save(b,'WEBP',quality=80,alpha_quality=80,method=6)
    z=cv2.resize(q[...,3],(W//4,H//4),interpolation=cv2.INTER_AREA); sil=np.zeros((*z.shape,4),np.uint8); sil[...,:3]=(9,48,52); sil[...,3]=cv2.GaussianBlur(z,(0,0),.9); d=io.BytesIO(); Image.fromarray(sil,'RGBA').save(d,'WEBP',quality=60,alpha_quality=60,method=6)
    meta[n]=[W,H,W//2,H//2]; out[n]=(b.getvalue(),d.getvalue()); prev.append(p); print(n,meta[n],len(b.getvalue()))
u=lambda b:'data:image/webp;base64,'+base64.b64encode(b).decode()
open('../../src/art/firs.ts','w').write('/** Fir boughs painted with ChatGPT, cut by tools/fir/cut.py. [width, height, rootX, rootY] */\nexport const FIR = '+json.dumps(meta)+' as const\nexport const FIR_DEFS = `'+''.join(f'<image id="fir_{n}" width="{meta[n][0]}" height="{meta[n][1]}" href="{u(a)}"/><image id="fir_{n}_d" width="{meta[n][0]}" height="{meta[n][1]}" preserveAspectRatio="none" href="{u(d)}"/>' for n,(a,d) in out.items())+'`\n')
bg=Image.new('RGB',(960,840),(200,225,236))
for i,p in enumerate(prev): bg.paste(p,(10+(i%3)*318,10+(i//3)*320),p)
bg.save('/tmp/proof/firs.png')
