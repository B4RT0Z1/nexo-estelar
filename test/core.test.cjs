const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto')
const cat=require('../catalog.cjs'),mgr=require('../manager.cjs'),c=require('../compiler.cjs')
const k=crypto.generateKeyPairSync('ed25519'),pub=k.publicKey.export({type:'spki',format:'pem'})
const data={locale:'es-419',schema:1,source:c.original,version:3,text:'{}',output:'1'.repeat(64)}
test('Firma, idioma, versión y base',()=>{
  const b=cat.sign(data,k.privateKey)
  assert.deepEqual(cat.verify(b,pub,data.locale),data)
  assert.throws(()=>cat.verify(b,pub,'pt-BR'))
  for(const change of [{source:'otra'},{version:1},{schema:3}]){
    assert.throws(()=>cat.verify(cat.sign({...data,...change},k.privateKey),pub,data.locale))
  }
  b[b.length-1]^=4
  assert.throws(()=>cat.verify(b,pub,data.locale))
})
test('Una variable perdida o etiqueta distinta bloquea el texto',()=>{
  c.validar('Hi <<1>>','Oi <<1>>')
  assert.throws(()=>c.validar('Hi <<1>>','Oi'))
  assert.throws(()=>c.validar('<b>Go</b>','Ir'))
  assert.throws(()=>c.validar('X',''))
})
test('Actualización firmada y protección contra versiones anteriores',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nexo-cache-'))
  const cfg={repository:'demo/test',publicKey:pub}
  const old=global.fetch
  t.after(()=>{global.fetch=old})
  global.fetch=async()=>new Response(cat.sign(data,k.privateKey))
  assert.equal(await cat.update(dir,cfg,data.locale),'downloaded')
  global.fetch=async()=>new Response(cat.sign({...data,version:2},k.privateKey))
  assert.equal(await cat.update(dir,cfg,data.locale),'latest')
  assert.equal(cat.get(dir,cfg,data.locale).version,3)
  global.fetch=async()=>new Response(Buffer.alloc(100))
  await assert.rejects(cat.update(dir,cfg,data.locale))
  assert.equal(cat.get(dir,cfg,data.locale).version,3)
  fs.unlinkSync(path.join(dir,data.locale+'.nexo'));fs.rmdirSync(dir)
})
test('Protege el archivo ajeno y el juego abierto',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nexo-guard-')),root=path.join(dir,'common','Star Wars - The Old Republic')
 fs.mkdirSync(path.join(root,'Assets'),{recursive:true})
 const file=path.join(root,'Assets','swtor_en-us_global_1.tor')
 fs.writeFileSync(file,'demo')
 fs.writeFileSync(path.join(dir,'appmanifest_1286830.acf'),'"StateFlags" "4"')
 await assert.rejects(mgr.apply(root,dir,data,null,()=>{}),/foreign/)
 await assert.rejects(mgr.apply(root,dir,data,null,()=>{throw Error('busy')}),/busy/)
 assert.equal(fs.readFileSync(file,'utf8'),'demo')
 fs.unlinkSync(file);fs.unlinkSync(path.join(dir,'appmanifest_1286830.acf'))
 for(const d of [path.join(root,'Assets'),root,path.dirname(root),dir])fs.rmdirSync(d)
})
test('Dos paquetes de muestra independientes',()=>{
 for(const l of cat.languages){
  const lines=cat.get(__dirname,{},l).text.trim().split('\n').map(x=>JSON.parse(x))
  assert.equal(lines.length,41)
  assert.equal(new Set(lines.map(x=>x.id)).size,41)
 }
})
