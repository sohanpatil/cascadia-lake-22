#import "tex24.h"
#import <QuartzCore/QuartzCore.h>
#include <node_api.h>
#include <unordered_map>
#include <string>
#define REQUIRE(x) if(!(x)){fprintf(stderr,"Metal error line %d: %s\n",__LINE__,#x);abort();}
#define METHOD(name) static napi_value name(napi_env env,napi_callback_info info){@autoreleasepool{size_t argc=6;napi_value a[6];napi_get_cb_info(env,info,&argc,a,NULL,NULL);
#define END return NULL;}}
static int num(napi_env e,napi_value v){int32_t n=0;napi_get_value_int32(e,v,&n);return n;}
static double real(napi_env e,napi_value v){double n;napi_get_value_double(e,v,&n);return n;}
static void* data(napi_env e,napi_value v,size_t *bytes=NULL){
 napi_typedarray_type t;size_t n;void* ptr=NULL;
 REQUIRE(napi_get_typedarray_info(e,v,&t,&n,&ptr,NULL,NULL)==napi_ok)
 if(bytes)*bytes=n*(t<=napi_uint8_clamped_array?1:t<=napi_uint16_array?2:t<=napi_float32_array?4:8);
 return ptr;
}
static id<MTLDevice> dev;
static id<MTLCommandQueue> queue;
static id<MTLCommandBuffer> cmd;
static id<MTLRenderCommandEncoder> enc;
static id<MTLTexture> tex[128],shadowTex,color,zbuf,msaa,sz;
static id<MTLSamplerState> sam[128],shadowSam;
static id<MTLBuffer> buffers[32768],readback;
static id<MTLDepthStencilState> depths[16];
static id<MTLFunction> functions[64][2];
static std::unordered_map<std::string,id<MTLRenderPipelineState>> pipelines;
static id<MTLTexture> target(int w,int h,int samples,bool depth){
 auto d=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:depth?MTLPixelFormatDepth32Float:MTLPixelFormatRGBA8Unorm width:w height:h mipmapped:NO];
 d.usage=MTLTextureUsageRenderTarget|MTLTextureUsageShaderRead;d.storageMode=MTLStorageModePrivate;
 if(samples>1){d.sampleCount=samples;d.textureType=MTLTextureType2DMultisample;}
 auto t=[dev newTextureWithDescriptor:d];REQUIRE(t)return t;
}
METHOD(init24)
 dev=MTLCreateSystemDefaultDevice();REQUIRE(dev&&[dev supportsTextureSampleCount:4])
 fprintf(stderr,"Metal 4x MSAA: %s\n",dev.name.UTF8String);
 queue=[dev newCommandQueue];
 color=target(1280,720,1,false);msaa=target(1280,720,4,false);zbuf=target(1280,720,4,true);shadowTex=target(384,384,1,false);sz=target(384,384,1,true);
 readback=[dev newBufferWithLength:1280*720*4 options:MTLResourceStorageModeShared];
 auto sd=[MTLSamplerDescriptor new];sd.magFilter=sd.minFilter=MTLSamplerMinMagFilterNearest;
 shadowSam=[dev newSamplerStateWithDescriptor:sd];
 for(int i=0;i<16;i++){
  auto ds=[MTLDepthStencilDescriptor new];ds.depthCompareFunction=(MTLCompareFunction)(i%8);ds.depthWriteEnabled=i>=8;
  depths[i]=[dev newDepthStencilStateWithDescriptor:ds];
 }
