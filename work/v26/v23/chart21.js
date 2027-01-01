// Offline reference drawing. The trail line and terrain samples remain in
// their real-world frame. Only the distance marker comes from the game.
function showChart21(id,distance=0){
 const host=document.getElementById(id)
 if(!host||typeof host.querySelector!=='function')return
 const clampStation=d=>Math.min(300,Math.max(0,Number(d)||0))
 const station=clampStation(distance)
 if(host.chart21Station===station)return
 host.chart21Station=station
 const old=host.querySelector('details')
 const expanded=old?old.open:innerWidth>800&&innerHeight>1000
 const mapX=p=>326+p[5]*1.09,mapY=p=>17-p[6]*1.09
 const altX=p=>34+.97*p[0],altY=p=>160-(p[3]-325)*.77
 function sample(d){
  const n=Math.min(59,Math.floor(d/5)),f=d/5-n
  return profile21[n].map((v,i)=>v+(profile21[n+1][i]-v)*f)
 }
 function pathFor(data,x,y){
  return 'M'+data.map(p=>x(p).toFixed(2)+','+y(p).toFixed(2)).join('L')
 }
 const here=sample(station),brook=sample(101),route=pathFor(profile21,mapX,mapY)
 const walked=pathFor([...profile21.filter(p=>p[0]<station),here],mapX,mapY)
 const hills=pathFor(profile21,altX,altY)
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="#10201e" stroke-width="1.6"/>'
 host.innerHTML=`<details style="margin:8px 0;font-size:12px;color:#c1cec5" ${expanded?'open':''}>
 <summary style="color:#f6cc92;cursor:pointer;padding:3px 0"><span style="float:right;font-variant-numeric:tabular-nums">${Math.floor(station)} / 300 m</span>Trail 702 · Map &amp; elevation</summary>
 <svg viewBox="0 0 350 183" style="display:block;width:100%;margin:5px 0;cursor:crosshair;border-radius:7px;background:#0b1918;font:11px system-ui;fill:#d3ddd5" role="img" aria-label="Lake 22 reference route running west. Ground elevation increases from about 330 to 379 metres.">
 <path d="M14 41H336 M14 78H336 M85 10V101 M170 10V101 M255 10V101" stroke="#243633"/>
 <path d="M21 32V14L17 23M21 14L25 23 M51 21V25H105.5V21" stroke="#b1c6bb" fill="none"/>
 <text x="17" y="45">N</text><text x="65" y="20">50 m</text>
 <path d="${route}" fill="none" stroke="#a3c3ad" stroke-width="3" stroke-linejoin="round"/>
 <path d="${walked}" fill="none" stroke="#f5b267" stroke-width="3" stroke-linejoin="round"/>
 <text x="313" y="21" text-anchor="end">Trailhead</text><text x="19" y="83">300 m</text>
 <path d="M${mapX(brook)} 48V${mapY(brook)}" stroke="#86c9de" stroke-dasharray="2 2"/>
 <text x="${mapX(brook)}" y="42" text-anchor="middle" fill="#9ed7eb">Hemple Creek ≈101 m</text>
 ${dot(mapX(brook),mapY(brook),4,'#9ed7eb')}${dot(326,17,3.5,'#d3ddd5')}${dot(mapX(profile21[60]),mapY(profile21[60]),3.5,'#d3ddd5')}
 ${dot(mapX(here),mapY(here),5.2,'#ffb961')}
 <path d="M34 118H325 M34 140H325 M34 161H325" stroke="#324542"/>
 <text x="6" y="122">380</text><text x="6" y="162">325</text>
 <path d="${hills}L325 161H34Z" fill="#78ab9044"/><path d="${hills}" fill="none" stroke="#a9d2b4" stroke-width="1.6"/>
 ${dot(altX(sample(148)),altY(sample(148)),3.8,'#93c9de')}
 <text x="178" y="112" text-anchor="middle" fill="#93c9de">Game ford · 148 m</text>
 <path d="M${altX(here)} 116V162" stroke="#e5b479" stroke-dasharray="2 3"/>
 ${dot(altX(here),altY(here),4.6,'#ffb961')}
 <g text-anchor="middle"><text x="34" y="176">0 m</text><text x="131" y="176">100</text><text x="228" y="176">200</text><text x="325" y="176">300 m</text></g>
 <g fill="none" stroke="#fff" stroke-width="1.5" visibility="hidden"><circle r="7"/><circle r="6"/></g>
 </svg>
 <output style="display:block;color:#f0e6d1;font-variant-numeric:tabular-nums"></output>
 <label style="display:block;margin-top:5px">Explore distance along trail<input type="range" min="0" max="300" step="1" value="${Math.round(station)}" aria-label="Inspect reference distance in metres" style="width:100%;margin:3px 0;accent-color:#ecb774"></label>
 <div style="font-size:11px;line-height:1.36">USFS route · USGS 3DEP terrain. Orange shows game progress. The grade follows sampled terrain. Bends, tread and ford are artistic interpretations. For play only.</div>
 </details>`
 const svg=host.querySelector('svg'),slider=host.querySelector('input'),label=host.querySelector('output')
 const marker=svg.querySelector('g[visibility]')
 function inspect(d){
  const p=sample(d)
  label.textContent=d+' m  ·  ≈'+Math.round(p[3])+' m elevation  ·  Bearing '+Math.round(p[4])+'°'
  marker.setAttribute('visibility',Math.abs(d-station)<1?'hidden':'visible')
  marker.children[0].setAttribute('cx',mapX(p));marker.children[0].setAttribute('cy',mapY(p))
  marker.children[1].setAttribute('cx',altX(p));marker.children[1].setAttribute('cy',altY(p))
 }
 slider.oninput=()=>inspect(+slider.value)
 svg.onclick=e=>{
  const rect=svg.getBoundingClientRect(),x=350*(e.clientX-rect.left)/rect.width,y=183*(e.clientY-rect.top)/rect.height
  let nearest=0,best=Infinity
  if(y>108)nearest=Math.round(clampStation((x-34)/.97))
  else for(let d=0;d<=300;d++){
   const p=sample(d),err=(x-mapX(p))**2+(y-mapY(p))**2
   if(err<best){best=err;nearest=d}
  }
  if(y<=108){
   // Snap a touch anywhere inside a landmark dot to its exact station.
   for(const stop of [0,101,300]){
    const pt=sample(stop)
    if(Math.hypot(x-mapX(pt),y-mapY(pt))<=5)nearest=stop
   }
  }
  slider.value=nearest;inspect(nearest)
 }
 host.onkeydown=e=>{if(e.key===' '||e.key==='Enter'||e.key.startsWith('Arrow'))e.stopPropagation()}
 inspect(+slider.value)
}
