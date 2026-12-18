const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const path=require('node:path'),os=require('node:os'),fs=require('node:fs')
const cat=require('../catalog.cjs'),mgr=require('../manager.cjs'),sync=require('../sync.cjs'),c=require('../compiler.cjs')
function setup(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nexo-patch-'))
 const root=path.join(dir,'common','Star Wars - The Old Republic'),assets=path.join(root,'Assets')
 fs.mkdirSync(assets,{recursive:true})
 const file=path.join(assets,'swtor_en-us_global_1.tor')
 const steam=(build,state=4)=>fs.writeFileSync(path.join(dir,'appmanifest_1286830.acf'),'"appid" "1286830" "buildid" "'+build+'" "StateFlags" "'+state+'" "language" "english"')
 const locale='es-419',build='88888888',keys=crypto.generateKeyPairSync('ed25519')
 const cfg={publicKey:keys.publicKey.export({type:'spki',format:'pem'}),repository:'demo/test'}
 const data={schema:1,version:17,locale,build,source:c.sha('english'),output:c.sha('traducido'),text:'prueba'}
 const old=global.fetch
 t.after(()=>{global.fetch=old;fs.rmSync(dir,{recursive:true,force:true})})
 const serve=(delta={},key=keys.privateKey)=>{global.fetch=async()=>new Response(cat.sign({...data,...delta},key))}
 serve();steam(build);fs.writeFileSync(file,'english')
 const compile=async ([src,dict,out,lang,expected])=>{
  assert.equal(lang,locale);assert.equal(expected,data.source);assert.equal(c.sha(fs.readFileSync(src)),expected)
  fs.writeFileSync(out,'traducido')
 }
 const run=(guard=()=>{},fn=compile)=>sync.refresh(root,dir,cfg,locale,fn,true,guard)
 return {dir,root,file,cfg,locale,run,serve,build,steam,compile,read:()=>fs.readFileSync(file,'utf8')}
}
test('Nuevo parche firmado, consentimiento, instalación única y restauración desde otra tarjeta',async t=>{
 const {root,dir,file,cfg,locale,run,read}=setup(t)
 assert.equal(await run(),'downloaded');assert.equal(read(),'english')
 sync.remember(root,dir,locale)
 assert.equal(sync.enabled(root+'x',dir),null)
 assert.equal(await run(),'installed');assert.equal(read(),'traducido')
 assert.equal(await run(()=>assert.fail('no reinstalar')),'latest')
 const {s,profile,pack}=sync.resolve(root,dir,cfg,'pt-BR')
 assert.equal(pack,null);assert.equal(mgr.reason(s),'active')
 assert.equal(fs.readFileSync(s.backup,'utf8'),'english')
 sync.remember(root,dir,null)
 await mgr.apply(root,dir,null,null,()=>{},profile)
 assert.equal(read(),'english');assert.equal(await run(),'latest');assert.equal(read(),'english')
})
test('Un paquete ajeno, una firma falsa o una caída de red no cambian Steam',async t=>{
 const {root,dir,locale,run,serve,read}=setup(t)
 sync.remember(root,dir,locale)
 serve({build:'12345'});assert.equal(await run(),'version')
 serve({},crypto.generateKeyPairSync('ed25519').privateKey);assert.equal(await run(),'invalidUpdate')
 global.fetch=async()=>{throw Error('offline')};assert.equal(await run(),'network')
 assert.equal(read(),'english')
})
test('Respeta juego abierto, Steam ocupado, archivo ajeno y cambio durante la compilación',async t=>{
 const {root,dir,file,locale,run,steam,build,read,compile}=setup(t)
 sync.remember(root,dir,locale)
 await assert.rejects(run(()=>{throw Error('running')}),/running/)
 steam(build,6);assert.equal(await run(),'busy');assert.equal(read(),'english')
 steam(build);fs.writeFileSync(file,'otro');assert.equal(await run(),'foreign');assert.equal(read(),'otro')
 fs.writeFileSync(file,'english')
 await assert.rejects(run(()=>{},async args=>{await compile(args);steam('99999999')}),/busy/)
 assert.equal(read(),'english')
})
test('Rechaza una salida que difiere de la firmada',async t=>{
 const {root,dir,locale,run,serve,read}=setup(t)
 sync.remember(root,dir,locale);serve({output:'a'.repeat(64)})
 await assert.rejects(run(),/mismatch/);assert.equal(read(),'english')
})
