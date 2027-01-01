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
    float wind27;
    float3x3 mapTransform;
    float3x3 alphaMapTransform;
    packed_float3 diffuse;
    float opacity;
    float alphaTest;
    char _m13_pad[12];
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
    float3 root27 = instanceMatrix[3].xyz;
    float phase27 = dot(root27.xz, float2(0.38999998569488525390625, 0.23000000417232513427734375)) + (_17.wind27 * 1.60000002384185791015625);
    float flex27 = fast::min(0.23999999463558197021484375, (fast::max(0.0, in.position.y) * 0.01899999938905239105224609375) + fast::min(0.0280000008642673492431640625, length(in.position.xz) * 0.048000000417232513427734375));
    float gust31 = 0.680000007152557373046875 + (0.579999983310699462890625 * sin((0.2700000107288360595703125 * phase27) + (0.1500000059604644775390625 * root27.z)));
    float2 flow31 = float2(0.87999999523162841796875, 0.4199999868869781494140625) + (float2(-0.12999999523162841796875, 0.2700000107288360595703125) * sin(0.430000007152557373046875 * phase27));
    float3 _146 = transformed;
    float2 _148 = _146.xz + (((flow31 * gust31) * flex27) * (sin(phase27) + (0.36000001430511474609375 * sin((2.7599999904632568359375 * phase27) + in.position.y))));
    transformed.x = _148.x;
    transformed.z = _148.y;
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

