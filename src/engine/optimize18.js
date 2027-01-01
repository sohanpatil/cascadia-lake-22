// Run once after dressing the hikers. No per-frame geometry generation.
function optimize18(T,rigNodes){
 // Rigid equipment only. Occlusion masks baked from 126 directions at
 // 672², preserving triangles touching any visible vertex. The bottle was
 // omitted during baking, so the pocket beneath remains complete.
 const hidden={
  846551597:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAD/DwAAAAAAAAAAAAD/PwAAAAAAAAAAAID//wAAAAAAAAAAAMD//wMAAAAAAAAAAMD//wMAAAAAAAAAAMD//wMAAAAAAAAAAMD//wMAAAAAAAAAAMD//wcAAAAAAAAAAMD//wMAAAAAAAAAAMD//wMAAAAAAAAAAAD//wMAAAAAAAAAAAD//wEAAAAAAAAAAAD//wAAAAAAAAAAAAD//wAAAAAAAAAAAAD//wAAAAAAAAAAAAD8/wAAAAAAAAAAAAD8fwAAAAAAAAAAAADwPwAAAAAAAAAAAADwHwAAAAAAAAAAAAD4DwAAAAAAAAAAAAD+DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P//////////////////////////////////fwDw//////8fAPD//////w8AwP//////BwDA//////8DAAD//////wEAAP//////AAAA/P////8AAAD8////fwAAAPz///8fAAAA8P/P/w8AAADw/1dVVVVVVVVV8AEAAAAAAAAAAAA4AA==',
  615324977:'ywIAAAAAAADA//8vAAAAAAAAwP//vwAAAAAAAPD///8AAAAAAAD/////AAAAAAAA/////wAAAAAAAP////8AAAAAAAD/////AAAAAAAA/////wAAAAAAAP////8AAAAAAAD/////AAAAAAAA/////wAAAAAAAP////8CAAAAAAD/////AwAAAAAA/////wMAAAAAwP////8DAAAAAMD/////AwAAAADA/////wAAAAAAwP////8AAAAAAMD/////AAAAAADA/////wAAAAAAwP////8AAAAAAED/////AAAAAAAA/f///wAAAAAAAPz///8AAAAAAAD8////AAAAAAAA////PwAAAAAAAP///z8AAAAAAAD///8PAAAAAAAA////DwAAAAAAAP///y8AAAAAAAD///8/AAAAAAAA/f//PwAAAAAAAPz//z8AAAAAAAD0//8PAAAAAAAA8P//LwAAAAAAAPD//w8AAAAAAADw//8PAAAAAAAA8P//LwAAAAAAAPD//78AAAAAAAD8////AAAAAAAA/P///wIAAAAAAPz///8LAAAAAAD/////LwAAAADA/////78AAAAAwP//////AgAAAMD///////+/AAD8/////////y/A////DwAAAMD//5/f/////////78Ay///////////wv////////////////////////////////////////////////////////////////////8/9P//////////D9D//////wP9/w/A//////8L9P8PwP//////D/D/D8D//////w/8/w/w//////8P/P8v8P//////L/z/P/D//////7/8/z/w//////////8/8P//////T///v/D//////w/9//////////8P/P//////////D/z//////////wP0//8A0P//PzQA8P//AED//z8AAPD/PwAA/f8/AAD8/z8AAPz/PwAA/P8/AAD8/z8AAPz/PwAA/P8/AAD8/z8AAPz/PwAA/P8/AAD8/z8AAPz/DwAA//8/AAD8/w8AAP//vwAA/P8PAAD///8AAPz/DwAAP/T/AAD8/w8AAD/Q/wIA/P8PAAAPwP8DAPz/AwAAA0D/AwD8/wMAAAMA9AMA/P8AAAALANADADQEAAAADwDAAAAAAAAAAA0AwAAAAAAIAAAMAMACAADw/wIALCDAC7+A8P//C7+88P///////////////////////////////////////////////////////////////////////8Ef8j/9/////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//8AAAAAAAAAAP//AAAAAAAAAMD//wIAAAAAAADA//8DAAAAAADAwP//CywAAAAA8ML//y8/AAAPAPz/////DwD8AAAAAEAQ+JHfD/RD//////////QDAPAD9P//////ANALAPAD0P//////AMD/+/8DQP//////AMD///8DAP//////AND///8DAP//////AMD///8AAP//////AMD///8AQP//////AMD///8CAP//////AED///8DAP//////AAD///8DAP//////AAD///8DAP//////AAD///8DAP//////AAD///8DAP//////AMD///8DAP//////AED///8DAP//////AgD/D9AAAP3/////AAD/AwAAAPz/////AAAQAAAAAPz/////AAAAAAAAAPz/////AAAAAAAAAPz/////AAAAAAAAAP3/////AAAAAAAAAPz///8/AAAAAAAAAPz///8/AAAAAAAAAPz///8/AAAAAAAAAPz///8/AAAAAAAAAPz///8/AAAAAAAAAP////8/AAAAAAAAAP////+/AAAAAAAAAP//////AAAAAAAAAP//////AAAAAAAAAP//////AgAAAAAAAP//////AwAAAAAAwPT/////CwAAQMeP5/3/AwD4/wYAAAAAC//LLwAAAAAAAP////8AAAAAAAD9////AAAAAAAA/P///wAAAAAAAPz///8CAAAAAAD/////AwAAAAAA/////wMAAAAAAP////8DAAAAAAD///8/AAAAAAAA////PwAAAAAAAP///78AAAAAAAD/////AAAAAAAA/////wAAAAAAAP////8AAAAAAAD/////AgAAAAAA/////wAAAAAAAP////8AAAAAAAD0ND09AAAAACAUAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw/wAAAADAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQP8P/QMAAAAAAAAAAPQP9AAAAAAAAAAAANADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADnePIAAAAAAAAAAAAAAAAAAAAAAAAAAMD/////z///DwAAAPAwAAAAwP//DwD8//8P/D/8AA8AAAAAAADADwMA8D8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD/DwAA8AAAwP8AAAD8AAAAAAAAAAAAAAAAAAAAAABAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAgAAAAAAPz/AAAAAAD8/wAAAAAA9P8AAAAAAPD/AAAAAADw/wAAAAAA8P8AAAAAAPz/AgAAAAD8/wMAAAAA/P8DAAAAAPz/AwAAAAD8/wMAAAAA/P8DAAAAAPz/AwAAAAD0/wMAAAAA8P8DAAAAAPD/CwAAAAAAAAAeAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/zwAAAP8AAPwPAADADwAAAAAAAAAAAAAAAAAAAAAABAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAvAwAAAADA/wMAAAAA8P8DAAAAAPD/AwAAAAD8/wMAAAAA/P8DAAAAAPz/AwAAAAD8/wMAAAAA/P8DAAAAAPz/AwAAAAD8/wMAAAAA/P8DAAAAAPz/AwAAAAD8/wMAAAAA9P8DAAAAAPD/AwAAAADw/wAAAACAEQAAAAAAwAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==',
  1786006635:'HwDwHwDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQBUBQAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD/ANAPAEAPAAAPAAAPAAAPAAAvwsL//////QAA9AAA8AAA8AAA8AIA8AsA/////w8MAAAAAAAAAAAAAAAAAAAAAAMwAAMwAAMwAAMwAAMwAAAA8P////////////////////////////8DBwQIOPz///////////////////8/cECAgMP/////////////////////AwcECDj8/////////////////////////zTQDxBAD4AAD8ACL/ALv/////8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/z//w8AAAAAAAAAAAAAAAAAAAAAAADAwP///w==',
  2721277786:'HwDwHwDwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQBUBQAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD/ANAPAEAPAAAPAAAPAAAPAAAv8sL//////QAA9AAA8AAA8AAA8AAA8AIA/////w8MAAAAAAAAAAAAAAAAAAAAAAMwAAMwAAMwAAMwAAMwAAAA8P////////////////////////////8DBwQIOPz///////////////////8/cECAgMP/////////////////////AwcECDj8z4AH4AX45T98gF/gX/j///////3QD/RAD/AAD/ACL/ALv/////8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/z//w8AAAAAAAAAAAAAAAAAAAAAAADAwP///w=='
 };
 function fingerprint(p,idx){
 let h=17;for(let i=0;i<p.length;i++)h=Math.imul(h^Math.round(p[i]*10000),16777619);
 for(let i=0;i<idx.length;i++)h=Math.imul(h^idx[i],16777619);return h>>>0;
}
 for(const group of rigNodes)group.traverse(o=>{
   const g=o.geometry;
   if(!o.isMesh||!g?.index||!g.attributes.rainPanel||g.userData.trim18)return;
   g.userData.trim18=true;
   const index=g.index.array,attrs=g.attributes,count=attrs.position.count;
   const pack=count===12136&&index.length===66000;
   const rigid=pack||count===3308||count===2208;
   const mask=rigid&&!g.morphAttributes.position&&hidden[fingerprint(attrs.position.array,index)];
   const bottleAt=21436*3;
   let visible=index,empty=bottleAt;
   if(mask){
     // Compact in first-use order. Keep the original pack attribute alive
     // for the wardrobe's bottle-presence check.
     const bits=atob(mask),ids=new Uint16Array(count),list=[];
     const remap=new Uint16Array(index.length);
     let m=0;
     for(let i=0;i<index.length;i+=3){
       if(i===bottleAt)empty=m;
       const tri=i/3;
       if((!pack||i<bottleAt)&&(bits.charCodeAt(tri>>3)&(1<<(tri&7))))continue;
       for(let j=i;j<i+3;j++){
         const v=index[j];if(!ids[v]){list.push(v);ids[v]=list.length}
         remap[m++]=ids[v]-1;
       }
     }
     visible=remap.slice(0,m);
     for(const [key,a] of Object.entries(attrs)){
       const k=a.itemSize,data=new Float32Array(list.length*k);
       for(let j=0;j<list.length;j++)for(let d=0;d<k;d++)data[j*k+d]=a.array[list[j]*k+d];
       g.setAttribute(key,new T.BufferAttribute(data,k));
     }
   }
   // Preserve dark tones in linear space and original positions, UVs and morphs.
   for(const [key,type,scale] of [['normal',Int16Array,32767],['color',Uint16Array,65535],['rainPanel',Uint8Array,255]]){
     const a=attrs[key];if(!a)continue;
     const data=new type(a.array.length);
     for(let i=0;i<data.length;i++)data[i]=Math.round(Math.min(1,Math.max(0-(key==='normal'),a.array[i]))*scale);
     g.setAttribute(key,new T.BufferAttribute(data,a.itemSize,true));
   }
   if(!o.castShadow||index.length<3000)return;
   const p=attrs.position,cells=new Map(),remap=new Uint16Array(p.count);
   const snap=1/.021;
   for(let i=0;i<p.count;i++){
     const cell=Math.round(p.getX(i)*snap)*65536+Math.round(p.getY(i)*snap)*256+Math.round(p.getZ(i)*snap);
     if(!cells.has(cell))cells.set(cell,i);
     remap[i]=cells.get(cell);
   }
   const proxy=[],unique=new Set(),n=visible.length;
   let proxyEmpty=0;
   for(let i=0;i<n;i+=3){
     if(pack&&i===empty)proxyEmpty=proxy.length;
     const a=remap[visible[i]],b=remap[visible[i+1]],c=remap[visible[i+2]];
     if(a===b||b===c||a===c)continue;
     // Ignore coincident cyclic duplicates but keep opposite winding.
     const key=a<b&&a<c?a*2**32+b*65536+c:b<c?b*2**32+c*65536+a:c*2**32+a*65536+b;
     if(!unique.has(key)){unique.add(key);proxy.push(a,b,c)}
   }
   if(!mask&&(!proxy.length||proxy.length>.8*n))return;
   const both=new Uint16Array(n+proxy.length);
   both.set(visible);both.set(proxy,n);
   g.setIndex(new T.BufferAttribute(both,1));g.setDrawRange(0,n);
   // hiker.js still supplies the authored index count when the bottle
   // comes out. Normalize both before the depth pass and off-camera.
   const drinking=()=>pack&&(g.drawRange.count===bottleAt||g.drawRange.count===empty);
   let current=n;
   o.onBeforeShadow=()=>{
     const out=drinking();current=out?empty:n;
     g.setDrawRange(n,out?proxyEmpty:proxy.length);
   };
   o.onAfterShadow=()=>g.setDrawRange(0,current);
   o.onBeforeRender=()=>{if(pack)g.setDrawRange(0,drinking()?empty:n)};
 });
}
