const assert=require('node:assert/strict'),fs=require('node:fs')
const route=require('./route25.json')
const game=new Function('journey25',fs.readFileSync('land25.js','utf8')+'\n'+fs.readFileSync('bridges25.js','utf8')+'\nreturn {path,grade,walk,station21,ground,deck25,profile26}')(route)
const {path,grade,walk,station21,ground,deck25,profile26}=game
let maxX=0,slope=0,acc=0,h=0,mirror=0
for(let t=0;t<102000;t++){
 const d=t/10,x=path(-d),y=walk(x,-d)
 assert(Number.isFinite(x+y))
 maxX=Math.max(maxX,Math.abs(x))
 slope=Math.max(slope,10*Math.abs(path(-d-.1)-x))
 acc=Math.max(acc,100*Math.abs(path(-d-.1)+path(-d+.1)-2*x))
 h=Math.max(h,Math.abs(y-walk(path(-d-.1),-d-.1)))
 if(d<4200){
  const rx=path(d-10200)
  assert(Math.abs(x+rx)<1e-6,'route mirror '+d)
  assert(Math.abs(grade(-d)-grade(d-10200))<1e-6)
  for(const u of [-15,-6,-.5,.5,6,15]){
   const diff=Math.abs(ground(x+u,-d)-ground(rx-u,d-10200))
   if(d<4160)mirror=Math.max(mirror,diff)
  }
 }
}
for(const [d,turn] of route.turns26){
 const apex=path(-d),right=path(-d-14),left=path(-d+14)
 console.log(d,turn,station21(-d),station21(d-10200),[left,apex,right].map(x=>x.toFixed(2)))
 assert(Math.sign(right+left-2*apex)===Math.sign(turn),'turn sense')
}
console.log({maxX,slope,acc,h,mirror})
assert(maxX<7&&slope<1.2&&h<.32)