END
static id<MTLCommandBuffer> previous,penultimate;
static uint64_t submitted=1,used[32768];
// Recycle only snapshots retired before both outstanding submissions.
static id<MTLBuffer> spare26[32768];
static uint64_t retired26[32768];
static id<MTLBuffer> older[32768];
static uint64_t olderUse[32768];
METHOD(upload24)
 int i=num(env,a[0]);REQUIRE(i>0&&i<32768)
 size_t n;void *p=data(env,a[1],&n);int offset=num(env,a[2]);bool fresh=false;napi_get_value_bool(env,a[3],&fresh);
 if(fresh){used[i]=0;spare26[i]=nil;older[i]=nil;}
 if(fresh)buffers[i]=[dev newBufferWithBytes:p length:n options:MTLResourceStorageModeShared];
 else {REQUIRE(offset+n<=buffers[i].length)
  // Immutable snapshots protect pending frames and earlier draws in this one.
  if(used[i]&&(used[i]==submitted||(previous&&used[i]+1==submitted)||(penultimate&&used[i]+2==submitted))){
   auto old=buffers[i];
   auto spare=older[i];
   if(spare && olderUse[i]+2<submitted && spare.length==old.length){
    buffers[i]=spare;
    // The incoming range replaces the middle of this snapshot.
    if(offset)memcpy(spare.contents,old.contents,offset);
    size_t tail=offset+n;
    if(tail<old.length)memcpy((char*)spare.contents+tail,(char*)old.contents+tail,old.length-tail);
   }else buffers[i]=[dev newBufferWithBytes:old.contents length:old.length options:MTLResourceStorageModeShared];
   older[i]=spare26[i];olderUse[i]=retired26[i];
   spare26[i]=old;
   retired26[i]=used[i];
   used[i]=0;
  }
  memcpy((char*)buffers[i].contents+offset,p,n);}
END
METHOD(free24)
 int i=num(env,a[0]);REQUIRE(i>0&&i<32768)buffers[i]=nil;spare26[i]=nil;older[i]=nil;
END
METHOD(pass24)
 if(enc){[enc endEncoding];enc=nil;}
 if(!cmd)cmd=[queue commandBuffer];
 bool sh=num(env,a[0]);
 auto d=[MTLRenderPassDescriptor renderPassDescriptor];auto c=d.colorAttachments[0];
 c.texture=sh?shadowTex:msaa;
 if(!sh)c.resolveTexture=color;
 c.loadAction=MTLLoadActionClear;c.storeAction=sh?MTLStoreActionStore:MTLStoreActionMultisampleResolve;
 c.clearColor=MTLClearColorMake(real(env,a[1]),real(env,a[2]),real(env,a[3]),real(env,a[4]));
 d.depthAttachment.texture=sh?sz:zbuf;d.depthAttachment.clearDepth=1;d.depthAttachment.loadAction=MTLLoadActionClear;d.depthAttachment.storeAction=MTLStoreActionDontCare;
 enc=[cmd renderCommandEncoderWithDescriptor:d];REQUIRE(enc)
