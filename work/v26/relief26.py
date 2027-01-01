"""Additional terrain and turning cues for Lake 22, generated from the cached
Forest Service #702 centerline and USGS 3DEP elevation grid in buildroute25.
Run after buildroute25.py to reproduce the enriched route25.json."""
from pathlib import Path
from buildroute25 import terrain, verify
import math,json
root=Path(__file__).resolve().parent
data=json.loads((root/'route25.json').read_text())
verify(data)
P=data['points']
X,Y=74500.,111190.
read=terrain()
def diff(a,b):
    return (a[1]-b[1])*X,(a[2]-b[2])*Y
def heading(a,b):
    return math.degrees(math.atan2(*diff(b,a)))
def at(i,k):return P[max(0,min(1200,i+k))]
def calc(i):
    p=at(i,0)
    a,b=at(i,-6),at(i,6)
    az=heading(a,b)
    bend=(heading(p,b)-heading(a,p)+180)%360-180 if i>0 and i<1200 else 0
    e,n=diff(b,a)
    length=math.hypot(e,n)
    normal=(n/length,-e/length)
    def cross(d):
        return read(p[1]+d*normal[0]/X,p[2]+d*normal[1]/Y)
    center=cross(0)
    def transect(side):
        return .58*(cross(12*side)-center)/12+.42*(cross(26*side)-center)/26
    # Sign convention: approach from the outside of the bend. The local
    # game axis always goes forward, so we render a compressed apex.
    deflection=-math.sin(math.radians(bend)*.5)*6.6
    return [deflection,transect(-1),transect(1),az%360,bend]
c=[calc(i) for i in range(1201)]
def weighted(i,j):
    w=[1,3,7,11,7,3,1]
    return sum(v*c[max(0,min(1200,i+k-3))][j] for k,v in enumerate(w))/sum(w)
def bound(v,m):return max(-m,min(m,v))
def row(i):
    a,l,r=map(lambda j:weighted(i,j),range(3))
    return [round(bound(a,5.45),3),round(bound(l,.85),3),round(bound(r,.85),3),round(c[i][3])%360,round(c[i][4])]
data['relief26']=[row(i) for i in range(len(c))]
turns=[]
for i in range(6,834):
    theta=c[i][4]
    if abs(theta)>100 and all(abs(theta)>=abs(c[k][4]) for k in range(i-4,i+5)):
        turns.append([i*5,round(theta)])
assert len(turns)==5,turns
data['turns26']=turns
print('Apex stations and bearing changes',turns)
print('Center crossing relief',[(s,data['relief26'][s//5]) for s in (100,965,1120,2025,2415,3150,4200,6000)])
# Coarse elevation isolines for the north-up route inspector. Sample every
# 32 metres and quantize to 0.1 SVG units (~1.4 real metres on the map).
img=__import__('PIL.Image',fromlist=['open']).open(root/'terrain25.tif')
pix=img.load()
def z_at(e,n):
    lon=P[0][1]+e/X;lat=P[0][2]+n/Y
    x=round((lon+121.77)/.00004-.5)
    y=round((48.078-lat)/.00004-.5)
    if not(0<=x<650 and 0<=y<450):return None
    h=pix[x,y]
    if not(0<h<3000):return None
    return h
def contours():
    def samples(e,n):return (185+e*.071,14-n*.071,z_at(e,n))
    grid=[[samples(e,n) for e in range(-1740,138,32)] for n in range(64,-1830,-32)]
    out=[]
    for j in range(1,len(grid)):
        for i in range(1,len(grid[j])):
            corners=grid[j-1][i-1],grid[j-1][i],grid[j][i],grid[j][i-1]
            if any(q[2] is None for q in corners):continue
            low=min(q[2] for q in corners);high=max(q[2] for q in corners)
            for level in range((int(low/80)+1)*80,int(high)+1,80):
                cuts=[]
                for a,b in zip(corners,corners[1:]+corners[:1]):
                    if (a[2]<level)==(b[2]<level):continue
                    f=(level-a[2])/(b[2]-a[2])
                    cuts.append(f'{a[0]+f*(b[0]-a[0]):.1f},{a[1]+f*(b[1]-a[1]):.1f}')
                for k in range(0,len(cuts),2):out.append('M'+' '.join(cuts[k:k+2]))
    return ''.join(out)
data['contours26']=contours()
print('Contour segments',data['contours26'].count('M'))
(root/'route25.json').write_text(json.dumps(data,separators=(',',':'),allow_nan=False)+'\n')
