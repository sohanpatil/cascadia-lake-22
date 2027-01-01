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
    float contactTime20;
    char _m8_pad[12];
    packed_float3 diffuse;
    float opacity;
    packed_float3 fogColor;
    float fogDensity;
};

struct main0_out
{
    float4 vColor [[user(locn0)]];
    float vFogDepth [[user(locn1)]];
    float3 filteredPoint26 [[user(locn2)]];
    float4 gl_Position [[position]];
};

struct main0_in
{
    float3 position [[attribute(0)]];
    float4 color [[attribute(3)]];
    float4 travel20 [[attribute(4)]];
    float birth20 [[attribute(5)]];
};

vertex main0_out main0(main0_in in [[stage_in]], constant Block& _31 [[buffer(0)]])
{
    main0_out out = {};
    out.vColor = float4(1.0);
    out.vColor *= in.color;
    float3 transformed = in.position;
    float life20 = fast::max(0.0, _31.contactTime20 - in.birth20);
    float flight20 = in.travel20.w;
    if (flight20 > 0.0)
    {
        float sec20 = fast::min(life20, flight20);
        transformed += (in.travel20.xyz * (sec20 / flight20));
        transformed.y += ((4.905000209808349609375 * sec20) * (flight20 - sec20));
        float rebound20 = fast::clamp(life20 - flight20, 0.0, flight20 * 0.23000000417232513427734375);
        transformed.y += ((4.905000209808349609375 * rebound20) * ((flight20 * 0.23000000417232513427734375) - rebound20));
    }
    else
    {
        transformed.y += ((in.travel20.y * smoothstep(0.0, 0.070000000298023223876953125, life20)) * (1.0 - (0.439999997615814208984375 * smoothstep(0.180000007152557373046875, 3.0, life20))));
    }
    out.vColor.w *= (1.0 - smoothstep(1.7000000476837158203125, 3.599999904632568359375, life20));
    float4 mvPosition = float4(transformed, 1.0);
    mvPosition = _31.modelViewMatrix * mvPosition;
    out.gl_Position = _31.projectionMatrix * mvPosition;
    float4 worldPosition = float4(transformed, 1.0);
    worldPosition = _31.modelMatrix * worldPosition;
    out.vFogDepth = -mvPosition.z;
    float4 p26 = float4(transformed, 1.0);
    out.filteredPoint26 = (_31.modelMatrix * p26).xyz;
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

