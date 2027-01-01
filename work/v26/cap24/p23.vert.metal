#pragma clang diagnostic ignored "-Wmissing-prototypes"
#pragma clang diagnostic ignored "-Wmissing-braces"

#include <metal_stdlib>
#include <simd/simd.h>

using namespace metal;

template<typename T, size_t Num>
struct spvUnsafeArray
{
    T elements[Num ? Num : 1];
    
    thread T& operator [] (size_t pos) thread
    {
        return elements[pos];
    }
    constexpr const thread T& operator [] (size_t pos) const thread
    {
        return elements[pos];
    }
    
    device T& operator [] (size_t pos) device
    {
        return elements[pos];
    }
    constexpr const device T& operator [] (size_t pos) const device
    {
        return elements[pos];
    }
    
    constexpr const constant T& operator [] (size_t pos) const constant
    {
        return elements[pos];
    }
    
    threadgroup T& operator [] (size_t pos) threadgroup
    {
        return elements[pos];
    }
    constexpr const threadgroup T& operator [] (size_t pos) const threadgroup
    {
        return elements[pos];
    }
};

struct DirectionalLightShadow
{
    float shadowBias;
    float shadowNormalBias;
    float shadowRadius;
    float2 shadowMapSize;
    char _m0_final_padding[8];
};

struct DirectionalLight
{
    float3 direction;
    float3 color;
};

struct HemisphereLight
{
    float3 direction;
    float3 skyColor;
    float3 groundColor;
};

struct Block
{
    float4x4 modelMatrix;
    float4x4 modelViewMatrix;
    float4x4 projectionMatrix;
    float4x4 viewMatrix;
    float3x3 normalMatrix;
    packed_float3 cameraPosition;
    uint isOrthographic;
    float4x4 pose19[18];
    float3x3 mapTransform;
    float4x4 directionalShadowMatrix[1];
    DirectionalLightShadow directionalLightShadows[1];
    float hikeTime;
    float rainLevel;
    float3 diffuse;
    packed_float3 emissive;
    float roughness;
    float metalness;
    float opacity;
    char _m18_pad[8];
    packed_float3 fogColor;
    float fogDensity;
    uint receiveShadow;
    float3 ambientLightColor;
    DirectionalLight directionalLights[1];
    HemisphereLight hemisphereLights[1];
};

struct main0_out
{
    float3 fabricCoord [[user(locn0)]];
    float exposedShell [[user(locn1)]];
    float3 vViewPosition [[user(locn2)]];
    float2 vMapUv [[user(locn3)]];
    float3 vColor [[user(locn4)]];
    float vFogDepth [[user(locn5)]];
    float3 filteredPoint26 [[user(locn6)]];
    float3 vNormal [[user(locn7)]];
    float4 vDirectionalShadowCoord_0 [[user(locn8)]];
    float4 gl_Position [[position]];
};

struct main0_in
{
    float3 position [[attribute(0)]];
    float3 normal [[attribute(1)]];
    float2 uv [[attribute(2)]];
    float3 color [[attribute(3)]];
    float4 delta19 [[attribute(4)]];
    float4 other19 [[attribute(5)]];
    float4 bend19 [[attribute(6)]];
    float4 wrinkle19 [[attribute(7)]];
    float rainPanel [[attribute(8)]];
};

static inline __attribute__((always_inline))
float3 inverseTransformDirection(thread const float3& dir, thread const float4x4& matrix)
{
    return fast::normalize((float4(dir, 0.0) * matrix).xyz);
}

vertex main0_out main0(main0_in in [[stage_in]], constant Block& _45 [[buffer(0)]])
{
    main0_out out = {};
    spvUnsafeArray<float4, 1> vDirectionalShadowCoord = {};
    float4x4 rigPose = _45.pose19[int((in.delta19.w * 32767.0) + 0.5)];
    float2 amount19 = float2(rigPose[0].w, rigPose[1].w);
    float3x3 rot19 = float3x3(rigPose[0].xyz, rigPose[1].xyz, rigPose[2].xyz);
    out.vMapUv = (_45.mapTransform * float3(in.uv, 1.0)).xy;
    out.vColor = float3(1.0);
    out.vColor *= in.color;
    float3 objectNormal = in.normal;
    objectNormal += (((in.bend19.xyz * amount19.x) + (in.wrinkle19.xyz * amount19.y)) * 4.0);
    objectNormal = rot19 * (objectNormal / float3(dot(rot19[0], rot19[0]), dot(rot19[1], rot19[1]), dot(rot19[2], rot19[2])));
    float3 transformedNormal = objectNormal;
    transformedNormal = _45.normalMatrix * transformedNormal;
    out.vNormal = fast::normalize(transformedNormal);
    float3 transformed = in.position;
    out.fabricCoord = in.position;
    out.exposedShell = in.rainPanel;
    transformed += (((in.delta19.xyz * amount19.x) + (in.other19.xyz * amount19.y)) * 0.125);
    transformed = (rot19 * transformed) + rigPose[3].xyz;
    float4 mvPosition = float4(transformed, 1.0);
    mvPosition = _45.modelViewMatrix * mvPosition;
    out.gl_Position = _45.projectionMatrix * mvPosition;
    out.vViewPosition = -mvPosition.xyz;
    float4 worldPosition = float4(transformed, 1.0);
    worldPosition = _45.modelMatrix * worldPosition;
    float3 param = transformedNormal;
    float4x4 param_1 = _45.viewMatrix;
    float3 shadowWorldNormal = inverseTransformDirection(param, param_1);
    float4 shadowWorldPosition = worldPosition + float4(shadowWorldNormal * _45.directionalLightShadows[0].shadowNormalBias, 0.0);
    vDirectionalShadowCoord[0] = _45.directionalShadowMatrix[0] * shadowWorldPosition;
    out.vFogDepth = -mvPosition.z;
    float4 p26 = float4(transformed, 1.0);
    out.filteredPoint26 = (_45.modelMatrix * p26).xyz;
    out.vDirectionalShadowCoord_0 = vDirectionalShadowCoord[0];
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

