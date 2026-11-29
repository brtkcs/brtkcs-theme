// $_ panel: üres promptnál az ls-lista, gépelésre grep (Pagefind). A panel egy <details> (.sh);
// a bezárást (Escape, mellé kattintás) a baseof.html scriptje intézi, itt a keresés és a `/` billentyű.
// A Pagefind (/pagefind/) a publi.sh-ban, a Hugo-build után készül; csak első nyitáskor töltődik be.
(() => {
  const sh = document.querySelector('.sh');
  if (!sh) return;

  const panel = sh.querySelector('.sh-panel');
  const line = panel.querySelector('.grep-line');
  const input = document.getElementById('grep-input');
  const list = document.getElementById('grep-results');
  const status = panel.querySelector('.grep-status');
  const PAGE = 10;
  const msg = (key, n) => panel.dataset[key].replace('%d', n);
  // Érintőképernyőn a nyitás ne hozza fel a billentyűzetet: ott az ls-lista a gyakoribb cél
  const autoFocus = window.matchMedia('(hover: hover)').matches;

  let pagefind = null;
  let results = [];
  let shown = 0;
  let sel = 0;
  let seq = 0;
  let timer;
  let focusNext = false;

  line.hidden = false;

  async function load() {
    if (!pagefind) {
      pagefind = await import('/pagefind/pagefind.js');
      await pagefind.options({ highlightParam: 'pagefind-highlight' });
    }
    return pagefind;
  }

  // Az input a beírt szöveg (üresen a "grep" helyőrző) szélességét veszi fel, így a záró idézőjel közvetlenül utána áll
  function fit() {
    input.style.width = (input.value.length || input.placeholder.length) + 'ch';
    panel.classList.toggle('typing', input.value !== '');
  }

  // "/source/2026/03/cikk/#címsor" -> "source/2026/03/cikk#címsor"
  function path(url) {
    const u = new URL(url, location.origin);
    return decodeURIComponent(u.pathname).replace(/^\/|\/$/g, '') + decodeURIComponent(u.hash);
  }

  function items() {
    return Array.from(list.children);
  }

  function select(i) {
    const all = items();
    if (!all.length) return;
    sel = (i + all.length) % all.length;
    all.forEach((li, n) => li.setAttribute('aria-selected', n === sel ? 'true' : 'false'));
    all[sel].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', all[sel].id);
  }

  function clear() {
    results = [];
    list.innerHTML = '';
    status.textContent = '';
    input.removeAttribute('aria-activedescendant');
  }

  function expand() {
    shown = results.length;
    render();
  }

  async function render() {
    const my = seq;
    const data = await Promise.all(results.slice(0, shown).map((r) => r.data()));
    if (my !== seq) return;

    list.innerHTML = '';
    data.forEach((d, i) => {
      // Egy sor fájlonként: a címsor-részlet, amelyben a szó szerepel, különben az oldal maga
      const hit = (d.sub_results || []).find((s) => s.excerpt.includes('<mark>')) || d;
      const li = document.createElement('li');
      li.id = 'grep-r' + i;
      li.setAttribute('role', 'option');
      const a = document.createElement('a');
      a.className = 'grep-hit';
      a.href = hit.url;
      a.tabIndex = -1;
      const p = document.createElement('span');
      p.className = 'grep-path';
      p.textContent = path(hit.url);
      const ex = document.createElement('span');
      ex.className = 'grep-excerpt';
      ex.innerHTML = hit.excerpt; // a Pagefind kivonata: escape-elt szöveg <mark>-kal
      a.append(p, ex);
      li.append(a);
      list.append(li);
    });

    if (results.length > shown) {
      const li = document.createElement('li');
      li.id = 'grep-more';
      li.className = 'grep-more';
      li.setAttribute('role', 'option');
      li.textContent = msg('more', results.length - shown);
      li.addEventListener('click', expand);
      list.append(li);
    }

    status.textContent = results.length ? msg('matches', results.length) : msg('none');
    select(Math.min(sel, items().length - 1));
  }

  async function search() {
    const q = input.value.trim();
    const my = ++seq;
    if (q.length < 2) return clear();
    const pf = await load();
    const res = await pf.search(q);
    if (my !== seq) return;
    results = res.results;
    shown = Math.min(PAGE, results.length);
    sel = 0;
    render();
  }

  input.addEventListener('input', () => {
    fit();
    clearTimeout(timer);
    timer = setTimeout(search, 200);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      select(sel + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const li = items()[sel];
      if (!li) return;
      if (li.id === 'grep-more') expand();
      else location.href = li.querySelector('a').href;
    }
  });

  sh.addEventListener('toggle', () => {
    if (!sh.open) return;
    load();
    if (focusNext || autoFocus) input.focus();
    focusNext = false;
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !sh.open && !e.target.closest('input, textarea, select, [contenteditable]')) {
      e.preventDefault();
      focusNext = true;
      sh.open = true;
    }
  });

  fit();
})();
