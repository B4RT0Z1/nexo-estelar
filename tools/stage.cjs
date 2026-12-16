// Build a private QA tree without putting translated game files in the source tree.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {sha,original}=require('../compiler.cjs')
const [packs,reportFile,dest,engine,version='0.3.0-qa.1',content='2',portuguese=content]=process.argv.slice(2)
const repo=path.resolve(__dirname,'..')
assert(dest&&/^\d+\.\d+\.\d+-(?:qa|beta)\.\d+$/.test(version))
assert(!path.resolve(dest).toLowerCase().startsWith(repo.toLowerCase()+path.sep))
const qa=JSON.parse(fs.readFileSync(reportFile,'utf8'))
assert.equal(qa.restored,original)
const cfg=require('../config.json'),pkg=require('../package.json')
cfg.bundles={}
for(const value of [content,portuguese])assert(Number.isSafeInteger(+value)&&+value>1)
cfg.locales=qa.outputs.map(r=>r.locale)
assert(cfg.locales.length&&cfg.locales.every(x=>['es-419','pt-BR'].includes(x)))
pkg.version=version
pkg.build.npmRebuild=false
pkg.build.electronVersion=pkg.devDependencies.electron
fs.mkdirSync(dest)
fs.copyFileSync(path.join(repo,"package-lock.json"),path.join(dest,"package-lock.json"))
for(const name of [...fs.readdirSync(repo).filter(f=>f.endsWith('.cjs')),'LICENSE','ui','tools','camera']){
 fs.cpSync(path.join(repo,name),path.join(dest,name),{recursive:true})
}
if(engine)fs.copyFileSync(engine,path.join(dest,'camera','Orbita.exe'))
fs.mkdirSync(path.join(dest,'packs'))
for(const locale of cfg.locales){
 const {changed,digest,sha256}=qa.outputs.find(x=>x.locale===locale)
 const filename=locale+'.jsonl',data=fs.readFileSync(path.join(packs,filename))
 assert.equal(sha(data),digest)
 assert(data.reduce((n,b)=>n+Number(b===10),0)+Number(data.at(-1)!==10)>=changed)
 assert(changed>0)
 cfg.bundles[locale]={version:locale==='pt-BR'?+portuguese:+content,count:changed,digest,source:original,output:sha256}
 fs.writeFileSync(path.join(dest,'packs',filename),data)
}
fs.writeFileSync(path.join(dest,'package.json'),JSON.stringify(pkg,null,2))
fs.writeFileSync(path.join(dest,'config.json'),JSON.stringify(cfg,null,2))
