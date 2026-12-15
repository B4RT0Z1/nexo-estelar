process.parentPort.once('message',async ({data})=>{
  try {await require('./compiler.cjs').main(data);process.parentPort.postMessage('ok')}
  catch {process.parentPort.postMessage('invalid')}
})
