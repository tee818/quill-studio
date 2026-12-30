# Draws the Quill Studio logo, a red plume with a cut nib, and saves the app's icons. Run from the app's folder; needs cairosvg and Pillow.
import math,random,re,io,cairosvg
from PIL import Image
def lerp(a,b,u): return a+(b-a)*u
def mix(c1,c2,u):
    u=max(0,min(1,u));a=[int(c1[i:i+2],16) for i in(1,3,5)];b=[int(c2[i:i+2],16) for i in(1,3,5)]
    return '#'+''.join('%02x'%round(lerp(x,y,u)) for x,y in zip(a,b))
def ramp(cs,u):
    u=max(0,min(.9999,u))*(len(cs)-1);i=int(u);return mix(cs[i],cs[i+1],u-i)
class Spine:
    """smooth curve through points (catmull-rom), sampled evenly by length"""
    def __init__(s,pts,n=600):
        p=[(2*pts[0][0]-pts[1][0],2*pts[0][1]-pts[1][1])]+pts+[(2*pts[-1][0]-pts[-2][0],2*pts[-1][1]-pts[-2][1])]
        q=[]
        for i in range(1,len(p)-2):
            for k in range(200):
                u=k/200;a,b,c,d=p[i-1:i+3]
                q.append(tuple(.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u**3) for j in(0,1)))
        q.append(pts[-1]);L=[0]
        for a,b in zip(q,q[1:]):L.append(L[-1]+math.dist(a,b))
        s.len=L[-1];s.p=[];j=0
        for k in range(n+1):
            w=L[-1]*k/n
            while j<len(L)-2 and L[j+1]<w:j+=1
            u=(w-L[j])/max(1e-9,L[j+1]-L[j]);s.p.append((lerp(q[j][0],q[j+1][0],u),lerp(q[j][1],q[j+1][1],u)))
        s.n=n
    def at(s,t):
        x=max(0,min(1,t))*s.n;i=min(s.n-1,int(x));u=x-i;return lerp(s.p[i][0],s.p[i+1][0],u),lerp(s.p[i][1],s.p[i+1][1],u)
    def ang(s,t):
        a=s.at(max(0,t-.01));b=s.at(min(1,t+.01));return math.atan2(b[1]-a[1],b[0]-a[0])
def blade(p0,a0,a1,L,w,col,op=1):
    """one barb: leaves at angle a0, bends to a1, tapering"""
    x,y=p0;m=(x+math.cos(a0)*L*.5,y+math.sin(a0)*L*.5);e=(m[0]+math.cos(a1)*L*.5,m[1]+math.sin(a1)*L*.5)
    nx,ny=-math.sin(a0)*w/2,math.cos(a0)*w/2
    return '<path d="M%.1f %.1fQ%.1f %.1f %.1f %.1fQ%.1f %.1f %.1f %.1fZ" fill="%s"%s/>'%(x+nx,y+ny,m[0]+nx,m[1]+ny,e[0],e[1],m[0]-nx,m[1]-ny,x-nx,y-ny,col,'' if op==1 else ' opacity="%.2f"'%op)
