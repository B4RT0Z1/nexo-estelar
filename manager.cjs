const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto')
const {original:bundledSource,sha}=require('./compiler.cjs')
const manifest='appmanifest_1286830.acf'
const filename='swtor_en-us_global_1.tor'
const rootName='Star Wars - The Old Republic'
const hash=file=>sha(fs.readFileSync(file))
const buildId='27460006'
function normalize(input){
  if(!input||!path.isAbsolute(input))return ''
  const p=path.normalize(input),name=path.basename(p).toLowerCase()
  if(name==='assets')return path.dirname(p)
  if(name==='common')return path.join(p,rootName)
  if(name==='steamapps')return path.join(p,'common',rootName)
  if(fs.existsSync(path.join(p,'steamapps',manifest)))return path.join(p,'steamapps','common',rootName)
  return p
}
function locate(){
  const roots=new Set(['C:\\Program Files (x86)\\Steam'])
  try{const reg=cp.execFileSync(path.join(process.env.SystemRoot,'System32','reg.exe'),['query','HKCU\\Software\\Valve\\Steam','/v','SteamPath'],{encoding:'utf8',windowsHide:true,stdio:['ignore','pipe','ignore']})
    const match=reg.match(/REG_SZ\s+([^\r\n]+)/)
    if(match)roots.add(match[1].trim())
  }catch{}
  const libs=new Set(roots)
  for(const r of roots)try{
    const data=fs.readFileSync(path.join(r,'steamapps','libraryfolders.vdf'),'utf8')
    for(const m of data.matchAll(/"path"\s+"([^"]+)"/g))libs.add(m[1].replaceAll('\\\\','\\'))
  }catch{}
  for(const lib of libs){
    const dir=path.join(lib,'steamapps','common',rootName)
    if(fs.existsSync(path.join(lib,'steamapps',manifest))&&fs.existsSync(path.join(dir,'Assets',filename)))return dir
  }
  return ''
}
function closed(root){
  // Pass the path as data. A launcher outside this game must not block installation.
  try{
    cp.execFileSync(path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe'),
      ['-NoProfile','-NonInteractive','-Command',"$ErrorActionPreference='Stop'; foreach($p in Get-Process){if($p.Name -in 'swtor','swtor_RC2','SwtorTranslator'){exit 23}; if($p.Name -eq 'launcher'){if(!$p.Path -or $p.Path.StartsWith($env:NEXO_ROOT,[System.StringComparison]::OrdinalIgnoreCase)){exit 23}}}"],
      {env:{...process.env,NEXO_ROOT:path.resolve(root)+path.sep},windowsHide:true,timeout:15000})
  }catch(e){throw Error(e.status===23?'running':'processCheck')}
}
function inspect(input,dir,profile){
  const original=profile?.source??bundledSource
  const root=normalize(input)
  const file=path.join(root,'Assets',filename), acf=path.join(root,'..','..',manifest)
  if(!root||path.basename(root).toLowerCase()!==rootName.toLowerCase()||!fs.existsSync(acf))return {status:'missing'}
  const m=fs.readFileSync(acf,'utf8')
  if(/"appid"\s+"(?!1286830")/i.test(m))return {status:'missing'}
  const build=m.match(/"buildid"\s+"(\d+)"/i)?.[1]
  const idle=/"StateFlags"\s+"4"/i.test(m)
  const language=m.match(/"language"\s+"([^"]+)"/i)?.[1]?.toLowerCase()
  if((language&&language!=='english')||!fs.existsSync(file))return {status:'english',build,idle,root}
  const current=hash(file), backup=path.join(dir,original+'.bin')
  let history=[]
  try{const h=JSON.parse(fs.readFileSync(path.join(dir,'history.json'),'utf8'));if(Array.isArray(h))history=h}catch{}
  const installed=history.find(x=>x?.hash===current && (x.source??bundledSource)===original)
  const valid=fs.existsSync(backup)&&hash(backup)===original
  const status=current===original?(fs.existsSync(backup)&&!valid?'backup':'ready'):installed?(valid?'active':'backup'):'foreign'
  return {expectedBuild:profile?.build??buildId,status,build,idle,installed,file,backup,current,history,root}
}
function reason(s){
  if(s.status==='missing')return 'missing'
  if(!s.idle)return 'busy'
  if(s.build!==(s.expectedBuild??buildId))return 'version'
  return s.status
}
function friendly(e){
  return ({EACCES:'permission',EPERM:'permission',EROFS:'permission',ENOSPC:'disk',EBUSY:'running',EMFILE:'resources',ENOMEM:'resources'})[e.code]||e.message
}
async function apply(root,dir,pack,compile,guard=closed,profile){
  const original=profile?.source??bundledSource
  if(!/^[0-9a-f]{64}$/.test(original))throw Error('version')
  if(profile && pack && (pack.build!==profile.build || !pack.output))throw Error('version')
  root=normalize(root)
  guard(root)
  const s=inspect(root,dir,profile)
  if(s.status==='foreign'&&!s.build)throw Error('foreign')
  if(!['ready','active'].includes(reason(s)))throw Error(reason(s))
  if(pack && pack.source!==original)throw Error('version')
  if(!pack&&s.status!=='active')throw Error('foreign')
  if(!fs.existsSync(s.backup))fs.copyFileSync(s.file,s.backup,fs.constants.COPYFILE_EXCL)
  if(hash(s.backup)!==original)throw Error('backup')
  const tmp=fs.mkdtempSync(path.join(dir,'compile-')), dict=path.join(tmp,'text.jsonl'),out=path.join(tmp,'trial.bin')
  const near=s.file+'.'+crypto.randomUUID()+'.partial'
  try{
    if(pack){
      if(pack.localFile){
        if(hash(pack.localFile)!==pack.digest)throw Error('mismatch')
      }else fs.writeFileSync(dict,pack.text)
      await compile([s.backup,pack.localFile||dict,out,pack.locale,original])
    }
    const target=pack?out:s.backup, expected=pack?hash(out):original
    if(pack?.output && expected!==pack.output)throw Error('mismatch')
    fs.copyFileSync(target,near,fs.constants.COPYFILE_EXCL)
    if(hash(near)!==expected)throw Error('mismatch')
    guard(root)
    const now=inspect(root,dir,profile)
    if(reason(now)!==s.status||now.current!==s.current||now.build!==s.build)throw Error('busy')
    if(pack){
      const h=path.join(dir,'history.json')
      fs.writeFileSync(h+'.new',JSON.stringify([{hash:expected,source:original,locale:pack.locale,version:pack.version},...s.history].slice(0,100)))
      fs.renameSync(h+'.new',h)
    }
    fs.renameSync(near,s.file)
    if(hash(s.file)!==expected)throw Error('mismatch')
  }finally{
    for(const file of [near,out,dict])if(fs.existsSync(file))fs.unlinkSync(file)
    fs.rmdirSync(tmp)
  }
}
module.exports={inspect,apply,locate,normalize,reason,friendly,closed,buildId}
