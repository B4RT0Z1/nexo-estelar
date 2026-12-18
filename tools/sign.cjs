const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict')
const {sign,verify,languages}=require('../catalog.cjs')
const {main,sha,original}=require('../compiler.cjs')
const [locale,version,src,dict,key,target]=process.argv.slice(2)
async function release(){
  assert(target&&languages.includes(locale)&&Number.isSafeInteger(+version)&&+version>1,'node tools/sign.cjs es-419 2 base.tor aprobado.jsonl privada.pem ruta.nexo')
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'nexo-')),out=path.join(tmp,'out.bin')
  try{
    const text=fs.readFileSync(dict,'utf8')
    await main([src,dict,out,locale])
    assert.equal(text,fs.readFileSync(dict,'utf8'))
    const bytes=sign({schema:1,build:require("../manager.cjs").buildId,locale,version:+version,source:original,output:sha(fs.readFileSync(out)),text},require('./key-store.cjs').load(key))
    verify(bytes,require('../config.json').publicKey,locale)
    fs.writeFileSync(target,bytes,{flag:'wx'})
  }finally{if(fs.existsSync(out))fs.unlinkSync(out);fs.rmdirSync(tmp)}
}
release().catch(e=>{console.error(e.message);process.exitCode=1})
