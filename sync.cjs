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
function resolve(root,dir,cfg,locale){
  const base=mgr.inspect(root,dir)
  const build=base.build||mgr.buildId
  const pack=cat.current(dir,cfg,locale,build)
  if(build===mgr.buildId)return {s:base,pack}
  // Keep restoration available when the user selects a different language.
  const verified=pack||cat.current(dir,cfg,cat.languages.find(l=>l!==locale),build)
  if(!verified)return {s:base,pack:null}
  const profile={source:verified.source,build:verified.build}
  return {s:mgr.inspect(root,dir,profile),pack,profile}
}
async function refresh(root,dir,cfg,locale,compile,automatic=false,guard){
  const before=mgr.inspect(root,dir)
  const build=before.build||mgr.buildId
  let msg
  try{msg=await cat.update(dir,cfg,locale,build)}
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
