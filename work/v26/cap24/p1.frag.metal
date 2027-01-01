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
    float3x3 normalMapTransform;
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
    float _384;
    if (det == 0.0)
    {
        _384 = 0.0;
    }
    else
    {
        _384 = rsqrt(det);
    }
    float scale = _384;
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
    float _214 = shadowCoord.w;
    float4 _215 = shadowCoord;
    float3 _218 = _215.xyz / float3(_214);
    shadowCoord.x = _218.x;
    shadowCoord.y = _218.y;
    shadowCoord.z = _218.z;
    shadowCoord.z += shadowBias;
    bool _236 = shadowCoord.x >= 0.0;
    bool _242;
    if (_236)
    {
        _242 = shadowCoord.x <= 1.0;
    }
    else
    {
        _242 = _236;
    }
    bool _248;
    if (_242)
    {
        _248 = shadowCoord.y >= 0.0;
    }
    else
    {
        _248 = _242;
    }
    bool _254;
    if (_248)
    {
        _254 = shadowCoord.y <= 1.0;
    }
    else
    {
        _254 = _248;
    }
    bool inFrustum = _254;
    bool _262;
    if (inFrustum)
    {
        _262 = shadowCoord.z <= 1.0;
    }
    else
    {
        _262 = inFrustum;
    }
    bool frustumTest = _262;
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

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _424 [[buffer(0)]], texture2d<float> map [[texture(0)]], texture2d<float> lichen [[texture(1)]], texture2d<float> normalMap [[texture(2)]], array<texture2d<float>, 1> directionalShadowMap [[texture(3)]], sampler mapSmplr [[sampler(0)]], sampler lichenSmplr [[sampler(1)]], sampler normalMapSmplr [[sampler(2)]], array<sampler, 1> directionalShadowMapSmplr [[sampler(3)]], bool gl_FrontFacing [[front_facing]])
{
    main0_out out = {};
    spvUnsafeArray<float4, 1> vDirectionalShadowCoord = {};
    vDirectionalShadowCoord[0] = in.vDirectionalShadowCoord_0;
    float4 diffuseColor = float4(_424.diffuse, _424.opacity);
    ReflectedLight reflectedLight = ReflectedLight{ float3(0.0), float3(0.0), float3(0.0), float3(0.0) };
    float3 totalEmissiveRadiance = float3(_424.emissive);
    float3 cedar = map.sample(mapSmplr, in.vMapUv).xyz;
    float3 grain = map.sample(mapSmplr, ((in.vMapUv * float2(1.83000004291534423828125, 0.430000007152557373046875)) + float2(0.17000000178813934326171875))).xyz;
    float ridge = smoothstep(0.0240000002086162567138671875, 0.10300000011920928955078125, (cedar.x * 0.579999983310699462890625) + (grain.x * 0.4199999868869781494140625));
    float split = smoothstep(0.01400000043213367462158203125, 0.0439999997615814208984375, fast::min(grain.x * 1.12999999523162841796875, cedar.x));
    float3 fiber = (cedar * float3(2.25, 2.6600000858306884765625, 3.1099998950958251953125)) + (grain * float3(0.310000002384185791015625, 0.319999992847442626953125, 0.38999998569488525390625));
    float3 bark = mix(float3(0.010999999940395355224609375, 0.0089999996125698089599609375, 0.007000000216066837310791015625), fiber, float3((0.2899999916553497314453125 + (0.4799999892711639404296875 * split)) + (0.23000000417232513427734375 * ridge)));
    bark *= mix(float3(0.62000000476837158203125, 0.660000026226043701171875, 0.680000007152557373046875), float3(1.09000003337860107421875, 0.980000019073486328125, 0.87999999523162841796875), float3(ridge));
    bark += ((float3(0.02099999971687793731689453125, 0.02700000070035457611083984375, 0.0309999994933605194091796875) * smoothstep(0.07299999892711639404296875, 0.1509999930858612060546875, grain.x)) * split);
    float2 wall = in.vMapUv * float2(1.08000004291534423828125, 1.7599999904632568359375);
    float3 lichenTint = lichen.sample(lichenSmplr, wall).xyz;
    float3 micro = lichen.sample(lichenSmplr, ((wall.yx * float2(2.9100000858306884765625, 3.5699999332427978515625)) + float2(0.37000000476837158203125))).xyz;
    float lowWood = fast::clamp(((in.vColor.y / fast::max(in.vColor.x, 0.008000000379979610443115234375)) - 0.910000026226043701171875) * 1.91999995708465576171875, 0.0, 1.0);
    float growth = ((lichenTint.y + (lowWood * 0.12800000607967376708984375)) - (grain.x * 0.7400000095367431640625)) + (micro.y * 0.2599999904632568359375);
    float coverage = smoothstep(0.21199999749660491943359375, 0.3059999942779541015625, growth);
    float pale = smoothstep(0.1780000030994415283203125, 0.2669999897480010986328125, micro.y + (lichenTint.x * 0.2700000107288360595703125)) * smoothstep(0.10999999940395355224609375, 0.23999999463558197021484375, growth);
    float3 moss = (lichenTint * float3(0.85000002384185791015625, 0.769999980926513671875, 0.2249999940395355224609375)) * ((0.430000007152557373046875 + (ridge * 0.37999999523162841796875)) + (micro.y * 2.2599999904632568359375));
    float3 flecks = mix(bark, moss, float3(coverage));
    float4 _660 = diffuseColor;
    float3 _662 = _660.xyz * mix(flecks, float3(0.11900000274181365966796875, 0.157000005245208740234375, 0.1040000021457672119140625) + (micro * 0.2899999916553497314453125), float3(pale * 0.25));
    diffuseColor.x = _662.x;
    diffuseColor.y = _662.y;
    diffuseColor.z = _662.z;
    float4 _670 = diffuseColor;
    float3 _672 = _670.xyz * in.vColor;
    diffuseColor.x = _672.x;
    diffuseColor.y = _672.y;
    diffuseColor.z = _672.z;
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
    float3 _731 = mapN;
    float2 _733 = _731.xy * _424.normalScale;
    mapN.x = _733.x;
    mapN.y = _733.y;
    normal = fast::normalize(tbn * mapN);
    LambertMaterial material;
    material.diffuseColor = diffuseColor.xyz;
    material.specularStrength = specularStrength;
    float3 geometryPosition = -in.vViewPosition;
    float3 geometryNormal = normal;
    float3 _760;
    if (_424.isOrthographic != 0u)
    {
        _760 = float3(0.0, 0.0, 1.0);
    }
    else
    {
        _760 = fast::normalize(in.vViewPosition);
    }
    float3 geometryViewDir = _760;
    float3 geometryClearcoatNormal = float3(0.0);
    DirectionalLight directionalLight;
    directionalLight.direction = _424.directionalLights[0].direction;
    directionalLight.color = _424.directionalLights[0].color;
    IncidentLight param_3;
    getDirectionalLightInfo(directionalLight, param_3);
    IncidentLight directLight = param_3;
    DirectionalLightShadow_1 directionalLightShadow;
    directionalLightShadow.shadowBias = _424.directionalLightShadows[0].shadowBias;
    directionalLightShadow.shadowNormalBias = _424.directionalLightShadows[0].shadowNormalBias;
    directionalLightShadow.shadowRadius = _424.directionalLightShadows[0].shadowRadius;
    directionalLightShadow.shadowMapSize = _424.directionalLightShadows[0].shadowMapSize;
    float _807;
    if (bool(directLight.visible) && (_424.receiveShadow != 0u))
    {
        float2 param_4 = directionalLightShadow.shadowMapSize;
        float param_5 = directionalLightShadow.shadowBias;
        float param_6 = directionalLightShadow.shadowRadius;
        float4 param_7 = vDirectionalShadowCoord[0];
        float _830 = getShadow(directionalShadowMap[0], directionalShadowMapSmplr[0], param_4, param_5, param_6, param_7);
        _807 = _830;
    }
    else
    {
        _807 = 1.0;
    }
    directLight.color *= _807;
    ReflectedLight param_8 = reflectedLight;
    RE_Direct_Lambert(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_8);
    reflectedLight = param_8;
    float3 iblIrradiance = float3(0.0);
    float3 irradiance = getAmbientLightIrradiance(_424.ambientLightColor);
    HemisphereLight arg;
    arg.direction = _424.hemisphereLights[0].direction;
    arg.skyColor = _424.hemisphereLights[0].skyColor;
    arg.groundColor = _424.hemisphereLights[0].groundColor;
    irradiance += getHemisphereLightIrradiance(arg, geometryNormal);
    ReflectedLight param_9 = reflectedLight;
    RE_IndirectDiffuse_Lambert(irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, param_9);
    reflectedLight = param_9;
    float3 outgoingLight = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) + totalEmissiveRadiance;
    diffuseColor.w = 1.0;
    out.pc_fragColor = float4(outgoingLight, diffuseColor.w);
    float4 param_10 = out.pc_fragColor;
    out.pc_fragColor = linearToOutputTexel(param_10);
    float3 f26 = in.filteredPoint26;
    float haze26 = ((_424.fogDensity * _424.fogDensity) * in.vFogDepth) * in.vFogDepth;
    float layer26 = fast::clamp(0.5 + (0.5 * sin(((0.1019999980926513671875 * f26.x) + (0.16500000655651092529296875 * f26.z)) + (0.2199999988079071044921875 * f26.y))), 0.0, 1.0);
    float pocket26 = (0.930000007152557373046875 + ((0.119999997317790985107421875 * sin((f26.x * 0.7400000095367431640625) + (f26.z * 0.7400000095367431640625))) * sin((f26.z * 1.12000000476837158203125) - (f26.y * 0.550000011920928955078125)))) + (0.070000000298023223876953125 * layer26);
    float3 shade26 = mix(float3(0.7799999713897705078125, 0.86000001430511474609375, 0.939999997615814208984375), float3(1.12000000476837158203125, 1.08500003814697265625, 1.019999980926513671875), float3(smoothstep(0.800000011920928955078125, 1.2000000476837158203125, pocket26)));
    float fall26 = smoothstep(0.01200000010430812835693359375, 0.03599999845027923583984375, _424.fogDensity);
    float4 _987 = out.pc_fragColor;
    float3 _989 = _987.xyz * mix(float3(1.0), shade26, float3(fall26));
    out.pc_fragColor.x = _989.x;
    out.pc_fragColor.y = _989.y;
    out.pc_fragColor.z = _989.z;
    float3 air26 = float3(_424.fogColor) * float3(0.954999983310699462890625, 0.9969999790191650390625, 0.99199998378753662109375);
    float4 _1006 = out.pc_fragColor;
    float3 _1020 = mix(_1006.xyz, air26, float3(1.0 - exp((-haze26) * (0.699999988079071044921875 + (0.4600000083446502685546875 * layer26)))));
    out.pc_fragColor.x = _1020.x;
    out.pc_fragColor.y = _1020.y;
    out.pc_fragColor.z = _1020.z;
    return out;
}

