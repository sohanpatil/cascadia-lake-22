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
    packed_float3 cameraPosition;
    uint isOrthographic;
    float size;
    float scale;
    char _m9_pad[8];
    packed_float3 diffuse;
    float opacity;
    packed_float3 fogColor;
    float fogDensity;
};

struct main0_out
{
    float vFogDepth [[user(locn0)]];
    float3 filteredPoint26 [[user(locn1)]];
    float4 gl_Position [[position]];
    float gl_PointSize [[point_size]];
};

struct main0_in
{
    float3 position [[attribute(0)]];
};

static inline __attribute__((always_inline))
bool isPerspectiveMatrix(thread const float4x4& m)
{
    return m[2].w == (-1.0);
}

vertex main0_out main0(main0_in in [[stage_in]], constant Block& _43 [[buffer(0)]])
{
    main0_out out = {};
    float3 transformed = in.position;
    float4 mvPosition = float4(transformed, 1.0);
    mvPosition = _43.modelViewMatrix * mvPosition;
    out.gl_Position = _43.projectionMatrix * mvPosition;
    out.gl_PointSize = _43.size;
    float4x4 param = _43.projectionMatrix;
    bool isPerspective = isPerspectiveMatrix(param);
    if (isPerspective)
    {
        out.gl_PointSize *= (_43.scale / (-mvPosition.z));
    }
    float4 worldPosition = float4(transformed, 1.0);
    worldPosition = _43.modelMatrix * worldPosition;
    out.vFogDepth = -mvPosition.z;
    float4 p26 = float4(transformed, 1.0);
    out.filteredPoint26 = (_43.modelMatrix * p26).xyz;
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

