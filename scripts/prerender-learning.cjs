'use strict';

const fs = require('node:fs');
const path = require('node:path');

const SITE = 'https://amm-data-solutions-new.vercel.app';
const SUPABASE_URL = 'https://yvfumgrywsqhsvjfnmzu.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_n18tAZZZWSJtnNC_umyZcw_HQH5zYpk';
const LEARN_DIR = path.resolve('dist/learn');
const SITEMAP_PATH = path.resolve('dist/sitemap.xml');

const typeLabels = {
  guide: 'Text guide',
  prompt: 'Copy-ready prompt',
  pdf: 'Downloadable PDF',
  link: 'External resource',
  image: 'Image resource',
  code: 'Code & GitHub skill',
  video: 'Video resource',
  collection: 'Resource collection'
};

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character];
  });
}

function safeUrl(value) {
  try {
    const url = new URL(String(value || ''));
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch (_) {
    return '';
  }
}

function publicStorageUrl(filePath) {
  if (!filePath) return '';
  return SUPABASE_URL + '/storage/v1/object/public/amm-learning/' +
    String(filePath).split('/').map(encodeURIComponent).join('/');
}

function inlineMarkdown(value) {
  let output = escapeHtml(value);
  output = output.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, function (_, label, rawUrl) {
    const url = safeUrl(rawUrl.replace(/&amp;/g, '&'));
    return url ? '<a href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>' : label;
  });
  output = output.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  output = output.replace(/\*(.+?)\*/g, '<em>$1</em>');
  return output;
}

function renderMarkdown(source) {
  const lines = String(source || '').replace(/\r/g, '').split('\n');
  const output = [];
  let paragraph = [];
  let list = [];

  function flushParagraph() {
    if (paragraph.length) {
      output.push('<p>' + inlineMarkdown(paragraph.join(' ')) + '</p>');
      paragraph = [];
    }
  }

  function flushList() {
    if (list.length) {
      output.push('<ul>' + list.map(function (item) {
        return '<li>' + inlineMarkdown(item) + '</li>';
      }).join('') + '</ul>');
      list = [];
    }
  }

  lines.forEach(function (line) {
    const text = line.trim();
    if (!text) {
      flushParagraph();
      flushList();
    } else if (text.indexOf('### ') === 0) {
      flushParagraph();
      flushList();
      output.push('<h3>' + inlineMarkdown(text.slice(4)) + '</h3>');
    } else if (text.indexOf('## ') === 0) {
      flushParagraph();
      flushList();
      output.push('<h2>' + inlineMarkdown(text.slice(3)) + '</h2>');
    } else if (text.indexOf('# ') === 0) {
      flushParagraph();
      flushList();
      output.push('<h2>' + inlineMarkdown(text.slice(2)) + '</h2>');
    } else if (/^[-*] /.test(text)) {
      flushParagraph();
      list.push(text.slice(2));
    } else {
      flushList();
      paragraph.push(text);
    }
  });

  flushParagraph();
  flushList();
  return output.join('\n');
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function dateStamp(value) {
  if (!value) return new Date().toISOString().slice(0, 10);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString().slice(0, 10) : date.toISOString().slice(0, 10);
}

function jsonLd(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function validSlug(slug) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(slug || ''));
}

async function fetchTable(table, query) {
  const url = SUPABASE_URL + '/rest/v1/' + table + '?' + query;
  const response = await fetch(url, {
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Accept: 'application/json'
    },
    signal: AbortSignal.timeout(20000)
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error('Supabase ' + table + ' request failed (' + response.status + '): ' + detail.slice(0, 500));
  }

  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Supabase ' + table + ' response was not an array.');
  return data;
}

