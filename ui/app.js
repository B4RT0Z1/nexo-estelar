const $=id=>document.getElementById(id)
let page='home', locale=localStorage.ui||'es-419', lang=localStorage.lang||locale, state={},busy=false,notice=''
const t=(a,b)=>locale==='pt-BR'?b:a
const label=()=>({
  home:t('Traductor','Tradutor'),camera:t('Cámara Órbita','Câmera Órbita'),support:t('Apoyar','Apoiar'),
  install:t('Aplicar idioma','Aplicar idioma'),restore:t('Restaurar inglés','Restaurar inglês'),
  folder:t('Elegir carpeta','Escolher pasta'),update:t('Buscar actualizaciones','Buscar atualizações'),
  ready:t('Original de Steam','Original da Steam'),active:t('Idioma instalado','Idioma instalado'),
  foreign:t('Traducción externa detectada o archivo distinto. Se conserva sin cambios.','Tradução externa ou arquivo diferente. Nada foi alterado.'),
  missing:t('Elegí la carpeta de SWTOR dentro de steamapps / common.','Escolha a pasta de SWTOR em steamapps / common.'),
  offline:t('Canal local · GitHub sin configurar','Canal local · GitHub não configurado'),
  latest:t('Paquete al día','Pacote atualizado'),downloaded:t('Paquete verificado. Aplicalo con el juego cerrado.','Pacote verificado. Aplique com o jogo fechado.'),
  busy:t('Cerrá SWTOR, su iniciador y el traductor anterior. Revisá Descargas en Steam.','Feche o SWTOR, o iniciador e o tradutor anterior. Confira os downloads da Steam.'),
  invalid:t('No se pudo validar el paquete. Revisá los archivos en Steam.','Não foi possível validar o pacote. Verifique os arquivos na Steam.'),
  version:t('Versión sin validar. Esperá un paquete compatible.','Versão não validada. Aguarde um pacote compatível.'),
  restored:t('Inglés original restaurado','Inglês original restaurado'),installed:t('Idioma aplicado. Iniciá el juego desde Steam.','Idioma aplicado. Inicie o jogo pela Steam.'),
  cameraError:t('Falta el motor verificado de Órbita.','O mecanismo verificado da Órbita está ausente.'),
  started:t('Órbita iniciada. Presioná F8 en el juego.','Órbita iniciada. Pressione F8 no jogo.'),
  refresh:t('Volver a comprobar','Verificar novamente'),start:t('Iniciar Órbita','Iniciar Órbita')
})
function element(tag,text,cls,parent){
 const el=document.createElement(tag)
 if(cls)el.className=cls
 if(text)el.textContent=text
 if(parent)parent.append(el)
 return el
}
function btn(p,text,fn,cls){let e=element('button',text,cls,p);e.onclick=fn;return e}
function render(){
 const L=label(),s=state,body=$('content')
 document.documentElement.lang=locale
 $('locale').value=locale
 document.querySelectorAll('nav button').forEach(b=>{
  const name=b.dataset.page;b.hidden=name==='camera'&&s.camera===false;b.textContent=L[name];b.classList.toggle('active',page===name)
  b.onclick=()=>{page=name;notice='';render()}
 })
 body.replaceChildren()
 $('refresh').textContent=page==='home'&&state.connected?L.update:L.refresh
 $('refresh').onclick=()=>run(page==='home'&&state.connected?'update':'state')
 $('status').textContent=busy?t('Procesando…','Processando…'):notice||t('Edición comunitaria · Beta 0.2.0','Edição comunitária · Beta 0.2.0')
 $('status').className=notice?'warn':''
 $('tag').textContent=page==='home'?'SWTOR   /   STEAM   +   WINDOWS':page==='camera'?'ÓRBITA   /   F8':'NEXO ESTELAR   /   '+t('COMUNIDAD','COMUNIDADE')
 $('title').textContent=page==='home'?t('Idioma del juego','Idioma do jogo'):page==='camera'?L.camera:t('Apoyá el proyecto','Apoie o projeto')
 $('lead').textContent=page==='home'?t('Elegí un paquete de texto. Las voces se mantienen en el idioma original.','Escolha um pacote de texto. As vozes continuam no idioma original.'):page==='camera'?t('Mové el mouse para girar. La mira se centra automáticamente al volver de la vista libre.','Mova o mouse para girar. A mira volta ao centro automaticamente ao sair da visão livre.'):t('La app es gratuita. Los aportes son opcionales y no desbloquean funciones.','O aplicativo é gratuito. As doações são opcionais e não desbloqueiam recursos.')
 if(page==='home'){
  const row=element('div','','row',body),left=element('div','','',row)
  element('h2',s.build?'Star Wars: The Old Republic':'SWTOR',null,left)
  const path=element('div',s.path||L.missing,'path',left);path.title=s.path||''
  btn(row,L.folder,()=>run('folder'))
  const opts=element('div','','options',body)
  for(const [key,name,desc] of [['es-419','Español',t('Latinoamérica','América Latina')],['pt-BR','Português','Brasil']]){
    const b=btn(opts,'',()=>{lang=key;localStorage.lang=key;run(state.connected?'update':'state')},'option'+(key===lang?' active':''))
    b.setAttribute('aria-pressed',String(key===lang))
    element('span',key.slice(0,2).toUpperCase(),'glyph',b)
    const x=element('span','','',b);element('b',name,'',x);element('span',desc,'',x)
  }
  let why=s.status==='foreign'||s.status==='missing'?s.status:s.build!=='27318942'?'version':!s.idle?'busy':s.status
  element('p',(L[why]||'')+(s.installed?' · '+s.installed.locale+' · v'+s.installed.version:''),'info '+(['ready','active'].includes(why)?'status':'warn'),body)
  const foot=element('div','','actions',body)
  btn(foot,L.install,()=>confirmChoice('install'),'primary').disabled=!['ready','active'].includes(why)
  btn(foot,L.restore,()=>confirmChoice('restore')).disabled=!s.idle||s.status!=='active'
  element('p',s.version===1?t('Demo · 41 textos de menú','Demo · 41 textos de menu'):(s.count||0)+' '+t('textos','textos')+' · v'+s.version,'',foot)
 }else if(page==='camera'){
  element('h2',t('Controles en partida','Controles no jogo'),'',body)
  const grid=element('div','','keygrid',body)
  for(const [key,name] of [['F8',t('Activar o pausar','Ativar ou pausar')],['Alt',t('Liberar cursor','Liberar cursor')],['F7',t('Centrar la mira','Centralizar a mira')],['Ctrl+F12',t('Cerrar Órbita','Fechar Órbita')],[t('Izquierdo','Esquerdo'),t('Habilidad 1','Habilidade 1')],[t('Derecho','Direito'),t('Mantener para mirar','Segure para olhar')]]){
   const e=element('div','','',grid);element('kbd',key,'',e);e.append(name)
  }
  element('p',t('Asigná Shift + T a seleccionar al enemigo del centro y pulsá la rueda para usarlo. Cerrá otras cámaras antes de iniciar.','Atribua Shift + T ao alvo no centro e pressione a roda para usar. Feche outras câmeras antes de iniciar.'),'info',body)
  const foot=element('div','','actions',body);btn(foot,L.start,()=>run('camera'),'primary')
  element('p','Órbita · Nexo Estelar · '+t('Herramienta externa no oficial','Ferramenta externa não oficial'),'',foot)
 }else{
  element('h2',t('Formas de colaboración','Formas de contribuir'),'',body)
  for(let [k,n] of [['paypal','PayPal'],['bank',t('Transferencia · ARS','Transferência · ARS')],['pix','Pix · Brasil']]){
   const row=element('div','','pay row',body);element('b',n,'',row)
   let v=s.donations?.[k]
   if(k==='paypal'&&v)btn(row,t('Abrir PayPal','Abrir PayPal'),()=>run('paypal'))
   else if(v){const details=element('div','','row',row);element('span',v,'',details);btn(details,t('Copiar','Copiar'),async ev=>{try{await navigator.clipboard.writeText(v);ev.target.textContent=t('Copiado','Copiado')}catch{ev.target.textContent=t('Seleccioná el alias','Selecione a chave')}})}else element('span',t('Próximamente','Em breve'),'',row)
  }
  element('p',t('Verificá el nombre del destinatario antes de confirmar cualquier transferencia.','Confira o nome do destinatário antes de confirmar qualquer transferência.'),'info',body)
 }
 document.querySelectorAll('button,select').forEach(b=>{if(busy)b.disabled=true;else if(b.closest('header,footer,dialog'))b.disabled=false})
}
function confirmChoice(action){
 const d=document.querySelector('dialog')
 d.querySelector('h2').textContent=label()[action]
 d.querySelector('p').textContent=action==='install'?t('Cerrá el juego antes de aplicar. Se guardará una copia del original. Es una modificación no oficial y puede estar restringida por EA.','Feche o jogo antes de aplicar. Uma cópia do original será salva. Esta modificação não é oficial e pode ser restrita pela EA.'):t('Se recuperará la copia original verificada de Steam.','A cópia original verificada da Steam será restaurada.')
 $('cancel').textContent=t('Cancelar','Cancelar');$('cancel').onclick=()=>d.close()
 $('yes').textContent=label()[action];$('yes').onclick=()=>{d.close();run(action)};d.showModal()
}
async function run(action){
 if(busy)return
 busy=true;render()
 try{
  const x=await window.nexo.run(action,lang)
  if(!x.error)state=x
  const L=label()
  notice=x.error?(L[x.error]||L.invalid):L[x.msg]||''
 }catch{notice=label().invalid}
 finally{busy=false;render()}
}
$('locale').onchange=e=>{locale=e.target.value;localStorage.ui=locale;notice='';render()}
run('state').then(()=>{if(state.connected)run('update')})
