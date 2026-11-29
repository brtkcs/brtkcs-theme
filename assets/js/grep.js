// $ grep: Pagefind-kereső a fejléc alatt. Gomb és `/` nyitja, Escape és mellé kattintás zárja.
// A Pagefind (/pagefind/) a publi.sh-ban, a Hugo-build után készül; csak első nyitáskor töltődik be.
(() => {
  const btn = document.querySelector('.grep-toggle');
  const panel = document.getElementById('grep-panel');
  if (!btn || !panel) return;

  const input = document.getElementById('grep-input');
  const list = document.getElementById('grep-results');
  const status = panel.querySelector('.grep-status');
  const lsMenu = document.querySelector('.ls-menu');
  const PAGE = 10;
  const msg = (key, n) => panel.dataset[key].replace('%d', n);

  let pagefind = null;
  let results = [];
  let shown = 0;
  let sel = 0;
  let seq = 0;
  let timer;

  btn.hidden = false;

  async function load() {
    if (!pagefind) {
      pagefind = await import('/pagefind/pagefind.js');
      await pagefind.options({ highlightParam: 'pagefind-highlight' });
    }
    return pagefind;
  }

  function open() {
    if (lsMenu) lsMenu.open = false;
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    input.focus();
    load();
  }

  function close() {
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }

  // Az input a beírt szöveg szélességét veszi fel, így a záró idézőjel közvetlenül utána áll (mono betű)
  function fit() {
    input.style.width = Math.max(1, input.value.length) + 'ch';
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
    if (q.length < 2) {
      results = [];
      list.innerHTML = '';
      status.textContent = '';
      input.removeAttribute('aria-activedescendant');
      return;
    }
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

  btn.addEventListener('click', () => (panel.hidden ? open() : close()));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      close();
      btn.focus();
    } else if (e.key === '/' && panel.hidden && !e.target.closest('input, textarea, select, [contenteditable]')) {
      e.preventDefault();
      open();
    }
  });

  document.addEventListener('click', (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) close();
  });

  fit();
})();
