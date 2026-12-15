const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('nexo',{run:(a,l)=>ipcRenderer.invoke('nexo',a,l)})
