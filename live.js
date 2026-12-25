'use strict';
/* Keeps the page in step with GitHub: name, bio, and only repositories that are still public. The rest of the page works without it. */
(async () => {
  const get = async (path, key) => {
    try { const c = JSON.parse(sessionStorage.getItem(key)); if (c && Date.now() - c.at < 3e5) return c.data; } catch {}
    const r = await fetch('https://api.github.com/users/fugaiii' + path); if (!r.ok) throw 0; const data = await r.json();
    try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch {}
    return data;
  };
  get('', 'me').then(me => {
    const set = (sel, text) => { const e = document.querySelector(sel); if (e.textContent !== text) e.textContent = text; };
    set('h1', me.name || me.login); set('.bio', (me.bio || '').replace(/\r/g, '').trim());
  }).catch(() => {});
  get('/repos?per_page=100', 'repos').then(repos => {
    if (repos.length > 99) return;
    const open = new Set(repos.filter(r => !r.private).map(r => String(r.id)));
    document.querySelectorAll('[data-repo]').forEach(li => { li.hidden = !open.has(li.dataset.repo); });
    document.querySelectorAll('.panel').forEach(p => { if (!p.querySelector('li:not([hidden])')) { const t = document.querySelector(`[aria-controls="${p.id}"]`); if (t) t.hidden = true; if (t && t.getAttribute('aria-selected') === 'true') document.querySelector('[role=tab]:not([hidden])')?.click(); } });
  }).catch(() => {});
})();
