from pathlib import Path
import json,sys,re
d=Path(sys.argv[1] if len(sys.argv)>1 else 'shaders')
names=lambda xs:{re.sub(r'\[0\]$','',a['name']) for a in xs}
gl=json.loads((d/'glinfo.json').read_text())
for i,g in enumerate(gl):
 m=json.loads((d/f'p{i}.json').read_text())
 va=names(m['vert']['attributes']);ga=names(g['attributes'])
 if ga!=va:print(i,'GL-only attr',ga-va,'Metal-only attr',va-ga)
 for a in g['attributes']:
  for b in m['vert']['attributes']:
   if a['name']==b['name'] and a['location']!=b['index']:print(i,'remap',a['name'],a['location'],'->',b['index'])
 mu=set()
 for st in ('vert','frag'):
  mu|=names(m[st]['uniforms']+m[st]['textures'])
  ptr=d/f'p{i}.{st}.metal'
  assert ptr.read_text().count('[[texture(')==len(m[st]['textures'])
 gu=names(g['uniforms'])
 if i in (16,18):assert 'level25' in gu & mu, 'Lake elevation must reach both rock shaders'
 if gu-mu:print(i,'Missing uniforms GL',gu-mu)
 if names(m['vert']['textures']+m['frag']['textures'])-gu:print(i,'unused samplers MSL',names(m['vert']['textures']+m['frag']['textures'])-gu)
print(len(gl),'checked')
