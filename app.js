// PGH STARTUP SCREEN
(function(){
 const screen=document.getElementById('loadingScreen');
 if(!screen)return;
 const blocks=[...document.querySelectorAll('#loadingBlocks i')];
 const label=document.getElementById('loadingText');
 const percent=document.getElementById('loadingPercent');
 const startedAt=Date.now();
 const MIN_DURATION=2200;
 let timers=[];
 let loaded=false;
 function paint(value,message){
  const count=Math.round(value/12.5);
  blocks.forEach((block,index)=>block.classList.toggle('filled',index<count));
  percent.textContent=String(value).padStart(2,'0')+'%';
  label.textContent=message;
 }
 paint(8,'INICIANDO PGH...');
 timers.push(setTimeout(()=>paint(22,'CARGANDO INTERFAZ...'),400));
 timers.push(setTimeout(()=>paint(38,'PREPARANDO TU HUB...'),800));
 timers.push(setTimeout(()=>paint(55,'CONECTANDO SISTEMAS...'),1200));
 timers.push(setTimeout(()=>paint(74,'INICIANDO MOTORES...'),1600));
 function finish(){
  if(loaded)return;
  loaded=true;
  const remaining=Math.max(0,MIN_DURATION-(Date.now()-startedAt));
  setTimeout(()=>{
   paint(100,'¡TODO LISTO!');
   setTimeout(()=>{screen.classList.add('loading-hidden');setTimeout(()=>screen.remove(),550)},450);
  },remaining);
 }
 if(document.readyState==='complete')finish();
 else window.addEventListener('load',finish,{once:true});
})();

