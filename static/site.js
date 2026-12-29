{
  const q = document.getElementById('q'), hits = document.getElementById('hits');
  const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; return e; };
  const run = () => {
    const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    hits.replaceChildren(); hits.hidden = !words.length;
    if (!words.length) return;
    const found = (window.INDEX || []).map(p => {
      const t = p.t.toLowerCase(), x = p.x.toLowerCase(), heads = p.h.filter(h => words.every(w => h[1].toLowerCase().includes(w)));
      if (!words.every(w => t.includes(w) || x.includes(w))) return null;
      const score = (words.every(w => t.includes(w)) ? 100 : 0) + (heads.length ? 30 : 0) + Math.min(20, x.split(words[0]).length);
      return { p, score, head: heads[0], at: x.indexOf(words[0]) };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
    if (!found.length) hits.append(el('p', '', hits.dataset.none));
    for (const { p, head: hit, at } of found) {
      // 內文找到時，跳到該字所在的段落（頁籤會自動切換）
      const head = hit || p.h.filter(h => h[2] <= at).pop();
      const a = el('a'); a.href = p.u + (!hit && at >= 0 ? '?find=' + encodeURIComponent(words[0]) : '') + (head ? '#' + head[0] : '');
      a.append(el('b', '', p.t), el('small', '', p.g));
      if (at >= 0) a.append(el('span', '', (at > 20 ? '…' : '') + p.x.slice(Math.max(0, at - 20), at + 70)));
      hits.append(a);
    }
  };
  q.addEventListener('input', run);
  q.addEventListener('focus', run);
  document.addEventListener('click', e => { if (!e.target.closest('.find,[data-find]')) hits.hidden = true; });
  document.querySelector('.find').addEventListener('keydown', e => {
    const all = [...hits.querySelectorAll('a')], i = all.indexOf(document.activeElement);
    if (e.key === 'Escape') { hits.hidden = true; }
    else if (e.key === 'ArrowDown' && all.length) { e.preventDefault(); all[Math.min(i + 1, all.length - 1)].focus(); }
    else if (e.key === 'ArrowUp' && i >= 0) { e.preventDefault(); (all[i - 1] || q).focus(); }
    else if (e.key === 'Enter' && e.target === q && all.length && !e.isComposing) all[0].click();
  });
  document.querySelector('[data-find]')?.addEventListener('click', () => { q.focus(); run(); });
  // 分頁籤：一次只顯示一節；網址帶 #段落 時自動切到該節
  const secs = [...document.querySelectorAll('.tabbed [data-sec]')], tabs = [...document.querySelectorAll('.tabs a')];
  // 第一次切到另一個頁籤時收起介紹；之後由讀者自己開合
  let lead = document.querySelector('details.lead');
  const fold = (d, moved) => {
    const from = d.offsetHeight, y = scrollY; d.open = false;
    const gap = from - d.offsetHeight;
    // 已往下捲：直接收起，由 keep 補回捲動量；在頁首：慢慢收起
    if (!moved || y > 0 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    d.open = true; d.style.overflow = 'hidden';
    d.animate({ height: [from + 'px', from - gap + 'px'] }, { duration: 260, easing: 'ease-out' }).onfinish = () => { d.open = false; d.style.overflow = ''; };
  };
  // 切換後讓頁籤列停在畫面上原來的高度；內容變短時補足高度，避免捲動位置跳掉
  const keep = change => {
    const row = tabs[0].parentNode, art = row.parentNode, top = row.getBoundingClientRect().top;
    if (!scrollY) { art.style.minHeight = ''; change(); return; }
    art.style.minHeight = ''; change();
    const want = Math.max(0, Math.round(row.getBoundingClientRect().top + scrollY - top));
    for (let i = 0; i < 4; i++) {
      scrollTo(0, want);
      const lack = want - scrollY;
      if (lack < 1) break;
      art.style.minHeight = art.offsetHeight + Math.max(lack, innerHeight - art.getBoundingClientRect().bottom) + 'px';
    }
  };
  const show = (id, moved) => {
    const target = id ? document.getElementById(id) : null, sec = target?.closest('.tabbed [data-sec]');
    if (!sec) return;
    if (lead && !sec.classList.contains('on')) { fold(lead, moved); lead = null; }
    secs.forEach(s => s.classList.toggle('on', s === sec));
    tabs.forEach(t => (t.hash === '#' + sec.dataset.sec ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
    if (target.tagName !== 'H2') target.scrollIntoView();
  };
  const fromHash = () => show(decodeURIComponent(location.hash.slice(1)));
  // 使用統計：點選頁籤時記一筆，例如「頁籤/zh/systematic-review/課程」
  const count = t => {
    if (t.hasAttribute('aria-current')) return;
    const page = location.pathname.split('/').slice(-2).join('/').replace('.html', '');
    window.goatcounter?.count?.({ path: `頁籤/${page}/${t.dataset.t}`, title: `${document.querySelector('h1').textContent}：${t.dataset.t}`, event: true });
  };
  tabs.forEach(t => t.addEventListener('click', e => { e.preventDefault(); count(t); history.pushState(null, '', t.hash); keep(() => show(decodeURIComponent(t.hash.slice(1)), true)); }));
  addEventListener('hashchange', fromHash);
  addEventListener('popstate', () => (location.hash ? fromHash() : secs[0] && show(secs[0].dataset.sec)));
  fromHash();
  // 從搜尋結果來：捲到找到的那一句並標示，收合的答案自動展開
  const word = new URLSearchParams(location.search).get('find')?.toLowerCase();
  if (word) addEventListener('load', () => setTimeout(() => {
    const from = document.getElementById(decodeURIComponent(location.hash.slice(1))), tree = document.createTreeWalker(document.querySelector('article'), NodeFilter.SHOW_TEXT);
    for (let n; (n = tree.nextNode());) {
      const i = n.data.toLowerCase().indexOf(word);
      if (i < 0 || n.parentElement.closest('.tabs,.crumb') || (from && !(from.compareDocumentPosition(n) & 4))) continue;
      const r = document.createRange(), m = document.createElement('mark');
      r.setStart(n, i); r.setEnd(n, i + word.length); r.surroundContents(m);
      for (let d = m.parentElement; (d = d.closest('details')); d = d.parentElement) if (!m.closest('summary') || m.closest('summary').parentElement !== d) d.open = true;
      m.scrollIntoView({ block: 'center' });
      break;
    }
  }));
  hits.addEventListener('click', () => { hits.hidden = true; });
  // 大螢幕展開側欄；手機把目前階段捲到看得見的位置
  const wide = matchMedia('(min-width:960px)');
  const sync = () => document.querySelectorAll('.side').forEach(d => { d.open = wide.matches || 'open' in d.dataset; });
  wide.addEventListener('change', sync); sync();
  const bar = document.querySelector('.stagebar'), on = bar?.querySelector('.on');
  if (on) bar.scrollLeft = on.offsetLeft - 20;
}
