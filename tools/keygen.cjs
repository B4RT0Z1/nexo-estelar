const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path'),assert=require('node:assert/strict')
const dest=process.argv[2]
assert(dest && path.isAbsolute(dest) && !path.resolve(dest).toLowerCase().startsWith(path.resolve(__dirname,'..').toLowerCase()),'Usar una ruta absoluta privada fuera del proyecto')
const k=crypto.generateKeyPairSync('ed25519')
fs.writeFileSync(dest,k.privateKey.export({format:'pem',type:'pkcs8'}),{mode:0o600,flag:'wx'})
console.log(JSON.stringify({publicKey:k.publicKey.export({type:'spki',format:'pem'})}))
