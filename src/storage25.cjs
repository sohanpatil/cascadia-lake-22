// Independent hike and journal files, scoped to this local macOS user.
const fs=require('fs'),path=require('path'),os=require('os')
module.exports=function(storageDir=path.join(os.homedir(),'Library','Application Support','Cascadia')){
 const journal=/^journal30-\d{1,16}-\d{1,10}$/
 function filename(k){
  if(k==='trailward-view34')return path.join(storageDir,'trailward-view34.json')
  if(journal.test(k))return path.join(storageDir,k+'.json')
  if(!/^lake22-full25-[01]-[0-9]{1,5}$/.test(k))throw Error('Unknown slot')
  return path.join(storageDir,k+'.json')
 }
 return {
  keepDamaged(k){
   const file=filename(k)
   if(fs.existsSync(file))fs.copyFileSync(file,file+'.recovery-'+Date.now(),fs.constants.COPYFILE_EXCL)
  },
  getItem(k){try{const f=filename(k);if(fs.statSync(f).size<(journal.test(k)?2000000:65536))return fs.readFileSync(f,'utf8')}catch{}return null},
  setItem(k,s){fs.mkdirSync(storageDir,{recursive:true});const dest=filename(k),tmp=dest+'.'+process.pid+'.tmp';fs.writeFileSync(tmp,s,{mode:0o600});fs.renameSync(tmp,dest)},
  removeItem(k){try{fs.unlinkSync(filename(k))}catch(e){if(e.code!=='ENOENT')throw e}}
 }
}