def feather(sp,wid,v0=.24,cols=None,lite=None,shaft=('#fff1e6','#d99a92'),sw=15,seed=1,n=260,bw=1.0,splits=((),()),down=True,lean=(.62,.95),wl=1,wr=1,nib=True,ink=None,tipcut=60,tuft=.094,downcol='#f7b9b4'):
    r=random.Random(seed);o=[]
    prof=lambda u:(math.sin(math.pi*min(1,u/.42)/2)**.75 if u<.42 else (max(0,1-((u-.42)/.58)**1.45))**.8)
    env=lambda v:0 if v>=1 else max(0,v)**.66*(1-v)**.74/.615
    def barbs(side,over):
        k=wl if side<0 else wr;cc=cols[0 if side<0 else 1]
        for i in range(n):
            u=(i+.5)/n;t=lerp(v0,.992,u);a=sp.ang(t)
            le=lerp(lean[1],lean[0],u**.8)*(1-.74*max(0,(u-.45)/.55)**1.25) # angle from the shaft, closes to the tip
            m=max(.1,le-.1);lo,hi=0,wid*3          # length that lands the tip on the feather's outline
            for _ in range(24):
                L=(lo+hi)/2;v=(t+L*math.cos(m)/sp.len-v0)/(1.045-v0)
                if L*math.sin(m)<wid*k*env(v):lo=L
                else:hi=L
            gap=0
            for c,h in splits[0 if side<0 else 1]:   # a split: barbs either side lean apart
                d=u-c
                if abs(d)<.05: gap+=h*(1-abs(d)/.05)*(1 if d>0 else -1)
                if abs(d)<.02: L*=.86+.14*abs(d)/.02
            L*=1+r.uniform(-.045,.03)*(1 if u>.12 else 3)
            a0=a+side*(le+.12-gap*.45);a1=a+side*(le-.42*min(1,le/.6)-gap*.8)
            shade=.5+.28*math.sin(u*n*.9+side)+r.uniform(-.25,.25)
            c=ramp(cc,.12+.76*u+(shade-.5)*.34)
            w=sp.len*(.992-v0)/n*2.7*bw
            if over:
                if r.random()<.55:continue
                o.append(blade(sp.at(t),a0,a1,L*r.uniform(.6,.97),w*.33,lite if r.random()<.55 else mix(cc[0],'#1a0208',.45),r.uniform(.25,.6)))
            else:o.append(blade(sp.at(t),a0,a1,L,w,c))
    if down:
        for i in range(230):
            u=r.random();side=1 if i%2 else -1;t=lerp(v0-.06,v0+.09,u);a=sp.ang(t)
            L=wid*lerp(.26,.62,u)*r.uniform(.6,1.1);x=[sp.at(t)];b=a+side*r.uniform(.75,1.5);cur=-side*r.uniform(-.03,.13)
            for q in range(9):
                x.append((x[-1][0]+math.cos(b)*L/9,x[-1][1]+math.sin(b)*L/9));b+=cur+r.uniform(-.09,.09)
            o.append('<path d="M'+'L'.join('%.1f %.1f'%z for z in x)+'" fill="none" stroke="%s" stroke-width="%.1f" stroke-linecap="round" stroke-linejoin="round" opacity="%.2f"/>'%(mix(downcol,cols[0][1],r.random()*.8),r.uniform(1.1,2.3),r.uniform(.35,.8)))
    for s in(-1,1):barbs(s,0)
    if lite:
        for s in(-1,1):barbs(s,1)
    for i in range(26):
        u=i/25-.5;t=.975;a=sp.ang(.97);x,y=sp.at(t);c=ramp(cols[0 if u<0 else 1],.86+r.uniform(-.1,.12))
        o.append(blade((x,y),a+u*1.1,a-u*.25,sp.len*tuft*(1-.53*abs(u))*r.uniform(.9,1.05),sp.len*.006*bw*(260/max(60,n))**.3,c))
    # shaft
    A=[];B=[];N=90;t0=0
    for i in range(N+1):
        t=lerp(t0,.985,i/N);x,y=sp.at(t);a=sp.ang(t);w=sw*(1-t)**.8*(1 if t>.02 else 1)/1
        w=max(1.3,w)
        A.append((x-math.sin(a)*w/2,y+math.cos(a)*w/2));B.append((x+math.sin(a)*w/2,y-math.cos(a)*w/2))
    x,y=sp.at(0);a=sp.ang(0)
    # cut quill point
    ti=(x-math.cos(a)*tipcut,y-math.sin(a)*tipcut)
    f=lambda P:'L'.join('%.1f %.1f'%z for z in P)
    m=(x-math.cos(a)*tipcut*.35+math.sin(a)*sw*.05,y-math.sin(a)*tipcut*.35-math.cos(a)*sw*.05)
    o.append('<path d="M%.1f %.1fL%sL%sQ%.1f %.1f %.1f %.1fZ" fill="%s"/>'%(ti[0],ti[1],f(A),f(B[::-1]),m[0],m[1],ti[0],ti[1],shaft[0]))
    M=[sp.at(lerp(0,.985,i/N)) for i in range(N+1)]
    o.append('<path d="M%sL%sZ" fill="%s" opacity=".75"/>'%(f(M),f(B[::-1]),shaft[1]))
    s0=(x-math.cos(a)*tipcut*.12,y-math.sin(a)*tipcut*.12)
    o.append('<path d="M%.1f %.1fL%.1f %.1f" stroke="#3a0713" stroke-width="%.1f" stroke-linecap="round"/>'%(ti[0],ti[1],s0[0],s0[1],max(1.6,sw*.12)))
    if ink:
        q=lambda k,z:(x-math.cos(a)*tipcut*k-math.sin(a)*sw*z,y-math.sin(a)*tipcut*k+math.cos(a)*sw*z)
        o.append('<path d="M%.1f %.1fL%.1f %.1fL%.1f %.1fZ" fill="%s"/>'%(*ti,*q(.55,.24),*q(.55,-.2),ink))
    return ''.join(o),ti

