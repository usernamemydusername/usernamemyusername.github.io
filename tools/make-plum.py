# plum branch for the snow progress margin: tapered dry-brush trunk + twigs, moss dots, outlined blossoms
import math, random
random.seed(11)
def quad(p0,c,p1,n=14):
    return [((1-t)**2*p0[0]+2*(1-t)*t*c[0]+t*t*p1[0], (1-t)**2*p0[1]+2*(1-t)*t*c[1]+t*t*p1[1]) for t in [i/n for i in range(n+1)]]
def build(pts, jitter=5):
    d=f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"; poly=[pts[0]]
    for p0,p1 in zip(pts,pts[1:]):
        c=((p0[0]+p1[0])/2+random.uniform(-jitter,jitter),(p0[1]+p1[1])/2+random.uniform(-jitter,jitter))
        d+=f" Q{c[0]:.1f} {c[1]:.1f} {p1[0]:.1f} {p1[1]:.1f}"; poly+=quad(p0,c,p1)[1:]
    return d, poly
def taper(poly, w0, w1):
    L=[0]
    for a,b in zip(poly,poly[1:]): L.append(L[-1]+math.dist(a,b))
    left=[];right=[]
    for i,p in enumerate(poly):
        a=poly[max(0,i-1)]; b=poly[min(len(poly)-1,i+1)]
        dx,dy=b[0]-a[0],b[1]-a[1]; n=math.hypot(dx,dy) or 1
        s=L[i]/L[-1]; w=(w1+(w0-w1)*(1-s)**0.8)*(1+0.18*math.sin(i*1.7))/2
        nx,ny=-dy/n*w,dx/n*w
        left.append((p[0]+nx,p[1]+ny)); right.append((p[0]-nx,p[1]-ny))
    pts=left+right[::-1]
    return "M"+" L".join(f"{x:.1f} {y:.1f}" for x,y in pts)+"Z", L[-1]
main=[(6,-10),(16,60),(9,138),(27,220),(16,308),(36,396),(23,486),(42,576),(28,666),(46,756),(35,848),(40,905)]
md,mpoly=build(main); mshape,_=taper(mpoly,9,2.2)
specs=[(1,[(16,60),(33,40),(50,44),(58,36)]),(3,[(27,220),(46,196),(62,200)]),(3,[(27,220),(13,246),(3,242)]),
       (4,[(16,308),(33,288),(42,276)]),(5,[(36,396),(56,370),(73,374)]),(6,[(23,486),(9,466),(2,468)]),
       (7,[(42,576),(63,552),(80,556)]),(8,[(28,666),(13,688)]),(9,[(46,756),(66,738),(78,744)]),(10,[(35,848),(56,834),(64,822)])]
twigs=[]
for i,pts in specs:
    d,poly=build(pts,3); shp,_=taper(poly,3.4,.8); twigs.append((main[i][1]/905,d,shp,pts))
# moss dots (苔点) along the trunk near nodes
moss=[]
for (x,y) in main[1:-1]:
    for k in range(random.randint(2,4)):
        moss.append((x+random.uniform(-6,6),y+random.uniform(-10,10),random.uniform(.8,1.7)))
blos=[]
for t,d,shp,pts in twigs:
    ex,ey=pts[-1]; blos.append((ex,ey,t+.02,1.0))
    mx,my=pts[-2]; blos.append((mx+random.uniform(-2,2),my+random.uniform(-7,-3),t+.03,.72))
for (x,y),k in zip(main[2:-1],range(9)):
    if k%2==0: blos.append((x+random.uniform(4,8),y+random.uniform(-4,4),y/905+.02,.85))
buds=[]
for t,d,shp,pts in twigs[::2]:
    ex,ey=pts[-1]; buds.append((ex+random.uniform(3,6),ey+random.uniform(-7,7),t+.035))
O=[]
O.append('<svg class="bk-plum__svg" viewBox="0 0 90 900" aria-hidden="true">')
O.append('<defs>'
 '<filter id="bk-dry" x="-30%" y="-5%" width="160%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.4 .35" numOctaves="2" seed="5" result="n"/>'
 '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.8"/></filter>'
 '<radialGradient id="bk-petal" cx="50%" cy="90%" r="95%"><stop offset="0" stop-color="#f7e2dc"/><stop offset=".4" stop-color="#df6a5f"/><stop offset="1" stop-color="#b8312a"/></radialGradient>'
 '<symbol id="bk-flower" viewBox="-10 -10 20 20" overflow="visible"><g fill="url(#bk-petal)" stroke="#8e241e" stroke-width=".28">'
 + ''.join(f'<path d="M0 -.6 C-3.4 -2 -3.9 -6.6 -1.2 -8.1 C-.4 -8.5 .4 -8.5 1.2 -8.1 C3.9 -6.6 3.4 -2 0 -.6Z" transform="rotate({a})"/>' for a in range(0,360,72))
 + '</g><g stroke="#6e1a15" stroke-width=".3" stroke-linecap="round">'
 + ''.join(f'<line x1="0" y1="0" x2="{3.4*math.cos(math.radians(a)):.2f}" y2="{3.4*math.sin(math.radians(a)):.2f}"/>' for a in range(8,368,30))
 + '</g>' + ''.join(f'<circle cx="{3.6*math.cos(math.radians(a)):.2f}" cy="{3.6*math.sin(math.radians(a)):.2f}" r=".5" fill="#c9952f"/>' for a in range(8,368,30))
 + '<circle r="1.1" fill="#f1dfa6"/></symbol>'
 f'<mask id="bk-mk-main" maskUnits="userSpaceOnUse" x="-20" y="-20" width="130" height="940"><path class="bk-plum__main" d="{md}" pathLength="1"/></mask>'
 + ''.join(f'<mask id="bk-mk-t{i}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="130" height="940"><path class="bk-plum__twig" d="{d}" pathLength="1" data-t="{t:.3f}"/></mask>' for i,(t,d,shp,pts) in enumerate(twigs))
 + '</defs>')
O.append('<g filter="url(#bk-dry)">')
O.append(f'<g mask="url(#bk-mk-main)"><path class="bk-plum__wash" d="{mshape}" transform="translate(1.5 0) scale(1.02 1)"/><path class="bk-plum__ink" d="{mshape}"/>'
         + ''.join(f'<circle class="bk-plum__moss" cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}"/>' for x,y,r in moss) + '</g>')
for i,(t,d,shp,pts) in enumerate(twigs): O.append(f'<path class="bk-plum__ink" mask="url(#bk-mk-t{i})" d="{shp}"/>')
O.append('</g>')
for x,y,t,s in blos:
    O.append(f'<g class="bk-plum__b" data-t="{t:.3f}" transform="translate({x:.1f} {y:.1f}) rotate({random.randint(0,71)}) scale({s})"><use href="#bk-flower" x="-10" y="-10" width="20" height="20"/></g>')
for x,y,t in buds: O.append(f'<circle class="bk-plum__bud" cx="{x:.1f}" cy="{y:.1f}" r="2" data-t="{t:.3f}"/>')
O.append('</svg>')
open('/tmp/plum/plum.svg','w').write('\n'.join(O))
