/* PGH BIG UPDATE 2.0.0 - local-first gamer platform */
(()=>{
 const $=id=>document.getElementById(id);
 const edition=location.pathname.includes('/social/')?'soc':location.pathname.includes('/soldier/')?'sol':'cla';
 const KEY=edition==='cla'?'pgh_bigupdate_v2':'pgh_bigupdate_v2_'+edition;
 const defaults={appName:location.pathname.includes('/social/')?'PGHMsoc':location.pathname.includes('/soldier/')?'PGHMsol':'PGHMcla',reduceMotion:false,showToasts:true,name:'Aguchichu',tag:'PRO PLAYER',xp:0,coins:0,level:1,played:0,missions:{},achievements:[],games:[],newsRead:[],theme:(location.pathname.includes('/social/')?'purple':location.pathname.includes('/soldier/')?'green':'red'),dailyClaim:'',sessions:0};
 let data;
 try{data={...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(e){data={...defaults};}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){toast('No se pudo guardar. Revisá el espacio disponible.');}};
 const toast=msg=>{const el=$('toast');if(el){el.textContent=msg;el.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove('show'),2600);}};
 const today=()=>new Date().toISOString().slice(0,10);
 const levelFor=x=>Math.floor(Math.sqrt(Math.max(0,x)/100))+1;
 const xpForLevel=l=>(l-1)*(l-1)*100;
 function reward(xp,coins,msg){
  const old=data.level;data.xp+=xp;data.coins+=coins;data.level=levelFor(data.xp);save();render();
  toast(msg||('+'+xp+' XP · +'+coins+' monedas'));
  if(data.level>old){data.achievements.push('level-'+data.level);save();toast('¡SUBISTE AL NIVEL '+data.level+'! 🏆');}
 }
 function render(){
  const level=data.level,base=xpForLevel(level),next=xpForLevel(level+1),pct=Math.max(0,Math.min(100,Math.round((data.xp-base)/(next-base)*100)));
  ['heroXP','statXP'].forEach(id=>{if($(id))$(id).textContent=data.xp+' XP';});
  if($('heroLevel'))$('heroLevel').textContent='NIVEL '+level;
  if($('heroCoins'))$('heroCoins').textContent=data.coins.toLocaleString('es-AR');
  if($('heroProgress'))$('heroProgress').style.width=pct+'%';
  if($('heroProgressText'))$('heroProgressText').textContent=pct+'% hacia nivel '+(level+1);
  if($('statLevel'))$('statLevel').textContent=level;
  if($('statCoins'))$('statCoins').textContent=data.coins;
  if($('statAchievements'))$('statAchievements').textContent=data.achievements.length;
  if($('profileName'))$('profileName').textContent=data.name;
  if($('profileTag'))$('profileTag').textContent=data.tag;
  if($('profileAvatar'))$('profileAvatar').textContent=(data.name||'P').slice(0,2).toUpperCase();
  if($('statPlayed'))$('statPlayed').textContent=Math.floor(data.played/60)+' min';
  if($('statSessions'))$('statSessions').textContent=data.sessions;
  if($('missionCount'))$('missionCount').textContent=Object.keys(data.missions).filter(k=>data.missions[k]).length+'/4';
  if($('gameCount'))$('gameCount').textContent=(4+data.games.length)+' JUEGOS';
  if($('customGames'))$('customGames').innerHTML=data.games.map((g,i)=>'<div class="pgh-library-item"><span class="pgh-game-icon">🎮</span><b>'+escapeHTML(g)+'</b><button data-remove-game="'+i+'" aria-label="Quitar '+escapeHTML(g)+'">×</button></div>').join('');
  document.querySelectorAll('[data-remove-game]').forEach(b=>b.onclick=()=>{data.games.splice(Number(b.dataset.removeGame),1);save();render();});
  document.querySelectorAll('[data-mission]').forEach(b=>{const done=!!data.missions[b.dataset.mission];b.closest('.pgh-mission')?.classList.toggle('completed',done);b.disabled=done;b.textContent=done?'COMPLETADA':'RECLAMAR';});
  if($('dailyButton')){$('dailyButton').disabled=data.dailyClaim===today();$('dailyButton').textContent=data.dailyClaim===today()?'RECOMPENSA RECLAMADA':'RECLAMAR +50 XP / +25 🪙';}
  if($('updateVersion'))$('updateVersion').textContent='v'+(window.PGH_APP_VERSION||'2.0.0');
  if($('onlineStatus'))$('onlineStatus').textContent=navigator.onLine?'CONECTADO':'MODO SIN CONEXIÓN';
  if($('newsCount'))$('newsCount').textContent=document.querySelectorAll('.pgh-news-card').length+' NOVEDADES';
  if($('achievementList'))$('achievementList').innerHTML=achievementHTML();
 }
 function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 const achievements=[['first-login','🚀','Primer despegue','Abriste tu centro gamer.'],['level-2','⚡','Subiendo de nivel','Alcanzaste el nivel 2.'],['level-5','🔥','Veterano PGH','Alcanzaste el nivel 5.'],['first-mission','🎯','Misión cumplida','Completaste tu primera misión.'],['collector','🎮','Coleccionista','Agregaste tu primer juego.'],['daily-3','📅','Constancia gamer','Reclamaste tres recompensas diarias.']];
 function achievementHTML(){const earned=new Set(data.achievements);return achievements.map(a=>'<div class="pgh-achievement '+(earned.has(a[0])?'earned':'')+'"><span>'+a[1]+'</span><div><b>'+a[2]+'</b><small>'+a[3]+'</small></div><i>'+(earned.has(a[0])?'DESBLOQUEADO':'BLOQUEADO')+'</i></div>').join('');}
 if(!data.achievements.includes('first-login'))data.achievements.push('first-login');
 const missions=[['daily-open','Entrá a PGH','Abriste la plataforma.','15 XP',15,5],['daily-library','Explorá tu biblioteca','Revisá tus juegos favoritos.','20 XP',20,8],['daily-profile','Personalizá tu perfil','Elegí tu identidad gamer.','25 XP',25,10],['daily-session','Prepará una sesión','Usá el temporizador Game Turbo.','30 XP',30,12]];
 document.querySelectorAll('[data-mission]').forEach(b=>b.onclick=()=>{const id=b.dataset.mission;if(data.missions[id])return;data.missions[id]=true;if(!data.achievements.includes('first-mission'))data.achievements.push('first-mission');reward(25,10,'Misión completada: +25 XP · +10 monedas');});
 if($('dailyButton'))$('dailyButton').onclick=()=>{if(data.dailyClaim===today())return;data.dailyClaim=today();reward(50,25,'¡Recompensa diaria reclamada!');};
 if($('profileForm'))$('profileForm').onsubmit=e=>{e.preventDefault();data.name=$('nameInput').value.trim().slice(0,20)||'Jugador';data.tag=$('tagInput').value.trim().slice(0,24)||'PRO PLAYER';save();render();toast('Perfil actualizado.');};
 if($('nameInput'))$('nameInput').value=data.name;
 if($('tagInput'))$('tagInput').value=data.tag;
 if($('addGameForm'))$('addGameForm').onsubmit=e=>{e.preventDefault();const value=$('newGameInput').value.trim().slice(0,28);if(!value)return;if(data.games.some(g=>g.toLowerCase()===value.toLowerCase())){toast('Ese juego ya está en tu biblioteca.');return;}data.games.push(value);if(!data.achievements.includes('collector'))data.achievements.push('collector');$('newGameInput').value='';save();render();toast('Juego agregado a tu biblioteca.');};
 document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{data.theme=b.dataset.theme;document.documentElement.dataset.pghTheme=data.theme;save();document.querySelectorAll('[data-theme]').forEach(x=>x.classList.toggle('selected',x===b));toast('Tema actualizado.');});
 document.documentElement.dataset.pghTheme=data.theme;
 document.querySelectorAll('[data-theme]').forEach(b=>b.classList.toggle('selected',b.dataset.theme===data.theme));
 if($('musicFile'))$('musicFile').onchange=()=>{const file=$('musicFile').files[0];if(!file)return;const audio=$('musicAudio');if(audio.dataset.objectUrl)URL.revokeObjectURL(audio.dataset.objectUrl);const url=URL.createObjectURL(file);audio.src=url;audio.dataset.objectUrl=url;$('musicName').textContent=file.name;audio.play().catch(()=>toast('Tocá reproducir para iniciar tu música.'));};
 if($('musicPlay'))$('musicPlay').onclick=()=>{const audio=$('musicAudio');if(!audio.src){toast('Primero elegí un archivo de música de tu dispositivo.');return;}if(audio.paused)audio.play().catch(()=>toast('No se pudo reproducir el archivo.'));else audio.pause();};
 if($('musicAudio'))$('musicAudio').onplay=()=>{$('musicPlay').textContent='Pausar';};
 if($('musicAudio'))$('musicAudio').onpause=()=>{$('musicPlay').textContent='Reproducir';};
 if($('updateCheck'))$('updateCheck').onclick=async()=>{const btn=$('updateCheck');btn.disabled=true;btn.textContent='COMPROBANDO...';try{const r=await fetch((location.pathname.includes('/social/')||location.pathname.includes('/soldier/')?'../':'./')+'version.json?ts='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error();const v=await r.json();$('updateLatest').textContent='Última versión publicada: v'+v.version;$('updateNotes').innerHTML=(v.notes||[]).map(n=>'<li>'+escapeHTML(n)+'</li>').join('');toast('Centro de actualizaciones conectado.');}catch(e){toast('No se pudo consultar. Revisá tu conexión.');}finally{btn.disabled=false;btn.textContent='BUSCAR ACTUALIZACIONES';}};
 const news=[
  ['🚀','PGH 2.0 llega con todo','Nueva experiencia gamer: perfil, misiones, logros y biblioteca personal.','ACTUALIZACIÓN'],
  ['🎮','Tu biblioteca, tus reglas','Ahora podés sumar juegos personalizados y tenerlos organizados en un solo lugar.','BIBLIOTECA'],
  ['🏆','Jugá, progresá y desbloqueá','Ganás XP, subís de nivel y reclamás recompensas dentro de PGH.','PROGRESO']
 ];
 if($('newsFeed'))$('newsFeed').innerHTML=news.map(n=>'<article class="pgh-news-card"><span>'+n[0]+'</span><div><small>'+n[3]+'</small><b>'+n[1]+'</b><p>'+n[2]+'</p></div></article>').join('');
 if($('quickNews'))$('quickNews').textContent='BIG UPDATE 2.0 · 10 sistemas gamer';
 window.addEventListener('online',render);window.addEventListener('offline',render);
 window.addEventListener('pgh-session-start',()=>{data.sessions+=1;save();render();});
 // Track active use in one-minute increments while the page is visible.
 setInterval(()=>{if(document.visibilityState==='visible'){data.played+=1;save();if($('statPlayed'))$('statPlayed').textContent=Math.floor(data.played/60)+' min';}},60000);
 if(!data.achievements.includes('level-2')&&data.level>=2)data.achievements.push('level-2');
 if(!data.achievements.includes('level-5')&&data.level>=5)data.achievements.push('level-5');

 // PGH 2.1 navigation and app settings
 function setupNavigation(){
  const main=document.querySelector('main');
  if(!main||document.getElementById('pghTabNav'))return;
  const groups={
   home:['.welcome','.stats','#pghDashboard','#news','#updateCenter'],
   games:['#games','#libraryManager'],
   turbo:['#gameTurbo'],
   progress:['#missions','#achievements','#pghStats'],
   profile:['#profile','#music'],
   settings:['#settings'],
   community:['#community']
  };
  const labels={home:['⌂','Inicio'],games:['🎮','Juegos'],turbo:['⚡','Turbo'],progress:['🏆','Progreso'],profile:['👤','Perfil'],settings:['⚙','Ajustes'],community:['🌐','Comunidad']};
  if(edition==='soc'){groups.creator=['#creatorStudio'];labels.creator=['✍️','Creator'];}
  const pages={};
  Object.keys(groups).forEach(key=>{
   const page=document.createElement('div');page.className='pgh-tab-page';page.dataset.page=key;page.hidden=key!=='home';pages[key]=page;
   groups[key].forEach(selector=>{const node=main.querySelector(selector);if(node)page.appendChild(node);});
   main.appendChild(page);
  });
  main.querySelectorAll('.pgh-quick-grid').forEach(n=>{const section=n.closest('.section');if(section&&!section.id)section.remove();else n.remove();});
  main.querySelectorAll('.tools-panel').forEach(n=>pages.settings.appendChild(n));
  const nav=document.createElement('nav');nav.id='pghTabNav';nav.className='pgh-tab-nav';nav.setAttribute('aria-label','Secciones PGH');
  nav.innerHTML=Object.keys(labels).map(key=>'<button type="button" data-tab="'+key+'" class="'+(key==='home'?'active':'')+'"><span>'+labels[key][0]+'</span><small>'+labels[key][1]+'</small></button>').join('');
  main.parentNode.insertBefore(nav,main);
  function show(key){
   if(!pages[key])return;
   Object.keys(pages).forEach(k=>{pages[k].hidden=k!==key;});
   nav.querySelectorAll('[data-tab]').forEach(b=>{const active=b.dataset.tab===key;b.classList.toggle('active',active);b.setAttribute('aria-current',active?'page':'false');});
   window.scrollTo({top:0,behavior:'smooth'});
  }
  nav.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.tab)));
  const explore=$('exploreButton');if(explore)explore.onclick=()=>show('games');
  const bottom=document.querySelector('.bottom-nav');if(bottom)bottom.style.display='none';
  window.PGH_showTab=show;
 }
 function setupAppSettings(){
  const section=$('settings');if(!section||$('appNameInput'))return;
  const panel=document.createElement('div');panel.className='pgh-settings-extra';
  panel.innerHTML='<div class="pgh-panel-head"><div><p class="eyebrow">IDENTIDAD DE LA APP</p><h3>✏️ Nombre de PGH</h3></div></div><label class="pgh-setting-label" for="appNameInput">Nombre que aparece en la cabecera</label><input id="appNameInput" class="pgh-input" maxlength="24" placeholder="PGH Mobile"><button class="pgh-action" id="saveAppName" style="width:100%;margin-top:9px">GUARDAR NOMBRE</button><p class="pgh-setting-note">El cambio se guarda en este dispositivo. El nombre oficial del acceso instalado puede depender del navegador.</p><div class="pgh-settings-divider"></div><div class="pgh-panel-head"><div><p class="eyebrow">PREFERENCIAS</p><h3>🛠️ Otras configuraciones</h3></div></div><div class="pgh-setting-row"><span><b>Animaciones suaves</b><small>Reducir movimiento en la interfaz</small></span><input type="checkbox" id="reduceMotion"></div><div class="pgh-setting-row"><span><b>Confirmaciones</b><small>Mostrar avisos al guardar cambios</small></span><input type="checkbox" id="showToasts" checked></div><button class="pgh-secondary" id="resetAppSettings" style="width:100%;margin-top:12px">Restablecer configuración de la app</button>';
  section.appendChild(panel);
  const nameInput=$('appNameInput');nameInput.value=data.appName||'PGH Mobile';
  $('saveAppName').onclick=()=>{
   data.appName=(nameInput.value.trim().slice(0,24)||'PGH Mobile');save();applyAppName();
   toast('Nombre de PGH actualizado.');
  };
  const motion=$('reduceMotion');motion.checked=!!data.reduceMotion;
  motion.onchange=()=>{data.reduceMotion=motion.checked;document.documentElement.classList.toggle('pgh-reduce-motion',motion.checked);save();};
  const toasts=$('showToasts');toasts.checked=data.showToasts!==false;
  toasts.onchange=()=>{data.showToasts=toasts.checked;save();toast('Preferencia guardada.');};
  $('resetAppSettings').onclick=()=>{
   data.appName='PGH Mobile';data.theme='red';data.reduceMotion=false;data.showToasts=true;
   nameInput.value=data.appName;motion.checked=false;toasts.checked=true;
   document.documentElement.classList.remove('pgh-reduce-motion');document.documentElement.dataset.pghTheme='red';
   document.querySelectorAll('[data-theme]').forEach(b=>b.classList.toggle('selected',b.dataset.theme==='red'));
   save();applyAppName();toast('Configuración restablecida.');
  };
 }
 function applyAppName(){
  const name=data.appName||'PGH Mobile';
  document.title=name+' | PRO GAMING HUB';
  const brand=document.querySelector('.brand span:nth-child(2)');
  if(brand){brand.textContent=name;const small=document.createElement('small');small.textContent='MOBILE EDITION';brand.appendChild(small);}
  const loading=document.querySelector('.loading-content h1');
  if(loading)loading.textContent=name.toUpperCase();
 }


 // PGHMsoc Creator Studio: local content planner
 function setupCreatorStudio(){
  if(edition!=='soc'||$('creatorStudio'))return;
  const main=document.querySelector('main');if(!main)return;
  const section=document.createElement('section');section.id='creatorStudio';section.className='section pgh-panel pgh-section-anchor';
  section.innerHTML='<div class="pgh-panel-head"><div><p class="eyebrow">PGHMsoc · CREATOR STUDIO</p><h3>✍️ Planificador de contenido</h3></div><span class="pgh-online-pill">MI ESTUDIO</span></div><p class="pgh-community-intro">Organizá ideas, fechas y plataformas en el mismo PGHM que ya usás para jugar.</p><form id="creatorIdeaForm" class="pgh-form"><input id="creatorIdeaTitle" class="pgh-input" maxlength="70" placeholder="Título de la idea o publicación" required><select id="creatorIdeaPlatform" class="pgh-input"><option>YouTube</option><option>YouTube Shorts</option><option>TikTok</option><option>Instagram</option><option>Otra</option></select><input id="creatorIdeaDate" class="pgh-input" type="date"><textarea id="creatorIdeaNotes" class="pgh-input" maxlength="1200" placeholder="Guion, descripción o notas..."></textarea><button class="pgh-action">＋ GUARDAR IDEA</button></form><div class="pgh-creator-list" id="creatorIdeaList"></div><div class="pgh-settings-divider"></div><div class="pgh-panel-head"><div><p class="eyebrow">ACCESO DE CREADOR</p><h3>📡 Tus plataformas</h3></div></div><div class="pgh-community-actions"><button class="pgh-action" type="button" id="creatorYT">▶ YouTube Studio</button><button class="pgh-action" type="button" id="creatorTT">♪ TikTok Studio</button></div><p class="pgh-community-note">Las ideas se guardan en este dispositivo. Las estadísticas privadas y la publicación automática requieren integraciones oficiales y autorización.</p>';
  main.appendChild(section);
  const storageKey='pghmsoc_creator_ideas_v1';let ideas=[];try{ideas=JSON.parse(localStorage.getItem(storageKey)||'[]');if(!Array.isArray(ideas))ideas=[];}catch(e){ideas=[];}
  const esc=s=>escapeHTML(s);
  function renderIdeas(){
   const list=$('creatorIdeaList');
   list.innerHTML=ideas.length?ideas.map((item,i)=>'<article class="pgh-creator-item"><div><b>'+esc(item.title)+'</b><small>'+esc(item.platform)+' · '+esc(item.date||'Sin fecha')+'</small><p>'+esc(item.notes||'Sin notas')+'</p></div><button type="button" data-creator-remove="'+i+'" aria-label="Eliminar idea">×</button></article>').join(''):'<p class="pgh-empty-favorites">Todavía no hay ideas guardadas. ¡Armá la primera!</p>';
   list.querySelectorAll('[data-creator-remove]').forEach(b=>b.onclick=()=>{ideas.splice(Number(b.dataset.creatorRemove),1);saveIdeas();});
  }
  function saveIdeas(){localStorage.setItem(storageKey,JSON.stringify(ideas));renderIdeas();}
  $('creatorIdeaForm').onsubmit=e=>{e.preventDefault();ideas.unshift({title:$('creatorIdeaTitle').value.trim(),platform:$('creatorIdeaPlatform').value,date:$('creatorIdeaDate').value,notes:$('creatorIdeaNotes').value.trim()});saveIdeas();e.target.reset();toast('Idea guardada en Creator Studio.');};
  $('creatorYT').onclick=()=>window.open('https://studio.youtube.com/','_blank','noopener,noreferrer');
  $('creatorTT').onclick=()=>window.open('https://www.tiktok.com/creator-center','_blank','noopener,noreferrer');
  renderIdeas();
 }

 // PGH 2.2 COMMUNITY EXPLORER
 function setupCommunity(){
  const main=document.querySelector('main');if(!main||$('community'))return;
  const section=document.createElement('section');section.id='community';section.className='section pgh-panel pgh-section-anchor';
  section.innerHTML='<div class="pgh-panel-head"><div><p class="eyebrow">CREADORES Y COMUNIDAD</p><h3>🌐 Explorador de canales</h3></div><span class="pgh-online-pill">YOUTUBE + TIKTOK</span></div><p class="pgh-community-intro">Encontrá creadores, explorá contenido gamer y guardá tus canales favoritos.</p><div class="pgh-community-search"><input id="pghCreatorQuery" class="pgh-input" maxlength="80" placeholder="Buscar canal o creador..." aria-label="Buscar canal o creador"><div class="pgh-community-actions"><button class="pgh-action" id="pghSearchYT">▶ Buscar en YouTube</button><button class="pgh-action" id="pghSearchTT">♪ Buscar en TikTok</button></div></div><div class="pgh-community-block"><p class="eyebrow">EXPLORAR POR CATEGORÍA</p><div class="pgh-category-grid">'+['Minecraft','Roblox','Gaming','Humor y memes','Tutoriales','Shorts'].map((c,i)=>'<button type="button" data-pgh-category="'+c+'">'+['⛏️','🧱','🎮','😂','💡','📱'][i]+' '+c+'</button>').join('')+'</div></div><div class="pgh-community-block"><div class="pgh-panel-head"><div><p class="eyebrow">TU COLECCIÓN</p><h3>⭐ Canales favoritos</h3></div><small id="pghFavoriteCount">0 GUARDADOS</small></div><form id="pghFavoriteForm" class="pgh-form"><input id="pghFavoriteName" class="pgh-input" maxlength="40" placeholder="Nombre del canal" required><input id="pghFavoriteUrl" class="pgh-input" type="url" placeholder="URL del canal de YouTube o TikTok" required><button class="pgh-action">＋ GUARDAR CANAL</button></form><div id="pghFavoriteList" class="pgh-favorite-list"></div></div><p class="pgh-community-note">Las búsquedas muestran resultados directamente en YouTube o TikTok. Los favoritos se guardan solo en este dispositivo. PGH no publica ni accede a cuentas sociales.</p>';
  main.appendChild(section);
  const KEY=edition==='cla'?'pgh_community_favorites_v1':'pgh_community_favorites_v1_'+edition;let favorites=[];try{favorites=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(favorites))favorites=[];}catch(e){favorites=[];}
  const query=$('pghCreatorQuery');
  function search(platform,term){const q=(term||query.value||'').trim();if(!q){toast('Escribí qué canal querés encontrar.');query.focus();return;}const url=platform==='youtube'?'https://www.youtube.com/results?search_query='+encodeURIComponent(q)+'&sp=EgIQAg%253D%253D':'https://www.tiktok.com/search/user?q='+encodeURIComponent(q);window.open(url,'_blank','noopener,noreferrer');}
  $('pghSearchYT').onclick=()=>search('youtube');$('pghSearchTT').onclick=()=>search('tiktok');
  query.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();search('youtube');}});
  section.querySelectorAll('[data-pgh-category]').forEach(b=>b.onclick=()=>{query.value=b.dataset.pghCategory;search('youtube',b.dataset.pghCategory);});
  function renderFavorites(){
   $('pghFavoriteCount').textContent=favorites.length+' GUARDADOS';
   $('pghFavoriteList').innerHTML=favorites.length?favorites.map((item,i)=>'<div class="pgh-favorite-item"><span>⭐</span><div><b>'+escapeHTML(item.name)+'</b><small>'+escapeHTML(item.platform)+'</small></div><a href="'+escapeHTML(item.url)+'" target="_blank" rel="noopener noreferrer">ABRIR ↗</a><button type="button" data-pgh-remove="'+i+'" aria-label="Quitar favorito">×</button></div>').join(''):'<p class="pgh-empty-favorites">Todavía no guardaste canales. ¡Agregá el primero!</p>';
   section.querySelectorAll('[data-pgh-remove]').forEach(b=>b.onclick=()=>{favorites.splice(Number(b.dataset.pghRemove),1);localStorage.setItem(KEY,JSON.stringify(favorites));renderFavorites();toast('Canal eliminado de favoritos.');});
  }
  $('pghFavoriteForm').onsubmit=e=>{
   e.preventDefault();const name=$('pghFavoriteName').value.trim();let url=$('pghFavoriteUrl').value.trim();
   try{const parsed=new URL(url);const host=parsed.hostname.toLowerCase().replace(/^www\./,'');if(!['youtube.com','m.youtube.com','youtu.be','tiktok.com','www.tiktok.com','m.tiktok.com'].includes(host)){toast('Solo se permiten enlaces de YouTube o TikTok.');return;}if(!['https:','http:'].includes(parsed.protocol)){toast('Enlace no válido.');return;}url=parsed.href;}catch(e){toast('Pegá un enlace válido del canal.');return;}
   const platform=/tiktok\.com$/i.test(new URL(url).hostname)?'TikTok':'YouTube';
   if(favorites.some(x=>x.url===url)){toast('Ese canal ya está guardado.');return;}
   favorites.unshift({name,url,platform});localStorage.setItem(KEY,JSON.stringify(favorites));$('pghFavoriteName').value='';$('pghFavoriteUrl').value='';renderFavorites();toast('¡Canal guardado en favoritos! ⭐');
  };
  renderFavorites();
 }
 setupCommunity();
 setupCreatorStudio();

 setupNavigation();
 setupAppSettings();
 applyAppName();
 if(data.reduceMotion)document.documentElement.classList.add('pgh-reduce-motion');

 render();
})();