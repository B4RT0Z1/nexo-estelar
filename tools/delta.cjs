// El original y los borradores quedan en el equipo de mantenimiento.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {indice,leer,esTabla,texto,id,sha,validar}=require('../compiler.cjs')
const [src,prior,dict,folder]=process.argv.slice(2)
assert(folder,'node tools/delta.cjs actual.tor anterior.tor diccionario.jsonl directorio-nuevo (usar - si no hay anterior)')
function scan(file,fn){
  const b=fs.readFileSync(file)
  assert.equal(b.toString('ascii',0,3),'MYP')
  const entries=indice(b)
  for(const [k,e] of entries){
    const p=leer(b,e)
    if(!esTabla(p))continue
    for(let j=7;j<7+26*p.readUInt32LE(3);j+=26){
      const s=texto(p,j)
      if(s.trim())fn(id(k,p,j),sha(s),s)
    }
  }
  return sha(b)
}
const old=new Map(),approved=new Map()
if(prior!=='-')scan(prior,(k,h)=>old.set(k,h))
if(dict!=='-')for(const line of fs.readFileSync(dict,'utf8').split(/\r?\n/)){
  if(line.trim()){const r=JSON.parse(line);approved.set(r.id,r)}
}
fs.mkdirSync(folder)
let count={reused:0,added:0,changed:0,pending:0}
const ok=fs.openSync(path.join(folder,'compatible.jsonl'),'wx')
const pending=fs.openSync(path.join(folder,'revisar.jsonl'),'wx')
let a='',b=''
const source=scan(src,(id,sha256,english)=>{
  const row=approved.get(id)
  if(row?.sha256===sha256){
    try{validar(english,row.text);a+=JSON.stringify({id,sha256,text:row.text})+'\n';count.reused++
      if(a.length>524288){fs.writeSync(ok,a);a=''};return
    }catch{}
  }
  let reason=old.has(id)?(old.get(id)===sha256?'pending':'changed'):'added'
  b+=JSON.stringify({id,sha256,english,reason})+'\n';count[reason]++
  if(b.length>524288){fs.writeSync(pending,b);b=''}
})
fs.writeSync(ok,a);fs.writeSync(pending,b);fs.closeSync(ok);fs.closeSync(pending)
fs.writeFileSync(path.join(folder,'resumen.json'),JSON.stringify({source,...count},null,2))
console.log({source,...count})
