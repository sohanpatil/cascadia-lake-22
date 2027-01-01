// Geographic reference and station profile for the full out, loop and return.
function showChart21(id,distance=0){
 const host=document.getElementById(id)
 if(!host||typeof host.querySelector!=='function')return
 const {points,landmarks,lakeStart:out,lakeEnd:end,length:len}=journey25
 const clamp=d=>Math.min(len,Math.max(0,Number(d)||0)),station=clamp(distance)
 if(host.chart21Station===station)return
 host.chart21Station=station
 const expanded=host.querySelector('details')?.open??(innerWidth>800&&innerHeight>1000)
 const sample=d=>{
  const n=Math.min(points.length-2,Math.floor(clamp(d)/5)),f=clamp(d)/5-n
  return points[n].map((v,i)=>v+(points[n+1][i]-v)*f)
 }
 const X=p=>185+(p[1]-points[0][1])*74500*.071,Y=p=>14+(points[0][2]-p[2])*111190*.071
 const U=p=>37+p[0]*298/len,V=p=>198-(p[3]-310)*.103
 const coord=(x,y)=>x.toFixed(2)+','+y.toFixed(2)
 const line=(list,x,y)=>'M'+list.map(p=>coord(x(p),y(p))).join('L')
 const dot=(d,x,y,r,c)=>'<circle cx="'+x(sample(d))+'" cy="'+y(sample(d))+'" r="'+r+'" fill="'+c+'" stroke="#0b1918" stroke-width="1.3"/>'
 const map=points.slice(0,end/5+1),lake=map.slice(out/5),hills=line(points.filter((_,i)=>!(i%3)||i===points.length-1),U,V)
 const turnPins=(journey25.turns26||[]).map(([d])=>dot(d,X,Y,2.15,'#ffd489')).join('')
 const contours=journey25.contours26||''
 const gone=points.slice(0,Math.ceil(station/5)).concat([sample(station)])
 const title=(d,t,x,y)=>'<path d="M'+coord(X(sample(d)),Y(sample(d)))+' L'+(x-7)+' '+(y-3)+'" fill="none" stroke="#618d86" stroke-dasharray="2 2"/>'+dot(d,X,Y,3,'#9acdc6')+'<text x="'+x+'" y="'+y+'">'+t+'</text>'
 host.innerHTML=`<details style="margin:8px 0;font-size:12px;color:#c1cec5" ${expanded?'open':''}>
 <summary style="cursor:pointer;color:#f6cc92;padding:4px 0"><span style="float:right;font-variant-numeric:tabular-nums">${Math.floor(station).toLocaleString('en-US')} / 10,200 m</span>Trail 702 · Map &amp; elevation</summary>
 <svg viewBox="0 0 350 220" role="img" aria-label="Trail 702 climbs from 330 metres to Lake 22 at 739 metres, circles the lake and descends to the trailhead." style="display:block;width:100%;margin:6px 0;cursor:crosshair;background:#0b1918;border-radius:7px;font:11px system-ui;fill:#d3ddd5">
 <path d="${contours}" stroke="#28423e" stroke-width=".6" fill="none"/>
 <path d="M12 40H335M12 80H335M12 120H335M90 5V139M180 5V139M270 5V139" stroke="#213430"/>
 <path d="M24 30V11L20 20M24 11L28 20 M49 23V27H84.5V23" stroke="#b3cfc3" fill="none"/>
 <text x="20" y="42">N</text><text x="48" y="21">500 m</text>
 <path d="${line(lake,X,Y)}Z" fill="#286177"/>
 <path d="${line(map,X,Y)}" fill="none" stroke="#a3c3ad" stroke-linejoin="round" stroke-width="2.4"/>
 <path d="${line(gone,X,Y)}" fill="none" stroke="#f5b267" stroke-linejoin="round" stroke-width="2.4"/>
 ${turnPins}
 ${title(0,'Trailhead',211,17)}${title(965,'Twentytwo Creek',211,37)}${title(2415,'Talus slope',211,57)}${title(out,'Lake 22 · 4.2 km',211,95)}${title(5200,'Pilchuck cirque',211,129)}
 ${dot(station,X,Y,5.5,'#ffb961')}
 <path d="M37 152H335 M37 175H335 M37 198H335" stroke="#314642"/>
 <text x="6" y="156">750</text><text x="6" y="200">310</text>
 <path d="M${U(sample(out))} 146V198H${U(sample(end))}V146Z" fill="#2b637457"/>
 <path d="${hills}L335 198H37Z" fill="#78ab9044"/><path d="${hills}" fill="none" stroke="#a9d2b4" stroke-width="1.5"/>
 <path d="M${U(sample(station))} 146V199" stroke="#e5b479" stroke-dasharray="2 3"/>
 ${dot(station,U,V,4.7,'#ffb961')}
 <g text-anchor="middle"><text x="37" y="213">0 km</text><text x="160" y="213">4.2</text><text x="212" y="213">6.0</text><text x="323" y="213">10.2</text></g>
 <path id="bearing26" d="M0 -11L-3 -5L3 -5Z" fill="#f8d7aa" stroke="#071615" stroke-width="1"/>
 <g fill="none" stroke="#fff" stroke-width="1.4" visibility="hidden"><circle r="7"/><circle r="6"/></g></svg>
 <output style="display:block;font-variant-numeric:tabular-nums;color:#f0e6d1"></output>
 <input type="range" min="0" max="${len}" step="1" value="${Math.round(station)}" aria-label="Explore distance in game metres" style="width:100%;margin:6px 0;accent-color:#ecb774">
 <div style="font-size:11px;line-height:1.35">Orange marks your trail position. Gold dots mark major bends. Blue marks the lake loop. 80 m contours · USFS route · USGS 3DEP · Game scale only.</div></details>`
 const svg=host.querySelector('svg'),marker=svg.querySelector('g[visibility]'),slider=host.querySelector('input'),label=host.querySelector('output')
 function inspect(d){
  const p=sample(d)
  let stop=landmarks[0]
  for(const row of landmarks){if(row[0]>d)break;stop=row}
  const leg=d>=len?'Finish':d>=end?'Return':d>=out?'Loop':'Ascent'
  const a=sample(Math.max(0,d-15)),b=sample(Math.min(len,d+15))
  const bearing=(Math.round(Math.atan2(X(b)-X(a),Y(a)-Y(b))*180/Math.PI)+360)%360
  const slopes=Math.round(100*(b[3]-a[3])/(b[0]-a[0]))
  const bend=(journey25.turns26||[]).find(([at])=>Math.abs((d>=end?len-at:at)-d)<13)
  const name=bend?(bend[1]*(d>=end?-1:1)>0?'Right switchback':'Left switchback'):stop[1]
  const compass=['N','NE','E','SE','S','SW','W','NW'][Math.round(bearing/45)%8]
  label.textContent=d.toLocaleString('en-US')+' m · '+leg+' · '+name+' · ≈'+Math.round(p[3])+' m elevation · '+(slopes>0?'+':'')+slopes+'% · '+compass+' '+bearing+'°'
  svg.querySelector('#bearing26')?.setAttribute('transform','translate('+X(p)+' '+Y(p)+') rotate('+bearing+')')
  marker.setAttribute('visibility',Math.abs(d-station)<1?'hidden':'visible')
  marker.children[0].setAttribute('cx',X(p));marker.children[0].setAttribute('cy',Y(p))
  marker.children[1].setAttribute('cx',U(p));marker.children[1].setAttribute('cy',V(p))
 }
 slider.oninput=()=>inspect(+slider.value)
 let profile33=false,return33=false
 function aim33(e){
  const rect=svg.getBoundingClientRect(),x=350*(e.clientX-rect.left)/rect.width,y=220*(e.clientY-rect.top)/rect.height
  let d=0,err=Infinity
  if(e.type!=='pointermove'){
   profile33=y>=143;return33=+slider.value>=end
  }
  if(profile33)d=Math.round(clamp((x-37)*len/298))
  else{
   for(const p of map){
    const delta=(x-X(p))**2+(y-Y(p))**2
    if(delta<err){d=p[0];err=delta}
   }
   for(const k of [0,965,2415,out,5200])if(Math.hypot(x-X(sample(k)),y-Y(sample(k)))<5){d=k;break}
   if(d<=out&&return33)d=len-d
  }
  slider.value=d;slider.dispatchEvent(new Event('input',{bubbles:true}))
 }
 if(id==='pauseRoute'){
  svg.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   svg.setPointerCapture(e.pointerId);aim33(e)
  }
  svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))aim33(e)}
  svg.onpointerup=e=>{if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId)}
 }else svg.onclick=aim33
 host.onkeydown=e=>{if(e.key===' '||e.key==='Enter'||e.key.startsWith('Arrow'))e.stopPropagation()}
 inspect(+slider.value)
}
