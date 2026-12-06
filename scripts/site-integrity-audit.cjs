const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(process.cwd(), 'dist');
const base = process.env.BASE_URL || 'http://127.0.0.1:4173';
const failures = [];
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(full);
  }
}
function existsRoute(pathname) {
  const clean = decodeURIComponent(pathname).replace(/\/+$/, '') || '/';
  const candidate = path.join(root, clean.replace(/^\/+/, ''));
  return fs.existsSync(candidate) ||
    fs.existsSync(candidate + '.html') ||
    fs.existsSync(path.join(candidate, 'index.html'));
}
walk(root);
const htmlFiles = files.filter(file => file.endsWith('.html'));
for (const file of htmlFiles) {
  const rel = path.relative(root, file).split(path.sep).join('/');
  if (rel === 'admin.html' || rel.startsWith('learn/manage/')) continue;
  const html = fs.readFileSync(file, 'utf8');
  if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(rel + ': missing title');
  if (!/<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i.test(html)) failures.push(rel + ': missing meta description');
  if (/G-SEG13E86Z2|z5omvvcz16|gtag\s*\(\s*['"]config['"]/.test(html)) failures.push(rel + ': analytics initialization was not removed from static HTML');
}
if (!fs.existsSync(path.join(root, 'terms.html'))) failures.push('terms.html missing from build output');
if (!fs.existsSync(path.join(root, '404.html'))) failures.push('404.html missing from build output');
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
if (!sitemap.includes('/terms.html')) failures.push('XML sitemap does not include terms.html');
if (!robots.includes('/sitemap.xml')) failures.push('robots.txt does not reference the XML sitemap');
const vercel = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'vercel.json'), 'utf8'));
const headers = (vercel.headers || []).flatMap(item => item.headers || []);
if (!headers.some(item => item.key.toLowerCase() === 'strict-transport-security')) failures.push('HSTS security header is missing from Vercel configuration');

const librarySource = fs.readFileSync(path.join(process.cwd(), 'learn/library.js'), 'utf8');
const categorySource = fs.readFileSync(path.join(process.cwd(), 'learn/category.js'), 'utf8');
if (!/img\.alt\s*=\s*r\.title\s*\|\|\s*['"]Learning resource['"]/.test(librarySource)) failures.push('AMM Learn library thumbnails do not receive descriptive alt text');
if (!/img\.alt\s*=\s*r\.title\s*\|\|\s*['"]Learning resource['"]/.test(categorySource)) failures.push('AMM Learn category thumbnails do not receive descriptive alt text');

const redirectSources = (vercel.redirects || []).map(item => item.source);
function isManagedRoute(pathname) {
  return redirectSources.includes(pathname) ||
    pathname.startsWith('/learn/c/') ||
    pathname.startsWith('/learn/r/') ||
    pathname === '/learn/manage' ||
    pathname.startsWith('/learn/manage/');
}
function localTargets(html) {
  const found = new Set();
  const tags = html.match(/<(?:a|img|script|link|source)\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const match = tag.match(/\b(?:href|src)=["']([^"']+)["']/i);
    if (!match) continue;
    const value = match[1].trim();
    if (!value || value.startsWith('#') || /^(?:mailto:|tel:|javascript:|data:)/i.test(value)) continue;
    try {
      const url = new URL(value, base);
      if (url.origin === new URL(base).origin) found.add(url.pathname);
    } catch (_) {}
  }
  return [...found];
}
const checked = new Set();
for (const file of htmlFiles) {
  const rel = path.relative(root, file).split(path.sep).join('/');
  if (rel === 'admin.html' || rel.startsWith('learn/manage/')) continue;
  const html = fs.readFileSync(file, 'utf8');
  for (const target of localTargets(html)) {
    if (checked.has(target) || isManagedRoute(target)) continue;
    checked.add(target);
    if (!existsRoute(target)) failures.push(rel + ': broken local link or asset ' + target);
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    const banner = page.locator('#amm-cookie-banner');
    if (!(await banner.isVisible().catch(() => false))) failures.push('Cookie consent banner did not appear for a first-time visitor');
    const before = await page.locator('script[src*="googletagmanager.com/gtag/js"],script[src*="clarity.ms/tag"]').count();
    if (before !== 0) failures.push('Optional analytics loaded before consent');

    await page.locator('[data-amm-cookie-essential]').click();
    await page.reload({ waitUntil: 'domcontentloaded' });
    if (await page.locator('#amm-cookie-banner').isVisible().catch(() => false)) failures.push('Essential-only preference was not remembered');
    const afterDecline = await page.locator('script[src*="googletagmanager.com/gtag/js"],script[src*="clarity.ms/tag"]').count();
    if (afterDecline !== 0) failures.push('Optional analytics loaded after essential-only choice');

    await page.locator('[data-amm-cookie-settings]').click();
    if (!(await page.locator('#amm-cookie-banner').isVisible().catch(() => false))) failures.push('Cookie settings link did not reopen the consent banner');
    await page.locator('[data-amm-cookie-accept]').click();
    await page.waitForFunction(() =>
      !!document.querySelector('script[src*="googletagmanager.com/gtag/js"]') &&
      !!document.querySelector('script[src*="clarity.ms/tag"]'), { timeout: 8000 }).catch(() => {
        failures.push('Accept analytics did not activate both configured analytics scripts');
      });
    await context.close();

    // Run a focused WCAG 2.1/2.2 accessibility audit with axe-core.
    // axe-core is installed only in CI; it is not shipped to the production website.
    const axePath = require.resolve('axe-core/axe.min.js');
    const axeContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const axePage = await axeContext.newPage();
    const accessibilityRoutes = [
      '/', '/feedback.html', '/privacy.html', '/terms.html',
      '/services/website-development-improvement.html', '/learn/'
    ];
    for (const route of accessibilityRoutes) {
      await axePage.goto(base + route, { waitUntil: 'networkidle', timeout: 30000 });
      await axePage.addScriptTag({ path: axePath });
      const result = await axePage.evaluate(async () => window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        // The embedded ElevenLabs widget owns its internal UI and styles; audit it separately at the vendor level.
        exclude: [['elevenlabs-convai']]
      }));
      console.log('[axe] ' + route + ': ' + result.violations.length + ' WCAG violation(s)');
      for (const violation of result.violations) {
        console.error('[axe] ' + route + ': ' + violation.id + ' (' + violation.impact + ') — ' + violation.help);
        for (const node of violation.nodes.slice(0, 5)) {
          console.error('  ' + node.target.join(', ') + ' — ' + (node.failureSummary || '').split('\\n')[0]);
        }
        if (violation.impact === 'critical' || violation.impact === 'serious' || violation.id === 'color-contrast') {
          failures.push('[axe] ' + route + ': ' + violation.id + ' (' + violation.impact + ')');
        }
      }
    }
    await axeContext.close();
  } catch (error) {
    failures.push('Cookie consent browser test failed: ' + error.message);
  } finally {
    await browser.close();
  }

  if (failures.length) {
    console.error('Website launch-integrity failures:');
    failures.forEach(item => console.error(' - ' + item));
    process.exitCode = 1;
  } else {
    console.log('Website launch-integrity checks passed. Checked ' + htmlFiles.length + ' HTML pages and ' + checked.size + ' unique local links/assets.');
  }
})();
