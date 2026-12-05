/*
  Nuvio · cliente de GitHub Releases (solo para la web).
  - Usa la API pública de GitHub: sin tokens ni claves.
  - Informa de versiones y descargas en la página. NO actualiza la app de Windows
    (ese sistema se desarrollará por separado; ver docs/ACTUALIZACIONES.md).
  - Valida todo lo que recibe: nunca se fía del formato de la respuesta.

  NuvioReleases.fetch(repo, installerPattern, { force }) devuelve siempre una promesa
  que se resuelve (no lanza) con:
    { status, releases, latest, repoUrl, stale }
  status: "ok" | "empty" | "not-found" | "rate-limit" | "network" | "unexpected" | "invalid-repo"
*/
(() => {
  "use strict";

  const API = "https://api.github.com";
  const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
  const TTL_OK = 10 * 60 * 1000;     // reduce las consultas (el límite anónimo es de 60/hora por IP)
  const TTL_EMPTY = 2 * 60 * 1000;   // sin versiones: se vuelve a mirar pronto
  const TIMEOUT = 10000;
  const DEFAULT_PATTERN = /\.(exe|msi)$/i;

  const cache = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (_) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* almacenamiento no disponible */ } }
  };

  const text = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
  const repoUrl = repo => `https://github.com/${repo}`;

  function makePattern(p) {
    try { return p ? new RegExp(p, "i") : DEFAULT_PATTERN; } catch (_) { return DEFAULT_PATTERN; }
  }

  // Elige el instalador: solo archivos subidos, del propio repositorio, que casen con el patrón.
  // Prefiere .exe sobre .msi; entre iguales, el de nombre menor (resultado estable).
  function pickInstaller(assets, repo, re) {
    if (!Array.isArray(assets)) return null;
    const base = `${repoUrl(repo)}/releases/download/`.toLowerCase();
    const ok = assets.filter(a =>
      a && typeof a === "object" &&
      typeof a.name === "string" && re.test(a.name) &&
      typeof a.browser_download_url === "string" &&
      a.browser_download_url.toLowerCase().startsWith(base) &&
      (a.state === undefined || a.state === "uploaded")
    );
    if (!ok.length) return null;
    const rank = n => (/\.exe$/i.test(n) ? 0 : 1);
    ok.sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));
    const a = ok[0];
    return { url: a.browser_download_url, file: text(a.name, 120), size: Number.isFinite(a.size) && a.size > 0 ? a.size : 0 };
  }

  function normalize(raw, repo, re) {
    if (!raw || typeof raw !== "object" || raw.draft === true || raw.prerelease === true) return null;
    const tag = text(raw.tag_name, 64).trim();
    if (!tag) return null;
    const date = text(raw.published_at, 40);
    if (!date || isNaN(new Date(date))) return null;           // un borrador sin publicar no trae fecha válida
    const inst = pickInstaller(raw.assets, repo, re);
    const page = typeof raw.html_url === "string" && raw.html_url.toLowerCase().startsWith(repoUrl(repo).toLowerCase() + "/")
      ? raw.html_url : `${repoUrl(repo)}/releases/tag/${encodeURIComponent(tag)}`;
    return {
      version: tag.replace(/^v(?=\d)/i, ""),
      tag, date, page,
      notes: text(raw.body, 6000),
      url: inst ? inst.url : "",
      file: inst ? inst.file : "",
      size: inst ? inst.size : 0
    };
  }

  function build(status, releases, repo, stale) {
    return { status, releases, latest: releases[0] || null, repoUrl: repoUrl(repo), stale: !!stale };
  }

  async function fetchReleases(repo, pattern, opts) {
    const force = !!(opts && opts.force);
    if (typeof repo !== "string" || !REPO_RE.test(repo)) {
      return { status: "invalid-repo", releases: [], latest: null, repoUrl: "", stale: false };
    }
    const re = makePattern(pattern);
    const key = "nuvio:releases:" + repo.toLowerCase();
    const hit = cache.get(key);
    const valid = hit && Array.isArray(hit.releases) && typeof hit.t === "number";
    if (valid && !force && Date.now() - hit.t < (hit.releases.length ? TTL_OK : TTL_EMPTY)) {
      return build(hit.releases.length ? "ok" : "empty", hit.releases, repo);
    }
    // Ante un fallo, si hay datos antiguos de esta sesión se muestran (mejor eso que nada).
    const fallback = status => (valid && hit.releases.length ? build("ok", hit.releases, repo, true) : build(status, [], repo));

    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), TIMEOUT) : null;
    try {
      const r = await fetch(`${API}/repos/${repo}/releases?per_page=30`, {
        headers: { Accept: "application/vnd.github+json" },
        signal: ctrl ? ctrl.signal : undefined
      });
      if (r.status === 404) return build("not-found", [], repo);
      if (r.status === 403 || r.status === 429) return fallback("rate-limit");
      if (r.status >= 500) return fallback("network");
      if (!r.ok) return fallback("unexpected");

      let data;
      try { data = await r.json(); } catch (_) { return fallback("unexpected"); }
      if (!Array.isArray(data)) return fallback("unexpected");

      const releases = data.map(x => normalize(x, repo, re)).filter(Boolean)
        .sort((a, b) => new Date(b.date) - new Date(a.date));   // no se confía en el orden de la API
      cache.set(key, { t: Date.now(), releases });
      return build(releases.length ? "ok" : "empty", releases, repo);
    } catch (_) {
      return fallback("network");                               // sin conexión, DNS, tiempo agotado…
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  window.NuvioReleases = { fetch: fetchReleases, repoUrl };
})();
