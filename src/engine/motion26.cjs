const fs=require('fs'),T=require('./three.js')
const canvasSpy=new Proxy({},{get:()=>()=>canvasSpy}),doc={createElement:()=>({getContext:()=>canvasSpy})}
let files=['packmodel','anatomy17','pattern17','character17','hiker','optimize18']
if(fs.existsSync('rig19.js'))files.push('rig19')
const src=files.map(x=>fs.readFileSync(x+'.js','utf8')).join('\n').replace('return function update(x,y,z,','rig.userData.get23=()=>({limbs,pelvis,body,bag,gait:pelvis.userData.gait,purchase23,helper23});return function update(x,y,z,');
const make=new Function('THREE','document',src+'\nreturn makeHiker')(T,doc);
for(const fps of [30,60]){
const root=new T.Group(),update=make(root,false),view=root.children[0].userData.get23;
const ground=(x,z)=>z<0?.454:0,p={scramble23:true,energy:30,cap:100,balance:1,items:[2,1],exertion:.55};
function run(z,speed,fall=-1){
update(0,ground(0,z),z,0,(1-z)*Math.PI/.67,speed,0,ground,1/fps,speed>0,.55,null,fall,0,null,true,p);
root.updateMatrixWorld(true);root.traverse(q=>{if(!q.matrixWorld.elements.every(Number.isFinite))throw Error('non-finite')});
}
let best=0;for(let i=0;i<5*fps;i++){let z=1-.4*i/fps;run(z,.4);let {gait,purchase23,limbs}=view();if(gait[22]>best){best=gait[22];if(Math.abs(z-.48)<.004)console.log('palm',purchase23,z,limbs.find(q=>q.s===purchase23.s).glove.position)}}
console.log(fps,'peak',best);if(best<.9)throw Error('no climb');
p.assist23={x:1.1,y:.454,z:-1,role:'anchor',kind:'climb'};
for(let i=0;i<fps;i++)run(-1,0);
console.log('help',view().gait[20], view().limbs[1].glove.position);
p.assist23=null;p.fallSide=-1;
for(p.fallKind of ['side','back','trip','knee']){run(-1,0);for(let i=0;i<=2*fps;i++)run(-1,0,i/(2*fps))}
}
