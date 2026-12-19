const toast = document.getElementById('toast');
let toastTimer;
function notify(message){toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2600)}
document.querySelectorAll('[data-game]').forEach(card=>card.addEventListener('click',()=>notify(card.dataset.game+' estará disponible en PGH Mobile próximamente.')));
document.getElementById('exploreButton').addEventListener('click',()=>document.getElementById('games').scrollIntoView({behavior:'smooth'}));
document.getElementById('profileButton').addEventListener('click',()=>notify('El perfil y el inicio de sesión se conectarán en una próxima etapa.'));
let installPrompt;
const installButton=document.getElementById('installButton');
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;installButton.hidden=false});
installButton.addEventListener('click',async()=>{if(!installPrompt){notify('En Chrome: menú ⋮ → Añadir a pantalla de inicio.');return}installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;installButton.hidden=true});
if('serviceWorker' in navigator && location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
window.addEventListener('appinstalled',()=>notify('¡PGH Mobile se instaló correctamente!'));

 
// PGH GAME TURBO
let turboMinutes=25,turboRemaining=1500,turboInterval=null,turboRunning=false,selectedTurboGame='Roblox',wakeLock=null,wakeEnabled=false;
const turboClock=document.getElementById('turboClock'),turboState=document.getElementById('turboState'),turboStart=document.getElementById('turboStart');
function renderTurboClock(){turboClock.textContent=Math.floor(turboRemaining/60).toString().padStart(2,'0')+':'+(turboRemaining%60).toString().padStart(2,'0')}
function stopTurboTimer(){if(turboInterval)clearInterval(turboInterval);turboInterval=null;turboRunning=false;turboStart.textContent='Continuar sesión';turboState.textContent='PAUSADO'}
function releaseWakeLock(){if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null}}
turboStart.addEventListener('click',()=>{
 if(turboRunning){stopTurboTimer();return}
 if(turboRemaining<=0)turboRemaining=turboMinutes*60;
 turboRunning=true;turboStart.textContent='Pausar sesión';turboState.textContent='EN CURSO';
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