END
static MTLVertexFormat format(int x){
 int type=x/16,n=x%8;bool norm=x&8;
 if(type==5126)return (MTLVertexFormat)(MTLVertexFormatFloat+n-1);
 if(n==1){
  switch(type){
   case 5120:return norm?MTLVertexFormatCharNormalized:MTLVertexFormatChar;
   case 5121:return norm?MTLVertexFormatUCharNormalized:MTLVertexFormatUChar;
   case 5122:return norm?MTLVertexFormatShortNormalized:MTLVertexFormatShort;
   case 5123:return norm?MTLVertexFormatUShortNormalized:MTLVertexFormatUShort;
  }
 }
 REQUIRE(n>=2&&n<=4)
 switch(type){
 case 5120:return (MTLVertexFormat)((norm?MTLVertexFormatChar2Normalized:MTLVertexFormatChar2)+n-2);
 case 5121:return (MTLVertexFormat)((norm?MTLVertexFormatUChar2Normalized:MTLVertexFormatUChar2)+n-2);
 case 5122:return (MTLVertexFormat)((norm?MTLVertexFormatShort2Normalized:MTLVertexFormatShort2)+n-2);
 case 5123:return (MTLVertexFormat)((norm?MTLVertexFormatUShort2Normalized:MTLVertexFormatUShort2)+n-2);
 default:fprintf(stderr,"unknown attribute %d\n",x);abort();}
}
static MTLBlendFactor factor(int k){
 switch(k){case 0:return MTLBlendFactorZero;case 1:return MTLBlendFactorOne;case 768:return MTLBlendFactorSourceColor;case 769:return MTLBlendFactorOneMinusSourceColor;case 770:return MTLBlendFactorSourceAlpha;case 771:return MTLBlendFactorOneMinusSourceAlpha;case 772:return MTLBlendFactorDestinationAlpha;case 773:return MTLBlendFactorOneMinusDestinationAlpha;case 774:return MTLBlendFactorDestinationColor;case 775:return MTLBlendFactorOneMinusDestinationColor;default:abort();}
}
static id<MTLFunction> shader(int i,int frag){
 if(!functions[i][frag]){
  NSString *file=[NSString stringWithFormat:@"p%d.%s.metal",i,frag?"frag":"vert"];
  NSError *err=nil;NSString *src=[NSString stringWithContentsOfFile:file encoding:NSUTF8StringEncoding error:&err];REQUIRE(src)
  auto lib=[dev newLibraryWithSource:src options:nil error:&err];if(!lib)NSLog(@"%@",err);
  functions[i][frag]=[lib newFunctionWithName:@"main0"];REQUIRE(functions[i][frag])
 }
 return functions[i][frag];
}
static id<MTLRenderPipelineState> pipeline(int *v){
 int k[100]={v[0],v[1],v[2],v[12],v[13],v[14],v[15],v[16],v[17],v[18]},n=10;
 for(int i=0;i<v[25];i++){
  int *b=v+27+i*6;k[n++]=b[0];k[n++]=b[3];k[n++]=b[4];k[n++]=b[5];
 }
 std::string s((char*)k,n*4);auto it=pipelines.find(s);if(it!=pipelines.end())return it->second;
 auto d=[MTLRenderPipelineDescriptor new];
 d.vertexFunction=shader(v[0],0);d.fragmentFunction=shader(v[0],1);d.rasterSampleCount=v[1]?1:4;
 d.depthAttachmentPixelFormat=MTLPixelFormatDepth32Float;d.alphaToCoverageEnabled=v[13];
 auto c=d.colorAttachments[0];c.pixelFormat=MTLPixelFormatRGBA8Unorm;c.writeMask=(MTLColorWriteMask)v[12];
 if(v[14]){c.blendingEnabled=YES;c.sourceRGBBlendFactor=factor(v[15]);c.destinationRGBBlendFactor=factor(v[16]);c.sourceAlphaBlendFactor=factor(v[17]);c.destinationAlphaBlendFactor=factor(v[18]);}
 auto vd=[MTLVertexDescriptor vertexDescriptor];
 for(int i=0;i<v[25];i++){
  int *b=v+27+i*6;
  vd.attributes[b[0]].bufferIndex=i+1;vd.attributes[b[0]].format=format(b[4]);
  vd.layouts[i+1].stride=b[3];vd.layouts[i+1].stepFunction=b[5]?MTLVertexStepFunctionPerInstance:MTLVertexStepFunctionPerVertex;
  vd.layouts[i+1].stepRate=b[5]?:1;
 }
 d.vertexDescriptor=vd;
 NSError *err=nil;auto p=[dev newRenderPipelineStateWithDescriptor:d error:&err];
 if(!p)NSLog(@"p%d %@",v[0],err);REQUIRE(p)
 pipelines.emplace(s,p);return p;
}
METHOD(draw24)
 int *v=(int*)data(env,a[0]);float *f=(float*)v;
 [enc setRenderPipelineState:pipeline(v)];
 [enc setDepthStencilState:depths[v[10]-512+8*v[11]]];
 [enc setCullMode:v[8]==1029?MTLCullModeBack:v[8]==1028?MTLCullModeFront:MTLCullModeNone];
 [enc setFrontFacingWinding:v[9]==2305?MTLWindingClockwise:MTLWindingCounterClockwise];
 [enc setDepthBias:f[20] slopeScale:f[19] clamp:0];
 [enc setViewport:(MTLViewport){(double)v[21],(double)v[22],(double)v[23],(double)v[24],0,1}];
 for(int j=0;j<2;j++){
  size_t n;void *p=data(env,a[j+1],&n);REQUIRE(n<=4096)
  if(!j)[enc setVertexBytes:p length:n atIndex:0];
  else [enc setFragmentBytes:p length:n atIndex:0];
 }
 int *b=v+27;
 for(int i=0;i<v[25];i++,b+=6){used[b[1]]=submitted;REQUIRE(buffers[b[1]])[enc setVertexBuffer:buffers[b[1]] offset:b[2] atIndex:i+1];}
 for(int i=0;i<v[26];i++,b+=3){
  int t=b[2],slot=b[1];REQUIRE(t==-1||(t>0&&t<128))
  if(t>0&&!tex[t]){tex[t]=loadTexture24(dev,t);sam[t]=loadSampler24(dev,t);REQUIRE(tex[t]&&sam[t])}
  auto tx=t<0?shadowTex:tex[t];auto sampler=t<0?shadowSam:sam[t];
  if(b[0]){[enc setVertexTexture:tx atIndex:slot];[enc setVertexSamplerState:sampler atIndex:slot];}
  else {[enc setFragmentTexture:tx atIndex:slot];[enc setFragmentSamplerState:sampler atIndex:slot];}
 }
 REQUIRE(v[2]==0||v[2]==1||v[2]==4)
 auto mode=v[2]==4?MTLPrimitiveTypeTriangle:v[2]==1?MTLPrimitiveTypeLine:MTLPrimitiveTypePoint;
 if(v[3])used[v[7]]=submitted;
 if(v[3])[enc drawIndexedPrimitives:mode indexCount:v[5] indexType:v[3]==5123?MTLIndexTypeUInt16:MTLIndexTypeUInt32 indexBuffer:buffers[v[7]] indexBufferOffset:v[4] instanceCount:v[6]];
 else [enc drawPrimitives:mode vertexStart:v[4] vertexCount:v[5] instanceCount:v[6]];
