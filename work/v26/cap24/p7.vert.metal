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
    float clock25;
    float density25;
    float3 mist25;
};

struct main0_out
{
    float3 world [[user(locn0)]];
    float3 current [[user(locn1)]];
    float2 st [[user(locn2)]];
    float4 gl_Position [[position]];
};

struct main0_in
{
    float3 position [[attribute(0)]];
    float2 uv [[attribute(2)]];
    float3 flow [[attribute(3)]];
};

vertex main0_out main0(main0_in in [[stage_in]], constant Block& _36 [[buffer(0)]])
{
    main0_out out = {};
    out.world = in.position;
    out.world.y += ((0.01400000043213367462158203125 * sin(((in.uv.x * 11.0) + (in.uv.y * 1.7000000476837158203125)) - (4.30000019073486328125 * _36.clock25))) + (0.0089999996125698089599609375 * cos(((in.uv.x * 7.80000019073486328125) + (in.uv.y * 6.900000095367431640625)) - (3.7000000476837158203125 * _36.clock25))));
    out.current = in.flow;
    out.st = in.uv;
    out.gl_Position = (_36.projectionMatrix * _36.modelViewMatrix) * float4(out.world, 1.0);
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

