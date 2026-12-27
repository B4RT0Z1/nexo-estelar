'use strict'
const fs=require('node:fs'),path=require('node:path')
const mgr=require('./manager.cjs'),cat=require('./catalog.cjs')
const preference=dir=>path.join(dir,'auto-language.json')
function enabled(root,dir){
  try{
    const p=JSON.parse(fs.readFileSync(preference(dir),'utf8'))
    if(root && root===p.root && cat.languages.includes(p.locale))return p.locale
  }catch{}
  return null
}
function remember(root,dir,locale){
  const file=preference(dir)
  if(!locale){fs.rmSync(file,{force:true});return}
  if(!root||!cat.languages.includes(locale))throw Error('language')
  fs.writeFileSync(file+'.new',JSON.stringify({root,locale}))
  fs.renameSync(file+'.new',file)
}
// A different Steam build is safe only with identical original bytes or
// a recorded installation backed by that exact English archive.
function matches(base,p){
  if(!base.idle || !/^\d{1,14}$/.test(base.build) || !p?.output || !p.build)return false
  if(base.current===p.source)return true
  if(!base.history?.some(h=>h.hash===base.current&&h.source===p.source))return false
  const backup=path.join(path.dirname(base.backup),p.source+'.bin')
  return fs.existsSync(backup)&&require('./compiler.cjs').sha(fs.readFileSync(backup))===p.source
}
function choose(base,dir,cfg,locale){
  const build=base.build||mgr.buildId
  let best=cat.current(dir,cfg,locale,build)
  if(!base.idle||!base.current)return best
  const builds=new Set([cfg.bundles?.[locale]?.build])
  for(const name of fs.readdirSync(dir)){
    const m=/^(es-419|pt-BR)-(\d{1,14})\.nexo$/.exec(name)
    if(m&&m[1]===locale)builds.add(m[2])
  }
  for(const id of builds){
    if(!id||id===build)continue
    const p=cat.current(dir,cfg,locale,id)
    if(p&&p.version>(best?.version??0)&&matches(base,p))best={...p,build}
  }
  return best
}
function resolve(root,dir,cfg,locale){
  const base=mgr.inspect(root,dir)
  const pack=choose(base,dir,cfg,locale)
  const verified=pack||choose(base,dir,cfg,cat.languages.find(l=>l!==locale))
  if(!verified?.build)return {s:base,pack}
  const profile={source:verified.source,build:verified.build}
  const s=mgr.inspect(root,dir,profile)
  // A release can update compatibility without changing translated bytes.
  if(s.status==='active'&&s.installed.locale===pack?.locale&&s.current===pack.output&&s.installed.version<pack.version)
    s.installed={...s.installed,version:pack.version}
  return {s,pack,profile}
}
async function refresh(root,dir,cfg,locale,compile,automatic=false,guard){
  const before=mgr.inspect(root,dir)
  const build=before.build||mgr.buildId
  let msg
  const known=choose(before,dir,cfg,locale)
  try{msg=await cat.update(dir,cfg,locale,build,p=>matches(before,p),known?.version)}
  catch(e){return ['signature','version','language','format','size'].includes(e.message)?'invalidUpdate':'network'}
  if(!automatic||enabled(root,dir)!==locale||!['downloaded','latest'].includes(msg))return msg
  const {s,pack,profile}=resolve(root,dir,cfg,locale)
  if(!pack||!pack.output||s.build!==build||s.current!==before.current)return 'version'
  if(!['ready','active'].includes(mgr.reason(s)))return mgr.reason(s)
  if(s.installed && (s.installed.locale!==locale||s.installed.version>=pack.version))return msg
  if(s.current===pack.output)return 'latest'
  await mgr.apply(root,dir,pack,compile,guard,profile)
  return 'installed'
}
module.exports={resolve,refresh,remember,enabled}
