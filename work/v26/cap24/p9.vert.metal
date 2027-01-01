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
    float3x3 alphaMapTransform;
    packed_float3 diffuse;
    float opacity;
    float alphaTest;
    char _m12_pad[12];
    packed_float3 fogColor;
    float fogDensity;
};

struct main0_out
{
    float2 vMapUv [[user(locn0)]];
    float2 vAlphaMapUv [[user(locn1)]];
    float3 vColor [[user(locn2)]];
    float vFogDepth [[user(locn3)]];
    float3 filteredPoint26 [[user(locn4)]];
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
    float2 uv [[attribute(7)]];
    float3 color [[attribute(8)]];
};

vertex main0_out main0(main0_in in [[stage_in]], constant Block& _17 [[buffer(0)]])
{
    main0_out out = {};
    float4x4 instanceMatrix = {};
    instanceMatrix[0] = in.instanceMatrix_0;
    instanceMatrix[1] = in.instanceMatrix_1;
    instanceMatrix[2] = in.instanceMatrix_2;
    instanceMatrix[3] = in.instanceMatrix_3;
    out.vMapUv = (_17.mapTransform * float3(in.uv, 1.0)).xy;
    out.vAlphaMapUv = (_17.alphaMapTransform * float3(in.uv, 1.0)).xy;
    out.vColor = float3(1.0);
    out.vColor *= in.color;
    out.vColor *= in.instanceColor;
    float3 transformed = in.position;
    float4 mvPosition = float4(transformed, 1.0);
    mvPosition = instanceMatrix * mvPosition;
    mvPosition = _17.modelViewMatrix * mvPosition;
    out.gl_Position = _17.projectionMatrix * mvPosition;
    float4 worldPosition = float4(transformed, 1.0);
    worldPosition = instanceMatrix * worldPosition;
    worldPosition = _17.modelMatrix * worldPosition;
    out.vFogDepth = -mvPosition.z;
    float4 p26 = float4(transformed, 1.0);
    p26 = instanceMatrix * p26;
    out.filteredPoint26 = (_17.modelMatrix * p26).xyz;
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

