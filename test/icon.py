# Draws the Quill Studio logo, a feather curled into a Q, and saves the app icons. Run from the app's folder; needs cairosvg and Pillow.
import re
S=''
import math,cairosvg
from PIL import Image
def pt(c,r,a): a=math.radians(a);return c[0]+r*math.cos(a),c[1]+r*math.sin(a)
def F(P): return ' '.join(f'{x:.1f} {y:.1f}' for x,y in P)
def thin(P,e=.12):
    if len(P)<3:return P
    a,b=P[0],P[-1];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1
    D=[abs(dx*(a[1]-p[1])-dy*(a[0]-p[0]))/l if math.hypot(dx,dy)>1 else math.hypot(p[0]-a[0],p[1]-a[1]) for p in P];k=max(range(len(P)),key=D.__getitem__)
    return [a,b] if D[k]<e else thin(P[:k+1],e)[:-1]+thin(P[k:],e)
def poly(P):
    P=thin(P);return 'M'+F(P[:1])+'L'+F(P[1:])+'Z'
def nrm(P,i):
    a=P[max(0,i-1)];b=P[min(len(P)-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;return dx/l,dy/l
def spine():
    c=(244,236);S=[];N=200
    for i in range(N+1):
        t=i/N;S.append(pt(c,122-20*(1-t)**3*0+8*math.sin(math.pi*t),70-t*328))   # tip low on the right, round the top, to just past the bottom
    e=S[-1];d=nrm(S,N);end=(362,374);c1=(e[0]+d[0]*66,e[1]+d[1]*66);c2=(end[0]-40,end[1]-36);Q=[]
    for i in range(1,61):
        t=i/60;u=1-t;Q.append(tuple(u**3*e[k]+3*u*u*t*c1[k]+3*u*t*t*c2[k]+t**3*end[k] for k in(0,1)))
    return S+Q,N
def nibred(q,w):
    # the point has just come out of the ink
    f=lambda u,m:w*m*((1-u)**3*1.6+3*u*(1-u)**2*1.45+3*u*u*(1-u)*.5);g=lambda u:(1-u)**3*20+3*u*(1-u)**2*40+3*u*u*(1-u)*58+u**3*84
    U=[.62+.38*v/12 for v in range(13)];return poly([q(g(u),f(u,1)) for u in U]+[q(g(u),f(u,-1)) for u in U[::-1]])
def build(cuts=((.24,.6),(.47,.72),(.7,.62)),incuts=((.36,.62),(.6,.66)),bk=((22,7),(15,6)),out=46,inn=52,sw=(5,15),nib=True):
    P,N=spine();n=N+6;O=[];I=[];sp=P[:n]
    prof=lambda t:(math.sin(math.pi*t**.78)**.8*(1-math.exp(-t/.09))**.8) if 0<t<1 else 0
    for i in range(n):
        t=i/(n-1);w=prof(t);d=nrm(P,i);nx,ny=d[1],-d[0];x,y=P[i]
        O.append((x-nx*-out*w,y-ny*-out*w));I.append((x-nx*inn*w,y-ny*inn*w))
    def notch(E,cs,back,gap):
        E=list(E);R=[];j=0;m={}
        for t,dep in cs:
            i=int(t*(n-1));k=i+back          # the slit runs back toward the nib, the way barbs part
            b=(P[k][0]+(E[k][0]-P[k][0])*(1-dep),P[k][1]+(E[k][1]-P[k][1])*(1-dep));m[i]=(b,min(n-1,i+gap))
        i=0
        while i<n:
            R.append(E[i])
            if i in m:
                b,j=m[i];z=E[j];c=((E[i][0]+b[0])/2+(b[0]-sp[i][0])*0,(E[i][1]+b[1])/2)
                # both lips of the slit bow a little, so it reads as parted barbs and not a cut
                mid=E[(i+j)//2+4 if (i+j)//2+4<n else n-1];bow=lambda p,q,f:[(p[0]*(1-u)**2+2*u*(1-u)*((p[0]+q[0])/2*(1-f)+mid[0]*f)+q[0]*u*u,p[1]*(1-u)**2+2*u*(1-u)*((p[1]+q[1])/2*(1-f)+mid[1]*f)+q[1]*u*u) for u in(.25,.5,.75,1)]
                R+=bow(E[i],b,.35)+bow(b,z,.2)[:-1];i=j
            else:i+=1
        return R
    O=notch(O,incuts,*bk[0]);I=notch(I,cuts,*bk[1])
    # shaft: a tapering ribbon, thin at the tip, full at the quill end
    L=[];R=[];a=18;M=len(P)
    for i in range(a,M):
        t=(i-a)/(M-1-a);w=(sw[0]+(sw[1]-sw[0])*t)/2;d=nrm(P,i);L.append((P[i][0]+d[1]*w,P[i][1]-d[0]*w));R.append((P[i][0]-d[1]*w,P[i][1]+d[0]*w))
    e=P[-1];d=nrm(P,M-1);w=sw[1]/2
    q=lambda f,s:(e[0]+d[0]*f+d[1]*s,e[1]+d[1]*f-d[0]*s)
    if nib:
        def bz(a,b,c,d):return [tuple((1-u)**3*a[k]+3*u*(1-u)**2*b[k]+3*u*u*(1-u)*c[k]+u**3*d[k] for k in(0,1)) for u in [v/12 for v in range(13)]]
        z=lambda m:bz(q(0,w*.8*m),q(3,w*1.45*m),q(8,w*1.62*m),q(20,w*1.6*m))+bz(q(20,w*1.6*m),q(40,w*1.45*m),q(58,w*.5*m),q(84,0))
        tip=z(1)+z(-1)[::-1]
    else: tip=[q(14,0)]
    return poly(O+sp[::-1]),poly(I+sp[::-1]),poly(L+tip+R[::-1]),(q(30,0),q(60,0),q(1,w*1.1),q(1,-w*1.1),nibred(q,w))
def svg(bg='#34091a',o='#b3132a',i='#e0485a',s='#f9e6dc',rx=112,scale=1.06,dx=4,dy=6,slit=True,**k):
    a,b,c,z=build(**k)
    g=f'<path d="{a}" fill="{o}"/><path d="{b}" fill="{i}"/><path d="{c}" fill="{s}"/>'
    if slit:g+=f'<path d="{z[4]}" fill="{i}"/><path d="M{F([z[2]])}L{F([z[3]])}" stroke="{bg if bg!="none" else "#34091a"}" stroke-width="4"/>'
    if slit:g+=f'<circle cx="{z[0][0]:.1f}" cy="{z[0][1]:.1f}" r="4.6" fill="{bg if bg!="none" else "#34091a"}"/><path d="M{F([z[0]])}L{F([z[1]])}" stroke="{bg if bg!="none" else "#1f070d"}" stroke-width="3" stroke-linecap="round"/>'
    r=f'<rect width="512" height="512" rx="{rx}" fill="{bg}"/>' if bg!='none' else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{r}<g transform="translate({256+dx} {256+dy}) scale({scale}) translate(-256 -256)">{g}</g></svg>'
def png(s,w):
    import io;return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=s.encode(),output_width=w))).convert('RGBA')
main=svg(rx=0);tab=svg(cuts=(),incuts=(),sw=(18,30),slit=False)
# phones cut icons to a circle, so the home screen one keeps clear of the edge
mask=svg(rx=0,scale=.88,dx=-9,dy=-2)
open(S+'icon.svg','w').write(tab)
def save(s,w,p):
    from PIL import Image
    im=png(s,w*4).resize((w,w),Image.LANCZOS);im.save(p,optimize=True)
save(main,192,S+'icon-192.png');save(main,512,S+'icon-512.png');save(mask,512,S+'icon-mask-512.png')
# the bare mark, printed for index.html
m=svg(bg='none',scale=1,dx=0,dy=0,sw=(8,18))
g=re.search(r'<g .*?>(.*)</g>',m).group(1)
print(f'<svg class="mark" viewBox="74 48 366 392" aria-hidden="true">{g}</svg>')
