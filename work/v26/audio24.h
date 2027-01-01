#pragma once
#import <AudioToolbox/AudioToolbox.h>
#include <atomic>
#include <cmath>
#include <vector>
// Bounded single-producer queue. Only the audio callback mutates live voices.
// All sample copies are made by JS before their start command is published.
namespace audio24mix {
constexpr double rate=24000.;
struct Command { double d[10]; };
struct Curve {
 float current=0,target=0,alpha=0;
 double last=0;
 struct Segment {double at;int kind;float level;};
 Segment schedule[6];int count=0;
 void change(int kind,double at,float v,double tc){
  if(kind==4){target=v;alpha=tc>0?1-std::exp(-1/(tc*rate)):1;count=0;return;}
  if(count<6)schedule[count++]={at,kind,v};
 }
 float tick(double t){
  if(alpha)current+=(target-current)*alpha;
  if(!count)return current;
  const auto e=schedule[0];
  if(t>=e.at){
   current=e.level;last=e.at;
   --count;for(int i=0;i<count;i++)schedule[i]=schedule[i+1];
  }else if(e.kind>1){
   float steps=std::max(1.,(e.at-t)*rate);
   if(e.kind==3&&current>0&&e.level>0)current*=std::pow(e.level/current,1.f/steps);
   else current+=(e.level-current)/steps;
  }
  return current;
 }
};
struct Voice {
 int id=0,clip=0;double start=0,end=1e20,cursor=0,speed=1;bool loop=false;
 Curve level,pan;
 float b0=1,b1=0,b2=0,a1=0,a2=0,s1=0,s2=0;
 void lowpass(float hz){
  if(hz<=0)return;
  float w=2*M_PI*hz/rate,c=std::cos(w),alpha=std::sin(w)/(2*.70795f),norm=1/(1+alpha);
  b0=b2=.5f*(1-c)*norm;b1=2*b0;a1=-2*c*norm;a2=(1-alpha)*norm;
 }
};
struct Mixer {
 std::vector<float> samples[32];int used=0;
 static constexpr unsigned capacity=2048;
 Command pending[capacity];std::atomic<unsigned> write{0},read{0};
 std::atomic<uint64_t> frames{0};Voice voices[64];Curve master;
 bool push(const Command &c){
  unsigned w=write.load(std::memory_order_relaxed);
  if(w-read.load(std::memory_order_acquire)>=capacity)return false;
  pending[w%capacity]=c;write.store(w+1,std::memory_order_release);return true;
 }
 void apply(const Command &c){
  const double *d=c.d;int op=d[0],id=d[1];
  if(op==0){
   for(auto &v:voices)if(!v.id){
    v=Voice{};v.id=id;v.clip=d[2];v.start=d[3];v.cursor=d[4]*rate;v.speed=d[5];v.loop=d[6];
    v.level.current=d[7];v.pan.current=d[8];v.lowpass(d[9]);break;
   }
  }else if(!id)master.change(op,d[3],d[4],d[5]);
  else for(auto &v:voices)if(v.id==id){
   if(op==5)v.end=d[3];
   else (d[2]?v.pan:v.level).change(op,d[3],d[4],d[5]);
   break;
  }
 }
 void render(float *out,unsigned n){
  unsigned r=read.load(std::memory_order_relaxed),w=write.load(std::memory_order_acquire);
  while(r!=w){apply(pending[r%capacity]);++r;}
  read.store(r,std::memory_order_release);
  uint64_t base=frames.load(std::memory_order_relaxed);
  memset(out,0,n*2*sizeof(float));
  for(auto &v:voices)if(v.id){
   const auto &a=samples[v.clip];
   for(unsigned i=0;i<n;i++){
    double time=(base+i)/rate;
    if(time>=v.end){v.id=0;break;}
    if(time<v.start)continue;
    if(v.cursor>=a.size()){
     if(!v.loop||a.empty()){v.id=0;break;}
     v.cursor=std::fmod(v.cursor,(double)a.size());
    }
    unsigned j=v.cursor,k=j+1<a.size()?j+1:v.loop?0:j;
    float raw=a[j]+(a[k]-a[j])*(v.cursor-j);v.cursor+=v.speed;
    float filtered=v.b0*raw+v.s1;
    v.s1=v.b1*raw-v.a1*filtered+v.s2;v.s2=v.b2*raw-v.a2*filtered;
    float amp=filtered*v.level.tick(time),angle=(v.pan.tick(time)+1)*float(M_PI_4);
    out[i*2]+=amp*std::cos(angle);out[i*2+1]+=amp*std::sin(angle);
   }
  }
  for(unsigned i=0;i<n;i++){
   float gain=master.tick((base+i)/rate);
   for(unsigned j=2*i;j<=2*i+1;j++)out[j]=std::fmax(-1.f,std::fmin(1.f,out[j]*gain));
  }
  frames.store(base+n,std::memory_order_release);
 }
};
static Mixer *mix=nullptr;
static AudioUnit unit=nullptr;
static OSStatus renderAudio(void *ctx,AudioUnitRenderActionFlags*,const AudioTimeStamp*,UInt32,UInt32 n,AudioBufferList *io){
 if(!io||io->mNumberBuffers!=1||!io->mBuffers[0].mData||io->mBuffers[0].mDataByteSize<n*2*sizeof(float))return kAudio_ParamError;
 static_cast<Mixer*>(ctx)->render((float*)io->mBuffers[0].mData,n);return noErr;
}
static bool openAudio(){
 if(unit)return true;
 AudioComponentDescription desc={kAudioUnitType_Output,kAudioUnitSubType_DefaultOutput,kAudioUnitManufacturer_Apple,0,0};
 auto device=AudioComponentFindNext(nullptr,&desc);
 if(!device||AudioComponentInstanceNew(device,&unit))return false;
 AudioStreamBasicDescription input={rate,kAudioFormatLinearPCM,kAudioFormatFlagsNativeFloatPacked,8,1,8,2,32,0};
 AURenderCallbackStruct cb={renderAudio,mix};
 if(AudioUnitSetProperty(unit,kAudioUnitProperty_StreamFormat,kAudioUnitScope_Input,0,&input,sizeof(input))||
    AudioUnitSetProperty(unit,kAudioUnitProperty_SetRenderCallback,kAudioUnitScope_Input,0,&cb,sizeof(cb))||
    AudioUnitInitialize(unit)||AudioOutputUnitStart(unit))return false;
 return true;
}
static void closeAudio(void*){
 if(unit){AudioOutputUnitStop(unit);AudioUnitUninitialize(unit);AudioComponentInstanceDispose(unit);unit=nullptr;}
 delete mix;mix=nullptr;
}
}
METHOD(audio24)
 using namespace audio24mix;
 int op=num(env,a[0]);
 if(!op){if(mix)napi_remove_env_cleanup_hook(env,closeAudio,nullptr);closeAudio(nullptr);return NULL;}
 if(!mix){mix=new Mixer();napi_add_env_cleanup_hook(env,closeAudio,nullptr);}
 double value=0;
 if(op==1)value=openAudio();
 if(op==2){
  size_t bytes;float *raw=(float*)data(env,a[1],&bytes);
  if(mix->used>=32||bytes<4||bytes%4){napi_throw_error(env,NULL,"Invalid sound bank");return NULL;}
  value=mix->used;mix->samples[mix->used++].assign(raw,raw+bytes/4);
 }
 if(op==3){
  size_t bytes;auto raw=data(env,a[1],&bytes);
  if(bytes!=48&&bytes!=80){napi_throw_error(env,NULL,"Invalid sound command");return NULL;}
  Command c={};memcpy(c.d,raw,bytes);
  if(c.d[0]==0&&(bytes!=80||!(c.d[2]>=0&&c.d[2]<mix->used&&c.d[4]>=0&&c.d[5]>0))){napi_throw_error(env,NULL,"Invalid clip");return NULL;}
  value=mix->push(c);
 }
 if(op==4)value=mix->frames.load()/rate;
 napi_value result;napi_create_double(env,value,&result);return result;
END
