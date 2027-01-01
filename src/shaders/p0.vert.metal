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
    packed_float3 cameraPosition;
    uint isOrthographic;
    float4x4 pose19[18];
    float3x3 mapTransform;
};

struct main0_out
{
    float2 vMapUv [[user(locn0)]];
    float2 vHighPrecisionZW [[user(locn1)]];
    float4 gl_Position [[position]];
};

struct main0_in
{
    float3 position [[attribute(0)]];
    float2 uv [[attribute(2)]];
    float4 delta19 [[attribute(3)]];
    float4 other19 [[attribute(4)]];
};

vertex main0_out main0(main0_in in [[stage_in]], constant Block& _18 [[buffer(0)]])
{
    main0_out out = {};
    float4x4 rigPose = _18.pose19[int((in.delta19.w * 32767.0) + 0.5)];
    float2 amount19 = float2(rigPose[0].w, rigPose[1].w);
    float3x3 rot19 = float3x3(rigPose[0].xyz, rigPose[1].xyz, rigPose[2].xyz);
    out.vMapUv = (_18.mapTransform * float3(in.uv, 1.0)).xy;
    float3 transformed = in.position;
    transformed += (((in.delta19.xyz * amount19.x) + (in.other19.xyz * amount19.y)) * 0.125);
    transformed = (rot19 * transformed) + rigPose[3].xyz;
    float4 mvPosition = float4(transformed, 1.0);
    mvPosition = _18.modelViewMatrix * mvPosition;
    out.gl_Position = _18.projectionMatrix * mvPosition;
    out.vHighPrecisionZW = out.gl_Position.zw;
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

