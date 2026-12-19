(function(){
 const edition=location.pathname.includes('/social/')?'social':location.pathname.includes('/soldier/')?'soldier':'classic';
 const key='pgh-pro-ai-chat-'+edition;
 const launcher=document.getElementById('proAiLauncher'),panel=document.getElementById('proAiPanel');
 if(!launcher||!panel)return;
 const messagesEl=document.getElementById('proAiMessages'),input=document.getElementById('proAiInput'),send=document.getElementById('proAiSend'),typing=document.getElementById('proAiTyping'),close=document.getElementById('proAiClose'),provider=document.getElementById('proAiProvider');
 let history=[];
 try{history=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(history))history=[];}catch(e){history=[];}
 function save(){try{localStorage.setItem(key,JSON.stringify(history.slice(-30)));}catch(e){}}
 function add(role,content,persist=true){
  const node=document.createElement('div');node.className='pro-ai-msg '+(role==='user'?'user':'bot');node.textContent=content;messagesEl.appendChild(node);messagesEl.scrollTop=messagesEl.scrollHeight;
  if(persist){history.push({role,content});save();}
 }
 function open(){panel.classList.add('open');launcher.setAttribute('aria-expanded','true');input.focus();}
 function shut(){panel.classList.remove('open');launcher.setAttribute('aria-expanded','false');}
 launcher.addEventListener('click',()=>panel.classList.contains('open')?shut():open());
 close.addEventListener('click',shut);
 history.forEach(m=>add(m.role,m.content,false));
 if(!history.length)add('assistant','¡Buenas! Soy PRO AI 🤖. Puedo charlar con vos y ayudarte con PGHM. Por ahora estoy en modo soporte local; la conexión a GPT y Gemini se habilitará desde un servidor seguro.');
 const localAnswer=(q)=>{
  const s=q.toLowerCase();
  if(/hola|buenas|hey|que onda|cómo estás|como estas/.test(s))return '¡Buenas! 😎 Todo listo por acá. ¿Qué andamos armando en PGHM hoy?';
  if(/pghm|pro gaming hub|aplicaci[oó]n|app/.test(s))return 'PGHM es tu superapp gamer: biblioteca, Game Turbo, perfil, XP, misiones, logros, estadísticas, noticias, música, comunidad y ajustes. PRO AI será el asistente integrado en todas las ediciones.';
  if(/classic|cla/.test(s))return 'PGHMcla es la edición clásica: interfaz roja y negra con la experiencia PGHM completa.';
  if(/social|creador|youtube|tiktok/.test(s))return 'PGHMsoc es la edición social. La idea es sumar herramientas para creadores sin perder las funciones principales de PGHM.';
  if(/soldier|sol|lento|gama baja|celular/.test(s))return 'PGHMsol prioriza rendimiento: la misma base de PGHM con una interfaz más liviana y menos efectos visuales.';
  if(/gpt|gemini|motor|modelo|ia/.test(s))return 'El plan de PRO AI es usar GPT como motor principal y Gemini como alternativa. Para activarlos necesitamos un backend seguro que proteja las credenciales y gestione el uso.';
  if(/gratis|costo|pagar|precio/.test(s))return 'La meta del proyecto es que PRO AI sea gratis para quienes usan PGHM. Las llamadas a modelos externos pueden tener costes, así que necesitamos una opción sostenible y límites de uso claros.';
  if(/actualizar|update|versi[oó]n/.test(s))return 'PGHM incluye un Update Center y comprobación de versiones. Si no ves una actualización, cerrá y volvé a abrir la app cuando haya conexión.';
  if(/error|bug|falla|no funciona/.test(s))return 'Vamos a revisarlo. Contame qué sección estabas usando, qué esperabas que pasara y qué ocurrió. No compartas contraseñas ni claves.';
  return 'Puedo ayudarte con el soporte básico de PGHM y conversar, pero todavía no tengo conectado el motor GPT/Gemini. Cuando el backend esté listo voy a poder responder preguntas generales con el modelo elegido. 🤖';
 };
 async function submit(){
  const message=input.value.trim();if(!message)return;
  add('user',message);input.value='';send.disabled=true;typing.classList.add('show');
  const endpoint=window.PGH_PRO_AI_ENDPOINT||'';
  try{
   if(endpoint){
    const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({provider:provider.value,message,history:history.slice(-12,-1),edition}),signal:AbortSignal.timeout(45000)});
    if(!response.ok)throw new Error('HTTP '+response.status);
    const data=await response.json();const reply=data.reply||data.message||data.text;
    if(typeof reply!=='string'||!reply.trim())throw new Error('Respuesta vacía');
    add('assistant',reply.trim());
   }else{
    await new Promise(resolve=>setTimeout(resolve,350));
    add('assistant',localAnswer(message));
   }
  }catch(error){add('assistant','No pude conectar con el motor IA ahora. Revisá la conexión e intentá de nuevo. El soporte local sigue disponible.');}
  finally{typing.classList.remove('show');send.disabled=false;input.focus();}
 }
 send.addEventListener('click',submit);
 input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();submit();}});
})();
