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

struct BlinnPhongMaterial
{
    float3 diffuseColor;
    float3 specularColor;
    float specularShininess;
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
    float3x3 normalMapTransform;
    float4x4 directionalShadowMatrix[1];
    DirectionalLightShadow directionalLightShadows[1];
    float3 diffuse;
    float3 emissive;
    packed_float3 specular;
    float shininess;
    float opacity;
    char _m16_pad[12];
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
    float3 vColor [[user(locn3)]];
    float2 vMapUv [[user(locn1)]];
    float2 vNormalMapUv [[user(locn2)]];
    float vFogDepth [[user(locn4)]];
    float3 filteredPoint26 [[user(locn5)]];
    float3 vNormal [[user(locn6)]];
    float3 vViewPosition [[user(locn0)]];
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
    float _471;
    if (det == 0.0)
    {
        _471 = 0.0;
    }
    else
    {
        _471 = rsqrt(det);
    }
    float scale = _471;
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
    float _301 = shadowCoord.w;
    float4 _302 = shadowCoord;
    float3 _305 = _302.xyz / float3(_301);
    shadowCoord.x = _305.x;
    shadowCoord.y = _305.y;
    shadowCoord.z = _305.z;
    shadowCoord.z += shadowBias;
    bool _323 = shadowCoord.x >= 0.0;
    bool _329;
    if (_323)
    {
        _329 = shadowCoord.x <= 1.0;
    }
    else
    {
        _329 = _323;
    }
    bool _335;
    if (_329)
    {
        _335 = shadowCoord.y >= 0.0;
    }
    else
    {
        _335 = _329;
    }
    bool _341;
    if (_335)
    {
        _341 = shadowCoord.y <= 1.0;
    }
    else
    {
        _341 = _335;
    }
    bool inFrustum = _341;
    bool _349;
    if (inFrustum)
    {
        _349 = shadowCoord.z <= 1.0;
    }
    else
    {
        _349 = inFrustum;
    }
    bool frustumTest = _349;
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
float3 F_Schlick(float3 f0, float f90, float dotVH)
{
    float fresnel = exp2((((-5.554729938507080078125) * dotVH) - 6.9831600189208984375) * dotVH);
    return (f0 * (1.0 - fresnel)) + float3(f90 * fresnel);
}

static inline __attribute__((always_inline))
float G_BlinnPhong_Implicit()
{
    return 0.25;
}

static inline __attribute__((always_inline))
float D_BlinnPhong(float shininess, float dotNH)
{
    return (0.3183098733425140380859375 * ((shininess * 0.5) + 1.0)) * powr(dotNH, shininess);
}

static inline __attribute__((always_inline))
float3 BRDF_BlinnPhong(float3 lightDir, float3 viewDir, float3 normal, float3 specularColor, float shininess)
{
    float3 halfDir = fast::normalize(lightDir + viewDir);
    float dotNH = fast::clamp(dot(normal, halfDir), 0.0, 1.0);
    float dotVH = fast::clamp(dot(viewDir, halfDir), 0.0, 1.0);
    float3 F = F_Schlick(specularColor, 1.0, dotVH);
    float G = G_BlinnPhong_Implicit();
    float D = D_BlinnPhong(shininess, dotNH);
    return F * (G * D);
}

static inline __attribute__((always_inline))
void RE_Direct_BlinnPhong(IncidentLight directLight, float3 geometryPosition, float3 geometryNormal, float3 geometryViewDir, float3 geometryClearcoatNormal, BlinnPhongMaterial material, thread ReflectedLight& reflectedLight)
{
    float dotNL = fast::clamp(dot(geometryNormal, directLight.direction), 0.0, 1.0);
    float3 irradiance = directLight.color * dotNL;
    reflectedLight.directDiffuse += (irradiance * BRDF_Lambert(material.diffuseColor));
    reflectedLight.directSpecular += ((irradiance * BRDF_BlinnPhong(directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess)) * material.specularStrength);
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
void RE_IndirectDiffuse_BlinnPhong(float3 irradiance, float3 geometryPosition, float3 geometryNormal, float3 geometryViewDir, float3 geometryClearcoatNormal, BlinnPhongMaterial material, thread ReflectedLight& reflectedLight)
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

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _511 [[buffer(0)]], texture2d<float> map [[texture(0)]], texture2d<float> normalMap [[texture(1)]], array<texture2d<float>, 1> directionalShadowMap [[texture(2)]], sampler mapSmplr [[sampler(0)]], sampler normalMapSmplr [[sampler(1)]], array<sampler, 1> directionalShadowMapSmplr [[sampler(2)]], bool gl_FrontFacing [[front_facing]])
{
    main0_out out = {};
    spvUnsafeArray<float4, 1> vDirectionalShadowCoord = {};
    vDirectionalShadowCoord[0] = in.vDirectionalShadowCoord_0;
    float4 diffuseColor = float4(_511.diffuse, _511.opacity);
    ReflectedLight reflectedLight = ReflectedLight{ float3(0.0), float3(0.0), float3(0.0), float3(0.0) };
    float3 totalEmissiveRadiance = _511.emissive;
    float4 sampledDiffuseColor = map.sample(mapSmplr, in.vMapUv);
    diffuseColor *= sampledDiffuseColor;
    float4 _543 = diffuseColor;
    float3 _545 = _543.xyz * in.vColor;
    diffuseColor.x = _545.x;
    diffuseColor.y = _545.y;
    diffuseColor.z = _545.z;
    float specularStrength = 1.0;
    float faceDirection = gl_FrontFacing ? 1.0 : (-1.0);
    float3 normal = fast::normalize(in.vNormal);
    normal *= faceDirection;
    float3 param = -in.vViewPosition;
    float3 param_1 = normal;
    float2 param_2 = in.vNormalMapUv;
    float3x3 tbn = getTangentFrame(param, param_1, param_2);
    tbn[0] *= faceDirection;
    tbn[1] *= faceDirection;
    float3 nonPerturbedNormal = normal;
    float3 mapN = (normalMap.sample(normalMapSmplr, in.vNormalMapUv).xyz * 2.0) - float3(1.0);
    float3 _604 = mapN;
    float2 _606 = _604.xy * _511.normalScale;
    mapN.x = _606.x;
    mapN.y = _606.y;
    normal = fast::normalize(tbn * mapN);
    BlinnPhongMaterial material;
    material.diffuseColor = diffuseColor.xyz;
    material.specularColor = float3(_511.specular);
    material.specularShininess = _511.shininess;
    material.specularStrength = specularStrength;
    float3 geometryPosition = -in.vViewPosition;
    float3 geometryNormal = normal;
    float3 _641;
    if (_511.isOrthographic != 0u)
    {
        _641 = float3(0.0, 0.0, 1.0);
    }
    else
    {
        _641 = fast::normalize(in.vViewPosition);
    }
    float3 geometryViewDir = _641;
    float3 geometryClearcoatNormal = float3(0.0);
    DirectionalLight directionalLight;
    directionalLight.direction = _511.directionalLights[0].direction;
    directionalLight.color = _511.directionalLights[0].color;
    IncidentLight param_3;
    getDirectionalLightInfo(directionalLight, param_3);
    IncidentLight directLight = param_3;
    DirectionalLightShadow_1 directionalLightShadow;
    directionalLightShadow.shadowBias = _511.directionalLightShadows[0].shadowBias;
    directionalLightShadow.shadowNormalBias = _511.directionalLightShadows[0].shadowNormalBias;
    directionalLightShadow.shadowRadius = _511.directionalLightShadows[0].shadowRadius;
    directionalLightShadow.shadowMapSize = _511.directionalLightShadows[0].shadowMapSize;
    float _687;
    if (bool(directLight.visible) && (_511.receiveShadow != 0u))
    {
        float2 param_4 = directionalLightShadow.shadowMapSize;
        float param_5 = directionalLightShadow.shadowBias;
        float param_6 = directionalLightShadow.shadowRadius;
        float4 param_7 = vDirectionalShadowCoord[0];
        float _710 = getShadow(directionalShadowMap[0], directionalShadowMapSmplr[0], param_4, param_5, param_6, param_7);
        _687 = _710;
    }
    else
    {
        _687 = 1.0;
    }
    directLight.color *= _687;
    ReflectedLight param_8 = reflectedLight;
    RE_Direct_BlinnPhong(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_8);
    reflectedLight = param_8;
    float3 iblIrradiance = float3(0.0);
    float3 irradiance = getAmbientLightIrradiance(_511.ambientLightColor);
    HemisphereLight arg;
    arg.direction = _511.hemisphereLights[0].direction;
    arg.skyColor = _511.hemisphereLights[0].skyColor;
    arg.groundColor = _511.hemisphereLights[0].groundColor;
    irradiance += getHemisphereLightIrradiance(arg, geometryNormal);
    ReflectedLight param_9 = reflectedLight;
    RE_IndirectDiffuse_BlinnPhong(irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_9);
    reflectedLight = param_9;
    float3 outgoingLight = (((reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) + reflectedLight.directSpecular) + reflectedLight.indirectSpecular) + totalEmissiveRadiance;
    if (_511.shininess > 40.0)
    {
        float3 view31 = fast::normalize(in.vViewPosition);
        float facing31 = fast::max(0.0, dot(normal, view31));
        float glaze31 = powr(1.0 - fast::min(1.0, facing31), 3.0);
        float sky31 = smoothstep(0.039999999105930328369140625, 0.730000019073486328125, (reflect(-view31, normal) * float3x3(_511.viewMatrix[0].xyz, _511.viewMatrix[1].xyz, _511.viewMatrix[2].xyz)).y);
        float grain31 = smoothstep(0.0089999996125698089599609375, 0.1500000059604644775390625, diffuseColor.y);
        float wet31 = fast::clamp((_511.shininess - 40.0) / 26.0, 0.0, 1.0);
        outgoingLight += ((((float3(0.2249999940395355224609375, 0.3039999902248382568359375, 0.3459999859333038330078125) * wet31) * (0.17000000178813934326171875 + (0.829999983310699462890625 * grain31))) * (0.100000001490116119384765625 + (1.12000000476837158203125 * sky31))) * (0.14000000059604644775390625 + (0.86000001430511474609375 * glaze31)));
    }
    diffuseColor.w = 1.0;
    out.pc_fragColor = float4(outgoingLight, diffuseColor.w);
    float4 param_10 = out.pc_fragColor;
    out.pc_fragColor = linearToOutputTexel(param_10);
    float3 f26 = in.filteredPoint26;
    float haze26 = ((_511.fogDensity * _511.fogDensity) * in.vFogDepth) * in.vFogDepth;
    float layer26 = fast::clamp(0.5 + (0.5 * sin(((0.1019999980926513671875 * f26.x) + (0.16500000655651092529296875 * f26.z)) + (0.2199999988079071044921875 * f26.y))), 0.0, 1.0);
    float pocket26 = (0.930000007152557373046875 + ((0.119999997317790985107421875 * sin((f26.x * 0.7400000095367431640625) + (f26.z * 0.7400000095367431640625))) * sin((f26.z * 1.12000000476837158203125) - (f26.y * 0.550000011920928955078125)))) + (0.070000000298023223876953125 * layer26);
    float3 shade26 = mix(float3(0.7799999713897705078125, 0.86000001430511474609375, 0.939999997615814208984375), float3(1.12000000476837158203125, 1.08500003814697265625, 1.019999980926513671875), float3(smoothstep(0.800000011920928955078125, 1.2000000476837158203125, pocket26)));
    float fall26 = smoothstep(0.01200000010430812835693359375, 0.03599999845027923583984375, _511.fogDensity);
    float4 _952 = out.pc_fragColor;
    float3 _954 = _952.xyz * mix(float3(1.0), shade26, float3(fall26));
    out.pc_fragColor.x = _954.x;
    out.pc_fragColor.y = _954.y;
    out.pc_fragColor.z = _954.z;
    float3 air26 = float3(_511.fogColor) * float3(0.954999983310699462890625, 0.9969999790191650390625, 0.99199998378753662109375);
    float4 _971 = out.pc_fragColor;
    float3 _985 = mix(_971.xyz, air26, float3(1.0 - exp((-haze26) * (0.699999988079071044921875 + (0.4600000083446502685546875 * layer26)))));
    out.pc_fragColor.x = _985.x;
    out.pc_fragColor.y = _985.y;
    out.pc_fragColor.z = _985.z;
    return out;
}

