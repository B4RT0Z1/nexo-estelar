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
 }else if(c.sha(fs.readFileSync('camera/AutoHotkey64.exe'))!=='30305c37179b77b78ab05020df4948bcc7e1956065774cffbb5820a4ca8a8479')throw Error('AutoHotkey 2.0.34')
 try{
  fs.writeFileSync('config.json',JSON.stringify(conf))
  fs.writeFileSync('package.json',JSON.stringify(p))
  cp.execFileSync(process.execPath,[require.resolve('electron-builder/cli.js'),'--win','nsis','--x64','--publish','never','--config.directories.output=dist/'+edition],{stdio:'inherit'})
 }finally{fs.writeFileSync('config.json',cfg);fs.writeFileSync('package.json',raw)}
}
run().catch(e=>{console.error(e);process.exitCode=1})
