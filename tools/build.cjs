const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const cfg=fs.readFileSync('config.json','utf8'),raw=fs.readFileSync('package.json','utf8')

const c=require('../compiler.cjs')
async function run(){
 const edition=process.argv[2]
 if(!['suite','translator'].includes(edition))throw Error('suite | translator')
 const conf=JSON.parse(cfg),p=JSON.parse(raw)
 conf.camera=edition==='suite'
 if(!conf.camera){
  p.productName='Nexo Traductor'
  p.build.appId='community.nexoestelar.translator'
  p.build.extraResources=[]
  p.build.nsis.artifactName='Nexo-Traductor-'+p.version+'-Windows.exe'
 }else {
  const engine=path.resolve('camera','Orbita.exe')
  cp.execFileSync(engine,['--test'],{windowsHide:true})
  conf.cameraSha=c.sha(fs.readFileSync(engine))
 }
 const lock=fs.openSync('.nexo-build.lock','wx')
 try{
  fs.writeFileSync('config.json',JSON.stringify(conf))
  fs.writeFileSync('package.json',JSON.stringify(p))
  cp.execFileSync(process.execPath,[require.resolve('electron-builder/cli.js'),'--win','nsis','--x64','--publish','never','--config.directories.output=dist/'+edition,'--config.electronDist='+path.dirname(require('electron'))],{stdio:'inherit'})
  const asar=require('@electron/asar'),archive=path.resolve('dist',edition,'win-unpacked','resources','app.asar')
  if(JSON.parse(asar.extractFile(archive,'package.json')).version!==p.version)throw Error('Versión empaquetada incorrecta')
  for(const entry of asar.listPackage(archive)){
   const file=entry.slice(1)
   if(file==='package.json'||!asar.statFile(archive,file).size)continue
   if(!asar.extractFile(archive,file).equals(fs.readFileSync(file)))throw Error('Revisar el archivo empaquetado '+file)
  }
  console.log('ASAR OK',p.version,edition)
 }finally{fs.writeFileSync('config.json',cfg);fs.writeFileSync('package.json',raw);fs.closeSync(lock);fs.unlinkSync('.nexo-build.lock')}
}
run().catch(e=>{console.error(e);process.exitCode=1})
