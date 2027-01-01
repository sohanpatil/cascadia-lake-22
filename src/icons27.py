import struct, pathlib
chunks=[]
for key,n,m in [('icp4',16,1),('icp5',32,1),('ic07',128,1),('ic08',256,1),('ic09',512,1),('ic10',512,2),('ic11',16,2),('ic12',32,2),('ic13',128,2),('ic14',256,2)]:
 data=pathlib.Path(f"Trailward.iconset/icon_{n}x{n}{'@2x' if m==2 else ''}.png").read_bytes()
 chunks.append(struct.pack('>4sI',key.encode(),len(data)+8)+data)
body=b''.join(chunks)
pathlib.Path('Trailward.icns').write_bytes(struct.pack('>4sI',b'icns',len(body)+8)+body)
