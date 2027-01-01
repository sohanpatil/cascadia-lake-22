// The bridge and lower falls follow the route stations. These short tread
// alternatives are gameplay features, not mapped trails or real directions.
let outing35=0
function seed35(){return outing35}
function setOuting35(run){
 const ms=parseInt(run,10)
 outing35=game===2?22:(Number.isSafeInteger(ms)?Math.imul(ms^(ms>>>16),2654435761)>>>0:0)
}
function spur35(d){
 if(d<1036||d>1275)return 0
 if(d<1066)return -1.67*span25(d,1046,1056,10)
 if(d<1132)return 2.12*span25(d,1113,1122,10)
 return 1.68*span25(d,1255,1265,10)
}
function shoulder35(d,u){
 const spur=spur35(d)
 return spur&&u*spur>0?smooth21(1.15,1.45,abs(u))*(1-smooth21(.42,1.27,abs(u)-abs(spur))):0
}
// Staggered stepping stones through two shallow drainage runs.
function cobble35(d,u){
 if(d<973||d>1211)return 0
 const k=d<1000?d-978:d-1202
 if(abs(k)>4.5)return 0
 const i=Math.round(k/.89),a=k-i*.89,b=u-.32*sin(i*2.87+1.7)
 return (.135+.045*cos(i*1.9))*smooth21(1.15,.47,(a/.46)**2+(b/.54)**2)
}
function creek35(x,z){
 const d=-z
 if(d<920||d>1320)return null
 const u=x-path(z),offset=spur35(d)
 if(offset&&abs(u-offset)<.64&&abs(u)>1.05){
  if(d>=1113&&d<=1122)return {rough:.09,rise:0,kind:'rest'}
  return {rough:.12,rise:0,kind:'trail'}
 }
 if(abs(d-997)<.45&&u<1.04)return {rough:.93,rise:.245,kind:'log'}
 const stone=stone25(u,d)
 if(stone>.01)return {rough:.94,rise:min(.35,stone),kind:'step'}
 if(abs(d-978)<4.5||abs(d-1202)<4.5){
  const rise=cobble35(d,u)
  return rise>.035?{rough:.36,rise,kind:'step'}:{rough:.91,rise:0,kind:'scree'}
 }
 if((abs(d-1051)<6||abs(d-1262)<5)&&abs(u)<1.09)return {rough:.86,rise:0,kind:'scree'}
 return {rough:.14,rise:0,kind:'trail'}
}
