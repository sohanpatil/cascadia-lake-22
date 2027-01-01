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
#define DOUBLE_SIDED
#define USE_SHADOWMAP
#define SHADOWMAP_TYPE_PCF_SOFT
uniform mat4 viewMatrix;
uniform vec3 cameraPosition;
uniform bool isOrthographic;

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
 
  void main(){
   vec3 p=point25;
   vec3 viewDir=normalize(cameraPosition-p);
   vec2 st=p.xz,drift=vec2(sec25*.0034,-sec25*.0026);
   vec4 s=texture2D(noise25,st*vec2(.039,.115)+drift);
   vec4 r=texture2D(noise25,st*vec2(.11,.063)-drift.yx);
   vec4 q=texture2D(noise25,.014*st+drift*.12);
   float distance25=length(cameraPosition-p);
   float calm=1.-smoothstep(7.,100.,distance25);
   float nearEdge=1.-smoothstep(.0,2.7,tag25.x);
   vec2 slope=(s.ba+r.ab-1.)*(.019+.007*weather25)+(s.rg-r.rg)*calm*.028;
   vec3 n=normalize(vec3(slope.x,1.,slope.y));
   vec3 dir=reflect(-viewDir,n);
   float glance=clamp(dot(viewDir,n),0.,1.);
   float fresnel=.05+.95*pow(1.-glance,4.);
   float riffle=smoothstep(.63,.92,s.g*.42+r.b*.47+q.a*.19)*.24;
   vec3 deep=vec3(.044,.152,.132);
   vec3 edge=mix(vec3(.204,.275,.204),vec3(.217,.394,.328),r.a);
   vec3 c=mix(deep,edge,nearEdge);
   vec3 reflection=day25(dir);
   // Short capillary lines break up the long mountain reflection.
   float crest31=smoothstep(.64,.96,s.g*.43+r.g*.31+q.g*.26);
   c=mix(c,reflection,fresnel*.15+riffle*.62+.16*crest31);
   c*=.90+.15*q.b+.06*s.b;
   float glint30=max(0.,dot(dir,normalize(vec3(-.58,.46,-.55))));
   c+=(pow(glint30,260.)+.26*pow(glint30,36.))*vec3(.48,.42,.31)*(1.-.89*weather25);
   // Rain rings advance at independent phases and broaden near shore.
   vec2 cell=fract(st*2.4)-.5;
   float phase=fract(sec25*1.13+texture2D(noise25,floor(st*2.4)/256.).g);
   float ring=abs(length(cell)-phase*.45);
   float fw=fwidth(ring);
   c+=vec3(.12,.137,.123)*calm*(.3+.7*weather25)*(1.-phase)*(1.-smoothstep(.0,.013+fw,ring))*(1.-smoothstep(.044,.23,fw));
   c+=vec3(.054,.067,.071)*smoothstep(.69,.94,s.a)*nearEdge;
   c=mix(c,reflection*.94,smoothstep(102.,341.,distance25));
   float transmit=clamp(.71-.53*fresnel+.19*(s.a-r.a)+.34*nearEdge+.16*crest31,.19,.95);
   gl_FragColor=vec4(c,aperture25*mix(transmit,1.,smoothstep(205.,380.,distance25)));
  }