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
    packed_float3 air25;
    float sec25;
    float weather25;
    float level25;
    float aperture25;
};

struct main0_out
{
    float4 pc_fragColor [[color(0)]];
};

struct main0_in
{
    float3 point25 [[user(locn0)]];
    float3 tag25 [[user(locn1)]];
};

static inline __attribute__((always_inline))
float billow25(thread const float2& p, texture2d<float> noise25, sampler noise25Smplr)
{
    float _39 = dot(noise25.sample(noise25Smplr, p), float4(0.0419999994337558746337890625, 0.1369999945163726806640625, 0.2579999864101409912109375, 0.563000023365020751953125));
    return _39;
}

static inline __attribute__((always_inline))
float3 day25(thread const float3& ray, texture2d<float> noise25, sampler noise25Smplr, constant Block& _69)
{
    float2 p = (ray.xz / float2(fast::max(ray.y + 0.26499998569488525390625, 0.0949999988079071044921875))) * float2(0.180000007152557373046875, 0.13099999725818634033203125);
    float4 a = noise25.sample(noise25Smplr, (p + float2(0.00031000000308267772197723388671875 * _69.sec25, 0.00016999999934341758489608764648438 * _69.sec25)));
    float2 param = (p * 2.6400001049041748046875) - float2(0.00039999998989515006542205810546875 * _69.sec25);
    float cloud = dot(a.yzw, float3(0.063000001013278961181640625, 0.19900000095367431640625, 0.737999975681304931640625)) + (0.2700000107288360595703125 * billow25(param, noise25, noise25Smplr));
    float light = fast::clamp(dot(ray, float3(-0.628913402557373046875, 0.4987933635711669921875, -0.596383392810821533203125)), 0.0, 1.0);
    float3 haze = float3(_69.air25) * float3(0.987999975681304931640625, 0.999000012874603271484375, 1.01199996471405029296875);
    float3 top = mix(float3(0.495999991893768310546875, 0.612999975681304931640625, 0.67599999904632568359375), float3(0.3910000026226043701171875, 0.467999994754791259765625, 0.51499998569488525390625), float3(_69.weather25));
    float3 veil = mix(top, float3(0.862999975681304931640625, 0.87999999523162841796875, 0.875999987125396728515625) - float3(0.17499999701976776123046875 * _69.weather25), float3(smoothstep(0.20999999344348907470703125, 0.87000000476837158203125, cloud)));
    float3 skyColor = mix(haze, veil, float3(smoothstep(-0.07999999821186065673828125, 0.61000001430511474609375, ray.y))) + ((float3(0.1360000073909759521484375, 0.120999999344348907470703125, 0.087999999523162841796875) * powr(light, 14.0)) * (1.0 - (0.62999999523162841796875 * _69.weather25)));
    if (ray.y < 0.4799999892711639404296875)
    {
        float2 bearing = fast::normalize(ray.xz + float2(0.0, 9.9999997473787516355514526367188e-05));
        float2 uv = (bearing * 0.3310000002384185791015625) + (float2(_69.cameraPosition[0], _69.cameraPosition[2]) * 0.00022000000171829015016555786132812);
        float4 mass = noise25.sample(noise25Smplr, uv);
        float edge = ((0.134000003337860107421875 + (0.26499998569488525390625 * mass.w)) - (0.082999996840953826904296875 * mass.z)) + (0.0350000001490116119384765625 * mass.x);
        float tree = 0.007000000216066837310791015625 * noise25.sample(noise25Smplr, (uv * 5.11999988555908203125)).x;
        float low = ((0.0489999987185001373291015625 + (0.1509999930858612060546875 * mass.z)) + (0.01899999938905239105224609375 * mass.y)) + tree;
        float crease = noise25.sample(noise25Smplr, ((uv * 2.0) + float2(0.0, ray.y * 0.20000000298023223876953125))).y;
        float3 base = mix(float3(0.22599999606609344482421875, 0.31400001049041748046875, 0.3300000131130218505859375), float3(_69.air25), float3((0.540000021457672119140625 + (0.23000000417232513427734375 * _69.weather25)) + (0.119999997317790985107421875 * crease)));
        skyColor = mix(skyColor, base, float3(0.7400000095367431640625 * (1.0 - smoothstep(edge - 0.00200000009499490261077880859375, edge + 0.0030000000260770320892333984375, ray.y))));
        skyColor = mix(skyColor, base * float3(0.699999988079071044921875, 0.7799999713897705078125, 0.7799999713897705078125), float3(0.829999983310699462890625 * (1.0 - smoothstep(low - 0.00200000009499490261077880859375, low + 0.00200000009499490261077880859375, ray.y))));
        skyColor = mix(skyColor, float3(_69.air25), float3(0.2800000011920928955078125 * (1.0 - smoothstep(-0.0350000001490116119384765625, 0.075999997556209564208984375, ray.y))));
    }
    return skyColor;
}

