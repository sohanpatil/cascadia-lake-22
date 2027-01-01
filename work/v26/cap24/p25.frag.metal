#pragma clang diagnostic ignored "-Wmissing-prototypes"
#pragma clang diagnostic ignored "-Wmissing-braces"

#include <metal_stdlib>
#include <simd/simd.h>

using namespace metal;

template<typename T, size_t Num>
struct spvUnsafeArray
{
    T elements[Num ? Num : 1];
    
    thread T& operator [] (size_t pos) thread
    {
        return elements[pos];
    }
    constexpr const thread T& operator [] (size_t pos) const thread
    {
        return elements[pos];
    }
    
    device T& operator [] (size_t pos) device
    {
        return elements[pos];
    }
    constexpr const device T& operator [] (size_t pos) const device
    {
        return elements[pos];
    }
    
    constexpr const constant T& operator [] (size_t pos) const constant
    {
        return elements[pos];
    }
    
    threadgroup T& operator [] (size_t pos) threadgroup
    {
        return elements[pos];
    }
    constexpr const threadgroup T& operator [] (size_t pos) const threadgroup
    {
        return elements[pos];
    }
};

struct DirectionalLight
{
    float3 direction;
    float3 color;
};

struct IncidentLight
{
    float3 color;
    float3 direction;
    short visible;
};

struct HemisphereLight
{
    float3 direction;
    float3 skyColor;
    float3 groundColor;
};

struct LambertMaterial
{
    float3 diffuseColor;
    float specularStrength;
};

struct ReflectedLight
{
    float3 directDiffuse;
    float3 directSpecular;
    float3 indirectDiffuse;
    float3 indirectSpecular;
};

struct DirectionalLightShadow
{
    float shadowBias;
    float shadowNormalBias;
    float shadowRadius;
    float2 shadowMapSize;
    char _m0_final_padding[8];
};

struct DirectionalLight_1
{
    float3 direction;
    float3 color;
};

struct HemisphereLight_1
{
    float3 direction;
    float3 skyColor;
    float3 groundColor;
};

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
    float4x4 directionalShadowMatrix[1];
    DirectionalLightShadow directionalLightShadows[1];
    float3 diffuse;
    packed_float3 emissive;
    float opacity;
    packed_float3 fogColor;
    float fogDensity;
    uint receiveShadow;
    float3 ambientLightColor;
    DirectionalLight_1 directionalLights[1];
    HemisphereLight_1 hemisphereLights[1];
};

struct DirectionalLightShadow_1
{
    float shadowBias;
    float shadowNormalBias;
    float shadowRadius;
    float2 shadowMapSize;
};

struct main0_out
{
    float4 pc_fragColor [[color(0)]];
};

struct main0_in
{
    float3 vColor [[user(locn2)]];
    float2 vMapUv [[user(locn1)]];
    float vFogDepth [[user(locn3)]];
    float3 filteredPoint26 [[user(locn4)]];
    float3 vNormal [[user(locn5)]];
    float3 vViewPosition [[user(locn0)]];
    float4 vDirectionalShadowCoord_0 [[user(locn6)]];
};

static inline __attribute__((always_inline))
void getDirectionalLightInfo(DirectionalLight directionalLight, thread IncidentLight& light)
{
    light.color = directionalLight.color;
    light.direction = directionalLight.direction;
    light.visible = short(true);
}

static inline __attribute__((always_inline))
float unpackRGBAToDepth(float4 v)
{
    return dot(v, float4(5.937181413173675537109375e-08, 1.5199184417724609375e-05, 0.0038909912109375, 0.99609375));
}

static inline __attribute__((always_inline))
float texture2DCompare(texture2d<float> depths, sampler depthsSmplr, thread const float2& uv, thread const float& compare)
{
    float4 arg = depths.sample(depthsSmplr, uv);
    return step(compare, unpackRGBAToDepth(arg));
}

