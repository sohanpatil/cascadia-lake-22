#pragma clang diagnostic ignored "-Wmissing-prototypes"

#include <metal_stdlib>
#include <simd/simd.h>

using namespace metal;

// Implementation of the GLSL mod() function, which is slightly different than Metal fmod()
template<typename Tx, typename Ty>
inline Tx mod(Tx x, Ty y)
{
    return x - y * floor(x / y);
}

struct Block
{
    float4x4 modelMatrix;
    float4x4 modelViewMatrix;
    float4x4 projectionMatrix;
    float4x4 viewMatrix;
    float3x3 normalMatrix;
    packed_float3 cameraPosition;
    uint isOrthographic;
    float3 drift20;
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
};

struct main0_in
{
    float3 position [[attribute(0)]];
    float rainTip [[attribute(3)]];
};

vertex main0_out main0(main0_in in [[stage_in]], constant Block& _25 [[buffer(0)]])
{
    main0_out out = {};
    float3 transformed = in.position;
    transformed.y = mod((in.position.y + 11.0) - _25.drift20.y, 11.0) - (0.13500000536441802978515625 * in.rainTip);
    float _49 = transformed.y;
    float2 _52 = in.position.xz + (_25.drift20.xz * (5.5 - _49));
    transformed.x = _52.x;
    transformed.z = _52.y;
    float4 mvPosition = float4(transformed, 1.0);
    mvPosition = _25.modelViewMatrix * mvPosition;
    out.gl_Position = _25.projectionMatrix * mvPosition;
    float4 worldPosition = float4(transformed, 1.0);
    worldPosition = _25.modelMatrix * worldPosition;
    out.vFogDepth = -mvPosition.z;
    float4 p26 = float4(transformed, 1.0);
    out.filteredPoint26 = (_25.modelMatrix * p26).xyz;
    out.gl_Position.z = (out.gl_Position.z + out.gl_Position.w) * 0.5;       // Adjust clip-space for Metal
    out.gl_Position.y = -(out.gl_Position.y);    // Invert Y-axis for Metal
    return out;
}

