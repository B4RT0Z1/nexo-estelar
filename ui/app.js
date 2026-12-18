const $=id=>document.getElementById(id)
let page='home', locale=localStorage.ui||'es-419', lang=localStorage.lang||locale, state={},busy=false,notice=''
const t=(a,b)=>locale==='pt-BR'?b:a
const label=()=>({
  home:t('Traductor','Tradutor'),camera:t('Cámara Órbita','Câmera Órbita'),support:t('Apoyar','Apoiar'),
  install:t('Aplicar idioma','Aplicar idioma'),restore:t('Restaurar inglés','Restaurar inglês'),
  folder:t('Elegir carpeta','Escolher pasta'),update:t('Actualizar textos','Atualizar textos'),
  ready:t('Original de Steam','Original da Steam'),active:t('Idioma instalado','Idioma instalado'),
  running:t('Cerrá SWTOR, su iniciador y el otro traductor. Después volvé a comprobar.','Feche o SWTOR, o iniciador e o outro tradutor. Depois verifique novamente.'),
  processCheck:t('Windows no pudo comprobar si SWTOR está cerrado. Reiniciá la app.','O Windows não conseguiu verificar se o SWTOR está fechado. Reinicie o aplicativo.'),
  permission:t('Sin permiso de escritura. Revisá el acceso a la biblioteca de Steam y la carpeta de la app.','Sem permissão de gravação. Confira o acesso à biblioteca da Steam e à pasta do aplicativo.'),
  english:t('En Steam elegí Inglés en Propiedades → General. Esperá la descarga y volvé a comprobar.','Na Steam, escolha Inglês em Propriedades → Geral. Aguarde o download e verifique novamente.'),
  backup:t('Falta el respaldo válido. Conservá tus archivos y pedí ayuda en soporte.','O backup está ausente ou inválido. Guarde seus arquivos e procure o suporte.'),
  disk:t('Falta espacio libre. Revisá el disco de Windows y el de SWTOR.','Espaço insuficiente. Confira o disco do Windows e o do SWTOR.'),
  mismatch:t('El archivo no coincide con el esperado. Detenete y contactá a soporte.','O arquivo difere do esperado. Pare e contate o suporte.'),
  timeout:t('La preparación tardó demasiado. Cerrá otras apps y reintentá.','A preparação demorou demais. Feche outros aplicativos e tente novamente.'),
  resources:t('No se pudo iniciar la preparación. Cerrá otras apps y reintentá.','Não foi possível iniciar a preparação. Feche outros aplicativos e tente novamente.'),
  foreign:t('El archivo es distinto. Restaurá el inglés con la app o edición que lo modificó y volvé a comprobar.','Arquivo diferente. Restaure o inglês com o aplicativo ou edição que o modificou e verifique novamente.'),
  missing:t('Elegí la carpeta de SWTOR dentro de steamapps / common.','Escolha a pasta de SWTOR em steamapps / common.'),
  language:t('Este paquete solo incluye español.','Este pacote inclui apenas espanhol.'),
  network:t('Sin conexión con GitHub. Podés usar el paquete local.','Sem conexão com o GitHub. Você pode usar o pacote local.'),
  noRelease:t('Sin paquete adicional en GitHub. Usando el paquete local.','Sem pacote adicional no GitHub. Usando o pacote local.'),
  invalidUpdate:t('Actualización rechazada. Se conserva el idioma local.','Atualização rejeitada. O idioma local foi mantido.'),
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
 $('status').textContent=busy&&checking?t('Comprobando paquetes de idioma en GitHub…','Verificando pacotes de idioma no GitHub…'):busy?t('Preparando y verificando… Esperá sin abrir el juego.','Preparando e verificando… Aguarde sem abrir o jogo.'):notice||'Nexo Estelar · '+(s.versionApp||'…')
 $('status').className=notice?'warn':''
 $('status').title=notice
 $('tag').textContent=page==='home'?'SWTOR   /   STEAM   +   WINDOWS':page==='camera'?'ÓRBITA   /   F8':'NEXO ESTELAR   /   '+t('COMUNIDAD','COMUNIDADE')
 $('title').textContent=page==='home'?t('Idioma del juego','Idioma do jogo'):page==='camera'?L.camera:t('Apoyá el proyecto','Apoie o projeto')
 $('lead').textContent=page==='home'?t('Cerrá el juego y su iniciador. Elegí una tarjeta abajo, aplicá el idioma y confirmá. Las voces se conservan.','Feche o jogo e o iniciador. Escolha um cartão abaixo, aplique o idioma e confirme. As vozes são mantidas.'):page==='camera'?t('Mové el mouse para girar. La mira se centra automáticamente al volver de la vista libre.','Mova o mouse para girar. A mira volta ao centro automaticamente ao sair da visão livre.'):t('La app es gratuita. Los aportes son opcionales y no desbloquean funciones.','O aplicativo é gratuito. As doações são opcionais e não desbloqueiam recursos.')
 if(page==='home'){
  if(s.languages&&!s.languages.includes(lang)){lang=s.languages[0];localStorage.lang=lang}
  const row=element('div','','row',body),left=element('div','','',row)
  element('h2',s.build?'Star Wars: The Old Republic':'SWTOR',null,left)
  const path=element('div',s.path||L.missing,'path',left);path.title=s.path||''
  btn(row,L.folder,()=>run('folder'))
  if(s.build)element('small','Steam · '+s.build,'build',left)
  const opts=element('div','','options',body)
  for(const [key,name,desc] of [['es-419','Español',t('Latinoamérica','América Latina')],['pt-BR','Português','Brasil']]){
    const b=btn(opts,'',()=>{lang=key;localStorage.lang=key;run(state.connected?'update':'state')},'option'+(key===lang?' active':''))
    const available=!s.languages||s.languages.includes(key)
    b.disabled=!available
    b.setAttribute('aria-pressed',String(key===lang))
    element('span',key.slice(0,2).toUpperCase(),'glyph',b)
    const x=element('span','','',b);element('b',name,'',x);element('span',available?desc:t('En preparación','Em preparação'),'',x)
  }
  const why=s.reason||s.status
  if(why&&!['ready','active'].includes(why))btn(body,L.refresh,()=>run('state'),'recheck')
  element('p',(L[why]||'')+(s.installed?' · '+s.installed.locale+' · v'+s.installed.version:''),'info '+(['ready','active'].includes(why)?'status':'warn'),body)
  if(s.error&&notice&&!busy)element('p',notice,'warn info',body)
  if(s.installed?.locale===lang&&s.installed.version<s.version)element('p',L.downloaded,'warn info',body)
  const foot=element('div','','actions',body)
  btn(foot,L.install,()=>confirmChoice('install'),'primary').disabled=s.compatible===false||!['ready','active'].includes(why)
  btn(foot,L.restore,()=>confirmChoice('restore')).disabled=why!=='active'
  if(s.connected){
    const row=element('label','','row',body)
    const check=document.createElement('input')
    check.type='checkbox';check.checked=!!s.automatic
    check.disabled=busy||(!s.automatic&&(why!=='active'||s.installed?.locale!==lang||!s.compatible||s.version===1))
    check.onchange=()=>run(check.checked?'autoOn':'autoOff')
    row.append(check,document.createTextNode(t('Actualizar y aplicar al abrir Nexo con el juego cerrado','Atualizar e aplicar ao abrir o Nexo com o jogo fechado')+(s.automatic?' · '+s.automatic:'')))
  }
  if(s.compatible===false)element('p',t('Esperando un paquete compatible con esta versión de Steam.','Aguardando um pacote compatível com esta versão da Steam.'),'warn',foot)
  else element('p',s.version===1?t('Demo · 41 textos de menú · Historia en inglés','Demo · 41 textos de menu · História em inglês'):t('Beta · ','Beta · ')+(s.count||0).toLocaleString(locale)+' '+t('textos modificados','textos alterados')+' · v'+s.version,'',foot)
  const details=element('details','','help',body)
  element('summary',t('Cómo instalar y comprobar el idioma','Como instalar e conferir o idioma'),'',details)
  for(const tip of [t('1. Usá SWTOR en inglés en Steam. Esperá a que terminen las descargas.','1. Use o SWTOR em inglês na Steam. Aguarde o fim dos downloads.'),t('2. En Steam, Administrar → Explorar archivos locales. Elegí esa misma carpeta en Nexo.','2. Na Steam, Gerenciar → Explorar arquivos locais. Escolha essa mesma pasta no Nexo.'),t('3. El selector superior cambia esta ventana. Para el juego, elegí la tarjeta, pulsá Aplicar idioma y confirmá.','3. O seletor superior muda esta janela. Para o jogo, escolha o cartão, clique em Aplicar idioma e confirme.'),t('4. Esperá «Idioma instalado». Iniciá desde Steam. En la selección de personaje buscá JUGAR o JOGAR.','4. Aguarde «Idioma instalado». Inicie pela Steam. Na seleção de personagem procure JOGAR ou JUGAR.')])element('p',tip,'',details)
  if(s.connected)element('p',t('Una vez instalado el idioma, podés activar la casilla para aplicarlo automáticamente al abrir Nexo. Restaurar inglés desactiva la opción.','Depois de instalar o idioma, marque a opção para aplicá-lo automaticamente ao abrir o Nexo. Restaurar o inglês desativa a opção.'),'',details)
  if(s.version>1){
   element('p',t('Traducción automática con correcciones manuales. Todavía puede haber errores y frases en inglés.','Tradução automática com correções manuais. Ainda pode haver erros e frases em inglês.'),'',details)
   const help=element('div','','row',details)
   element('p',t('Para avisar en Discord, copiá la plantilla y completá los datos. Ocultá las rutas personales.','Para avisar no Discord, copie o modelo e complete os dados. Oculte os caminhos pessoais.'),'',help)
   btn(help,t('Copiar reporte','Copiar modelo'),async e=>{
     const body=t('Clase y planeta — \nMisión o menú — \nFrase que aparece — \nCorrección sugerida — ','Classe e planeta — \nMissão ou menu — \nFrase exibida — \nSugestão — ')
     try{await navigator.clipboard.writeText(report+'\n'+body);e.target.textContent=t('Copiado','Copiado')}
     catch{element('p',body,'report',details)}
   })
  }
  const report=['Nexo '+(s.versionApp||'?'),'Steam '+(s.build||'?'),lang,'v'+(s.version||'?'),why||'?',s.installed?.locale||'–',s.error||''].join(' · ')
  element('p',t('Datos para soporte — ','Dados para suporte — ')+report,'report',details)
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
 d.querySelector('p').textContent=action==='install'?t('Cerrá el juego y su iniciador. Se guardará una copia del original. La beta puede contener errores y textos en inglés. Es una modificación no oficial y puede estar restringida por EA.','Feche o jogo e o iniciador. Uma cópia do original será salva. O pacote de teste pode conter erros e textos em inglês. Esta modificação não é oficial e pode ser restrita pela EA.'):t('Se recuperará la copia original verificada de Steam.','A cópia original verificada da Steam será restaurada.')
 $('cancel').textContent=t('Cancelar','Cancelar');$('cancel').onclick=()=>d.close()
 $('yes').textContent=label()[action];$('yes').onclick=()=>{d.close();run(action)};d.showModal()
}
let checking=false
async function run(action){
 if(busy)return
 busy=true;checking=action==='update'||(action==='startup'&&!state.automatic);render()
 try{
  const x=await window.nexo.run(action,lang)
  if(x.status||!x.error)state=x
  else state.error=x.error
  const L=label()
  notice=x.error?(L[x.error]||L.invalid):L[x.msg]||''
 }catch{notice=label().invalid}
 finally{busy=false;render()}
}
$('locale').onchange=e=>{locale=e.target.value;localStorage.ui=locale;notice='';render()}
run('state').then(()=>{
 if(state.automatic){lang=state.automatic;localStorage.lang=lang}
 if(state.connected)run('startup')
})
