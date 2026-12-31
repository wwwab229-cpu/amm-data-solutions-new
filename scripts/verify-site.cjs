/* Pre-build check for the public site.
 * Fails the build if a page uses Tailwind utility classes but does not load the Tailwind stylesheet.
 * Local links and images that point to missing files are reported as warnings only.
 */
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const TAILWIND_LINK = '/assets/tailwind.min.css';
const TAILWIND_CLASS = /class="[^"]*\b(?:sm|md|lg|xl|hover|focus):[a-z]|class="[^"]*\bgrid-cols-\d|class="[^"]*\bgap-\d/;
const PUBLIC_DIRS = ['', 'services', 'blog', 'resources'];

function pagesIn(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((f) => f.endsWith('.html')).map((f) => path.posix.join(dir, f));
}

const pages = PUBLIC_DIRS.flatMap(pagesIn);
const failures = [];
const warnings = [];

for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  if (TAILWIND_CLASS.test(html) && !html.includes(TAILWIND_LINK)) {
    failures.push(page + ': uses Tailwind utility classes but does not load ' + TAILWIND_LINK);
  }
  const attr = /(?:href|src)="([^"#?]+)"/g;
  let m;
  while ((m = attr.exec(html))) {
    const ref = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(ref) || ref.startsWith('/learn/')) continue;
    let clean;
    try { clean = decodeURIComponent(ref); } catch (e) { clean = ref; }
    const target = clean.startsWith('/')
      ? path.join(root, clean)
      : path.join(root, path.posix.dirname(page), clean);
    if (!fs.existsSync(target) && !fs.existsSync(path.join(target, 'index.html'))) {
      warnings.push(page + ': missing local file ' + ref);
    }
  }
}

for (const w of warnings) console.warn('WARN ' + w);
if (failures.length) {
  for (const f of failures) console.error('FAIL ' + f);
  process.exit(1);
}
console.log('verify-site: ' + pages.length + ' pages checked, ' + failures.length + ' failures, ' + warnings.length + ' warnings');
