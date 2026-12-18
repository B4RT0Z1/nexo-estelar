// Exclusive disposable library. Test install, switching, resource contents and rollback.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const c=require('../compiler.cjs'),cat=require('../catalog.cjs'),mgr=require('../manager.cjs')
const {createInterface}=require('node:readline')
const [file,tmp,packs,artifacts,only]=process.argv.slice(2)
const pristine=fs.readFileSync(file)
assert.equal(c.sha(pristine),c.original)
fs.mkdirSync(tmp)
if(artifacts)fs.mkdirSync(artifacts)
const root=path.resolve(tmp,'common','Star Wars - The Old Republic')
fs.mkdirSync(path.join(root,'Assets'),{recursive:true})
const target=path.join(root,'Assets','swtor_en-us_global_1.tor')
fs.copyFileSync(file,target)
const acf=path.join(tmp,'appmanifest_1286830.acf')
const manifest=(build=mgr.buildId,state=4,lang='english')=>fs.writeFileSync(acf,'"appid" "1286830" "StateFlags" "'+state+'" "buildid" "'+build+'" "language" "'+lang+'"')
const guard=p=>assert.equal(p,root)
async function verify(dict,buf,locale){
 const map=new Map()
 for await(const row of createInterface({input:fs.createReadStream(dict),crlfDelay:Infinity})){
  if(!row.trim())continue
  const r=JSON.parse(row);assert(!map.has(r.id));map.set(r.id,r)
 }
 const a=c.indice(pristine),b=c.indice(buf)
 assert.equal(a.size,b.size)
 let changed=0,empty=0,remain=0,resources=0,play=0
 for(const [key,entry] of a){
  const p=c.leer(pristine,entry),q=c.leer(buf,b.get(key))
  if(!c.esTabla(p)){assert(p.equals(q));resources++;continue}
  assert(p.subarray(0,7).equals(q.subarray(0,7)))
  let pos=7+26*p.readUInt32LE(3)
  for(let j=7;j<7+26*p.readUInt32LE(3);j+=26){
   const id=c.id(key,p,j),s=c.texto(p,j),v=c.texto(q,j)
   assert.equal(id,c.id(key,q,j))
   assert.equal(pos,q.readUInt32LE(j+18));pos+=Buffer.byteLength(v)
   const r=map.get(id)
   if(r){
    assert.equal(c.sha(s),r.sha256);assert.equal(v,r.text)
    c.validar(s,v,id,locale)
    assert(!/▁|<unk>|\uFFFD/.test(v))
    map.delete(id)
   }else assert.equal(s,v)
   if(s!==v)changed++
   else if(!s.trim())empty++
   else remain++
   if(key==='a7cfffa9a7f0253c'&&s==='PLAY'){assert.equal(v,locale==='es-419'?'JUGAR':'JOGAR');play++}
  }
  assert.equal(pos,q.length)
 }
 assert(play>0);assert.equal(map.size,0)
 return {locale,changed,remain,empty,resources,sha256:c.sha(buf)}
}
async function check(){
 const outputs=[]
 manifest()
 assert.equal(mgr.inspect(root,tmp).status,'ready')
 assert.equal(mgr.inspect(path.join(root,'Assets'),tmp).status,'ready')
 const pack=cat.get(tmp,{},'es-419')
 for(const [build,state,lang,error] of [['99999999',4,'english','version'],[mgr.buildId,6,'english','busy'],[mgr.buildId,4,'german','english']]){
  manifest(build,state,lang)
  await assert.rejects(mgr.apply(root,tmp,pack,c.main,guard),new RegExp(error))
  assert.equal(c.sha(fs.readFileSync(target)),c.original)
 }
 manifest()
 const compile=async args=>{fs.writeFileSync(args[2],'demo');manifest('99999999')}
 await assert.rejects(mgr.apply(root,tmp,pack,compile,guard),/busy/)
 assert.equal(c.sha(fs.readFileSync(target)),c.original)
 manifest()
 if(only)assert(cat.languages.includes(only))
 for(const l of only?[only]:cat.languages){
  const localFile=path.resolve(packs||path.resolve(__dirname,'../packs'),l+'.jsonl')
  const digest=c.sha(fs.readFileSync(localFile))
  const p={localFile,digest,locale:l,source:c.original,version:packs?2:1}
  await mgr.apply(root,tmp,p,c.main,guard)
  const s=mgr.inspect(root,tmp)
  assert.equal(s.status,'active');assert.equal(s.installed.locale,l)
  const buf=fs.readFileSync(target)
  const result=await verify(localFile,buf,l)
  console.log(result);outputs.push({...result,digest})
  if(artifacts)fs.writeFileSync(path.join(artifacts,l+'.bin'),buf,{flag:'wx'})
 }
 manifest('99999999')
 await assert.rejects(mgr.apply(root,tmp,null,null,guard),/version/)
 manifest()
 await mgr.apply(root,tmp,null,null,guard)
 assert.equal(c.sha(fs.readFileSync(target)),c.original)
 assert.equal(c.sha(fs.readFileSync(file)),c.original)
 const report={outputs,restored:c.original,build:mgr.buildId}
 fs.writeFileSync(path.join(tmp,'report.json'),JSON.stringify(report,null,2))
 console.log('Restore OK')
}
check().catch(e=>{console.error(e);process.exitCode=1})