function pageHead(options) {
  const title = escapeHtml(options.title);
  const description = escapeHtml(options.description);
  const canonical = escapeHtml(options.canonical);
  const robots = options.indexable ? 'index,follow,max-image-preview:large' : 'noindex,follow';
  const logo = SITE + '/logos/AMM_Data_Solutions_1200x1200_transparent%20(1).png';
  return '<!doctype html>\n' +
    '<html lang="en">\n<head>\n' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    '<title>' + title + '</title>\n' +
    '<meta name="description" content="' + description + '">\n' +
    '<meta name="robots" content="' + robots + '">\n' +
    '<link rel="canonical" href="' + canonical + '">\n' +
    '<meta property="og:type" content="' + escapeHtml(options.ogType || 'website') + '">\n' +
    '<meta property="og:site_name" content="AMM Learn">\n' +
    '<meta property="og:title" content="' + title + '">\n' +
    '<meta property="og:description" content="' + description + '">\n' +
    '<meta property="og:url" content="' + canonical + '">\n' +
    '<meta property="og:image" content="' + escapeHtml(options.image || logo) + '">\n' +
    '<meta property="og:image:alt" content="AMM Data Solutions">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n' +
    '<meta name="twitter:title" content="' + title + '">\n' +
    '<meta name="twitter:description" content="' + description + '">\n' +
    '<meta name="twitter:image" content="' + escapeHtml(options.image || logo) + '">\n' +
    '<meta name="theme-color" content="#fffdf4">\n' +
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">\n' +
    '<link rel="stylesheet" href="/learn/learning-hub.css">\n' +
    '<link rel="stylesheet" href="/assets/mobile-optimization.css?v=1">\n' +
    '<script type="application/ld+json" id="' + escapeHtml(options.schemaId) + '">' + jsonLd(options.schema) + '</script>\n' +
    '</head>\n';
}

function pageChromeStart() {
  return '<body>\n' +
    '<header class="lh-topbar"><div class="lh-wrap lh-topbar-inner">' +
    '<a class="lh-brand" href="/learn/" aria-label="AMM Learn home"><span class="lh-brand-mark">AMM</span><span>Learn<small>AI &amp; Technology Knowledge Hub</small></span></a>' +
    '<nav class="lh-nav" aria-label="Learning navigation"><a href="/learn/#categories">Categories</a><a href="/learn/#resources">Resources</a><a href="/">AMM Website ↗</a></nav>' +
    '</div></header>\n';
}

function pageChromeEnd() {
  return '<footer class="lh-footer"><div class="lh-wrap lh-footer-inner"><span>© 2026 AMM Data Solutions · Let’s Make Solutions</span><span><a href="/learn/">AMM Learn</a> · <a href="/">Main website</a></span></div></footer>\n';
}

function renderCard(resource) {
  const slug = encodeURIComponent(resource.slug);
  const label = typeLabels[resource.content_type] || 'Resource';
  return '<article class="lh-card">' +
    '<div class="lh-card-top"><span class="lh-tag">' + escapeHtml(label) + '</span>' +
    '<span class="lh-level">' + escapeHtml(formatDate(resource.published_at)) + '</span></div>' +
    '<div class="lh-card-body">' +
    '<span class="lh-card-category">' + escapeHtml(resource.category_name || '') + '</span>' +
    '<h3>' + escapeHtml(resource.title) + '</h3>' +
    '<p>' + escapeHtml(resource.summary || '') + '</p>' +
    '<a class="lh-card-link" href="/learn/r/' + slug + '/">Open resource →</a>' +
    '</div></article>';
}

