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
    float sec25;
    float weather25;
    float level25;
    char _m10_pad[4];
    packed_float3 air25;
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
    float amp31 = smoothstep(0.0, 36.0, _16.level25 - out.point25.y) * (0.63999998569488525390625 + _16.weather25);
    float ripple31 = sin(dot(out.point25.xz, float2(0.62000000476837158203125, 0.310000002384185791015625)) + (_16.sec25 * 1.440000057220458984375)) + (0.4600000083446502685546875 * sin(dot(out.point25.xz, float2(1.37999999523162841796875, -0.540000021457672119140625)) - (_16.sec25 * 2.1600000858306884765625)));
    relative32.y += (amp31 * ripple31);
    out.gl_Position = _16.projectionMatrix * float4(float3x3(_16.viewMatrix[0].xyz, _16.viewMatrix[1].xyz, _16.viewMatrix[2].xyz) * relative32, 1.0);
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

