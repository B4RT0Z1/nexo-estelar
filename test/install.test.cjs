const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto')
const c=require('../compiler.cjs'),mgr=require('../manager.cjs'),cat=require('../catalog.cjs')
test('Distintas carpetas de una biblioteca Steam y detección de idioma',t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'nexo-path-'))
 const apps=path.join(tmp,'steamapps'),common=path.join(apps,'common')
 const root=path.join(common,'Star Wars - The Old Republic'),assets=path.join(root,'Assets')
 const acf=path.join(apps,'appmanifest_1286830.acf')
 fs.mkdirSync(assets,{recursive:true})
 fs.writeFileSync(acf,'"appid" "1286830" "buildid" "27318942" "StateFlags" "4" "language" "french"')
 for(const p of [tmp,apps,common,root,assets]){
  assert.equal(mgr.normalize(p),root)
  assert.equal(mgr.reason(mgr.inspect(p,tmp)),'english')
 }
 assert.equal(mgr.inspect(path.join(root,'other'),tmp).status,'missing')
 fs.unlinkSync(acf)
 for(const d of [assets,root,common,apps,tmp])fs.rmdirSync(d)
})
test('Diagnóstico, actualización de Steam y restauración',()=>{
 for(const [s,k] of [[{status:'missing'},'missing'],[{status:'ready',build:'99999',idle:true},'version'],[{status:'active',idle:false},'busy'],[{status:'foreign',build:mgr.buildId,idle:true},'foreign']])assert.equal(mgr.reason(s),k)
 for(const [code,k] of [['EPERM','permission'],['EBUSY','running'],['ENOSPC','disk']])assert.equal(mgr.friendly({code}),k)
})
test('Alternativas de plural, marcadores, colores y etiquetas',()=>{
 c.validar('<<1[%d seconds/%d second/%d seconds]>>','<<1[%d segundos/%d segundo/%d segundos]>>')
 c.validar('[WEEKLY] <b>Task</b>','[SEMANAL] <b>Tarea</b>')
 c.validar('[DAILY] <b>Task</b>','[DIÁRIA] <b>Tarefa</b>')
 for(const text of ['<<1[%d segundos/segundo/%d segundos]>>','<<1[%d segundos/%d segundo]>>','<<2[%d segundos/%d segundo/%d segundos]>>','<<1[%d/%d/%s]>>'])assert.throws(()=>c.validar('<<1[%d seconds/%d second/%d seconds]>>',text))
 assert.throws(()=>c.validar('[DEBUG] Test','[OTRO] Prueba'))
 assert.throws(()=>c.validar('<<1>> \n<x>','<<1>> <x>'))
})
test('Al abrir, usa el contenido más reciente y tolera GitHub sin una publicación de idiomas',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nexo-update-'))
 const locale='pt-BR'
 const key=crypto.generateKeyPairSync('ed25519')
 const cfg={repository:'demo/test',publicKey:key.publicKey.export({type:'spki',format:'pem'}),bundles:{[locale]:{version:4,count:42,source:c.original}}}
 const name=path.join(dir,locale+'.nexo')
 const old=global.fetch
 t.after(()=>{global.fetch=old})
 const pack={locale,schema:1,version:3,text:'{}\n',source:c.original,output:'a'.repeat(64)}
 fs.writeFileSync(name,cat.sign(pack,key.privateKey))
 assert.equal(cat.current(dir,cfg,locale).version,4)
 global.fetch=async()=>new Response(null,{status:404})
 assert.equal(await cat.update(dir,cfg,locale),'noRelease')
 global.fetch=async()=>new Response(cat.sign({...pack,version:5},key.privateKey))
 assert.equal(await cat.update(dir,cfg,locale),'downloaded')
 assert.equal(cat.current(dir,cfg,locale).version,5)
 global.fetch=async()=>new Response(Buffer.alloc(120))
 await assert.rejects(cat.update(dir,cfg,locale))
 assert.equal(cat.current(dir,cfg,locale).version,5)
 fs.unlinkSync(name);fs.rmdirSync(dir)
})
