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
    float2 riverClock;
    float4 sole25;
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
    float3 weights25 [[user(locn0)]];
    float3 pt25 [[user(locn1)]];
    float3 vViewPosition [[user(locn2)]];
    float3 vColor [[user(locn5)]];
    float2 vMapUv [[user(locn3)]];
    float2 vNormalMapUv [[user(locn4)]];
    float vFogDepth [[user(locn6)]];
    float3 filteredPoint26 [[user(locn7)]];
    float3 vNormal [[user(locn8)]];
    float4 vDirectionalShadowCoord_0 [[user(locn9)]];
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

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _744 [[buffer(0)]], texture2d<float> map [[texture(0)]], texture2d<float> duff [[texture(1)]], texture2d<float> granite [[texture(2)]], texture2d<float> normalMap [[texture(3)]], array<texture2d<float>, 1> directionalShadowMap [[texture(4)]], sampler mapSmplr [[sampler(0)]], sampler duffSmplr [[sampler(1)]], sampler graniteSmplr [[sampler(2)]], sampler normalMapSmplr [[sampler(3)]], array<sampler, 1> directionalShadowMapSmplr [[sampler(4)]], bool gl_FrontFacing [[front_facing]])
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
    float2 tile = (in.pt25.xz * float2(-0.12800000607967376708984375, 0.212999999523162841796875)) + float2(in.pt25.y * 0.0320000015199184417724609375);
    float3 floorInk = duff.sample(duffSmplr, tile).xyz;
    float3 rockInk = granite.sample(graniteSmplr, ((in.pt25.xz * 0.519999980926513671875) + float2(in.pt25.y * 0.07500000298023223876953125))).xyz;
    float3 stoneAlt = granite.sample(graniteSmplr, (in.pt25.zx * float2(-0.23000000417232513427734375, 0.25))).xyz;
    rockInk = mix(rockInk, stoneAlt, float3(smoothstep(0.039999999105930328369140625, 0.2700000107288360595703125, floorInk.y) * 0.579999983310699462890625));
    float canopy = (smoothstep(0.070000000298023223876953125, 0.430000007152557373046875, duff.sample(duffSmplr, ((in.pt25.xz * 0.037000000476837158203125) + float2(in.pt25.y * 0.0030000000260770320892333984375))).y) * 0.2599999904632568359375) + 0.810000002384185791015625;
    float edge26 = smoothstep(0.100000001490116119384765625, 0.87999999523162841796875, in.weights25.x + (0.4600000083446502685546875 * (rockInk.x - 0.180000007152557373046875)));
    float4 _866 = diffuseColor;
    float3 _875 = mix(_866.xyz, floorInk * float3(0.540000021457672119140625, 0.680000007152557373046875, 0.4600000083446502685546875), float3(edge26));
    diffuseColor.x = _875.x;
    diffuseColor.y = _875.y;
    diffuseColor.z = _875.z;
    float pad26 = smoothstep(0.180000007152557373046875, 0.5, stoneAlt.y + (0.1599999964237213134765625 * floorInk.y)) * edge26;
    float4 _893 = diffuseColor;
    float3 _906 = mix(_893.xyz, float3(0.0900000035762786865234375, 0.14200000464916229248046875, 0.039999999105930328369140625) * (0.540000021457672119140625 + floorInk.y), float3(pad26 * 0.62999999523162841796875));
    diffuseColor.x = _906.x;
    diffuseColor.y = _906.y;
    diffuseColor.z = _906.z;
    float4 _913 = diffuseColor;
    float3 _923 = mix(_913.xyz, rockInk * float3(0.680000007152557373046875, 0.86000001430511474609375, 1.16999995708465576171875), float3(in.weights25.y));
    diffuseColor.x = _923.x;
    diffuseColor.y = _923.y;
    diffuseColor.z = _923.z;
    float4 _937 = diffuseColor;
    float3 _939 = _937.xyz * (canopy * (1.0 - (in.weights25.z * 0.4099999964237213134765625)));
    diffuseColor.x = _939.x;
    diffuseColor.y = _939.y;
    diffuseColor.z = _939.z;
    float4 _948 = diffuseColor;
    float3 _950 = _948.xyz * in.vColor;
    diffuseColor.x = _950.x;
    diffuseColor.y = _950.y;
    diffuseColor.z = _950.z;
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
    float3 _1002 = mapN;
    float2 _1004 = _1002.xy * _744.normalScale;
    mapN.x = _1004.x;
    mapN.y = _1004.y;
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
    float3 _1070;
    if (_744.isOrthographic != 0u)
    {
        _1070 = float3(0.0, 0.0, 1.0);
    }
    else
    {
        _1070 = fast::normalize(in.vViewPosition);
    }
    float3 geometryViewDir = _1070;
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
    float _1116;
    if (bool(directLight.visible) && (_744.receiveShadow != 0u))
    {
        float2 param_4 = directionalLightShadow.shadowMapSize;
        float param_5 = directionalLightShadow.shadowBias;
        float param_6 = directionalLightShadow.shadowRadius;
        float4 param_7 = vDirectionalShadowCoord[0];
        float _1139 = getShadow(directionalShadowMap[0], directionalShadowMapSmplr[0], param_4, param_5, param_6, param_7);
        _1116 = _1139;
    }
    else
    {
        _1116 = 1.0;
    }
    directLight.color *= _1116;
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
    float2 aa = in.pt25.xz - _744.sole25.xy;
    float2 bb = in.pt25.xz - _744.sole25.zw;
    float shade = 1.0 - (0.61000001430511474609375 * exp((-fast::min(dot(aa, aa), dot(bb, bb))) * 6.0));
    float v = powr(1.0 - fast::clamp(dot(fast::normalize(in.vViewPosition), normal), 0.0, 1.0), 3.0);
    float sparkle = duff.sample(duffSmplr, ((in.pt25.xz * 0.3300000131130218505859375) + (float2(0.0, -0.034000001847743988037109375) * _744.riverClock.x))).y;
    float pool = smoothstep(0.3300000131130218505859375, 0.939999997615814208984375, (in.weights25.z + (sparkle * 0.4099999964237213134765625)) - 0.14000000059604644775390625);
    outgoingLight += ((float3(0.10999999940395355224609375, 0.138999998569488525390625, 0.15299999713897705078125) * pool) * powr(fast::clamp(v, 0.0, 1.0), 2.0));
    float2 plane30 = in.pt25.xz - (float2(1.0, -0.66250002384185791015625) * in.pt25.y);
    float cloud30 = 0.5 + (0.5 * sin(dot(plane30, float2(0.108000002801418304443359375, 0.143999993801116943359375)) - (0.1599999964237213134765625 * _744.riverClock.x)));
    float bough30 = sin(dot(plane30, float2(1.480000019073486328125, 0.63999998569488525390625)) + (0.20999999344348907470703125 * sin(1.38999998569488525390625 * _744.riverClock.x))) + cos(dot(plane30, float2(0.38999998569488525390625, -1.64999997615814208984375)) + (0.1599999964237213134765625 * sin(1.17999994754791259765625 * _744.riverClock.x)));
    float shafts30 = smoothstep(0.37999999523162841796875, 1.84000003337860107421875, bough30 + (0.7200000286102294921875 * (sparkle - 0.5)));
    float clear30 = (1.0 - smoothstep(0.034000001847743988037109375, 0.0579999983310699462890625, _744.fogDensity)) * (1.0 - smoothstep(0.20000000298023223876953125, 0.87999999523162841796875, _744.riverClock.y));
    float light30 = (clear30 * shafts30) * (0.2899999916553497314453125 + (0.709999978542327880859375 * cloud30));
    outgoingLight *= ((float3(0.795000016689300537109375, 0.83399999141693115234375, 0.86000001430511474609375) + (float3(0.930000007152557373046875, 0.680000007152557373046875, 0.430000007152557373046875) * light30)) + float3(0.085000000894069671630859375 * smoothstep(0.20999999344348907470703125, 0.579999983310699462890625, sparkle)));
    outgoingLight += ((float3(0.23999999463558197021484375, 0.20999999344348907470703125, 0.16500000655651092529296875) * (pool * light30)) * v);
    bool _1411 = pool > 0.039999999105930328369140625;
    bool _1417;
    if (_1411)
    {
        _1417 = _744.riverClock.y > 0.14000000059604644775390625;
    }
    else
    {
        _1417 = _1411;
    }
    bool _1424;
    if (_1417)
    {
        _1424 = in.vFogDepth < 9.0;
    }
    else
    {
        _1424 = _1417;
    }
    if (_1424)
    {
        float2 cell31 = in.pt25.xz * 2.75;
        float2 index31 = floor(cell31);
        float seed31 = fract(52.981998443603515625 * fract(dot(index31, float2(0.067110002040863037109375, 0.0058400002308189868927001953125))));
        float age31 = fract((_744.riverClock.x * (1.2400000095367431640625 + (0.5 * seed31))) + (seed31 * 5.0));
        float2 origin31 = float2(0.5) + ((fract(float2(13.0, 51.0) * seed31) - float2(0.5)) * 0.105999998748302459716796875);
        float delta31 = length(fract(cell31) - origin31) - (age31 * 0.416999995708465576171875);
        float ring31 = 1.0 - smoothstep(0.0, 0.0529999993741512298583984375, fast::min(abs(delta31), abs(delta31 + 0.075999997556209564208984375)));
        float flash31 = (ring31 * (1.0 - age31)) * smoothstep(0.17000000178813934326171875, 0.85000002384185791015625, _744.riverClock.y);
        outgoingLight += ((float3(0.3400000035762786865234375, 0.4699999988079071044921875, 0.560000002384185791015625) * flash31) * (1.0 - smoothstep(5.0, 9.0, in.vFogDepth)));
    }
    outgoingLight = mix(outgoingLight, float3(0.3400000035762786865234375, 0.4199999868869781494140625, 0.449999988079071044921875) * (0.180000007152557373046875 + sparkle), float3(fast::clamp(pool * (0.3400000035762786865234375 + (0.63999998569488525390625 * v)), 0.0, 0.819999992847442626953125))) * shade;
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
    float4 _1626 = out.pc_fragColor;
    float3 _1628 = _1626.xyz * mix(float3(1.0), shade26, float3(fall26));
    out.pc_fragColor.x = _1628.x;
    out.pc_fragColor.y = _1628.y;
    out.pc_fragColor.z = _1628.z;
    float3 air26 = float3(_744.fogColor) * float3(0.954999983310699462890625, 0.9969999790191650390625, 0.99199998378753662109375);
    float4 _1645 = out.pc_fragColor;
    float3 _1658 = mix(_1645.xyz, air26, float3(1.0 - exp((-haze26) * (0.699999988079071044921875 + (0.4600000083446502685546875 * layer26)))));
    out.pc_fragColor.x = _1658.x;
    out.pc_fragColor.y = _1658.y;
    out.pc_fragColor.z = _1658.z;
    return out;
}

