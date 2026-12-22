// Tag map: tags and articles as a force-directed graph, plain SVG, no external library.
// Data: the JSON written by the tag-graph.html partial ({nodes, edges}), from the data-src URL.
// Two views use it: the large map on the /tags/ page and the mini-map at the bottom of articles.
// The layout is deterministic, so both show the same picture.
(function () {
  const NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs) {
    const n = document.createElementNS(NS, name);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    return n;
  }

  // Downloaded once per page, then served from the browser's cache
  const graphs = {};
  function loadGraph(url) {
    return graphs[url] || (graphs[url] = fetch(url).then(r => r.json()));
  }

  // A long title wrapped word by word into several lines, vertically centred on the point
  function wrapLabel(t, label, max) {
    const rows = [];
    label.split(/\s+/).forEach(w => {
      const last = rows[rows.length - 1];
      if (last !== undefined && (last + ' ' + w).length <= max) rows[rows.length - 1] = last + ' ' + w;
      else rows.push(w);
    });
    if (rows.length === 1) { t.textContent = label; return; }
    rows.forEach((r, i) => {
      const s = el('tspan', { x: t.getAttribute('x'), dy: i === 0 ? `${-(rows.length - 1) * 0.6}em` : '1.2em' });
      s.textContent = r;
      t.appendChild(s);
    });
  }
  function makeLabel(n) {
    const t = el('text', { x: n.r + 3, y: 4 });
    wrapLabel(t, n.label, n.kind === 'post' ? 24 : Infinity);
    return t;
  }
  const nodeClass = n => `node node-${n.kind}${n.section ? ' sec-' + n.section : ''}`;

  // Deterministic starting position (spiral), so every load gives the same picture
  function initGraph(data) {
    const nodes = data.nodes.map((n, i) => {
      const a = i * 2.4, r = 14 * Math.sqrt(i + 1);
      return Object.assign({ x: r * Math.cos(a), y: r * Math.sin(a), vx: 0, vy: 0, fixed: false }, n);
    });
    const index = new Map(nodes.map((n, i) => [n.id, i]));
    const links = data.edges
      .map(e => ({ s: index.get(e.s), t: index.get(e.t) }))
      .filter(l => l.s !== undefined && l.t !== undefined);
    const neighbors = nodes.map(() => new Set());
    links.forEach(l => { neighbors[l.s].add(l.t); neighbors[l.t].add(l.s); });
    nodes.forEach(n => { n.r = n.kind === 'tag' ? 4 + 2 * Math.sqrt(n.count || 1) : 5; });
    return { nodes, links, neighbors, index };
  }

  // Load the label font before measuring, with the label texts: document.fonts.ready waits only for font
  // files already requested, but the file for accented letters (latin-ext: ő, ű) is requested only after the
  // labels exist. In Firefox the measuring then sometimes ran with the fallback font and the layout differed.
  // Hidden labels (articles) are skipped: they do not count in the measuring.
  function loadLabelFonts(texts) {
    const byFont = new Map();
    texts.forEach(t => {
      const cs = getComputedStyle(t);
      if (cs.display === 'none') return;
      const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      byFont.set(font, (byFont.get(font) || '') + t.textContent);
    });
    return Promise.all([...byFont].map(([font, text]) => document.fonts.load(font, text).catch(() => {})));
  }

  // Collision box around the point: the circle and, if the label shows (tag), the label too.
  // Article titles appear only when highlighted, so there only the circle counts.
  // texts[i]: the label of the node, rendered with the map style (otherwise the measuring would differ)
  function measure(nodes, texts) {
    const PAD = 2;
    nodes.forEach((n, i) => {
      let x0 = -n.r, x1 = n.r, y0 = -n.r, y1 = n.r;
      const bb = texts[i].getBBox();
      n.lbl = bb.width ? { x0: bb.x, x1: bb.x + bb.width, y0: bb.y, y1: bb.y + bb.height } : null;
      if (bb.width) {
        x0 = Math.min(x0, bb.x); x1 = Math.max(x1, bb.x + bb.width);
        y0 = Math.min(y0, bb.y); y1 = Math.max(y1, bb.y + bb.height);
      }
      n.box = { x0: x0 - PAD, x1: x1 + PAD, y0: y0 - PAD, y1: y1 + PAD };
    });
  }

  // ===== Simulation: repulsion, springs along the edges, a slight pull to the centre, collision =====
  // alphaTarget: while dragging the simulation does not cool down, the neighbours keep following
  // aspect: box height / width (a). In a portrait box (mobile) the horizontal pull to the centre is a⁶ times,
  // the vertical 1/a times, so the graph spreads vertically and fills the box. In a landscape box it has no effect.
  // The exponents come from layouts measured on 375×667 to 412×915 px phones (a ≈ 1.45–1.85); with smaller exponents
  // the repulsion cancelled the pull, with larger ones the graph became too narrow and dense.
  function makeSim(nodes, links, aspect) {
    const sim = { alpha: 1, alphaTarget: 0 };
    const a = Math.max(1, aspect || 1);
    const pullX = 0.006 * a ** 6, pullY = 0.006 / a;
    // Push overlapping boxes apart along the smaller overlap; a pinned (dragged) point does not move
    function collide(strength) {
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const ox = Math.min(a.x + a.box.x1, b.x + b.box.x1) - Math.max(a.x + a.box.x0, b.x + b.box.x0);
          if (ox <= 0) continue;
          const oy = Math.min(a.y + a.box.y1, b.y + b.box.y1) - Math.max(a.y + a.box.y0, b.y + b.box.y0);
          if (oy <= 0) continue;
          const wa = a.fixed ? 0 : b.fixed ? 1 : 0.5, wb = 1 - wa;
          if (ox < oy) {
            const s = (a.x + (a.box.x0 + a.box.x1) / 2 < b.x + (b.box.x0 + b.box.x1) / 2 ? -1 : 1) * ox * strength;
            a.x += s * wa; b.x -= s * wb;
          } else {
            const s = (a.y < b.y ? -1 : 1) * oy * strength;
            a.y += s * wa; b.y -= s * wb;
          }
        }
      }
    }
    sim.tick = function () {
      const alpha = sim.alpha;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          let dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy || 0.01, d = Math.sqrt(d2);
          const f = (4000 / d2) * alpha;
          dx /= d; dy /= d;
          a.vx += dx * f; a.vy += dy * f;
          b.vx -= dx * f; b.vy -= dy * f;
        }
      }
      links.forEach(l => {
        const a = nodes[l.s], b = nodes[l.t];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const f = (d - 70) * 0.05 * alpha;
        a.vx += (dx / d) * f; a.vy += (dy / d) * f;
        b.vx -= (dx / d) * f; b.vy -= (dy / d) * f;
      });
      nodes.forEach(n => {
        n.vx -= n.x * pullX * alpha;
        n.vy -= n.y * pullY * alpha;
        if (n.fixed) { n.vx = n.vy = 0; return; }
        n.vx = Math.max(-20, Math.min(20, n.vx * 0.6));
        n.vy = Math.max(-20, Math.min(20, n.vy * 0.6));
        n.x += n.vx; n.y += n.vy;
      });
      collide(0.5);
      sim.alpha += (sim.alphaTarget - sim.alpha) * 0.01;   // with a target of 0 this equals alpha *= 0.99
    };
    // Precomputed layout, no jumping; at the end only the overlaps are resolved
    sim.settle = function () {
      for (let i = 0; i < 50; i++) collide(1);
    };
    sim.run = function () {
      for (let i = 0; i < 300; i++) sim.tick();
      sim.settle();
    };
    return sim;
  }

  initTagsPage();
  initMiniMaps();

  // ===== Large map on the /tags/ page =====
  function initTagsPage() {
  const wrap = document.getElementById('tag-map');
  const cloud = document.getElementById('tags-cloud');
  const sw = document.querySelector('.tags-view-switch');
  if (!wrap || !cloud || !sw || !wrap.dataset.src) return;

  const svg = wrap.querySelector('svg');
  let built = false;

  // ===== Cloud / map switch (#map in the URL can be shared) =====
  sw.hidden = false;
  function show(view) {
    const isMap = view === 'map';
    wrap.hidden = !isMap;
    cloud.hidden = isMap;
    sw.querySelectorAll('.view-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    history.replaceState(null, '', isMap ? '#map' : location.pathname);
    if (isMap && !built) { built = true; build(); }
  }
  sw.addEventListener('click', e => {
    const b = e.target.closest('.view-btn');
    if (!b) return;
    e.preventDefault();
    show(b.dataset.view);
  });
  if (location.hash === '#map') show('map');

  async function build() {
    // The font must be loaded, otherwise the label sizes, and with them the layout, would differ
    const [data] = await Promise.all([loadGraph(wrap.dataset.src), document.fonts.ready]);
    const { nodes, links, neighbors, index } = initGraph(data);

    // ===== Nodes (before the simulation, so the labels can be measured) =====
    // The viewBox follows the real pixel size of the box, so in a portrait (mobile) box
    // the graph does not shrink to a narrow strip either. Its centre stays at 0,0.
    let W = 1000, H = 700;
    function sizeViewBox() {
      const r = svg.getBoundingClientRect();
      if (r.width && r.height) { W = r.width; H = r.height; }
      svg.setAttribute('viewBox', `${-W / 2} ${-H / 2} ${W} ${H}`);
    }
    sizeViewBox();
    window.addEventListener('resize', sizeViewBox);
    const g = el('g');
    const lineLayer = el('g', { class: 'map-links' });
    const nodeLayer = el('g', { class: 'map-nodes' });
    // Labels sit in a separate top layer: no point may cover a label
    const labelLayer = el('g', { class: 'map-labels' });
    g.append(lineLayer, nodeLayer, labelLayer);
    svg.appendChild(g);

    const lines = links.map(() => lineLayer.appendChild(el('line')));
    // The label group gets the same classes as the point, so the CSS applies to both
    const labels = [];
    const groups = nodes.map(n => {
      const cls = nodeClass(n);
      const a = el('a', { href: n.url, class: cls });
      a.appendChild(el('circle', { r: n.r }));
      const title = el('title');
      title.textContent = n.label;
      a.appendChild(title);
      nodeLayer.appendChild(a);
      const lg = el('g', { class: cls });
      lg.appendChild(makeLabel(n));
      labelLayer.appendChild(lg);
      labels.push(lg);
      return a;
    });
    function mark(i, name, on) {
      groups[i].classList.toggle(name, on);
      labels[i].classList.toggle(name, on);
    }

    await loadLabelFonts(labels.map(lg => lg.firstChild));
    measure(nodes, labels.map(lg => lg.firstChild));
    const sim = makeSim(nodes, links, H / W);
    sim.run();

    // Label on the right ('start') or left ('end') side of the point
    function setSide(i, anchor) {
      const t = labels[i].querySelector('text');
      const xv = anchor === 'end' ? -(nodes[i].r + 3) : nodes[i].r + 3;
      t.setAttribute('text-anchor', anchor);
      t.setAttribute('x', xv);
      t.querySelectorAll('tspan').forEach(s => s.setAttribute('x', xv));
      return t;
    }

    // In a portrait box (mobile) labels on the left half of the graph go to the left of their point, so the picture is symmetric;
    // the label and its collision box are mirrored, then the new overlaps are resolved. In a landscape box it has no effect.
    if (H > W) {
      nodes.forEach((n, i) => {
        if (n.x >= 0 || !n.lbl) return;
        n.left = true;
        n.lbl = { x0: -n.lbl.x1, x1: -n.lbl.x0, y0: n.lbl.y0, y1: n.lbl.y1 };
        n.box = { x0: -n.box.x1, x1: -n.box.x0, y0: n.box.y0, y1: n.box.y1 };
        setSide(i, 'end');
      });
      sim.settle();
    }

    // ===== Drawing =====
    // A highlighted label stays on its side; if it would hit the edge of the box there, it moves to the other side of the point
    function placeLabel(i) {
      const box = svg.getBoundingClientRect();
      if (nodes[i].left) {
        if (setSide(i, 'end').getBoundingClientRect().left < box.left + 4) setSide(i, 'start');
      } else {
        if (setSide(i, 'start').getBoundingClientRect().right > box.right - 4) setSide(i, 'end');
      }
    }

    // When zoomed out, points and labels do not go below a readable size
    // (only this way does the whole graph fit usably on a phone); the lines scale normally.
    const MIN_K = 0.75;
    let nodeScale = 1;
    function drawNodes() {
      nodes.forEach((n, i) => {
        const tr = `translate(${n.x},${n.y}) scale(${nodeScale})`;
        groups[i].setAttribute('transform', tr);
        labels[i].setAttribute('transform', tr);
      });
      cullLabels();
    }
    // If labels are large compared with the points (zoomed out, mostly on mobile), they can touch:
    // the label of the tag with more articles stays, the smaller one it collides with is hidden. They come back when zooming in.
    const labelOrder = nodes.map((n, i) => i).filter(i => nodes[i].kind === 'tag' && nodes[i].lbl)
      .sort((a, b) => (nodes[b].count || 0) - (nodes[a].count || 0));
    function cullLabels() {
      const s = nodeScale;
      // Only labels already placed are obstacles; the points are underneath, the outline separates them
      // 3 units of space are needed between two labels, so they do not run together into one line
      const over = (r, o) => Math.min(r.x1, o.x1) - Math.max(r.x0, o.x0) > -3 && Math.min(r.y1, o.y1) - Math.max(r.y0, o.y0) > -1;
      const shown = [];
      labelOrder.forEach(i => {
        const n = nodes[i], b = n.lbl;
        const r = { x0: n.x + b.x0 * s, x1: n.x + b.x1 * s, y0: n.y + b.y0 * s, y1: n.y + b.y1 * s };
        const hit = shown.some(o => over(r, o));
        mark(i, 'lbl-off', hit);
        if (!hit) shown.push(r);
      });
    }
    function draw() {
      links.forEach((l, i) => {
        const a = nodes[l.s], b = nodes[l.t];
        lines[i].setAttribute('x1', a.x); lines[i].setAttribute('y1', a.y);
        lines[i].setAttribute('x2', b.x); lines[i].setAttribute('y2', b.y);
      });
      drawNodes();
    }

    // ===== View: pan and zoom =====
    // Zooming sets a target, and the view approaches it smoothly frame by frame.
    const view = { x: 0, y: 0, k: 1 };
    const goal = { x: 0, y: 0, k: 1 };
    let viewAnim = false;
    function applyView() {
      g.setAttribute('transform', `translate(${view.x},${view.y}) scale(${view.k})`);
      const s = Math.max(1, MIN_K / view.k);
      if (s !== nodeScale) { nodeScale = s; drawNodes(); }
    }
    function setView(v, animate) {
      Object.assign(goal, v);
      if (!animate) { Object.assign(view, goal); applyView(); return; }
      if (!viewAnim) { viewAnim = true; requestAnimationFrame(stepView); }
    }
    function stepView() {
      const s = 0.25;
      view.x += (goal.x - view.x) * s;
      view.y += (goal.y - view.y) * s;
      view.k += (goal.k - view.k) * s;
      const done = Math.abs(goal.k - view.k) < 1e-4 * goal.k && Math.abs(goal.x - view.x) < 0.05 && Math.abs(goal.y - view.y) < 0.05;
      if (done) Object.assign(view, goal);
      applyView();
      if (done) viewAnim = false; else requestAnimationFrame(stepView);
    }
    function fit(animate) {
      setView(fitGoal(), animate);
    }
    function fitGoal() {
      // Leaves out the strip of the help in the bottom left, so it does not cover a point
      const hint = [...wrap.querySelectorAll('.tag-map-hint')].find(h => h.offsetHeight);
      const hb = hint ? hint.offsetHeight + 8 : 0;
      // The extent measured with the labels, so the outermost label is not cut off either.
      // Zoomed out, a label does not go below the MIN_K size, so the zoom settles in a few steps.
      let k = 1, x0, y0, x1, y1;
      for (let it = 0; it < 4; it++) {
        const s = Math.max(1, MIN_K / k);
        x0 = y0 = Infinity; x1 = y1 = -Infinity;
        nodes.forEach(n => {
          x0 = Math.min(x0, n.x + n.box.x0 * s); y0 = Math.min(y0, n.y + n.box.y0 * s);
          x1 = Math.max(x1, n.x + n.box.x1 * s); y1 = Math.max(y1, n.y + n.box.y1 * s);
        });
        k = Math.min(W / (x1 - x0 + 40), (H - hb) / (y1 - y0 + 40), 2.5);
      }
      return { k, x: -k * (x0 + x1) / 2, y: -k * (y0 + y1) / 2 - hb / 2 };
    }
    // Computes from the target view, so quick successive scrolls add up exactly
    function zoomAt(px, py, factor) {
      const k = Math.max(0.2, Math.min(5, goal.k * factor));
      setView({ k, x: px - (px - goal.x) * (k / goal.k), y: py - (py - goal.y) * (k / goal.k) }, true);
    }
    // Screen coordinates → viewBox coordinates
    function toSvg(e) {
      const p = svg.createSVGPoint();
      p.x = e.clientX; p.y = e.clientY;
      return p.matrixTransform(svg.getScreenCTM().inverse());
    }
    // viewBox coordinates → graph coordinates
    function toGraph(p) { return { x: (p.x - view.x) / view.k, y: (p.y - view.y) / view.k }; }

    // ===== Animation while dragging =====
    let running = false, dragging = null;
    function loop() {
      sim.tick(); draw();
      if (sim.alpha > 0.005 || dragging !== null) requestAnimationFrame(loop);
      else running = false;
    }
    function wake() {
      sim.alphaTarget = 0.3;
      sim.alpha = Math.max(sim.alpha, 0.3);
      if (!running) { running = true; requestAnimationFrame(loop); }
    }

    // ===== Mouse/touch: dragging a point, panning the background, two-finger zoom, tap =====
    const pts = new Map();          // active pointers (fingers/mouse): pointerId → viewBox point
    let pan = null, pinch = null, moved = 0, down = null, dragStarted = false;
    function startPan(p) {
      Object.assign(view, goal);   // do not jump during a running zoom animation either
      pan = { x: p.x - view.x, y: p.y - view.y };
    }
    function pinchState() {
      const [a, b] = [...pts.values()];
      return { m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    }
    svg.addEventListener('pointerdown', e => {
      const p = toSvg(e);
      if (e.isPrimary) { pts.clear(); pinch = null; }   // a lost release must not get stuck
      pts.set(e.pointerId, p);
      svg.setPointerCapture(e.pointerId);
      if (pts.size === 2) {
        // Second finger: two-finger zoom and move instead of dragging a point or panning
        if (dragging !== null) { nodes[dragging].fixed = false; dragging = null; sim.alphaTarget = 0; }
        pan = null;
        moved = Infinity;          // this can no longer become a tap
        Object.assign(view, goal);
        const s = pinchState();
        pinch = { d: s.d, k: view.k, gm: toGraph(s.m) };
        return;
      }
      if (pts.size > 2) return;
      const a = e.target.closest('.node');
      moved = 0;
      down = { x: e.clientX, y: e.clientY };
      if (a) {
        // The simulation starts only on a real drag: a plain click does not move the graph,
        // so a second click finds the point in the same place
        dragging = groups.indexOf(a);
        nodes[dragging].fixed = true;
        dragStarted = false;
      } else {
        startPan(p);
      }
    });
    svg.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      const p = toSvg(e);
      pts.set(e.pointerId, p);
      if (pinch) {
        // The graph point between the two fingers stays at their midpoint, the ratio of distances zooms
        const s = pinchState();
        const k = Math.max(0.2, Math.min(5, pinch.k * s.d / pinch.d));
        setView({ k, x: s.m.x - pinch.gm.x * k, y: s.m.y - pinch.gm.y * k }, false);
        return;
      }
      if (dragging === null && !pan) return;
      // Movement measured on screen from the press position (on touch, movementX is not reliable everywhere)
      moved = Math.max(moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
      if (dragging !== null) {
        if (!dragStarted) {
          if (moved <= (e.pointerType === 'mouse' ? 4 : 10)) return;
          dragStarted = true;
          wake();
        }
        const q = toGraph(p);
        nodes[dragging].x = q.x; nodes[dragging].y = q.y;
      } else {
        setView({ x: p.x - pan.x, y: p.y - pan.y, k: goal.k }, false);
      }
    });
    function release() {
      if (dragging !== null) nodes[dragging].fixed = false;
      dragging = null; pan = null;
      sim.alphaTarget = 0;   // after release the graph calms down gradually
    }
    // Because of pointer capture the click goes to the map, not to the point: opening is
    // done here, if the point was pressed and released without a drag.
    // On touch the first tap only highlights (there is no hover), the second opens.
    svg.addEventListener('pointerup', e => {
      if (!pts.delete(e.pointerId)) return;
      if (pinch) {
        if (pts.size < 2) {
          pinch = null;
          // If one finger stays down, a plain pan continues from there without a jump
          if (pts.size === 1) startPan([...pts.values()][0]);
        }
        return;
      }
      const tap = moved <= (e.pointerType === 'mouse' ? 4 : 10);
      if (dragging !== null && tap) {
        const i = dragging, url = nodes[i].url;
        release();
        if (armed !== i) { armed = i; focus(i); return; }   // first click/tap: select
        location.href = url;
        return;
      }
      if (pan && tap) { armed = null; blur(); }   // click on empty space: deselect
      release();
    });
    svg.addEventListener('pointercancel', e => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      release();
    });
    // With mouse/touch pointerup opens; the native link should only work from the keyboard (Enter),
    // otherwise some browsers would open it twice, or open it after a drag too.
    svg.addEventListener('click', e => {
      if (e.detail !== 0 && e.target.closest('.node')) e.preventDefault();
    }, true);

    svg.addEventListener('wheel', e => {
      e.preventDefault();
      const p = toSvg(e);
      // Proportional zoom: tiny steps on a touchpad, ~18% per notch on a mouse wheel
      const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 800 : 1);
      zoomAt(p.x, p.y, Math.exp(-Math.max(-100, Math.min(100, dy)) * 0.002));
    }, { passive: false });

    wrap.querySelector('.tag-map-controls').addEventListener('click', e => {
      const z = e.target.closest('button');
      if (!z) return;
      if (z.dataset.zoom === 'fit') fit(true);
      else zoomAt(0, 0, z.dataset.zoom === 'in' ? 1.3 : 1 / 1.3);
    });

    // ===== Highlight: the point and its neighbours, the rest fades =====
    // armed: the point already clicked/tapped once; the second click opens it
    let focused = null, armed = null;
    function focus(i) {
      blur();
      focused = i;
      svg.classList.add('has-focus');
      mark(i, 'hl', true);
      neighbors[i].forEach(j => mark(j, 'hl', true));
      placeLabel(i);
      neighbors[i].forEach(placeLabel);
      links.forEach((l, k) => lines[k].classList.toggle('hl', l.s === i || l.t === i));
    }
    function blur() {
      focused = null;
      svg.classList.remove('has-focus');
      nodes.forEach((n, i) => mark(i, 'hl', false));
      lines.forEach(li => li.classList.remove('hl'));
    }
    // Hover only with a mouse; on touch the tap handles highlighting.
    // Leaving the point with the mouse brings back the highlight of the selected point.
    groups.forEach((gr, i) => {
      gr.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && dragging === null) focus(i); });
      gr.addEventListener('pointerleave', e => {
        if (e.pointerType !== 'mouse' || dragging !== null) return;
        if (armed !== null) focus(armed); else blur();
      });
      gr.addEventListener('focus', () => focus(i));
      // If focus moves elsewhere (e.g. to a button), the selection ends too: two clicks are needed again
      gr.addEventListener('blur', () => { armed = null; blur(); });
    });

    // If the initial view zooms out below MIN_K (on mobile), points and labels are s times larger than the
    // simulation's boxes and touch: then the overlaps are resolved again with the enlarged boxes.
    // After pushing apart, the view zooms out a little more, so a few rounds until s settles. On desktop s = 1.
    for (let it = 0, used = 1; it < 3; it++) {
      const s = Math.max(1, MIN_K / fitGoal().k);
      if (s <= used * 1.01) break;
      used = s;
      const orig = nodes.map(n => n.box);
      nodes.forEach(n => { n.box = { x0: n.box.x0 * s, x1: n.box.x1 * s, y0: n.box.y0 * s, y1: n.box.y1 * s }; });
      sim.settle();
      nodes.forEach((n, i) => { n.box = orig[i]; });
    }

    draw();
    fit();

    // /tags/?focus=<article path>#map: arriving from the mini-map the article sits in the centre, highlighted;
    // one more click opens it
    const f = new URLSearchParams(location.search).get('focus');
    const fi = f ? index.get('p:' + f) : undefined;
    if (fi !== undefined) {
      const n = nodes[fi], k = Math.max(goal.k, 1.2);
      setView({ k, x: -k * n.x, y: -k * n.y }, false);
      armed = fi;
      focus(fi);
    }
  }
  }

  // ===== Mini-map at the bottom of articles =====
  // The whole map, small and faint; only the article and its tags stand out, with names.
  // Not interactive: the whole box is a link to the large map. Built only near the viewport.
  function initMiniMaps() {
    const boxes = document.querySelectorAll('.mini-map[data-src]');
    if (!boxes.length) return;
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        buildMini(e.target);
      });
    }, { rootMargin: '300px' }) : null;
    boxes.forEach(box => {
      box.hidden = false;
      if (io) io.observe(box); else buildMini(box);
    });
  }

  async function buildMini(box) {
    const svg = box.querySelector('svg');
    const [data] = await Promise.all([loadGraph(box.dataset.src), document.fonts.ready]);
    const { nodes, links, neighbors, index } = initGraph(data);
    const me = index.get(box.dataset.node);
    if (me === undefined) { box.hidden = true; return; }

    // Measuring with the same style as on the large map, so the layout is the same too
    const probe = el('g');
    svg.appendChild(probe);
    const texts = nodes.map(n => {
      const lg = el('g', { class: nodeClass(n) });
      const t = makeLabel(n);
      lg.appendChild(t);
      probe.appendChild(lg);
      return t;
    });
    await loadLabelFonts(texts);
    measure(nodes, texts);
    probe.remove();
    makeSim(nodes, links).run();

    const r = svg.getBoundingClientRect();
    const W = r.width || 600, H = r.height || 220;
    svg.setAttribute('viewBox', `${-W / 2} ${-H / 2} ${W} ${H}`);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    nodes.forEach(n => { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y); });
    const k = Math.min(W / (x1 - x0 + 40), H / (y1 - y0 + 40));
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const P = n => ({ x: (n.x - cx) * k, y: (n.y - cy) * k });

    // Highlighted: the article and its tags; the other points and lines are a faint background
    const hl = new Set([me, ...neighbors[me]]);
    const lineLayer = el('g', { class: 'map-links' });
    const nodeLayer = el('g', { class: 'map-nodes' });
    const labelLayer = el('g', { class: 'map-labels' });
    links.forEach(l => {
      const a = P(nodes[l.s]), b = P(nodes[l.t]);
      const on = l.s === me || l.t === me;
      lineLayer.appendChild(el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: on ? 'hl' : '' }));
    });
    // Points shrink with the map (radius at least 1.5 px), labels stay at a readable size
    const dotR = (n, i) => i === me ? 4.5 : Math.max(1.5, n.r * k * (hl.has(i) ? 1.6 : 1));
    const items = [];
    nodes.forEach((n, i) => {
      const p = P(n), on = hl.has(i);
      const cls = nodeClass(n) + (on ? ' hl' : '');
      const dot = el('g', { class: cls, transform: `translate(${p.x},${p.y})` });
      dot.appendChild(el('circle', { r: dotR(n, i) }));
      (on ? labelLayer : nodeLayer).appendChild(dot);
      if (!on) return;
      const lg = el('g', { class: cls, transform: `translate(${p.x},${p.y})` });
      const t = el('text', { x: 0, y: 0 });
      wrapLabel(t, n.label, n.kind === 'post' ? 24 : Infinity);
      lg.appendChild(t);
      items.push({ i, p, t, off: dotR(n, i) + 3 });
    });
    svg.classList.add('has-focus');
    svg.append(lineLayer, nodeLayer, labelLayer);

    // On the zoomed-out map the highlighted labels would touch: each goes to the first free spot
    // (right, left, above, below). First the article, then the tags by size; whatever does not
    // fit anywhere stays hidden (it is there on the large map).
    items.sort((a, b) => (a.i === me ? -1 : b.i === me ? 1 : (nodes[b.i].count || 0) - (nodes[a.i].count || 0)));
    const placed = [];
    const over = (r, o) => Math.min(r.x1, o.x1) - Math.max(r.x0, o.x0) > -3 && Math.min(r.y1, o.y1) - Math.max(r.y0, o.y0) > -1;
    items.forEach(it => {
      labelLayer.appendChild(it.t.parentNode);
      const set = (anchor, x, y) => {
        it.t.setAttribute('text-anchor', anchor);
        it.t.setAttribute('x', x); it.t.setAttribute('y', y);
        it.t.querySelectorAll('tspan').forEach(s => s.setAttribute('x', x));
      };
      const spots = [['start', it.off, 4], ['end', -it.off, 4], ['middle', 0, -it.off - 3], ['middle', 0, it.off + 11]];
      for (const [anchor, x, y] of spots) {
        set(anchor, x, y);
        const b = it.t.getBBox();
        const r = { x0: it.p.x + b.x, x1: it.p.x + b.x + b.width, y0: it.p.y + b.y, y1: it.p.y + b.y + b.height };
        const inside = r.x0 > -W / 2 + 4 && r.x1 < W / 2 - 4 && r.y0 > -H / 2 + 2 && r.y1 < H / 2 - 2;
        if (inside && !placed.some(o => over(r, o))) { placed.push(r); return; }
      }
      if (it.i === me) { set('start', it.off, 4); return; }
      it.t.parentNode.remove();
    });
  }
})();
