// Local trail coordinates keep the high-resolution contact surface independent
// of uncertainty in the generalized USFS line. Signs and the chart use stationing.
const LENGTH21=journey25.length
const {sin,cos,abs,min,max,exp}=Math,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const smooth21=(a,b,t)=>{let v=clamp((t-a)/(b-a),0,1);return v*v*(3-2*v)}
const span25=(s,a,b,r)=>smooth21(a-r,a,s)*(1-smooth21(b,b+r,s))
const station25=s=>s>6000?10200-s:s
const talus25=s=>span25(station25(s),2420,3340,55)
const water25=s=>span25(s,4200,6000,22)
const restSites25=[278,832,1300,1900,2330,2770,3290,3770,4230,4630,5190,5740,6430,6900,7410,7940,8400,8950,9480,9960]
function station21(z){
 let k=0
 while(k<journey25.landmarks.length-1&&journey25.landmarks[k+1][0]<=-z)k++
 return journey25.landmarks[k][1]
}
function grade(z){
 const d=clamp(-z,0,LENGTH21),i=min(LENGTH21/5-1,Math.floor(d/5)),f=d*.2-i,a=journey25.points
 return a[i][3]*(1-f)+a[i+1][3]*f-a[0][3]
}
const grade21=grade
function path(z){
 const s=-z,t=station25(s),side=s<6000?1:-1,climb=span25(t,1600,3240,180)
 const a=1.78*sin(t*.096)+.77*sin(t*.245+.71)+1.33*sin(t*.044)-.62*cos(t*.174)
 return side*(a+climb*2.2*sin(t*.14))*min(1,abs(6000-s)*.032,abs(s)*.19,abs(LENGTH21-s)*.19)
}
const outcrops22=[],ledgeIndex25={}
for(let d of [78,165,224,256,413,653,819,1051,1262,1543,1753,2062,2275,2437,2503,2590,2704,2842,2966,3078,3171,3312,3536,3657,4028,4468,4614,5049,5314,5749]){
 const u=.47*(sin(d)>0?-1:1),r=.68+.14*cos(d)
 outcrops22.push([d,u,r])
 if(d<4200)outcrops22.push([LENGTH21-d,-u,r])
}
for(const row of outcrops22)for(let i=-3;i<=3;i++)ledgeIndex25[row[0]+i]=row
function stone25(u,s){
 const rock=ledgeIndex25[Math.round(s)]
 if(!rock)return 0
 const x=(u-rock[1])/rock[2],z=(s-rock[0])/(rock[2]*1.31)
 return .46*smooth21(1.33,.48,abs(x)**2.4+abs(z)**2.3)*(.96+.08*sin(9*u+s))
}
const soil25=(u,t)=>sin(t*.77+u*2.2)*cos(t*.49-u*.78)+.53*sin(t*2.34-u*3.52)+.21*cos(t*7+u*9)
const falls25=[[1120,4.68],[2025,6.38]]
const rill25=t=>7.34+.73*sin(t*.54)+.55*cos(t*.24)
function fallHeight25(at,t,drop){
 return grade(-at)-drop-1.4+.13*t+drop*(.62*smooth21(-.62,1,t)+.27*smooth21(3,4.2,t)+.11*smooth21(-7,-5,t))
}
function ground(x,z){
 const s=-z,t=station25(s),u=x-path(z),a=abs(u),side=s>6000?-u:u,alpine=talus25(s),lake=water25(s)
 const edge=max(0,a-1.2),taper=smooth21(1.16,3.8,a)
 const h=grade(z),stones=stone25(u,s),planks=deck25(s)
 const root=max(0,cos(t*1.84+side*.74+sin(t*.3)*1.42))
 const texture=soil25(side,t)*(.038+.056*alpine+taper*.24)+.052*root**12
 const slope=(side>0?-1:1)*(1-2*max(alpine,lake))*(.34+.21*cos(t*.033)+.25*alpine)
 const bank=edge*slope+sin(side*.64+t*.087)*taper*.9
 let value=h+texture+stones+bank+.026*side*sin(t*.655)
 if(planks)value=min(value,h-.065+.38*edge)
 if(lake>0&&u< -1.5)value=value*(1-lake)+lake*(h+texture*.15-(a-1.5)*.53-max(0,a-2.3)*3.8)
 if(side>1.4&&(abs(t-1120)<24||abs(t-2025)<24)){
  const [at,drop]=falls25[t<1500?0:1],delta=t-at
  const gap=abs(side-rill25(delta))/(2.17+.33*cos(delta*.82))
  const level=fallHeight25(at,delta,drop)-.38+1.12*smooth21(.74,1.28,gap)+.1*soil25(side,t)
  const w=smooth21(1.4,4.65,side)*smooth21(3.6,1.22,gap)*smooth21(23,17,abs(delta))
  value+=(level-value)*w
 }
 return deck25.bank(x,z,value)
}
function walk(x,z){
 const u=x-path(z)
 return deck25(-z)&&abs(u)<1.55?grade(z)+.06:ground(x,z)
}
function wetAt(x,z){
 if(deck25(-z))return true
 const s=station25(-z),u=(x-path(z))*(z< -6000?-1:1)
 return sin(s*.66+.3*u)+.58*cos(u*2.57+s*.34)>(s>3350?1.01:1.22)
}
function support18(x,z){
 const u=x-path(z)
 const s=-z
 const mat=deck25(s)?'cedar':stone25(u,s)>.02||talus25(s)>.6?'stone':cos(station25(s)*1.84+u*(s>6000?-.74:.74)+sin(station25(s)*.3)*1.42)>.973?'root':''
 return mat?{surface:mat,ax:0,bx:0,az:0,bz:0,ay:0,by:0}:null
}
const routes={
 bounds(z){return deck25(-z)?[-1.3,1.3]:[-1.38,1.38]},
 at(x,z){
  if(deck25(-z))return {label:'Wet timber',risk:.54,effort:1.04}
  const a=talus25(-z),u=(x-path(z))*(z< -6000?-1:1),t=station25(-z)
  if(a>.39)return abs(u+.63*sin(t*.26))<.5?{label:'Firm rock',risk:.74,effort:1.18}:{label:'Loose talus',risk:1.46,effort:1.03}
  if(wetAt(x,z))return {label:'Rain channel',risk:1.17,effort:1.02}
  return {label:'',risk:1,effort:1}
 }
}
function forestLight(x,y,z){return 1+.17*sin(.52*x-.32*z)*cos(z*.67)+.16*max(talus25(-z),water25(-z))}
let seed=731;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
