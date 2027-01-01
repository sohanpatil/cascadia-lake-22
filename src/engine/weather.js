// A hike-clock forecast: stopping the clock freezes the front and restarting
// a race gives every hiker the same conditions, regardless of frame rate.
function makeWeather(scene,cam,sun,drops) {
  const T=THREE, fog=scene.fog, sky=scene.background;
  const hemi=scene.children.find(light=>light.isHemisphereLight);
  const sunBase=sun.intensity, hemiBase=hemi?hemi.intensity:0;
  const mist=new T.Color(0xc4d0cf), cloud=new T.Color(0x98adb7);
  const diffuse=new T.Color(0xeaf4ff), stormDiffuse=new T.Color(0xd1e6fb);
  const clearSun=new T.Color(0xfff5e5), stormSun=new T.Color(0xe0ecfb);
  const geo=drops.geometry, pos=geo.attributes.position;
  const count=pos.count/2;
  // Paired vertices share one seed, so even a streak crossing the
  // recycling plane stays 13.5 cm long. Wind is continuous on both ends.
  const tip=new Uint8Array(pos.count);
  for(let i=1;i<tip.length;i+=2)tip[i]=1;
  geo.setAttribute('rainTip',new T.BufferAttribute(tip,1));
  const drift={value:new T.Vector3()};
  drops.userData.drift=drift.value;
  drops.material.onBeforeCompile=shader=>{
    shader.uniforms.drift20=drift;
    shader.vertexShader='attribute float rainTip; uniform vec3 drift20;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      transformed.y=mod(position.y+11.-drift20.y,11.)-.135*rainTip;
      transformed.xz=position.xz+drift20.xz*(5.5-transformed.y);
    `);
  };
  const result={name:'Drizzle',risk:.9,effort:1};
  const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
  const edge=(t,a,b)=>smooth((t-a)/(b-a));
  // Hike time drives the atmosphere. Sub-minute squalls ride a slower front,
  // giving the descent different conditions without introducing race RNG.
  const dawn26=new T.Color(0xffce9d),dusk26=new T.Color(0xaac3e4);
  const dawnFog26=new T.Color(0xe1d3bc),duskFog26=new T.Color(0x7892ab);
  const honey35=new T.Color(0xffda9d), steam35=new T.Color(0xeee1c1);
  function rain(t){
    const bank=.47+.26*Math.sin(t*.012-.59)+.19*Math.sin(t*.027-.97)+.13*Math.cos(t*.0097-.28);
    const showers=.36*Math.sin(t*.049-.5)+.17*Math.cos(t*.104+1);
    return edge(bank+showers,.14,.91);
  }
  // Forecast only samples the rain curve, never lights or the live scene.
  const band=wet=>wet>.68?2:wet>.18?1:0;
  let checked=-1,current=-1,change=0,event='';
  function forecast(seconds,wet){
    const now=Math.floor(seconds),level=band(wet);
    if(now===checked&&current===level)return;
    if(level!==current||now<checked||now>=change){
      current=level;
      for(change=now+1;change<=now+600;change++){
        const next=band(rain(change));
        if(next===level)continue;
        event=next===2?'Heavy rain':next===0?'Rain stops':level===2?'Rain eases':'Rain';
        break;
      }
      if(change>now+600)event='';
    }
    const left=change-now;
    result.forecast28=event?event+' in '+(left>=60?Math.floor(left/60)+'m ':'')+(left%60)+'s':level?'Steady rain':'Dry ahead';
    checked=now;
  }
  // A moving break in the clouds crosses the creek. Its position depends
  // only on hike time, station and outing, including after a chapter jump.
  // Thin showers locally, preserving both thresholds used by the forecast.
  function localRain(t,reach,offset){
    const w=rain(t);
    if(!reach||w<=.18)return w;
    const gap=edge(Math.cos(.113*t+offset+.76*Math.sin(.051*t)),-.74,.89);
    const margin=w>.68 ? .54*(w-.68) : .84*Math.min(w-.18,.68-w);
    return w-reach*gap*margin;
  }
  return function updateWeather(seconds,altitude=0,exposure=0,distance=0,seed=0){
    const phase=seconds*.128;
    const reach=edge(distance,920,939)*(1-edge(distance,1301,1320));
    const offset=.039*(distance-920)+Math.imul(seed,0x9e3779b1)*(Math.PI/2147483648);
    const wet=localRain(seconds,reach,offset), cloudCover=.31*localRain(seconds+6,reach,offset)+.69*wet;
    forecast(seconds,wet);
    const haze=.48*wet+.52*localRain(seconds-7,reach,offset);
    // A short rain history gives deterministic ponding and stream response
    // after a chapter jump, resume or second race leg. No frame integrator.
    const recent=localRain(Math.max(0,seconds-11),reach,offset);
    const storm=.28*wet+.33*recent+.24*localRain(Math.max(0,seconds-24),reach,offset)+.15*localRain(Math.max(0,seconds-41),reach,offset);
    result.runoff29=edge(storm,.11,.82);
    result.pools29=edge(.39*wet+.61*storm,.09,.91);
    result.precip29=edge(wet,.18,.26)*wet;
    const front=reach?reach*edge(Math.sin(.217*seconds+offset),-.65,.94):0;
    const gust=.5+.28*Math.sin(phase*7)+.16*Math.sin(phase*12+.7)+.06*Math.sin(phase*31)+.22*front*wet;
    const minutes=(430+Math.floor(seconds/15))%1440;
    if(result.minute26!==minutes){
      result.minute26=minutes;
      result.clock26=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
    }
    const hour=(7+1/6+seconds/900)%24;
    const solar=Math.cos((hour-12.92)*Math.PI/12);
    const daylight=edge(solar,-.24,.51),gold=edge(solar,-.08,.29)*(1-edge(solar,.42,.89))*(1-cloudCover*.77);
    const shadow=1-daylight;
    // Low cloud closes over the exposed traverse and the lake in bands.
    const cloudBank=edge(haze+.32*recent,.56,1.16)*(.66+.34*Math.sin(seconds*.046+altitude*.012));
    // A damp bank slides down the forest in layers. Elevation changes
    // the phase continuously, with no dependence on frame count.
    const roll=.5+.5*Math.sin(.078*seconds+.094*altitude+1.38*Math.sin(seconds*.037-.042*altitude));
    result.mist31=edge(roll,.16,.97)*edge(storm,.12,.88);
    fog.density=.033+.023*haze+.0018*gust+.003*shadow+cloudBank*(.011+.024*exposure)+.008*result.mist31*(1-exposure);
    fog.color.copy(mist).lerp(cloud,cloudCover).lerp(dawnFog26,gold*.32).lerp(duskFog26,shadow*.82);
    sun.color.copy(clearSun).lerp(stormSun,cloudCover).lerp(dawn26,gold*.71).lerp(dusk26,shadow*.84);
    sun.intensity=sunBase*(1.04-.49*cloudCover)*(.41+.59*daylight);
    if(hemi){
      hemi.color.copy(diffuse).lerp(stormDiffuse,cloudCover).lerp(dusk26,shadow*.58);
      hemi.intensity=hemiBase*(1.01-.1*cloudCover)*(.58+.42*daylight);
    }
    const breaks=(1-cloudCover)*(.5+.5*Math.sin(.091*seconds+.7*Math.sin(seconds*.034)))
    sun.intensity*=.95+.23*breaks
    sun.color.g*=1-.03*breaks;sun.color.b*=1-.09*breaks
    fog.color.r*=1+.038*breaks;fog.color.b*=1-.017*breaks
    if(reach){
      // Let the canopy's existing projected light and shafts reappear as
      // the veil lifts. Retain cool skylight in the shadows below the trees.
      const opening=edge(solar,-.18,.18)*(1-edge(cloudCover,.12,.76))*(.58*reach+.42*front);
      const overcast=reach*edge(cloudCover,.38,.94);
      const spray=1-edge(Math.min(Math.abs(distance-965),Math.abs(distance-1120)),4,25);
      fog.density+=reach*spray*(.002+.006*result.runoff29)-.011*opening;
      fog.color.lerp(steam35,.57*opening);
      sun.color.lerp(honey35,.76*opening);
      sun.intensity*=1+.68*opening-.16*overcast;
      if(hemi)hemi.intensity*=1-.09*overcast-.045*opening;
    }
    result.baseFog29=fog.density;
    if(sky&&sky.isColor)sky.copy(fog.color);
    const wind=.026+(.045+.16*wet)*gust;
    const depthWind=.032*Math.sin(phase*5)*(.25+wet);
    const visible=Math.round(count*edge(wet,.18,.26)*(.09+.91*wet));
    geo.setDrawRange(0,visible*2);
    drops.material.opacity=edge(wet,.18,.26)*(.108+.177*wet+.038*gust);
    drops.frustumCulled=false;
    drift.value.set(wind,0,depthWind);
    result.name=wet>.68?'Squall':wet>.18?'Rain':'Drizzle';
    result.wet26=wet;
    result.wind26=gust*(.31+.69*exposure);
    result.temp26=10.6+5.5*solar-.0069*altitude-2.9*cloudCover;
    result.risk=.9+.46*wet;
    result.effort=1+.08*wet;
    return result;
  };
}

// A low patch of duff holds water, while exposed rock sheds it in a
// thinner film. Both the tread contact and the terrain use this mask.
function basin29(noise,stone){
 const low=smooth21(-.38,-1.25,noise)
 return low*(1-.38*min(1,stone))
}
function poolUnder29(x,z){
 const d=-z,u=x-path(z)
 if(deck25(d)||abs(u)>=1.46)return 0
 return weather.pools29*basin29(soil25(d>6000?-u:u,station25(d)),max(.81*talus25(d),3*stone25(u,d),typeof cobble35==="function"?9*cobble35(d,u):0))
}
// Sample only the tiles that could contain a crown above this hiker.
// Branch tips admit rain. The thick inner canopy shields more of it.
function cover29(x,z,tiles){
 if(!tiles)return 0
 let cover=0
 for(let i=Math.floor((-z-5)/12);i<=Math.floor((-z+5)/12);i++){
  const trees=tiles.get(i)?.trees
  if(!trees)continue
  for(const tree of trees){
   if(tree.r<.34)continue
   const dx=x-tree.x,dz=z-tree.z,d2=dx*dx+dz*dz
   const radius=2.28+tree.r*2.62,r2=radius*radius
   if(d2<r2)cover=max(cover,.89*smooth21(1,.23,d2/r2))
  }
 }
 return cover
}
function rainContact29(p,x,z){
 p.cover29=cover29(x,z,typeof pages==='undefined'?null:pages.active)
 p.pool29=poolUnder29(x,z)
 const skin=deck25(-z)?.17*weather.runoff29:.21*p.pool29
 p.footing.grip=max(.19,p.footing.grip-skin)
}
function rainSound29(){
 if(state!=='play')return 1
 const a=player.shelter?1:player.cover29||0
 const shade=people.length===2?(a+(people[1].shelter?1:people[1].cover29||0))*.5:a
 return 1-.55*shade
}
