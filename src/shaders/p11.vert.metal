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
    float4 skyMist15;
};

struct main0_out
{
    float3 skyRay15 [[user(locn0)]];
    float4 gl_Position [[position]];
};

struct main0_in
{
    float3 position [[attribute(0)]];
};

vertex main0_out main0(main0_in in [[stage_in]], constant Block& _21 [[buffer(0)]])
{
    main0_out out = {};
    out.skyRay15 = in.position;
    float4 clip15 = _21.projectionMatrix * float4(float3x3(_21.viewMatrix[0].xyz, _21.viewMatrix[1].xyz, _21.viewMatrix[2].xyz) * in.position, 1.0);
    out.gl_Position = clip15.xyww;
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

