#pragma clang diagnostic ignored "-Wmissing-prototypes"

#include <metal_stdlib>
#include <simd/simd.h>

using namespace metal;

struct Block
{
    float4x4 modelMatrix;
    float4x4 modelViewMatrix;
    float4x4 projectionMatrix;
    float4x4 viewMatrix;
    float3x3 normalMatrix;
    float3 cameraPosition;
    uint isOrthographic;
    float4x4 pose19[18];
    float3x3 mapTransform;
};

struct main0_out
{
    float4 pc_fragColor [[color(0)]];
};

struct main0_in
{
    float2 vMapUv [[user(locn0)]];
    float2 vHighPrecisionZW [[user(locn1)]];
};

static inline __attribute__((always_inline))
float4 packDepthToRGBA(float v)
{
    float4 r = float4(fract(float3(16777216.0, 65536.0, 256.0) * v), v);
    float4 _25 = r;
    float4 _29 = r;
    float3 _31 = _29.yzw - (_25.xyz * 0.00390625);
    r.y = _31.x;
    r.z = _31.y;
    r.w = _31.z;
    return r * 1.00392162799835205078125;
}

fragment main0_out main0(main0_in in [[stage_in]], texture2d<float> map [[texture(0)]], sampler mapSmplr [[sampler(0)]])
{
    main0_out out = {};
    float4 diffuseColor = float4(1.0);
    float4 sampledDiffuseColor = map.sample(mapSmplr, in.vMapUv);
    diffuseColor *= sampledDiffuseColor;
    float fragCoordZ = ((0.5 * in.vHighPrecisionZW.x) / in.vHighPrecisionZW.y) + 0.5;
    out.pc_fragColor = packDepthToRGBA(fragCoordZ);
    return out;
}

