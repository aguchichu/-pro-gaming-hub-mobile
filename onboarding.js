/* PGHM first launch onboarding */
(function(){
 const root=document.getElementById('pghOnboarding');
 if(!root)return;
 const pages=[...root.querySelectorAll('[data-onboard-page]')];
 const dots=[...root.querySelectorAll('.pgh-onboarding-progress i')];
 const next=root.querySelector('#pghOnboardNext');
 const back=root.querySelector('#pghOnboardBack');
 const skip=root.querySelector('#pghOnboardSkip');
 const choices=[...root.querySelectorAll('[data-onboard-game]')];
 let page=0;
 let favorite='Minecraft';
 let finished=false;
 try{finished=localStorage.getItem('pghm_onboarding_v1')==='done'}catch(e){}
 function showPage(index){
  page=Math.max(0,Math.min(index,pages.length-1));
  pages.forEach((item,i)=>item.hidden=i!==page);
  dots.forEach((dot,i)=>dot.classList.toggle('active',i<=page));
  back.hidden=page===0;
  skip.hidden=page===pages.length-1;
  next.textContent=page===pages.length-1?'ENTRAR A PGHM':'CONTINUAR';
 }
 function close(){
  try{localStorage.setItem('pghm_onboarding_v1','done');localStorage.setItem('pghm_favorite_game',favorite)}catch(e){}
  root.classList.remove('is-open');
  root.setAttribute('aria-hidden','true');
  document.body.classList.remove('pgh-onboarding-active');
 }
 choices.forEach(button=>button.addEventListener('click',()=>{
  favorite=button.dataset.onboardGame;
  choices.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
 }));
 next.addEventListener('click',()=>{
  if(page<pages.length-1){showPage(page+1);return}
  close();
 });
 back.addEventListener('click',()=>showPage(page-1));
 skip.addEventListener('click',close);
 if(!finished){
  window.addEventListener('load',()=>setTimeout(()=>{
   root.classList.add('is-open');
   root.setAttribute('aria-hidden','false');
   document.body.classList.add('pgh-onboarding-active');
   showPage(0);
  },650),{once:true});
 }
})();