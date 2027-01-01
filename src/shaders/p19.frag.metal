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
    float sec25;
    float weather25;
    float level25;
    char _m10_pad[4];
    packed_float3 air25;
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
        float saddle31 = smoothstep(0.4699999988079071044921875, 0.949999988079071044921875, abs(bearing.y));
        float edge = (((0.13099999725818634033203125 + (0.23499999940395355224609375 * mass.w)) - (0.075999997556209564208984375 * mass.z)) + (0.0280000008642673492431640625 * mass.x)) + (0.09700000286102294921875 * saddle31);
        float tree = 0.007000000216066837310791015625 * noise25.sample(noise25Smplr, (uv * 5.11999988555908203125)).x;
        float low = ((0.0489999987185001373291015625 + (0.1509999930858612060546875 * mass.z)) + (0.01899999938905239105224609375 * mass.y)) + tree;
        float crease = noise25.sample(noise25Smplr, ((uv * 2.0) + float2(0.0, ray.y * 0.20000000298023223876953125))).y;
        float3 base = mix(float3(0.22599999606609344482421875, 0.31400001049041748046875, 0.3300000131130218505859375), float3(_69.air25), float3((0.540000021457672119140625 + (0.23000000417232513427734375 * _69.weather25)) + (0.119999997317790985107421875 * crease)));
        float face31 = noise25.sample(noise25Smplr, ((uv * 12.5) + (float2(2.3599998950958251953125, 5.110000133514404296875) * ray.y))).z;
        float snow31 = smoothstep(0.23000000417232513427734375, 0.2899999916553497314453125, (ray.y + ((face31 - 0.60000002384185791015625) * 0.10300000011920928955078125)) + (0.034000001847743988037109375 * (crease - 0.5)));
        base *= ((0.910000026226043701171875 + (0.119999997317790985107421875 * crease)) + (0.0599999986588954925537109375 * face31));
        base = mix(base, float3(0.839999973773956298828125, 0.8650000095367431640625, 0.882000029087066650390625) - float3(0.20999999344348907470703125 * _69.weather25), float3(0.20999999344348907470703125 * snow31));
        skyColor = mix(skyColor, base, float3(0.7799999713897705078125 * (1.0 - smoothstep(edge - 0.00200000009499490261077880859375, edge + 0.0030000000260770320892333984375, ray.y))));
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

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _69 [[buffer(0)]], texture2d<float> noise25 [[texture(0)]], sampler noise25Smplr [[sampler(0)]])
{
    main0_out out = {};
    float3 p = in.point25;
    p.y = (2.0 * _69.level25) - p.y;
    if (p.y < _69.level25)
    {
        discard_fragment();
    }
    float h = in.tag25.y;
    float j = in.tag25.z;
    float side = in.tag25.x;
    float phase = ((((11.0 + (21.0 * j)) * h) + (j * 13.0)) + (abs(side) * 1.08000004291534423828125)) + (side * 0.23000000417232513427734375);
    float twigs = noise25.sample(noise25Smplr, float2((side * 0.36000001430511474609375) + (17.0 * j), (h * 1.37000000476837158203125) + j)).x;
    phase += (1.37999999523162841796875 * (twigs - 0.5));
    float span32 = fast::max(0.001000000047497451305389404296875, fwidth(phase));
    float lo32 = fract(phase - (0.5 * span32));
    float hi32 = fract(phase + (0.5 * span32));
    float rank = 0.5 + ((0.5 * ((hi32 * (hi32 - 1.0)) - (lo32 * (lo32 - 1.0)))) / span32);
    float fine32 = 1.0 - smoothstep(0.0240000002086162567138671875, 0.0949999988079071044921875, span32);
    float limb32 = 1.0 - smoothstep(0.12999999523162841796875, 0.63999998569488525390625, span32);
    float bough = ((0.0900000035762786865234375 + (0.3300000131130218505859375 * rank)) + ((0.10999999940395355224609375 * fine32) * sin(phase * 37.0))) + (0.680000007152557373046875 * twigs);
    float x = abs(((side + ((0.0599999986588954925537109375 * limb32) * sin(phase * 6.0))) + ((0.23999999463558197021484375 * (j - 0.5)) * h)) + (((0.02300000004470348358154296875 * sin((_69.sec25 * 1.62999999523162841796875) + (j * 27.0))) * h) * h));
    float silhouette32 = fast::max(0.0170000009238719940185546875, ((1.0 - h) * bough) * (0.85000002384185791015625 + (0.1500000059604644775390625 * sin((h * 13.0) + (j * 19.0)))));
    float edge32 = fast::max(0.00200000009499490261077880859375, 0.579999983310699462890625 * (fwidth(side) + fwidth(h)));
    float coverage32 = smoothstep(-edge32, edge32, silhouette32 - x);
    if (coverage32 <= 0.001000000047497451305389404296875)
    {
        discard_fragment();
    }
    float3 green = mix(float3(0.0489999987185001373291015625, 0.104999996721744537353515625, 0.100000001490116119384765625), float3(0.13300000131130218505859375, 0.19300000369548797607421875, 0.1500000059604644775390625), float3(j));
    float detail = (mix(0.61000001430511474609375, 1.17999994754791259765625, rank) * ((0.62999999523162841796875 + (0.569999992847442626953125 * h)) + (0.25 * side))) * (0.7200000286102294921875 + (0.60000002384185791015625 * twigs));
    float3 param = green * detail;
    float3 param_1 = p;
    out.pc_fragColor = float4(mist25(param, param_1, noise25, noise25Smplr, _69), coverage32);
    return out;
}