RED=(['#8e0f26','#c31c36','#e8485a','#ff8a86'],['#5c0819','#8f1028','#bb1f38','#e0485a'])
LINE=[(180,900),(262,735),(370,560),(520,385),(690,250),(868,170)]
def rich(): return feather(Spine(LINE),275,v0=.16,cols=RED,lite='#ffc1b5',sw=28,n=330,splits=(((.42,.2),(.73,.1)),((.55,.17),)),wl=1.05,wr=.86,tipcut=100,seed=4)[0]
def small(n=64): return feather(Spine(LINE),300,v0=.16,cols=RED,sw=48,n=n,splits=(((.42,.2),(.73,.1)),((.55,.17),)),down=False,wl=1.05,wr=.86,tipcut=100,seed=4)[0]
BD='<defs><radialGradient id="b" cx=".45" cy=".4" r=".8"><stop offset="0" stop-color="#4a0f24"/><stop offset="1" stop-color="#24050f"/></radialGradient></defs>'
def wrap(inner,box='0 0 1024 1024'): return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s</svg>'%(box,inner)
def paint(s,size): return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=s.encode(),output_width=size,output_height=size))).convert('RGBA')
def ring(body):
    """the smallest circle round the feather: where its middle is and how far it reaches"""
    a=paint(wrap(body),256).getchannel('A').load();P=[(x*4+2,y*4+2) for y in range(256) for x in range(256) if a[x,y]>40]
    c=[512.,512.];k=.2
    for i in range(4000):
        f=max(P,key=lambda p:(p[0]-c[0])**2+(p[1]-c[1])**2);c[0]+=(f[0]-c[0])*k;c[1]+=(f[1]-c[1])*k;k*=.997
    return c,max(math.dist(p,c) for p in P)
def tile(body,reach,rx=0,at=None):
    """the feather on its wine tile; reach is how far from the middle it may go, out of 512"""
    (x,y),r=at or ring(body);k=reach/r
    return wrap(BD+'<rect width="1024" height="1024" rx="%d" fill="url(#b)"/><g transform="translate(526 526) scale(%.4f) translate(%.1f %.1f)">%s</g>'%(rx,k,-x,-y,body))
if __name__=='__main__':
    R,S=rich(),small();at=ring(R)
    open('plume.svg','w').write(tile(S,505,224,at))
    paint(tile(R,480,224,at),192).save('plume-192.png',optimize=True);paint(tile(R,480,224,at),512).save('plume-512.png',optimize=True)
    paint(tile(R,480,0,at),180).convert('RGB').save('plume-touch-180.png',optimize=True)
    paint(tile(R,385,0,at),512).convert('RGB').save('plume-mask-512.png',optimize=True) # a phone may cut this one to a circle; what must stay reaches 409
    m=re.sub(r'\d+\.\d+',lambda q:'%d'%round(float(q[0])) if float(q[0])>1 else q[0],small(26))
    print('<svg class="mark" viewBox="60 80 920 920" aria-hidden="true">%s</svg>'%m)
