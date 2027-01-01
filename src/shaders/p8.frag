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


      uniform float clock25,density25;
      uniform vec3 mist25;
      uniform sampler2D waves25;
      varying vec3 world,current;
      varying vec2 st;
      void main(){
        vec2 q=st+vec2(.074*sin(st.y*3.4+st.x),.081*cos(st.x*1.22+st.y));
        vec2 a=texture2D(waves25,q*vec2(.29,.43)-vec2(clock25*.36,clock25*.031)).rg-.5;
        vec2 b=texture2D(waves25,q.yx*vec2(.73,.54)-vec2(.019, .71)*clock25+.12*a).rg-.5;
        float fizz=texture2D(waves25,q*vec2(.62,1.41)-vec2(clock25*.89,0.)+.13*b).g;
        vec3 N=normalize(vec3(a.x+b.y+current.z*.5,1.,a.y+b.x));
        vec3 V=normalize(cameraPosition-world);
        float fresnel=pow(1.-clamp(dot(V,N),0.,1.),3.);
        float shine=pow(max(0.,dot(N,normalize(V+normalize(vec3(-.43,.91,.24))))),82.);
        float bank=.65*smoothstep(.46,.96,current.y);
        float braid=texture2D(waves25,q*.112+vec2(-.127,.019)*clock25).r;
        // Braid the whitewater along the direction of the channel. Coarse
        // eddies travel more slowly than narrow streaks over the ledge.
        float race31=q.x-.79*clock25;
        float eddy31=.5+.5*sin(q.y*6.2+.49*sin(q.y*13.+race31)+1.6*sin(1.8*race31+q.y)+2.6*b.x);
        float braid31=.5+.5*sin(q.y*14.+1.4*sin(q.y*7.+race31*1.4)+1.8*sin(q.x*4.-clock25*4.37+q.y*3.8)+6.1*a.x);
        float churn31=.30*eddy31+.23*braid31+.35*current.x+.76*(fizz-.5)+.27*abs(current.z)+bank*.11;
        float foam=smoothstep(.585,.858,churn31)*(.55+.45*smoothstep(.32,.68,braid));
        vec3 bed=mix(vec3(.005,.017,.016),vec3(.027,.083,.071),clamp(fizz+.42*(eddy31-.5),0.,1.));
        vec3 reflected=mix(vec3(.025,.058,.046),vec3(.24,.31,.35),smoothstep(.13,.76,reflect(-V,N).y));
        vec3 c=mix(bed,reflected,.09+.48*fresnel)+.42*shine;
        c=mix(c,vec3(.54,.69,.73),foam*(.39+.61*fizz));
        c*=.40+.60*smoothstep(1.23,2.62,abs(st.x));
        // The contact field is negative under each exposed stone.
        c*=1.+.72*min(0.,current.y);
        float depth=distance(cameraPosition,world)*density25*.74;
        gl_FragColor=vec4(mix(c,mist25,1.-exp(-depth*depth)),1.);
#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif
gl_FragColor = linearToOutputTexel( gl_FragColor );
      }