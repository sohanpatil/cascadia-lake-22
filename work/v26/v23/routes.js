// Short side trails, metered from the trailhead. Geometry and gameplay use
// the same center lines and collision triangles.
const cedarRun={start:43.2,end:53.6,side:1,name:'Cedar walk',count:38}
function cedarOffset(t){return .77+1.14*Math.min(1,1.34*Math.sin(Math.PI*t))}
function cedarLevel(z,t){return grade(z)+.1+.26*t-.16*Math.min(1,Math.max(0,(t-.87)/.13))}
// Recess high points beneath the constructed treads before both the
// display mesh and its collision triangles are made. Blend at the edges.
function clearDeck(X,Y,Z){
 if(-Z<cedarRun.start-.28||-Z>cedarRun.end+.28)return Y
 const t=(-Z-cedarRun.start)/(cedarRun.end-cedarRun.start)
 const offset=Math.abs(X-path(Z)-cedarOffset(Math.min(1,Math.max(0,t))))
 const margin=Math.max(0,offset-.62,cedarRun.start+Z-.08,-Z-cedarRun.end-.08)
 if(margin>=.18)return Y
 const a=margin/.18
 return Y-Math.max(0,Y-cedarLevel(Z,t)+.077)*(1-a*a*(3-2*a))
}
function makeRoutes(scene,path,ground,walk,collide){
 const forks=[
  {start:12.8,end:20.1,side:-1,name:'Stone steps',count:18},
  cedarRun
 ];
 const clamp=t=>Math.max(0,Math.min(1,t)),sin=Math.sin;
 const lane=(f,t)=>f.side<0?-(.77+.49*Math.min(1,1.34*sin(Math.PI*clamp(t)))):cedarOffset(clamp(t));
 const routeAt=z=>forks.find(f=>-z>=f.start&&-z<=f.end);
 function bounds(z){
  const f=routeAt(z),b=[-1.38,1.38];
  if(f){
   const d=lane(f,(-z-f.start)/(f.end-f.start));
   b[f.side<0?0:1]=f.side*Math.max(1.38,Math.abs(d)+.37);
  }
  if(z<-270&&z>-286)b[0]-=1.12*Math.min(1,(-270-z)/3,(z+286)/3)
  return b
 }
 function at(x,z){
  const f=routeAt(z);
  if(Math.abs(z+148)<2.5||Math.abs(z+101)<2.0){
   const mat=support18(x,z,walk(x,z))?.surface
   if(mat==='cedar')return {label:z>-120?'Hemple Creek':'Cedar log',effort:1.14,risk:.48}
   if(mat==='steps')return {label:'Stepping stones',effort:1.09,risk:.69}
   if(brook21(x,z)>.22)return {label:'Shallow ford',effort:1.33,risk:1.75}
  }
  if(!f)return {label:'',effort:1,risk:1};
  // The visible supporting triangle decides the trade-off. The centerline
  // only determines the bounds. Rocks protruding through a step retain risk.
  const material=support18(x,z,walk(x,z))?.surface
  return material===(f===cedarRun?'cedar':'steps')?{label:f.name,effort:1.28,risk:.31}:
   {label:'Wet scramble',effort:.96,risk:1.62}
 }
 let seed=2491;
 function rnd(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 function canvas(w,h,draw){
  const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'));
  const t=new THREE.CanvasTexture(a);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2;return t
 }
 // Independent weathering stream keeps the collision seed unchanged.
 let patinaSeed=812665;
 const patina=()=>((patinaSeed=Math.imul(patinaSeed,1664525)+1013904223>>>0)/4294967296);
 const cedar=canvas(1024,256,c=>{
  c.fillStyle='#665344';c.fillRect(0,0,1024,256);
  for(let i=0;i<2200;i++){
   c.fillStyle=rnd()<.55?'rgba(33,29,22,.18)':'rgba(207,186,147,.13)';
   c.fillRect(rnd()*1264-240,rnd()*256,20+rnd()*314,rnd()*2)
  }
  // Water-darkened end grain, uneven fibers and damp seams.
  const fade=c.createLinearGradient(0,0,1024,0)
  for(const [u,a] of [[0,.56],[.08,.22],[.23,.06],[.66,.015],[.91,.16],[1,.52]])fade.addColorStop(u,'rgba(18,31,14,'+a+')')
  c.fillStyle=fade;c.fillRect(0,0,1024,256)
  for(let k=0;k<112;k++){
   const y=128+125*Math.sin(k*191.4),x=434+453*Math.cos(k*325.1);
   c.strokeStyle=k%3?'rgba(29,17,9,.21)':'rgba(194,186,162,.19)'
   c.lineWidth=(k%4)*.35+.25;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+83,y+5*Math.sin(k*19),x+91+k*3,y-2);c.stroke()
  }
  // Split checks follow the grain from the weathered board ends.
  for(let k=0;k<16;k++){
   const side=k%2?1:-1,origin=k%2?0:1024,depth=46+246*patina(),y=patina()*256;
   c.beginPath();c.moveTo(origin,y);
   for(let i=1;i<=6;i++)c.lineTo(origin+side*i*depth/6,y+patina()*4+4*sin(i*.91));
   c.strokeStyle='rgba(21,17,11,.6)';c.lineWidth=patina()*2.2+.8;c.stroke()
  }
  for(const [x,y] of [[277,92],[762,212]]){
   for(let i=0;i<12;i++){
    c.strokeStyle='rgba(35,24,17,'+(.54/(i+1))+')';c.lineWidth=i===0?8:1.8;
    c.beginPath();c.ellipse(x,y,18+10*i,6+2.65*i,-.02,0,6.29);c.stroke()
   }
  }
  c.fillStyle='#211f18';c.fillRect(0,0,1024,7);c.fillRect(0,251,1024,5);
  for(const x of [105,920])for(const y of [74,189]){
   c.fillStyle='#302e29';c.beginPath();c.arc(x,y,9,0,6.29);c.fill();
   c.fillStyle='#827c71';c.fillRect(x-5,y-5,8,6)
  }
 });
 function meshSet(map){
  const p=[],uv=[],col=[];
  function tri(A,B,C,tone,coords,moss=0){
   for(let i=0;i<3;i++){
    const pt=i===0?A:i===1?B:C;
    p.push(...pt);uv.push(...coords[i]);
    if(map===textures.rock){
     const k=tone*(.94+.13*sin(pt[0]*6.8+pt[2]*10));
     col.push((.55+.12*moss)*k,(.72+.29*moss)*k,(.91-.49*moss)*k)
    }else col.push(tone*.97,tone*1.02,tone*1.12)
   }
  }
  function quad(A,B,C,D,tone,coords=[[0,0],[1,0],[1,1],[0,1]],moss=0){
   tri(A,B,C,tone,coords,moss);tri(A,C,D,tone,[coords[0],coords[2],coords[3]],moss)
  }
  function finish(){
   const g=new THREE.BufferGeometry();
   for(const [k,v,n] of [['position',p,3],['uv',uv,2],['color',col,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,n));
   g.computeVertexNormals();
   const m=new THREE.Mesh(g,new THREE.MeshPhongMaterial({map,vertexColors:true,side:THREE.DoubleSide,specular:map===cedar?0x423e39:0x32363a,shininess:map===cedar?31:24}));
   if(map===textures.rock){m.material.normalMap=tex('rockN');m.material.normalScale.set(.82,.82)}
   m.userData.route=true;m.receiveShadow=true;scene.add(m)
  }
  return {tri,quad,finish}
 }
 const wood=meshSet(cedar),stones=meshSet(tex('rock'));
 const narrow=[[.19,.41],[.87,.41],[.87,.57],[.19,.57]];
 function sleeper(a,b,ha,hb){
  // Each deck board bears on two continuous cedar stringers.
  for(const side of [-1,1]){
   const section=([x,z],h)=>{
    const X=x+side*.409;
    return [[X-.071,h,z],[X+.071,h,z],[X+.071,h-.172,z],[X-.071,h-.172,z]]
   };
   const A=section(a,ha),B=section(b,hb);
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    wood.quad(A[i],B[i],B[j],A[j],i===2?.22:.45,narrow)
   }
  }
 }
 function post(x,z,lo,hi,r){
  const corners=[[x-r,z+r],[x+r,z+r],[x+r,z-r],[x-r,z-r]];
  const top=corners.map(([X,Z])=>[X,hi,Z]);
  for(let i=0;i<4;i++){
   const a=top[i],b=top[(i+1)%4];wood.quad([a[0],lo,a[2]],a,b,[b[0],lo,b[2]],.53,narrow)
  }
  wood.quad(...top,.82)
 }
 for(const f of forks){
  const left=f.side<0,target=left?stones:wood;
  const center=t=>{const z=-f.start-(f.end-f.start)*t;return [path(z)+lane(f,t),z]};
  for(let i=0;i<f.count;i++){
   const t=(i+.5)/f.count,[x,z]=center(t),[a,u]=center(i/f.count),[b,v]=center((i+1)/f.count);
   const h=left?grade(z)+.03+.53*clamp(t/.64)-.32*clamp((t-.67)/.33):cedarLevel(z,t);
   const w=left?.51+rnd()*.06:.54,r=left?.025:0;
   const P=[[a-w,h,u],[a+w,h+r*rnd(),u],[b+w,h,v],[b-w,h+r*rnd(),v]];
   const tone=(left?.67:.81)+rnd()*.23,kind=left?'steps':'cedar';
   collide(P[0],P[1],P[2],kind);collide(P[0],P[2],P[3],kind);
   if(left){
    // The tread follows its two collision planes. Clip the four corners,
    // chip the arris and slope the rubble shoulders down to the hillside.
    const mix=(p,q,u)=>p.map((v,j)=>v+(q[j]-v)*u);
    const center=mix(P[0],P[2],.5),rim=[],lip=[],toe=[];
    const st=([X,Y,Z])=>[X*.76+Y*.29,Z*.84+Y*.53];
    for(let k=0;k<4;k++){
     const A=P[k],B=P[(k+1)%4],depth=k%2===0?.07:.16;
     for(const t of [depth*(.52+.58*patina()),.37+.26*patina(),1-depth*(.63+.48*patina())]){
      const C=mix(A,B,t),R=mix(C,center,.043+patina()*.056);
      rim.push(R);lip.push([C[0],C[1]-.022-.028*patina(),C[2]]);
      const X=C[0]+(C[0]-x)*(.08+.16*patina()),Z=C[2]+(C[2]-z)*(.08+.07*patina());
      toe.push([X,Math.min(C[1]-.205,ground(X,Z)-.093),Z])
     }
    }
    const v=tone*(.8+.27*patina());
    for(let k=0;k<rim.length;k++){
     const j=(k+1)%rim.length;
     const green=k>=8||k===0?.37+.54*patina():.17*patina();
     const A=rim[k],B=rim[j],C=lip[k],D=lip[j];
     stones.tri(center,A,B,v,[st(center),st(A),st(B)],green*.32);
     stones.quad(A,C,D,B,v*(.72+.39*patina()),[st(A),st(C),st(D),st(B)],green);
     const X=toe[k],Y=toe[j],side=([u,h,v])=>[1.16*(Math.abs(C[0]-D[0])>Math.abs(C[2]-D[2])?u:v),1.16*h];
     // Two irregular footing courses, the lower darkened by soil contact.
     const J=mix(C,X,.28),K=mix(D,Y,.28);
     stones.quad(C,X,Y,D,.25+.18*patina(),[side(C),side(X),side(Y),side(D)],green);
     if(k>=2&&k<=5){
      const jut=p=>[p[0]+.026,p[1],p[2]];
      const L=jut(J),M=jut(K);
      stones.quad(C,L,M,D,.40+.2*patina(),[side(C),side(L),side(M),side(D)],green);
      stones.quad(L,J,K,M,.17,[side(L),side(J),side(K),side(M)],green)
     }
    }
   }else{
    const V=tone*(.72+.33*patina());
    const R=P.map(([X,Y,Z],k)=>[X+(k===0||k===3?.009:-.009),Y,Z+(k<2?-.009:.009)]);
    const Q=P.map(([X,Y,Z])=>[X,Y-.023,Z]),B=P.map(([X,Y,Z])=>[X,Y-.126,Z]);
    const U=i%2?[0,1]:[1,0],start=i%3===1?1:0;
    wood.quad(...R,V,[[U[0],start],[U[1],start],[U[1],1-start],[U[0],1-start]]);
    for(let k=0;k<4;k++){
     const l=(k+1)%4;
     wood.quad(Q[k],Q[l],R[l],R[k],V*.73,narrow);
     wood.quad(B[k],B[l],Q[l],Q[k],V*.47,narrow);
    }
    wood.quad(B[3],B[2],B[1],B[0],.23,narrow);
    sleeper([a,u],[b,v],cedarLevel(u,i/f.count)-.081,cedarLevel(v,(i+1)/f.count)-.081);
   }
   if(!left&&i%3===0)for(const side of [-1,1]){
    const X=x+side*.409;post(X,z,ground(X,z)-.17,h-.087,.083)
   }
  }
  marker(f.start-.7,-f.side*1.57,(left?'↖  ':'')+f.name.toUpperCase()+(left?'':'  ↗'),'↑  WET SCRAMBLE')
 }
 marker(98,1.66,'HEMPLE CREEK','↑  FOOTBRIDGE')
 marker(144,1.66,'↖  STONES','CEDAR LOG  ↗')
 marker(273,1.61,'↖  REST AREA','10 m')
 marker(300,1.66,'LOWER TRAIL','300 m  •  FINISH')
 function marker(d,side,title,subtitle){
  if(d>LENGTH21)return
  const z=-d,x=path(z)+side,y=Math.max(grade(z),Math.min(grade(z)+.29,walk(x,z)))
  post(x,z,ground(x,z)-.26,y+1.39,.065);
  const sign=canvas(768,256,c=>{
   c.drawImage(cedar.image,0,0,768,256);
   c.fillStyle='rgba(32,20,13,.64)';c.fillRect(0,0,768,256);
   c.fillStyle='rgba(9,35,34,.78)';c.fillRect(13,127,742,116);
   c.fillStyle='#968770';c.fillRect(14,123,740,4);
   c.strokeStyle='#b8a480';c.lineWidth=4;c.strokeRect(12,12,744,232);
   c.font='bold 70px Arial';c.textAlign='center';c.fillStyle='#f6eed7';
   c.fillText(title,384,102,695);
   c.fillStyle='#efbc7b';c.font='bold 61px Arial';c.fillText(subtitle,384,204,690)
  });
  const board=new THREE.Mesh(new THREE.BoxGeometry(1.16,.386,.066),new THREE.MeshLambertMaterial({map:sign}));
  // Keep lettering on the front face only. The narrow edges sample wood.
  const boardUV=board.geometry.attributes.uv;
  for(let i=0;i<boardUV.count;i++)if(i<16||i>=20)
    boardUV.setXY(i,.03+.94*boardUV.getX(i),.491+.022*boardUV.getY(i));
  board.position.set(x,y+1.12,z+.084);board.rotation.y=-Math.sign(side)*.19;board.userData.sign=true;scene.add(board)
 }
 wood.finish();stones.finish();
 return {bounds,at}
}
