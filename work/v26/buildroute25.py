"""Offline Lake 22 route export. Run python3 buildroute25.py with Pillow installed.
The cached public inputs can be redownloaded with the two URLs below. Verify
fresh copies before updating hashes. See geography25.txt for station assumptions.
"""
from pathlib import Path
from PIL import Image
from bisect import bisect_right
import csv, hashlib, json, math
ROOT = Path(__file__).resolve().parent
FOREST = 'https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_TrailNFSPublish_01/MapServer/0/query?geometry=-121.784,48.041,-121.745,48.078&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&outSR=4326&f=geojson'
USGS = 'https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=-121.770,48.060,-121.744,48.078&bboxSR=4326&imageSR=4326&size=650,450&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&adjustAspectRatio=false&f=image'
HASHES = {
 'geo25.geojson':'58de924bd97b0dee6feb6cae8f5ff6fc4ef5b5df173ee000ae97dcbe459aa785',
 'terrain25.tif':'97428fb01269ffd1ff58b288a0446bd821ffbf2d2e122d9545b38d3cf2e440da',
 'profile25-lower.js':'e5368cbf8df4523236d2ae515891b3529f6eeb1f83ed189768543883be3dc497',
}
OUT, LOOP, STEP = 4200, 1800, 5
END, LENGTH = OUT + LOOP, OUT*2 + LOOP
def expect(ok,msg):
    if not ok: raise ValueError(msg)
def cache(name):
    filename = ROOT/name
    expect(hashlib.sha256(filename.read_bytes()).hexdigest()==HASHES[name],name+' has changed')
    return filename
def gap(a,b):
    return math.hypot(74500*(a[0]-b[0]),111190*(a[1]-b[1]))
def loc(xs,ys,key):
    i=max(0,min(len(xs)-2,bisect_right(xs,key)-1))
    t=(key-xs[i])/(xs[i+1]-xs[i])
    return [a+(b-a)*t for a,b in zip(ys[i],ys[i+1])]
def centerline():
    doc=json.loads(cache('geo25.geojson').read_text())
    parts=sorted((f for f in doc['features'] if f['properties']['trail_cn']=='9051.004574'),key=lambda f:f['properties']['bmp'])
    expect([f['id'] for f in parts]==[14734779,14723257],'wrong segments')
    expect(all(f['geometry']['type']=='LineString' and f['properties']['trail_no']=='702' for f in parts),'wrong trail')
    coords=[]
    for f in parts:
        pts=f['geometry']['coordinates']
        expect(not coords or gap(coords[-1],pts[0])<.02,'disconnected segments')
        for p in pts:
            if not coords or gap(coords[-1],p)>.001:coords.append(p)
    cum=[0.]
    for a,b in zip(coords,coords[1:]):cum.append(cum[-1]+gap(a,b))
    j=min((i for i,d in enumerate(cum) if 2500<d<3200),key=lambda i:gap(coords[i],coords[-1]))
    closure=gap(coords[j],coords[-1])
    expect(closure<3 and 2820<cum[j]<2840,'missing outlet closure')
    print('Approach %.2f m, loop %.2f m, closure %.2f m'%(cum[j],cum[-1]-cum[j],closure))
    coords.append(coords[j])
    cum.append(cum[-1]+closure)
    return coords,cum,j
def terrain():
    img=Image.open(cache('terrain25.tif'))
    expect(img.size==(650,450) and img.mode=='F','wrong terrain')
    x0,y0=img.tag_v2[33922][3:5]
    dx,dy=img.tag_v2[33550][:2]
    expect(abs(x0+121.77)<1e-6 and abs(y0-48.078)<1e-6 and abs(dx-4e-5)+abs(dy-4e-5)<1e-12,'terrain grid')
    data=img.load()
    def read(lon,lat):
        x=(lon-x0)/dx-.5
        y=(y0-lat)/dy-.5
        i,j=math.floor(x),math.floor(y)
        expect(0<=i<img.width-1 and 0<=j<img.height-1,'outside terrain')
        a,b=x-i,y-j
        h=(data[i,j]*(1-a)+data[i+1,j]*a)*(1-b)+(data[i,j+1]*(1-a)+data[i+1,j+1]*a)*b
        expect(300<h<900,'terrain nodata or unexpected elevation')
        return h
    return read