const toast = document.getElementById('toast');
let toastTimer;
function notify(message){toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2600)}
document.querySelectorAll('[data-game]').forEach(card=>card.addEventListener('click',()=>notify(card.dataset.game+' estará disponible en PGH Mobile próximamente.')));
document.getElementById('exploreButton').addEventListener('click',()=>document.getElementById('games').scrollIntoView({behavior:'smooth'}));
document.getElementById('profileButton').addEventListener('click',()=>notify('El perfil y el inicio de sesión se conectarán en una próxima etapa.'));
// PGH AUTO UPDATE SYSTEM
const APP_VERSION='3.1.0';
let installPrompt=null,swRegistration=null,updateAvailable=false,isReloading=false;
const installButton=document.getElementById('installButton');
const installLabel=document.getElementById('installLabel');
const installIcon=document.getElementById('installIcon');
function isInstalledMode(){
 return window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.navigator.standalone===true;
}
function renderUpdateButton(){
 const installed=isInstalledMode();
 installLabel.textContent=installed?(updateAvailable?'Actualizar ahora':'Buscar actualización'):'Instalar';
 installIcon.textContent=installed?'↻':'＋';
}
function applyWaitingUpdate(){
 if(swRegistration&&swRegistration.waiting){
  swRegistration.waiting.postMessage({type:'SKIP_WAITING'});
  return true;
 }
 return false;
}
async function checkPGHVersion(){
 try{
  const response=await fetch((location.pathname.includes('/social/')||location.pathname.includes('/soldier/')?'../':'./')+'version.json?check='+Date.now(),{cache:'no-store'});
  if(!response.ok)return;
  const remote=await response.json();
  if(remote.version && remote.version!==APP_VERSION){
   updateAvailable=true;
   renderUpdateButton();
   notify('PGH '+remote.version+' está disponible. Preparando actualización…');
   if(swRegistration){
    await swRegistration.update();
    if(swRegistration.waiting)applyWaitingUpdate();
   }
  }
 }catch(error){console.info('PGH version check deferred',error);}
}
installButton.addEventListener('click',async()=>{
 if(!isInstalledMode()){
  if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;}
  else notify('En Chrome: menú ⋮ → Instalar aplicación.');
  return;
 }
 installLabel.textContent='Comprobando…';
 await checkPGHVersion();
 if(updateAvailable){
  if(!applyWaitingUpdate()&&swRegistration){
   try{await swRegistration.update();if(!applyWaitingUpdate())window.location.reload();}
   catch(error){notify('No se pudo actualizar. Revisá tu conexión.');renderUpdateButton();}
  }
 }else{
  renderUpdateButton();
  notify('PGH Mobile v'+APP_VERSION+' está actualizado.');
 }
});
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;renderUpdateButton();});
window.addEventListener('appinstalled',()=>{renderUpdateButton();notify('¡PGH Mobile instalado!');});
if('serviceWorker' in navigator && location.protocol!=='file:'){
 window.addEventListener('load',async()=>{
  try{
   swRegistration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
   navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(isReloading)return;
    isReloading=true;
    window.location.reload();
   });
   swRegistration.addEventListener('updatefound',()=>{
    const worker=swRegistration.installing;
    if(!worker)return;
    worker.addEventListener('statechange',()=>{
     if(worker.state==='installed'&&navigator.serviceWorker.controller){
      updateAvailable=true;
      renderUpdateButton();
      applyWaitingUpdate();
     }
    });
   });
   await swRegistration.update();
   if(swRegistration.waiting)applyWaitingUpdate();
   await checkPGHVersion();
   renderUpdateButton();
  }catch(error){console.warn('PGH service worker update check failed',error);}
 });
 document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'){
   if(swRegistration)swRegistration.update().catch(()=>{});
   checkPGHVersion();
  }
 });
 setInterval(()=>{if(document.visibilityState==='visible')checkPGHVersion();},5*60*1000);
}
renderUpdateButton();

 
// PGH GAME TURBO
let turboMinutes=25,turboRemaining=1500,turboInterval=null,turboRunning=false,selectedTurboGame='Roblox',wakeLock=null,wakeEnabled=false;
const turboClock=document.getElementById('turboClock'),turboState=document.getElementById('turboState'),turboStart=document.getElementById('turboStart');
function renderTurboClock(){turboClock.textContent=Math.floor(turboRemaining/60).toString().padStart(2,'0')+':'+(turboRemaining%60).toString().padStart(2,'0')}
function stopTurboTimer(){if(turboInterval)clearInterval(turboInterval);turboInterval=null;turboRunning=false;turboStart.textContent='Continuar sesión';turboState.textContent='PAUSADO'}
function releaseWakeLock(){if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null}}
turboStart.addEventListener('click',()=>{
 if(turboRunning){stopTurboTimer();return}
 if(turboRemaining<=0)turboRemaining=turboMinutes*60;
 turboRunning=true;window.dispatchEvent(new Event('pgh-session-start'));turboStart.textContent='Pausar sesión';turboState.textContent='EN CURSO';
 turboInterval=setInterval(()=>{if(turboRemaining>0){turboRemaining--;renderTurboClock()}if(turboRemaining<=0){clearInterval(turboInterval);turboInterval=null;turboRunning=false;turboStart.textContent='Iniciar sesión';turboState.textContent='FINALIZADA';releaseWakeLock();notify('¡Sesión de '+selectedTurboGame+' completada! Buen descanso.')}},1000);
});
document.getElementById('turboReset').addEventListener('click',()=>{if(turboInterval)clearInterval(turboInterval);turboInterval=null;turboRunning=false;turboRemaining=turboMinutes*60;turboStart.textContent='Iniciar sesión';turboState.textContent='LISTO';renderTurboClock()});
document.querySelectorAll('[data-minutes]').forEach(button=>button.addEventListener('click',()=>{if(turboRunning){notify('Pausá la sesión antes de cambiar el tiempo.');return}turboMinutes=Number(button.dataset.minutes);turboRemaining=turboMinutes*60;document.querySelectorAll('[data-minutes]').forEach(item=>item.classList.toggle('selected',item===button));turboStart.textContent='Iniciar sesión';turboState.textContent='LISTO';renderTurboClock()}));
document.querySelectorAll('[data-turbo-game]').forEach(button=>button.addEventListener('click',()=>{selectedTurboGame=button.dataset.turboGame;document.querySelectorAll('[data-turbo-game]').forEach(item=>item.classList.toggle('selected',item===button));notify('Sesión preparada para '+selectedTurboGame+'.')}));
async function setWakeEnabled(enabled){
 if(enabled){
  if(!('wakeLock' in navigator)){notify('Tu navegador no admite mantener la pantalla encendida desde PGH.');return}
  try{wakeLock=await navigator.wakeLock.request('screen');wakeEnabled=true;document.getElementById('wakeTitle').textContent='Pantalla siempre encendida';document.getElementById('wakeStatus').textContent='Activo mientras PGH esté visible';document.getElementById('wakeSwitch').textContent='ON';notify('Pantalla activa mientras PGH esté visible.');wakeLock.addEventListener('release',()=>{wakeLock=null;if(wakeEnabled&&document.visibilityState==='visible'){wakeEnabled=false;document.getElementById('wakeTitle').textContent='Mantener pantalla encendida';document.getElementById('wakeStatus').textContent='Desactivado';document.getElementById('wakeSwitch').textContent='OFF'}})}
  catch(error){wakeEnabled=false;notify('No se pudo activar. Revisá el permiso del navegador.')}
 }else{wakeEnabled=false;releaseWakeLock();document.getElementById('wakeTitle').textContent='Mantener pantalla encendida';document.getElementById('wakeStatus').textContent='Desactivado · mientras PGH esté abierto';document.getElementById('wakeSwitch').textContent='OFF';notify('Pantalla encendida automática desactivada.')}
}
document.getElementById('wakeButton').addEventListener('click',()=>setWakeEnabled(!wakeEnabled));
document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'&&wakeEnabled&&!wakeLock){try{wakeLock=await navigator.wakeLock.request('screen')}catch(error){wakeEnabled=false}}});
renderTurboClock();
