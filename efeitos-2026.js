'use strict';
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const cleanups = [];
  function configure() {
    cleanups.splice(0).forEach(clean => clean());
    if (motion.matches || !pointer.matches) return;
    document.querySelectorAll('.live-photo, .featured-card > a, .gallery > a, .event-photos figure > a').forEach(element => {
      let bounds, frame = 0, nextX = 0, nextY = 0;
      const paint = () => {
        frame = 0;
        element.style.setProperty('--tilt-x', `${nextX.toFixed(2)}deg`);
        element.style.setProperty('--tilt-y', `${nextY.toFixed(2)}deg`);
      };
      const enter = () => { bounds = element.getBoundingClientRect(); element.classList.add('has-tilt'); };
      const move = event => {
        if (!bounds || event.pointerType !== 'mouse') return;
        nextX = -((event.clientY - bounds.top) / bounds.height - .5) * 4;
        nextY = ((event.clientX - bounds.left) / bounds.width - .5) * 5;
        if (!frame) frame = requestAnimationFrame(paint);
      };
      const leave = () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0; bounds = null;
        element.style.removeProperty('--tilt-x'); element.style.removeProperty('--tilt-y');
        element.classList.remove('has-tilt');
      };
      element.classList.add('supports-tilt');
      element.addEventListener('pointerenter', enter);
      element.addEventListener('pointermove', move);
      element.addEventListener('pointerleave', leave);
      element.addEventListener('pointercancel', leave);
      window.addEventListener('blur', leave);
      window.addEventListener('resize', leave);
      cleanups.push(() => {
        leave(); element.classList.remove('supports-tilt');
        element.removeEventListener('pointerenter', enter);
        element.removeEventListener('pointermove', move);
        element.removeEventListener('pointerleave', leave);
        element.removeEventListener('pointercancel', leave);
        window.removeEventListener('blur', leave);
        window.removeEventListener('resize', leave);
      });
    });
  }
  motion.addEventListener('change', configure);
  pointer.addEventListener('change', configure);
  configure();
})();