def build():
    coords,cum,j=centerline()
    read=terrain()
    lower=json.loads(cache('profile25-lower.js').read_text().split('const profile21=',1)[1].strip().rstrip(';'))
    # Game station -> distance along the generalized federal line. Tie two
    # landmarks independently, then interpolate between anchor stations.
    anchors=[(0,0),(300,300),(965,794),(1120,877),(2025,1419),(2415,1645),(3150,2071),(3375,2223),(3800,2540),(OUT,cum[j]),(END,cum[-1])]
    stations=[k for k,_ in anchors]
    abscissa=[[x] for _,x in anchors]
    raw=[]
    for d in range(0,END+1,STEP):
        position=loc(stations,abscissa,d)[0]
        x,y=loc(cum,coords,position)
        h=read(x,y)
        raw.append((d,x,y,h,position))
    # Smooth terrain on either side of each station. The 4200 m outlet and
    # 6000 m outlet are one shared point. Wrap loop samples before filtering.
    def smooth(i):
        radius,sigma=(20,7) if i<OUT//STEP else (14,5)
        total=weight=0.
        for off in range(-radius,radius+1):
            k=i+off
            if i>=OUT//STEP:k=OUT//STEP+(k-OUT//STEP)%(LOOP//STEP)
            k=max(0,k)
            w=math.exp(-.5*(off/sigma)**2)
            total+=w*raw[k][3]
            weight+=w
        return total/weight
    points=[]
    for i,(d,x,y,h,position) in enumerate(raw):
        if d<=300:
            s,lat,lon,z=lower[i][:4]
            expect(s==d and gap([x,y],[lon,lat])<.05,'lower alignment')
            points.append([d,lon,lat,z])
        else:
            z=smooth(i)
            if d<400:z+=(lower[-1][3]-smooth(300//STEP))*((400-d)/100)**2
            if OUT-100<d<OUT:z+=(smooth(OUT//STEP)-smooth((OUT-STEP)//STEP))*((d-OUT+100)/100)**2
            points.append([d,round(x,7),round(y,7),round(z,2)])
    for d,x,y,h in reversed(points[:OUT//STEP]):points.append([LENGTH-d,x,y,h])
    landmarks=[[0,'Trailhead'],[100,'Hemple Creek'],[300,'Cedar forest'],[965,'Twentytwo Creek bridge'],[1120,'Lower falls'],[1600,'Forest switchbacks'],[2025,'Upper falls'],[2415,'Talus slope'],[3150,'Mossy talus'],[3325,'Stillaguamish Valley view'],[3375,'Upper forest'],[3800,'Wetland boardwalk'],[OUT,'Lake 22 outlet'],[4570,'West shore rock'],[5200,'Pilchuck cirque'],[5410,'Marsh boardwalk'],[5725,'East shore'],[END,'Outlet bridge']]
    landmarks.extend([[LENGTH-d,label] for d,label in reversed(landmarks[:12])])
    route=dict(points=points,lakeStart=OUT,lakeEnd=END,length=LENGTH,landmarks=landmarks)
    verify(route)
    print('Trailhead %.2f m, lake %.2f m'%(points[0][3],points[OUT//STEP][3]))
    for d,label in landmarks:print(d,label,points[d//STEP][3])
    return route,raw
def verify(route):
    pp=route['points']
    expect(len(pp)==2041 and [row[0] for row in pp]==list(range(0,LENGTH+1,STEP)),'station spacing')
    expect(route['length']==LENGTH and route['lakeStart']==OUT and route['lakeEnd']==END,'route boundaries')
    expect(all(a[1:]==b[1:] for a,b in zip(pp[:OUT//STEP+1],reversed(pp))),'return mismatch')
    expect(all(-121.77<x<-121.744 and 48.060<y<48.078 and 300<h<800 for d,x,y,h in pp),'geographic bounds')
    expect(all(0<gap(a[1:],b[1:])<6 for a,b in zip(pp,pp[1:])),'trace jump')
    expect(all(a[0]<b[0] for a,b in zip(route['landmarks'],route['landmarks'][1:])),'landmarks order')
    expect(all(pp[d//STEP][0]==d for d,label in route['landmarks']),'landmarks spacing')
    grades=[abs(a[3]-b[3])/STEP for a,b in zip(pp[60:-60],pp[61:-60])]
    print('Peak model grade outside lower approach %.2f%%'%(max(grades)*100))
    expect(max(grades)<.34,'unsmoothed grade')
if __name__=='__main__':
    route,raw=build()
    (ROOT/'route25.json').write_text(json.dumps(route,separators=(',',':'),allow_nan=False)+'\n')
    with (ROOT/'stations25.csv').open('w',newline='') as f:
        w=csv.writer(f)
        w.writerow(['game_m','longitude','latitude','game_height_m','3dep_ground_m','usfs_line_m','leg','landmark'])
        for d,x,y,h in route['points']:
            k=(d if d<=END else LENGTH-d)//STEP
            w.writerow([d,x,y,h,round(raw[k][3],3),round(raw[k][4],2),'ascent' if d<OUT else 'lake' if d<END else 'return',dict(route['landmarks']).get(d,'')])
