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
    float4 skyMist15;
};

struct main0_out
{
    float4 pc_fragColor [[color(0)]];
};

struct main0_in
{
    float3 skyRay15 [[user(locn0)]];
};

static inline __attribute__((always_inline))
float2 ridgeUV17(thread const float3& d)
{
    float q = d.x / fast::max(1.0000000116860974230803549289703e-07, abs(d.x) + abs(d.z));
    float yaw = mix(q, mix(-2.0, 2.0, step(0.0, d.x)) - q, step(0.0, d.z));
    return float2(0.5 + (0.25 * yaw), 0.4150390625 + (0.9700000286102294921875 * d.y));
}

static inline __attribute__((always_inline))
float3 ridgeColor(thread const float3& ray, thread const float3& mist, constant Block& _75, texture2d<float> ridgeMap, sampler ridgeMapSmplr)
{
    float3 dir15 = fast::normalize(ray);
    float back = fast::max(0.0, (-_75.cameraPosition[2u]) - 60.0);
    float3 origin17 = (float3(_75.cameraPosition) - float3(0.0, _75.cameraPosition[1u] + 6.0, (-30.0) - back)) * 0.01612903177738189697265625;
    float depth17 = dot(origin17, dir15);
    float exit17 = sqrt(fast::max(9.9999997473787516355514526367188e-05, (1.0 - dot(origin17, origin17)) + (depth17 * depth17))) - depth17;
    float3 param = dir15;
    float2 farUV17 = ridgeUV17(param);
    float3 param_1 = origin17 + (dir15 * exit17);
    float2 nearUV17 = ridgeUV17(param_1);
    float2 bands15 = ridgeMap.sample(ridgeMapSmplr, farUV17, level(1.0499999523162841796875)).xy;
    float trees17 = ridgeMap.sample(ridgeMapSmplr, nearUV17, level(fast::clamp(0.12999999523162841796875 + (0.63999998569488525390625 * exit17), 0.519999980926513671875, 1.2200000286102294921875))).z;
    float contrast15 = 0.63999998569488525390625 + (0.36000001430511474609375 * smoothstep(0.560000002384185791015625, 0.790000021457672119140625, mist.x));
    float near17 = trees17 * fast::clamp(1.17999994754791259765625 - (0.23999999463558197021484375 * exit17), 0.7799999713897705078125, 1.0499999523162841796875);
    float depth15 = fast::max(bands15.x, near17) + (0.20999999344348907470703125 * fast::min(bands15.x, near17));
    return (mist * (float3(1.0) - ((float3(0.4799999892711639404296875, 0.41600000858306884765625, 0.4370000064373016357421875) * depth15) * contrast15))) + ((float3(0.041000001132488250732421875, 0.0419999994337558746337890625, 0.0390000008046627044677734375) * bands15.y) * (1.0 - near17));
}

fragment main0_out main0(main0_in in [[stage_in]], constant Block& _75 [[buffer(0)]], texture2d<float> ridgeMap [[texture(0)]], sampler ridgeMapSmplr [[sampler(0)]])
{
    main0_out out = {};
    float3 param = in.skyRay15;
    float3 param_1 = _75.skyMist15.xyz;
    out.pc_fragColor = float4(mix(ridgeColor(param, param_1, _75, ridgeMap, ridgeMapSmplr), param_1 * float3(.955, .997, .992), _75.skyMist15.w), 1.0);
    return out;
}

