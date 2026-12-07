/* Cinema experience: progressive enhancement; no external dependencies. */
(()=>{
 const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)], reduce=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(pointer:fine)');
 const intro=q('#cinemaIntro'), curtain=q('#routeCurtain'), video=q('#campaignVideo'), filmPlay=q('#filmPlay'), hero=q('.hero');
 // Crossfade the opening title over the live storefront. Keep the overlay mounted
 // until its opacity transition actually finishes, even when the intro is skipped.
 const skipIntro=q('#skipIntro');
 let introTimer, introEnd, introRunning=false, introLeaving=false, restoreFocus=false;
 function finishIntro(){
  if(!introRunning&&!introLeaving)return;
  clearTimeout(introTimer);clearTimeout(introEnd);
  introRunning=false;introLeaving=false;intro.hidden=true;intro.inert=true;
  intro.classList.remove('leaving');document.body.classList.remove('intro-playing','intro-revealing');
  if(restoreFocus){q('.wordmark').focus({preventScroll:true});restoreFocus=false}
 }
 function dismissIntro(){
  if(!introRunning||introLeaving)return;
  restoreFocus=intro.contains(document.activeElement);
  clearTimeout(introTimer);
  if(reduce.matches){finishIntro();return}
  introLeaving=true;intro.classList.add('leaving');document.body.classList.add('intro-revealing');
  if(restoreFocus)skipIntro.blur();
  // Only a fallback; transitionend normally removes the fully transparent layer.
  introEnd=setTimeout(finishIntro,1700);
 }
 intro.addEventListener('transitionend',e=>{if(introLeaving&&e.target===intro&&e.propertyName==='opacity')finishIntro()});
 let seen=false;try{seen=sessionStorage.getItem('seranne-intro-v4')==='1';sessionStorage.setItem('seranne-intro-v4','1')}catch{};
 if(!reduce.matches&&!seen){
  intro.hidden=false;intro.inert=false;introRunning=true;document.body.classList.add('intro-playing');
  introTimer=setTimeout(dismissIntro,2400);skipIntro.onclick=dismissIntro;
  document.addEventListener('keydown',e=>{if(e.key==='Escape')dismissIntro()});
 }
 reduce.addEventListener?.('change',()=>{if(reduce.matches&&(introRunning||introLeaving))finishIntro()});
 const routes={home:null,collection:'#collection',lookbook:'#lookbook',journal:'#journal',about:'#about',campaign:'#campaign'};let route='home',timer,phaseTimer;const names={home:'HOME',collection:'COLLECTION / 02',campaign:'CAMPAIGN / 03',lookbook:'LOOKBOOK / 04',journal:'JOURNAL / 05',about:'ABOUT / 06'};const decode=()=>{const h=location.hash.match(/^#\/([a-z]+)$/);return h&&Object.hasOwn(routes,h[1])?h[1]:'home'};
 function apply(next){route=next;document.body.dataset.route=route;const isHome=route==='home';qa('main > section, main > .kinetic-band').forEach(el=>{el.hidden=!isHome&&el!==q(routes[route])});q('#routeBack').hidden=isHome;q('#routeName').textContent=names[route];qa('.nav a').forEach(a=>{if(a.hash==='#/'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});if(route!=='campaign'&&!isHome)video.pause();window.scrollTo({top:0,behavior:'instant'});dispatchEvent(new Event('resize'));document.title=(isHome?'Objects of Quiet':names[route].split(' / ')[0])+' — SÉRANNE';}
 function switchRoute(next,animate=true){clearTimeout(timer);clearTimeout(phaseTimer);curtain.className='';if(route===next&&document.body.dataset.route){if(next==='home')window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});return}if(!animate||reduce.matches){apply(next);return}curtain.className='cover';timer=setTimeout(()=>{apply(next);curtain.className='uncover';phaseTimer=setTimeout(()=>curtain.className='',500)},340)}
 function navigate(next){if(location.hash!=='#/'+next){try{history.pushState(null,'','#/'+next)}catch{location.hash='/'+next}}switchRoute(next)}
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#/"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const next=a.getAttribute('href').slice(2);if(!Object.hasOwn(routes,next))return;e.preventDefault();navigate(next)});addEventListener('hashchange',()=>switchRoute(decode()));addEventListener('popstate',()=>switchRoute(decode()));q('#heroFilm').onclick=()=>navigate('campaign');apply(decode());
 function pointerReset(){['--pointer-x','--pointer-y','--pointer-r','--type-x','--type-y'].forEach(k=>hero.style.removeProperty(k))}hero.addEventListener('pointermove',e=>{if(reduce.matches||!fine.matches||e.pointerType!=='mouse')return;const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;hero.style.setProperty('--pointer-x',`${x*24}px`);hero.style.setProperty('--pointer-y',`${y*18}px`);hero.style.setProperty('--pointer-r',`${x*3}deg`);hero.style.setProperty('--type-x',`${x*-14}px`);hero.style.setProperty('--type-y',`${y*-10}px`)});hero.addEventListener('pointerleave',pointerReset);reduce.addEventListener?.('change',pointerReset);
 filmPlay.onclick=()=>{filmPlay.hidden=true;video.play().catch(()=>{filmPlay.hidden=false})};video.addEventListener('play',()=>filmPlay.hidden=true);video.addEventListener('ended',()=>filmPlay.hidden=false);video.addEventListener('error',()=>{filmPlay.hidden=true;video.controls=true});
 function angle(i){if(!activeProduct)return;currentAngle=(i+3)%3;const img=q('#galleryImage'), photo=q('.detail-photo'),z=q('#detailZoom');img.src='assets/'+activeProduct.id+'-'+['large','angle','detail'][currentAngle]+'.webp';img.alt=loc(activeProduct.name)+' — '+t(['frontView','angleView','detailView'][currentAngle]);q('#galleryLabel').textContent='SÉRANNE / 0'+(currentAngle+1)+' — '+activeProduct.id.toUpperCase();photo.classList.remove('zoomed');z.setAttribute('aria-pressed','false');z.setAttribute('aria-label',t('zoom'));z.textContent='＋';qa('[data-angle]').forEach(b=>{const on=Number(b.dataset.angle)===currentAngle;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});img.classList.remove('gallery-photo-change');void img.offsetWidth;img.classList.add('gallery-photo-change')}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-angle],[data-angle-step]');if(!b)return;angle(b.dataset.angle!==undefined?Number(b.dataset.angle):currentAngle+Number(b.dataset.angleStep))});
 let x0=null;const detail=q('#detail');detail.addEventListener('touchstart',e=>{if(e.target.closest('.detail-photo')&&!e.target.closest('button'))x0=e.touches[0].clientX},{passive:true});detail.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>60)angle(currentAngle+(dx<0?1:-1))},{passive:true});
})();
