const fs = require('fs');
const path = require('path');

const root = path.join(process.cwd(), 'dist');
const excluded = new Set(['admin.html']);
const analyticsSrc = /<script\b[^>]*src=["']https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-SEG13E86Z2["'][^>]*>\s*<\/script>/gi;
const inlineAnalytics = /<script\b[^>]*>[\s\S]*?<\/script>/gi;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

for (const file of walk(root).filter(file => file.endsWith('.html'))) {
  const relative = path.relative(root, file).split(path.sep).join('/');
  if (excluded.has(relative) || relative.startsWith('learn/manage/')) continue;
  let html = fs.readFileSync(file, 'utf8');

  // Analytics must not initialize or load until a visitor opts in through the consent banner.
  html = html.replace(analyticsSrc, '');
  html = html.replace(inlineAnalytics, block => {
    return /z5omvvcz16|gtag\s*\(\s*['"]config['"]\s*,\s*['"]G-SEG13E86Z2['"]/.test(block) ? '' : block;
  });

  if (!html.includes('/assets/privacy-consent.css')) {
    html = html.replace('</head>', '  <link rel="stylesheet" href="/assets/privacy-consent.css">\n</head>');
  }
  if (!html.includes('/assets/privacy-consent.js')) {
    html = html.replace('</head>', '  <script src="/assets/privacy-consent.js" defer></script>\n</head>');
  }

  const legalLinks = '<div class="amm-legal-links" aria-label="Legal and privacy preferences"><a href="/privacy.html">Privacy Policy</a><a href="/terms.html">Terms &amp; Conditions</a><button type="button" data-amm-cookie-settings>Cookie settings</button></div>';
  if (!html.includes('data-amm-cookie-settings')) {
    const footerAt = html.toLowerCase().lastIndexOf('</footer>');
    if (footerAt >= 0) html = html.slice(0, footerAt) + legalLinks + html.slice(footerAt);
    else html = html.replace('</body>', legalLinks + '\n</body>');
  }
  if (!html.includes('/assets/brand-colors.css')) html = html.replace('</head>', '  <link rel="stylesheet" href="/assets/brand-colors.css?v=wa2">\n</head>');
  fs.writeFileSync(file, html);
}
console.log('Privacy consent controls and legal links prepared for public HTML pages.');
