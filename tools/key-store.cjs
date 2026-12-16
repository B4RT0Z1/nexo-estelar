// Windows CurrentUser. Never use a secret as a command-line argument or log it.
const cp=require('node:child_process'),path=require('node:path'),crypto=require('node:crypto'),fs=require('node:fs')
const transform=(op,buf)=>{
 const ps=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe')
 const script="$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Security; $b=[Convert]::FromBase64String([Console]::In.ReadToEnd()); $out=[Security.Cryptography.ProtectedData]::"+op+"($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Out.Write([Convert]::ToBase64String($out))"
 return Buffer.from(cp.execFileSync(ps,['-NoProfile','-NonInteractive','-Command',script],{input:buf.toString('base64'),windowsHide:true,encoding:'ascii'}),'base64')
}
function load(file){
 const data=fs.readFileSync(file)
 return file.endsWith('.dpapi')?transform('Unprotect',data):data
}
if(require.main===module){
 const file=process.argv[2]
 if(!file?.endsWith('.dpapi')||!path.isAbsolute(file)||path.resolve(file).toLowerCase().startsWith(path.resolve(__dirname,'..').toLowerCase()))throw Error('Elegí un archivo .dpapi privado fuera del proyecto.')
 if(!fs.existsSync(file)){
  const {privateKey}=crypto.generateKeyPairSync('ed25519')
  const pem=privateKey.export({type:'pkcs8',format:'pem'})
  fs.writeFileSync(file,transform('Protect',Buffer.from(pem)),{flag:'wx',mode:0o600})
 }
 const publicKey=crypto.createPublicKey(load(file)).export({type:'spki',format:'pem'})
 console.log(JSON.stringify({publicKey}))
}
module.exports={load}
