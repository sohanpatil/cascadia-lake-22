const fs=require('fs'),assert=require('node:assert/strict'),data=require('./route25.json')
const nodes={}
const el=()=>({setAttribute(k,v){this[k]=v},querySelector(k){return nodes[k]??=el()},getBoundingClientRect(){return {width:350,height:220,top:0,left:0}}})
const pack=el(),document={getElementById:id=>pack}
nodes['g[visibility]']={...el(),children:[el(),el()]}
const chart=new Function('journey25','document','innerWidth','innerHeight',fs.readFileSync('chart25.js','utf8')+'\nreturn showChart21')(data,document,1280,720)
for(let d of [0,965,2390,3050,3450,4200,5200,6000,7150,10200]){
 chart('packRoute',d)
 assert(!pack.innerHTML.match(/NaN|undefined/))
 assert(pack.innerHTML.includes(data.contours26))
 const slider=nodes['input']
 slider.value=d;slider.oninput()
 const text=nodes['output'].textContent
 console.log(text)
 assert(!text.match(/NaN|undefined/))
 assert(!nodes['#bearing26'].transform.includes('NaN'))
 if(d===3050)assert(text.includes('Left switchback'))
 if(d===7150)assert(text.includes('Right switchback'))
}
for(let i=0;i<2;i++){
 nodes.svg.onclick({clientX:37+i*298,clientY:170})
 assert.equal(nodes.input.value,i*10200)
}
