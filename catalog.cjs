const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),z=require('node:zlib')
const {sha,original}=require('./compiler.cjs')
const {buildId}=require('./manager.cjs')
const languages=['es-419','pt-BR']
const accept=(value,message)=>{if(!value)throw Error(message)}
function sign(payload,key){
  const data=z.gzipSync(JSON.stringify(payload))
  return Buffer.concat([crypto.sign(null,data,key),data])
}
function verify(buf,key,locale){
  accept(buf.length>64 && buf.length<120000000,'size')
  const body=buf.subarray(64)
  accept(crypto.createPublicKey(key).asymmetricKeyType==='ed25519' &&
    crypto.verify(null,body,key,buf.subarray(0,64)),'signature')
  const p=JSON.parse(z.gunzipSync(body,{maxOutputLength:410000000}))
  accept(p.schema===1 && languages.includes(p.locale) && p.locale===locale,'language')
  accept(Number.isSafeInteger(p.version) && p.version>1,'version')
  if(p.build===undefined)accept(p.source===original,'version')
  else {
    accept(typeof p.build==='string' && /^\d{1,14}$/.test(p.build) && typeof p.source==='string' && /^[0-9a-f]{64}$/.test(p.source),'version')
    if(p.build===buildId)accept(p.source===original,'version')
  }
  accept(!Object.hasOwn(p,'localFile'),'format')
  accept(typeof p.text==='string' && /^[0-9a-f]{64}$/.test(p.output) && p.text.trim(),'format')
  return p
}
function get(dir,cfg,locale){
  accept(languages.includes(locale),'language')
  const name=path.join(dir,locale+'.nexo')
  if(fs.existsSync(name)&&cfg.publicKey)return verify(fs.readFileSync(name),cfg.publicKey,locale)
  return {version:1,source:original,locale,text:fs.readFileSync(path.join(__dirname,'packs',locale+'.jsonl'),'utf8')}
}
const verified=new Map()
function cacheFile(dir,locale,build){
  accept(languages.includes(locale)&&typeof build==='string'&&/^\d{1,14}$/.test(build),'version')
  return path.join(dir,locale+(build===buildId?'':'-'+build)+'.nexo')
}
function current(dir,cfg,locale,build=buildId){
  accept(languages.includes(locale),'language')
  const bundle=cfg.bundles?.[locale]
  const meta=(bundle?.build??buildId)===build?bundle:null
  const name=cacheFile(dir,locale,build)
  if(cfg.publicKey&&fs.existsSync(name)){
    const st=fs.statSync(name)
    const token=name+'|'+cfg.publicKey+'|'+st.size+'|'+st.mtimeMs+'|'+st.ctimeMs
    if(!verified.has(token)){
      verified.clear()
      try{
        const v=verify(fs.readFileSync(name),cfg.publicKey,locale)
        accept((v.build??buildId)===build,'version')
        v.count=(v.text.match(/\n/g)||[]).length+Number(!v.text.endsWith('\n'))
        verified.set(token,v)
      }catch{verified.set(token,null)}
    }
    const v=verified.get(token)
    if(v&&v.version>(meta?.version||1))return v
  }
  if(!meta&&build!==buildId)return null
  if(!meta)return get(dir,{},locale)
  accept((build===buildId?meta.source===original:/^[a-f0-9]{64}$/.test(meta.source))&&Number.isSafeInteger(meta.count)&&meta.count>0&&meta.version>1,'version')
  return {...meta,locale,localFile:path.join(__dirname,'packs',locale+'.jsonl')}
}
async function update(dir,cfg,locale,build=buildId,compatible=()=>false,known=0){
  accept(languages.includes(locale),'language')
  if(!cfg.repository || !cfg.publicKey)return 'offline'
  accept(/^[\w-]+\/[\w.-]+$/.test(cfg.repository),'repo')
  const local=Math.max(known,current(dir,cfg,locale,build)?.version??1)
  let url=new URL('https://github.com/'+cfg.repository+'/releases/latest/download/'+locale+'.nexo')
  for(let n=0;n<4;n++){
    accept(url.protocol==='https:' && ['github.com','release-assets.githubusercontent.com','objects.githubusercontent.com'].includes(url.hostname),'host')
    const tag=url.pathname.match(/\/releases\/download\/idiomas-v(\d+)\//)
    if(tag&&Number(tag[1])<=local)return 'latest'
    const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(n===0?8000:180000)})
    if(r.status>=300 && r.status<400){url=new URL(r.headers.get('location'),url);continue}
    if(r.status===404)return 'noRelease'
    accept(r.ok,'network')
    let size=0,blocks=[]
    for await(const chunk of r.body){size+=chunk.length;accept(size<120000000,'size');blocks.push(chunk)}
    const buf=Buffer.concat(blocks),p=verify(buf,cfg.publicKey,locale)
    const declared=p.build??buildId
    if(declared!==build&&!compatible(p))return 'version'
    const file=cacheFile(dir,locale,declared)
    if(p.version<=(current(dir,cfg,locale,declared)?.version??1))return 'latest'
    if(p.version<=local)return 'latest'
    const tmp=file+'.'+crypto.randomUUID()
    fs.writeFileSync(tmp,buf,{flag:'wx'})
    fs.renameSync(tmp,file)
    return 'downloaded'
  }
  throw Error('redirect')
}
module.exports={sign,verify,languages,get,update,current}
