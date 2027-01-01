// Local trail coordinates keep the high-resolution contact surface independent
// of uncertainty in the generalized USFS line. Signs and the chart use stationing.
const LENGTH21=journey25.length
const {sin,cos,abs,min,max,exp}=Math,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const smooth21=(a,b,t)=>{let v=clamp((t-a)/(b-a),0,1);return v*v*(3-2*v)}
const span25=(s,a,b,r)=>smooth21(a-r,a,s)*(1-smooth21(b,b+r,s))
const station25=s=>s>6000?10200-s:s
const talus25=s=>span25(station25(s),2420,3340,55)
const water25=s=>span25(s,4200,6000,22)
// Small granite shelves where the elevation profile approaches the water.
// The shoulder blends back to the ordinary trail over seven metres.
function shore31(s){
 if(s<4210||s>5940)return 0
 return s<4400?span25(s,4218,4222,7):s<5600?span25(s,5260,5278,8):span25(s,5912,5925,8)
}
const restSites25=[278,832,1300,1900,2330,2770,3290,3770,4230,4630,5190,5740,6430,6900,7410,7940,8400,8950,9480,9960]
function station21(z){
 for(const [at,angle] of turns26){
  const t=station25(-z),sign=z< -6000?-1:1
  if((at-t)*sign>=-6&&(at-t)*sign<=14)return angle*sign>0?'Right switchback':'Left switchback'
 }
 let k=0
 while(k<journey25.landmarks.length-1&&journey25.landmarks[k+1][0]<=-z)k++
 return journey25.landmarks[k][1]
}
function grade(z){
 const d=clamp(-z,0,LENGTH21),i=min(LENGTH21/5-1,Math.floor(d/5)),f=d*.2-i,a=journey25.points
 return a[i][3]*(1-f)+a[i+1][3]*f-a[0][3]
}
const grade21=grade
// The route follows a local corridor. Sample the generalized centerline's
// change of bearing over 30 m on each side of every 5 m station. The signed
// deflection pulls each turn towards the outside of its corresponding bend.
// Cache 1 m samples and use a continuous tangent at every joint.
const relief26=journey25.relief26
const turns26=journey25.turns26||[]
const profile26=(t,j)=>{
 if(!relief26)return 0
 const k=clamp(t*.2,0,1200),i=min(1199,Math.floor(k))
 return relief26[i][j]+(relief26[i+1][j]-relief26[i][j])*(k-i)
}
const trace26=Float64Array.from({length:6005},(_,i)=>{
 const t=i-2
 const a=1.78*sin(t*.096)+.77*sin(t*.245+.71)+1.33*sin(t*.044)-.62*cos(t*.174)
 let broad=profile26(t,0)
 for(const [at,bearing] of turns26){
  const d=abs(at-t)
  if(d<36){
    // Pull the two traverses apart on the same face of the slope.
    const apex=-Math.sign(bearing)*(5.8-7.75*smooth21(0,19,d))
    broad+=(apex-broad)*smooth21(36,12,d)
  }
 }
 const legacy=smooth21(300,410,t)
 const plank=max(span25(t,954,976,13),span25(t,3798,3982,16),span25(t,4100,4210,19),span25(t,5349,5541,15))
 const detail=(.96-.67*plank)*(.73*sin(t*.201+.78*sin(.022*t))+.46*sin(.114*t+.39*sin(t*.35)))
 const sweep=1.52*sin(t*.0623+.44*cos(.071*t))+.81*sin(t*.0317+1.4)
 const local=(detail+sweep)*(1-.13*abs(broad))*(1-.61*plank)
 const taper=min(1,t*.19,1-smooth21(5974,6000,t),smooth21(0,27,abs(t-4200)))
 return (a+(local+broad-a)*legacy)*taper
})
function path(z){
 const s=-z,t=station25(s)
 if(t<=0||t>=6000)return 0
 const k=Math.floor(t),f=t-k,i=k+2
 const a=trace26[i-1],b=trace26[i],c=trace26[i+1],d=trace26[i+2]
 return (s<6000?1:-1)*(b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))))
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
 return .46*smooth21(1.33,.48,abs(x)**2.4+abs(z)**2.3)*(.96+.08*sin(s>6000?10200-s-9*u:9*u+s))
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
 // Keep the toe-contact surface untouched. Outside the tread, follow the
 // measured lateral gradients before blending into the distant talus mesh.
 let tilt=slope
 if(a>1.2&&relief26){
  const transect=profile26(t,side<0?1:2)
  const mix=smooth21(1.2,3.2,a)*(.86-.5*max(alpine,lake))
  tilt+=(transect-slope)*mix
 }
 const bank=edge*tilt+sin(side*.64+t*.087)*taper*.78
 let value=h+texture+stones+bank+.026*side*sin(t*.655)
 if(planks)value=min(value,h-.065+.38*edge)
 if(lake>0&&u< -1.5)value=value*(1-lake)+lake*(h+texture*.15-(a-1.5)*.53-max(0,a-2.3)*3.8)
 if(lake>0&&u< -1.13){
  const shore=shore31(s)
  if(shore){
   // Match the lateral limit with a dry, walkable slab. The same
   // triangulation supports both the boot probes and the inset coast.
   const apron=smooth21(1.13,1.48,a)*smooth21(0,.037,shore)
   const edge31=1.38+2.62*shore
   const outlet=grade(-4200)-.8
   const shelf=h-(h-outlet-.18)*smooth21(1.4,4.35,a)+.026*soil25(side,t)
   const weight=apron*(1-smooth21(edge31+.55,edge31+1.24,a))
   value+=(shelf-value)*weight
  }
 }
 if(side>1.4&&(abs(t-1120)<24||abs(t-2025)<24)){
  const [at,drop]=falls25[t<1500?0:1],delta=t-at
  const gap=abs(side-rill25(delta))/(2.17+.33*cos(delta*.82))
  const level=fallHeight25(at,delta,drop)-.38+1.12*smooth21(.74,1.28,gap)+.1*soil25(side,t)
  const w=smooth21(1.4,4.65,side)*smooth21(3.6,1.22,gap)*smooth21(23,17,abs(delta))
  value+=(level-value)*w
 }
 if(s>=920&&s<=1320){
  const shoulder=shoulder35(s,u)
  if(shoulder)value+=shoulder*(h+.062*soil25(u,s)+.038*side-value)
  value+=cobble35(s,u)
 }
 return deck25.bank(x,z,value)
}
function walk(x,z){
 const u=x-path(z)
 return deck25(-z)&&abs(u)<1.55?grade(z)+.06:ground(x,z)
}
function wetAt(x,z){
 if(abs(z+978)<4.5||abs(z+1202)<4.5)return cobble35(-z,x-path(z))<.035
 if(deck25(-z)||shore31(-z)&&x-path(z)<-2.98)return true
 const s=station25(-z),u=(x-path(z))*(z< -6000?-1:1)
 return sin(s*.66+.3*u)+.58*cos(u*2.57+s*.34)>(s>3350?1.01:1.22)
}
function support18(x,z){
 const u=x-path(z)
 const s=-z
 const mat=deck25(s)?'cedar':stone25(u,s)>.02||cobble35(s,u)>.035||talus25(s)>.6||shore31(s)&&u< -1.5?'stone':cos(station25(s)*1.84+u*(s>6000?-.74:.74)+sin(station25(s)*.3)*1.42)>.973?'root':''
 return mat?{surface:mat,ax:0,bx:0,az:0,bz:0,ay:0,by:0}:null
}
const routes={
 bounds(z){
  const spur=spur35(-z)
  if(spur)return [-1.38+min(0,spur)*.73,1.38+max(0,spur)*.73]
  return deck25(-z)?[-1.3,1.3]:[-1.38-2.62*shore31(-z),1.38]},
 at(x,z){
  if(z<=-920&&z>=-1320){
   const q=creek35(x,z)
   if(q.kind==='rest'||q.rough===.12)return {label:'Forest duff',risk:.52,effort:.96}
   if(q.kind==='step'&&q.rough<.5)return {label:'Firm rock',risk:.66,effort:1.04}
   if(q.kind==='scree')return {label:'Loose talus',risk:1.32,effort:1.22}
  }
  if(deck25(-z))return {label:'Wet timber',risk:.54,effort:1.04}
  const a=talus25(-z),u=(x-path(z))*(z< -6000?-1:1),t=station25(-z)
  if(shore31(-z)&&u< -1.5)return {label:'Lakeside ledge',risk:u< -2.98?1.21:.95,effort:1.09}
  if(a>.39)return abs(u+.63*sin(t*.26))<.5?{label:'Firm rock',risk:.74,effort:1.18}:{label:'Loose talus',risk:1.46,effort:1.03}
  if(wetAt(x,z))return {label:'Rain channel',risk:1.17,effort:1.02}
  return {label:'',risk:1,effort:1}
 }
}
function forestLight(x,y,z){return 1+.17*sin(.52*x-.32*z)*cos(z*.67)+.16*max(talus25(-z),water25(-z))}
let seed=731;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
