// 讀取 content/ 的 Markdown 與 site.json，輸出純靜態網站到 dist/。
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import MarkdownIt from 'markdown-it';

const site = JSON.parse(fs.readFileSync('site.json', 'utf8'));
const THEMES = ['navy', 'lake', 'sky', 'mist', 'indigo'];
const checkOnly = process.argv.includes('--check');
const errors = [];
if (!['two', 'six', 'mono'].includes(site.flower)) errors.push('site.json 的 flower 請用：two、six、mono');
if (!THEMES.includes(site.theme)) errors.push(`site.json 的 theme 請用：${THEMES.join('、')}`);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isExternal = u => /^https?:/.test(u);
const strip = h => h.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&emsp;|&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// ---------- 圖示 ----------
const PATHS = {
  // 六階段圖示：同一套 24 格線條；class f 是底面，class d 是小尺寸時省略的細節
  search: '<path d="m15 15 6 6"/><circle class="f" cx="10" cy="10" r="7"/><path class="d" d="M8.8 12.8v-1.300a2.900 2.900 0 1 1 2.400 0v1.300z"/>',
  analysis: '<rect class="f" x="3" y="4" width="18" height="12.500" rx="2"/><path d="M12 16.500V20M8.500 20h7M8 13v-2.500M12 13V7.500M16 13V9.500"/>',
  writing: '<rect class="f" x="4" y="3" width="14" height="18" rx="2"/><path d="M8 8h6M8 12h3"/><path class="f" d="m12 19 .700-3.200 6-6a1.700 1.700 0 0 1 2.500 2.500l-6 6z"/>',
  publishing: '<path class="f" d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v5h5M12 17.500v-6M9.500 13.800l2.500-2.500 2.500 2.500"/>',
  promotion: '<path d="m7.500 14.500 1.300 5h2.700l-1-3.800"/><path class="f" d="M5 9.500h3l8-4.500v14l-8-4.500H5a1.500 1.500 0 0 1-1.500-1.500v-2A1.500 1.500 0 0 1 5 9.500z"/><path d="M19 9.500a3.500 3.500 0 0 1 0 5"/>',
  assessment: '<path class="f" d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="m8.500 13.500 2.500 2.500 4.500-5"/>',
  find: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.500 15.500 5 5"/>',
  faq: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.4-1 .8-1 1.700M12 17v.1"/>',
  doc: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>', zip: '<path d="M3 8h18v12H3zM3 8l2-4h14l2 4M12 8v6"/>', play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.500 5 3.500-5 3.500z"/>', ext: '<path d="M8 5h11v11M19 5 6 18"/>',
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;

// ---------- Markdown ----------
const md = new MarkdownIt({ html: true, breaks: true, linkify: false });

md.core.ruler.push('headings', state => {
  const { env, tokens } = state;
  tokens.forEach((t, i) => {
    if (t.type !== 'heading_open') return;
    const kids = tokens[i + 1].children;
    const last = kids[kids.length - 1];
    const m = last?.type === 'text' && last.content.match(/\s*\{#([\w-]+)\}\s*$/);
    if (m) last.content = last.content.slice(0, m.index);
    const text = kids.map(k => (k.type === 'text' ? k.content : '')).join('').trim();
    const id = m ? m[1] : `sec-${env.toc.length + 1}`;
    t.attrSet('id', id);
    env.toc.push({ id, text, level: +t.tag[1] });
  });
});
md.renderer.rules.image = (tokens, i) => {
  const t = tokens[i];
  const src = t.attrGet('src').replace(/^(\.\.\/)*static\//, '../assets/');
  if (!fs.existsSync(src.replace('../assets/', 'static/'))) errors.push(`找不到圖片：${src}`);
  return `<a class="shot" href="${esc(src)}"><img src="${esc(src)}" alt="${esc(t.content)}" loading="lazy"${size(src)}></a>`;
};
function size(src) { // 預留圖片空間，避免版面跳動
  const b = fs.existsSync(src.replace('../assets/', 'static/')) && fs.readFileSync(src.replace('../assets/', 'static/'));
  if (!b) return '';
  let w, h;
  if (b.toString('latin1', 0, 3) === 'GIF') [w, h] = [b.readUInt16LE(6), b.readUInt16LE(8)];
  else if (b.toString('latin1', 12, 16) === 'VP8X') [w, h] = [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  else if (b.toString('latin1', 12, 16) === 'VP8 ') [w, h] = [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  else if (b.toString('latin1', 12, 16) === 'VP8L') { const n = b.readUInt32LE(21); [w, h] = [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  else if (b.toString('latin1', 1, 4) === 'PNG') [w, h] = [b.readUInt32BE(16), b.readUInt32BE(20)];
  return w ? ` width="${w}" height="${h}"` : '';
}

function load(lang, slug) {
  const file = `content/${lang}/${slug}.md`;
  if (!fs.existsSync(file)) { errors.push(`site.json 列了 ${file}，但檔案不存在`); return null; }
  const [, head, body] = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) || [];
  const title = head?.match(/^title:\s*(.+)$/m)?.[1].trim();
  if (!title) { errors.push(`${file} 開頭缺少 title`); return null; }
  const env = { toc: [] };
  let html = md.render(body, env);
  // 內文連結：.md 換成 .html，外部連結另開視窗
  html = html.replace(/<a href="([^"]+)"/g, (all, u) => {
    if (isExternal(u)) return `<a href="${u}" target="_blank" rel="noopener"`;
    // static/files 裡的檔案：PDF 另開視窗，其他直接下載
    const s = u.match(/^(?:\.\.\/)*static\/(.+)$/);
    if (s) return `<a href="../assets/${s[1]}" data-goatcounter-click="download/${s[1].split('/').pop()}"${/\.pdf$/i.test(u) ? ' target="_blank" rel="noopener"' : ' download'}`;
    const m = u.match(/^([\w-]+)\.md(#.*)?$/);
    return m ? `<a href="${m[1]}.html${m[2] || ''}"` : all;
  });
  html = html.replace(/<a ([^>]*)>([^<]*)<\/a>\{\.btn\}/g, '<a class="btn" $1>$2</a>');
  // 表格內的教材連結依檔案類型加圖示
  html = html.replace(/<td>(<a href="([^"]+)"[^>]*>)/g, (all, a, u) => {
    const k = /\.zip$/i.test(u) ? 'zip' : /youtu|ge\.ncku/.test(u) ? 'play' : /\.(pdf|docx?)$/i.test(u) ? 'doc' : '';
    return k ? `<td>${a}${icon(k)}` : all;
  });
  html = html.replace(/<table>/g, '<div class="scroll" tabindex="0"><table>').replace(/<\/table>/g, '</table></div>');
  return { lang, slug, title, html, tabs: !/^layout:\s*page/m.test(head), toc: env.toc.filter(t => t.text), text: strip(html) };
}

// ---------- 載入所有頁面 ----------
const pages = {};
for (const L of Object.values(site.languages)) for (const g of L.stages) g.items = g.items.filter(i => !site.hidden.includes(i));
for (const [lang, L] of Object.entries(site.languages)) {
  pages[lang] = {};
  for (const g of [...L.stages, L.faq]) for (const s of [g.page, ...g.items]) {
    if (typeof s === 'string') { const p = load(lang, s); if (p) pages[lang][s] = { ...p, group: g }; }
  }
  for (const f of fs.readdirSync(`content/${lang}`)) {
    const s = f.replace(/\.md$/, '');
    if (!pages[lang][s] && !site.hidden.includes(s)) errors.push(`content/${lang}/${f} 沒有列在 site.json，不會出現在網站上`);
  }
}

// ---------- 版型 ----------
const out = ' target="_blank" rel="noopener"';
const ext = L => `${icon('ext')}<span class="sr">${esc(L.ui.external)}</span>`;
// 最後一個字和外部連結圖示綁在一起，避免圖示單獨換行
const tail = (s, L) => { const c = [...s], z = c.pop(); return `${esc(c.join(''))}<span class="nb">${esc(z)}${ext(L)}</span>`; };
// 頁尾聯絡資訊：電話、email 有填才顯示
const contact = ({ phone, email } = {}) => [phone && esc(phone), email && `<a href="mailto:${esc(email)}">${esc(email)}</a>`].filter(Boolean).map(x => `<span>${x}</span>`).join('');
const groups = L => [...L.stages, L.faq];
// 沒有內文的階段不另做一頁，點階段直接到第一個主題
// 補充問答與工具（faq）底下有主題時也一樣，faq.md 的內容只用在首頁
const isEmptyStage = p => p.slug === p.group?.page && (!p.html.trim() || (p.slug === 'faq' && p.group.items.length > 0));
const stageHref = (lang, g) => `${isEmptyStage(pages[lang][g.page]) ? g.items.find(i => typeof i === 'string') : g.page}.html`;
const link = (lang, it, cur) => {
  const L = site.languages[lang];
  if (typeof it !== 'string') return `<a href="${esc(it.url)}"${out}>${tail(it.title, L)}</a>`;
  return `<a href="${it}.html"${it === cur ? ' aria-current="page"' : ''}>${esc(pages[lang][it]?.title ?? it)}</a>`;
};

// 語言切換方塊：首頁放在主視覺右上角，內頁放在頁首
const switcher = (lang, slug) => {
  const other = lang === 'zh' ? 'en' : 'zh', { ui } = site.languages[lang], has = slug === 'index' || pages[other][slug];
  const label = esc(has ? ui.switchTo : `${ui.switchTo}: ${ui.switchHome}`);
  return `<a class="lang" lang="${site.languages[other].htmlLang}" href="../${other}/${!has ? 'index.html' : slug !== 'index' && isEmptyStage(pages[other][slug]) ? stageHref(other, pages[other][slug].group) : `${slug}.html`}" title="${label}" aria-label="${label}">${esc(ui.switchShort)}</a>`;
};

// 搜尋框：首頁放在主視覺中央（big），內頁放在頁首
const finder = (ui, big) => `<div class="find${big ? ' big' : ''}" role="search">${icon('find')}
<label class="sr" for="q">${esc(ui.search)}</label>
<input id="q" type="search" placeholder="${esc(big ? ui.searchHint : ui.search)}" autocomplete="off" aria-controls="hits">
${big ? `<button type="button" data-find>${esc(ui.go)}</button>` : ''}
<div id="hits" hidden data-none="${esc(ui.noResults)}" aria-live="polite"></div>
</div>`;

function shell(lang, slug, title, main, cls) {
  const L = site.languages[lang], ui = L.ui, other = lang === 'zh' ? 'en' : 'zh', a = site.analytics;
  const has = slug === 'index' || pages[other][slug];
  const cur = pages[lang][slug]?.group;
  const desc = slug === 'index' ? L.intro : pages[lang][slug].text.slice(0, 120);
  return `<!doctype html>
<html lang="${L.htmlLang}" data-theme="${esc(site.theme)}" data-flower="${esc(site.flower)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(slug === 'index' ? `${L.siteTitle} | ${L.org}` : `${title} | ${L.siteTitle}`)}</title>
${desc ? `<meta name="description" content="${esc(desc)}">` : ''}
${has ? `<link rel="alternate" hreflang="${site.languages[other].htmlLang}" href="../${other}/${slug}.html">` : ''}
<link rel="icon" href="../assets/logo.svg">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&amp;display=swap">
<link rel="stylesheet" href="../assets/style.css">
<script>document.documentElement.classList.add('js')</script>
${a.enabled ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${a.id}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${a.id}')</script>` : ''}
${site.goatcounter ? `<script data-goatcounter="https://${esc(site.goatcounter)}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>` : ''}
</head>
<body class="${cls}" id="top">
<a class="skip" href="#main">${esc(ui.skip)}</a>
${cls === 'page' ? `<header class="bar">
<a class="brand" href="index.html"><img src="../assets/logo.svg" alt="" width="48" height="48"><span><b>${esc(L.siteTitle)}</b><small>${esc(L.org)}</small></span></a>
${finder(ui)}
${switcher(lang, slug)}
</header>` : ''}
${cls === 'page' ? `<nav class="stagebar" aria-label="${esc(ui.stages)}">${groups(L).map(g => `${g === L.faq ? '<i aria-hidden="true"></i>' : ''}<a href="${stageHref(lang, g)}"${g === cur ? ' class="on"' : ''}>${icon(g.page)}${esc(pages[lang][g.page].title)}</a>`).join('')}</nav>` : ''}
${main}
<footer><p>${esc(L.org)}${contact(L.contact)}</p><a href="#top">${esc(ui.top)}</a></footer>
<script src="search-index.js" defer></script>
<script src="../assets/site.js" defer></script>
</body>
</html>`;
}

// 依二級標題把內文切成一盒一盒
function boxes(page, ui) {
  const parts = page.html.replace(/<hr>\n?/g, '').split(/(?=<h2 )/).filter(p => strip(p) || /<img|<iframe/.test(p));
  const secs = parts.filter(p => p.startsWith('<h2 '));
  const tabbed = page.tabs && secs.length > 1;
  let first = true;
  const lead = parts.filter(p => !p.startsWith('<h2 ')).map(p => {
    if (!secs.length) return `<section class="box">${p}</section>`; // 整頁只有這段，維持白底
    // 有頁籤的頁面，介紹可以收合；切換頁籤時 site.js 會自動收起
    return tabbed ? `<details class="lead" open><summary>${esc(ui.intro)}</summary>${p}</details>` : `<section class="lead">${p}</section>`;
  }).join('\n');
  const html = secs.map(p => {
    const id = p.match(/id="([^"]+)"/)[1];
    const on = first; first = false;
    return `<section class="box${on ? ' on' : ''}" data-sec="${id}">${p}</section>`;
  }).join('\n');
  const heads = page.toc.filter(t => t.level === 2);
  return { lead, html, tabbed, heads: heads.length > 1 ? heads : [] };
}

function inner(lang, page) {
  const L = site.languages[lang], ui = L.ui, g = page.group, isStage = page.slug === g.page;
  const side = g.items.length;
  const b = boxes(page, ui);
  const asides = (L.asides || []).filter(a => a.pages === '*' || a.pages.includes(page.slug));
  const nav = b.heads.length > (b.tabbed ? 0 : 2) ? `<nav class="${b.tabbed ? 'tabs' : 'jump'}" aria-label="${esc(b.tabbed ? ui.sections : ui.onThisPage)}">${b.tabbed ? '' : `<b>${esc(ui.onThisPage)}</b>`}${b.heads.map((t, i) => `<a href="#${t.id}"${b.tabbed ? `${[...t.text].length < 8 || /^[\w@-]+$/.test(t.text) ? ' class="nb"' : ''} data-t="${esc(t.text)}"${i ? '' : ' aria-current="true"'}` : ''}>${esc(t.text)}</a>`).join('')}</nav>` : '';
  return `<div class="wrap${asides.length ? ' has-aside' : ''}${side ? '' : ' no-side'}">
${side ? `<details class="side"${isStage ? ' data-open' : ''}><summary>${esc(ui.inThisStage)}</summary><nav aria-label="${esc(ui.inThisStage)}"><ul>${g.items.map(i => i.heading ? `<li class="cat">${esc(i.heading)}</li>` : `<li>${link(lang, i, page.slug)}</li>`).join('')}</ul></nav></details>` : ''}
<main id="main">
<div class="crumb"><a href="index.html">${esc(ui.home)}</a><i>/</i>${isStage ? '' : `${isEmptyStage(pages[lang][g.page]) ? `<span>${esc(pages[lang][g.page].title)}</span>` : `<a href="${g.page}.html">${esc(pages[lang][g.page].title)}</a>`}<i>/</i>`}<h1>${esc(page.title)}</h1></div>
${b.tabbed ? '' : nav}
<article class="${b.tabbed ? 'tabbed' : ''}">
${b.lead}
${b.tabbed ? nav : ''}
${b.html}
</article>
</main>
${asides.length ? `<aside>${asides.map(a => `<div class="help"><h2>${esc(a.title)}</h2><p>${esc(a.text)}</p>${a.url ? `<a href="${esc(a.url)}">${esc(a.button)}</a>` : ''}</div>`).join('')}</aside>` : ''}
</div>`;
}

// 六階段循環花：瓣尖順時針偏的六片花瓣，每瓣連到該階段；顏色在 style.css 的 --c0 到 --c5
const PETAL = [[0, -158], [196, -220], [128, -345], [196, -472], [-40, -500], [-272, -305], [0, -158]];
const turn = ([x, y], deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
const bezier = (a, b, c, d) => Array.from({ length: 60 }, (_, i) => { const t = i / 60, u = 1 - t; return [0, 1].map(q => u ** 3 * a[q] + 3 * u * u * t * b[q] + 3 * u * t * t * c[q] + t ** 3 * d[q]); });
const outline = [...bezier(...PETAL.slice(0, 4)), ...bezier(...PETAL.slice(3))];
// 點到花瓣邊緣的距離，在花瓣外為負值
function clearance([x, y], g) {
  let min = Infinity, inside = false;
  g.forEach((a, i) => {
    const b = g[(i + 1) % g.length], dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
    min = Math.min(min, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy));
    if ((a[1] > y) !== (b[1] > y) && x < dx * (y - a[1]) / dy + a[0]) inside = !inside;
  });
  return inside ? min : -min;
}
// 找出圖示加名稱離花瓣邊緣與編號最遠的位置
function place(k, w, textH) {
  const g = outline.map(p => turn(p, k * 60)), no = turn([0, -203], k * 60), [cx, cy] = turn([0, -330], k * 60);
  const h = 96 + textH, rects = [[-38, -h / 2, 38, -h / 2 + 74], [-w / 2, h / 2 - textH, w / 2, h / 2]];
  let best = [-Infinity];
  for (let x = cx - 90; x <= cx + 90; x += 3) for (let y = cy - 90; y <= cy + 90; y += 3) {
    let m = Infinity;
    for (const [l, t, r, b] of rects) {
      m = Math.min(m, Math.hypot(Math.max(x + l - no[0], 0, no[0] - x - r), Math.max(y + t - no[1], 0, no[1] - y - b)) - 20);
      for (const p of [[l, t], [r, t], [l, b], [r, b]]) if (m > best[0]) m = Math.min(m, clearance([x + p[0], y + p[1]], g));
    }
    if (m > best[0]) best = [m, x, y];
  }
  return { x: best[1], top: best[2] - h / 2, no };
}
function flower(lang) {
  const L = site.languages[lang], f = n => +n.toFixed(1), zh = lang === 'zh', size = zh ? 40 : 33, lh = zh ? 44 : 35;
  const width = s => s.length * size * (zh ? 1 : 0.54);
  const [m, ...c] = PETAL.map(p => p.join(' ')), d = `M${m}C${c.slice(0, 3).join(' ')}C${c.slice(3).join(' ')}Z`;
  const petals = L.stages.map((g, k) => {
    const t = pages[lang][g.page].title, lines = width(t) > 200 ? t.split(' ') : [t];
    const p = place(k, Math.max(...lines.map(width)), size + (lines.length - 1) * lh);
    return `<a href="${stageHref(lang, g)}"><path class="r" transform="rotate(${k * 60})" d="${d}"/><path class="p${k}" transform="rotate(${k * 60})" d="${d}"/><svg class="ic" x="${f(p.x - 52)}" y="${f(p.top - 15)}" width="104" height="104" viewBox="0 0 24 24">${PATHS[g.page]}</svg><text class="nm" font-size="${size}">${lines.map((s, i) => `<tspan x="${f(p.x)}" y="${f(p.top + 96 + size * 0.87 + i * lh)}">${esc(s)}</tspan>`).join('')}</text><circle cx="${f(p.no[0])}" cy="${f(p.no[1])}" r="24"/><text class="no" x="${f(p.no[0])}" y="${f(p.no[1] + 11)}">${k + 1}</text></a>`;
  }).join('');
  const mid = L.ringTitle.map((s, i) => `<tspan x="0" dy="${i ? 44 : 0}">${esc(s)}</tspan>`).join('');
  return `<svg class="flower ${lang}" viewBox="-516 -492 1032 984" role="group" aria-label="${esc(L.ui.stages)}">${petals}<text class="mid" x="0" y="${L.ringTitle.length > 1 ? -8 : 16}">${mid}</text></svg>`;
}

// 網站標誌：同一朵花的簡化版，由淺到深用整站主色
function logo() {
  const main = fs.readFileSync('static/style.css', 'utf8').match(new RegExp(`\\[data-theme=${site.theme}\\]\\{[^}]*--main:(#\\w{6})`))[1];
  const rgb = [1, 3, 5].map(i => parseInt(main.slice(i, i + 2), 16));
  const [m, ...c] = PETAL.map(([x, y]) => `${x} ${y + 14}`), d = `M${m}C${c.slice(0, 3).join(' ')}C${c.slice(3).join(' ')}Z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000">${[0.38, 0.5, 0.62, 0.75, 0.88, 1].map((o, k) => `<path fill="#${rgb.map(v => Math.round(255 - (255 - v) * o).toString(16).padStart(2, '0')).join('')}" transform="rotate(${k * 60})" d="${d}"/>`).join('')}</svg>`;
}

function home(lang) {
  const L = site.languages[lang], h = L.help, ui = L.ui;
  if ([...site.cardOrder].sort().join() !== L.stages.map((_, i) => i + 1).join()) throw new Error('site.json 的 cardOrder 要剛好包含每個階段各一次');
  const card = (g, n) => {
    return `<div class="card k${n}"><h2><a href="${stageHref(lang, g)}"><span class="tile">${icon(g.page)}</span>${esc(pages[lang][g.page].title)}</a></h2><ul>${g.items.map(i => `<li>${link(lang, i)}</li>`).join('')}</ul></div>`;
  };
  return `<main id="main">
<section class="hero"><div>
${lang === 'zh' ? `<p class="org">${esc(L.org)}</p>` : '' /* 英文標題已含館名 */}
<h1>${esc(L.siteTitle)}</h1>
${L.intro ? `<p>${esc(L.intro)}</p>` : ''}
${finder(ui, true)}
${L.featured ? `<a class="feat" href="${esc(L.featured.url)}"${out}>${tail(L.featured.title, L)}</a>` : ''}
</div>${flower(lang)}${switcher(lang, 'index')}</section>
<section class="cards">${site.cardOrder.map(n => card(L.stages[n - 1], n - 1)).join('\n')}</section>
<section class="more"><div class="box faq"><h2><a href="${stageHref(lang, L.faq)}">${esc(pages[lang].faq.title)}</a></h2><div class="cols">${pages[lang].faq.html.replace(/<hr>/g, '').replace(/ id="[^"]*"/g, '').split(/(?=<h2)/).filter(strip).map(s => `<div>${s.replace(/<(\/?)h2/g, '<$1h3')}</div>`).join('')}</div></div>
${h ? `<div class="box faq"><h2>${esc(h.title)}</h2><ul>${h.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>` : ''}</section>
</main>`;
}

// ---------- 輸出 ----------
const files = {};
for (const [lang, L] of Object.entries(site.languages)) {
  files[`${lang}/index.html`] = shell(lang, 'index', L.siteTitle, home(lang), 'home');
  const list = Object.values(pages[lang]).filter(p => !isEmptyStage(p));
  for (const p of list) files[`${lang}/${p.slug}.html`] = shell(lang, p.slug, p.title, inner(lang, p), 'page');
  files[`${lang}/search-index.js`] = `window.INDEX=${JSON.stringify(list.map(p => ({ u: `${p.slug}.html`, t: p.title, g: pages[lang][p.group.page].title, h: p.toc.map(x => [x.id, x.text, strip(p.html.slice(0, p.html.indexOf(` id="${x.id}"`)).replace(/<[^<>]*$/, '')).length]), x: p.text }))).replace(/</g, '\\u003c')};`;
}
files['index.html'] = `<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8"><title>${esc(site.languages.zh.siteTitle)}</title><meta http-equiv="refresh" content="0;url=zh/index.html"><a href="zh/index.html">中文</a> <a href="en/index.html">English</a></html>`;
// 補充問答與工具原本的目錄頁：舊網址自動轉到第一個主題
for (const [lang, L] of Object.entries(site.languages)) if (isEmptyStage(pages[lang].faq)) files[`${lang}/faq.html`] = `<!doctype html><meta charset="utf-8"><title>${esc(pages[lang].faq.title)}</title><meta http-equiv="refresh" content="0;url=${stageHref(lang, L.faq)}"><a href="${stageHref(lang, L.faq)}">${esc(pages[lang].faq.title)}</a>`;

files['assets/logo.svg'] = logo();

// 檢查站內連結與錨點
for (const [f, html] of Object.entries(files)) {
  if (!f.endsWith('.html')) continue;
  for (const [, u] of html.matchAll(/ href="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(u)) continue;
    const [p, a] = u.split('#');
    const t = p ? path.posix.join(path.posix.dirname(f), p) : f;
    if (t.startsWith('assets/')) { if (!files[t] && !fs.existsSync(t.replace('assets/', 'static/'))) errors.push(`${f}：缺少 ${u}`); continue; }
    if (!files[t]) errors.push(`${f}：連結失效 ${u}`);
    else if (a && !files[t].includes(` id="${a}"`)) errors.push(`${f}：找不到段落 ${u}`);
  }
}
if (errors.length) { console.error([...new Set(errors)].map(e => '✗ ' + e).join('\n')); process.exit(1); }
if (!checkOnly) {
  fs.rmSync('dist', { recursive: true, force: true });
  // 樣式與程式加上版本號（內容一變就換），避免瀏覽器拿舊網頁配新樣式
  const ver = s => createHash('sha256').update(s).digest('hex').slice(0, 8);
  const css = ver(fs.readFileSync('static/style.css')), js = ver(fs.readFileSync('static/site.js'));
  for (const f of Object.keys(files).filter(f => f.endsWith('.html'))) {
    const index = files[`${f.split('/')[0]}/search-index.js`];
    files[f] = files[f].replace('assets/style.css"', `assets/style.css?v=${css}"`).replace('assets/site.js"', `assets/site.js?v=${js}"`).replace('"search-index.js"', () => `"search-index.js?v=${ver(index)}"`);
  }
  for (const [f, s] of Object.entries(files)) { fs.mkdirSync(path.dirname(`dist/${f}`), { recursive: true }); fs.writeFileSync(`dist/${f}`, s); }
  fs.cpSync('static', 'dist/assets', { recursive: true });
  fs.writeFileSync('dist/.nojekyll', '');
}
console.log(`完成：${Object.keys(files).filter(f => f.endsWith('.html')).length} 個網頁，站內連結檢查通過`);
