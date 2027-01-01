#version 300 es
precision mediump sampler2DArray;
#define varying in
layout(location = 0) out highp vec4 pc_fragColor;
#define gl_FragColor pc_fragColor
#define gl_FragDepthEXT gl_FragDepth
#define texture2D texture
#define textureCube texture
#define texture2DProj textureProj
#define texture2DLodEXT textureLod
#define texture2DProjLodEXT textureProjLod
#define textureCubeLodEXT textureLod
#define texture2DGradEXT textureGrad
#define texture2DProjGradEXT textureProjGrad
#define textureCubeGradEXT textureGrad
precision highp float;
precision highp int;
#define HIGH_PRECISION
#define SHADER_TYPE ShaderMaterial
#define SHADER_NAME 
#define MIRROR25 1
#define DOUBLE_SIDED
#define USE_SHADOWMAP
#define SHADOWMAP_TYPE_PCF_SOFT
uniform mat4 viewMatrix;
uniform vec3 cameraPosition;
uniform bool isOrthographic;
#define OPAQUE

const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}
vec4 linearToOutputTexel( vec4 value ) { return ( sRGBTransferOETF( value ) ); }


 uniform sampler2D noise25;
 uniform vec3 air25;
 uniform float sec25,weather25,level25,aperture25;
 varying vec3 point25,tag25;
 float billow25(vec2 p){
  return dot(texture2D(noise25,p),vec4(.042,.137,.258,.563));
 }
 vec3 day25(vec3 ray){
  vec2 p=ray.xz/max(ray.y+.265,.095)*vec2(.18,.131);
  vec4 a=texture2D(noise25,p+vec2(.00031*sec25,.00017*sec25));
  float cloud=dot(a.gba,vec3(.063,.199,.738))+.27*billow25(2.64*p-.0004*sec25);
  float light=clamp(dot(ray,normalize(vec3(-.58,.46,-.55))),0.,1.);
  vec3 haze=air25*vec3(.988,.999,1.012);
  vec3 top=mix(vec3(.496,.613,.676),vec3(.391,.468,.515),weather25);
  vec3 veil=mix(top,vec3(.863,.88,.876)-.175*weather25,smoothstep(.21,.87,cloud));
  vec3 skyColor=mix(haze,veil,smoothstep(-.08,.61,ray.y))+pow(light,14.)*vec3(.136,.121,.088)*(1.-.63*weather25);
  // A distant blue-green saddle across the far end of the bowl. Haze
  // separates this skyline from the modeled near headwall and shore.
  if(ray.y<.48){
   vec2 bearing=normalize(ray.xz+vec2(0.,.0001));
   vec2 uv=bearing*.331+cameraPosition.xz*.00022;
   vec4 mass=texture2D(noise25,uv);
   // Ridge layers emerge through moving cloud, strongest toward the
   // basin at the outlet. Use the same bearing for the reflected sky.
   float saddle31=smoothstep(.47,.95,abs(bearing.y));
   float edge=.131+.235*mass.a-.076*mass.b+.028*mass.r+.097*saddle31;
   float tree=.007*texture2D(noise25,uv*5.12).r;
   float low=.049+.151*mass.b+.019*mass.g+tree;
   float crease=texture2D(noise25,uv*2.+vec2(0.,ray.y*.2)).g;
   vec3 base=mix(vec3(.226,.314,.33),air25,.54+.23*weather25+.12*crease);
   float face31=texture2D(noise25,uv*12.5+vec2(2.36,5.11)*ray.y).b;
   float snow31=smoothstep(.23,.29,ray.y+(face31-.6)*.103+.034*(crease-.5));
   base*=.91+.12*crease+.06*face31;
   base=mix(base,vec3(.84,.865,.882)-.21*weather25,.21*snow31);
   skyColor=mix(skyColor,base,.78*(1.-smoothstep(edge-.002,edge+.003,ray.y)));
   skyColor=mix(skyColor,base*vec3(.7,.78,.78),.83*(1.-smoothstep(low-.002,low+.002,ray.y)));
   skyColor=mix(skyColor,air25,.28*(1.-smoothstep(-.035,.076,ray.y)));
  }
  return skyColor;
 }
 vec3 mist25(vec3 rgb,vec3 p){
  float d=length(p-cameraPosition);
  float cloud=billow25((p.zy+p.xx*.41)*vec2(.0016,.0042)+sec25*vec2(.0006,.0001));
  float band=exp(-abs(p.y-cameraPosition.y-57.-80.*(cloud-.5))*.019);
  float air=1.-exp(-d*(.00096+.00079*weather25));
  vec3 c=mix(rgb,air25,air*.83);
  c=mix(c,air25,(.26+.36*weather25)*band*smoothstep(.36,.88,cloud)*smoothstep(45.,169.,d));
  vec3 mid27=mix(cameraPosition,p,.54);
  float bank27=billow25(mid27.xz*.0021+vec2(sec25*.0013,0.));
  float veil27=exp(-.031*abs(mid27.y-cameraPosition.y-18.+65.*(bank27-.5)));
  c=mix(c,air25,.29*veil27*smoothstep(50.,285.,d)*smoothstep(.36,.67,bank27));
  if(d>505.)c=mix(c,day25(normalize(p-cameraPosition)),smoothstep(505.,795.,d));
  return mix(air25,c,aperture25);
 }
 
  uniform sampler2D fissure25;
  void main(){
   vec3 p=point25;
   #ifdef MIRROR25
    p.y=2.*level25-p.y;
    if(p.y<level25)discard;
   #endif
   vec3 norm=normalize(cross(dFdx(p),dFdy(p)));
   norm*=sign(dot(norm,cameraPosition-p));
   vec3 absN=abs(norm);
   vec2 face=vec2(p.z+.63*p.x,p.y+.32*p.x+.22*p.z);
   vec4 detail=texture2D(noise25,face*vec2(.023,.011));
   vec4 slab=texture2D(noise25,face*vec2(.0057,.013)+.014*detail.ba);
   vec4 strata=texture2D(noise25,vec2(face.x+.24*face.y,p.y+.13*p.z)*vec2(.0134,.0023));
   float grit=dot(detail.rgb,vec3(.18,.33,.49));
   float shelf=dot(slab.gba,vec3(.19,.31,.50));
   float seam=abs(fract((face.y+.56*slab.b)*.174+.09*face.x)-.5);
   float breakage=smoothstep(.16,.43,strata.a+.12*(detail.b-.5));
   float cut=mix(.88,1.,smoothstep(.0,.065+fwidth(seam),seam));
   float lum=.45+.42*max(0.,dot(norm,normalize(vec3(.52,.86,-.46))))+.09*absN.y;
   float shadow=tag25.z*(.63+.27*grit+.27*shelf+.13*strata.a)*(.69+.31*breakage)*cut;
   vec3 granite=mix(vec3(.282,.315,.329),vec3(.578,.556,.516),smoothstep(.24,.9,shelf));
   float pocket=tag25.y+.7*(slab.a-.5)+.42*(detail.a-.5)+.18*absN.y;
   vec3 cedar=mix(vec3(.056,.133,.133),vec3(.318,.375,.229),grit);
   vec3 c=mix(granite,cedar,smoothstep(.41,.66,pocket));
   c*=shadow*lum;
   float nearRock=1.-smoothstep(39.,109.,distance(cameraPosition,p));
   if(nearRock>.001){
    vec3 blend27=pow(absN,vec3(4.));
    blend27/=max(.001,dot(blend27,vec3(1.)));
    vec3 basalt=texture2D(fissure25,p.zy*.28).rgb*blend27.x+
      texture2D(fissure25,p.xz*.28).rgb*blend27.y+
      texture2D(fissure25,p.xy*.28).rgb*blend27.z;
    basalt*=.78+.46*slab.b;
    c=mix(c,vec3(.82,.91,1.05)*sqrt(basalt)*(.62+.53*lum),.72*nearRock);
   }
   float field32=tag25.x+.26*(strata.b-.5)+.32*(detail.a-.5);
   float ice32=clamp(.55*fwidth(field32),.07,.22);
   float snow=smoothstep(.85-ice32,.85+ice32,field32+.61*absN.y);
   // Dark vertical seams hold meltwater. Lichen follows the benches
   // and shaded snow fans descend below the exposed summit.
   float elevation31=p.y-level25;
   float headwall31=smoothstep(20.,83.,elevation31)*smoothstep(75.,148.,distance(cameraPosition,p));
   vec2 seam31=vec2(p.z-.16*p.y+.33*p.x+3.1*slab.b,p.y+.14*p.z);
   vec4 rift31=texture2D(noise25,seam31*vec2(.067,.008));
   float fluting31=dot(rift31.rgb,vec3(.28,.46,.26));
   float bench31=smoothstep(.59,.84,.6*shelf+.4*rift31.b+.28*absN.y);
   vec3 schist31=mix(vec3(.092,.133,.166),vec3(.663,.667,.652),smoothstep(.18,.84,fluting31));
   schist31=mix(schist31,vec3(.207,.285,.117),bench31*.89);
   c=mix(c,schist31*lum*(.74+.38*grit),headwall31*.68);
   float bank32=.33*strata.a+.25*slab.g+.19*rift31.a-.13*rift31.b;
   float fringe32=clamp(.55*fwidth(bank32),.06,.19);
   float fan31=smoothstep(.55-fringe32,.55+fringe32,bank32+.42*absN.y);
   snow=max(snow,fan31*headwall31*smoothstep(22.,71.,elevation31)*smoothstep(.17,.48,tag25.x+.44-.66*tag25.y));
   snow*=smoothstep(2.,19.,elevation31);
   c=mix(c,vec3(.914,.942,.963)*(.69+.38*lum),snow);
   // Both the rock and the inverted reflection use the same sun gap.
   float gap30=smoothstep(.34,.71,billow25((p.xz-p.y*vec2(1.,-.6625))*.00146+vec2(-.0015,.00079)*sec25));
   c*=mix(vec3(.78,.84,.91),vec3(1.21,1.115,1.014),gap30*(1.-.72*weather25));
   #ifdef MIRROR25
    c=mix(c,vec3(.086,.201,.19),.22);
   #endif
   vec2 drift31=vec2(.0028*sec25,-.00064*sec25);
   float cloud31=billow25(p.zy*vec2(.00165,.0031)+p.xx*.00088+drift31);
   float cap31=smoothstep(126.,224.,elevation31+92.*(cloud31-.46));
   float vapour31=cap31*smoothstep(.31,.77,cloud31+.1*weather25);
   c=mix(c,air25*1.11,.86*vapour31);
   // Dissolve far waterline ledges at the same depth as the near forest.
   float lip31=(1.-smoothstep(13.,30.,abs(p.x)))*smoothstep(38.,108.,distance(cameraPosition,p));
   gl_FragColor=vec4(mix(mist25(c,p),air25,.66*lip31),1.);
  }