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

struct PhysicalMaterial
{
    float3 diffuseColor;
    float roughness;
    float3 specularColor;
    float specularF90;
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
    float4x4 pose19[18];
    float3x3 mapTransform;
    float4x4 directionalShadowMatrix[1];
    DirectionalLightShadow directionalLightShadows[1];
    float hikeTime;
    float rainLevel;
    float3 diffuse;
    packed_float3 emissive;
    float roughness;
    float metalness;
    float opacity;
    char _m18_pad[8];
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
    float3 fabricCoord [[user(locn0)]];
    float exposedShell [[user(locn1)]];
    float3 vViewPosition [[user(locn2)]];
    float3 vColor [[user(locn4)]];
    float2 vMapUv [[user(locn3)]];
    float vFogDepth [[user(locn5)]];
    float3 filteredPoint26 [[user(locn6)]];
    float3 vNormal [[user(locn7)]];
    float4 vDirectionalShadowCoord_0 [[user(locn8)]];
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
    float _530 = shadowCoord.w;
    float4 _531 = shadowCoord;
    float3 _534 = _531.xyz / float3(_530);
    shadowCoord.x = _534.x;
    shadowCoord.y = _534.y;
    shadowCoord.z = _534.z;
    shadowCoord.z += shadowBias;
    bool _549 = shadowCoord.x >= 0.0;
    bool _555;
    if (_549)
    {
        _555 = shadowCoord.x <= 1.0;
    }
    else
    {
        _555 = _549;
    }
    bool _561;
    if (_555)
    {
        _561 = shadowCoord.y >= 0.0;
    }
    else
    {
        _561 = _555;
    }
    bool _567;
    if (_561)
    {
        _567 = shadowCoord.y <= 1.0;
    }
    else
    {
        _567 = _561;
    }
    bool inFrustum = _567;
    bool _575;
    if (inFrustum)
    {
        _575 = shadowCoord.z <= 1.0;
    }
    else
    {
        _575 = inFrustum;
    }
    bool frustumTest = _575;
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
float pow2(float x)
{
    return x * x;
}

static inline __attribute__((always_inline))
float3 F_Schlick(float3 f0, float f90, float dotVH)
{
    float fresnel = exp2((((-5.554729938507080078125) * dotVH) - 6.9831600189208984375) * dotVH);
    return (f0 * (1.0 - fresnel)) + float3(f90 * fresnel);
}

static inline __attribute__((always_inline))
float V_GGX_SmithCorrelated(float alpha, float dotNL, float dotNV)
{
    float a2 = pow2(alpha);
    float gv = dotNL * sqrt(a2 + ((1.0 - a2) * pow2(dotNV)));
    float gl = dotNV * sqrt(a2 + ((1.0 - a2) * pow2(dotNL)));
    return 0.5 / fast::max(gv + gl, 9.9999999747524270787835121154785e-07);
}

static inline __attribute__((always_inline))
float D_GGX(float alpha, float dotNH)
{
    float a2 = pow2(alpha);
    float denom = (pow2(dotNH) * (a2 - 1.0)) + 1.0;
    return (0.3183098733425140380859375 * a2) / pow2(denom);
}

static inline __attribute__((always_inline))
float3 BRDF_GGX(float3 lightDir, float3 viewDir, float3 normal, PhysicalMaterial material)
{
    float3 f0 = material.specularColor;
    float f90 = material.specularF90;
    float roughness = material.roughness;
    float alpha = pow2(roughness);
    float3 halfDir = fast::normalize(lightDir + viewDir);
    float dotNL = fast::clamp(dot(normal, lightDir), 0.0, 1.0);
    float dotNV = fast::clamp(dot(normal, viewDir), 0.0, 1.0);
    float dotNH = fast::clamp(dot(normal, halfDir), 0.0, 1.0);
    float dotVH = fast::clamp(dot(viewDir, halfDir), 0.0, 1.0);
    float3 F = F_Schlick(f0, f90, dotVH);
    float V = V_GGX_SmithCorrelated(alpha, dotNL, dotNV);
    float D = D_GGX(alpha, dotNH);
    return F * (V * D);
}

static inline __attribute__((always_inline))
float3 BRDF_Lambert(float3 diffuseColor)
{
    return diffuseColor * 0.3183098733425140380859375;
}

static inline __attribute__((always_inline))
void RE_Direct_Physical(IncidentLight directLight, float3 geometryPosition, float3 geometryNormal, float3 geometryViewDir, float3 geometryClearcoatNormal, PhysicalMaterial material, thread ReflectedLight& reflectedLight)
{
    float dotNL = fast::clamp(dot(geometryNormal, directLight.direction), 0.0, 1.0);
    float3 irradiance = directLight.color * dotNL;
    reflectedLight.directSpecular += (irradiance * BRDF_GGX(directLight.direction, geometryViewDir, geometryNormal, material));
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
void RE_IndirectDiffuse_Physical(float3 irradiance, float3 geometryPosition, float3 geometryNormal, float3 geometryViewDir, float3 geometryClearcoatNormal, PhysicalMaterial material, thread ReflectedLight& reflectedLight)
{
    reflectedLight.indirectDiffuse += (irradiance * BRDF_Lambert(material.diffuseColor));
}

static inline __attribute__((always_inline))
float2 DFGApprox(float3 normal, float3 viewDir, float roughness)
{
    float dotNV = fast::clamp(dot(normal, viewDir), 0.0, 1.0);
    float4 r = (float4(-1.0, -0.0274999998509883880615234375, -0.572000026702880859375, 0.02199999988079071044921875) * roughness) + float4(1.0, 0.0425000004470348358154296875, 1.03999996185302734375, -0.039999999105930328369140625);
    float a004 = (fast::min(r.x * r.x, exp2((-9.27999973297119140625) * dotNV)) * r.x) + r.y;
    float2 fab = (float2(-1.03999996185302734375, 1.03999996185302734375) * a004) + r.zw;
    return fab;
}

static inline __attribute__((always_inline))
void computeMultiscattering(float3 normal, float3 viewDir, float3 specularColor, float specularF90, float roughness, thread float3& singleScatter, thread float3& multiScatter)
{
    float2 fab = DFGApprox(normal, viewDir, roughness);
    float3 Fr = specularColor;
    float3 FssEss = (Fr * fab.x) + float3(specularF90 * fab.y);
    float Ess = fab.x + fab.y;
    float Ems = 1.0 - Ess;
    float3 Favg = Fr + ((float3(1.0) - Fr) * 0.04761900007724761962890625);
    float3 Fms = (FssEss * Favg) / (float3(1.0) - (Favg * Ems));
    singleScatter += FssEss;
    multiScatter += (Fms * Ems);
}

static inline __attribute__((always_inline))
void RE_IndirectSpecular_Physical(float3 radiance, float3 irradiance, float3 clearcoatRadiance, float3 geometryPosition, float3 geometryNormal, float3 geometryViewDir, float3 geometryClearcoatNormal, PhysicalMaterial material, thread ReflectedLight& reflectedLight)
{
    float3 singleScattering = float3(0.0);
    float3 multiScattering = float3(0.0);
    float3 cosineWeightedIrradiance = irradiance * 0.3183098733425140380859375;
    float3 param = singleScattering;
    float3 param_1 = multiScattering;
    computeMultiscattering(geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, param, param_1);
    singleScattering = param;
    multiScattering = param_1;
    float3 totalScattering = singleScattering + multiScattering;
    float3 diffuse = material.diffuseColor * (1.0 - fast::max(fast::max(totalScattering.x, totalScattering.y), totalScattering.z));
    reflectedLight.indirectSpecular += (radiance * singleScattering);
    reflectedLight.indirectSpecular += (multiScattering * cosineWeightedIrradiance);
    reflectedLight.indirectDiffuse += (diffuse * cosineWeightedIrradiance);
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

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _658 [[buffer(0)]], texture2d<float> map [[texture(0)]], array<texture2d<float>, 1> directionalShadowMap [[texture(1)]], sampler mapSmplr [[sampler(0)]], array<sampler, 1> directionalShadowMapSmplr [[sampler(1)]], bool gl_FrontFacing [[front_facing]])
{
    main0_out out = {};
    spvUnsafeArray<float4, 1> vDirectionalShadowCoord = {};
    vDirectionalShadowCoord[0] = in.vDirectionalShadowCoord_0;
    float3 clearcoatSpecularDirect = float3(0.0);
    float3 clearcoatSpecularIndirect = float3(0.0);
    float3 sheenSpecularDirect = float3(0.0);
    float3 sheenSpecularIndirect = float3(0.0);
    float4 diffuseColor = float4(_658.diffuse, _658.opacity);
    ReflectedLight reflectedLight = ReflectedLight{ float3(0.0), float3(0.0), float3(0.0), float3(0.0) };
    float3 totalEmissiveRadiance = float3(_658.emissive);
    float4 sampledDiffuseColor = map.sample(mapSmplr, in.vMapUv);
    diffuseColor *= sampledDiffuseColor;
    float4 _690 = diffuseColor;
    float3 _692 = _690.xyz * in.vColor;
    diffuseColor.x = _692.x;
    diffuseColor.y = _692.y;
    diffuseColor.z = _692.z;
    float beadLight = 0.0;
    if (in.exposedShell > 0.100000001490116119384765625)
    {
        float2 fabricP = (in.fabricCoord.xy + (float2(0.7799999713897705078125, -0.62000000476837158203125) * in.fabricCoord.z)) * 26.0;
        float2 cell = floor(fabricP);
        float seedD = fract(sin(dot(cell, float2(12.98980045318603515625, 78.233001708984375))) * 43758.546875);
        float age = fract((_658.hikeTime * 0.17499999701976776123046875) + seedD);
        float2 center = float2(0.23999999463558197021484375) + (fract(float2(seedD * 73.0, seedD * 257.0) + (float2(0.4699999988079071044921875, 0.2800000011920928955078125) * floor((_658.hikeTime * 0.17499999701976776123046875) + seedD))) * 0.519999980926513671875);
        float2 drop = (fract(fabricP) - center) * float2(1.0, 0.88999998569488525390625);
        float spot = length(drop);
        float w = 0.064999997615814208984375 + (0.1500000059604644775390625 * sqrt(age));
        float wet = ((1.0 - smoothstep(0.20000000298023223876953125 * w, w + 0.048000000417232513427734375, spot)) * smoothstep(0.0, 0.0170000009238719940185546875, age)) * (1.0 - smoothstep(0.02999999932944774627685546875, 0.790000021457672119140625, age));
        wet *= smoothstep(-0.14000000059604644775390625, 0.14000000059604644775390625, (0.37999999523162841796875 + (0.7599999904632568359375 * _658.rainLevel)) - fract(seedD * 217.0));
        float4 _828 = diffuseColor;
        float3 _830 = _828.xyz * (1.0 - ((0.3499999940395355224609375 * wet) * in.exposedShell));
        diffuseColor.x = _830.x;
        diffuseColor.y = _830.y;
        diffuseColor.z = _830.z;
        float highlight = 1.0 - smoothstep(0.014999999664723873138427734375, 0.06599999964237213134765625, length(drop - float2(0.02300000004470348358154296875, 0.02700000070035457611083984375)));
        beadLight = ((highlight * wet) * in.exposedShell) * (1.0 - smoothstep(0.0599999986588954925537109375, 0.37000000476837158203125, age));
    }
    float roughnessFactor = _658.roughness;
    float metalnessFactor = _658.metalness;
    float faceDirection = gl_FrontFacing ? 1.0 : (-1.0);
    float3 normal = fast::normalize(in.vNormal);
    float3 nonPerturbedNormal = normal;
    PhysicalMaterial material;
    material.diffuseColor = diffuseColor.xyz * (1.0 - metalnessFactor);
    float3 dxy = fast::max(abs(dfdx(nonPerturbedNormal)), abs(dfdy(nonPerturbedNormal)));
    float geometryRoughness = fast::max(fast::max(dxy.x, dxy.y), dxy.z);
    material.roughness = fast::max(roughnessFactor, 0.0524999983608722686767578125);
    material.roughness += geometryRoughness;
    material.roughness = fast::min(material.roughness, 1.0);
    material.specularColor = mix(float3(0.039999999105930328369140625), diffuseColor.xyz, float3(metalnessFactor));
    material.specularF90 = 1.0;
    float3 geometryPosition = -in.vViewPosition;
    float3 geometryNormal = normal;
    float3 _937;
    if (_658.isOrthographic != 0u)
    {
        _937 = float3(0.0, 0.0, 1.0);
    }
    else
    {
        _937 = fast::normalize(in.vViewPosition);
    }
    float3 geometryViewDir = _937;
    float3 geometryClearcoatNormal = float3(0.0);
    DirectionalLight directionalLight;
    directionalLight.direction = _658.directionalLights[0].direction;
    directionalLight.color = _658.directionalLights[0].color;
    IncidentLight param;
    getDirectionalLightInfo(directionalLight, param);
    IncidentLight directLight = param;
    DirectionalLightShadow_1 directionalLightShadow;
    directionalLightShadow.shadowBias = _658.directionalLightShadows[0].shadowBias;
    directionalLightShadow.shadowNormalBias = _658.directionalLightShadows[0].shadowNormalBias;
    directionalLightShadow.shadowRadius = _658.directionalLightShadows[0].shadowRadius;
    directionalLightShadow.shadowMapSize = _658.directionalLightShadows[0].shadowMapSize;
    float _983;
    if (bool(directLight.visible) && (_658.receiveShadow != 0u))
    {
        float2 param_1 = directionalLightShadow.shadowMapSize;
        float param_2 = directionalLightShadow.shadowBias;
        float param_3 = directionalLightShadow.shadowRadius;
        float4 param_4 = vDirectionalShadowCoord[0];
        float _1006 = getShadow(directionalShadowMap[0], directionalShadowMapSmplr[0], param_1, param_2, param_3, param_4);
        _983 = _1006;
    }
    else
    {
        _983 = 1.0;
    }
    directLight.color *= _983;
    ReflectedLight param_5 = reflectedLight;
    RE_Direct_Physical(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_5);
    reflectedLight = param_5;
    float3 iblIrradiance = float3(0.0);
    float3 irradiance = getAmbientLightIrradiance(_658.ambientLightColor);
    HemisphereLight arg;
    arg.direction = _658.hemisphereLights[0].direction;
    arg.skyColor = _658.hemisphereLights[0].skyColor;
    arg.groundColor = _658.hemisphereLights[0].groundColor;
    irradiance += getHemisphereLightIrradiance(arg, geometryNormal);
    float3 radiance = float3(0.0);
    float3 clearcoatRadiance = float3(0.0);
    ReflectedLight param_6 = reflectedLight;
    RE_IndirectDiffuse_Physical(irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_6);
    reflectedLight = param_6;
    ReflectedLight param_7 = reflectedLight;
    RE_IndirectSpecular_Physical(radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_7);
    reflectedLight = param_7;
    float3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
    float3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
    float3 outgoingLight = (totalDiffuse + totalSpecular) + totalEmissiveRadiance;
    float3 skyNormal = fast::normalize(float3x3(_658.viewMatrix[0].xyz, _658.viewMatrix[1].xyz, _658.viewMatrix[2].xyz) * float3(0.910000026226043701171875, 0.4199999868869781494140625, 0.0599999986588954925537109375));
    float exposed = fast::clamp(0.4199999868869781494140625 + dot(normal, float3x3(_658.viewMatrix[0].xyz, _658.viewMatrix[1].xyz, _658.viewMatrix[2].xyz) * float3(0.439999997615814208984375, 0.519999980926513671875, 0.0)), 0.0, 1.0);
    float sideLight = fast::clamp(dot(normal, skyNormal), 0.0, 1.0);
    outgoingLight = (outgoingLight * (0.589999973773956298828125 + (0.579999983310699462890625 * exposed))) + ((diffuseColor.xyz * float3(0.2700000107288360595703125, 0.319999992847442626953125, 0.36000001430511474609375)) * sideLight);
    float grazing26 = 1.0 - fast::clamp(dot(normal, fast::normalize(in.vViewPosition)), 0.0, 1.0);
    float velvet26 = ((grazing26 * grazing26) * in.exposedShell) * (1.0 - (0.64999997615814208984375 * _658.rainLevel));
    outgoingLight += (((float3(0.017999999225139617919921875, 0.02300000004470348358154296875, 0.02700000070035457611083984375) + (diffuseColor.xyz * 0.10999999940395355224609375)) * velvet26) * (0.430000007152557373046875 + (0.569999992847442626953125 * exposed)));
    outgoingLight += ((float3(0.36000001430511474609375, 0.4199999868869781494140625, 0.4799999892711639404296875) * beadLight) * (0.180000007152557373046875 + (0.819999992847442626953125 * exposed)));
    diffuseColor.w = 1.0;
    out.pc_fragColor = float4(outgoingLight, diffuseColor.w);
    float4 param_8 = out.pc_fragColor;
    out.pc_fragColor = linearToOutputTexel(param_8);
    float3 f26 = in.filteredPoint26;
    float haze26 = ((_658.fogDensity * _658.fogDensity) * in.vFogDepth) * in.vFogDepth;
    float layer26 = fast::clamp(0.5 + (0.5 * sin(((0.1019999980926513671875 * f26.x) + (0.16500000655651092529296875 * f26.z)) + (0.2199999988079071044921875 * f26.y))), 0.0, 1.0);
    float pocket26 = (0.930000007152557373046875 + ((0.119999997317790985107421875 * sin((f26.x * 0.7400000095367431640625) + (f26.z * 0.7400000095367431640625))) * sin((f26.z * 1.12000000476837158203125) - (f26.y * 0.550000011920928955078125)))) + (0.070000000298023223876953125 * layer26);
    float3 shade26 = mix(float3(0.7799999713897705078125, 0.86000001430511474609375, 0.939999997615814208984375), float3(1.12000000476837158203125, 1.08500003814697265625, 1.019999980926513671875), float3(smoothstep(0.800000011920928955078125, 1.2000000476837158203125, pocket26)));
    float fall26 = smoothstep(0.01200000010430812835693359375, 0.03599999845027923583984375, _658.fogDensity);
    float4 _1290 = out.pc_fragColor;
    float3 _1292 = _1290.xyz * mix(float3(1.0), shade26, float3(fall26));
    out.pc_fragColor.x = _1292.x;
    out.pc_fragColor.y = _1292.y;
    out.pc_fragColor.z = _1292.z;
    float3 air26 = float3(_658.fogColor) * float3(0.954999983310699462890625, 0.9969999790191650390625, 0.99199998378753662109375);
    float4 _1309 = out.pc_fragColor;
    float3 _1323 = mix(_1309.xyz, air26, float3(1.0 - exp((-haze26) * (0.699999988079071044921875 + (0.4600000083446502685546875 * layer26)))));
    out.pc_fragColor.x = _1323.x;
    out.pc_fragColor.y = _1323.y;
    out.pc_fragColor.z = _1323.z;
    return out;
}

