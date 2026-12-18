const {app,BrowserWindow,dialog,ipcMain,shell,utilityProcess}=require('electron')
const path=require('node:path'),fs=require('node:fs'),cp=require('node:child_process')
const mgr=require('./manager.cjs'),cat=require('./catalog.cjs'),cfg=require('./config.json')
const sync=require('./sync.cjs')
let win,dir,root,locked=false
function compile(args){return new Promise((resolve,reject)=>{
  const w=utilityProcess.fork(path.join(__dirname,'worker.cjs'))
  const timer=setTimeout(()=>{w.kill();reject(Error('timeout'))},600000)
  w.once('message',v=>{clearTimeout(timer);w.kill();v==='ok'?resolve():reject(Error('invalid'))})
  w.once('error',()=>{clearTimeout(timer);reject(Error('resources'))})
  w.once('exit',()=>{clearTimeout(timer);reject(Error('invalid'))})
  w.postMessage(args)
})}
function state(lang){
  const languages=cfg.locales||cat.languages
  const {s,pack:p}=sync.resolve(root,dir,cfg,languages.includes(lang)?lang:languages[0])
  return {languages,versionApp:app.getVersion(),path:s.root||root,status:s.status,reason:mgr.reason(s),build:s.build,idle:s.idle,installed:s.installed,
    automatic:sync.enabled(root,dir),compatible:!!p,count:p?(p.count??p.text.trim().split('\n').length):0,version:p?.version,connected:!!(cfg.repository&&cfg.publicKey),
    camera:cfg.camera!==false,donations:cfg.donations}
}
if(!app.requestSingleInstanceLock())app.quit()
app.on('second-instance',()=>{win?.restore();win?.focus()})
app.whenReady().then(()=>{
  dir=app.getPath('userData')
  fs.mkdirSync(dir,{recursive:true})
  const selected=path.join(dir,'folder.txt')
  root=fs.existsSync(selected)?mgr.normalize(fs.readFileSync(selected,'utf8').trim()):mgr.locate()
  if(root&&!fs.existsSync(root))root=mgr.locate()
  win=new BrowserWindow({width:1090,height:800,minWidth:920,minHeight:690,backgroundColor:'#06131d',
    title:'Nexo Estelar',icon:path.join(__dirname,'ui','icon.ico'),autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}})
  win.removeMenu()
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',e=>e.preventDefault())
  win.webContents.session.setPermissionRequestHandler((wc,perm,cb)=>cb(false))
  ipcMain.handle('nexo',async(e,action,lang)=>{
    if(!cat.languages.includes(lang)||e.senderFrame!==win.webContents.mainFrame)return {error:'invalid'}
    if(cfg.locales&&!cfg.locales.includes(lang)&&['update','install','startup','autoOn'].includes(action))return {error:'language'}
    if(locked)return {error:'busy'}
    locked=true
    let msg=''
    try{
      if(action==='folder'){
        const x=await dialog.showOpenDialog(win,{properties:['openDirectory']})
        if(!x.canceled){
          if(mgr.inspect(x.filePaths[0],dir).status==='missing')throw Error('missing')
          const folder=mgr.normalize(x.filePaths[0]);if(folder!==root)sync.remember(root,dir,null)
          root=folder;fs.writeFileSync(selected,root)
        }
      }else if(action==='update'||action==='startup'){
        msg=await sync.refresh(root,dir,cfg,lang,compile,action==='startup')
      }else if(action==='autoOn'||action==='autoOff'){
        if(action==='autoOn'){
          const {s,pack}=sync.resolve(root,dir,cfg,lang)
          if(!pack?.output||mgr.reason(s)!=='active'||s.installed.locale!==lang)throw Error('version')
        }
        sync.remember(root,dir,action==='autoOn'?lang:null)
      }
      else if(action==='install'||action==='restore'){
        const {pack,profile}=sync.resolve(root,dir,cfg,lang)
        if(action==='install'&&!pack)throw Error('version')
        const auto=sync.enabled(root,dir)
        if(action==='restore')sync.remember(root,dir,null)
        await mgr.apply(root,dir,action==='install'?pack:null,compile,undefined,profile)
        if(auto&&action==='install')sync.remember(root,dir,lang)
        msg=action==='restore'?'restored':'installed'
      }else if(action==='camera'){
        if(cfg.camera===false)throw Error('cameraError')
        const base=app.isPackaged?path.join(process.resourcesPath,'camera'):path.join(__dirname,'camera')
        const exe=path.join(base,'Orbita.exe')
        if(!fs.existsSync(exe)||(app.isPackaged && require('./compiler.cjs').sha(fs.readFileSync(exe))!==cfg.cameraSha))throw Error('cameraError')
        const child=cp.spawn(exe,[],{cwd:base,detached:true,stdio:'ignore'})
        await new Promise((resolve,reject)=>{child.once('error',reject);child.once('spawn',resolve)})
        child.unref();msg='started'
      }else if(action==='paypal'){
        const u=new URL(cfg.donations.paypal)
        if(u.protocol!=='https:'||!['paypal.me','www.paypal.com','paypal.com'].includes(u.hostname))throw Error('invalid')
        await shell.openExternal(u.href)
      }
      const next=state(lang)
      if(!next.compatible&&msg==='latest')msg='version'
      if(msg==='latest'&&next.installed?.locale===lang&&next.installed.version<next.version)msg='downloaded'
      return {...next,msg}
     }catch(ex){
      const error=mgr.friendly(ex)
      try{return {...state(lang),error}}catch{return {error}}
    }
    finally{locked=false}
  })
  win.loadFile(path.join(__dirname,'ui/index.html'))
})
app.on('window-all-closed',()=>app.quit())
