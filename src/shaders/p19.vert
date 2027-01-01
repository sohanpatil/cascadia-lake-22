#version 300 es

precision mediump sampler2DArray;
#define attribute in
#define varying out
#define texture2D texture
precision highp float;
precision highp int;
#define HIGH_PRECISION
#define SHADER_TYPE ShaderMaterial
#define SHADER_NAME 
#define MIRROR25 1
#define DOUBLE_SIDED
#define USE_SHADOWMAP
#define SHADOWMAP_TYPE_PCF_SOFT
uniform mat4 modelMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform mat3 normalMatrix;
uniform vec3 cameraPosition;
uniform bool isOrthographic;
#ifdef USE_INSTANCING
	attribute mat4 instanceMatrix;
#endif
#ifdef USE_INSTANCING_COLOR
	attribute vec3 instanceColor;
#endif
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
#ifdef USE_UV1
	attribute vec2 uv1;
#endif
#ifdef USE_UV2
	attribute vec2 uv2;
#endif
#ifdef USE_UV3
	attribute vec2 uv3;
#endif
#ifdef USE_TANGENT
	attribute vec4 tangent;
#endif
#if defined( USE_COLOR_ALPHA )
	attribute vec4 color;
#elif defined( USE_COLOR )
	attribute vec3 color;
#endif
#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )
	attribute vec3 morphTarget0;
	attribute vec3 morphTarget1;
	attribute vec3 morphTarget2;
	attribute vec3 morphTarget3;
	#ifdef USE_MORPHNORMALS
		attribute vec3 morphNormal0;
		attribute vec3 morphNormal1;
		attribute vec3 morphNormal2;
		attribute vec3 morphNormal3;
	#else
		attribute vec3 morphTarget4;
		attribute vec3 morphTarget5;
		attribute vec3 morphTarget6;
		attribute vec3 morphTarget7;
	#endif
#endif
#ifdef USE_SKINNING
	attribute vec4 skinIndex;
	attribute vec4 skinWeight;
#endif

attribute vec3 aux25;varying vec3 point25,tag25;
   #ifdef MIRROR25
    uniform float sec25,weather25,level25;
   #endif
   void main(){point25=(modelMatrix*vec4(position,1.)).xyz;tag25=aux25;
   // Subtract the trail origin before projection. The lake is 5 km from
   // the origin and a walking step is only a few centimetres.
   vec3 relative32=point25-cameraPosition;
   #ifdef MIRROR25
    // Anchor the reflection at the waterline. A shared capillary wave
    // shifts only the projected image, leaving world-space shading intact.
    float amp31=smoothstep(0.,36.,level25-point25.y)*(.64+weather25);
    float ripple31=sin(dot(point25.xz,vec2(.62,.31))+sec25*1.44)+
                 .46*sin(dot(point25.xz,vec2(1.38,-.54))-sec25*2.16);
    relative32.y+=amp31*ripple31;
   #endif
   gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*relative32,1.);}