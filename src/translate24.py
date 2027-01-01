"""Convert actual WebGL2 program pairs to Metal Shading Language and flat binding tables.
Use glslang 16.7.0 and SPIRV-Cross vulkan-sdk-1.3.296.0 in tools24/bin or PATH.
"""
import json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parent
def tool(n):
 p=ROOT/'tools24'/'bin'/n
 return str(p) if p.is_file() else shutil.which(n)
glsl=tool('glslang') or tool('glslangValidator')
cross=tool('spirv-cross')
def run(d,*args):
 p=subprocess.run(args,cwd=d,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
 if p.returncode:raise RuntimeError(p.stdout[:1500])
 return p.stdout
def flatten(info,typ,base=0,prefix=''):
 for m in info['types'][typ]['members']:
  offset=base+m['offset'];name=prefix+m['name'];t=m['type']
  count=m.get('array',[1])[0];stride=m.get('array_stride',0)
  if t in info['types']:
   for i in range(count):
    yield from flatten(info,t,offset+stride*i,name+('[%d]'%i if stride else '')+'.')
  else:yield dict(name=name,type=t,offset=offset,count=count,stride=stride,matrix=m.get('matrix_stride',0))
def compilepair(p):
 stages=['vert','frag'];out={};vary={};msls={}
 with tempfile.TemporaryDirectory() as tmp:
  for st in stages:
   src=p.with_suffix('.'+st).read_text().replace('#version 300 es','#version 310 es')
   src=re.sub(r'\baverage\b','c_average',src)
   Path(tmp,'src.'+st).write_text(src)
  run(tmp,glsl,'-V','-R','--sdub','Block','0','0','--aml','--amb','-l','src.vert','src.frag')
  for st in stages:
   spv=st+'.spv'
   data=json.loads(run(tmp,cross,spv,'--reflect'))
   msl=run(tmp,cross,spv,'--msl','--msl-version','20100','--fixup-clipspace','--flip-vert-y')
   # ESSL varying declarations use names, not positional matching. Remap after
   # SPIRV-Cross has expanded matrix columns and array elements into separate fields.
   def remap(m):
    ty,name=m.groups()
    if st=='vert':vary[name]=(ty,len(vary))
    if name not in vary or vary[name][0]!=ty:raise ValueError('varying '+m[0]+str(vary))
    return f'{ty} {name} [[user(locn{vary[name][1]})'
   msl=re.sub(r'(\w+) (\w+) \[\[user\(locn\d+\)',remap,msl)
   msls[st]=msl
   ubo=data.get('ubos',[])
   assert len(ubo)<=1
   if ubo and '[[buffer(0)]]' in msl:
    size=(ubo[0]['block_size']+15)//16*16
    uniforms=list(flatten(data,ubo[0]['type']))
   else:size=0;uniforms=[]
   attrs=[]
   if st=='vert':
    slots={int(k) for k in re.findall(r'\[\[attribute\((\d+)\)',msl)}
    for a in data.get('inputs',[]):
     if a['location'] in slots:attrs.append(dict(name=a['name'],type=a['type'],index=a['location']))
   tex=[]
   for t in data.get('textures',[]):
    name=t['name'];n=t.get('array',[1])[0]
    found=re.search(r'\b'+re.escape(name)+r' \[\[texture\((\d+)\)',msl)
    if not found:continue  # Unused declarations are omitted from the MSL entry point.
    i=int(found[1]);assert name+'Smplr [[sampler('+str(i)+')]]' in msl
    tex.append(dict(name=name,index=i,count=n))
   assert len(tex)==msl.count('[[texture('), ('unbound texture',msl[:190])
   out[st]=dict(entry='main0',buffer=0,size=size,uniforms=uniforms,attributes=attrs,textures=tex)
  for st in stages:p.with_suffix('.'+st+'.metal').write_text(msls[st])
  p.with_suffix('.json').write_text(json.dumps(out,indent=1)+'\n')
if __name__=='__main__':
 root=Path(sys.argv[1] if len(sys.argv)>1 else 'shaders').resolve()
 paths=sorted(root.glob('p[0-9]*.vert'));assert paths,root
 errors=0
 for path in paths:
  try:compilepair(path)
  except Exception as e:
   print(path.stem,repr(e),flush=True);errors+=1
 print(len(paths)-errors,'translated,',errors,'errors')
 sys.exit(bool(errors))
