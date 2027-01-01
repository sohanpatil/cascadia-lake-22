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
        float surf=.47*fizz+.34*current.x+.37*abs(a.y)+bank*.18+.29*braid;
        float foam=smoothstep(.68,.904,surf)*(.43+.57*smoothstep(.23,.79,braid));
        vec3 bed=mix(vec3(.026,.058,.053),vec3(.071,.138,.117),fizz);
        vec3 reflected=mix(vec3(.13,.218,.188),vec3(.35,.46,.52),smoothstep(.13,.65,reflect(-V,N).y));
        vec3 c=mix(bed,reflected,.17+.64*fresnel)+.53*shine;
        c=mix(c,vec3(.55,.7,.74),foam*(.41+.53*fizz));
        c*=.52+.48*smoothstep(1.18,2.21,abs(st.x));
        float depth=distance(cameraPosition,world)*density25;
        gl_FragColor=vec4(mix(c,mist25,1.-exp(-depth*depth)),1.);
#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif
gl_FragColor = linearToOutputTexel( gl_FragColor );
      }