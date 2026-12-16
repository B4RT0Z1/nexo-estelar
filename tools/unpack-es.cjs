'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {verify}=require('../catalog.cjs'),cfg=require('../config.json')
const {sha}=require('../compiler.cjs')
const [input,destination,locale='es-419']=process.argv.slice(2)
assert(['es-419','pt-BR'].includes(locale))
assert(input&&destination,'node tools/unpack-es.cjs es-419.nexo private/idiomas [es-419|pt-BR]')
const data=fs.readFileSync(input)
const sums=fs.readFileSync(path.join(__dirname,'../SHA256SUMS.txt'),'utf8').split(/\r?\n/)
const digest=sums.map(line=>line.split('  ')).find(([,file])=>file===locale+'.nexo')
assert(digest&&sha(data)===digest[0],'El diccionario no corresponde a esta versión')
const pack=verify(data,cfg.publicKey,locale)
if(locale==='pt-BR'){
  assert.equal(pack.version,10)
  assert.equal(sha(pack.text),'68a40736f989b874ecbdfcd4f968a8649ae9670d0833cedc37720446ea539ac4')
  assert.equal(pack.output,'dd84f9170fd66c84f692648e82dbfc26b29e624730ab87ce3bba64cc4db8e228')
}else{
  assert.equal(pack.version,9)
  assert.equal(sha(pack.text),'84fe7767353b82b61414ca5cace8646049c7414a5c20ea9c849c35a93eecd629')
  assert.equal(pack.output,'4cbaafe5d765039922b44d9ec2b11c91919ad81c0636c36b52a8c5c3a517567d')
}
fs.mkdirSync(destination,{recursive:true})
fs.writeFileSync(path.join(destination,locale+'.jsonl'),pack.text,{flag:'wx'})
console.log(locale,pack.version,'OK')
