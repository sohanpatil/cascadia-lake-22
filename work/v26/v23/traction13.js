// Sample the uppermost contact, using the same barycentric test as walk().
// Pass the unfiltered collision height, not the animated boot or hip height.
function support18(x,z,height){
  let top=ground(x,z), hit=null;
  const bucket=cells[gridKey(x,z)];
  if(bucket)for(let i=0;i<bucket.length;i++){
    const f=bucket[i];
    if(x<f.l||x>f.r)continue;
    const dx=x-f.x,dz=z-f.z;
    const a=dx*f.ax+dz*f.az,b=dx*f.bx+dz*f.bz;
    if(a<0||b<0||a+b>1)continue;
    const y=f.y+a*f.ay+b*f.by;
    if(y>top){top=y;hit=f}
    if(hit&&top===height)break;
  }
  return hit
}
function footing13(x,z,height,wet,route){
  const hit=support18(x,z,height)
  const material=hit?(hit.surface||'stone'):'soil';
  let grip,label;
  switch(material){
    case 'root':label=wet?'Slick root':'Exposed root';grip=wet?.48:.77;break;
    case 'cedar':label=wet?'Wet cedar':'Cedar';grip=wet?.82:.96;break;
    case 'steps':label=wet?'Wet steps':'Stone steps';grip=wet?.86:1;break;
    case 'moss':label=wet?'Wet moss':'Moss';grip=wet?.38:.66;break;
    case 'gravel':label=wet?'Wet gravel':'Gravel';grip=wet?.59:.78;break;
    case 'stone':label=wet?'Wet rock':'Rock';grip=wet?.46:.88;break;
    default:{
      // Route labels describe a lane. Only a collision with an actual
      // tread grants the grip of the constructed surface.
      const loose=Math.abs(x-path(z))>1.08||route?.label==='Wet scramble';
      label=wet?'Mud':loose?'Loose soil':'Packed soil';
      grip=wet?.54:loose?.81:.98;
    }
  }
  // Centered support under a boot smooths tiny scanned facets. Retain
  // some face slope on rocks, using the exact tread slope on steps to
  // avoid mistaking the next riser for a slant. Positive is +X or +Z.
  const tread=material==='cedar'||material==='steps';
  let cross=0,descent=0;
  if(!tread){
    cross=(walk(x-.09,z)-walk(x+.09,z))/.18;
    descent=(walk(x,z-.135)-walk(x,z+.135))/.27;
  }
  if(hit){
    const weight=tread?1:.28;
    const dx=hit.ax*hit.ay+hit.bx*hit.by,dz=hit.az*hit.ay+hit.bz*hit.by;
    cross=cross*(1-weight)-weight*Math.max(-1,Math.min(1,dx));
    descent=descent*(1-weight)-weight*Math.max(-1,Math.min(1,dz));
  }
  cross=Math.max(-1,Math.min(1,cross));
  descent=Math.max(-1,Math.min(1,descent));
  return {label,grip,cross,descent};
}