/* Microinterações progressivas. A navegação e o conteúdo continuam utilizáveis sem JS. */
(() => {
 'use strict';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const actions=[...document.querySelectorAll('.eb-promo-cta,.hero-action .btn,.quote-form button[type="submit"],.event-desktop-nav .btn,.wa')];
 for(const el of actions){
  el.addEventListener('pointerdown',()=>{if(motion.matches)return;el.classList.remove('eb-elastic');void el.offsetWidth;el.classList.add('eb-elastic');});
  el.addEventListener('animationend',e=>{if(e.animationName==='eb-elastic')el.classList.remove('eb-elastic');});
  if(el.matches('.eb-promo-cta,.hero-action .btn,.event-desktop-nav .btn')){
   el.classList.add('eb-magnetic');
   let rect;
   const reset=()=>{rect=null;el.style.removeProperty('--eb-mx');el.style.removeProperty('--eb-my');};
   el.addEventListener('pointerenter',e=>{if(!motion.matches&&fine.matches&&e.pointerType==='mouse')rect=el.getBoundingClientRect();});
   el.addEventListener('pointermove',e=>{if(!rect||motion.matches||!fine.matches)return;el.style.setProperty('--eb-mx',Math.max(-5,Math.min(5,(e.clientX-rect.left-rect.width/2)*.10))+'px');el.style.setProperty('--eb-my',Math.max(-4,Math.min(4,(e.clientY-rect.top-rect.height/2)*.12))+'px');});
   for(const evt of ['pointerleave','pointercancel','blur'])el.addEventListener(evt,reset);
   window.addEventListener('blur',reset);motion.addEventListener('change',reset);fine.addEventListener('change',reset);
  }
 }
 if('IntersectionObserver'in window){
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);if(!motion.matches)entry.target.classList.add('eb-scroll-in');}},{threshold:.08});
  document.querySelectorAll('.service-heading,.service-rows>a,.featured-copy,.timeline-title,.event-heading,.story-card,.item__texto,.chapter-copy,.event-faq-intro').forEach(el=>observer.observe(el));
  const counts=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(!entry.isIntersecting)return;counts.unobserve(entry.target);const el=entry.target,end=Number(el.textContent.trim());if(motion.matches||!Number.isFinite(end))return;const start=performance.now();function step(now){if(motion.matches){el.textContent=end;return;}const t=Math.min(1,(now-start)/600);el.textContent=String(Math.round(end*(1-Math.pow(1-t,3))));if(t<1)requestAnimationFrame(step);}requestAnimationFrame(step);});});
  document.querySelectorAll('[data-eb-count],.abertura__total strong').forEach(el=>counts.observe(el));
 }
 document.querySelectorAll('.gallery img,.event-photos img,.item__img img').forEach(img=>{if(!img.complete)img.addEventListener('load',()=>{if(!motion.matches)img.classList.add('eb-image-in');},{once:true});});
 for(const nav of document.querySelectorAll('.year-nav,.certificate-years')){
  const links=[...nav.querySelectorAll('a[href^="#"]')].filter(a=>document.getElementById(a.hash.slice(1)));if(!links.length)continue;
  nav.classList.add('eb-year-enhanced');const marker=document.createElement('span');marker.className='eb-year-marker';marker.setAttribute('aria-hidden','true');nav.append(marker);
  let active;
  function select(a){if(!a)return;active=a;links.forEach(l=>{if(l===a)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current');});marker.style.width=a.offsetWidth+'px';marker.style.height=a.offsetHeight+'px';marker.style.transform='translate('+a.offsetLeft+'px,'+a.offsetTop+'px)';marker.style.opacity='1';}
  links.forEach(a=>a.addEventListener('click',()=>select(a)));
  window.addEventListener('hashchange',()=>{const a=links.find(l=>l.hash===location.hash);if(a)select(a);});
  window.addEventListener('resize',()=>select(active));select(links.find(l=>l.hash===location.hash)||links[0]);
 }
 if(typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return;
 const groups=[...document.querySelectorAll('.page-trabalhos .timeline-event,.page-trabalhos .event-feature')];
 if(!groups.length)return;
 const dialog=document.createElement('dialog');dialog.className='eb-photo-dialog';dialog.setAttribute('aria-label','Galeria de fotos ampliada');
 dialog.innerHTML='<figure><img alt=""><figcaption></figcaption></figure><div class="eb-photo-controls"><button type="button" data-prev aria-label="Foto anterior">‹</button><button type="button" data-close>Fechar</button><button type="button" data-next aria-label="Próxima foto">›</button></div><p class="eb-photo-index" aria-live="polite"></p>';
 document.body.append(dialog);const img=dialog.querySelector('img'),cap=dialog.querySelector('figcaption'),idx=dialog.querySelector('.eb-photo-index'),prev=dialog.querySelector('[data-prev]'),next=dialog.querySelector('[data-next]'),close=dialog.querySelector('[data-close]');let list=[],current=0,trigger;
 function show(i){current=(i+list.length)%list.length;const link=list[current],thumb=link.querySelector('img');img.src=link.href;img.alt=thumb.alt||'Registro do evento';cap.textContent=thumb.alt||'';idx.textContent=(current+1)+' / '+list.length;prev.hidden=next.hidden=list.length<2;if(!motion.matches){img.classList.remove('eb-image-in');void img.offsetWidth;img.classList.add('eb-image-in');}}
 groups.forEach(group=>{const links=[...group.querySelectorAll('.gallery a[href],.event-photos a[href]')].filter(a=>a.querySelector('img')&&/\.(?:webp|jpe?g|png|avif)(?:[?#].*)?$/i.test(a.href));links.forEach((a,i)=>a.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;try{dialog.showModal();}catch{return;}e.preventDefault();trigger=a;list=links;show(i);close.focus();}));});
 prev.addEventListener('click',()=>show(current-1));next.addEventListener('click',()=>show(current+1));close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(current+(e.key==='ArrowLeft'?-1:1));}});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{img.removeAttribute('src');if(trigger)trigger.focus();});
})();