function renderCategoryPage(category, resources) {
  const categoryResources = resources.filter(function (resource) {
    return resource.category_id === category.id;
  });
  const canonical = SITE + '/learn/c/' + encodeURIComponent(category.slug) + '/';
  const title = category.name + ' | AMM Learn';
  const description = category.description || 'Explore practical learning resources from AMM Data Solutions.';
  const indexable = categoryResources.length > 0;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description: description,
    url: canonical,
    isPartOf: { '@type': 'WebSite', name: 'AMM Data Solutions', url: SITE + '/' },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: categoryResources.map(function (resource, index) {
        return {
          '@type': 'ListItem',
          position: index + 1,
          name: resource.title,
          url: SITE + '/learn/r/' + encodeURIComponent(resource.slug) + '/'
        };
      })
    }
  };

  const cards = categoryResources.length
    ? categoryResources.map(renderCard).join('\n')
    : '<p class="lh-empty">New resources for this category are being prepared. Explore another category or check back soon.</p>';

  return pageHead({
    title: title,
    description: description,
    canonical: canonical,
    indexable: indexable,
    schemaId: 'learning-category-jsonld',
    schema: schema
  }) + pageChromeStart() +
    '<main class="lh-wrap">\n' +
    '<div class="lh-breadcrumb"><a href="/learn/">AMM Learn</a> / <span data-category-name>' + escapeHtml(category.name) + '</span></div>\n' +
    '<section class="lh-page-hero">\n' +
    '<span class="lh-eyebrow">Explore a learning category</span>\n' +
    '<h1 data-category-title>' + escapeHtml(category.name) + '</h1>\n' +
    '<p class="lh-lead" data-category-description>' + escapeHtml(description) + '</p>\n' +
    '<div class="lh-category-toolbar">' +
    '<label class="lh-category-search"><span aria-hidden="true">⌕</span><input type="search" data-category-search placeholder="Search within this category…" aria-label="Search this category"></label>' +
    '<label class="lh-category-type"><span class="lh-sr-only">Filter by resource type</span><select data-category-type><option value="all">All resource types</option><option value="guide">Text guides</option><option value="prompt">Prompts</option><option value="pdf">PDFs</option><option value="link">External links</option><option value="image">Images</option><option value="code">Code &amp; skills</option><option value="video">Videos</option><option value="collection">Collections</option></select></label>' +
    '</div>\n' +
    '<p class="lh-category-count" data-category-count aria-live="polite">' + categoryResources.length + ' ' + (categoryResources.length === 1 ? 'resource' : 'resources') + ' in this category</p>\n' +
    '</section>\n' +
    '<section class="lh-section" style="padding-top:12px">\n' +
    '<div class="lh-resource-grid" data-category-resources>' + cards + '</div>\n' +
    '<p class="lh-empty" data-category-empty hidden>No resources match this search. Try another keyword or resource type.</p>\n' +
    '</section>\n' +
    '<section class="lh-section" style="padding-top:10px"><div class="lh-cta"><div><h2>Explore the complete library.</h2><p class="lh-muted" style="margin:0">Browse other AMM Learning categories and practical resources.</p></div><a class="lh-button" href="/learn/#categories">All categories ↗</a></div></section>\n' +
    '</main>\n' + pageChromeEnd() +
    '<script type="module" src="/learn/category.js"></script>\n' +
    '</body></html>\n';
}