static inline __attribute__((always_inline))
float getShadow(texture2d<float> shadowMap, sampler shadowMapSmplr, thread const float2& shadowMapSize, thread const float& shadowBias, thread const float& shadowRadius, thread float4& shadowCoord)
{
    float shadow = 1.0;
    float _207 = shadowCoord.w;
    float4 _208 = shadowCoord;
    float3 _211 = _208.xyz / float3(_207);
    shadowCoord.x = _211.x;
    shadowCoord.y = _211.y;
    shadowCoord.z = _211.z;
    shadowCoord.z += shadowBias;
    bool _229 = shadowCoord.x >= 0.0;
    bool _235;
    if (_229)
    {
        _235 = shadowCoord.x <= 1.0;
    }
    else
    {
        _235 = _229;
    }
    bool _241;
    if (_235)
    {
        _241 = shadowCoord.y >= 0.0;
    }
    else
    {
        _241 = _235;
    }
    bool _247;
    if (_241)
    {
        _247 = shadowCoord.y <= 1.0;
    }
    else
    {
        _247 = _241;
    }
    bool inFrustum = _247;
    bool _255;
    if (inFrustum)
    {
        _255 = shadowCoord.z <= 1.0;
    }
    else
    {
        _255 = inFrustum;
    }
    bool frustumTest = _255;
    if (frustumTest)
    {
        float2 f16 = fract((shadowCoord.xy * shadowMapSize) - float2(0.5));
        float2 uv16 = shadowCoord.xy - (f16 / shadowMapSize);
        float2 texel16 = float2(1.0) / shadowMapSize;
        float2 param = uv16;
        float param_1 = shadowCoord.z;
        float2 param_2 = uv16 + float2(texel16.x, 0.0);
        float param_3 = shadowCoord.z;
        float2 param_4 = uv16 + float2(0.0, texel16.y);
        float param_5 = shadowCoord.z;
        float2 param_6 = uv16 + texel16;
        float param_7 = shadowCoord.z;
        shadow = mix(mix(texture2DCompare(shadowMap, shadowMapSmplr, param, param_1), texture2DCompare(shadowMap, shadowMapSmplr, param_2, param_3), f16.x), mix(texture2DCompare(shadowMap, shadowMapSmplr, param_4, param_5), texture2DCompare(shadowMap, shadowMapSmplr, param_6, param_7), f16.x), f16.y);
    }
    return shadow;
}

static inline __attribute__((always_inline))
float3 BRDF_Lambert(float3 diffuseColor)
{
    return diffuseColor * 0.3183098733425140380859375;
}

static inline __attribute__((always_inline))
void RE_Direct_Lambert(IncidentLight directLight, float3 geometryPosition, float3 geometryNormal, float3 geometryViewDir, float3 geometryClearcoatNormal, LambertMaterial material, thread ReflectedLight& reflectedLight)
{
    float dotNL = fast::clamp(dot(geometryNormal, directLight.direction), 0.0, 1.0);
    float3 irradiance = directLight.color * dotNL;
    reflectedLight.directDiffuse += (irradiance * BRDF_Lambert(material.diffuseColor));
}

static inline __attribute__((always_inline))
float3 getAmbientLightIrradiance(float3 ambientLightColor)
{
    float3 irradiance = ambientLightColor;
    return irradiance;
}

static inline __attribute__((always_inline))
float3 getHemisphereLightIrradiance(HemisphereLight hemiLight, float3 normal)
{
    float dotNL = dot(normal, hemiLight.direction);
    float hemiDiffuseWeight = (0.5 * dotNL) + 0.5;
    float3 irradiance = mix(hemiLight.groundColor, hemiLight.skyColor, float3(hemiDiffuseWeight));
    return irradiance;
}

