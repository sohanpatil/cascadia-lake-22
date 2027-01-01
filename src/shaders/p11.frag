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
#define FLIP_SIDED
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


    uniform sampler2D ridgeMap;
    vec2 ridgeUV17(vec3 d){
      float q=d.x/max(1.0e-7,abs(d.x)+abs(d.z));
      float yaw=mix(q,mix(-2.,2.,step(0.,d.x))-q,step(0.,d.z));
      return vec2(.5+.25*yaw,.41503906+.97*d.y);
    }
    vec3 ridgeColor(vec3 ray,vec3 mist){
      vec3 dir15=normalize(ray);
      float back=max(0.,-cameraPosition.z-60.);
      vec3 origin17=(cameraPosition-vec3(0.,cameraPosition.y+6.,-30.-back))*(1./62.);
      float depth17=dot(origin17,dir15);
      float exit17=sqrt(max(.0001,1.-dot(origin17,origin17)+depth17*depth17))-depth17;
      vec2 farUV17=ridgeUV17(dir15);
      vec2 nearUV17=ridgeUV17(origin17+exit17*dir15);
      // Explicit filtering keeps both layers continuous at the panorama
      // seam and inside the terrain's nonuniform distance branch.
      #if __VERSION__ >= 300
        vec2 bands15=textureLod(ridgeMap,farUV17,1.05).rg;
        float trees17=textureLod(ridgeMap,nearUV17,clamp(.13+.64*exit17,.52,1.22)).b;
      #else
        vec2 bands15=texture2D(ridgeMap,farUV17).rg;
        float trees17=texture2D(ridgeMap,nearUV17).b;
      #endif
      float contrast15=.64+.36*smoothstep(.56,.79,mist.r);
      float near17=trees17*clamp(1.18-.24*exit17,.78,1.05);
      float depth15=max(bands15.r,near17)+.21*min(bands15.r,near17);
      return mist*(vec3(1.)-vec3(.48,.416,.437)*depth15*contrast15)+vec3(.041,.042,.039)*bands15.g*(1.-near17);
    }
      varying vec3 skyRay15;
      uniform vec4 skyMist15;
      void main(){
        vec3 mist=skyMist15.rgb;
        vec3 ridge=ridgeColor(skyRay15,mist);
        gl_FragColor=vec4(mix(ridge,mist*vec3(.955,.997,.992),skyMist15.a),1.);
      }
    