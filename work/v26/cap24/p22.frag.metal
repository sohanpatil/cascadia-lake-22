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
    float lid;
    float3 attention;
    float3x3 mapTransform;
    float4x4 directionalShadowMatrix[1];
    DirectionalLightShadow directionalLightShadows[1];
    float3 iris17;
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
    float3 globe [[user(locn0)]];
    float3 vViewPosition [[user(locn1)]];
    float3 vColor [[user(locn3)]];
    float2 vMapUv [[user(locn2)]];
    float vFogDepth [[user(locn4)]];
    float3 filteredPoint26 [[user(locn5)]];
    float3 vNormal [[user(locn6)]];
    float4 vDirectionalShadowCoord_0 [[user(locn7)]];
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

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _656 [[buffer(0)]], texture2d<float> map [[texture(0)]], array<texture2d<float>, 1> directionalShadowMap [[texture(1)]], sampler mapSmplr [[sampler(0)]], array<sampler, 1> directionalShadowMapSmplr [[sampler(1)]], bool gl_FrontFacing [[front_facing]])
{
    main0_out out = {};
    spvUnsafeArray<float4, 1> vDirectionalShadowCoord = {};
    vDirectionalShadowCoord[0] = in.vDirectionalShadowCoord_0;
    float3 clearcoatSpecularDirect = float3(0.0);
    float3 clearcoatSpecularIndirect = float3(0.0);
    float3 sheenSpecularDirect = float3(0.0);
    float3 sheenSpecularIndirect = float3(0.0);
    float4 diffuseColor = float4(_656.diffuse, _656.opacity);
    ReflectedLight reflectedLight = ReflectedLight{ float3(0.0), float3(0.0), float3(0.0), float3(0.0) };
    float3 totalEmissiveRadiance = float3(_656.emissive);
    float2 st = in.vMapUv;
    float2 pixel = float2(st.x, 1.0 - st.y) * 1254.0;
    float ux = (abs(pixel.x - 642.0) - 209.0) / 112.0;
    float arch = fast::max(0.0, 1.0 - (ux * ux));
    bool _705 = arch > 0.0;
    bool _716;
    if (_705)
    {
        _716 = pixel.y > (414.0 - (10.0 * arch));
    }
    else
    {
        _716 = _705;
    }
    bool _727;
    if (_716)
    {
        _727 = pixel.y < (479.0 + (24.0 * arch));
    }
    else
    {
        _727 = _716;
    }
    if (_727)
    {
        float _735;
        if (pixel.y < 457.0)
        {
            _735 = fast::min(pixel.y, 467.0 - (69.0 * powr(arch, 0.75)));
        }
        else
        {
            _735 = fast::max(pixel.y, 477.0 + (29.0 * arch));
        }
        float ty = _735;
        st.y = 1.0 - (ty / 1254.0);
    }
    float3 pigment = map.sample(mapSmplr, st).xyz;
    float shade = mix(0.3400000035762786865234375, 1.0, smoothstep(288.0, 610.0, pixel.y));
    float exposure17 = dot(pigment, float3(0.2989999949932098388671875, 0.58700001239776611328125, 0.114000000059604644775390625));
    float4 _795 = diffuseColor;
    float3 _797 = _795.xyz * ((pigment * shade) * (1.14999997615814208984375 - (0.310000002384185791015625 * smoothstep(0.039999999105930328369140625, 0.4099999964237213134765625, exposure17))));
    diffuseColor.x = _797.x;
    diffuseColor.y = _797.y;
    diffuseColor.z = _797.z;
    float eye17 = step(0.5, dot(in.globe, in.globe));
    float4 _813 = diffuseColor;
    float3 _815 = _813.xyz * in.vColor;
    diffuseColor.x = _815.x;
    diffuseColor.y = _815.y;
    diffuseColor.z = _815.z;
    float roughnessFactor = _656.roughness;
    float metalnessFactor = _656.metalness;
    float faceDirection = gl_FrontFacing ? 1.0 : (-1.0);
    float3 normal = fast::normalize(in.vNormal);
    float3 nonPerturbedNormal = normal;
    if (eye17 < 0.5)
    {
        float3 dx17 = dfdx(in.vViewPosition);
        float3 dy17 = dfdy(in.vViewPosition);
        float3 tuft17 = cross(dy17, normal);
        float3 fiber17 = cross(normal, dx17);
        float det17 = dot(dx17, tuft17);
        float3 gradient17 = (((tuft17 * dfdx(exposure17)) + (fiber17 * dfdy(exposure17))) * sign(det17)) / float3(fast::max(9.999999717180685365747194737196e-10, abs(det17)));
        normal = fast::normalize(normal + (gradient17 * (0.0004799999878741800785064697265625 / (1.0 + (length(gradient17) * 0.002700000070035457611083984375)))));
    }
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
    float3 _952;
    if (_656.isOrthographic != 0u)
    {
        _952 = float3(0.0, 0.0, 1.0);
    }
    else
    {
        _952 = fast::normalize(in.vViewPosition);
    }
    float3 geometryViewDir = _952;
    float3 geometryClearcoatNormal = float3(0.0);
    DirectionalLight directionalLight;
    directionalLight.direction = _656.directionalLights[0].direction;
    directionalLight.color = _656.directionalLights[0].color;
    IncidentLight param;
    getDirectionalLightInfo(directionalLight, param);
    IncidentLight directLight = param;
    DirectionalLightShadow_1 directionalLightShadow;
    directionalLightShadow.shadowBias = _656.directionalLightShadows[0].shadowBias;
    directionalLightShadow.shadowNormalBias = _656.directionalLightShadows[0].shadowNormalBias;
    directionalLightShadow.shadowRadius = _656.directionalLightShadows[0].shadowRadius;
    directionalLightShadow.shadowMapSize = _656.directionalLightShadows[0].shadowMapSize;
    float _998;
    if (bool(directLight.visible) && (_656.receiveShadow != 0u))
    {
        float2 param_1 = directionalLightShadow.shadowMapSize;
        float param_2 = directionalLightShadow.shadowBias;
        float param_3 = directionalLightShadow.shadowRadius;
        float4 param_4 = vDirectionalShadowCoord[0];
        float _1021 = getShadow(directionalShadowMap[0], directionalShadowMapSmplr[0], param_1, param_2, param_3, param_4);
        _998 = _1021;
    }
    else
    {
        _998 = 1.0;
    }
    directLight.color *= _998;
    ReflectedLight param_5 = reflectedLight;
    RE_Direct_Physical(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_5);
    reflectedLight = param_5;
    float3 iblIrradiance = float3(0.0);
    float3 irradiance = getAmbientLightIrradiance(_656.ambientLightColor);
    HemisphereLight arg;
    arg.direction = _656.hemisphereLights[0].direction;
    arg.skyColor = _656.hemisphereLights[0].skyColor;
    arg.groundColor = _656.hemisphereLights[0].groundColor;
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
    float3 wn = normal * float3x3(_656.viewMatrix[0].xyz, _656.viewMatrix[1].xyz, _656.viewMatrix[2].xyz);
    float bounce = fast::max(0.0, dot(wn, float3(0.829999983310699462890625, 0.430000007152557373046875, -0.3400000035762786865234375)));
    outgoingLight = (outgoingLight * (0.3400000035762786865234375 + (0.36000001430511474609375 * smoothstep(-0.660000026226043701171875, 0.4199999868869781494140625, wn.y)))) + (diffuseColor.xyz * (float3(0.075999997556209564208984375, 0.0489999987185001373291015625, 0.0350000001490116119384765625) + (float3(0.300000011920928955078125, 0.36000001430511474609375, 0.4099999964237213134765625) * bounce)));
    if (eye17 > 0.5)
    {
        float3 n = fast::normalize(in.globe);
        float2 iris = n.xy - float2(0.189999997615814208984375 * _656.attention.x, ((-0.1089999973773956298828125) * _656.attention.y) + 0.0350000001490116119384765625);
        float radius = length(iris);
        float edge = 1.0 - smoothstep(0.388000011444091796875, 0.4460000097751617431640625, radius);
        float eyelight = 0.319999992847442626953125 + (0.3400000035762786865234375 * (1.0 - smoothstep(-0.2700000107288360595703125, 0.2599999904632568359375, n.y)));
        float3 brown = mix(_656.iris17 * 0.88999998569488525390625, _656.iris17 * 0.36000001430511474609375, float3(smoothstep(0.2700000107288360595703125, 0.3729999959468841552734375, radius)));
        float arc17 = fast::clamp(1.0 - (abs(n.x) * 0.7200000286102294921875), 0.4199999868869781494140625, 1.0);
        brown *= ((0.939999997615814208984375 + (0.17000000178813934326171875 * sin(precise::atan2(iris.y, iris.x + 9.9999997473787516355514526367188e-06) * 32.0))) - (0.4199999868869781494140625 * iris.y));
        float3 eye = mix(float3(0.2269999980926513671875, 0.19099999964237213134765625, 0.17000000178813934326171875) * arc17, brown, float3(edge));
        eye = mix(float3(0.007000000216066837310791015625, 0.0040000001899898052215576171875, 0.0030000000260770320892333984375), eye, float3(smoothstep(0.15899999439716339111328125, 0.217999994754791259765625, radius)));
        float glint17 = length((n.xy - float2(0.1019999980926513671875, 0.112999998033046722412109375)) - (iris * 0.319999992847442626953125));
        outgoingLight = ((eye * eyelight) * 0.64999997615814208984375) + ((float3(0.171000003814697265625, 0.1969999969005584716796875, 0.19900000095367431640625) * (1.0 - smoothstep(0.0199999995529651641845703125, 0.082999996840953826904296875, glint17))) * (1.0 - _656.lid));
    }
    diffuseColor.w = 1.0;
    out.pc_fragColor = float4(outgoingLight, diffuseColor.w);
    float4 param_8 = out.pc_fragColor;
    out.pc_fragColor = linearToOutputTexel(param_8);
    float3 f26 = in.filteredPoint26;
    float haze26 = ((_656.fogDensity * _656.fogDensity) * in.vFogDepth) * in.vFogDepth;
    float layer26 = fast::clamp(0.5 + (0.5 * sin(((0.1019999980926513671875 * f26.x) + (0.16500000655651092529296875 * f26.z)) + (0.2199999988079071044921875 * f26.y))), 0.0, 1.0);
    float pocket26 = (0.930000007152557373046875 + ((0.119999997317790985107421875 * sin((f26.x * 0.7400000095367431640625) + (f26.z * 0.7400000095367431640625))) * sin((f26.z * 1.12000000476837158203125) - (f26.y * 0.550000011920928955078125)))) + (0.070000000298023223876953125 * layer26);
    float3 shade26 = mix(float3(0.7799999713897705078125, 0.86000001430511474609375, 0.939999997615814208984375), float3(1.12000000476837158203125, 1.08500003814697265625, 1.019999980926513671875), float3(smoothstep(0.800000011920928955078125, 1.2000000476837158203125, pocket26)));
    float fall26 = smoothstep(0.01200000010430812835693359375, 0.03599999845027923583984375, _656.fogDensity);
    float4 _1383 = out.pc_fragColor;
    float3 _1385 = _1383.xyz * mix(float3(1.0), shade26, float3(fall26));
    out.pc_fragColor.x = _1385.x;
    out.pc_fragColor.y = _1385.y;
    out.pc_fragColor.z = _1385.z;
    float3 air26 = float3(_656.fogColor) * float3(0.954999983310699462890625, 0.9969999790191650390625, 0.99199998378753662109375);
    float4 _1402 = out.pc_fragColor;
    float3 _1416 = mix(_1402.xyz, air26, float3(1.0 - exp((-haze26) * (0.699999988079071044921875 + (0.4600000083446502685546875 * layer26)))));
    out.pc_fragColor.x = _1416.x;
    out.pc_fragColor.y = _1416.y;
    out.pc_fragColor.z = _1416.z;
    return out;
}

