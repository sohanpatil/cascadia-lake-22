const fs=require('fs')
process.chdir(__dirname+'/shaders')
let seed=9023;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const m=require('./metal24.node');m.init()
const g=require('./gl24.cjs')(m),game=require('./dom24.cjs')(g)
function step(capture=0){g.reset24();game.step();return m.end(capture)}
for(let j=0;j<4;j++)step()
console.log(JSON.stringify({programs:g.stats.programs,boot:performance.now()}))
for(const pair of [0,1])for(const d of [0,960,2600,4210,5200,9230]){
 game.start(pair,d);game.eval("keys.add('KeyW');keys.add('KeyI')")
 for(let n=0;n<11;n++)step()
 fs.writeFileSync('native-'+pair+'-'+d+'.rgba',step(1))
 const info={pair,d,z:game.eval('z'),elapsed:game.eval('elapsed'),counts:{...g.stats}};delete info.counts.programs
 const ms=[],gpu=[]
 for(let i=0;i<90;i++){const t=performance.now();gpu.push(step());ms.push(performance.now()-t)}
 const sorted=ms.slice().sort((a,b)=>a-b),mean=ms.reduce((a,b)=>a+b,0)/ms.length
 console.log(JSON.stringify({...info,mean,p50:(sorted[44]+sorted[45])/2,p95:sorted[85],over16_67:ms.filter(t=>t>16.67).length,fps:1000/mean,endZ:game.eval('z'),ms,gpu}))
}
