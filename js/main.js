/* Nuvio · web oficial. Sin dependencias. */
(() => {
  "use strict";
  const C = window.NUVIO_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ---------- OJOS ----------
     Misma geometría que _dibujar_ojos_nuvio() de panel.py:
     óvalos de 12×18 separados 36, con halo suave y brillo. */
  const COL = "#80D0F0", HI = "#C6EAF8";
  const f = n => +n.toFixed(2);

  function eyesSVG(expr) {
    const sep = 36, rx = 12, ry = 18;
    let out = `<svg viewBox="-72 -42 144 84" aria-hidden="true"><g class="gaze">`;
    for (const lado of [-1, 1]) {
      const x = lado * sep;
      out += `<g class="eye">`;
      if (expr === "sonrisa") {
        const d = `M${f(x - rx * 1.1)} 4.95A${f(rx * 1.1)} 13.05 0 0 1 ${f(x + rx * 1.1)} 4.95`;
        out += `<path d="${d}" fill="none" stroke="${COL}" stroke-opacity=".14" stroke-width="12"/>` +
               `<path d="${d}" fill="none" stroke="${COL}" stroke-opacity=".95" stroke-width="5"/>`;
      } else {
        const k = expr === "sorpresa" ? 1.18 : 1;
        const alto = ry * (expr === "concentracion" ? 0.5 : 1) * k;
        const ancho = rx * (expr === "sorpresa" ? 1.1 : 1);
        for (const [g, t] of [[14, .05], [9, .09], [4.5, .16]]) {
          out += `<ellipse cx="${x}" cy="0" rx="${f(ancho + g)}" ry="${f(alto + g)}" fill="${COL}" fill-opacity="${t * .88}"/>`;
        }
        out += `<ellipse cx="${x}" cy="0" rx="${f(ancho)}" ry="${f(alto)}" fill="${COL}" fill-opacity=".95"/>`;
        if (alto > ry * .7) {
          out += `<ellipse cx="${f(x - ancho * .2)}" cy="${f(-alto * .37)}" rx="${f(ancho * .25)}" ry="${f(alto * .25)}" fill="${HI}"/>`;
        }
        if (expr === "concentracion") {
          out += `<line x1="${f(x - lado * rx * 1.1)}" y1="${f(-alto - 7)}" x2="${f(x + lado * rx * 1.1)}" y2="${f(-alto - 2)}" stroke="${COL}" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`;
        }
      }
      out += `</g>`;
    }
    return out + `</g></svg>`;
  }

  const mounts = $$("[data-eyes]").map(host => {
    const m = { host, follow: "follow" in host.dataset, gx: 0, gy: 0 };
    m.set = expr => {
      host.innerHTML = eyesSVG(expr);
      m.eyes = $$(".eye", host);
      m.gaze = $(".gaze", host);
    };
    m.set(host.dataset.expr || "reposo");
    if ("wake" in host.dataset && !reduce) {          // única entrada orquestada: Nuvio despierta
      m.eyes.forEach(e => e.classList.add("sleep"));
      setTimeout(() => m.eyes.forEach(e => e.classList.remove("sleep")), 500);
    }
    return m;
  });

  const look = (m, x, y) => {
    m.gx = x; m.gy = y;
    if (m.gaze) m.gaze.style.transform = `translate(${f(x)}px,${f(y)}px)`;
  };
  const blink = m => {
    m.eyes.forEach(e => e.classList.add("shut"));
    setTimeout(() => m.eyes.forEach(e => e.classList.remove("shut")), 130);
  };

  if (!reduce) {
    // Parpadeo y mirada ociosa: lentos, irregulares, como alguien que piensa.
    const idle = () => {
      mounts.forEach(m => {
        if (m.pointerAt && Date.now() - m.pointerAt < 3000) return;
        if (Math.random() < .55) look(m, (Math.random() - .5) * 16, (Math.random() - .5) * 6);
      });
      setTimeout(idle, 2200 + Math.random() * 2600);
    };
    const blinker = () => {
      mounts.forEach(blink);
      if (Math.random() < .18) setTimeout(() => mounts.forEach(blink), 260);
      setTimeout(blinker, 2800 + Math.random() * 3600);
    };
    setTimeout(idle, 1800);
    setTimeout(blinker, 2600);

    // Los ojos siguen suavemente al cursor o al dedo.
    let ticking = false;
    addEventListener("pointermove", e => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        mounts.filter(m => m.follow).forEach(m => {
          const r = m.host.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
          const dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
          m.pointerAt = Date.now();
          look(m, Math.max(-1, Math.min(1, dx * 2)) * 11, Math.max(-1, Math.min(1, dy * 2)) * 5);
        });
      });
    }, { passive: true });
  }

  /* ---------- EXPRESIONES (control de usuario) ---------- */
  const demo = mounts.find(m => m.host.id === "demo-eyes");
  $$("#expr button").forEach(b => b.addEventListener("click", () => {
    $$("#expr button").forEach(x => x.setAttribute("aria-pressed", x === b));
    demo.set(b.dataset.expr);
    look(demo, demo.gx, demo.gy);
  }));

  /* ---------- NAVEGACIÓN ---------- */
  const nav = $("#nav"), menu = $("#menu"), btn = $("#menu-btn");
  const setMenu = open => {
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  btn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- APARICIONES AL DESPLAZAR ---------- */
  const rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: .15, rootMargin: "0px 0px -6% 0px" });
    rv.forEach(n => io.observe(n));
  } else rv.forEach(n => n.classList.add("in"));

  /* ---------- CAPTURAS ---------- */
  const shots = $("#shots");
  (C.screenshots || []).forEach(s => {
    if (!s.src && !C.showPendingFrames) return;
    const fig = el("figure", "shot rv");
    const fr = el("div", "frame");
    if (s.src) {
      const img = new Image();
      img.src = s.src; img.alt = s.alt || s.title; img.loading = "lazy"; img.decoding = "async";
      fr.append(img);
    } else fr.textContent = "Captura pendiente";
    fig.append(fr, el("figcaption", "", s.title));
    shots.append(fig);
    if (!reduce && "IntersectionObserver" in window) {
      new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { fig.classList.add("in"); o.disconnect(); } })).observe(fig);
    } else fig.classList.add("in");
  });

  /* ---------- VERSIONES Y DESCARGA ----------
     Los datos vienen de GitHub Releases (js/releases.js). Nada se escribe a mano en el HTML. */
  const mb = b => b ? (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace(".", ",") + " MB" : "";
  const fecha = d => { const t = new Date(d); return isNaN(t) ? "" : t.toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" }); };

  // Las notas se muestran siempre como texto (textContent): nunca se interpreta HTML.
  const limpiar = l => l
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")        // [texto](url) -> texto
    .replace(/<(script|style)[\s\S]*?<\/\1\s*>/gi, "")  // scripts y estilos, con su contenido
    .replace(/<[^>]*>/g, "")                          // el resto de etiquetas HTML fuera
    .replace(/^[\s#>*\-+]+/, "").replace(/[*_`]+/g, "").trim();
  const notas = (txt, max) => {
    const ul = el("ul");
    String(txt).split(/\r?\n/).map(limpiar).filter(l => l && !/^full changelog/i.test(l))
      .slice(0, max || 12).forEach(l => ul.append(el("li", "", l.length > 240 ? l.slice(0, 237) + "…" : l)));
    return ul.children.length ? ul : null;
  };
  const enlace = (txt, href) => { const a = el("a", "lnk", txt); a.href = href; a.target = "_blank"; a.rel = "noopener"; return a; };

  function itemVersion(r, latest) {
    const box = el("div", latest ? "" : "rel-item");
    const meta = el("p", "meta");
    meta.append(el("b", "", "Versión " + r.version));
    if (r.date) meta.append(" · " + fecha(r.date));
    box.append(meta, notas(r.notes, latest ? 12 : 8) || el("p", "meta", "Sin notas para esta versión."));
    const row = el("div", "row");
    if (r.url) { const d = enlace("Descargar instalador" + (r.size ? " · " + mb(r.size) : ""), r.url); d.removeAttribute("target"); row.append(d); }
    else row.append(el("span", "none", "Sin instalador disponible"));
    if (r.page) row.append(enlace("Ver en GitHub", r.page));
    box.append(row);
    return box;
  }

  const dlEls = { facts: $("#facts"), action: $("#dl-action"), note: $("#dl-note"), extra: $("#dl-extra"), rel: $("#rel"), latest: $("#rel-latest"), list: $("#rel-list"), hist: $("#rel-hist"), box: $(".dl"), hero: $("#hero-dl") };

  function limpiarDescarga() {
    ["facts", "action", "extra", "latest", "list"].forEach(k => dlEls[k].replaceChildren());
    dlEls.note.textContent = "";
    dlEls.rel.hidden = true; dlEls.hist.hidden = false; dlEls.hist.open = false;
    dlEls.hero.href = "#descargar"; dlEls.hero.removeAttribute("aria-label");
  }
  const botonOff = () => { const b = el("button", "btn big", "Descargar para Windows"); b.disabled = true; b.setAttribute("aria-describedby", "dl-note"); dlEls.action.append(b); };

  const MENSAJES = {
    "empty":      "El instalador estará disponible próximamente.",
    "not-found":  "El instalador estará disponible próximamente.",
    "invalid-repo": "El instalador estará disponible próximamente.",
    "rate-limit": "GitHub está limitando las consultas por ahora. Inténtalo de nuevo en unos minutos.",
    "network":    "No pudimos consultar la última versión ahora mismo. Revisa tu conexión e inténtalo de nuevo.",
    "unexpected": "No pudimos leer la información de versiones. Inténtalo de nuevo más tarde."
  };

  function pintar(res) {
    limpiarDescarga();
    dlEls.box.classList.remove("loading");
    const latest = res.latest;

    if (res.status === "ok" && latest) {
      const fact = (k, v) => { if (!v) return; const d = el("div"); d.append(el("dt", "", k), el("dd", "", v)); dlEls.facts.append(d); };
      fact("Versión", latest.version);
      fact("Publicada", fecha(latest.date));
      fact("Compatibilidad", C.windows);
      fact("Tamaño", mb(latest.size));

      if (latest.url) {
        const a = el("a", "btn primary big", "Descargar para Windows");
        a.href = latest.url; a.rel = "noopener";
        dlEls.action.append(a);
        dlEls.note.textContent = "Instalador oficial, alojado en GitHub Releases.";
        dlEls.hero.href = latest.url;                                   // el botón de la portada descarga directamente
        dlEls.hero.setAttribute("aria-label", "Descargar Nuvio, versión " + latest.version);
      } else {
        botonOff();
        dlEls.note.textContent = "La versión " + latest.version + " todavía no incluye un instalador para Windows.";
      }
      if (res.stale) dlEls.note.textContent += " (Datos guardados: no se pudo actualizar la consulta.)";
      if (res.repoUrl) dlEls.extra.append(enlace("Ver todas las versiones en GitHub", res.repoUrl + "/releases"));

      dlEls.rel.hidden = false;
      dlEls.latest.append(itemVersion(latest, true));
      const previas = res.releases.slice(1);
      if (previas.length) previas.forEach(r => dlEls.list.append(itemVersion(r)));
      else dlEls.list.append(el("p", "empty", "Esta es la primera versión publicada."));
      return;
    }

    botonOff();
    dlEls.note.textContent = MENSAJES[res.status] || MENSAJES.unexpected;
    if (["rate-limit", "network", "unexpected"].includes(res.status)) {
      const r = el("button", "lnk", "Reintentar"); r.type = "button";
      r.addEventListener("click", () => iniciarDescarga(true));
      dlEls.extra.append(r);
      if (res.repoUrl) dlEls.extra.append(enlace("Ver versiones en GitHub", res.repoUrl + "/releases"));
    }
  }

  // Sin repositorio configurado, se usan los datos manuales de config.js (alternativa documentada).
  function manual() {
    const lista = (C.releases || []).map(r => ({ version: String(r.version || ""), tag: String(r.version || ""), date: r.date || "", notes: r.notes || "", url: r.url || "", file: "", size: r.size || 0, page: "" }));
    if (C.installerUrl && lista[0]) lista[0].url = C.installerUrl;
    return { status: lista.length ? "ok" : "empty", releases: lista, latest: lista[0] || null, repoUrl: "", stale: false };
  }

  async function iniciarDescarga(force) {
    if (!C.githubRepo) return pintar(manual());
    limpiarDescarga();
    dlEls.box.classList.add("loading");
    dlEls.note.textContent = "Consultando la última versión…";
    botonOff();
    pintar(await window.NuvioReleases.fetch(C.githubRepo, C.installerPattern, { force: !!force }));
  }
  iniciarDescarga();

  /* ---------- PIE ---------- */
  const links = $("#foot-links");
  [["Instagram", C.instagram, true], ["Privacidad", C.privacyUrl], ["Términos", C.termsUrl]].forEach(([t, u, ext]) => {
    if (!u) return;
    const a = el("a", "", t); a.href = u;
    if (ext) { a.target = "_blank"; a.rel = "noopener"; }
    links.append(a);
  });
  $("#year").textContent = new Date().getFullYear();
})();
