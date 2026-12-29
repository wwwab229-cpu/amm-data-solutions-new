(function () {
  var DATA_URL = '/assets/clients/clients.json?v=meer-2';
  var cache = null;

  var css = [
    '.amm-pf-overlay{position:fixed;top:0;right:0;bottom:0;left:0;height:100%;z-index:2147483647;background:rgba(17,17,17,.45);display:flex;align-items:center;justify-content:center;padding:16px}',
    '.amm-pf-glass{position:relative;width:min(640px,100%);max-height:90vh;overflow:auto;border-radius:20px;padding:28px;background:rgba(255,255,255,.22);-webkit-backdrop-filter:blur(18px) saturate(140%);backdrop-filter:blur(18px) saturate(140%);border:1px solid rgba(255,255,255,.45);box-shadow:0 20px 60px rgba(0,0,0,.25);color:#111}',
    '@media (max-width:767px){.amm-pf-overlay{align-items:flex-end;padding:0}.amm-pf-glass{width:100%;max-width:none;max-height:calc(100vh - 170px);border-radius:22px 22px 0 0;padding:24px 20px calc(24px + env(safe-area-inset-bottom,0px))}}',
    '.amm-pf-close{position:absolute;top:12px;right:12px;border:0;background:rgba(255,255,255,.7);border-radius:999px;width:36px;height:36px;font-size:20px;cursor:pointer;color:#111}',
    '.amm-pf-glass h3{margin:0 0 4px;font-size:1.5rem;padding-right:40px}',
    '.amm-pf-svc{font-size:.9rem;font-weight:600;color:#5B2EE8;margin:0 0 12px}',
    '.amm-pf-glass p{line-height:1.6;margin:0 0 12px}',
    '.amm-pf-glass ul{padding-left:20px;line-height:1.7;margin:0 0 12px}',
    '.amm-pf-gal{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}',
    '.amm-pf-cap{font-size:.88rem;font-weight:600;color:#111;margin:6px 2px 0;line-height:1.35}',
    '.amm-pf-slot{display:flex;align-items:center;justify-content:center;text-align:center;aspect-ratio:4/3;border-radius:10px;border:1.5px dashed rgba(91,46,232,.55);background:rgba(255,255,255,.35);color:#5B2EE8;font-size:.85rem;font-weight:600;padding:8px}',
    '.amm-pf-gal img{width:100%;height:auto;border-radius:10px;border:1px solid rgba(255,255,255,.6)}'
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function getData() {
    if (cache) return Promise.resolve(cache);
    return fetch(DATA_URL, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('load'); return r.json(); })
      .then(function (d) { cache = d.clients || []; return cache; });
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function close() {
    var o = document.getElementById('amm-pf-overlay');
    if (o) o.parentNode.removeChild(o);
    document.removeEventListener('keydown', onKey);
    document.body.style.overflow = '';
  }

  function onKey(e) { if (e.key === 'Escape') close(); }

  function open(c) {
    close();
    var overlay = el('div', 'amm-pf-overlay');
    overlay.id = 'amm-pf-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', c.name + ' details');
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });

    var glass = el('div', 'amm-pf-glass');
    var x = el('button', 'amm-pf-close', '\u00d7');
    x.type = 'button';
    x.setAttribute('aria-label', 'Close');
    x.addEventListener('click', close);
    glass.appendChild(x);

    glass.appendChild(el('h3', '', c.name));
    var sub = [c.services, c.category].filter(Boolean).join(' \u00b7 ');
    if (sub) glass.appendChild(el('p', 'amm-pf-svc', sub));
    if (c.description) glass.appendChild(el('p', '', c.description));

    if (Array.isArray(c.highlights) && c.highlights.length) {
      glass.appendChild(el('strong', '', 'What we delivered'));
      var hl = el('ul');
      c.highlights.forEach(function (h) { hl.appendChild(el('li', '', h)); });
      glass.appendChild(hl);
    }
    if (Array.isArray(c.results) && c.results.length) {
      glass.appendChild(el('strong', '', 'Results'));
      var rl = el('ul');
      c.results.forEach(function (r) { rl.appendChild(el('li', '', r)); });
      glass.appendChild(rl);
    }
    var items = Array.isArray(c.gallery) ? c.gallery : [];
    var slots = Math.max(parseInt(c.gallerySlots, 10) || 0, items.length);
    if (slots > 0) {
      var gal = el('div', 'amm-pf-gal');
      for (var i = 0; i < slots; i++) {
        var it = items[i];
        var src = it ? (typeof it === 'string' ? it : it.src) : '';
        var ttl = (it && typeof it === 'object' && it.title) ? it.title : '';
        var fig = el('figure');
        fig.style.margin = '0';
        if (src) {
          var img = el('img');
          img.src = src; img.alt = ttl || (c.name + ' screenshot ' + (i + 1));
          img.loading = 'lazy'; img.decoding = 'async';
          img.onerror = (function (n) { return function () {
            var ph = el('div', 'amm-pf-slot', 'Screenshot ' + n + ' – coming soon');
            if (img.parentNode) img.parentNode.replaceChild(ph, img);
          }; })(i + 1);
          fig.appendChild(img);
        } else {
          fig.appendChild(el('div', 'amm-pf-slot', 'Screenshot ' + (i + 1) + ' – coming soon'));
        }
        if (ttl) fig.appendChild(el('figcaption', 'amm-pf-cap', ttl));
        gal.appendChild(fig);
      }
      glass.appendChild(gal);
    }
    var hasDetail = (c.highlights && c.highlights.length) || (c.results && c.results.length) || (c.gallery && c.gallery.length) || c.gallerySlots;
    if (!hasDetail) {
      glass.appendChild(el('p', '', 'Detailed case study for this project is being prepared.'));
    }
    if (c.website) {
      var a = el('a', 'btn btn-p', 'Visit live website \u2192');
      a.href = c.website; a.target = '_blank'; a.rel = 'noopener';
      a.style.cssText = 'margin-top:8px';
      glass.appendChild(a);
    }

    overlay.appendChild(glass);
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    x.focus();
  }

  window.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-client-id]') : null;
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    var id = t.getAttribute('data-client-id');
    getData().then(function (list) {
      var c = list.filter(function (x) { return x.id === id; })[0];
      if (c) open(c);
    }).catch(function () {});
  }, true);
})();