function renderResourcePage(resource, categories, resources) {
  const category = categories.find(function (item) { return item.id === resource.category_id; });
  const title = resource.seo_title || (resource.title + ' | AMM Learn');
  const description = resource.seo_description || resource.summary || 'Explore this practical learning resource from AMM Learn.';
  const canonical = SITE + '/learn/r/' + encodeURIComponent(resource.slug) + '/';
  const attachments = Array.isArray(resource.metadata && resource.metadata.attachments)
    ? resource.metadata.attachments
    : (resource.file_path ? [{ path: resource.file_path, name: 'Download resource' }] : []);
  const externalUrl = safeUrl(resource.resource_url);
  const extraLinks = Array.isArray(resource.metadata && resource.metadata.links) ? resource.metadata.links : [];
  const related = resources.filter(function (item) {
    return item.category_id === resource.category_id && item.id !== resource.id;
  }).slice(0, 3);

  let content = '';
  if (resource.thumbnail_path) {
    content += '<img class="lh-resource-hero-image" src="' + escapeHtml(publicStorageUrl(resource.thumbnail_path)) + '" alt="' + escapeHtml(resource.title) + '" loading="eager">';
  }

  if (resource.content_type === 'prompt' || resource.content_type === 'code') {
    const heading = resource.content_type === 'prompt' ? 'Copy-ready prompt' : 'Code and commands';
    const action = resource.content_type === 'prompt' ? 'Copy prompt ⧉' : 'Copy code ⧉';
    content += '<section class="lh-content-card"><h2>' + heading + '</h2>' +
      '<pre class="lh-prompt" id="resource-copy-content">' + escapeHtml(resource.body || 'No text content has been added.') + '</pre>' +
      '<div class="lh-prompt-actions"><button type="button" class="lh-button" data-copy-resource>' + action + '</button></div></section>';
  } else if (resource.body) {
    content += '<section class="lh-content-card lh-rich-content">' + renderMarkdown(resource.body) + '</section>';
  } else {
    content += '<section class="lh-content-card"><p>More details for this resource will be added soon.</p></section>';
  }

  if (resource.content_type === 'image') {
    attachments.forEach(function (file) {
      const imageUrl = publicStorageUrl(file.path);
      if (imageUrl) content += '<img class="lh-resource-hero-image" src="' + escapeHtml(imageUrl) + '" alt="' + escapeHtml(file.name || resource.title) + '" loading="lazy">';
    });
  }

  const videoUrl = safeUrl(resource.related_video_url);
  if (videoUrl) {
    content += '<section class="lh-content-card"><h2>Watch the related video</h2><a class="lh-card-link" href="' + escapeHtml(videoUrl) + '" target="_blank" rel="noopener noreferrer">Open video ↗</a></section>';
  }

  const actionItems = [];
  attachments.forEach(function (file, index) {
    const url = publicStorageUrl(file.path);
    if (url) {
      const label = file.name || ((resource.content_type === 'pdf' ? 'Download PDF' : 'Download file') + (attachments.length > 1 ? ' ' + (index + 1) : ''));
      actionItems.push('<a class="lh-button" href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer" download>' + escapeHtml(label) + '</a>');
    }
  });
  if (externalUrl) actionItems.push('<a class="lh-button" href="' + escapeHtml(externalUrl) + '" target="_blank" rel="noopener noreferrer">Open external resource ↗</a>');
  extraLinks.forEach(function (item) {
    const url = safeUrl(item && item.url);
    if (url) actionItems.push('<a class="lh-button" href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml((item.label || 'Open link') + ' ↗') + '</a>');
  });

  const tags = Array.isArray(resource.tags) && resource.tags.length
    ? '<div class="lh-resource-tags">' + resource.tags.map(function (tag) { return '<span class="lh-tag">' + escapeHtml(tag) + '</span>'; }).join('') + '</div>'
    : '';

  const relatedHtml = related.length
    ? '<section class="lh-section" data-related-section><div class="lh-section-head"><div><span class="lh-eyebrow">Keep exploring</span><h2>Related resources.</h2></div></div><div class="lh-resource-grid" data-related-resources>' + related.map(renderCard).join('\n') + '</div></section>'
    : '';

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: resource.title,
    description: description,
    url: canonical,
    learningResourceType: typeLabels[resource.content_type] || resource.content_type,
    inLanguage: 'en',
    datePublished: resource.published_at || resource.created_at,
    dateModified: resource.updated_at,
    author: { '@type': 'Organization', name: 'AMM Data Solutions' },
    publisher: { '@type': 'Organization', name: 'AMM Data Solutions', url: SITE + '/' }
  };

  return pageHead({
    title: title,
    description: description,
    canonical: canonical,
    indexable: true,
    ogType: 'article',
    image: resource.thumbnail_path ? publicStorageUrl(resource.thumbnail_path) : undefined,
    schemaId: 'learning-resource-jsonld',
    schema: schema
  }) + pageChromeStart() +
    '<main class="lh-wrap">\n' +
    '<div class="lh-breadcrumb"><a href="/learn/">AMM Learn</a> / <span data-resource-category>' + escapeHtml(category ? category.name : 'Resource') + '</span></div>\n' +
    '<section class="lh-page-hero"><span class="lh-eyebrow" data-resource-type>' + escapeHtml(typeLabels[resource.content_type] || 'Learning resource') + '</span>' +
    '<h1 data-resource-title>' + escapeHtml(resource.title) + '</h1>' +
    '<p class="lh-lead" data-resource-summary>' + escapeHtml(resource.summary || '') + '</p>' +
    '<div class="lh-resource-meta" data-resource-meta>' +
    (resource.published_at ? '<span class="lh-meta-pill">Published ' + escapeHtml(formatDate(resource.published_at)) + '</span>' : '') +
    (resource.updated_at ? '<span class="lh-meta-pill">Updated ' + escapeHtml(formatDate(resource.updated_at)) + '</span>' : '') +
    '</div></section>\n' +
    '<div class="lh-resource-layout"><article class="lh-page-content" data-resource-content>' + content + '</article>' +
    '<aside class="lh-resource-sidebar"><div class="lh-content-card" data-resource-actions><h2>Resource files</h2>' +
    (actionItems.length ? actionItems.join('') : '<p class="lh-muted">This resource is available to read and copy on this page.</p>') +
    tags + '</div><div class="lh-content-card"><h3>Explore more</h3><a class="lh-card-link" href="/learn/#categories">Browse all categories →</a></div></aside></div>\n' +
    relatedHtml + '\n</main>\n' + pageChromeEnd() +
    '<script>document.querySelector("[data-copy-resource]")?.addEventListener("click",async function(){var button=this;var content=document.getElementById("resource-copy-content");try{await navigator.clipboard.writeText(content?content.textContent:"");button.textContent="Copied!";}catch(_){button.textContent="Select and copy";}});</script>\n' +
    '<script type="module" src="/learn/resource.js"></script>\n' +
    '</body></html>\n';
}

