/* AMM service divisions: accessible, whole-card interaction and service detail dialog. */
(function(){
  const cards=[...document.querySelectorAll('.amm-service-card[data-service-division]')];
  if(!cards.length)return;
  const details={
    "1":{kicker:"01 / DIGITAL GROWTH",title:"AI-Powered Digital Growth & Internet Presence",intro:"Help customers discover and understand your business across search and relevant online surfaces.",items:["Technical SEO foundations, page structure and search indexing checks","Local search visibility and Google Business Profile support","Clear service information and on-page content improvements","Search performance monitoring and practical next-step recommendations"]},
    "2":{kicker:"02 / BRAND & MARKETING",title:"Digital Marketing, Brand & Content Growth",intro:"Bring your brand communication, creative content and advertising activity into a clear, consistent plan.",items:["Digital advertising planning and campaign setup support","Creative design for digital campaigns and brand communication","Social media content, visual assets and reusable creative formats","Performance review and recommendations based on available data"]},
    "3":{kicker:"03 / WEB PLATFORMS",title:"Premium Website Development, Management & Monitoring",intro:"Build or improve a website that explains your offer clearly, works across devices and supports customer enquiries.",items:["Responsive business website development and page structure","Existing website improvements without unnecessary redesign","Forms, enquiry paths and agreed integrations","Technical checks, analytics setup support and ongoing maintenance options"]},
    "4":{kicker:"04 / INTELLIGENT SYSTEMS",title:"AI Automation & Intelligent Systems",intro:"Connect tools and automate suitable repetitive workflows while keeping important business decisions under human control.",items:["Workflow mapping and practical automation design","AI chatbots and intelligent assistants for defined use cases","App and data integrations where supported","Testing, approval steps, monitoring and handover documentation"]},
    "5":{kicker:"05 / DATA & INTELLIGENCE",title:"Data Management & Business Intelligence",intro:"Make business information more organised, consistent and useful for everyday decisions.",items:["Spreadsheet cleanup, structuring and data organisation","Data entry and routine data-handling workflows","Business reports, summaries and dashboard preparation","Data-quality checks and structured information handover"]}
  };
  const dialog=document.createElement('dialog');
  dialog.className='amm-service-dialog';
  dialog.id='amm-service-dialog';
  dialog.setAttribute('aria-labelledby','amm-service-dialog-title');
  dialog.innerHTML='<div class="amm-service-dialog-inner"><button type="button" class="amm-service-dialog-close" aria-label="Close service details">×</button><p class="amm-service-dialog-kicker"></p><h2 id="amm-service-dialog-title"></h2><p class="amm-service-dialog-intro"></p><h3 class="amm-service-dialog-subhead">What this division can include</h3><ul class="amm-service-dialog-list"></ul><div class="amm-service-dialog-offers"><h3 class="amm-service-dialog-subhead">Focused services</h3><div class="amm-service-dialog-links"></div></div><a class="amm-service-dialog-contact" href="#contact">Discuss your requirements <span aria-hidden="true">↗</span></a></div>';
  document.body.appendChild(dialog);
  const $=selector=>dialog.querySelector(selector);
  let lastCard=null;
  function open(card){
    const data=details[card.dataset.serviceDivision];if(!data)return;
    lastCard=card;
    $('.amm-service-dialog-kicker').textContent=data.kicker;
    $('#amm-service-dialog-title').textContent=data.title;
    $('.amm-service-dialog-intro').textContent=data.intro;
    const list=$('.amm-service-dialog-list');list.replaceChildren();
    data.items.forEach(item=>{const li=document.createElement('li');li.textContent=item;list.appendChild(li);});
    const links=$('.amm-service-dialog-links');links.replaceChildren();
    [...card.querySelectorAll('a[href]')].forEach(source=>{
      const link=document.createElement('a');link.href=source.getAttribute('href');link.textContent=source.textContent.replace(/↗/g,'').trim();link.className='amm-service-dialog-offer-link';links.appendChild(link);
    });
    $('.amm-service-dialog-offers').hidden=!links.children.length;
    if(typeof dialog.showModal==='function')dialog.showModal();
    else dialog.setAttribute('open','');
    $('.amm-service-dialog-close').focus();
  }
  cards.forEach(card=>{
    const heading=card.querySelector('h3')?.textContent?.trim()||'service division';
    card.classList.add('amm-service-card-interactive');
    card.tabIndex=0;
    card.setAttribute('aria-label','Explore '+heading+'. Activate to view service details.');
    card.addEventListener('click',event=>{
      if(event.target.closest('a,button'))return;
      open(card);
    });
    card.addEventListener('keydown',event=>{
      if(event.target!==card||event.key!=='Enter'&&event.key!==' ')return;
      event.preventDefault();open(card);
    });
  });
  $('.amm-service-dialog-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{if(lastCard){lastCard.focus();lastCard=null;}});
  dialog.addEventListener('cancel',()=>{if(lastCard){const card=lastCard;setTimeout(()=>card.focus(),0);lastCard=null;}});
})();