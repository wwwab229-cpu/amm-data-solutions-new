(function () {
  var DATA_URL = '/assets/clients/clients.json';
  var cache = null;

  var css = [
    '.amm-pf-btn{margin-top:10px;border:1px solid #5b2d90;background:#fff;color:#5b2d90;border-radius:999px;padding:7px 16px;font:inherit;font-weight:600;cursor:pointer}',
    '.amm-pf-btn:hover,.amm-pf-btn:focus-visible{background:#5b2d90;color:#fff;outline:none}',
    '.amm-pf-overlay{position:fixed;inset:0;z-index:9999;background:rgba(17,17,17,.45);display:flex;align-items:center;justify-content:center;padding:16px}',
    '.amm-pf-glass{position:relative;width:min(640px,100%);max-height:90vh;overflow:auto;border-radius:20px;padding:28px;background:rgba(255,255,255,.22);-webkit-backdrop-filter:blur(18px) saturate(140%);backdrop-filter:blur(18px) saturate(140%);border:1px solid rgba(255,255,255,.45);box-shadow:0 20px 60px rgba(0,0,0,.25);color:#111}',
    '.amm-pf-close{position:absolute;top:12px;right:12px;border:0;background:rgba(255,255,255,.6);border-radius:999px;width:36px;height:36px;font-size:20px;cursor:pointer;color:#111}',
    '.amm-pf-glass h3{margin:0 0 4px;font-size:1.5rem;padding-right:40px}',
    '.amm-pf-svc{font-size:.9rem;font-weight:600;color:#5b2d90;margin:0 0 12px}',
    '.amm-pf-glass p{line-height:1.6;margin:0 0 12px}',
    '.amm-pf-glass ul{padding-left:20px;line-height:1.7;margin:0 0 12px}',
    '.amm-pf-gal{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}',
    '.amm-pf-gal img{width:100%;height:auto;border-radius:10px;border:1px solid rgba(255,255,255,.6)}',
    '.amm-pf-visit{display:inline-block;margin-top:8px;background:#5b2d90;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:600}'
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
    var sub = [c.services, c.category].filter(Boolean).join(' · ');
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
    if (Array.isArray(c.gallery) && c.gallery.length) {
      var gal = el('div', 'amm-pf-gal');
      c.gallery.forEach(function (src) {
        var img = el('img');
        img.src = src; img.alt = c.name + ' project screenshot'; img.loading = 'lazy'; img.decoding = 'async';
        gal.appendChild(img);
      });
      glass.appendChild(gal);
    }
    if (!(c.results && c.results.length) && !(c.gallery && c.gallery.length) && !(c.highlights && c.highlights.length)) {
      glass.appendChild(el('p', '', 'Detailed case study for this project is being prepared.'));
    }
    if (c.website) {
      var a = el('a', 'amm-pf-visit', 'Visit live website \u2192');
      a.href = c.website; a.target = '_blank'; a.rel = 'noopener';
      glass.appendChild(a);
    }

    overlay.appendChild(glass);
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    x.focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-client-id]') : null;
    if (!t) return;
    e.preventDefault();
    var id = t.getAttribute('data-client-id');
    getData().then(function (list) {
      var c = list.filter(function (x) { return x.id === id; })[0];
      if (c) open(c);
    }).catch(function () {});
  });
})();
