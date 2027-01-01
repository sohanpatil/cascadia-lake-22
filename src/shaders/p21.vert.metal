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
    packed_float3 air25;
    float sec25;
    float weather25;
    float level25;
    float aperture25;
};

struct main0_out
{
    float3 point25 [[user(locn0)]];
    float3 tag25 [[user(locn1)]];
    float4 gl_Position [[position]];
};

struct main0_in
{
    float3 position [[attribute(0)]];
    float3 aux25 [[attribute(3)]];
};

vertex main0_out main0(main0_in in [[stage_in]], constant Block& _16 [[buffer(0)]])
{
    main0_out out = {};
    out.point25 = (_16.modelMatrix * float4(in.position, 1.0)).xyz;
    out.tag25 = in.aux25;
    float3 relative32 = out.point25 - float3(_16.cameraPosition);
    out.gl_Position = _16.projectionMatrix * float4(float3x3(_16.viewMatrix[0].xyz, _16.viewMatrix[1].xyz, _16.viewMatrix[2].xyz) * relative32, 1.0);
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