END
#include "window24.h"
METHOD(drain24)
 if(penultimate){[penultimate waitUntilCompleted];REQUIRE(!penultimate.error)penultimate=nil;}
 if(previous){[previous waitUntilCompleted];REQUIRE(!previous.error)previous=nil;}
END
METHOD(end24)
 if(!enc)return NULL;
 [enc endEncoding];enc=nil;
 int capture=num(env,a[0]);
 submitted++;
 if(capture<0){
  present24(cmd,color);[cmd commit];
  if(penultimate){[penultimate waitUntilCompleted];REQUIRE(!penultimate.error)}
  penultimate=previous;previous=cmd;cmd=nil;return NULL;
 }
 auto blit=[cmd blitCommandEncoder];
 [blit copyFromTexture:color sourceSlice:0 sourceLevel:0 sourceOrigin:MTLOriginMake(capture?0:640,capture?0:360,0) sourceSize:MTLSizeMake(capture?1280:1,capture?720:1,1) toBuffer:readback destinationOffset:0 destinationBytesPerRow:5120 destinationBytesPerImage:0];
 [blit endEncoding];[cmd commit];[cmd waitUntilCompleted];if(cmd.error)NSLog(@"%@",cmd.error);REQUIRE(!cmd.error)
 double duration=(cmd.GPUEndTime-cmd.GPUStartTime)*1e3;cmd=nil;
 napi_value result;
 if(capture==2){
  // Readback is bottom-up RGBA. Average 2x2 samples for the journal print.
  NSBitmapImageRep *photo=[[NSBitmapImageRep alloc] initWithBitmapDataPlanes:NULL pixelsWide:640 pixelsHigh:360 bitsPerSample:8 samplesPerPixel:3 hasAlpha:NO isPlanar:NO colorSpaceName:NSDeviceRGBColorSpace bytesPerRow:1920 bitsPerPixel:24];
  if(!photo)return NULL;
  auto src=(const unsigned char*)readback.contents;
  for(int y=0;y<360;y++){
   auto dst=photo.bitmapData+y*photo.bytesPerRow;
   for(int x=0;x<640;x++)for(int k=0;k<3;k++){
    auto p=src+(718-2*y)*5120+x*8+k;
    *dst++=(p[0]+p[4]+p[5120]+p[5124]+2)/4;
   }
  }
  NSData *jpeg=[photo representationUsingType:NSBitmapImageFileTypeJPEG properties:@{NSImageCompressionFactor:@.85}];
  if(!jpeg)return NULL;
  napi_create_buffer_copy(env,jpeg.length,jpeg.bytes,NULL,&result);
 }
 else if(capture)napi_create_buffer_copy(env,1280*720*4,readback.contents,NULL,&result);
 else napi_create_double(env,duration,&result);
 return result;
END
#include "audio24.h"
static napi_value setup(napi_env env,napi_value exports){
 #define EXPORT(n,fn) {napi_value f;napi_create_function(env,n,NAPI_AUTO_LENGTH,fn,NULL,&f);napi_set_named_property(env,exports,n,f);}
 EXPORT("open",open24) EXPORT("events",events24) EXPORT("drain",drain24) EXPORT("display",display24)
 EXPORT("audio",audio24) EXPORT("init",init24) EXPORT("buffer",upload24) EXPORT("free",free24) EXPORT("draw",draw24) EXPORT("pass",pass24) EXPORT("end",end24)
 return exports;
}
NAPI_MODULE(cascadia,setup)
