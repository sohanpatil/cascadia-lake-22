// One metre of stationing per metre of route progress. The course is an
// interpretation in a local frame. The reference map uses USFS coordinates.
const LENGTH21=300
const zones21=['Forest approach','Cedar grove','Stream crossing','Hillside bends','Forest opening']
function station21(z){return zones21[Math.min(4,Math.floor(Math.max(0,-z)/60))]}
function smooth21(a,b,x){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)
}
function path21(z){
 const s=-z,base=1.22*Math.sin(z*.23)+.4*Math.sin(z*.42)
 const bends=smooth21(177,190,s)*(1-smooth21(232,245,s))
 return base+(2.99*Math.sin((s-188)*.214)-base)*bends
}
// Interpolate the sampled ground profile. Local rocks and tread noise sit above it.
const outcrops22=[[78,.48,.79],[165,-.42,.76],[224,.45,.8],[256,-.4,.77]]
function grade21(z){
 const d=Math.min(300,Math.max(0,-z)),i=Math.min(59,Math.floor(d/5))
 return profile21[i][3]-profile21[0][3]+(profile21[i+1][3]-profile21[i][3])*(d/5-i)+Math.max(0,-z-300)*.16
}
