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
    float _34 = dot(noise25.sample(noise25Smplr, p), float4(0.0419999994337558746337890625, 0.1369999945163726806640625, 0.2579999864101409912109375, 0.563000023365020751953125));
    return _34;
}

static inline __attribute__((always_inline))
float3 day25(thread const float3& ray, texture2d<float> noise25, sampler noise25Smplr, constant Block& _64)
{
    float2 p = (ray.xz / float2(fast::max(ray.y + 0.26499998569488525390625, 0.0949999988079071044921875))) * float2(0.180000007152557373046875, 0.13099999725818634033203125);
    float4 a = noise25.sample(noise25Smplr, (p + float2(0.00031000000308267772197723388671875 * _64.sec25, 0.00016999999934341758489608764648438 * _64.sec25)));
    float2 param = (p * 2.6400001049041748046875) - float2(0.00039999998989515006542205810546875 * _64.sec25);
    float cloud = dot(a.yzw, float3(0.063000001013278961181640625, 0.19900000095367431640625, 0.737999975681304931640625)) + (0.2700000107288360595703125 * billow25(param, noise25, noise25Smplr));
    float light = fast::clamp(dot(ray, float3(-0.628913402557373046875, 0.4987933635711669921875, -0.596383392810821533203125)), 0.0, 1.0);
    float3 haze = float3(_64.air25) * float3(0.987999975681304931640625, 0.999000012874603271484375, 1.01199996471405029296875);
    float3 top = mix(float3(0.495999991893768310546875, 0.612999975681304931640625, 0.67599999904632568359375), float3(0.3910000026226043701171875, 0.467999994754791259765625, 0.51499998569488525390625), float3(_64.weather25));
    float3 veil = mix(top, float3(0.862999975681304931640625, 0.87999999523162841796875, 0.875999987125396728515625) - float3(0.17499999701976776123046875 * _64.weather25), float3(smoothstep(0.20999999344348907470703125, 0.87000000476837158203125, cloud)));
    float3 skyColor = mix(haze, veil, float3(smoothstep(-0.07999999821186065673828125, 0.61000001430511474609375, ray.y))) + ((float3(0.1360000073909759521484375, 0.120999999344348907470703125, 0.087999999523162841796875) * powr(light, 14.0)) * (1.0 - (0.62999999523162841796875 * _64.weather25)));
    if (ray.y < 0.4799999892711639404296875)
    {
        float2 bearing = fast::normalize(ray.xz + float2(0.0, 9.9999997473787516355514526367188e-05));
        float2 uv = (bearing * 0.3310000002384185791015625) + (float2(_64.cameraPosition[0], _64.cameraPosition[2]) * 0.00022000000171829015016555786132812);
        float4 mass = noise25.sample(noise25Smplr, uv);
        float edge = ((0.134000003337860107421875 + (0.26499998569488525390625 * mass.w)) - (0.082999996840953826904296875 * mass.z)) + (0.0350000001490116119384765625 * mass.x);
        float tree = 0.007000000216066837310791015625 * noise25.sample(noise25Smplr, (uv * 5.11999988555908203125)).x;
        float low = ((0.0489999987185001373291015625 + (0.1509999930858612060546875 * mass.z)) + (0.01899999938905239105224609375 * mass.y)) + tree;
        float crease = noise25.sample(noise25Smplr, ((uv * 2.0) + float2(0.0, ray.y * 0.20000000298023223876953125))).y;
        float3 base = mix(float3(0.22599999606609344482421875, 0.31400001049041748046875, 0.3300000131130218505859375), float3(_64.air25), float3((0.540000021457672119140625 + (0.23000000417232513427734375 * _64.weather25)) + (0.119999997317790985107421875 * crease)));
        skyColor = mix(skyColor, base, float3(0.7400000095367431640625 * (1.0 - smoothstep(edge - 0.00200000009499490261077880859375, edge + 0.0030000000260770320892333984375, ray.y))));
        skyColor = mix(skyColor, base * float3(0.699999988079071044921875, 0.7799999713897705078125, 0.7799999713897705078125), float3(0.829999983310699462890625 * (1.0 - smoothstep(low - 0.00200000009499490261077880859375, low + 0.00200000009499490261077880859375, ray.y))));
        skyColor = mix(skyColor, float3(_64.air25), float3(0.2800000011920928955078125 * (1.0 - smoothstep(-0.0350000001490116119384765625, 0.075999997556209564208984375, ray.y))));
    }
    return skyColor;
}

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _64 [[buffer(0)]], texture2d<float> noise25 [[texture(0)]], sampler noise25Smplr [[sampler(0)]])
{
    main0_out out = {};
    float3 p = in.point25;
    float3 viewDir = fast::normalize(float3(_64.cameraPosition) - p);
    float2 st = p.xz;
    float2 drift = float2(_64.sec25 * 0.00340000004507601261138916015625, (-_64.sec25) * 0.00260000000707805156707763671875);
    float4 s = noise25.sample(noise25Smplr, ((st * float2(0.0390000008046627044677734375, 0.115000002086162567138671875)) + drift));
    float4 r = noise25.sample(noise25Smplr, ((st * float2(0.10999999940395355224609375, 0.063000001013278961181640625)) - drift.yx));
    float4 q = noise25.sample(noise25Smplr, ((st * 0.01400000043213367462158203125) + (drift * 0.119999997317790985107421875)));
    float distance25 = length(float3(_64.cameraPosition) - p);
    float calm = 1.0 - smoothstep(7.0, 100.0, distance25);
    float nearEdge = 1.0 - smoothstep(0.0, 2.7000000476837158203125, in.tag25.x);
    float2 slope = (((s.zw + r.wz) - float2(1.0)) * (0.01899999938905239105224609375 + (0.007000000216066837310791015625 * _64.weather25))) + (((s.xy - r.xy) * calm) * 0.0280000008642673492431640625);
    float3 n = fast::normalize(float3(slope.x, 1.0, slope.y));
    float3 dir = reflect(-viewDir, n);
    float glance = fast::clamp(dot(viewDir, n), 0.0, 1.0);
    float fresnel = 0.0500000007450580596923828125 + (0.949999988079071044921875 * powr(1.0 - glance, 4.0));
    float riffle = smoothstep(0.62999999523162841796875, 0.920000016689300537109375, ((s.y * 0.4199999868869781494140625) + (r.z * 0.4699999988079071044921875)) + (q.w * 0.189999997615814208984375)) * 0.23999999463558197021484375;
    float3 deep = float3(0.0460000000894069671630859375, 0.212999999523162841796875, 0.23000000417232513427734375);
    float3 edge = mix(float3(0.203999996185302734375, 0.2750000059604644775390625, 0.203999996185302734375), float3(0.21699999272823333740234375, 0.393999993801116943359375, 0.328000009059906005859375), float3(r.w));
    float3 c = mix(deep, edge, float3(nearEdge));
    float3 param = dir;
    float3 reflection = day25(param, noise25, noise25Smplr, _64);
    c = mix(c, reflection, float3((fresnel * 0.20999999344348907470703125) + riffle));
    float glint30 = fast::max(0.0, dot(dir, float3(-0.628913402557373046875, 0.4987933635711669921875, -0.596383392810821533203125)));
    c += ((float3(0.4799999892711639404296875, 0.4199999868869781494140625, 0.310000002384185791015625) * (powr(glint30, 260.0) + (0.2599999904632568359375 * powr(glint30, 36.0)))) * (1.0 - (0.88999998569488525390625 * _64.weather25)));
    float2 cell = fract(st * 2.400000095367431640625) - float2(0.5);
    float phase = fract((_64.sec25 * 1.12999999523162841796875) + noise25.sample(noise25Smplr, (floor(st * 2.400000095367431640625) / float2(256.0))).y);
    float ring = abs(length(cell) - (phase * 0.449999988079071044921875));
    float fw = fwidth(ring);
    c += (((((float3(0.119999997317790985107421875, 0.1369999945163726806640625, 0.123000003397464752197265625) * calm) * (0.300000011920928955078125 + (0.699999988079071044921875 * _64.weather25))) * (1.0 - phase)) * (1.0 - smoothstep(0.0, 0.0130000002682209014892578125 + fw, ring))) * (1.0 - smoothstep(0.0439999997615814208984375, 0.23000000417232513427734375, fw)));
    c += ((float3(0.0540000014007091522216796875, 0.0670000016689300537109375, 0.071000002324581146240234375) * smoothstep(0.689999997615814208984375, 0.939999997615814208984375, s.w)) * nearEdge);
    c = mix(c, reflection * 0.939999997615814208984375, float3(smoothstep(102.0, 341.0, distance25)));
    float transmit = fast::clamp(((0.85000002384185791015625 - (0.519999980926513671875 * fresnel)) + (0.08699999749660491943359375 * (s.w - r.w))) + (0.310000002384185791015625 * nearEdge), 0.310000002384185791015625, 0.949999988079071044921875);
    out.pc_fragColor = float4(c, _64.aperture25 * mix(transmit, 1.0, smoothstep(205.0, 380.0, distance25)));
    return out;
}