static inline __attribute__((always_inline))
void RE_IndirectDiffuse_Lambert(float3 irradiance, float3 geometryPosition, float3 geometryNormal, float3 geometryViewDir, float3 geometryClearcoatNormal, LambertMaterial material, thread ReflectedLight& reflectedLight)
{
    reflectedLight.indirectDiffuse += (irradiance * BRDF_Lambert(material.diffuseColor));
}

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

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _336 [[buffer(0)]], texture2d<float> map [[texture(0)]], array<texture2d<float>, 1> directionalShadowMap [[texture(1)]], sampler mapSmplr [[sampler(0)]], array<sampler, 1> directionalShadowMapSmplr [[sampler(1)]], bool gl_FrontFacing [[front_facing]])
{
    main0_out out = {};
    spvUnsafeArray<float4, 1> vDirectionalShadowCoord = {};
    vDirectionalShadowCoord[0] = in.vDirectionalShadowCoord_0;
    float4 diffuseColor = float4(_336.diffuse, _336.opacity);
    ReflectedLight reflectedLight = ReflectedLight{ float3(0.0), float3(0.0), float3(0.0), float3(0.0) };
    float3 totalEmissiveRadiance = float3(_336.emissive);
    float4 sampledDiffuseColor = map.sample(mapSmplr, in.vMapUv);
    diffuseColor *= sampledDiffuseColor;
    float4 _368 = diffuseColor;
    float3 _370 = _368.xyz * in.vColor;
    diffuseColor.x = _370.x;
    diffuseColor.y = _370.y;
    diffuseColor.z = _370.z;
    float specularStrength = 1.0;
    float faceDirection = gl_FrontFacing ? 1.0 : (-1.0);
    float3 normal = fast::normalize(in.vNormal);
    float3 nonPerturbedNormal = normal;
    LambertMaterial material;
    material.diffuseColor = diffuseColor.xyz;
    material.specularStrength = specularStrength;
    float3 geometryPosition = -in.vViewPosition;
    float3 geometryNormal = normal;
    float3 _409;
    if (_336.isOrthographic != 0u)
    {
        _409 = float3(0.0, 0.0, 1.0);
    }
    else
    {
        _409 = fast::normalize(in.vViewPosition);
    }
    float3 geometryViewDir = _409;
    float3 geometryClearcoatNormal = float3(0.0);
    DirectionalLight directionalLight;
    directionalLight.direction = _336.directionalLights[0].direction;
    directionalLight.color = _336.directionalLights[0].color;
    IncidentLight param;
    getDirectionalLightInfo(directionalLight, param);
    IncidentLight directLight = param;
    DirectionalLightShadow_1 directionalLightShadow;
    directionalLightShadow.shadowBias = _336.directionalLightShadows[0].shadowBias;
    directionalLightShadow.shadowNormalBias = _336.directionalLightShadows[0].shadowNormalBias;
    directionalLightShadow.shadowRadius = _336.directionalLightShadows[0].shadowRadius;
    directionalLightShadow.shadowMapSize = _336.directionalLightShadows[0].shadowMapSize;
    float _456;
    if (bool(directLight.visible) && (_336.receiveShadow != 0u))
    {
        float2 param_1 = directionalLightShadow.shadowMapSize;
        float param_2 = directionalLightShadow.shadowBias;
        float param_3 = directionalLightShadow.shadowRadius;
        float4 param_4 = vDirectionalShadowCoord[0];
        float _479 = getShadow(directionalShadowMap[0], directionalShadowMapSmplr[0], param_1, param_2, param_3, param_4);
        _456 = _479;
    }
    else
    {
        _456 = 1.0;
    }
    directLight.color *= _456;
    ReflectedLight param_5 = reflectedLight;
    RE_Direct_Lambert(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_5);
    reflectedLight = param_5;
    float3 iblIrradiance = float3(0.0);
    float3 irradiance = getAmbientLightIrradiance(_336.ambientLightColor);
    HemisphereLight arg;
    arg.direction = _336.hemisphereLights[0].direction;
    arg.skyColor = _336.hemisphereLights[0].skyColor;
    arg.groundColor = _336.hemisphereLights[0].groundColor;
    irradiance += getHemisphereLightIrradiance(arg, geometryNormal);
    ReflectedLight param_6 = reflectedLight;
    RE_IndirectDiffuse_Lambert(irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_6);
    reflectedLight = param_6;
    float3 outgoingLight = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) + totalEmissiveRadiance;
    diffuseColor.w = 1.0;
    out.pc_fragColor = float4(outgoingLight, diffuseColor.w);
    float4 param_7 = out.pc_fragColor;
    out.pc_fragColor = linearToOutputTexel(param_7);
    float3 f26 = in.filteredPoint26;
    float haze26 = ((_336.fogDensity * _336.fogDensity) * in.vFogDepth) * in.vFogDepth;
    float layer26 = fast::clamp(0.5 + (0.5 * sin(((0.1019999980926513671875 * f26.x) + (0.16500000655651092529296875 * f26.z)) + (0.2199999988079071044921875 * f26.y))), 0.0, 1.0);
    float pocket26 = (0.930000007152557373046875 + ((0.119999997317790985107421875 * sin((f26.x * 0.7400000095367431640625) + (f26.z * 0.7400000095367431640625))) * sin((f26.z * 1.12000000476837158203125) - (f26.y * 0.550000011920928955078125)))) + (0.070000000298023223876953125 * layer26);
    float3 shade26 = mix(float3(0.7799999713897705078125, 0.86000001430511474609375, 0.939999997615814208984375), float3(1.12000000476837158203125, 1.08500003814697265625, 1.019999980926513671875), float3(smoothstep(0.800000011920928955078125, 1.2000000476837158203125, pocket26)));
    float fall26 = smoothstep(0.01200000010430812835693359375, 0.03599999845027923583984375, _336.fogDensity);
    float4 _638 = out.pc_fragColor;
    float3 _640 = _638.xyz * mix(float3(1.0), shade26, float3(fall26));
    out.pc_fragColor.x = _640.x;
    out.pc_fragColor.y = _640.y;
    out.pc_fragColor.z = _640.z;
    float3 air26 = float3(_336.fogColor) * float3(0.954999983310699462890625, 0.9969999790191650390625, 0.99199998378753662109375);
    float4 _657 = out.pc_fragColor;
    float3 _671 = mix(_657.xyz, air26, float3(1.0 - exp((-haze26) * (0.699999988079071044921875 + (0.4600000083446502685546875 * layer26)))));
    out.pc_fragColor.x = _671.x;
    out.pc_fragColor.y = _671.y;
    out.pc_fragColor.z = _671.z;
    return out;
}

