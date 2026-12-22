// $_ panel: mini-shell egy terminálablakban. Üres promptnál az ls-lista; a parancsértelmező az első szót
// nézi: "help" a súgó, "ls" és "cd" a szekciók, "grep <szó>" keresés, minden más szöveg is keresés (Pagefind). A panel egy
// <details> (.sh); a bezárást (Escape, mellé kattintás) a site.js intézi, itt a parancsok, a címsor
// gombjai és a `/` billentyű. A Pagefind (/pagefind/) a publi.sh-ban, a Hugo-build után készül;
// csak első nyitáskor töltődik be.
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
  // Érintőképernyőn a nyitás ne hozza fel a billentyűzetet: ott az ls-lista a gyakoribb cél
  const autoFocus = window.matchMedia('(hover: hover)').matches;

  let pagefind = null;
  let results = [];
  let shown = 0;
  let sel = 0;
  let seq = 0;
  let timer;
  let focusNext = false;
  let mode = 'grep'; // a lista tartalma: 'grep' (Pagefind-találatok) vagy 'ls'
  let listOnly = false; // grep -l: csak a fájlnevek

  line.hidden = false;
  buttons.hidden = false;

  async function load() {
    if (!pagefind) {
      pagefind = await import('/pagefind/pagefind.js');
      await pagefind.options({ highlightParam: 'pagefind-highlight' });
    }
    return pagefind;
  }

  // Az input a beírt szöveg (üresen a helyőrző) szélességét veszi fel, így a kurzor közvetlenül utána áll
  function fit() {
    input.style.width = (input.value.length || input.placeholder.length) + 'ch';
    line.classList.toggle('empty', input.value === '');
  }

  // A blokk-kurzor csak akkor látszik, ha a szövegkurzor a sor végén áll; szöveg közben a böngészőé
  function caret() {
    const end = input.value.length;
    line.classList.toggle('at-end',
      document.activeElement === input && input.selectionStart === end && input.selectionEnd === end);
  }

  // Parancsértelmező: az első szó dönt; ismeretlen első szó = keresés a teljes szövegre
  function parse(text) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return { cmd: '' };
    if (words[0] === 'help') return { cmd: 'help' };
    if (words[0] === 'cd') return { cmd: 'cd', arg: words[1] || '' };
    if (words[0] === 'ls') return { cmd: 'ls', arg: words.slice(1).find((w) => !w.startsWith('-')) || '' };
    if (words[0] === 'grep') {
      // Kapcsolók (K13): -l csak a fájlnevek; --tag=címke; "/"-re végződő vagy "~/"-rel kezdődő szó az útvonal
      // (szekció vagy tags/címke). A többi kapcsoló (-r, -i) a valódi grep-ből jön, itt nincs hatása.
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

  // A grep útvonala és címkéje mint Pagefind-szűrő (a fejléc data-pagefind-filter elemei)
  function filters(p) {
    const f = {};
    const name = p.path ? resolve(p.path, lsReady || {}) : '';
    if (name.startsWith('tags/')) f.tag = name.slice(5);
    else if (name) f.section = name;
    if (p.tag) f.tag = f.tag && f.tag !== p.tag ? [f.tag, p.tag] : p.tag;
    return { f, name };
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
      const li = document.createElement('li');
      li.id = 'grep-r' + i;
      li.setAttribute('role', 'option');
      const a = document.createElement('a');
      a.className = 'grep-hit';
      a.tabIndex = -1;
      li.append(a);
      list.append(li);
      // ls-sor: a cím, a főoldalon az ls-lista elemének másolata (perjel, külső cél)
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
      // Egy sor fájlonként: a címsor-részlet, amelyben a szó szerepel, különben az oldal maga; -l-lel csak az oldal
      const hit = listOnly ? d : (d.sub_results || []).find((s) => s.excerpt.includes('<mark>')) || d;
      a.href = hit.url;
      const p = document.createElement('span');
      p.className = 'grep-path';
      p.textContent = path(hit.url);
      a.append(p);
      if (listOnly) return;
      const ex = document.createElement('span');
      ex.className = 'grep-excerpt';
      ex.innerHTML = hit.excerpt; // a Pagefind kivonata: escape-elt szöveg <mark>-kal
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

    // Az ls, mint a valódi, nem ír összesítőt
    if (mode === 'ls') status.textContent = '';
    else status.textContent = results.length ? msg('matches', results.length) : msg('none');
    select(Math.min(sel, items().length - 1));
  }

  // Szűrővel szó nélkül is keres (grep --tag=vers: a címke minden oldala); szűrő nélkül legalább 2 betű kell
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

  // ls: a cikklista (ls-index.html, nyelvenként egy JSON) a panel első nyitásakor töltődik le
  let lsIndex = null;
  let lsReady = null; // ugyanaz megérkezve: a Tab-nak azonnal kell döntenie, nem várhat
  function lsData() {
    lsIndex = lsIndex || fetch(panel.dataset.ls).then((r) => r.json()).catch(() => ({}))
      .then((d) => (lsReady = d));
    return lsIndex;
  }

  // Tab: a cd és az ls célját egészíti ki (szekciók, about, tags, werkstatt, tags/<címke>, címkeoldalon a
  // puszta címkenév is), a grep mögött a --tag= értékét és a keresőszó utáni útvonalat. Egy találatnál
  // kiegészít, többnél a közös előtagig, és ha az sem visz előre, kiírja a lehetőségeket. Ha nincs mit,
  // false: a Tab a szokásos módon továbblép (K14, K17).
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
      // A grep útvonala csak hely lehet, külső link nem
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
        s.textContent = h.slice(word.lastIndexOf('/') + 1); // mint a bash: csak az utolsó tag
        p.append(s);
      });
      out.replaceChildren(p);
    }
    return true;
  }

  // Útvonal → név: a "~/" vagy "/" előtag és a záró "/" nem számít; "~" a főoldal (""), ".." az aktuális
  // hely szülője (tags/x → tags, szekció → főoldal). A címkék alatt a puszta címkenév is elég (tags/ elé).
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

  // ls: paraméter nélkül az aktuális hely (cikkben a szekció, címkeoldalon a címke), a főoldalon a szekciók;
  // "ls tags" a címkék darabszámmal, gyakoriság szerint; "ls tags/x" a címke cikkei. Cikk nélküli helynél
  // (about, werkstatt, külső link) a név kattinthatóan. Ismeretlen névnél a hiba csak Enterre, hogy gépelés
  // közben ne villogjon.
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

  // cd: csak Enterre. Cél: szekció, about, tags, werkstatt (a build adja, data-dirs), tags/<címke>, ~ vagy
  // üres a főoldal, .. eggyel feljebb. Külső menüpontnál nem navigál, hanem kiírja, hová mutat, kattintható
  // linkkel; ismeretlen célnál bash-szerű hiba.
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

  // Gépelés közben fut: a keresés kis késleltetéssel, a súgó és az ls azonnal, a cd semmit (csak Enterre)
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
      // A beírt szöveg mint teljes parancs, halványan: így tanítja a grep alakját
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

  // Címsor: piros bezár, sárga összecsukja a címsorra és a promptra, zöld nagyít; a kettő kizárja egymást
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
