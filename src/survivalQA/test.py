from pathlib import Path
import subprocess
exec(Path('fullbuild.py').read_text().split("Path('Full25.html')")[0])
legacy=Path('tests/fixtures/land25.js').read_text()
original=legacy[legacy.index('function path(z)'):legacy.index('const outcrops22')]
js=Path('hikes.cjs').read_text().replace('read("Full25.html")','fs.readFileSync(0,"utf8")')
a=js.index(" for(let param of process.argv.slice(2)){")
js=js[:a]+'''
 const [oldCenter,oldWalk]=(()=>{'''+Path('tests/fixtures/bridges25.js').read_text()+legacy+'''
return [path,walk]})()
 let count=0
 for(let g of [0,1])for(let d=250;d<10200;d+=250){
  game=g;reset();begin()
  for(const p of people){
   p.z=-d;p.x=path(p.z)+(p.id?.51:-.51);p.stepY=p.y=walk(p.x,p.z)
  }
  const key='lake22-full25-'+g+'-0'
  togglePause();el('save23').onclick()
  const data=JSON.parse(localStorage.getItem(key))
  assert(data.trace26)
  delete data.trace26
  for(const p of data.people){
   delete p.hydration26;delete p.layer26;delete p.chill26
   p.x=oldCenter(p.z)+(p===data.people[0]?-.51:.51);p.y=p.stepY=oldWalk(p.x,p.z)
  }
  localStorage.setItem(key,JSON.stringify(data))
  reset();assert(!el('continue23').hidden,'legacy '+d);el('continue23').onclick()
  assert.equal(state,'play')
  for(const p of people){
   assert(Math.abs(p.x-path(p.z)-(p.id?.51:-.51))<1e-8)
   assert.equal(p.y,walk(p.x,p.z));assert.equal(p.y,p.stepY)
  }
  for(const [k,v] of [['x',oldCenter(-d)+1.7],['stepY',10000],['y',null],['z',-20000],['x',null]]){
   const copy=JSON.parse(JSON.stringify(data))
   copy.people[0][k]=v;localStorage.setItem(key,JSON.stringify(copy));reset()
   assert(el('continue23').hidden,'tamper '+k+' '+d)
  }
  count++
 }
 console.log(count,'old route checkpoints and',count*5,'tampering cases passed')
 for(const sec of [0,482,14900,26000]){
   const a=updateWeather(sec),clock=a.clock26
   const b=updateWeather(sec+21600);assert.equal(clock,b.clock26)
 }
 console.log('clock repeats every 24 simulated hours')
'''+js[a:]
subprocess.run(['node','-e',js,'x','stress'],input=head+'\n;\n'.join(files)+'\n</script>',text=True,check=False)
