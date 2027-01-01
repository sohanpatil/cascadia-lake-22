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
    float wind27;
    float3x3 mapTransform;
    packed_float3 diffuse;
    float opacity;
    float alphaTest;
    char _m12_pad[12];
    packed_float3 fogColor;
    float fogDensity;
};

struct ReflectedLight
{
    float3 directDiffuse;
    float3 directSpecular;
    float3 indirectDiffuse;
    float3 indirectSpecular;
};

struct main0_out
{
    float4 pc_fragColor [[color(0)]];
};

struct main0_in
{
    float3 vColor [[user(locn1)]];
    float2 vMapUv [[user(locn0)]];
    float vFogDepth [[user(locn2)]];
    float3 filteredPoint26 [[user(locn3)]];
};

static inline __attribute__((always_inline))
float4 sRGBTransferOETF(thread const float4& value)
{
    return float4(mix((powr(value.xyz, float3(0.416660010814666748046875)) * 1.05499994754791259765625) - float3(0.054999999701976776123046875), value.xyz * 12.9200000762939453125, float3(value.xyz <= float3(0.003130800090730190277099609375))), value.w);
}

static inline __attribute__((always_inline))
float4 linearToOutputTexel(thread const float4& value)
{
    float4 param = value;
    return sRGBTransferOETF(param);
}

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _65 [[buffer(0)]], texture2d<float> map [[texture(0)]], sampler mapSmplr [[sampler(0)]])
{
    main0_out out = {};
    float4 diffuseColor = float4(_65.diffuse[0], _65.diffuse[1], _65.diffuse[2], _65.opacity);
    float4 sampledDiffuseColor = map.sample(mapSmplr, in.vMapUv);
    diffuseColor *= sampledDiffuseColor;
    float4 _96 = diffuseColor;
    float3 _98 = _96.xyz * in.vColor;
    diffuseColor.x = _98.x;
    diffuseColor.y = _98.y;
    diffuseColor.z = _98.z;
    if (diffuseColor.w < _65.alphaTest)
    {
        discard_fragment();
    }
    float specularStrength = 1.0;
    ReflectedLight reflectedLight = ReflectedLight{ float3(0.0), float3(0.0), float3(0.0), float3(0.0) };
    reflectedLight.indirectDiffuse += float3(1.0);
    reflectedLight.indirectDiffuse *= diffuseColor.xyz;
    float3 outgoingLight = reflectedLight.indirectDiffuse;
    out.pc_fragColor = float4(outgoingLight, diffuseColor.w);
    float4 param = out.pc_fragColor;
    out.pc_fragColor = linearToOutputTexel(param);
    float3 f26 = in.filteredPoint26;
    float haze26 = ((_65.fogDensity * _65.fogDensity) * in.vFogDepth) * in.vFogDepth;
    float layer26 = fast::clamp(0.5 + (0.5 * sin(((0.1019999980926513671875 * f26.x) + (0.16500000655651092529296875 * f26.z)) + (0.2199999988079071044921875 * f26.y))), 0.0, 1.0);
    float pocket26 = (0.930000007152557373046875 + ((0.119999997317790985107421875 * sin((f26.x * 0.7400000095367431640625) + (f26.z * 0.7400000095367431640625))) * sin((f26.z * 1.12000000476837158203125) - (f26.y * 0.550000011920928955078125)))) + (0.070000000298023223876953125 * layer26);
    float3 shade26 = mix(float3(0.7799999713897705078125, 0.86000001430511474609375, 0.939999997615814208984375), float3(1.12000000476837158203125, 1.08500003814697265625, 1.019999980926513671875), float3(smoothstep(0.800000011920928955078125, 1.2000000476837158203125, pocket26)));
    float fall26 = smoothstep(0.01200000010430812835693359375, 0.03599999845027923583984375, _65.fogDensity);
    float4 _238 = out.pc_fragColor;
    float3 _240 = _238.xyz * mix(float3(1.0), shade26, float3(fall26));
    out.pc_fragColor.x = _240.x;
    out.pc_fragColor.y = _240.y;
    out.pc_fragColor.z = _240.z;
    float3 air26 = float3(_65.fogColor) * float3(0.954999983310699462890625, 0.9969999790191650390625, 0.99199998378753662109375);
    float4 _257 = out.pc_fragColor;
    float3 _271 = mix(_257.xyz, air26, float3(1.0 - exp((-haze26) * (0.699999988079071044921875 + (0.4600000083446502685546875 * layer26)))));
    out.pc_fragColor.x = _271.x;
    out.pc_fragColor.y = _271.y;
    out.pc_fragColor.z = _271.z;
    return out;
}

