/*
 * Skills web: a radial "spider web" of skills, grouped by category.
 * Data comes from window.SKILLS_DATA (built by layouts/_default/skills.html from data/skills.yaml).
 * No dependencies: plain SVG, pointer events for pan / pinch, wheel for zoom.
 */
(() => {
  "use strict";

  const DATA = window.SKILLS_DATA;
  const stage = document.getElementById("skills-stage");
  const svg = document.getElementById("skills-svg");
  if (!DATA || !stage || !svg) return;

  const panel = document.getElementById("skills-panel");
  const indexEl = document.getElementById("skills-index");
  const searchEl = document.getElementById("skills-search");
  const countEl = document.getElementById("skills-count");

  const NS = "http://www.w3.org/2000/svg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------ data */

  const items = DATA.items || {};
  const categories = (DATA.categories || []).map((c) => ({ ...c, type: "cat", skills: [] }));
  const catById = new Map(categories.map((c) => [c.id, c]));

  const skills = (DATA.skills || [])
    .map((s) => ({ ...s, type: "skill", items: (s.items || []).filter((k) => items[k]) }))
    .filter((s) => s.items.length && catById.has(s.cat));
  const skillById = new Map(skills.map((s) => [s.id, s]));
  skills.forEach((s) => {
    s.category = catById.get(s.cat);
    s.category.skills.push(s);
  });
  const cats = categories.filter((c) => c.skills.length);

  // Which skills share evidence with which (the "threads" of the web).
  const itemSkills = new Map();
  skills.forEach((s) =>
    s.items.forEach((k) => {
      if (!itemSkills.has(k)) itemSkills.set(k, []);
      itemSkills.get(k).push(s);
    }),
  );
  skills.forEach((s) => {
    const shared = new Map();
    s.items.forEach((k) =>
      itemSkills.get(k).forEach((o) => {
        if (o !== s) shared.set(o, (shared.get(o) || 0) + 1);
      }),
    );
    s.related = [...shared.entries()].sort((a, b) => b[1] - a[1] || a[0].label.localeCompare(b[0].label));
  });
  cats.forEach((c) => {
    c.items = [...new Set(c.skills.flatMap((s) => s.items))];
  });

  /* ---------------------------------------------------------------- layout */

  const R_CENTER = 56;
  const R_CAT = 215;
  const R_SKILL = 480;
  const GAP = 1.3; // empty slots between two categories
  const totalSlots = skills.length + GAP * cats.length;
  const slot = (2 * Math.PI) / totalSlots;
  const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];

  let angle = -Math.PI / 2 - (slot * (cats[0].skills.length + GAP)) / 2;
  cats.forEach((c) => {
    const start = angle + (slot * GAP) / 2;
    c.skills.forEach((s, i) => {
      s.angle = start + slot * (i + 0.5);
      s.radius = R_SKILL + (i % 2 ? 30 : 0);
      [s.x, s.y] = polar(s.angle, s.radius);
      s.r = 7 + 3.1 * Math.sqrt(s.items.length);
    });
    c.angle = start + (slot * c.skills.length) / 2;
    [c.x, c.y] = polar(c.angle, R_CAT);
    c.r = 46;
    angle = start + slot * c.skills.length + (slot * GAP) / 2;
  });
  const EXTENT = R_SKILL + 30 + 20 + 240; // outermost label tip, roughly

  /* --------------------------------------------------------------- drawing */

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  };
  const colorOf = (c) => `var(--sk-${c.color || c.id})`;

  // Deterministic pseudo-random numbers so the web looks hand-spun but never changes.
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  const defs = el("defs", {}, svg);
  const clip = el("clipPath", { id: "sk-photo-clip" }, defs);
  el("circle", { r: R_CENTER - 5 }, clip);
  const glow = el("radialGradient", { id: "sk-glow" }, defs);
  el("stop", { offset: "0%", "stop-color": "var(--sk-glow)", "stop-opacity": "1" }, glow);
  el("stop", { offset: "100%", "stop-color": "var(--sk-glow)", "stop-opacity": "0" }, glow);

  const world = el("g", { class: "sk-world" }, svg);
  el("circle", { r: R_SKILL + 120, fill: "url(#sk-glow)", class: "sk-halo" }, world);

  // The web itself: irregular spokes and sagging rings.
  const webLayer = el("g", { class: "sk-web", "aria-hidden": "true" }, world);
  const SPOKES = 30;
  const spokeAngles = Array.from({ length: SPOKES }, (_, i) => ((i + (rand() - 0.5) * 0.45) / SPOKES) * 2 * Math.PI);
  const webOuter = R_SKILL + 150;
  spokeAngles.forEach((a) => {
    const [x, y] = polar(a, webOuter);
    el("line", { x1: 0, y1: 0, x2: x.toFixed(1), y2: y.toFixed(1), class: "sk-web-spoke" }, webLayer);
  });
  for (let r = 92; r <= webOuter - 10; r += 58 + rand() * 10) {
    const pts = spokeAngles.map((a) => polar(a, r * (1 + (rand() - 0.5) * 0.05)));
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < SPOKES; i++) {
      const a0 = spokeAngles[i];
      let a1 = spokeAngles[(i + 1) % SPOKES];
      if (a1 < a0) a1 += 2 * Math.PI;
      const [cx, cy] = polar((a0 + a1) / 2, r * 0.9);
      const [px, py] = pts[(i + 1) % SPOKES];
      d += ` Q${cx.toFixed(1)},${cy.toFixed(1)} ${px.toFixed(1)},${py.toFixed(1)}`;
    }
    el("path", { d, class: "sk-web-ring" }, webLayer);
  }

  const edgeLayer = el("g", { class: "sk-edges" }, world);
  const threadLayer = el("g", { class: "sk-threads" }, world);
  const nodeLayer = el("g", { class: "sk-nodes" }, world);

  const edgesOf = new Map(); // node id -> edge elements touching it
  const addEdge = (key, path) => {
    if (!edgesOf.has(key)) edgesOf.set(key, []);
    edgesOf.get(key).push(path);
  };

  cats.forEach((c) => {
    const [sx, sy] = polar(c.angle, R_CENTER);
    const line = el("path", { d: `M${sx},${sy} L${c.x},${c.y}`, class: "sk-edge sk-edge-cat", style: `--c:${colorOf(c)}` }, edgeLayer);
    addEdge(`cat:${c.id}`, line);
    c.skills.forEach((s) => {
      const [x1, y1] = polar(c.angle, R_CAT + 110);
      const [x2, y2] = polar(s.angle, s.radius - 120);
      const p = el(
        "path",
        {
          d: `M${c.x.toFixed(1)},${c.y.toFixed(1)} C${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${s.x.toFixed(1)},${s.y.toFixed(1)}`,
          class: "sk-edge",
          style: `--c:${colorOf(c)}`,
        },
        edgeLayer,
      );
      addEdge(`cat:${c.id}`, p);
      addEdge(`skill:${s.id}`, p);
    });
  });

  const nodeEls = new Map(); // "skill:id" / "cat:id" -> <g>
  let order = 0;

  // Centre: my photo.
  const center = el("g", { class: "sk-center", tabindex: "0", role: "button", "aria-label": "Show the whole web" }, nodeLayer);
  const centerInner = el("g", { class: "sk-pop", style: "--i:0" }, center);
  el("circle", { r: R_CENTER + 6, class: "sk-center-ring" }, centerInner);
  el("circle", { r: R_CENTER - 2, class: "sk-center-bg" }, centerInner);
  if (DATA.photo) {
    el(
      "image",
      { href: DATA.photo, x: -(R_CENTER - 5), y: -(R_CENTER - 5), width: 2 * (R_CENTER - 5), height: 2 * (R_CENTER - 5), "clip-path": "url(#sk-photo-clip)", preserveAspectRatio: "xMidYMid slice" },
      centerInner,
    );
  }

  cats.forEach((c) => {
    const g = el("g", { class: "sk-node sk-cat", transform: `translate(${c.x.toFixed(1)},${c.y.toFixed(1)})`, tabindex: "0", role: "button", "aria-label": `${c.label}: ${c.skills.length} skills`, "data-key": `cat:${c.id}`, style: `--c:${colorOf(c)}` }, nodeLayer);
    const inner = el("g", { class: "sk-pop", style: `--i:${++order}` }, g);
    el("circle", { r: c.r + 7, class: "sk-cat-ring" }, inner);
    el("circle", { r: c.r, class: "sk-dot" }, inner);
    const lines = c.lines && c.lines.length ? c.lines : [c.label];
    const t = el("text", { class: "sk-cat-label", "text-anchor": "middle" }, inner);
    lines.forEach((line, i) => {
      const ts = el("tspan", { x: 0, y: ((i - (lines.length - 1) / 2) * 15 + 4.5).toFixed(1) }, t);
      ts.textContent = line;
    });
    nodeEls.set(`cat:${c.id}`, g);
  });

  skills.forEach((s) => {
    const c = s.category;
    const g = el("g", { class: "sk-node sk-skill", transform: `translate(${s.x.toFixed(1)},${s.y.toFixed(1)})`, tabindex: "0", role: "button", "aria-label": `${s.label}: shown in ${s.items.length} ${s.items.length > 1 ? "places" : "place"}`, "data-key": `skill:${s.id}`, style: `--c:${colorOf(c)}` }, nodeLayer);
    const inner = el("g", { class: "sk-pop", style: `--i:${++order}` }, g);
    el("circle", { r: s.r + 9, class: "sk-hit" }, inner);
    el("circle", { r: s.r, class: "sk-dot" }, inner);
    if (s.items.length > 1) {
      const n = el("text", { class: "sk-dot-count", "text-anchor": "middle", y: 4 }, inner);
      n.textContent = s.items.length;
    }
    const deg = (s.angle * 180) / Math.PI;
    const left = Math.cos(s.angle) < 0;
    const label = el(
      "text",
      {
        class: "sk-label",
        transform: `rotate(${(left ? deg + 180 : deg).toFixed(2)})`,
        x: (left ? -1 : 1) * (s.r + 9),
        y: 4.5,
        "text-anchor": left ? "end" : "start",
      },
      inner,
    );
    label.textContent = s.label;
    nodeEls.set(`skill:${s.id}`, g);
  });

  /* ------------------------------------------------------------ pan & zoom */

  const view = { k: 1, x: 0, y: 0 };
  const K_MIN = 0.22;
  const K_MAX = 4;
  let anim = null;
  let userMoved = false;

  const size = () => {
    const r = svg.getBoundingClientRect();
    return { w: r.width, h: r.height };
  };
  const clampK = (k) => Math.min(K_MAX, Math.max(K_MIN, k));
  const apply = () => {
    world.setAttribute("transform", `translate(${view.x.toFixed(2)},${view.y.toFixed(2)}) scale(${view.k.toFixed(4)})`);
    svg.classList.toggle("is-far", view.k < 0.5);
  };
  const isSmall = () => window.innerWidth < 760;
  // Space the open panel covers: on the right on wide screens, at the bottom on phones.
  const panelSpace = () => {
    if (panel.hidden) return { right: 0, bottom: 0 };
    const p = panel.getBoundingClientRect();
    if (isSmall()) return { right: 0, bottom: Math.max(0, svg.getBoundingClientRect().bottom - p.top) };
    return { right: p.width + 24, bottom: 0 };
  };
  // Centre of the part of the stage that is not hidden behind the panel.
  const freeCenter = () => {
    const { w, h } = size();
    const s = panelSpace();
    return { cx: (w - s.right) / 2, cy: (h - s.bottom) / 2 };
  };
  const fitK = () => {
    const { w, h } = size();
    return clampK((Math.min(w - panelSpace().right, h) / (2 * EXTENT)) * 0.98);
  };
  const fitView = () => {
    const { w, h } = size();
    return { k: fitK(), x: (w - panelSpace().right) / 2, y: h / 2 };
  };
  const animateTo = (target, ms = 520) => {
    if (anim) cancelAnimationFrame(anim);
    if (reduceMotion) {
      Object.assign(view, target);
      apply();
      return;
    }
    const from = { ...view };
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - t, 3);
      view.k = from.k + (target.k - from.k) * e;
      view.x = from.x + (target.x - from.x) * e;
      view.y = from.y + (target.y - from.y) * e;
      apply();
      anim = t < 1 ? requestAnimationFrame(step) : null;
    };
    anim = requestAnimationFrame(step);
  };
  const zoomAt = (px, py, factor) => {
    const k = clampK(view.k * factor);
    view.x = px - ((px - view.x) * k) / view.k;
    view.y = py - ((py - view.y) * k) / view.k;
    view.k = k;
    apply();
  };
  // Skills: zoom in enough to read labels. Fields: zoom so the whole fan of skills fits.
  const focusOn = (n) => {
    const base = fitK();
    const k = clampK(n.type === "cat" ? base * 1.45 : Math.max(view.k, base * 2.1, isSmall() ? 0.7 : 0));
    const { cx, cy } = freeCenter();
    animateTo({ k, x: cx - n.x * k, y: cy - n.y * k });
  };

  svg.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      if (anim) cancelAnimationFrame(anim), (anim = null);
      const r = svg.getBoundingClientRect();
      const unit = e.deltaMode === 1 ? 0.05 : e.deltaMode === 2 ? 1 : 0.0016;
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * unit));
      userMoved = true;
    },
    { passive: false },
  );

  // Pointer handling: one pointer pans, two pointers pinch. A press that barely moves is a click.
  const pointers = new Map();
  let press = null;
  let pinch = null;

  svg.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button > 0) return;
    if (anim) cancelAnimationFrame(anim), (anim = null);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    svg.setPointerCapture(e.pointerId);
    if (pointers.size === 1) {
      const target = e.target.closest && e.target.closest("[data-key], .sk-center");
      press = { x: e.clientX, y: e.clientY, target, moved: false };
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      if (press) press.moved = true;
    }
  });

  svg.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    const cur = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, cur);
    if (pointers.size === 1 && press) {
      if (!press.moved && Math.hypot(cur.x - press.x, cur.y - press.y) > 5) {
        press.moved = true;
        svg.classList.add("is-dragging");
      }
      if (press.moved) {
        view.x += cur.x - prev.x;
        view.y += cur.y - prev.y;
        apply();
        userMoved = true;
      }
    } else if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const r = svg.getBoundingClientRect();
      view.x += mx - pinch.mx;
      view.y += my - pinch.my;
      zoomAt(mx - r.left, my - r.top, d / (pinch.d || d));
      pinch = { d, mx, my };
      userMoved = true;
    }
  });

  const endPointer = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) {
      svg.classList.remove("is-dragging");
      if (press && !press.moved && e.type === "pointerup") activate(press.target);
      press = null;
    }
  };
  svg.addEventListener("pointerup", endPointer);
  svg.addEventListener("pointercancel", endPointer);

  // Keyboard: arrows pan, +/- zoom, Esc clears. Enter/Space on a focused node selects it.
  stage.addEventListener("keydown", (e) => {
    const node = e.target.closest && e.target.closest("[data-key], .sk-center");
    if ((e.key === "Enter" || e.key === " ") && node) {
      e.preventDefault();
      activate(node);
      return;
    }
    const { w, h } = size();
    const pan = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
    if (pan) {
      e.preventDefault();
      view.x += pan[0];
      view.y += pan[1];
      apply();
    } else if (e.key === "+" || e.key === "=") {
      zoomAt(w / 2, h / 2, 1.25);
    } else if (e.key === "-" || e.key === "_") {
      zoomAt(w / 2, h / 2, 0.8);
    } else if (e.key === "Escape") {
      select(null);
    }
  });

  stage.querySelectorAll("[data-zoom]").forEach((b) =>
    b.addEventListener("click", () => {
      const { w, h } = size();
      const mode = b.dataset.zoom;
      if (mode === "fit") return animateTo(fitView());
      const k = clampK(view.k * (mode === "in" ? 1.35 : 1 / 1.35));
      const { cx, cy } = freeCenter();
      animateTo({ k, x: cx - ((cx - view.x) * k) / view.k, y: cy - ((cy - view.y) * k) / view.k }, 260);
    }),
  );

  /* ---------------------------------------------------- highlight & select */

  let selected = null;
  let hovered = null;

  const litSetFor = (n) => {
    const keys = new Set();
    const edges = new Set();
    if (!n) return { keys, edges };
    if (n.type === "skill") {
      keys.add(`skill:${n.id}`).add(`cat:${n.cat}`);
      (edgesOf.get(`skill:${n.id}`) || []).forEach((p) => edges.add(p));
      n.related.forEach(([o]) => keys.add(`skill:${o.id}`));
    } else {
      keys.add(`cat:${n.id}`);
      n.skills.forEach((s) => keys.add(`skill:${s.id}`));
      (edgesOf.get(`cat:${n.id}`) || []).forEach((p) => edges.add(p));
    }
    return { keys, edges };
  };

  const drawThreads = (n) => {
    threadLayer.replaceChildren();
    if (!n || n.type !== "skill") return;
    n.related.forEach(([o, shared]) => {
      const mx = ((n.x + o.x) / 2) * 0.42;
      const my = ((n.y + o.y) / 2) * 0.42;
      el(
        "path",
        {
          d: `M${n.x.toFixed(1)},${n.y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${o.x.toFixed(1)},${o.y.toFixed(1)}`,
          class: "sk-thread",
          style: `--c:${colorOf(o.category)};--w:${(1 + shared * 0.7).toFixed(2)}`,
        },
        threadLayer,
      );
    });
  };

  const paint = () => {
    const n = selected || hovered;
    const { keys, edges } = litSetFor(n);
    svg.classList.toggle("is-focusing", !!n);
    nodeEls.forEach((g, key) => {
      g.classList.toggle("is-lit", keys.has(key));
      g.classList.toggle("is-selected", !!selected && key === `${selected.type}:${selected.id}`);
    });
    edgesOf.forEach((list) => list.forEach((p) => p.classList.toggle("is-lit", edges.has(p))));
    drawThreads(n);
    indexEl.querySelectorAll(".skill-chip").forEach((chip) => {
      chip.classList.toggle("is-selected", !!selected && selected.type === "skill" && chip.dataset.id === selected.id);
      chip.setAttribute("aria-pressed", chip.classList.contains("is-selected") ? "true" : "false");
    });
  };

  const nodeFromEl = (target) => {
    if (!target) return null;
    if (target.classList.contains("sk-center")) return "center";
    const [type, id] = (target.dataset.key || "").split(":");
    return type === "skill" ? skillById.get(id) : type === "cat" ? catById.get(id) : null;
  };

  const activate = (target) => {
    const n = nodeFromEl(target);
    if (n === "center") {
      select(null);
      animateTo(fitView());
      return;
    }
    if (!n) {
      select(null);
      return;
    }
    if (selected === n) {
      select(null);
      return;
    }
    select(n, { focus: true });
  };

  nodeLayer.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch") return;
    const n = nodeFromEl(e.target.closest("[data-key]"));
    if (n && n !== "center" && n !== hovered) {
      hovered = n;
      paint();
    }
  });
  nodeLayer.addEventListener("pointerout", (e) => {
    const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("[data-key]");
    if (hovered && !to) {
      hovered = null;
      paint();
    }
  });

  /* ----------------------------------------------------------------- panel */

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const plural = (n, word) => `${n} ${word}${n > 1 ? "s" : ""}`;

  const summarize = (keys) => {
    const byKind = {};
    keys.forEach((k) => {
      const kind = items[k].kind || "Project";
      byKind[kind] = (byKind[kind] || 0) + 1;
    });
    const order = ["Project", "Experience", "Paper", "Report"];
    return Object.keys(byKind)
      .sort((a, b) => order.indexOf(a) - order.indexOf(b))
      .map((kind) => plural(byKind[kind], kind.toLowerCase()))
      .join(" · ");
  };

  const itemCard = (k) => {
    const it = items[k];
    const pdf = /\.pdf($|[?#])/i.test(it.url);
    const thumb = it.image
      ? `<span class="sk-item-thumb"><img src="${esc(it.image)}" alt="" loading="lazy"></span>`
      : `<span class="sk-item-thumb sk-item-thumb-empty" aria-hidden="true">${pdf ? "PDF" : "★"}</span>`;
    return `<li><a class="sk-item" href="${esc(it.url)}"${pdf ? ' target="_blank" rel="noopener"' : ""}>${thumb}<span class="sk-item-body"><span class="sk-item-kind">${esc(it.kind || "Project")}</span><strong class="sk-item-title">${esc(it.title)}</strong>${it.desc ? `<span class="sk-item-desc">${esc(it.desc)}</span>` : ""}</span><span class="sk-item-arrow" aria-hidden="true">${pdf ? "↗" : "→"}</span></a></li>`;
  };

  const chip = (s, extra = "") => `<button type="button" class="skill-chip sk-panel-chip" data-id="${esc(s.id)}" style="--c:${colorOf(s.category)}"><span class="skill-chip-dot"></span>${esc(s.label)}${extra}</button>`;

  const renderPanel = (n) => {
    if (!n) {
      panel.hidden = true;
      panel.innerHTML = "";
      return;
    }
    const c = n.type === "skill" ? n.category : n;
    let html = `<button type="button" class="sk-panel-close" aria-label="Close">×</button>`;
    if (n.type === "skill") {
      html += `<p class="sk-panel-cat" style="--c:${colorOf(c)}"><span class="skill-chip-dot"></span>${esc(c.label)}</p>`;
      html += `<h2 class="sk-panel-title">${esc(n.label)}</h2>`;
      if (n.note) html += `<p class="sk-panel-note">${esc(n.note)}</p>`;
      html += `<p class="sk-panel-meta">Shows up in ${summarize(n.items)}</p>`;
      html += `<ul class="sk-items">${n.items.map(itemCard).join("")}</ul>`;
      if (n.related.length) {
        html += `<h3 class="sk-panel-sub">Used together with</h3><div class="sk-panel-chips">${n.related
          .slice(0, 10)
          .map(([o]) => chip(o))
          .join("")}</div>`;
      }
    } else {
      html += `<p class="sk-panel-cat" style="--c:${colorOf(c)}"><span class="skill-chip-dot"></span>Field</p>`;
      html += `<h2 class="sk-panel-title">${esc(c.label)}</h2>`;
      if (c.blurb) html += `<p class="sk-panel-note">${esc(c.blurb)}</p>`;
      html += `<p class="sk-panel-meta">${plural(c.skills.length, "skill")} across ${summarize(c.items)}</p>`;
      html += `<div class="sk-panel-chips">${c.skills.map((s) => chip(s, ` <small>${s.items.length}</small>`)).join("")}</div>`;
      html += `<h3 class="sk-panel-sub">Where it comes from</h3><ul class="sk-items">${c.items.map(itemCard).join("")}</ul>`;
    }
    panel.innerHTML = html;
    panel.hidden = false;
    panel.scrollTop = 0;
  };

  panel.addEventListener("click", (e) => {
    if (e.target.closest(".sk-panel-close")) {
      select(null);
      return;
    }
    const c = e.target.closest(".skill-chip");
    if (c && skillById.has(c.dataset.id)) select(skillById.get(c.dataset.id), { focus: true });
  });

  function select(n, { focus = false, updateHash = true } = {}) {
    selected = n;
    hovered = null;
    renderPanel(n);
    paint();
    if (n && focus) focusOn(n);
    if (updateHash) {
      const hash = n ? `#${n.type === "cat" ? "field-" : ""}${n.id}` : " ";
      history.replaceState(null, "", hash === " " ? location.pathname + location.search : hash);
    }
  }

  /* ----------------------------------------------------- index & search */

  const allItemCount = new Set(skills.flatMap((s) => s.items)).size;
  const baseCount = `${skills.length} skills · ${allItemCount} projects and experiences`;
  countEl.textContent = baseCount;

  indexEl.innerHTML = cats
    .map(
      (c) => `<div class="skills-group" style="--c:${colorOf(c)}">
        <button type="button" class="skills-group-title" data-cat="${esc(c.id)}"><span class="skill-chip-dot"></span>${esc(c.label)}<span class="skills-group-count">${c.skills.length}</span></button>
        <div class="skills-group-chips">${c.skills
          .slice()
          .sort((a, b) => b.items.length - a.items.length || a.label.localeCompare(b.label))
          .map((s) => `<button type="button" class="skill-chip" data-id="${esc(s.id)}" aria-pressed="false"><span class="skill-chip-dot"></span>${esc(s.label)}<small>${s.items.length}</small></button>`)
          .join("")}</div>
      </div>`,
    )
    .join("");

  const bringStageIntoView = () => {
    const r = stage.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) stage.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  };

  indexEl.addEventListener("click", (e) => {
    const c = e.target.closest(".skill-chip");
    const g = e.target.closest(".skills-group-title");
    const n = c ? skillById.get(c.dataset.id) : g ? catById.get(g.dataset.cat) : null;
    if (!n) return;
    bringStageIntoView();
    // Wait for the panel to open (it changes the free space) before centring.
    select(n);
    requestAnimationFrame(() => focusOn(n));
  });

  const haystack = (s) =>
    [s.label, s.category.label, s.note, ...s.items.map((k) => `${items[k].title} ${items[k].kind}`)].join(" ").toLowerCase();
  skills.forEach((s) => (s.hay = haystack(s)));

  searchEl.addEventListener("input", () => {
    const q = searchEl.value.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    const matches = new Set(terms.length ? skills.filter((s) => terms.every((t) => s.hay.includes(t))).map((s) => s.id) : []);
    svg.classList.toggle("is-searching", terms.length > 0);
    nodeEls.forEach((g, key) => {
      const [type, id] = key.split(":");
      g.classList.toggle("is-match", type === "skill" ? matches.has(id) : [...matches].some((m) => skillById.get(m).cat === id));
    });
    indexEl.querySelectorAll(".skills-group").forEach((group) => {
      let visible = 0;
      group.querySelectorAll(".skill-chip").forEach((chip) => {
        const show = !terms.length || matches.has(chip.dataset.id);
        chip.hidden = !show;
        if (show) visible++;
      });
      group.hidden = visible === 0;
    });
    countEl.textContent = terms.length ? (matches.size ? `${plural(matches.size, "skill")} found` : "Nothing found, try another word") : baseCount;
  });
  searchEl.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const first = indexEl.querySelector(".skill-chip:not([hidden])");
    if (first) first.click();
  });

  /* ------------------------------------------------------------------ boot */

  const boot = () => {
    Object.assign(view, fitView());
    apply();
    const hash = decodeURIComponent(location.hash.slice(1));
    const n = hash.startsWith("field-") ? catById.get(hash.slice(6)) : skillById.get(hash);
    if (n) {
      select(n, { updateHash: false });
      requestAnimationFrame(() => focusOn(n));
    }
    requestAnimationFrame(() => svg.classList.add("is-ready"));
  };
  boot();

  if ("ResizeObserver" in window) {
    let last = size();
    new ResizeObserver(() => {
      const now = size();
      if (Math.abs(now.w - last.w) < 2 && Math.abs(now.h - last.h) < 2) return;
      if (!userMoved && !selected) Object.assign(view, fitView());
      else {
        view.x += (now.w - last.w) / 2;
        view.y += (now.h - last.h) / 2;
      }
      last = now;
      apply();
    }).observe(svg);
  }
})();
