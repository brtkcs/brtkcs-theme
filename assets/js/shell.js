// $_ panel: a mini-shell in a terminal window. An empty prompt shows the ls list; the parser looks at
// the first word: "help" is the help, "ls" and "cd" the sections, "grep <word>" searches, any other text searches too (Pagefind). The panel is a
// <details> (.sh); site.js closes it (Escape, click outside), this file handles the commands, the title bar
// buttons and the `/` key. Pagefind (/pagefind/) is built in publi.sh after the Hugo build;
// it loads only on the first opening.
(() => {
  const sh = document.querySelector('.sh');
  if (!sh) return;

  const panel = sh.querySelector('.sh-panel');
  const line = panel.querySelector('.sh-line');
  const input = document.getElementById('sh-input');
  const list = document.getElementById('grep-results');
  const status = panel.querySelector('.grep-status');
  const echo = panel.querySelector('.sh-echo');
  const out = panel.querySelector('.sh-out');
  const help = panel.querySelector('.sh-help');
  const buttons = panel.querySelector('.sh-buttons');
  const PAGE = 10;
  const msg = (key, n) => panel.dataset[key].replace('%d', n);
  // On touch screens opening must not bring up the keyboard: the ls list is the more common target there
  const autoFocus = window.matchMedia('(hover: hover)').matches;

  let pagefind = null;
  let results = [];
  let shown = 0;
  let sel = 0;
  let seq = 0;
  let timer;
  let focusNext = false;
  let mode = 'grep'; // list content: 'grep' (Pagefind hits) or 'ls'
  let listOnly = false; // grep -l: file names only

  line.hidden = false;
  buttons.hidden = false;

  async function load() {
    if (!pagefind) {
      pagefind = await import('{{ "pagefind/pagefind.js" | relURL }}');   // filled in by Hugo (resources.ExecuteAsTemplate)
      await pagefind.options({ highlightParam: 'pagefind-highlight' });
    }
    return pagefind;
  }

  // The input takes the width of the typed text (the placeholder when empty), so the cursor sits right after it
  function fit() {
    input.style.width = (input.value.length || input.placeholder.length) + 'ch';
    line.classList.toggle('empty', input.value === '');
  }

  // The block cursor shows only when the caret is at the end of the line; mid-text the browser's caret shows
  function caret() {
    const end = input.value.length;
    line.classList.toggle('at-end',
      document.activeElement === input && input.selectionStart === end && input.selectionEnd === end);
  }

  // Parser: the first word decides; an unknown first word means a search for the whole text
  function parse(text) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return { cmd: '' };
    if (words[0] === 'help') return { cmd: 'help' };
    if (words[0] === 'cd') return { cmd: 'cd', arg: words[1] || '' };
    if (words[0] === 'ls') return { cmd: 'ls', arg: words.slice(1).find((w) => !w.startsWith('-')) || '' };
    if (words[0] === 'grep') {
      // Options (K13): -l file names only; --tag=tag; a word ending in "/" or starting with "~/" is the path
      // (a section or tags/tag). The other options (-r, -i) come from the real grep and have no effect here.
      const p = { cmd: 'grep', q: '', l: false, tag: '', path: '' };
      const q = [];
      words.slice(1).forEach((w) => {
        if (w.startsWith('--tag=')) p.tag = w.slice(6);
        else if (w.startsWith('--')) return;
        else if (w.startsWith('-')) p.l = p.l || w.includes('l');
        else if (w.endsWith('/') || w.startsWith('~/')) p.path = w;
        else q.push(w);
      });
      p.q = q.join(' ');
      return p;
    }
    return { cmd: 'grep', q: words.join(' '), l: false, tag: '', path: '' };
  }

  // The grep path and tag as Pagefind filters (the data-pagefind-filter elements in the header)
  function filters(p) {
    const f = {};
    const name = p.path ? resolve(p.path, lsReady || {}) : '';
    if (name.startsWith('tags/')) f.tag = name.slice(5);
    else if (name) f.section = name;
    if (p.tag) f.tag = f.tag && f.tag !== p.tag ? [f.tag, p.tag] : p.tag;
    return { f, name };
  }

  // "/source/2026/03/article/#heading" -> "source/2026/03/article#heading"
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
      const li = document.createElement('li');
      li.id = 'grep-r' + i;
      li.setAttribute('role', 'option');
      const a = document.createElement('a');
      a.className = 'grep-hit';
      a.tabIndex = -1;
      li.append(a);
      list.append(li);
      // ls row: the title; on the home page a copy of the ls list item (slash, external target)
      if (d.ls) {
        a.href = d.url;
        if (d.nodes) a.append(...Array.from(d.nodes, (n) => n.cloneNode(true)));
        else a.textContent = d.title;
        if (d.count) {
          const c = document.createElement('span');
          c.className = 'target';
          c.textContent = ' ' + d.count;
          a.append(c);
        }
        return;
      }
      // One row per file: the heading section that contains the word, otherwise the page itself; with -l only the page
      const hit = listOnly ? d : (d.sub_results || []).find((s) => s.excerpt.includes('<mark>')) || d;
      a.href = hit.url;
      const p = document.createElement('span');
      p.className = 'grep-path';
      p.textContent = path(hit.url);
      a.append(p);
      if (listOnly) return;
      const ex = document.createElement('span');
      ex.className = 'grep-excerpt';
      ex.innerHTML = hit.excerpt; // Pagefind's excerpt: escaped text with <mark>
      a.append(ex);
    });

    if (results.length > shown) {
      const li = document.createElement('li');
      li.id = 'grep-more';
      li.className = 'grep-more';
      li.setAttribute('role', 'option');
      li.textContent = msg(mode === 'ls' ? 'lsmore' : 'more', results.length - shown);
      li.addEventListener('click', expand);
      list.append(li);
    }

    // ls, like the real one, prints no summary
    if (mode === 'ls') status.textContent = '';
    else status.textContent = results.length ? msg('matches', results.length) : msg('none');
    select(Math.min(sel, items().length - 1));
  }

  // With a filter it searches without a word too (grep --tag=vers: every page of the tag); without a filter it needs at least 2 letters
  async function search(q, f = {}, l = false) {
    const my = ++seq;
    const any = Object.keys(f).length > 0;
    if (q.length < 2 && !(any && q === '')) return clear();
    const pf = await load();
    const res = await pf.search(q || null, { filters: f });
    if (my !== seq) return;
    mode = 'grep';
    listOnly = l;
    results = res.results;
    shown = Math.min(PAGE, results.length);
    sel = 0;
    render();
  }

  // ls: the article list (ls-index.html, one JSON per language) loads on the first opening of the panel
  let lsIndex = null;
  let lsReady = null; // the same once arrived: Tab must decide at once and cannot wait
  function lsData() {
    lsIndex = lsIndex || fetch(panel.dataset.ls).then((r) => r.json()).catch(() => ({}))
      .then((d) => (lsReady = d));
    return lsIndex;
  }

  // Tab: completes the target of cd and ls (sections, about, tags, werkstatt, tags/<tag>, on a tag page the
  // bare tag name too), after grep the --tag= value and the path after the search word. With one match it
  // completes, with several up to the common prefix, and if that does not get further, it lists the options. With nothing
  // to complete, false: Tab moves on as usual (K14, K17).
  function complete() {
    const v = input.value.match(/^(.*?)(--tag=)?(~?\/)?(\S*)$/);
    const words = v[1].trim().split(/\s+/).filter(Boolean);
    if (!lsReady || !words.length || v[1] !== '' && !/\s$/.test(v[1])) return false;
    let [, head, opt = '', pre = '', word] = v;
    const tags = (lsReady.tags || []).map((t) => t.s);
    let names;
    if (opt) {
      if (words[0] !== 'grep' || pre) return false;
      head += opt;
      names = tags.map((s) => s + ' ');
    } else if (!['cd', 'ls'].includes(words[0])
      && !(words[0] === 'grep' && words.slice(1).some((w) => !w.startsWith('-')))) {
      return false;
    } else if (word.startsWith('tags/')) {
      names = tags.map((s) => `tags/${s}/`);
    } else if (word.includes('/')) {
      return false;
    } else {
      names = Object.keys(dirs).map((k) => (typeof dirs[k] === 'string' ? k + '/' : k));
      if (cwd.startsWith('tags') && !pre) names = names.concat(tags.map((s) => s + '/'));
      // A grep path can only be a place, not an external link
      if (words[0] === 'grep') names = names.filter((n) => n.endsWith('/'));
    }
    const hits = [...new Set(names)].filter((n) => n.startsWith(word)).sort();
    if (!hits.length) return false;
    let common = hits[0];
    hits.forEach((h) => {
      while (!h.startsWith(common)) common = common.slice(0, -1);
    });
    if (common.length > word.length) {
      input.value = head + pre + common;
      fit();
      caret();
      run();
    } else if (hits.length > 1) {
      const p = document.createElement('p');
      p.className = 'sh-complete';
      hits.forEach((h) => {
        const s = document.createElement('span');
        s.textContent = h.slice(word.lastIndexOf('/') + 1); // like bash: only the last part
        p.append(s);
      });
      out.replaceChildren(p);
    }
    return true;
  }

  // Path -> name: a "~/" or "/" prefix and a trailing "/" do not count; "~" is the home page (""), ".." the parent
  // of the current place (tags/x -> tags, section -> home page). Under tags the bare tag name is enough (tags/ is added).
  const cwd = panel.dataset.cwd;
  function resolve(arg, idx) {
    if (arg === '') return cwd;
    let name = arg.replace(/^~?\/+/, '').replace(/\/+$/, '');
    if (name === '~') return '';
    if (name === '..') return cwd.includes('/') ? cwd.slice(0, cwd.lastIndexOf('/')) : '';
    if (cwd.startsWith('tags') && !name.includes('/') && findTag(idx, name)) name = 'tags/' + name;
    return name;
  }

  function findTag(idx, name) {
    return (idx.tags || []).find((t) => t.s === name);
  }

  // ls: without an argument the current place (the section in an article, the tag on a tag page), on the home page the sections;
  // "ls tags" the tags with counts, by frequency; "ls tags/x" the articles of the tag. For a place without articles
  // (about, werkstatt, external link) the name, clickable. For an unknown name the error shows only on Enter, so it does
  // not flash while typing.
  async function ls(arg, final) {
    const my = ++seq;
    const idx = await lsData();
    if (my !== seq) return;
    const name = resolve(arg, idx);
    const page = (i) => ({ url: idx.pages[i].u, title: idx.pages[i].t });
    let rows = null;
    if (name === '') {
      rows = Array.from(panel.querySelectorAll('.ls-list a'), (a) => ({ url: a.getAttribute('href'), nodes: a.childNodes }));
    } else if (name === 'tags' && idx.tags && idx.tags.length) {
      rows = idx.tags.map((t) => ({ url: t.u, title: t.s + '/', count: t.p.length }));
    } else if (name.startsWith('tags/')) {
      const t = findTag(idx, name.slice(5));
      if (t) rows = t.p.map(page);
    } else if (idx.sec && idx.sec[name]) {
      rows = idx.sec[name].map(page);
    } else if (typeof dirs[name] === 'string') {
      rows = [{ url: dirs[name], title: name + '/' }];
    } else if (dirs[name] && dirs[name].link) {
      rows = [{ url: dirs[name].link, title: `${name} -> ${new URL(dirs[name].link).host}` }];
    }
    clear();
    if (!rows) {
      if (final) {
        const p = document.createElement('p');
        p.className = 'sh-err';
        p.textContent = `ls: cannot access '${arg}': No such file or directory`;
        out.replaceChildren(p);
      }
      return;
    }
    mode = 'ls';
    results = rows.map((r) => ({ data: () => Promise.resolve({ ...r, ls: true }) }));
    shown = Math.min(PAGE, results.length);
    sel = 0;
    render();
  }

  // cd: only on Enter. Target: a section, about, tags, werkstatt (from the build, data-dirs), tags/<tag>; ~ or
  // empty is the home page, .. one level up. For an external menu item it does not navigate but says where it points, with a clickable
  // link; for an unknown target a bash-like error.
  const dirs = JSON.parse(panel.dataset.dirs || '{}');
  async function cd(arg) {
    const my = ++seq;
    const bare = arg.replace(/^~?\/+/, '').replace(/\/+$/, '');
    let url = null;
    let name = bare;
    if (arg === '' || bare === '' || bare === '~') url = panel.dataset.home;
    else if (bare === '..') url = panel.dataset.up;
    else if (typeof dirs[bare] === 'string') url = dirs[bare];
    else {
      const idx = await lsData();
      if (my !== seq) return;
      name = resolve(arg, idx);
      const t = name.startsWith('tags/') && findTag(idx, name.slice(5));
      if (t) url = t.u;
    }
    if (url) {
      location.href = url;
      return;
    }
    const p = document.createElement('p');
    if (dirs[name] && dirs[name].link) {
      const a = document.createElement('a');
      a.href = dirs[name].link;
      a.textContent = new URL(dirs[name].link).host;
      p.append(`cd: ${name}: is a link to `, a);
    } else {
      p.className = 'sh-err';
      p.textContent = `bash: cd: ${arg}: No such file or directory`;
    }
    out.replaceChildren(p);
  }

  // Runs while typing: the search after a short delay, help and ls at once, cd nothing (only on Enter)
  function run() {
    const p = parse(input.value);
    out.replaceChildren();
    echo.textContent = '';
    clearTimeout(timer);
    if (p.cmd === 'ls') {
      ls(p.arg, false);
    } else if (p.cmd === 'help') {
      seq++;
      clear();
      out.append(help.content.cloneNode(true));
    } else if (p.cmd === 'grep') {
      // The typed text as a full command, faint: this teaches the form of grep
      const { f, name } = filters(p);
      if (p.q.length >= 2 || (p.q === '' && Object.keys(f).length)) {
        const tag = p.tag ? ` --tag=${p.tag}` : '';
        echo.textContent = `grep -ri${p.l ? 'l' : ''}${tag} "${p.q}" ${name ? `~/${name}/` : '~'}`;
      }
      timer = setTimeout(() => search(p.q, f, p.l), 200);
    } else {
      seq++;
      clear();
    }
  }

  input.addEventListener('input', () => {
    fit();
    caret();
    run();
  });
  ['keyup', 'click', 'focus', 'blur'].forEach((ev) => input.addEventListener(ev, caret));
  document.addEventListener('selectionchange', caret);

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
      if (complete()) e.preventDefault();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      select(sel + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const p = parse(input.value);
      if (p.cmd === 'cd') return cd(p.arg);
      if (p.cmd === 'ls' && !items().length) return ls(p.arg, true);
      const li = items()[sel];
      if (!li) return;
      if (li.id === 'grep-more') expand();
      else location.href = li.querySelector('a').href;
    }
  });

  // Title bar: red closes, yellow collapses to the title bar and the prompt, green maximizes; the two exclude each other
  buttons.addEventListener('click', (e) => {
    const b = e.target.closest('.sh-btn');
    if (!b) return;
    if (b.dataset.act === 'close') {
      sh.open = false;
      sh.querySelector('summary').focus();
      return;
    }
    const mine = b.dataset.act === 'min' ? 'is-min' : 'is-max';
    const other = mine === 'is-min' ? 'is-max' : 'is-min';
    const on = panel.classList.toggle(mine);
    panel.classList.remove(other);
    buttons.querySelectorAll('[aria-pressed]').forEach((x) =>
      x.setAttribute('aria-pressed', String(panel.classList.contains(x.dataset.act === 'min' ? 'is-min' : 'is-max'))));
    if (on) input.focus();
  });

  sh.addEventListener('toggle', () => {
    if (!sh.open) return;
    load();
    lsData();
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
