/* AMM service divisions: accessible whole-card interaction and structured service detail dialog. */
(function(){
  const cards=[...document.querySelectorAll('.amm-service-card[data-service-division]')];
  if(!cards.length)return;

  const details={
    "1":{
      kicker:"01 / DIGITAL GROWTH",
      title:"AI-Powered Digital Growth & Internet Presence",
      intro:"Make your business easier to discover and understand across Google and relevant online search surfaces. Work is planned around your market, services, website and measurable search data.",
      scope:[
        "Technical SEO: crawlability, indexing, site structure, metadata and technical issue checks.",
        "Search intent and keyword research to understand what potential customers are looking for.",
        "On-page improvements to service pages, headings, internal links and useful content.",
        "Local visibility support, including Google Business Profile accuracy and optimisation.",
        "AI search readiness through clear answers, structured information and credible page content.",
        "Search performance monitoring using available Google Search Console and analytics data."
      ],
      deliverables:[
        "Website and search visibility audit with prioritised findings.",
        "Agreed technical and on-page SEO improvements.",
        "Keyword and page-targeting recommendations.",
        "Google Business Profile updates where included in scope.",
        "Progress report covering impressions, clicks, queries and page trends."
      ]
    },
    "2":{
      kicker:"02 / BRAND & MARKETING",
      title:"Digital Marketing, Brand & Content Growth",
      intro:"Create consistent brand communication and purposeful campaigns. Creative work and advertising are planned around the audience, offer, platform and campaign objective.",
      scope:[
        "Digital advertising strategy, campaign structure and platform setup support.",
        "Campaign creative concepts, ad visuals and supporting copy.",
        "Social media content design, captions and reusable content formats.",
        "Brand-consistent graphics for promotions, announcements and service education.",
        "Content planning around business priorities, audience questions and platform formats.",
        "Performance review and practical recommendations based on available campaign data."
      ],
      deliverables:[
        "Campaign plan, audience direction and agreed setup.",
        "Approved creative assets and ad variations.",
        "Social content pack with captions and platform-ready formats.",
        "Publishing schedule or management support when included in scope.",
        "Campaign performance summary; advertising spend is separate."
      ]
    },
    "3":{
      kicker:"03 / WEB PLATFORMS",
      title:"Premium Website Development, Management & Monitoring",
      intro:"Build or improve a professional website that explains your business clearly, works across devices and gives visitors a straightforward path to enquire. Existing visual design can be preserved when the brief calls for improvements rather than a redesign.",
      scope:[
        "Website planning, page structure and content organisation.",
        "Responsive development and improvements for mobile, tablet and desktop.",
        "Service pages, contact forms, WhatsApp enquiry paths and agreed integrations.",
        "Technical SEO foundations, metadata, sitemap and structured data where appropriate.",
        "Analytics and conversion-event setup support where access and requirements allow.",
        "Maintenance, monitoring, issue fixes and content updates under an agreed support scope."
      ],
      deliverables:[
        "A developed website or clearly scoped set of improvements.",
        "Responsive page layouts and working enquiry routes.",
        "Configured forms and agreed third-party integrations.",
        "Pre-launch checks for links, usability and key technical requirements.",
        "Handover notes and optional ongoing management plan."
      ]
    },
    "4":{
      kicker:"04 / INTELLIGENT SYSTEMS",
      title:"AI Automation & Intelligent Systems",
      intro:"Reduce repetitive work by connecting suitable tools and introducing practical AI assistance. Each workflow is scoped around real business steps, permissions and appropriate human review.",
      scope:[
        "Workflow discovery to identify repetitive tasks, hand-offs and bottlenecks.",
        "Automation design using supported apps, triggers and integrations.",
        "AI chatbots and intelligent agents for defined customer or team use cases.",
        "Knowledge and response flows based on approved business information.",
        "Human approval steps for sensitive actions, customer commitments or exceptions.",
        "Testing, error handling, monitoring and documentation for agreed workflows."
      ],
      deliverables:[
        "Workflow map and agreed automation specification.",
        "Configured automation scenarios and connected app steps.",
        "Chatbot or assistant setup with approved knowledge and response boundaries.",
        "Test results, exception handling and handover documentation.",
        "Optional monitoring and improvement support under an agreed plan."
      ]
    },
    "5":{
      kicker:"05 / DATA & INTELLIGENCE",
      title:"Data Management & Business Intelligence",
      intro:"Turn scattered business information into organised, consistent and usable records. Data work is handled with attention to structure, accuracy, clear definitions and the intended business use.",
      scope:[
        "Data entry, spreadsheet organisation and record standardisation.",
        "Cleanup of duplicates, inconsistent formats and common data-quality issues.",
        "Structured tables, templates and repeatable data-handling workflows.",
        "Data summaries, operational reports and management-ready views.",
        "Dashboard preparation and visual reporting based on available datasets.",
        "Documentation of fields, assumptions, checks and handover requirements."
      ],
      deliverables:[
        "Cleaned and structured spreadsheet or dataset.",
        "Reusable data-entry templates and organised records.",
        "Summary reports and agreed dashboard views.",
        "Data-quality notes and documented checks.",
        "Handover files and guidance for ongoing use."
      ]
    }
  };

  const dialog=document.createElement('dialog');
  dialog.className='amm-service-dialog';
  dialog.id='amm-service-dialog';
  dialog.setAttribute('aria-labelledby','amm-service-dialog-title');
  dialog.innerHTML='<div class="amm-service-dialog-inner"><button type="button" class="amm-service-dialog-close" aria-label="Close service details">×</button><p class="amm-service-dialog-kicker"></p><h2 id="amm-service-dialog-title"></h2><p class="amm-service-dialog-intro"></p><section class="amm-service-dialog-section"><h3 class="amm-service-dialog-subhead">What we can work on</h3><ul class="amm-service-dialog-list"></ul></section><section class="amm-service-dialog-section amm-service-dialog-deliverables-section"><h3 class="amm-service-dialog-subhead">Typical deliverables</h3><ul class="amm-service-dialog-list amm-service-dialog-deliverables"></ul></section><section class="amm-service-dialog-offers"><h3 class="amm-service-dialog-subhead">Focused services in this division</h3><div class="amm-service-dialog-links"></div></section><a class="amm-service-dialog-contact" href="#contact">Discuss your requirements <span aria-hidden="true">↗</span></a></div>';
  document.body.appendChild(dialog);

  const $=selector=>dialog.querySelector(selector);
  let lastCard=null;

  function fillList(target,items){
    const list=$(target);
    list.replaceChildren();
    items.forEach(item=>{
      const li=document.createElement('li');
      li.textContent=item;
      list.appendChild(li);
    });
  }

  function open(card){
    const data=details[card.dataset.serviceDivision];
    if(!data)return;
    lastCard=card;
    $('.amm-service-dialog-kicker').textContent=data.kicker;
    $('#amm-service-dialog-title').textContent=data.title;
    $('.amm-service-dialog-intro').textContent=data.intro;
    fillList('.amm-service-dialog-list:not(.amm-service-dialog-deliverables)',data.scope);
    fillList('.amm-service-dialog-deliverables',data.deliverables);

    const links=$('.amm-service-dialog-links');
    links.replaceChildren();
    [...card.querySelectorAll('a[href]')].forEach(source=>{
      const link=document.createElement('a');
      link.href=source.getAttribute('href');
      link.textContent=source.textContent.replace(/↗/g,'').trim();
      link.className='amm-service-dialog-offer-link';
      links.appendChild(link);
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

    const openButton=card.querySelector('.amm-service-open');
    if(openButton){
      openButton.type='button';
      openButton.setAttribute('aria-haspopup','dialog');
      openButton.setAttribute('aria-controls',dialog.id);
      openButton.setAttribute('aria-label','Open details for '+heading);
      openButton.addEventListener('click',()=>open(card));
    }

    card.addEventListener('click',event=>{
      if(event.target.closest('a,button'))return;
      open(card);
    });
    card.addEventListener('keydown',event=>{
      if(event.target!==card||(event.key!=='Enter'&&event.key!==' '))return;
      event.preventDefault();
      open(card);
    });
  });

  $('.amm-service-dialog-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{
    if(lastCard){lastCard.focus();lastCard=null;}
  });
  dialog.addEventListener('cancel',()=>{
    if(lastCard){
      const card=lastCard;
      setTimeout(()=>card.focus(),0);
      lastCard=null;
    }
  });
})();