// Prueba de integración en una carpeta nueva y sin acceso de escritura al juego real.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const c=require('../compiler.cjs'),cat=require('../catalog.cjs'),mgr=require('../manager.cjs')
const [file,tmp]=process.argv.slice(2)
assert.equal(c.sha(fs.readFileSync(file)),c.original)
fs.mkdirSync(tmp)
const root=path.resolve(tmp,'common','Star Wars - The Old Republic')
fs.mkdirSync(path.join(root,'Assets'),{recursive:true})
const target=path.join(root,'Assets','swtor_en-us_global_1.tor')
fs.copyFileSync(file,target)
const acf=path.join(tmp,'appmanifest_1286830.acf')
fs.writeFileSync(acf,'"StateFlags" "4" "buildid" "27318942"')
async function check(){
  const guard=()=>assert(root.startsWith(path.resolve(tmp)+path.sep))
  for(const l of cat.languages){
    const pack=cat.get(tmp,{},l)
    await mgr.apply(root,tmp,pack,c.main,guard)
    const buf=fs.readFileSync(target),index=c.indice(buf)
    for(const line of pack.text.trim().split('\n')){
      const {id,text}=JSON.parse(line),[key]=id.split('-'),p=c.leer(buf,index.get(key))
      let j=7
      while(j+26<=7+p.readUInt32LE(3)*26 && c.id(key,p,j)!==id)j+=26
      assert.equal(c.texto(p,j),text)
    }
    console.log(l,'OK')
  }
  await mgr.apply(root,tmp,null,null,guard)
  assert.equal(c.sha(fs.readFileSync(target)),c.original)
  console.log('Restore OK')
}
check().catch(e=>{console.error(e);process.exitCode=1})
