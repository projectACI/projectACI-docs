// Собирает статическую «книгу» из markdown-файлов в стиле сайта projectaci.github.io.
// Запуск: node build-site.js
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'docs');

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function outFile(md) {
  if (md === 'README.md') return 'index.html';
  if (md.endsWith('/README.md')) return md.slice(0, -'/README.md'.length) + '/index.html';
  return md.replace(/\.md$/, '.html');
}

function rel(fromOut, toOut) {
  let r = path.posix.relative(path.posix.dirname(fromOut), toOut);
  if (!r.startsWith('.')) r = './' + r;
  return r;
}

function linkUrl(currentMd, href) {
  if (/^(https?:|mailto:|#)/i.test(href)) return href;
  const [p, anchor] = href.split('#');
  if (!p.endsWith('.md')) return href;
  const absMd = path.posix.normalize(path.posix.join(path.posix.dirname(currentMd), p));
  const target = outFile(absMd);
  return rel(outFile(currentMd), target) + (anchor ? '#' + anchor : '');
}

function inline(text, currentMd) {
  let s = escapeHtml(text);
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (m, c) => {
    codes.push(c);
    return '\u0001' + (codes.length - 1) + '\u0001';
  });
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, t, h) => `<a href="${linkUrl(currentMd, h)}">${t}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/\u0001(\d+)\u0001/g, (m, i) => `<code>${codes[Number(i)]}</code>`);
  return s;
}

function slug(s) {
  return s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

function renderList(items, currentMd) {
  let html = '<ul>';
  let level = 0;
  for (const it of items) {
    while (it.indent > level) { html += '<ul>'; level++; }
    while (it.indent < level) { html += '</ul>'; level--; }
    html += `<li>${inline(it.text, currentMd)}</li>`;
  }
  while (level > 0) { html += '</ul>'; level--; }
  return html + '</ul>';
}

function renderTable(rows, currentMd) {
  const cells = r => r.replace(/^\|/, '').replace(/\|$/, '').split('|').map(s => s.trim());
  const head = cells(rows[0]);
  let body = rows.slice(1);
  if (body[0] && /^[\s:|-]+$/.test(body[0].replace(/\|/g, ''))) body = body.slice(1);
  let h = '<table><thead><tr>' + head.map(c => `<th>${inline(c, currentMd)}</th>`).join('') + '</tr></thead><tbody>';
  for (const r of body) h += '<tr>' + cells(r).map(c => `<td>${inline(c, currentMd)}</td>`).join('') + '</tr>';
  return h + '</tbody></table>';
}

function isSpecial(l) {
  return /^#{1,4}\s/.test(l) || l.startsWith('```') || /^>\s?/.test(l) ||
    /^\s*[-*]\s+/.test(l) || /^\s*\d+\.\s+/.test(l) || l.trim().startsWith('|') || l.trim() === '';
}

function mdToHtml(md, currentMd) {
  const lines = md.replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (l.trim() === '') { i++; continue; }

    let m = l.match(/^(#{1,4})\s+(.*)$/);
    if (m) {
      const level = m[1].length;
      out.push(`<h${level} id="${slug(m[2])}">${inline(m[2], currentMd)}</h${level}>`);
      i++;
      continue;
    }

    if (l.startsWith('```')) {
      const lang = l.slice(3).trim();
      i++;
      const code = [];
      while (i < lines.length && !lines[i].startsWith('```')) { code.push(lines[i]); i++; }
      i++;
      out.push(`<pre><code class="language-${escapeHtml(lang)}">${escapeHtml(code.join('\n'))}</code></pre>`);
      continue;
    }

    if (/^>\s?/.test(l)) {
      const q = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
      out.push(`<blockquote><p>${inline(q.join('<br>'), currentMd)}</p></blockquote>`);
      continue;
    }

    if (/^\s*[-*]\s+/.test(l)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const mm = lines[i].match(/^(\s*)[-*]\s+(.*)$/);
        items.push({ indent: Math.floor(mm[1].length / 2), text: mm[2] });
        i++;
      }
      out.push(renderList(items, currentMd));
      continue;
    }

    if (/^\s*\d+\.\s+/.test(l)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push({ indent: 0, text: lines[i].match(/^\s*\d+\.\s+(.*)$/)[1] });
        i++;
      }
      out.push('<ol>' + items.map(it => `<li>${inline(it.text, currentMd)}</li>`).join('') + '</ol>');
      continue;
    }

    if (l.trim().startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) { rows.push(lines[i].trim()); i++; }
      out.push(renderTable(rows, currentMd));
      continue;
    }

    const para = [];
    while (i < lines.length && !isSpecial(lines[i])) { para.push(lines[i]); i++; }
    out.push(`<p>${inline(para.join('<br>'), currentMd)}</p>`);
  }
  return out.join('\n');
}

function walk(dir, base) {
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'docs' || entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    const relPath = base ? base + '/' + entry.name : entry.name;
    if (entry.isDirectory()) result.push(...walk(full, relPath));
    else if (entry.name.endsWith('.md') && entry.name !== 'SUMMARY.md') result.push(relPath);
  }
  return result.sort();
}