async function main() {
  const categories = await fetchTable(
    'learning_categories',
    'select=id,name,slug,description,sort_order,updated_at&is_active=eq.true&order=sort_order.asc'
  );

  const resources = await fetchTable(
    'learning_resources',
    'select=id,category_id,title,slug,summary,content_type,body,resource_url,file_path,thumbnail_path,tags,metadata,seo_title,seo_description,related_video_url,published_at,updated_at,featured,sort_order&status=eq.published&order=sort_order.asc,published_at.desc'
  );

  if (!categories.length) throw new Error('No active learning categories were returned; refusing to publish empty learning pages.');
  categories.forEach(function (category) {
    if (!validSlug(category.slug)) throw new Error('Invalid learning category slug: ' + category.slug);
  });
  resources.forEach(function (resource) {
    if (!validSlug(resource.slug)) throw new Error('Invalid learning resource slug: ' + resource.slug);
    if (!categories.some(function (category) { return category.id === resource.category_id; })) {
      throw new Error('Published learning resource has no active category: ' + resource.slug);
    }
  });
  resources.forEach(function (resource) {
    const category = categories.find(function (item) { return item.id === resource.category_id; });
    resource.category_name = category.name;
  });

  categories.forEach(function (category) {
    const directory = path.join(LEARN_DIR, 'c', category.slug);
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'index.html'), renderCategoryPage(category, resources), 'utf8');
  });

  resources.forEach(function (resource) {
    const directory = path.join(LEARN_DIR, 'r', resource.slug);
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'index.html'), renderResourcePage(resource, categories, resources), 'utf8');
  });

  if (!fs.existsSync(SITEMAP_PATH)) throw new Error('dist/sitemap.xml was not found; cannot synchronize learning URLs.');
  let sitemap = fs.readFileSync(SITEMAP_PATH, 'utf8');
  sitemap = sitemap.replace(/<url>\s*<loc>https:\/\/amm-data-solutions-new\.vercel\.app\/learn\/(?:r|c)\/[\s\S]*?<\/url>/g, '');

  const dynamicEntries = [];
  categories.forEach(function (category) {
    const hasResources = resources.some(function (resource) { return resource.category_id === category.id; });
    if (!hasResources) return;
    const url = SITE + '/learn/c/' + encodeURIComponent(category.slug) + '/';
    dynamicEntries.push('<url><loc>' + url + '</loc><lastmod>' + dateStamp(category.updated_at) + '</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>');
  });
  resources.forEach(function (resource) {
    const url = SITE + '/learn/r/' + encodeURIComponent(resource.slug) + '/';
    dynamicEntries.push('<url><loc>' + url + '</loc><lastmod>' + dateStamp(resource.updated_at || resource.published_at) + '</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>');
  });

  if (!/<\/urlset>/i.test(sitemap)) throw new Error('dist/sitemap.xml does not contain a closing urlset element.');
  sitemap = sitemap.replace(/<\/urlset>/i, dynamicEntries.join('\n  ') + '\n</urlset>');
  fs.writeFileSync(SITEMAP_PATH, sitemap, 'utf8');

  console.log('AMM Learn prerender complete: ' + categories.length + ' category pages generated (' +
    categories.filter(function (category) { return resources.some(function (resource) { return resource.category_id === category.id; }); }).length +
    ' indexable categories), ' + resources.length + ' resource pages generated, and ' + dynamicEntries.length + ' learning URLs synchronized in sitemap.xml.');
}

main().catch(function (error) {
  console.error('AMM Learn prerender failed:', error && error.stack ? error.stack : error);
  process.exitCode = 1;
});
