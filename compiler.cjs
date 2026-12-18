// Node.js 24. Entrada local de solo lectura. No escribe en la instalacion.
const fs = require('node:fs')
const zlib = require('node:zlib')
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { createInterface } = require('node:readline')
const sha = data => createHash('sha256').update(data).digest('hex')
const original = 'b49649ee024be3616a25416698b4d759f4433094d0b01112c50b9f0be5929dee'

function indice(buf) {
  const files = new Map(), visitados = new Set()
  for (let t = buf.readUInt32LE(12); t; t = buf.readUInt32LE(t+4)) {
    assert(!visitados.has(t))
    visitados.add(t)
    const total = buf.readUInt32LE(t)
    assert(t + 12 + total*34 <= buf.length)
    for (let n=0; n<total; n++) {
      const i = t + 12 + n*34
      const inicio = Number(buf.readBigUInt64LE(i))
      if (!inicio) continue
      const pos = inicio + buf.readUInt32LE(i+8)
      const fin = pos + buf.readUInt32LE(i+12)
      const key = buf.toString('hex', i+20, i+28)
      assert(fin <= buf.length) // La ultima entrada de una tabla traducida prevalece.
      files.set(key, {i, pos, fin, tam:buf.readUInt32LE(i+16), comp:buf.readUInt16LE(i+32)})
    }
  }
  return files
}
function leer(buf, entry) {
  let p = buf.subarray(entry.pos, entry.fin)
  if (entry.comp) p = p[0]===40 ? zlib.zstdDecompressSync(p) : zlib.inflateSync(p)
  assert.equal(p.length,entry.tam)
  return p
}
function esTabla(p) {
  return p.length>=7 && p.readUIntLE(0,3)===1 && 7+26*p.readUInt32LE(3)<=p.length
}
function texto(p,j) {
  const pos = p.readUInt32LE(j+18), n=p.readUInt32LE(j+14)
  assert.equal(n,p.readUInt32LE(j+22))
  assert(pos+n<=p.length)
  return p.toString('utf8',pos,pos+n)
}
const labels={"WEEKLY":["SEMANAL","SEMANAL"],"DAILY":["DIARIA","DIÁRIA"],"HEROIC":["HEROICA","HEROICA"],"MASTER":["MAESTRO","MESTRE"],"VETERAN":["VETERANO","VETERANO"],"STORY":["HISTORIA","HISTÓRIA"],"FLASHPOINT":["ZONA DE CONFLICTO","PONTO DE CONFLITO"],"UPRISING":["LEVANTAMIENTO","INSURREIÇÃO"],"INVESTIGATE":["INVESTIGAR","INVESTIGAR"],"AREA":["ÁREA","ÁREA"],"PRIORITY":["PRIORIDAD","PRIORIDADE"],"REDACTED":["CENSURADO","CENSURADO"],"SOLO":["INDIVIDUAL","SOLO"],"OPERATION":["OPERACIÓN","OPERAÇÃO"],"GROUP":["GRUPO","GRUPO"],"ACCEPT":["ACEPTAR","ACEITAR"],"PENDING":["PENDIENTE","PENDENTE"],"ARCHIVED":["ARCHIVADA","ARQUIVADA"],"ENCRYPTION":["CIFRADO","CRIPTOGRAFIA"],"LIGHT":["LUZ","LUZ"],"VEHICLE":["VEHÍCULO","VEÍCULO"],"HARD":["DIFÍCIL","DIFÍCIL"],"STAGE":["ETAPA","ETAPA"],"HOLOFILE":["HOLOARCHIVO","HOLOARQUIVO"],"TACTICAL":["TÁCTICA","TÁTICA"],"LEGACY":["LEGADO","LEGADO"],"SENT":["ENVIADO","ENVIADO"]}
const aliases=new Map()
for(const [k,words] of Object.entries(labels)){
  for(const word of words)aliases.set('['+word+']','['+k+']')
}
function marcas(s) {
  // Only human-readable alternatives may differ. Keep selector, branch order,
  // number of branches and every substitution in its original branch.
  const t=s.replace(/\[[^\[\]\r\n]{1,60}\]/g,x=>aliases.get(x)||x)
    .replace(/<<(\d+ *)\[([^\[\]<>\\{}\r\n]*)\]>>/g,(match,n,body)=>{
      const parts=body.split('/')
      if(parts.length<2||parts.length>3)return match
      return '<<'+n+'['+parts.map(v=>v.replace(/%\d*\$?[a-zA-Z]|\$\w+|[\p{L}\p{M} \-]+/gu,m=>/^[%$]/.test(m)?m:'').concat(v.trim()?'!':'')).join('/')+']>>'
    })
  return JSON.stringify([
    t.match(/<[^<>\n]{1,150}>|\{[^{}]*\}|%\d*\$?[a-zA-Z]|\$\w+|\\[nt]|\[[A-Z_0-9]+\]|@[\w.]+@/g)||[],
    t.match(/<<[^<>]*>>|[\r\n]|%[\d.]*[fsdi]|[<>]/g)||[]
  ])
}
function id(k,p,j) {
  return k + '-' + p.toString('hex',j,j+14)
}
// Only the self label identified with P. The owner-dependent genitive stays dynamic.
function validar(s,v,key,locale) {
  if(key==='fea869ea3cac0f31-170000000e6d030041010000803f' && s==='<<Co5:1>>' &&
    ((locale==='es-419' && v==='Tu compa\u00f1ero') || (locale==='pt-BR' && v==='Seu companheiro'))) return
  assert(typeof v==='string' && v.trim() && !/[\uFFFD\0]/.test(v),'Texto invalido')
  assert.equal(marcas(s),marcas(v),'Revisar etiquetas o variables')
}
async function cargar(file) {
  const map = new Map()
  for await (const row of createInterface({input:fs.createReadStream(file),crlfDelay:Infinity})) {
    if (!row.trim()) continue
    const r=JSON.parse(row); assert.equal(typeof r.text,'string'); assert(r.text.length<100000)
    assert(/^[a-f0-9]{16}-[a-f0-9]{28}$/.test(r.id) && !map.has(r.id),'Identificador invalido o duplicado')
    map.set(r.id,r)
  }
  return map
}
async function main([src,dict,dst,locale="es-419",expected=original]) {
  assert(src && dict && dst && dst.endsWith('.bin'),'Uso: node compilar.cjs original.tor textos.jsonl salida.bin')
  const a=fs.readFileSync(src)
  assert.equal(sha(a),expected,'Version de Steam sin validar')
  const cambios=await cargar(dict), base=indice(a)
  let last=a.readUInt32LE(12)
  while(a.readUInt32LE(last+4)) last=a.readUInt32LE(last+4)
  const index=base.get('e6715ac71361b9e4')
  assert(index.pos+index.tam<=a.length && !index.comp)
  assert(index.pos >= 36 && a.readUInt32LE(index.i+8)===36); const start=index.pos-36
  const records=1+(Math.max(...[...base.values()].map(e=>e.i))-last-12)/34
  const header=Buffer.from(a)
  const entries=[], bloques=[]
  let total=0
  for (const [k,e] of base) {
    const p=leer(a,e)
    if (!esTabla(p)) continue
    const fin=7+26*p.readUInt32LE(3), meta=Buffer.from(p.subarray(0,fin)), partes=[]
    let pos=fin, distinto=false
    for (let j=7;j<fin;j+=26) {
      const key=id(k,p,j), r=cambios.get(key), s=texto(p,j)
      let v=s
      if (r) {
        assert.equal(sha(s),r.sha256,'Texto original modificado en '+key)
        validar(s,r.text,key,locale)
        v=r.text
        cambios.delete(key)
        if (v!==s) { distinto=true; total++ }
      }
      const n=Buffer.byteLength(v)
      meta.writeUInt32LE(n,j+14)
      meta.writeUInt32LE(pos,j+18)
      meta.writeUInt32LE(n,j+22)
      pos+=n
      partes.push(v)
    }
    if (!distinto) continue
    const data=Buffer.concat([meta,Buffer.from(partes.join(''))])
    const pack=zlib.zstdCompressSync(data), hd=Buffer.alloc(36)
    hd.writeUInt16LE(2)
    hd.writeUInt16LE(32,2)
    const record=Buffer.from(a.subarray(e.i,e.i+34))
    record.writeUInt32LE(hd.length,8)
    record.writeUInt32LE(pack.length,12)
    record.writeUInt32LE(data.length,16)
    record.writeUInt32LE(0,28)
    record.writeUInt16LE(1,32)
    entries.push(record)
    bloques.push(hd,pack)
  }
  assert.equal(cambios.size,0,'Hay identificadores sin correspondencia')
  const count=records+entries.length
  header.writeUInt32LE(count,last)
  const indexPos=a.length
  assert(last+12+count*34<=index.pos+index.tam)
  header.writeBigUInt64LE(BigInt(indexPos),index.i)
  const trailer=a.subarray(start,index.pos+index.tam)
  let offset=indexPos+trailer.length
  entries.forEach((r,i)=>{
    r.writeBigUInt64LE(BigInt(offset))
    offset+=bloques[i*2].length+bloques[i*2+1].length
  })
  Buffer.concat(entries).copy(header,last+12+records*34)
  const result=Buffer.concat([header,trailer,...bloques]), nuevo=indice(result)
  assert.equal(offset,result.length)
  assert(a.subarray(0,last).equals(result.subarray(0,last)))
  assert.equal(nuevo.size,base.size)
  for (const [k,e] of base) {
    const p=leer(a,e), q=leer(result,nuevo.get(k))
    if (!esTabla(p)) { assert(p.equals(q)); continue }
    assert(p.subarray(0,7).equals(q.subarray(0,7)))
    const fin=7+26*p.readUInt32LE(3)
    let pos=fin
    for(let j=7;j<fin;j+=26) {
      assert.equal(id(k,p,j),id(k,q,j))
      assert.equal(q.readUInt32LE(j+18),pos)
      const v=texto(q,j)
      if(texto(p,j)!==v) validar(texto(p,j),v,id(k,p,j),locale)
      pos+=Buffer.byteLength(v)
    }
    assert.equal(pos,q.length)
  }
  assert(total>0,'Diccionario vacio'); fs.writeFileSync(dst,result,{flag:'wx'})
  console.log({total,sha256:sha(result)})
}
module.exports={main,original,indice,leer,esTabla,id,texto,sha,validar,labels,marcas}
if (require.main===module) main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
