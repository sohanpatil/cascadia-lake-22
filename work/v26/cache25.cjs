// Prebuild immutable draw buffers once. The simulation and material programs
// are still initialized by the same scene constructors as the uncached version.
const fs=require('fs'),v8=require('v8'),path=require('path')
module.exports=function cache25(dir){
 const file=path.join(dir,'pages25.bin'),bake=process.env.CASCADIA_BAKE==='yes'
 if(!bake&&!fs.existsSync(file))return null
 const data=bake?{}:v8.deserialize(fs.readFileSync(file))
 const write=d=>fs.writeFileSync(file,v8.serialize(d))
 return {bake,data,write}
}
