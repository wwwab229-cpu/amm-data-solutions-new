/* Universal Polaroid Gallery — no dependencies */
(function(){
  'use strict';
  const ROOT='[data-amm-gallery]';
  const ICON={prev:'‹',next:'›',close:'×'};
  function initGallery(root){
    if(root.dataset.ammGalleryReady==='true')return;
    root.dataset.ammGalleryReady='true';
    const cards=[...root.querySelectorAll('.amm-gallery__card')];
    if(!cards.length)return;
    const previewCount=Math.max(0,Number.parseInt(root.dataset.previewCount||'4',10)||0);
    const toggle=root.querySelector('.amm-gallery__toggle');
    let active=0,opener=null,previousOverflow='';
    const viewer=document.createElement('div');
    viewer.className='amm-gallery-viewer';
    viewer.hidden=true;
    viewer.setAttribute('role','dialog');
    viewer.setAttribute('aria-modal','true');
    viewer.setAttribute('aria-label','Image gallery viewer');
    viewer.innerHTML='<div class="amm-gallery-viewer__panel" role="document"><span class="amm-gallery-viewer__count" aria-live="polite"></span><button class="amm-gallery-viewer__button amm-gallery-viewer__close" type="button" aria-label="Close image viewer">'+ICON.close+'</button><button class="amm-gallery-viewer__button amm-gallery-viewer__nav amm-gallery-viewer__prev" type="button" aria-label="Previous image">'+ICON.prev+'</button><figure class="amm-gallery-viewer__figure"><img class="amm-gallery-viewer__image" alt=""><figcaption class="amm-gallery-viewer__caption"></figcaption></figure><button class="amm-gallery-viewer__button amm-gallery-viewer__nav amm-gallery-viewer__next" type="button" aria-label="Next image">'+ICON.next+'</button></div>';
    document.body.append(viewer);
    const panel=viewer.querySelector('.amm-gallery-viewer__panel');
    const image=viewer.querySelector('.amm-gallery-viewer__image');
    const caption=viewer.querySelector('.amm-gallery-viewer__caption');
    const count=viewer.querySelector('.amm-gallery-viewer__count');
    const closeButton=viewer.querySelector('.amm-gallery-viewer__close');
    const prevButton=viewer.querySelector('.amm-gallery-viewer__prev');
    const nextButton=viewer.querySelector('.amm-gallery-viewer__next');
    function setImage(index){
      active=(index+cards.length)%cards.length;
      const card=cards[active],thumb=card.querySelector('img');
      image.src=card.dataset.full||card.dataset.src||thumb?.currentSrc||thumb?.src||'';
      image.alt=thumb?.alt||card.getAttribute('aria-label')||'Gallery image';
      caption.textContent=card.dataset.caption||thumb?.alt||'';
      count.textContent=String(active+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
      prevButton.disabled=cards.length<2;nextButton.disabled=cards.length<2;
    }
    function open(index,trigger){
      opener=trigger;setImage(index);viewer.hidden=false;
      previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
      closeButton.focus();
    }
    function close(){
      if(viewer.hidden)return;
      viewer.hidden=true;image.removeAttribute('src');document.body.style.overflow=previousOverflow;
      if(opener&&opener.isConnected)opener.focus();
    }
    cards.forEach((card,index)=>{
      const img=card.querySelector('img'),fallback=card.querySelector('.amm-gallery__fallback');
      if(img){
        const loaded=()=>{img.classList.add('is-loaded');if(fallback)fallback.hidden=true};
        const failed=()=>{img.classList.remove('is-loaded');if(fallback)fallback.hidden=false};
        img.addEventListener('load',loaded);img.addEventListener('error',failed);
        if(img.complete&&img.naturalWidth)loaded();else if(img.complete)failed();
      }
      card.addEventListener('click',()=>open(index,card));
      if(previewCount>0&&index>=previewCount)card.hidden=true;
    });
    if(toggle){
      toggle.hidden=previewCount===0||cards.length<=previewCount;
      toggle.setAttribute('aria-expanded','false');
      toggle.addEventListener('click',()=>{
        const expanded=toggle.getAttribute('aria-expanded')!=='true';
        toggle.setAttribute('aria-expanded',String(expanded));
        cards.forEach((card,index)=>{if(index>=previewCount)card.hidden=!expanded});
        toggle.querySelector('[data-amm-gallery-toggle-label]').textContent=expanded?'Show fewer photos':'Explore all '+cards.length+' photos';
      });
    }
    closeButton.addEventListener('click',close);
    prevButton.addEventListener('click',()=>setImage(active-1));
    nextButton.addEventListener('click',()=>setImage(active+1));
    viewer.addEventListener('click',event=>{if(event.target===viewer)close()});
    viewer.addEventListener('keydown',event=>{
      if(event.key==='Escape'){event.preventDefault();close();return}
      if(event.key==='ArrowLeft'){event.preventDefault();setImage(active-1);return}
      if(event.key==='ArrowRight'){event.preventDefault();setImage(active+1);return}
      if(event.key==='Tab'){
        const focusable=[...panel.querySelectorAll('button:not(:disabled),[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.hidden);
        if(!focusable.length)return;
        const first=focusable[0],last=focusable[focusable.length-1];
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
      }
    });
  }
  function start(){document.querySelectorAll(ROOT).forEach(initGallery)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