const summary = fs.readFileSync(path.join(ROOT, 'SUMMARY.md'), 'utf8');
const nav = [];
for (const line of summary.split(/\r?\n/)) {
  const m = line.match(/^(\s*)\*\s+\[([^\]]+)\]\(([^)]+)\)/);
  if (m) nav.push({ title: m[2], md: m[3].replace(/^\.\//, ''), depth: Math.floor(m[1].length / 2) });
}

const allMd = walk(ROOT, '');
const titles = {};
const texts = {};
for (const md of allMd) {
  const raw = fs.readFileSync(path.join(ROOT, md), 'utf8');
  const title = (raw.match(/^#\s+(.+)$/m) || [null, md])[1].replace(/\*/g, '').trim();
  titles[md] = title;
  texts[md] = raw.replace(/[#*`>\[\]()|]/g, ' ').replace(/\s+/g, ' ').trim();
}

function navHtml(currentOut) {
  let html = '<ul class="nav">';
  let level = 0;
  for (const item of nav) {
    while (item.depth > level) { html += '<ul>'; level++; }
    while (item.depth < level) { html += '</ul>'; level--; }
    const href = rel(currentOut, outFile(item.md));
    const active = outFile(item.md) === currentOut ? ' class="active"' : '';
    html += `<li><a href="${href}"${active}>${escapeHtml(item.title)}</a></li>`;
  }
  while (level > 0) { html += '</ul>'; level--; }
  return html + '</ul>';
}

function pageHtml(md) {
  const out = outFile(md);
  const dir = path.posix.dirname(out);
  const prefix = dir === '.' ? '' : '../'.repeat(dir.split('/').length);
  const currentIndex = nav.findIndex(x => outFile(x.md) === out);
  const prev = currentIndex > 0 ? nav[currentIndex - 1] : null;
  const next = currentIndex >= 0 && currentIndex < nav.length - 1 ? nav[currentIndex + 1] : null;
  const pager = (prev || next) ? `<div class="pager">${prev ? `<a href="${rel(out, outFile(prev.md))}"><span>← предыдущая</span>${escapeHtml(prev.title)}</a>` : '<span></span>'}${next ? `<a class="next" href="${rel(out, outFile(next.md))}"><span>следующая →</span>${escapeHtml(next.title)}</a>` : '<span></span>'}</div>` : '';

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(titles[md])} — zerosum0x0 docs</title>
  <meta name="description" content="Документация zerosum0x0 — low-level, reverse engineering, security research." />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${prefix}style.css" />
</head>
<body>
  <div class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true"></div>
        <div>
          <div class="brand-main">zerosum0x0 / docs</div>
          <div class="brand-sub">low-level &amp; security research</div>
        </div>
      </div>
      <nav class="topnav">
        <a href="${prefix}index.html">docs</a>
        <a href="https://projectaci.github.io/" target="_blank" rel="noopener">site</a>
        <a href="https://github.com/projectACI" target="_blank" rel="noopener">github</a>
        <a href="https://github.com/projectACI/projectACI-docs/discussions" target="_blank" rel="noopener">discussions</a>
      </nav>
    </div>
  </div>

  <div class="layout">
    <aside class="sidebar">
      <div class="sidebar-label">содержание</div>
      <input class="search" type="search" placeholder="поиск по документации…" aria-label="Поиск" />
      ${navHtml(out)}
      <div class="search-empty" id="search-empty">ничего не найдено</div>
    </aside>

    <main class="content">
      <div class="content-inner">
        ${mdToHtml(fs.readFileSync(path.join(ROOT, md), 'utf8'), md)}
        ${pager}
      </div>
    </main>
  </div>

  <footer class="page-footer">
    <span>© 2026 <span>zerosum0x0</span></span>
    <span>from abstractions to bytes. · documentation</span>
  </footer>

  <script>window.BOOK_PREFIX = ${JSON.stringify(prefix)};</script>
  <script src="${prefix}search.js"></script>
</body>
</html>
`;
}

fs.mkdirSync(OUT, { recursive: true });

const index = allMd.map(md => ({
  title: titles[md],
  file: outFile(md),
  text: texts[md].slice(0, 4000)
}));

fs.writeFileSync(path.join(OUT, 'search.js'),
  'window.BOOK_INDEX = ' + JSON.stringify(index) + ';\n' +
  `(function () {
  var input = document.querySelector('.search');
  var empty = document.getElementById('search-empty');
  if (!input) return;
  function render() {
    var q = input.value.trim().toLowerCase();
    var items = document.querySelectorAll('.nav li');
    for (var i = 0; i < items.length; i++) items[i].style.display = '';
    empty.classList.remove('visible');
    if (!q) return;
    var found = 0;
    for (var j = 0; j < items.length; j++) {
      var a = items[j].querySelector('a');
      if (!a) continue;
      var title = a.textContent.toLowerCase();
      var record = null;
      for (var k = 0; k < window.BOOK_INDEX.length; k++) {
        if (window.BOOK_INDEX[k].title.toLowerCase() === a.textContent.trim()) { record = window.BOOK_INDEX[k]; break; }
      }
      var text = record ? record.text.toLowerCase() : '';
      if (title.indexOf(q) !== -1 || text.indexOf(q) !== -1) found++;
      else items[j].style.display = 'none';
    }
    if (!found) empty.classList.add('visible');
  }
  input.addEventListener('input', render);
})();
`);

for (const md of allMd) {
  const target = path.join(OUT, outFile(md));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, pageHtml(md));
}

console.log(`Собрано страниц: ${allMd.length} → ${OUT}`);
