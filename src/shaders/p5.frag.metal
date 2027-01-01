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
    float3x3 mapTransform;
    float3x3 normalMapTransform;
    float4x4 directionalShadowMatrix[1];
    DirectionalLightShadow directionalLightShadows[1];
    float3 diffuse;
    packed_float3 emissive;
    float roughness;
    float metalness;
    float opacity;
    char _m16_pad[8];
    packed_float3 fogColor;
    float fogDensity;
    uint receiveShadow;
    float3 ambientLightColor;
    DirectionalLight_1 directionalLights[1];
    HemisphereLight_1 hemisphereLights[1];
    float2 normalScale;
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
    float3 vViewPosition [[user(locn0)]];
    float3 vColor [[user(locn3)]];
    float2 vMapUv [[user(locn1)]];
    float2 vNormalMapUv [[user(locn2)]];
    float vFogDepth [[user(locn4)]];
    float3 filteredPoint26 [[user(locn5)]];
    float3 vNormal [[user(locn6)]];
    float4 vDirectionalShadowCoord_0 [[user(locn7)]];
};

static inline __attribute__((always_inline))
float3x3 getTangentFrame(thread const float3& eye_pos, thread const float3& surf_norm, thread const float2& uv)
{
    float3 q0 = dfdx(eye_pos);
    float3 q1 = dfdy(eye_pos);
    float2 st0 = dfdx(uv);
    float2 st1 = dfdy(uv);
    float3 N = surf_norm;
    float3 q1perp = cross(q1, N);
    float3 q0perp = cross(N, q0);
    float3 T = (q1perp * st0.x) + (q0perp * st1.x);
    float3 B = (q1perp * st0.y) + (q0perp * st1.y);
    float det = fast::max(dot(T, T), dot(B, B));
    float _704;
    if (det == 0.0)
    {
        _704 = 0.0;
    }
    else
    {
        _704 = rsqrt(det);
    }
    float scale = _704;
    return float3x3(float3(T * scale), float3(B * scale), float3(N));
}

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
    float _537 = shadowCoord.w;
    float4 _538 = shadowCoord;
    float3 _541 = _538.xyz / float3(_537);
    shadowCoord.x = _541.x;
    shadowCoord.y = _541.y;
    shadowCoord.z = _541.z;
    shadowCoord.z += shadowBias;
    bool _556 = shadowCoord.x >= 0.0;
    bool _562;
    if (_556)
    {
        _562 = shadowCoord.x <= 1.0;
    }
    else
    {
        _562 = _556;
    }
    bool _568;
    if (_562)
    {
        _568 = shadowCoord.y >= 0.0;
    }
    else
    {
        _568 = _562;
    }
    bool _574;
    if (_568)
    {
        _574 = shadowCoord.y <= 1.0;
    }
    else
    {
        _574 = _568;
    }
    bool inFrustum = _574;
    bool _582;
    if (inFrustum)
    {
        _582 = shadowCoord.z <= 1.0;
    }
    else
    {
        _582 = inFrustum;
    }
    bool frustumTest = _582;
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

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _744 [[buffer(0)]], texture2d<float> map [[texture(0)]], texture2d<float> normalMap [[texture(1)]], array<texture2d<float>, 1> directionalShadowMap [[texture(2)]], sampler mapSmplr [[sampler(0)]], sampler normalMapSmplr [[sampler(1)]], array<sampler, 1> directionalShadowMapSmplr [[sampler(2)]], bool gl_FrontFacing [[front_facing]])
{
    main0_out out = {};
    spvUnsafeArray<float4, 1> vDirectionalShadowCoord = {};
    vDirectionalShadowCoord[0] = in.vDirectionalShadowCoord_0;
    float3 clearcoatSpecularDirect = float3(0.0);
    float3 clearcoatSpecularIndirect = float3(0.0);
    float3 sheenSpecularDirect = float3(0.0);
    float3 sheenSpecularIndirect = float3(0.0);
    float4 diffuseColor = float4(_744.diffuse, _744.opacity);
    ReflectedLight reflectedLight = ReflectedLight{ float3(0.0), float3(0.0), float3(0.0), float3(0.0) };
    float3 totalEmissiveRadiance = float3(_744.emissive);
    float4 sampledDiffuseColor = map.sample(mapSmplr, in.vMapUv);
    diffuseColor *= sampledDiffuseColor;
    float4 _776 = diffuseColor;
    float3 _778 = _776.xyz * in.vColor;
    diffuseColor.x = _778.x;
    diffuseColor.y = _778.y;
    diffuseColor.z = _778.z;
    float roughnessFactor = _744.roughness;
    float metalnessFactor = _744.metalness;
    float faceDirection = gl_FrontFacing ? 1.0 : (-1.0);
    float3 normal = fast::normalize(in.vNormal);
    float3 param = -in.vViewPosition;
    float3 param_1 = normal;
    float2 param_2 = in.vNormalMapUv;
    float3x3 tbn = getTangentFrame(param, param_1, param_2);
    float3 nonPerturbedNormal = normal;
    float3 mapN = (normalMap.sample(normalMapSmplr, in.vNormalMapUv).xyz * 2.0) - float3(1.0);
    float3 _830 = mapN;
    float2 _832 = _830.xy * _744.normalScale;
    mapN.x = _832.x;
    mapN.y = _832.y;
    normal = fast::normalize(tbn * mapN);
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
    float3 _899;
    if (_744.isOrthographic != 0u)
    {
        _899 = float3(0.0, 0.0, 1.0);
    }
    else
    {
        _899 = fast::normalize(in.vViewPosition);
    }
    float3 geometryViewDir = _899;
    float3 geometryClearcoatNormal = float3(0.0);
    DirectionalLight directionalLight;
    directionalLight.direction = _744.directionalLights[0].direction;
    directionalLight.color = _744.directionalLights[0].color;
    IncidentLight param_3;
    getDirectionalLightInfo(directionalLight, param_3);
    IncidentLight directLight = param_3;
    DirectionalLightShadow_1 directionalLightShadow;
    directionalLightShadow.shadowBias = _744.directionalLightShadows[0].shadowBias;
    directionalLightShadow.shadowNormalBias = _744.directionalLightShadows[0].shadowNormalBias;
    directionalLightShadow.shadowRadius = _744.directionalLightShadows[0].shadowRadius;
    directionalLightShadow.shadowMapSize = _744.directionalLightShadows[0].shadowMapSize;
    float _945;
    if (bool(directLight.visible) && (_744.receiveShadow != 0u))
    {
        float2 param_4 = directionalLightShadow.shadowMapSize;
        float param_5 = directionalLightShadow.shadowBias;
        float param_6 = directionalLightShadow.shadowRadius;
        float4 param_7 = vDirectionalShadowCoord[0];
        float _968 = getShadow(directionalShadowMap[0], directionalShadowMapSmplr[0], param_4, param_5, param_6, param_7);
        _945 = _968;
    }
    else
    {
        _945 = 1.0;
    }
    directLight.color *= _945;
    ReflectedLight param_8 = reflectedLight;
    RE_Direct_Physical(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_8);
    reflectedLight = param_8;
    float3 iblIrradiance = float3(0.0);
    float3 irradiance = getAmbientLightIrradiance(_744.ambientLightColor);
    HemisphereLight arg;
    arg.direction = _744.hemisphereLights[0].direction;
    arg.skyColor = _744.hemisphereLights[0].skyColor;
    arg.groundColor = _744.hemisphereLights[0].groundColor;
    irradiance += getHemisphereLightIrradiance(arg, geometryNormal);
    float3 radiance = float3(0.0);
    float3 clearcoatRadiance = float3(0.0);
    ReflectedLight param_9 = reflectedLight;
    RE_IndirectDiffuse_Physical(irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_9);
    reflectedLight = param_9;
    ReflectedLight param_10 = reflectedLight;
    RE_IndirectSpecular_Physical(radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_10);
    reflectedLight = param_10;
    float3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
    float3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
    float3 outgoingLight = (totalDiffuse + totalSpecular) + totalEmissiveRadiance;
    diffuseColor.w = 1.0;
    out.pc_fragColor = float4(outgoingLight, diffuseColor.w);
    float4 param_11 = out.pc_fragColor;
    out.pc_fragColor = linearToOutputTexel(param_11);
    float3 f26 = in.filteredPoint26;
    float haze26 = ((_744.fogDensity * _744.fogDensity) * in.vFogDepth) * in.vFogDepth;
    float layer26 = fast::clamp(0.5 + (0.5 * sin(((0.1019999980926513671875 * f26.x) + (0.16500000655651092529296875 * f26.z)) + (0.2199999988079071044921875 * f26.y))), 0.0, 1.0);
    float pocket26 = (0.930000007152557373046875 + ((0.119999997317790985107421875 * sin((f26.x * 0.7400000095367431640625) + (f26.z * 0.7400000095367431640625))) * sin((f26.z * 1.12000000476837158203125) - (f26.y * 0.550000011920928955078125)))) + (0.070000000298023223876953125 * layer26);
    float3 shade26 = mix(float3(0.7799999713897705078125, 0.86000001430511474609375, 0.939999997615814208984375), float3(1.12000000476837158203125, 1.08500003814697265625, 1.019999980926513671875), float3(smoothstep(0.800000011920928955078125, 1.2000000476837158203125, pocket26)));
    float fall26 = smoothstep(0.01200000010430812835693359375, 0.03599999845027923583984375, _744.fogDensity);
    float4 _1151 = out.pc_fragColor;
    float3 _1153 = _1151.xyz * mix(float3(1.0), shade26, float3(fall26));
    out.pc_fragColor.x = _1153.x;
    out.pc_fragColor.y = _1153.y;
    out.pc_fragColor.z = _1153.z;
    float3 air26 = float3(_744.fogColor) * float3(0.954999983310699462890625, 0.9969999790191650390625, 0.99199998378753662109375);
    float4 _1170 = out.pc_fragColor;
    float3 _1184 = mix(_1170.xyz, air26, float3(1.0 - exp((-haze26) * (0.699999988079071044921875 + (0.4600000083446502685546875 * layer26)))));
    out.pc_fragColor.x = _1184.x;
    out.pc_fragColor.y = _1184.y;
    out.pc_fragColor.z = _1184.z;
    return out;
}

