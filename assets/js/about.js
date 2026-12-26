// About page (layouts/about/list.html): category buttons with the menu's pen segment, the certificate filter
// with "+ N more", and the certificate lightbox. Searching the list is the site's $_ panel (Pagefind).
(function () {
  // category buttons: a pen segment under the active button, as the menu in site.js
  document.querySelectorAll('.about-chips').forEach(function (row) {
    var seg = document.createElement('span');
    seg.className = 'pen-seg'; seg.setAttribute('aria-hidden', 'true');
    seg.appendChild(document.createElement('i'));
    row.appendChild(seg); row.classList.add('about-pen');
    function current() { return row.querySelector('button[aria-pressed="true"]'); }
    function place(b) {
      if (!b || !b.offsetParent) { seg.style.setProperty('--seg-o', 0); return; }
      var box = row.getBoundingClientRect(), r = b.getBoundingClientRect();
      var w = r.width * 1.7, l = r.left - box.left - r.width * 0.35;
      seg.dataset.section = b.dataset.section || '';
      seg.style.setProperty('--seg-l', l + 'px');
      seg.style.setProperty('--seg-w', w + 'px');
      seg.style.setProperty('--seg-mx', (-l) + 'px');
      seg.style.setProperty('--seg-o', 1);
    }
    // back to the active button only when the pointer leaves the whole row, not in the gaps between buttons
    row.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('mouseenter', function () { place(b); });
      b.addEventListener('click', function () { setTimeout(function () { place(current()); }, 0); });
    });
    row.addEventListener('mouseleave', function () { place(current()); });
    window.addEventListener('resize', function () { place(current()); });
    document.fonts.ready.then(function () { place(current()); });
  });

  // category filter and "+ N more"
  document.querySelectorAll('.about-certs').forEach(function (box) {
    var list = box.querySelector('.about-certlist');
    var none = box.querySelector('.about-none'), more = box.querySelector('.about-more');
    var limit = +box.dataset.limit || Infinity, expanded = false, cat = '';
    var rows = Array.prototype.slice.call(list.children);
    function apply() {
      var shown = 0, matched = 0;
      rows.forEach(function (li) {
        var ok = !cat || li.dataset.cat === cat;
        if (ok) matched++;
        var vis = ok && (expanded || matched <= limit);
        li.hidden = !vis; if (vis) shown++;
      });
      var rest = matched - shown;
      more.textContent = more.dataset.label.replace('%d', rest);
      more.parentNode.hidden = rest <= 0;
      none.hidden = matched > 0;
    }
    more.addEventListener('click', function () { expanded = true; apply(); });
    box.querySelectorAll('.about-chips button').forEach(function (b) {
      b.addEventListener('click', function () {
        box.querySelectorAll('.about-chips button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        cat = b.dataset.cat; expanded = false; apply();
      });
    });
    apply();

    // arriving from a search hit (shell.js: ?pagefind-highlight=word): show the whole list,
    // open the folds that hold a match and bring the first match into view
    var words = new URLSearchParams(location.search).getAll('pagefind-highlight')
      .join(' ').toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length) {
      var hits = Array.prototype.filter.call(list.querySelectorAll('[data-cert]'), function (b) {
        var t = b.textContent.toLowerCase();
        return words.every(function (w) { return t.indexOf(w) !== -1; });
      });
      if (hits.length) {
        expanded = true; apply();
        hits.forEach(function (b) { var d = b.closest('details'); if (d) d.open = true; });
        hits[0].scrollIntoView({ block: 'center' });
      }
    }
  });

  // certificate lightbox: rows carry data-cert
  var lightbox = document.getElementById('cert-lightbox');
  if (!lightbox) return;
  var img = document.getElementById('lightbox-img');
  var name = document.getElementById('lightbox-name');
  var meta = document.getElementById('lightbox-meta');
  function close() { lightbox.classList.remove('active'); document.body.style.overflow = ''; }
  document.querySelectorAll('[data-cert]').forEach(function (b) {
    b.addEventListener('click', function () {
      img.src = b.dataset.thumb;
      name.textContent = b.dataset.name;
      meta.textContent = b.dataset.institution + (b.dataset.date ? ' • ' + b.dataset.date : '');
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });
  lightbox.querySelector('.lightbox-close').addEventListener('click', close);
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
