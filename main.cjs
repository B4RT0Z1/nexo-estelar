const {app,BrowserWindow,dialog,ipcMain,shell,utilityProcess}=require('electron')
const path=require('node:path'),fs=require('node:fs'),cp=require('node:child_process')
const mgr=require('./manager.cjs'),cat=require('./catalog.cjs'),cfg=require('./config.json')
let win,dir,root,locked=false
function compile(args){return new Promise((resolve,reject)=>{
  const w=utilityProcess.fork(path.join(__dirname,'worker.cjs'))
  const timer=setTimeout(()=>{w.kill();reject(Error('invalid'))},180000)
  w.once('message',v=>{clearTimeout(timer);w.kill();v==='ok'?resolve():reject(Error('invalid'))})
  w.once('exit',()=>{clearTimeout(timer);reject(Error('invalid'))})
  w.postMessage(args)
})}
function state(lang){
  const s=mgr.inspect(root,dir),p=cat.get(dir,cfg,lang)
  return {path:root,status:s.status,build:s.build,idle:s.idle,installed:s.installed,
    count:p.text.trim().split('\n').length,version:p.version,connected:!!(cfg.repository&&cfg.publicKey),
    camera:cfg.camera!==false,donations:cfg.donations}
}
if(!app.requestSingleInstanceLock())app.quit()
app.on('second-instance',()=>{win?.restore();win?.focus()})
app.whenReady().then(()=>{
  dir=app.getPath('userData')
  fs.mkdirSync(dir,{recursive:true})
  const selected=path.join(dir,'folder.txt')
  root=fs.existsSync(selected)?fs.readFileSync(selected,'utf8'):mgr.locate()
  win=new BrowserWindow({width:1090,height:800,minWidth:920,minHeight:690,backgroundColor:'#06131d',
    title:'Nexo Estelar',icon:path.join(__dirname,'ui','icon.ico'),autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}})
  win.removeMenu()
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',e=>e.preventDefault())
  win.webContents.session.setPermissionRequestHandler((wc,perm,cb)=>cb(false))
  ipcMain.handle('nexo',async(e,action,lang)=>{
    if(!cat.languages.includes(lang)||e.senderFrame!==win.webContents.mainFrame)return {error:'invalid'}
    if(locked)return {error:'busy'}
    locked=true
    let msg=''
    try{
      if(action==='folder'){
        const x=await dialog.showOpenDialog(win,{properties:['openDirectory']})
        if(!x.canceled){
          if(mgr.inspect(x.filePaths[0],dir).status==='missing')throw Error('missing')
          root=x.filePaths[0];fs.writeFileSync(selected,root)
        }
      }else if(action==='update')msg=await cat.update(dir,cfg,lang)
      else if(action==='install'||action==='restore'){
        await mgr.apply(root,dir,action==='install'?cat.get(dir,cfg,lang):null,compile)
        msg=action==='restore'?'restored':'installed'
      }else if(action==='camera'){
        if(cfg.camera===false)throw Error('cameraError')
        const base=app.isPackaged?path.join(process.resourcesPath,'camera'):path.join(__dirname,'camera')
        const exe=path.join(base,'AutoHotkey64.exe')
        if(!fs.existsSync(exe)||require('./compiler.cjs').sha(fs.readFileSync(exe))!=='30305c37179b77b78ab05020df4948bcc7e1956065774cffbb5820a4ca8a8479')throw Error('cameraError')
        const child=cp.spawn(exe,[path.join(base,'Orbita.ahk')],{cwd:base,detached:true,stdio:'ignore'})
        await new Promise((resolve,reject)=>{child.once('error',reject);child.once('spawn',resolve)})
        child.unref();msg='started'
      }else if(action==='paypal'){
        const u=new URL(cfg.donations.paypal)
        if(u.protocol!=='https:'||!['paypal.me','www.paypal.com','paypal.com'].includes(u.hostname))throw Error('invalid')
        await shell.openExternal(u.href)
      }
      return {...state(lang),msg}
    }catch(ex){return {error:ex.message}}
    finally{locked=false}
  })
  win.loadFile(path.join(__dirname,'ui/index.html'))
})
app.on('window-all-closed',()=>app.quit())
