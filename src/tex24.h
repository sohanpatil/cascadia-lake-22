#pragma once
#import <Foundation/Foundation.h>
#import <Metal/Metal.h>

// Files produced by tex24.js contain a little-endian header and packed RGBA8
// levels in ascending mip order. Row zero corresponds to normalized v = 0 on
// either API. No second flip, upload conversion or hardware mip synthesis.
typedef struct {
 uint32_t magic, width, height, levels, srgb, wrapS, wrapT, minification, magnification, anisotropy;
} HeaderTexture24;

static NSData *sourceTexture24(int tid, HeaderTexture24 *h) {
 NSString *path=[NSString stringWithFormat:@"tex%d.bin",tid];
 NSData *data=[NSData dataWithContentsOfFile:path options:NSDataReadingMappedIfSafe error:NULL];
 if(data.length<sizeof(*h)){fprintf(stderr,"Missing or short %s\n",path.UTF8String);return nil;}
 memcpy(h,data.bytes,sizeof(*h));
 if(h->magic!=0x34325854||h->width==0||h->height==0||h->width>16384||h->height>16384||
    h->levels==0||h->levels>15||h->srgb>1||!(MAX(h->width,h->height)>>(h->levels-1)))return nil;
 NSUInteger length=sizeof(*h);
 for(uint32_t i=0;i<h->levels;i++)length+=4ul*MAX(1u,h->width>>i)*MAX(1u,h->height>>i);
 if(length!=data.length){fprintf(stderr,"Invalid mip chain in %s\n",path.UTF8String);return nil;}
 return data;
}

static id<MTLTexture> loadTexture24(id<MTLDevice> device,int tid) {
 HeaderTexture24 h;
 NSData *data=sourceTexture24(tid,&h);
 if(!data)return nil;
 MTLPixelFormat format=h.srgb?MTLPixelFormatRGBA8Unorm_sRGB:MTLPixelFormatRGBA8Unorm;
 MTLTextureDescriptor *desc=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:format
                      width:h.width height:h.height mipmapped:h.levels>1];
 desc.mipmapLevelCount=h.levels;
 desc.usage=MTLTextureUsageShaderRead;
 id<MTLTexture> texture=[device newTextureWithDescriptor:desc];
 if(!texture)return nil;
 texture.label=[NSString stringWithFormat:@"Trailward %d",tid];
 const uint8_t *row=(const uint8_t *)data.bytes+sizeof(h);
 for(uint32_t i=0;i<h.levels;i++){
  NSUInteger w=MAX(1u,h.width>>i),height=MAX(1u,h.height>>i);
  [texture replaceRegion:MTLRegionMake2D(0,0,w,height) mipmapLevel:i withBytes:row bytesPerRow:w*4];
  row+=4*w*height;
 }
 return texture;
}

static MTLSamplerAddressMode wrapTexture24(uint32_t mode) {
 switch(mode){
 case 10497:return MTLSamplerAddressModeRepeat;
 case 33648:return MTLSamplerAddressModeMirrorRepeat;
 default:return MTLSamplerAddressModeClampToEdge;
 }
}
static id<MTLSamplerState> loadSampler24(id<MTLDevice> device,int tid) {
 HeaderTexture24 h;
 if(!sourceTexture24(tid,&h))return nil;
 MTLSamplerDescriptor *desc=[MTLSamplerDescriptor new];
 desc.sAddressMode=wrapTexture24(h.wrapS);desc.tAddressMode=wrapTexture24(h.wrapT);
 desc.magFilter=h.magnification==9729?MTLSamplerMinMagFilterLinear:MTLSamplerMinMagFilterNearest;
 desc.minFilter=(h.minification==9729||h.minification==9985||h.minification==9987)?
       MTLSamplerMinMagFilterLinear:MTLSamplerMinMagFilterNearest;
 desc.mipFilter=h.minification>=9986?MTLSamplerMipFilterLinear:
       h.minification>=9984?MTLSamplerMipFilterNearest:MTLSamplerMipFilterNotMipmapped;
 desc.maxAnisotropy=MAX(1u,MIN(16u,h.anisotropy));
 return [device newSamplerStateWithDescriptor:desc];
}
