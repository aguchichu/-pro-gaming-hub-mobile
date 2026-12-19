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
