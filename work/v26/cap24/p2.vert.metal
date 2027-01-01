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
    float3x3 mapTransform;
    float3x3 normalMapTransform;
    float4x4 directionalShadowMatrix[1];
    DirectionalLightShadow directionalLightShadows[1];
    float3 diffuse;
    float3 emissive;
    packed_float3 specular;
    float shininess;
    float opacity;
    char _m16_pad[12];
    packed_float3 fogColor;
    float fogDensity;
    uint receiveShadow;
    float3 ambientLightColor;
    DirectionalLight directionalLights[1];
    HemisphereLight hemisphereLights[1];
    float2 normalScale;
};

struct main0_out
{
    float3 vViewPosition [[user(locn0)]];
    float2 vMapUv [[user(locn1)]];
    float2 vNormalMapUv [[user(locn2)]];
    float3 vColor [[user(locn3)]];
    float vFogDepth [[user(locn4)]];
    float3 filteredPoint26 [[user(locn5)]];
    float3 vNormal [[user(locn6)]];
    float4 vDirectionalShadowCoord_0 [[user(locn7)]];
    float4 gl_Position [[position]];
};

struct main0_in
{
    float4 instanceMatrix_0 [[attribute(0)]];
    float4 instanceMatrix_1 [[attribute(1)]];
    float4 instanceMatrix_2 [[attribute(2)]];
    float4 instanceMatrix_3 [[attribute(3)]];
    float3 instanceColor [[attribute(4)]];
    float3 position [[attribute(5)]];
    float3 normal [[attribute(6)]];
    float2 uv [[attribute(7)]];
};

static inline __attribute__((always_inline))
float3 inverseTransformDirection(thread const float3& dir, thread const float4x4& matrix)
{
    return fast::normalize((float4(dir, 0.0) * matrix).xyz);
}

vertex main0_out main0(main0_in in [[stage_in]], constant Block& _44 [[buffer(0)]])
{
    main0_out out = {};
    spvUnsafeArray<float4, 1> vDirectionalShadowCoord = {};
    float4x4 instanceMatrix = {};
    instanceMatrix[0] = in.instanceMatrix_0;
    instanceMatrix[1] = in.instanceMatrix_1;
    instanceMatrix[2] = in.instanceMatrix_2;
    instanceMatrix[3] = in.instanceMatrix_3;
    out.vMapUv = (_44.mapTransform * float3(in.uv, 1.0)).xy;
    out.vNormalMapUv = (_44.normalMapTransform * float3(in.uv, 1.0)).xy;
    out.vColor = float3(1.0);
    out.vColor *= in.instanceColor;
    float3 objectNormal = in.normal;
    float3 transformedNormal = objectNormal;
    float3x3 im = float3x3(instanceMatrix[0].xyz, instanceMatrix[1].xyz, instanceMatrix[2].xyz);
    transformedNormal /= float3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2]));
    transformedNormal = im * transformedNormal;
    transformedNormal = _44.normalMatrix * transformedNormal;
    out.vNormal = fast::normalize(transformedNormal);
    float3 transformed = in.position;
    float4 mvPosition = float4(transformed, 1.0);
    mvPosition = instanceMatrix * mvPosition;
    mvPosition = _44.modelViewMatrix * mvPosition;
    out.gl_Position = _44.projectionMatrix * mvPosition;
    out.vViewPosition = -mvPosition.xyz;
    float4 worldPosition = float4(transformed, 1.0);
    worldPosition = instanceMatrix * worldPosition;
    worldPosition = _44.modelMatrix * worldPosition;
    float3 param = transformedNormal;
    float4x4 param_1 = _44.viewMatrix;
    float3 shadowWorldNormal = inverseTransformDirection(param, param_1);
    float4 shadowWorldPosition = worldPosition + float4(shadowWorldNormal * _44.directionalLightShadows[0].shadowNormalBias, 0.0);
    vDirectionalShadowCoord[0] = _44.directionalShadowMatrix[0] * shadowWorldPosition;
    out.vFogDepth = -mvPosition.z;
    float4 p26 = float4(transformed, 1.0);
    p26 = instanceMatrix * p26;
    out.filteredPoint26 = (_44.modelMatrix * p26).xyz;
    out.vDirectionalShadowCoord_0 = vDirectionalShadowCoord[0];
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

