// Capture the *uploaded* image chain. Browser image decoding, alpha conversion,
// UNPACK_FLIP_Y_WEBGL and Three's mip generation have already happened here.
// Only ordinary source textures belong in this stream. Render targets stay live.
function captureTextures24(gl, emit) {
  if (!gl.texStorage2D) throw Error('Texture export needs WebGL 2')
  const api = {}
  for (const k of ['getParameter','getTexParameter','bindTexture','createFramebuffer',
      'deleteFramebuffer','bindFramebuffer','framebufferTexture2D','readPixels',
      'checkFramebufferStatus','pixelStorei','getError','isTexture']) api[k] = gl[k].bind(gl)
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
  const target=gl.TEXTURE_2D, storage=new WeakMap(), named=new Map(), skip=new WeakSet()
  const current=()=>api.getParameter(gl.TEXTURE_BINDING_2D)
  function watch(k,callback) {
    const original=gl[k].bind(gl)
    gl[k]=function(...args) {
      const result=original(...args)
      if(args[0]===target)callback(...args)
      return result
    }
  }
  watch('texStorage2D',(_,levels,format,width,height)=>{
    storage.set(current(),{width,height,levels,format})
  })
  watch('texImage2D',(...a)=>{
    const [,level,format]=a,src=a[5], tex=current()
    if(!level) {
      const width=a.length===6?(src.videoWidth||src.naturalWidth||src.width):a[3]
      const height=a.length===6?(src.videoHeight||src.naturalHeight||src.height):a[4]
      storage.set(tex,{width,height,levels:1,format})
    } else if(storage.has(tex)) {
      const rec=storage.get(tex)
      rec.levels=Math.max(rec.levels,1+level)
    }
  })
  watch('generateMipmap',()=>{
    const rec=storage.get(current())
    if(rec)rec.levels=1+Math.floor(Math.log2(Math.max(rec.width,rec.height)))
  })
  function id(tex) {
    if (!tex)return 0
    if(!named.has(tex))named.set(tex,named.size+1)
    return named.get(tex)
  }
  id.skip=tex=>{if(tex)skip.add(tex);return id(tex)}
  id.flush=()=>{
    const bound=current(), fbo=api.createFramebuffer(), read=gl.READ_FRAMEBUFFER,
      before=api.getParameter(gl.READ_FRAMEBUFFER_BINDING)
    const stores=[gl.PACK_ALIGNMENT,gl.PACK_ROW_LENGTH,gl.PACK_SKIP_PIXELS,gl.PACK_SKIP_ROWS]
    const old=stores.map(p=>api.getParameter(p)), summary=[]
    const param=p=>api.getTexParameter(target,p)
    try {
      for(let i=0;i<stores.length;i++)api.pixelStorei(stores[i],i?0:1)
      api.bindFramebuffer(read,fbo)
      for(const [texture,tid] of named) {
        if(skip.has(texture))continue
        const rec=storage.get(texture)
        if(!rec||!api.isTexture(texture))throw Error('Missing or released 2D texture '+tid)
        const {width,height,levels,format}=rec
        if(![gl.RGBA8,gl.RGBA,gl.SRGB8_ALPHA8,gl.RGB,gl.RGB8].includes(format))
          throw Error('Unsupported texture '+tid+' format '+format)
        api.bindTexture(target,texture)
        const info=[0x34325854,width,height,levels,+(format===gl.SRGB8_ALPHA8),
          param(gl.TEXTURE_WRAP_S),param(gl.TEXTURE_WRAP_T),param(gl.TEXTURE_MIN_FILTER),
          param(gl.TEXTURE_MAG_FILTER),aniso?param(aniso.TEXTURE_MAX_ANISOTROPY_EXT):1]
        let size=info.length*4
        for(let mip=0;mip<levels;mip++)size+=Math.max(1,width>>mip)*Math.max(1,height>>mip)*4
        const bytes=new Uint8Array(size)
        new Uint32Array(bytes.buffer,0,info.length).set(info)
        let offset=info.length*4
        for(let mip=0;mip<levels;mip++) {
          const w=Math.max(1,width>>mip),h=Math.max(1,height>>mip)
          api.framebufferTexture2D(read,gl.COLOR_ATTACHMENT0,target,texture,mip)
          const status=api.checkFramebufferStatus(read)
          if(status!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete texture '+tid+' at mip '+mip+': '+status)
          api.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes.subarray(offset,offset+w*h*4))
          const err=api.getError()
          if(err)throw Error('Texture '+tid+' mip '+mip+' readPixels GL error '+err)
          offset+=w*h*4
        }
        emit('tex'+tid+'.bin',bytes)
        summary.push([tid,...info.slice(1),size])
      }
    } finally {
      api.bindFramebuffer(read,before)
      api.deleteFramebuffer(fbo)
      api.bindTexture(target,bound)
      for(let i=0;i<stores.length;i++)api.pixelStorei(stores[i],old[i])
    }
    return summary
  }
  return id
}
