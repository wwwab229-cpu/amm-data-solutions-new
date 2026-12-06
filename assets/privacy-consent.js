(function(){
  'use strict';
  var KEY='amm_cookie_consent_v1';
  var GA_ID='G-SEG13E86Z2';
  var CLARITY_ID='z5omvvcz16';
  var loaded=false;
  function readChoice(){
    try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch(_){return null;}
  }
  function loadAnalytics(){
    if(loaded)return;
    loaded=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
    window.gtag('js',new Date());
    window.gtag('config',GA_ID,{anonymize_ip:true});
    var ga=document.createElement('script');
    ga.async=true;ga.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
    document.head.appendChild(ga);
    (function(c,l,a,r,i,t,y){
      c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments);};
      t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window,document,'clarity','script',CLARITY_ID);
  }
  function saveChoice(analytics){
    var choice={essential:true,analytics:!!analytics,updatedAt:new Date().toISOString()};
    try{localStorage.setItem(KEY,JSON.stringify(choice));}catch(_){}
    if(choice.analytics)loadAnalytics();
    hideBanner();
  }
  var banner;
  function hideBanner(){if(banner)banner.hidden=true;}
  function showBanner(){
    if(!banner)return;
    banner.hidden=false;
    var accept=banner.querySelector('[data-amm-cookie-accept]');
    if(accept)accept.focus({preventScroll:true});
  }
  function createBanner(){
    if(document.getElementById('amm-cookie-banner'))return;
    banner=document.createElement('section');
    banner.id='amm-cookie-banner';
    banner.className='amm-cookie-banner';
    banner.setAttribute('role','dialog');
    banner.setAttribute('aria-labelledby','amm-cookie-title');
    banner.setAttribute('aria-describedby','amm-cookie-copy');
    banner.hidden=true;
    banner.innerHTML='<h2 class="amm-cookie-title" id="amm-cookie-title">Your privacy choices</h2><p class="amm-cookie-copy" id="amm-cookie-copy">Essential storage supports core website functions. With your permission, Google Analytics and Microsoft Clarity help us understand website usage and improve the experience. <a href="/privacy.html">Read our Privacy Policy</a>.</p><div class="amm-cookie-actions"><button type="button" class="amm-cookie-accept" data-amm-cookie-accept>Accept analytics</button><button type="button" data-amm-cookie-essential>Essential only</button></div>';
    document.body.appendChild(banner);
    banner.querySelector('[data-amm-cookie-accept]').addEventListener('click',function(){saveChoice(true);});
    banner.querySelector('[data-amm-cookie-essential]').addEventListener('click',function(){saveChoice(false);});
  }
  function init(){
    createBanner();
    var choice=readChoice();
    if(choice&&choice.analytics===true)loadAnalytics();
    if(!choice)showBanner();
    document.querySelectorAll('[data-amm-cookie-settings]').forEach(function(button){
      button.addEventListener('click',function(){showBanner();});
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();