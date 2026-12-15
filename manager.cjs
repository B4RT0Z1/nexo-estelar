const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto')
const {original,sha}=require('./compiler.cjs')
const manifest='appmanifest_1286830.acf'
const filename='swtor_en-us_global_1.tor'
const rootName='Star Wars - The Old Republic'
const hash=file=>sha(fs.readFileSync(file))
function locate(){
  const roots=new Set(['C:\\Program Files (x86)\\Steam'])
  try{const reg=cp.execFileSync(path.join(process.env.SystemRoot,'System32','reg.exe'),['query','HKCU\\Software\\Valve\\Steam','/v','SteamPath'],{encoding:'utf8',windowsHide:true})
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
    if(fs.existsSync(path.join(dir,'Assets',filename)))return dir
  }
  return ''
}
function closed(){
  try{cp.execFileSync(path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe'),
    ['-NoProfile','-NonInteractive','-Command',"$ErrorActionPreference='Stop'; if(Get-Process | Where-Object {$_.Name -in 'swtor','swtor_RC2','SwtorTranslator','launcher'}){exit 23}"],{windowsHide:true,timeout:12000})
  }catch{throw Error('busy')}
}
function inspect(root,dir){
  const file=path.join(root,'Assets',filename), acf=path.join(root,'..','..',manifest)
  if(!root||path.basename(root)!==rootName||!fs.existsSync(file)||!fs.existsSync(acf))return {status:'missing'}
  const m=fs.readFileSync(acf,'utf8')
  const build=m.match(/"buildid"\s+"(\d+)"/i)?.[1]
  const idle=/"StateFlags"\s+"4"/i.test(m)
  const current=hash(file), backup=path.join(dir,original+'.bin')
  let history=[]
  try{history=JSON.parse(fs.readFileSync(path.join(dir,'history.json'),'utf8'))}catch{}
  const installed=history.find(x=>x.hash===current)
  const valid=fs.existsSync(backup)&&hash(backup)===original
  const status=current===original?'ready':installed&&valid?'active':'foreign'
  return {status,build,idle,installed,file,backup,current,history,root}
}
async function apply(root,dir,pack,compile,guard=closed){
  guard()
  const s=inspect(root,dir)
  if(!s.idle||!['ready','active'].includes(s.status))throw Error(s.idle?'foreign':'busy')
  if(pack && (s.build!=='27318942'||pack.source!==original))throw Error('version')
  if(!pack&&s.status!=='active')throw Error('foreign')
  if(!fs.existsSync(s.backup))fs.copyFileSync(s.file,s.backup,fs.constants.COPYFILE_EXCL)
  if(hash(s.backup)!==original)throw Error('backup')
  const tmp=fs.mkdtempSync(path.join(dir,'compile-')), dict=path.join(tmp,'text.jsonl'),out=path.join(tmp,'trial.bin')
  const near=s.file+'.'+crypto.randomUUID()+'.partial'
  try{
    if(pack){
      fs.writeFileSync(dict,pack.text)
      await compile([s.backup,dict,out,pack.locale])
    }
    const target=pack?out:s.backup, expected=pack?hash(out):original
    if(pack?.output && expected!==pack.output)throw Error('mismatch')
    fs.copyFileSync(target,near,fs.constants.COPYFILE_EXCL)
    if(hash(near)!==expected)throw Error('mismatch')
    guard()
    const now=inspect(root,dir)
    if(!now.idle||now.current!==s.current||now.build!==s.build)throw Error('busy')
    if(pack){
      const h=path.join(dir,'history.json')
      fs.writeFileSync(h+'.new',JSON.stringify([{hash:expected,locale:pack.locale,version:pack.version},...s.history].slice(0,100)))
      fs.renameSync(h+'.new',h)
    }
    fs.renameSync(near,s.file)
    if(hash(s.file)!==expected)throw Error('mismatch')
  }finally{
    for(const file of [near,out,dict])if(fs.existsSync(file))fs.unlinkSync(file)
    fs.rmdirSync(tmp)
  }
}
module.exports={inspect,apply,locate}
