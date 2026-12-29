// ── Where the writing is kept ───────────────────────────────────────────────
// Everything lives in this browser, in this app's own drawer ("writing-studio").
// The rule for the manuscript: saves only add. A version, once settled, is never
// written over and never deleted.
'use strict';
const Store = (() => {
  const NAME = 'writing-studio', TABLES = ['pieces', 'pages', 'versions', 'asks', 'texts', 'kv', 'pictures', 'picfiles'];
  const TAB = 't' + Math.random().toString(36).slice(2, 10);
  let db = null, temporary = false, mem = null, line = Promise.resolve();
  const uid = p => (p || '') + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function open() {
    return new Promise(res => {
      let r;
      const fail = () => { temporary = true; mem = Object.fromEntries(TABLES.map(t => [t, new Map()])); res(false); };
      try { r = indexedDB.open(NAME, 2); } catch (_) { return fail(); }
      r.onupgradeneeded = () => {
        const d = r.result;
        for (const t of TABLES) if (!d.objectStoreNames.contains(t)) {
          const s = d.createObjectStore(t, { keyPath: 'id' });
          if (t === 'pages') s.createIndex('piece', 'piece');
          if (t === 'versions' || t === 'asks') s.createIndex('page', 'page');
        }
      };
      r.onsuccess = () => {
        db = r.result;
        db.onversionchange = () => db.close();
        try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (_) {}
        res(true);
      };
      r.onerror = fail;
      r.onblocked = () => { try { window.dispatchEvent(new Event('studio-blocked')); } catch (_) {} };
    });
  }

  // One visit to the drawer. Everything inside happens together, or not at all.
  function run(tables, write, work) {
    if (mem) {
      const go = line.then(async () => {
        const undo = [];
        const t = {
          get: async (s, id) => { const v = mem[s].get(id); return v && structuredCopy(v); },
          all: async s => [...mem[s].values()].map(structuredCopy),
          by: async (s, i, k) => [...mem[s].values()].filter(x => x[i] === k).map(structuredCopy),
          put: (s, v) => { undo.push([s, v.id, mem[s].get(v.id)]); mem[s].set(v.id, structuredCopy(v)); }
        };
        try { return await work(t); }
        catch (e) { undo.reverse().forEach(([s, id, was]) => was ? mem[s].set(id, was) : mem[s].delete(id)); throw e; }
      });
      line = go.catch(() => {});
      return go;
    }
    return new Promise((res, rej) => {
      let out, tx;
      try { tx = db.transaction(tables, write ? 'readwrite' : 'readonly'); } catch (e) { return rej(e); }
      const ask = q => new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
      const t = {
        get: (s, id) => ask(tx.objectStore(s).get(id)),
        all: s => ask(tx.objectStore(s).getAll()),
        by: (s, i, k) => ask(tx.objectStore(s).index(i).getAll(k)),
        put: (s, v) => { tx.objectStore(s).put(v); }
      };
      tx.oncomplete = () => res(out);
      tx.onerror = tx.onabort = () => rej(tx.error || new Error('The save was stopped by the browser'));
      Promise.resolve().then(() => work(t)).then(v => { out = v; }, e => { rej(e); try { tx.abort(); } catch (_) {} });
    });
  }
  const structuredCopy = v => JSON.parse(JSON.stringify(v));
  const get = (s, id) => run([s], false, t => t.get(s, id));
  const all = s => run([s], false, t => t.all(s));
  const by = (s, i, k) => run([s], false, t => t.by(s, i, k));
  const put = (s, v) => run([s], true, t => { t.put(s, v); return v; });
  // Changes one record with whatever is in the drawer now, so two tabs don't undo each other
  const change = (s, id, fn) => run([s], true, async t => { const v = await t.get(s, id); if (!v) return null; const n = fn(v) || v; t.put(s, n); return n; });

  // How much of the old text is missing from the new one
  function edge(a, b) {
    let p = 0, q = 0; const m = Math.min(a.length, b.length);
    while (p < m && a[p] === b[p]) p++;
    while (q < m - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
    return { p, q, cut: a.length - p - q, added: b.length - p - q };
  }

  const SITTING = 120000, CUT = 20;
  // Saves the page. While words are only being added, the newest version grows for up to
  // two minutes. After that, or as soon as more than 20 letters are cut, a new version
  // starts, so what was cut stays in the one before.
  // `known` is the version this tab was looking at. If another tab has saved since,
  // both texts are kept and the caller is told.
  function saveText(pageId, text, { known, seen, why = '' } = {}) {
    return run(['pages', 'versions'], true, async t => {
      const page = await t.get('pages', pageId);
      if (!page) throw new Error('That page isn\'t here any more');
      const head = page.head ? await t.get('versions', page.head) : null, now = Date.now();
      // `seen` is the wording this tab last knew: a version can grow in another tab without changing its name
      const moved = !!(head && known !== undefined && (known !== head.id || seen !== undefined && head.text !== seen));
      if (head && head.text === text) return { head, same: true };
      const cut = head ? edge(head.text, text).cut : 0;
      let v;
      if (head && !moved && !why && head.open && head.tab === TAB && now - head.at < SITTING && (head.cut || 0) + cut <= CUT)
        v = { ...head, text, till: now, cut: (head.cut || 0) + cut };
      else {
        v = { id: uid('v'), page: pageId, text, at: now, till: now, tab: TAB, parent: moved ? (known === head.id ? head.parent : known) : (page.head || ''), why, open: !why, cut: 0 };
        if (moved) v.beside = head.id;
      }
      t.put('versions', v);
      page.head = v.id; page.at = now; page.words = count(text);
      t.put('pages', page);
      return { head: v, clash: moved ? head : null };
    });
  }
  const count = s => { const m = String(s || '').match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu); return m ? m.length : 0; };

  // Long texts that go out with asks are kept once each and pointed to by a short name
  function nameOf(s) {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return 'x' + (b >>> 0).toString(36) + (a >>> 0).toString(36) + s.length.toString(36);
  }
  async function keepText(s) { const id = nameOf(s); await put('texts', { id, text: s }); return id; }

  // Asks: turns and answers are joined by their ids, so nothing from another tab or copy is lost
  const pastOf = (l, k, now) => { const s = new Set([now]); return l.filter(x => !s.has(x[k]) && s.add(x[k])).sort((x, y) => (y.at || 0) - (x.at || 0)); };
  function joinAsk(a, b) {
    if (!a) return b; if (!b) return a;
    const later = (b.at || 0) >= (a.at || 0) ? b : a, sooner = later === b ? a : b, out = { ...later }, turns = new Map(sooner.turns.map(t => [t.id, t]));
    for (const t of later.turns) {
      const h = turns.get(t.id); if (!h) { turns.set(t.id, t); continue; }
      const runs = new Map(h.runs.map(r => [r.id, r]));
      for (const r of t.runs) { const w = runs.get(r.id); runs.set(r.id, w && ((w.text || '').length > (r.text || '').length || r.state === 'going' && w.state !== 'going') ? { ...r, ...w } : r); }
      const past = pastOf([...(h.say !== t.say && h.say ? [{ say: h.say, at: sooner.at }] : []), ...(t.past || []), ...(h.past || [])], 'say', t.say);
      turns.set(t.id, { ...h, ...t, ...(past.length && { past }), hidden: h.hidden || t.hidden, runs: [...runs.values()].sort((x, y) => x.at - y.at) });
    }
    if (a.room && b.room) { const x = later.room, y = sooner.room, past = pastOf([...(y.moment ? [{ moment: y.moment, at: sooner.at }] : []), ...(x.past || []), ...(y.past || [])], 'moment', x.moment); out.room = { ...x, ...(past.length && { past }) }; }
    out.turns = [...turns.values()].sort((x, y) => x.at - y.at);
    return out;
  }
  const saveAsk = a => run(['asks'], true, async t => { const now = joinAsk(await t.get('asks', a.id), a); t.put('asks', now); return now; });

  // ── A whole copy, out and back in ──
  async function copyOut() {
    const out = { writingStudio: 1, savedAt: new Date().toISOString() };
    for (const t of TABLES) out[t] = await all(t);
    out.kv = out.kv.filter(k => k.id !== 'keys');            // keys never leave in a copy
    return out;
  }
  // Brings a copy in by adding. Nothing here is replaced: where the same page went two
  // ways, the page stays as it is here and the other text joins its earlier versions.
  function copyIn(c) {
    if (!c || !c.writingStudio || !Array.isArray(c.pages) || !Array.isArray(c.versions) || !Array.isArray(c.pieces)) throw new Error('This isn\'t a copy from the writing studio');
    const ok = x => x && typeof x === 'object' && typeof x.id === 'string';
    return run(TABLES, true, async t => {
      const said = { lib: {}, pieces: 0, pages: 0, versions: 0, asks: 0, newer: 0, two: 0 };
      const inV = new Map(c.versions.filter(v => ok(v) && typeof v.text === 'string').map(v => [v.id, v])), here = new Map();
      for (const v of await t.all('versions')) here.set(v.id, v);
      for (const v of inV.values()) {
        const h = here.get(v.id);
        if (!h) { t.put('versions', { ...v, open: false }); here.set(v.id, v); said.versions++; }
        else if (h.text !== v.text) {
          // one version that kept growing after the copy was made: the longer-lived one stays
          // in place and the other is kept beside it
          const later = (v.till || v.at) > (h.till || h.at) ? v : h, other = later === v ? h : v;
          const id = other.id + '-' + nameOf(other.text);
          t.put('versions', { ...later, open: false }); here.set(later.id, later);
          if (!here.has(id)) { const w = { ...other, id, open: false, why: other.why || 'From a copy' }; t.put('versions', w); here.set(id, w); said.versions++; }
        }
      }
      for (const p of c.pieces.filter(ok)) { const h = await t.get('pieces', p.id); if (!h) { t.put('pieces', p); said.pieces++; } else t.put('pieces', { ...((p.at || 0) > (h.at || 0) ? { ...h, ...p } : { ...p, ...h }), notes: joinNotes(h.notes, p.notes), avoid: joinNotes(h.avoid, p.avoid), keepers: joinList(h.keepers, p.keepers), use: { ...(p.use || {}), ...(h.use || {}) }, pics: joinPics(h.pics, p.pics), mood: joinList(h.mood, p.mood) }); }
      const above = (id, top) => { for (let k = 0, v = here.get(id); v && k < 100000; k++, v = here.get(v.parent)) if (v.id === top) return true; return false; };
      for (const p of c.pages.filter(ok)) {
        const h = await t.get('pages', p.id);
        if (!h) { t.put('pages', p); said.pages++; continue; }
        const n = { ...((p.at || 0) > (h.at || 0) ? { ...h, ...p } : { ...p, ...h }), head: h.head, words: h.words, notes: joinNotes(h.notes, p.notes), steer: joinNotes(h.steer, p.steer), gist: joinNotes(h.gist, p.gist), plan: h.plan || p.plan ? { notes: joinNotes((h.plan || {}).notes, (p.plan || {}).notes), scenes: joinList((h.plan || {}).scenes, (p.plan || {}).scenes) } : undefined };
        if (p.head && p.head !== h.head && here.has(p.head)) {
          if (!h.head || above(p.head, h.head)) { n.head = p.head; n.words = count(here.get(p.head).text); said.newer++; }
          else if (!above(h.head, p.head) && here.get(p.head).text !== here.get(h.head).text) said.two++;
        }
        t.put('pages', n);
      }
      for (const s of ['pictures', 'picfiles']) for (const x of (c[s] || []).filter(ok)) { const h = await t.get(s, x.id); if (h) { if (s === 'picfiles' && x.orig && !h.orig) t.put(s, { ...h, orig: x.orig }); } else { t.put(s, x); if (s === 'pictures') said.pictures = (said.pictures || 0) + 1; } }
      for (const x of (c.texts || []).filter(ok)) if (!(await t.get('texts', x.id))) t.put('texts', x);
      for (const a of (c.asks || []).filter(x => ok(x) && Array.isArray(x.turns))) { const h = await t.get('asks', a.id); t.put('asks', joinAsk(h, a)); if (!h) said.asks++; }
      for (const k of (c.kv || []).filter(ok)) {
        if (k.id === 'keys') continue;
        const h = await t.get('kv', k.id), more = (id, a, b) => { const s = new Set((a || []).map(x => x.id)), n = (b || []).filter(x => !x.gone && !s.has(x.id)).length; if (n) said.lib[id] = n; };
        if (k.id === 'library') for (const x of ['samples', 'entries', 'styles', 'skills', 'prompts', 'cast', 'setups']) more(x, h && h[x], k[x]);
        if (k.id === 'looks') more('looks', h && h.list, k.list); if (k.id === 'wording') more('kinds', h && h.kinds, k.kinds);
        if (k.id === 'settings' && h && JSON.stringify({ ...k, piece: 0 }) !== JSON.stringify({ ...h, piece: 0 })) said.settings = k;
        if (!h) t.put('kv', k);
        else if (k.id === 'library') t.put('kv', joinLibrary(h, k));
        else if (k.id === 'looks') t.put('kv', { ...k, ...h, list: joinList(h.list, k.list) });
        else if (k.id === 'wording') t.put('kv', joinWording(h, k));
      }
      return said;
    });
  }
  // A note is {text, at, past:[{text,at}]}. The newer text shows; the older ones stay in past.
  function joinNotes(a, b) {
    if (!a) return b; if (!b) return a;
    const top = (b.at || 0) > (a.at || 0) ? b : a, low = top === a ? b : a, seen = new Set([top.text]), past = [];
    for (const x of [{ text: low.text, at: low.at }, ...(top.past || []), ...(low.past || [])]) if (x.text && !seen.has(x.text)) { seen.add(x.text); past.push(x); }
    return { text: top.text, at: top.at, past: past.sort((x, y) => y.at - x.at) };
  }
  function setNote(n, text) { n = n || { text: '', at: 0, past: [] }; if (n.text === text) return n; return { text, at: Date.now(), past: n.text ? [{ text: n.text, at: n.at }, ...(n.past || [])] : (n.past || []) }; }
  const joinList = (a, b) => { const m = new Map((a || []).map(x => [x.id, x])); for (const x of b || []) { const h = m.get(x.id); if (!h || (x.at || 0) > (h.at || 0)) m.set(x.id, h && h.text !== x.text ? { ...x, past: [...(x.past || []), { text: h.text, at: h.at }] } : x); } return [...m.values()]; };
  // Rows that keep their earlier wordings in `was`: the newer one shows, and the other joins the earlier ones
  const joinWas = (a, b, keys) => {
    const says = x => JSON.stringify(keys.map(k => x[k] || '')), only = x => Object.fromEntries([...keys, 'at'].map(k => [k, x[k]])), m = new Map((a || []).map(x => [x.id, x]));
    for (const x of b || []) {
      const h = m.get(x.id); if (!h) { m.set(x.id, x); continue; } const top = (x.at || 0) > (h.at || 0) ? x : h, low = top === x ? h : x, seen = new Set([says(top)]), was = [];
      for (const y of [only(low), ...(top.was || []), ...(low.was || [])].sort((p, q) => (q.at || 0) - (p.at || 0))) if (!seen.has(says(y))) { seen.add(says(y)); was.push(y); }
      m.set(x.id, { ...top, ...(was.length && { was }) });
    }
    return [...m.values()];
  };
  const joinLibrary = (a, b) => ({ ...b, ...a, samples: joinList(a.samples, b.samples), entries: joinList(a.entries, b.entries), styles: joinList(a.styles, b.styles), later: joinList(a.later, b.later), skills: joinList(a.skills, b.skills), prompts: joinList(a.prompts, b.prompts), cast: joinWas(a.cast, b.cast, ['voice', 'want', 'wound', 'feels']), setups: joinWas(a.setups, b.setups, ['name', 'models', 'heat', 'dials', 'prompts', 'skills']), triggers: joinMap(a.triggers, b.triggers), avoid: joinNotes(a.avoid, b.avoid), notes: joinNotes(a.notes, b.notes), faces: joinPics(a.faces, b.faces) });
  // Which picture sits where: the later choice shows
  const joinPics = (a = {}, b = {}) => { const o = { ...b }; for (const k in a) if (!o[k] || (a[k].at || 0) >= (o[k].at || 0)) o[k] = a[k]; return o; };
  const joinMap = (a = {}, b = {}) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, joinNotes(a[k], b[k])]));
  const joinWording = (a, b) => ({ ...b, ...a, guide: joinNotes(a.guide, b.guide), kinds: joinList(a.kinds, b.kinds) });

  return { open, run, get, all, by, put, change, saveText, saveAsk, keepText, copyOut, copyIn, setNote, joinNotes, joinAsk, joinLibrary, edge, count, uid, nameOf, TAB, NAME, get temporary() { return temporary; } };
})();
