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
    float surf = ((((0.4699999988079071044921875 * fizz) + (0.3400000035762786865234375 * in.current.x)) + (0.37000000476837158203125 * abs(a.y))) + (bank * 0.180000007152557373046875)) + (0.2899999916553497314453125 * braid);
    float foam = smoothstep(0.680000007152557373046875, 0.903999984264373779296875, surf) * (0.430000007152557373046875 + (0.569999992847442626953125 * smoothstep(0.23000000417232513427734375, 0.790000021457672119140625, braid)));
    float3 bed = mix(float3(0.026000000536441802978515625, 0.0579999983310699462890625, 0.0529999993741512298583984375), float3(0.071000002324581146240234375, 0.13799999654293060302734375, 0.11699999868869781494140625), float3(fizz));
    float3 reflected = mix(float3(0.12999999523162841796875, 0.217999994754791259765625, 0.1879999935626983642578125), float3(0.3499999940395355224609375, 0.4600000083446502685546875, 0.519999980926513671875), float3(smoothstep(0.12999999523162841796875, 0.64999997615814208984375, reflect(-V, N).y)));
    float3 c = mix(bed, reflected, float3(0.17000000178813934326171875 + (0.63999998569488525390625 * fresnel))) + float3(0.5299999713897705078125 * shine);
    c = mix(c, float3(0.550000011920928955078125, 0.699999988079071044921875, 0.7400000095367431640625), float3(foam * (0.4099999964237213134765625 + (0.5299999713897705078125 * fizz))));
    c *= (0.519999980926513671875 + (0.4799999892711639404296875 * smoothstep(1.17999994754791259765625, 2.21000003814697265625, abs(in.st.x))));
    float depth = distance(float3(_106.cameraPosition), in.world) * _106.density25;
    out.pc_fragColor = float4(mix(c, _106.mist25, float3(1.0 - exp((-depth) * depth))), 1.0);
    float4 param = out.pc_fragColor;
    out.pc_fragColor = linearToOutputTexel(param);
    return out;
}

