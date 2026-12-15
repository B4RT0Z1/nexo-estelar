const fs=require('node:fs')
const cfg=require('../config.json')
const {verify,languages}=require('../catalog.cjs')
const assert=require('node:assert/strict')
const tag=process.argv[2]
assert(/^idiomas-v[1-9]\d*$/.test(tag))
for(const lang of languages){
 const pack=verify(fs.readFileSync('release/'+lang+'.nexo'),cfg.publicKey,lang)
 assert.equal('idiomas-v'+pack.version,tag)
 console.log(pack.locale,pack.version,pack.source)
}