static inline __attribute__((always_inline))
float3 mist25(thread const float3& rgb, thread const float3& p, texture2d<float> noise25, sampler noise25Smplr, constant Block& _69)
{
    float d = length(p - float3(_69.cameraPosition));
    float2 param = ((p.zy + (p.xx * 0.4099999964237213134765625)) * float2(0.001599999959580600261688232421875, 0.0041999998502433300018310546875)) + (float2(0.000600000028498470783233642578125, 9.9999997473787516355514526367188e-05) * _69.sec25);
    float cloud = billow25(param, noise25, noise25Smplr);
    float band = exp((-abs(((p.y - _69.cameraPosition[1u]) - 57.0) - (80.0 * (cloud - 0.5)))) * 0.01899999938905239105224609375);
    float air = 1.0 - exp((-d) * (0.000959999975748360157012939453125 + (0.0007900000200606882572174072265625 * _69.weather25)));
    float3 c = mix(rgb, float3(_69.air25), float3(air * 0.829999983310699462890625));
    c = mix(c, float3(_69.air25), float3((((0.2599999904632568359375 + (0.36000001430511474609375 * _69.weather25)) * band) * smoothstep(0.36000001430511474609375, 0.87999999523162841796875, cloud)) * smoothstep(45.0, 169.0, d)));
    float3 mid27 = mix(float3(_69.cameraPosition), p, float3(0.540000021457672119140625));
    float2 param_1 = (mid27.xz * 0.00209999992512166500091552734375) + float2(_69.sec25 * 0.001300000003539025783538818359375, 0.0);
    float bank27 = billow25(param_1, noise25, noise25Smplr);
    float veil27 = exp((-0.0309999994933605194091796875) * abs(((mid27.y - _69.cameraPosition[1u]) - 18.0) + (65.0 * (bank27 - 0.5))));
    c = mix(c, float3(_69.air25), float3(((0.2899999916553497314453125 * veil27) * smoothstep(50.0, 285.0, d)) * smoothstep(0.36000001430511474609375, 0.670000016689300537109375, bank27)));
    if (d > 505.0)
    {
        float3 param_2 = fast::normalize(p - float3(_69.cameraPosition));
        c = mix(c, day25(param_2, noise25, noise25Smplr, _69), float3(smoothstep(505.0, 795.0, d)));
    }
    return mix(float3(_69.air25), c, float3(_69.aperture25));
}

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _69 [[buffer(0)]], texture2d<float> noise25 [[texture(0)]], texture2d<float> fissure25 [[texture(1)]], sampler noise25Smplr [[sampler(0)]], sampler fissure25Smplr [[sampler(1)]])
{
    main0_out out = {};
    float3 p = in.point25;
    p.y = (2.0 * _69.level25) - p.y;
    if (p.y < _69.level25)
    {
        discard_fragment();
    }
    float3 norm = fast::normalize(cross(dfdx(p), dfdy(p)));
    norm *= sign(dot(norm, float3(_69.cameraPosition) - p));
    float3 absN = abs(norm);
    float2 face = float2(p.z + (0.62999999523162841796875 * p.x), (p.y + (0.319999992847442626953125 * p.x)) + (0.2199999988079071044921875 * p.z));
    float4 detail = noise25.sample(noise25Smplr, (face * float2(0.02300000004470348358154296875, 0.010999999940395355224609375)));
    float4 slab = noise25.sample(noise25Smplr, ((face * float2(0.0057000000961124897003173828125, 0.0130000002682209014892578125)) + (detail.zw * 0.01400000043213367462158203125)));
    float4 strata = noise25.sample(noise25Smplr, (float2(face.x + (0.23999999463558197021484375 * face.y), p.y + (0.12999999523162841796875 * p.z)) * float2(0.0133999995887279510498046875, 0.00230000005103647708892822265625)));
    float grit = dot(detail.xyz, float3(0.180000007152557373046875, 0.3300000131130218505859375, 0.4900000095367431640625));
    float shelf = dot(slab.yzw, float3(0.189999997615814208984375, 0.310000002384185791015625, 0.5));
    float seam = abs(fract(((face.y + (0.560000002384185791015625 * slab.z)) * 0.1739999949932098388671875) + (0.0900000035762786865234375 * face.x)) - 0.5);
    float breakage = smoothstep(0.1599999964237213134765625, 0.430000007152557373046875, strata.w + (0.119999997317790985107421875 * (detail.z - 0.5)));
    float cut = mix(0.87999999523162841796875, 1.0, smoothstep(0.0, 0.064999997615814208984375 + fwidth(seam), seam));
    float lum = (0.449999988079071044921875 + (0.4199999868869781494140625 * fast::max(0.0, dot(norm, float3(0.47047746181488037109375, 0.778097331523895263671875, -0.4161916077136993408203125))))) + (0.0900000035762786865234375 * absN.y);
    float shadow = ((in.tag25.z * (((0.62999999523162841796875 + (0.2700000107288360595703125 * grit)) + (0.2700000107288360595703125 * shelf)) + (0.12999999523162841796875 * strata.w))) * (0.689999997615814208984375 + (0.310000002384185791015625 * breakage))) * cut;
    float3 granite = mix(float3(0.282000005245208740234375, 0.314999997615814208984375, 0.328999996185302734375), float3(0.578000009059906005859375, 0.5559999942779541015625, 0.515999972820281982421875), float3(smoothstep(0.23999999463558197021484375, 0.89999997615814208984375, shelf)));
    float pocket = ((in.tag25.y + (0.699999988079071044921875 * (slab.w - 0.5))) + (0.4199999868869781494140625 * (detail.w - 0.5))) + (0.180000007152557373046875 * absN.y);
    float3 cedar = mix(float3(0.056000001728534698486328125, 0.13300000131130218505859375, 0.13300000131130218505859375), float3(0.3179999887943267822265625, 0.375, 0.2290000021457672119140625), float3(grit));
    float3 c = mix(granite, cedar, float3(smoothstep(0.4099999964237213134765625, 0.660000026226043701171875, pocket)));
    c *= (shadow * lum);
    float nearRock = 1.0 - smoothstep(39.0, 109.0, distance(float3(_69.cameraPosition), p));
    if (nearRock > 0.001000000047497451305389404296875)
    {
        float3 blend27 = powr(absN, float3(4.0));
        blend27 /= float3(fast::max(0.001000000047497451305389404296875, dot(blend27, float3(1.0))));
        float3 basalt = ((fissure25.sample(fissure25Smplr, (p.zy * 0.2800000011920928955078125)).xyz * blend27.x) + (fissure25.sample(fissure25Smplr, (p.xz * 0.2800000011920928955078125)).xyz * blend27.y)) + (fissure25.sample(fissure25Smplr, (p.xy * 0.2800000011920928955078125)).xyz * blend27.z);
        basalt *= (0.7799999713897705078125 + (0.4600000083446502685546875 * slab.z));
        c = mix(c, (float3(0.819999992847442626953125, 0.910000026226043701171875, 1.0499999523162841796875) * sqrt(basalt)) * (0.62000000476837158203125 + (0.5299999713897705078125 * lum)), float3(0.7200000286102294921875 * nearRock));
    }
    float snow = smoothstep(0.7799999713897705078125, 0.920000016689300537109375, ((in.tag25.x + (0.61000001430511474609375 * absN.y)) + (0.2599999904632568359375 * (strata.z - 0.5))) + (0.319999992847442626953125 * (detail.w - 0.5)));
    c = mix(c, float3(0.801999986171722412109375, 0.857999980449676513671875, 0.8849999904632568359375) * (0.4900000095367431640625 + (0.519999980926513671875 * lum)), float3(snow));
    c *= (1.0 - (0.104999996721744537353515625 * _69.weather25));
    c = mix(c, float3(0.086000002920627593994140625, 0.2010000050067901611328125, 0.189999997615814208984375), float3(0.2199999988079071044921875));
    float3 param = c;
    float3 param_1 = p;
    out.pc_fragColor = float4(mist25(param, param_1, noise25, noise25Smplr, _69), 1.0);
    return out;
}

