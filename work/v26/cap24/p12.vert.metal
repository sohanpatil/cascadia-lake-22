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
    float3x3 mapTransform;
    packed_float3 diffuse;
    float opacity;
    packed_float3 fogColor;
    float fogDensity;
};

struct main0_out
{
    float2 vMapUv [[user(locn0)]];
    float4 vColor [[user(locn1)]];
    float vFogDepth [[user(locn2)]];
    float3 filteredPoint26 [[user(locn3)]];
    float4 gl_Position [[position]];
};

struct main0_in
{
    float3 position [[attribute(0)]];
    float2 uv [[attribute(2)]];
    float4 color [[attribute(3)]];
};

vertex main0_out main0(main0_in in [[stage_in]], constant Block& _17 [[buffer(0)]])
{
    main0_out out = {};
    out.vMapUv = (_17.mapTransform * float3(in.uv, 1.0)).xy;
    out.vColor = float4(1.0);
    out.vColor *= in.color;
    float3 transformed = in.position;
    float4 mvPosition = float4(transformed, 1.0);
    mvPosition = _17.modelViewMatrix * mvPosition;
    out.gl_Position = _17.projectionMatrix * mvPosition;
    float4 worldPosition = float4(transformed, 1.0);
    worldPosition = _17.modelMatrix * worldPosition;
    out.vFogDepth = -mvPosition.z;
    float4 p26 = float4(transformed, 1.0);
    out.filteredPoint26 = (_17.modelMatrix * p26).xyz;
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

