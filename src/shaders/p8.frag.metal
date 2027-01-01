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
    float clock25;
    float density25;
    float3 mist25;
};

struct main0_out
{
    float4 pc_fragColor [[color(0)]];
};

struct main0_in
{
    float3 world [[user(locn0)]];
    float3 current [[user(locn1)]];
    float2 st [[user(locn2)]];
};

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

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _106 [[buffer(0)]], texture2d<float> waves25 [[texture(0)]], sampler waves25Smplr [[sampler(0)]])
{
    main0_out out = {};
    float2 q = in.st + float2(0.07400000095367431640625 * sin((in.st.y * 3.400000095367431640625) + in.st.x), 0.0810000002384185791015625 * cos((in.st.x * 1.2200000286102294921875) + in.st.y));
    float2 a = waves25.sample(waves25Smplr, ((q * float2(0.2899999916553497314453125, 0.430000007152557373046875)) - float2(_106.clock25 * 0.36000001430511474609375, _106.clock25 * 0.0309999994933605194091796875))).xy - float2(0.5);
    float2 b = waves25.sample(waves25Smplr, (((q.yx * float2(0.730000019073486328125, 0.540000021457672119140625)) - (float2(0.01899999938905239105224609375, 0.709999978542327880859375) * _106.clock25)) + (a * 0.119999997317790985107421875))).xy - float2(0.5);
    float fizz = waves25.sample(waves25Smplr, (((q * float2(0.62000000476837158203125, 1.40999996662139892578125)) - float2(_106.clock25 * 0.88999998569488525390625, 0.0)) + (b * 0.12999999523162841796875))).y;
    float3 N = fast::normalize(float3((a.x + b.y) + (in.current.z * 0.5), 1.0, a.y + b.x));
    float3 V = fast::normalize(float3(_106.cameraPosition) - in.world);
    float fresnel = powr(1.0 - fast::clamp(dot(V, N), 0.0, 1.0), 3.0);
    float shine = powr(fast::max(0.0, dot(N, fast::normalize(V + float3(-0.4155801832675933837890625, 0.879483640193939208984375, 0.23195172846317291259765625)))), 82.0);
    float bank = 0.64999997615814208984375 * smoothstep(0.4600000083446502685546875, 0.959999978542327880859375, in.current.y);
    float braid = waves25.sample(waves25Smplr, ((q * 0.11200000345706939697265625) + (float2(-0.1270000040531158447265625, 0.01899999938905239105224609375) * _106.clock25))).x;
    float race31 = q.x - (0.790000021457672119140625 * _106.clock25);
    float eddy31 = 0.5 + (0.5 * sin((((q.y * 6.19999980926513671875) + (0.4900000095367431640625 * sin((q.y * 13.0) + race31))) + (1.60000002384185791015625 * sin((1.7999999523162841796875 * race31) + q.y))) + (2.599999904632568359375 * b.x)));
    float braid31 = 0.5 + (0.5 * sin((((q.y * 14.0) + (1.39999997615814208984375 * sin((q.y * 7.0) + (race31 * 1.39999997615814208984375)))) + (1.7999999523162841796875 * sin(((q.x * 4.0) - (_106.clock25 * 4.36999988555908203125)) + (q.y * 3.7999999523162841796875)))) + (6.099999904632568359375 * a.x)));
    float churn31 = (((((0.300000011920928955078125 * eddy31) + (0.23000000417232513427734375 * braid31)) + (0.3499999940395355224609375 * in.current.x)) + (0.7599999904632568359375 * (fizz - 0.5))) + (0.2700000107288360595703125 * abs(in.current.z))) + (bank * 0.10999999940395355224609375);
    float foam = smoothstep(0.584999978542327880859375, 0.857999980449676513671875, churn31) * (0.550000011920928955078125 + (0.449999988079071044921875 * smoothstep(0.319999992847442626953125, 0.680000007152557373046875, braid)));
    float3 bed = mix(float3(0.004999999888241291046142578125, 0.0170000009238719940185546875, 0.01600000075995922088623046875), float3(0.02700000070035457611083984375, 0.082999996840953826904296875, 0.071000002324581146240234375), float3(fast::clamp(fizz + (0.4199999868869781494140625 * (eddy31 - 0.5)), 0.0, 1.0)));
    float3 reflected = mix(float3(0.02500000037252902984619140625, 0.0579999983310699462890625, 0.0460000000894069671630859375), float3(0.23999999463558197021484375, 0.310000002384185791015625, 0.3499999940395355224609375), float3(smoothstep(0.12999999523162841796875, 0.7599999904632568359375, reflect(-V, N).y)));
    float3 c = mix(bed, reflected, float3(0.0900000035762786865234375 + (0.4799999892711639404296875 * fresnel))) + float3(0.4199999868869781494140625 * shine);
    c = mix(c, float3(0.540000021457672119140625, 0.689999997615814208984375, 0.730000019073486328125), float3(foam * (0.38999998569488525390625 + (0.61000001430511474609375 * fizz))));
    c *= (0.4000000059604644775390625 + (0.60000002384185791015625 * smoothstep(1.230000019073486328125, 2.61999988555908203125, abs(in.st.x))));
    c *= (1.0 + (0.7200000286102294921875 * fast::min(0.0, in.current.y)));
    float depth = (distance(float3(_106.cameraPosition), in.world) * _106.density25) * 0.7400000095367431640625;
    out.pc_fragColor = float4(mix(c, _106.mist25, float3(1.0 - exp((-depth) * depth))), 1.0);
    float4 param = out.pc_fragColor;
    out.pc_fragColor = linearToOutputTexel(param);
    return out;
}

