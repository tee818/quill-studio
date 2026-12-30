// ── The studio itself ───────────────────────────────────────────────────────
'use strict';
const $ = id => document.getElementById(id), app = $('app'), ed = $('ed'), say = $('say');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICON = { branch: 'M7 4v16M7 14c0-5 10-3 10-9M4 6l3-3 3 3M14 7l3-3 3 3', layers: 'M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5', people: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 4.5a3.5 3.5 0 010 6.5M18 14.5c2 .8 3 2.800 3 5.500', journal: 'M6 3h12v18H6zM6 3a2 2 0 00-2 2v14a2 2 0 002 2M10 8h5M10 12h5M4 8h3M4 16h3', wave: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5', globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9', clip: 'M20 11l-8 8a5 5 0 01-7-7l9-9a3.5 3.5 0 015 5l-9 9a2 2 0 01-3-3l8-8', scroll: 'M7 4h11v12M7 4a2 2 0 00-2 2v2h4M7 4a2 2 0 012 2v12a2 2 0 002 2h8a2 2 0 002-2v-2H11M12 8h3M12 12h3', sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5', moon: 'M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z', undo: 'M9 5L4 10l5 5M4 10h10a6 6 0 010 12h-3', redo: 'M15 5l5 5-5 5M20 10H10a6 6 0 000 12h3', chat: 'M4 5h12v9H9l-4 3v-3H4zM18 9h2v9h-1v3l-4-3h-5v-2', picture: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01', look: 'M12 3a9 9 0 100 18c2 0 1-3 2-4s6 1 6-5c0-5-4-9-8-9zM8 11h.01M12 7.5h.01M16 11h.01', board: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14', x: 'M6 6l12 12M18 6L6 18', down: 'M6 9l6 6 6-6', plus: 'M12 5v14M5 12h14', in: 'M12 3v12M7 10l5 5 5-5M4 20h16', out: 'M12 15V3M7 8l5-5 5 5M4 20h16', book: 'M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14', pen: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 104 0 2 2 0 10-4 0M6 17a2 2 0 104 0 2 2 0 10-4 0', menu: 'M4 6h16M4 12h16M4 18h16', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6', back: 'M4 5v5h5M4.5 10A8 8 0 114 14M12 8v5l3 2', dots: 'M5 12h.01M12 12h.01M19 12h.01', talk: 'M4 5h16v11H10l-5 4v-4H4z', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', mic: 'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3', up: 'M12 20V5M6 11l6-6 6 6', heart: 'M12 20S4 15 4 9a4 4 0 018-1.500A4 4 0 0120 9c0 6-8 11-8 11z', copy: 'M8 8h11v12H8zM5 16V4h11', again: 'M20 5v5h-5M19.500 10A8 8 0 1020 14', kb: 'M3 6h18v11H3zM7 10h.01M11 10h.01M15 10h.01M8 14h8', stop: 'M7 7h10v10H7z', smile: 'M12 3a9 9 0 100 18 9 9 0 000-18M8 14c2 3 6 3 8 0M9 9.5h.01M15 9.5h.01', ear: 'M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 010 6' };
const I = n => `<svg viewBox="0 0 24 24" aria-hidden="true"${n === 'dots' ? ' style="stroke-width:3.2"' : ''}><path d="${ICON[n]}"/></svg>`;
const paint = root => root.querySelectorAll('i[data-i]').forEach(i => { i.outerHTML = I(i.dataset.i); });
const say1 = (n, one, many) => n.toLocaleString() + ' ' + (n === 1 ? one : many || one + 's');
const words = s => say1(Store.count(s), 'word');
const when = t => { const d = new Date(t), n = new Date(), h = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); return d.toDateString() === n.toDateString() ? 'Today, ' + h : d.toLocaleDateString([], { month: 'short', day: 'numeric', ...(d.getFullYear() !== n.getFullYear() && { year: 'numeric' }) }) + ', ' + h; };
const ital = s => esc(s).replace(/(\*{1,3})(?=\S)([^*\n]*?\S)\1(?!\*)/g, (_, m, t) => m.length === 2 ? `<strong>${t}</strong>` : m.length === 3 ? `<strong><em>${t}</em></strong>` : `<em>${t}</em>`);
const DEMO = !!window.DEMO, COARSE = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);

// what is open right now
let pieces = [], pages = [], piece = null, page = null, asks = [], ask = null, set = {}, lib = {}, wording = {};
let known = '', seen = '', dirty = false, timer = 0, saving = Promise.resolve(), sel = null, skip = {}, many = null, editing = null;
const live = new Map();                                // answers still being written: run id -> its Stop
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('writing-studio') : null;
const tell = m => { try { channel && channel.postMessage({ ...m, tab: Store.TAB }); } catch (_) {} };

// ── small helpers for the screen ──
let toastTimer = 0;
function toast(text, label, act) {
  const t = $('toast'); clearTimeout(toastTimer); t.textContent = ''; t.append(Object.assign(document.createElement('span'), { textContent: text }));
  if (label) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { t.hidden = true; act(); }; t.append(b); }
  t.hidden = false; toastTimer = setTimeout(() => { t.hidden = true; }, label ? 9000 : 3500);
}
// Several things to say about files at once: none of them pushes another off the screen
const sayNotes = n => { if (n.length) toast(n.length === 1 ? n[0] : say1(n.length, 'thing') + ' to know about those files', n.length > 1 || n[0].length > 70 ? 'Read it' : '', () => sheet('About those files', n.map(x => `<p>${esc(x)}</p>`).join(''))); };
let lastFocus = null, onClose = null;
function sheet(title, html, { wide, closed } = {}) {
  if ($('veil').hidden) lastFocus = document.activeElement;
  onClose = closed || null; $('sheetTitle').textContent = title; $('sheet').className = wide ? 'wide' : ''; $('sheetBody').onclick = null; $('sheetBody').innerHTML = html; paint($('sheetBody'));
  $('veil').hidden = false; $('sheetBody').scrollTop = 0; $('sheet').focus();
}
function closeSheet() { if ($('veil').hidden) return; $('veil').hidden = true; const f = onClose; onClose = null; if (f) f(); drawTop(); if ($('cSam')) $('cSam').textContent = samLine(); if (lastFocus && lastFocus.focus && !COARSE) lastFocus.focus(); }
function notice(text, ...buttons) { const n = $('notice'); n.innerHTML = esc(text) + ' '; for (const [label, act] of buttons) { const b = document.createElement('button'); b.textContent = label; b.onclick = act; n.append(b); } n.hidden = false; }
async function copy(text) { text = noPics(text); try { await navigator.clipboard.writeText(text); toast('Copied'); } catch (_) { sheet('Copy this', `<textarea class="in" id="copyBox" style="min-height:40vh">${esc(text)}</textarea><p class="soft small">The browser didn't let us copy for you. Select it all here and copy.</p>`); $('copyBox').select(); } }
function handOver(name, data, type) {
  if (DEMO) return DEMO_SAVE(name, data, type);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const fileName = s => String(s || 'Untitled').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 80) || 'Untitled';
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function pick(accept, multiple) { return new Promise(res => { const f = $('file'); f.accept = accept; f.multiple = !!multiple; f.value = ''; f.onchange = () => res([...f.files]); f.click(); }); }

// ── settings ──
const keepSet = async o => { Object.assign(set, o); const n = await Store.run(['kv'], true, async t => { const v = { ...(await t.get('kv', 'settings') || {}), ...o, id: 'settings' }; t.put('kv', v); return v; }); set = { ...n, ...o }; drawTop(); };
const keepKv = async (id, fn) => Store.run(['kv'], true, async t => { const v = fn(await t.get('kv', id) || { id }); v.id = id; t.put('kv', v); return v; });
const guide = () => wording.guide && wording.guide.text != null && wording.guide.at ? wording.guide.text : Ask.GUIDE;
function kinds() { const m = new Map((wording.kinds || []).map(k => [k.id, k])), base = Ask.KINDS.map(k => ({ ...k, ...(m.get(k.id) || {}) })); return [...base, ...(wording.kinds || []).filter(k => !Ask.KINDS.some(b => b.id === k.id))].filter(k => !k.gone); }
const heat = () => set.heat != null && set.heat !== '' ? set.heat : Lend.now.set.temperature != null ? Lend.now.set.temperature : null;
function chosen() { const l = Models.list(set.added), ok = [...new Set((set.models || []).map(Models.same))].filter(id => l.some(m => m.id === id)); if (ok.length) return ok; const b = l.find(m => m.id === Lend.now.set.model); return b ? [b.id] : l.length ? [l[0].id] : []; }

// ── pieces and pages ──
const order = l => l.sort((a, b) => (a.order || 0) - (b.order || 0) || a.made - b.made);
const myPages = () => standing(pages.filter(p => p.piece === piece.id && !p.gone));
async function loadAll() { [pieces, pages] = await Promise.all([Store.all('pieces'), Store.all('pages')]); order(pieces); order(pages); }
async function newPiece(name) { const p = { id: Store.uid('p'), name: name || 'Untitled piece', made: Date.now(), at: Date.now(), order: pieces.length ? Math.max(...pieces.map(x => x.order || 0)) + 1 : 1 }; await Store.put('pieces', p); pieces.push(p); return p; }
async function newPage(title, level = 1, after) {
  const l = myPages(), i = after ? l.findIndex(x => x.id === after) : l.length - 1, a = l[i], b = l[i + 1];
  const p = { id: Store.uid('g'), piece: piece.id, title: title || '', level, made: Date.now(), at: Date.now(), order: a ? b ? (a.order + b.order) / 2 : a.order + 1 : 1, head: '', words: 0 };
  await Store.put('pages', p); pages.push(p); order(pages); tell({ kind: 'list' }); return p;
}
async function editRow(table, row, o) { const n = await Store.change(table, row.id, v => ({ ...v, ...(typeof o === 'function' ? o(v) : o), at: Date.now() })); if (n) Object.assign(row, n); tell({ kind: 'list' }); drawSide(); return n; }

async function openPiece(p, pageId) {
  if (!(await save())) return; piece = p; await loadChats(); let l = myPages(); if (!l.length) l = [await newPage('', 1)];
  await openPage(l.find(x => x.id === (pageId || p.last)) || l[0]);
}
async function openPage(p, at) {
  while (W.now) { WRITE_DO.stopWrite(); await new Promise(r => setTimeout(r, 15)); }
  if (page && !(await save())) return false; await standUp(p);
  const v = p.head ? await Store.get('versions', p.head) : null;
  page = p; known = v ? v.id : ''; seen = v ? v.text : ''; dirty = false; sel = null; skip = {}; bring = {}; Object.assign(W, { hist: [], fut: [], last: 0, dirs: null, tray: '', mood: '', from: seen.length }); ed.value = seen; $('title').value = p.title; $('notice').hidden = true; await loadEarlier(p);
  asks = (await Store.by('asks', 'page', p.id)).filter(a => !a.gone).sort((a, b) => b.made - a.made); { const was = ask && ask.chat && ask.piece === p.piece ? ask : null; if (!was) showTalk(null); ask = was; } asks.forEach(settle);
  keepSet({ piece: piece.id }); if (piece.last !== p.id) { piece.last = p.id; Store.change('pieces', piece.id, x => ({ ...x, last: p.id })); }
  drawDrop(lookNow()); drawSide(); drawWays(); under(); drawCount(); drawBar(); if (app.dataset.panel === 'open') drawPanel(); else drawAnsCount(); $('scroll').scrollTop = 0; state('');
  if (at) goTo(at[0], at[1]); return true;
}
// An answer that was cut off by the page closing says so, instead of seeming to write for ever
function settle(a) { for (const t of a.turns) for (const r of t.runs) if (r.state === 'going' && !live.has(r.id) && Date.now() - (r.till || r.at) > 60000) r.state = r.text ? 'stopped' : 'lost'; }

// ── saving: every save adds ──
const state = (t, loud) => { $('saved').textContent = t; $('saved').className = loud ? 'say' : ''; };
function save(why) {
  clearTimeout(timer);
  const go = async () => {
    if (!page) return true; const text = ed.value, p = page; if (text === seen && !why) { dirty = false; return true; }
    try {
      const r = await Store.saveText(p.id, text, { known, seen, why });
      if (page === p) { known = r.head.id; seen = text; dirty = ed.value !== text; }
      Object.assign(p, { head: r.head.id, words: Store.count(text), at: Date.now() }); try { localStorage.removeItem('writing-studio:unsaved'); } catch (_) {}
      for (const a of asks) if (a.moved) { delete a.moved; a.at = Date.now(); await Store.saveAsk(a); }
      state(Store.temporary ? 'Not kept after closing' : 'Saved', Store.temporary); tell({ kind: 'page', id: p.id }); drawSide(); if (page === p) drawBar();
      if (r.clash) notice('This page was also changed in another tab. Both are kept.', ['See the other one', () => versions(r.clash.id)], ['Keep this one', () => { $('notice').hidden = true; }]);
      return true;
    } catch (e) {
      state('Not saved', true); notice('That didn\'t save. Your words are still here on the page.', ['Try again', async () => { $('notice').hidden = true; await save(); }], ['Copy this page', () => copy(ed.value)]); return false;
    }
  };
  return (saving = saving.then(go, go));
}
// The last moment before a page closes: a spare copy goes where the browser can write at once
function rescue() { if (!page || ed.value === seen) return; try { localStorage.setItem('writing-studio:unsaved', JSON.stringify({ page: page.id, known, seen, text: ed.value, at: Date.now() })); } catch (_) {} save(); }
async function unRescue() {
  let u = null; try { u = JSON.parse(localStorage.getItem('writing-studio:unsaved') || 'null'); } catch (_) {}
  if (!u || typeof u.text !== 'string') return;
  try { if (await Store.get('pages', u.page)) await Store.saveText(u.page, u.text, { known: u.known, seen: u.seen, why: 'Kept when the page closed' }); localStorage.removeItem('writing-studio:unsaved'); } catch (_) {}
}
// Another tab saved this page. If nothing is waiting here and theirs grew out of ours, show theirs.
async function catchUp() {
  if (!page) return; await saving; const fresh = await Store.get('pages', page.id); if (!fresh || !fresh.head) return;
  const h = await Store.get('versions', fresh.head); if (!h || h.id === known && h.text === seen) return;
  let v = h, mine = h.id === known; for (let i = 0; v && !mine && i < 500; i++) { v = v.parent ? await Store.get('versions', v.parent) : null; mine = !!v && v.id === known; }
  if (mine && ed.value === seen) { const at = $('scroll').scrollTop; shift(ed.value, h.text); ed.value = h.text; known = h.id; seen = h.text; Object.assign(page, fresh); under(); drawCount(); $('scroll').scrollTop = at; state('Up to date with your other tab'); }
  else if (h.text !== ed.value) notice('This page was changed in another tab too. Both are kept.', ['See the other one', () => versions(h.id)], ['Keep this one', () => { $('notice').hidden = true; }]);
}

// ── the page and its highlights ──
let before = '', prior = '';
function typed() { if (HAS_PIC.test(ed.value) && !W.composing) { const x = tidyPics(ed.value, ed.selectionStart); if (x) { ed.value = x.text; ed.setSelectionRange(x.at, x.at); } } if (before !== ed.value) { const n = Date.now(); if (n - W.last > 1200 || Math.abs(ed.value.length - (W.from ?? 0)) > 160) { note(before); W.from = ed.value.length; } W.last = n; W.fut = []; if (W.now) W.typing = true; } shift(before, ed.value); before = ed.value; dirty = ed.value !== seen; under(); drawCount(); if (dirty) { state(''); clearTimeout(timer); timer = setTimeout(() => save(), 700); } }
// Moves every remembered passage along with the words around it
function shift(a, b, hint) {
  before = b; if (a === b) return; const { p, cut, added } = hint || Store.edge(a, b), d = added - cut;
  for (const k of [...asks, ...(sel ? [sel] : [])]) {
    if (k.ink) k.ink = inkShift(k.ink, p, cut, added);
    if (k.b <= p && !(k.b === p && cut)) continue; if (k.a >= p + cut) { k.a += d; k.b += d; }
    else { k.a = Math.min(k.a, p); k.b = Math.max(k.a, k.b >= p + cut ? k.b + d : p + added); }
    if (k.turns) { k.now = b.slice(k.a, k.b); if (k.point) k.lead = leadAt(b, k.a); k.moved = true; }
  }
}
// A spot between words, for carrying on: it is remembered by the words that lead up to it
const leadAt = (t, a) => t.slice(Math.max(0, a - 80), a);
// Where an ask's words stand now: where we left them, or the nearest exact match
function place(k, text = ed.value) {
  if (!k.now && k.point) {
    const l = k.lead || ''; if (k.a <= text.length && text.slice(0, k.a).endsWith(l) && (l || !k.a)) { k.b = k.a; return true; } if (!l) return false; let at = -1;
    for (let i = text.indexOf(l); i >= 0; i = text.indexOf(l, i + 1)) if (at < 0 || Math.abs(i + l.length - k.a) < Math.abs(at - k.a)) at = i + l.length;
    if (at < 0) return false; k.a = k.b = at; return true;
  }
  if (k.now && text.slice(k.a, k.b) === k.now) return true; let best = -1;
  if (k.now) for (let i = text.indexOf(k.now); i >= 0; i = text.indexOf(k.now, i + 1)) if (best < 0 || Math.abs(i - k.a) < Math.abs(best - k.a)) best = i;
  if (best < 0) return false; if (k.ink) k.ink = k.ink.map(([x, y]) => [x + best - k.a, y + best - k.a]); k.a = best; k.b = best + k.now.length; return true;
}
function under() {
  before = ed.value; const t = ed.value, at = [];
  const s = sel || (ask && app.dataset.panel === 'open' && place(ask) ? ask : null);
  if (s && s.b > s.a) at.push([s.a, s.b, 'mark']);
  const loud = page && readingAt(page.id, t); if (loud && !at.some(x => loud[0] < x[1] && loud[1] > x[0])) at.push([...loud, 's']);
  for (const k of asks) if (place(k) && k.b > k.a && !k.write && !at.some(x => k.a < x[1] && k.b > x[0])) at.push([k.a, k.b, 'u']);
  at.sort((x, y) => x[0] - y[0]); let h = '', i = 0; const going = W.now && page && W.now.a.page === page.id, tip = going ? W.now.a.b : !sel && document.activeElement !== ed && t ? ed.selectionStart : null, put = washed(t, washes(t), tip);
  for (const [a, b, m] of at) { h += put(i, a) + `<${m}>` + put(a, b) + `</${m}>`; i = b; }
  $('under').innerHTML = (h + put(i, t.length, true) + '\n').replace(/[\uE000-\uF7FF]/g, c => `<i class="pm" data-c="${codeOf(c)}"></i>${c}`); drawPics();
}
function goTo(a, b) {
  if (!COARSE) ed.focus({ preventScroll: true }); ed.setSelectionRange(a, b); under();
  const m = $('under').querySelector('mark') || (() => { const r = document.createRange(), w = document.createTreeWalker($('under'), 4); let n, i = 0; while ((n = w.nextNode())) { if (i + n.data.length >= a) { r.setStart(n, a - i); r.setEnd(n, a - i); return r; } i += n.data.length; } return null; })();
  if (m && m.getBoundingClientRect) { const r = m.getBoundingClientRect(), s = $('scroll'), b0 = s.getBoundingClientRect(); s.scrollTop += r.top - b0.top - Math.min(b0.height * .25, 160); }
}
function look4sel() {
  if (document.activeElement !== ed && !COARSE) return; let a = ed.selectionStart, b = ed.selectionEnd; const t = ed.value;
  while (a < b && /\s/.test(t[a])) a++; while (b > a && /\s/.test(t[b - 1])) b--;
  if (a === b && sel && sel.point && sel.a === ed.selectionStart) return;
  if (b > a) { if (sel && sel.a === a && sel.b === b) return; sel = { a, b }; skip = {}; }
  else if (document.activeElement === ed && (sel || $('askbar').dataset.at !== String(a))) sel = null; else return;
  drawBar(); under(); if (ask && ask.chat && app.dataset.panel === 'open') composer();
}
const markKinds = () => kinds().filter(k => (k.on || 'mark') === 'mark');
const samLine = () => { const n = Ask.shelf(piece, lib).samples.filter(x => x.on).length; return n ? say1(n, 'sample') + ' of your writing' : 'Add samples of your writing'; };
const modelLine = () => { const c = chosen(); return c.length ? c.map(Models.nameOf).join(', ') : 'Choose a model'; };
function drawCount() { const w = ed.value.trim(); $('countWords').textContent = w ? words(ed.value) + ' on this page' : ''; $('goEnd').hidden = !w || !kinds().some(k => k.id === 'go'); }
function drawSide() {
  if (!piece) return; $('pieceName').textContent = piece.name; { const c = $('coverBtn'), id = shot(piece.cover) ? piece.cover : ''; if (c.dataset.id !== id) { c.dataset.id = id; c.innerHTML = id ? pic(id, true) : ''; c.hidden = !id; sharpen(c); } } const q = $('find').value.trim(), l = myPages();
  if (q.length > 1) return search(q);
  $('pages').innerHTML = l.map((p, i) => `<button data-do="page" data-id="${p.id}" class="${p.level === 2 ? 'scene' : ''}"${page && p.id === page.id ? ' aria-current="page"' : ''}><span>${esc(p.title || (p.level === 2 ? 'Untitled scene' : 'Untitled page'))}</span><small>${(n => n > 1 ? n + ' ways' + (p.words ? ', ' : '') : '')(waysOf(p).length)}${p.words ? p.words.toLocaleString() : ''}</small></button>`).join('');
}
let searchN = 0, earlier = [], allHits = null;
async function search(q) {
  const n = ++searchN, out = [], most = allHits === q ? Infinity : 200; let past = 0; for (const p of myPages()) { const t = p === page ? ed.value : p.head ? (await Store.get('versions', p.head)).text : '', low = t.toLowerCase(), k = q.toLowerCase(); for (let i = low.indexOf(k); i >= 0; i = low.indexOf(k, i + k.length)) if (out.length >= most) past++; else out.push([p, i, t.slice(Math.max(0, i - 30), i + k.length + 40).replace(/\s+/g, ' ')]); }
  if (n !== searchN) return; $('pages').innerHTML = out.length ? out.map(([p, i, s]) => `<button class="hit" data-do="hit" data-id="${p.id}" data-a="${i}" data-b="${i + q.length}">${esc(p.title || 'Untitled page')}<span>${esc(s)}</span></button>`).join('') + (past ? `<button class="chip morein" data-do="hitsAll">${past.toLocaleString()} more. Show them all</button>` : '') : '<p>Those words aren\'t in this piece.</p>';
}

// ── asking ──
// Pictures stay out of every ask: their hidden letters are taken off, and the highlight still lands on the same words
const ctx = (k, o) => { const c = ctxOf(k, o), t = c.text; if (HAS_PIC.test(t)) { if (c.a != null) c.a = picAt(t, c.a); if (c.b != null) c.b = picAt(t, c.b); } for (const f of ['text', 'prior', 'say', 'quote', 'talk']) if (typeof c[f] === 'string') c[f] = noPics(c[f]); return c; };
const ctxOf = (k, o) => ({ piece, page, prior, styleRoom: set.styleRoom, text: ed.value, lib, later1: laterNow(), bring, wording: { guide: guide() }, skip, near: set.near || 1, whole: !!set.whole, fouro: !!set.fouro, ...o, kind: k, many: o.many || k.many || 1 });
// Carrying on takes its length along in the same words that are shown
const farKind = id => { const k = kinds().find(x => x.id === 'go'), f = Ask.FAR.find(x => x.id === id) || Ask.FAR[1]; return { ...k, text: k.text + ' ' + f.text, many: f.many || k.many }; };
// One turn of asking, holding everything that shaped it, so it can be asked again just the same
const EXTRA = ['bring', 'style', 'senses', 'mood', 'scene', 'earlier', 'back', 'found', 'with'];
const kindOf = t => ({ id: t.kind, name: t.name, text: t.words, many: t.many, on: (Ask.KINDS.find(k => k.id === t.kind) || {}).on || (t.kind === 'own' ? 'own' : 'mark') });
const extras = t => { const o = {}; for (const k of EXTRA) if (t[k] != null) o[k === 'style' ? 'lead' : k] = t[k]; return o; };
function newTurn(a, k, said, o = {}) {
  const t = { id: Store.uid('t'), at: Date.now(), kind: k.id, name: k.id === 'own' ? '' : k.name, words: k.text, say: said, many: o.many || k.many || 1, skip: o.skip || {}, runs: [] };
  if (o.was) t.was = o.was; if (o.with) t.with = o.with; if (o.open) t.open = o.open; rides(t, k, said); if (o.quote) t.quote = o.quote; if (a.chat) o = { many: o.many }; if (!a.chat && earlier.length) o = { earlier, ...o }; if (!a.chat && set.back) o = { back: set.back, ...o };
  for (const x of EXTRA) if (x !== 'with' && o[x] != null && o[x] !== '' && !(x === 'bring' && !Object.keys(o[x]).length)) t[x] = o[x]; a.turns.push(t); a.at = Date.now(); return t;
}
// What the buttons under a highlight add to an ask: the senses, the style that leads, the mood
function shaping(kid) { const o = { bring: { ...bring } }; if (kid === 'describe') { o.senses = sensesOn(); const n = Ask.SENSES.filter(x => o.senses[x]).length; if (o.senses.each && n > 1) o.many = n; } if (kid === 'restyle') o.style = styleNow(); if (kid === 'go') o.mood = W.mood; return o; }
async function startAsk(kid, sayText, far) {
  if (!sel) return; const k = kid === 'go' ? farKind(far || set.writeLen) : kinds().find(x => x.id === kid) || Ask.KINDS[4], said = (sayText || '').trim();
  if (k.id === 'own' && !said) { const o = $('own'); if (o) o.focus(); return; }
  const ms = chosen(); if (!ms.length) return setup('Before the first ask, the studio needs a way to reach a model.');
  const { a, b, point } = sel, how = shaping(kid); if (kid === 'restyle' && !how.style) return toast('Choose a style, or describe one'); if (!(await save())) return; const now = Date.now();
  const n = { id: Store.uid('a'), page: page.id, piece: piece.id, made: now, at: now, a, b, passage: ed.value.slice(a, b), now: ed.value.slice(a, b), ver: known, turns: [] }; if (point) Object.assign(n, { point: true, lead: leadAt(ed.value, a) });
  asks.unshift(n); showTalk(n); const s = skip; skip = {}; bring = {}; many = null; sel = null; W.tray = ''; W.mood = ''; if (COARSE) ed.blur(); openPanel(); drawBar(); under();
  await turn(n, k, said, ms, { ...how, skip: s, first: true, open: takeOpen() });
}
// One ask to one or more models. Each model keeps its own side of the talk.
async function turn(a, k, said, ms, o = {}) {
  const t = newTurn(a, k, said, o);
  const jobs = ms.map(m => begin(a, t, m)); drawPanel(); const el = $('turn-' + t.id); if (el && !o.first) el.scrollIntoView({ block: 'start' }); await Promise.all(jobs);
}
const seenTurns = a => a.turns.filter(t => !t.hidden);
const shownRun = (t, m) => { const l = t.runs.filter(r => r.model === m && r.text); return l.find(r => r.id === (t.show || {})[m]) || l[l.length - 1]; };
function talkFor(a, t, m, log = [], whole) {
  if (a.chat) return chatTalk(a, t, m, log, whole);
  const list = seenTurns(a), i = list.indexOf(t), first = list[0], out = [], text = ed.value, there = place(a); let prev = null;
  const c = x => ctx(kindOf(x), { bring: {}, earlier: undefined, ...extras(first), found: undefined, with: undefined, ...extras(x), a: a.a, b: a.b, text, say: x.say, many: x.many, model: m, skip: first.skip, log, ...(whole && { whole: true }) });
  // the highlight that goes out is the one the ask was made on, even if an answer stands there now
  if (!there || a.now !== a.passage) { const x = c(first), s = Math.min(a.a, text.length); x.a = s; x.text = text.slice(0, s) + a.passage + text.slice(there ? a.b : s); x.b = s + a.passage.length; out.push(...Ask.messages(x)); } else out.push(...Ask.messages(c(first)));
  for (let n = 0; n < i; n++) { const r = shownRun(list[n], m) || list[n].runs.filter(x => x.text).pop(); if (n) out.push(Ask.next({ ...c(list[n]), later: true, felt: felt(prev) }, all(out))); prev = r; if (r) out.push({ role: 'assistant', content: r.text }); else if (n || i) out.push({ role: 'assistant', content: '(no answer came)' }); }
  if (i > 0) out.push(Ask.next({ ...c(t), later: true, felt: felt(prev) }, all(out))); return out;
}
const all = l => l.map(m => m.content).join('\n');
// Hearts and reactions go along with the next words, so a model knows what landed
const felt = r => !r ? '' : [r.reacts && r.reacts.length && `[The author reacted ${r.reacts.join(' ')} to your last answer.]`, r.love && r.love.length && '[The author loved this from your last answer]\n' + r.love.join('\n\n')].filter(Boolean).join('\n\n');
// What stayed behind to make room, told where the words are, never only in a list somewhere
const tidyStay = l => { const o = new Map(); l.forEach(x => o.set(x.turns ? '#' : x.title, x)); return [...o.values()]; };
const staySum = l => { const n = l.reduce((s, x) => s + (x.left || 0), 0), q = l.find(x => x.turns); return [n ? n.toLocaleString() + (n === 1 ? ' word' : ' words') : '', q ? say1(q.turns, 'older message') : ''].filter(Boolean).join(' and '); };
const stayList = l => `<ul class="staylist">${l.map(x => `<li>${esc(x.title)}${x.turns ? '' : x.all ? ', all ' + x.left.toLocaleString() + ' words of it' : ', ' + x.left.toLocaleString() + (x.left === 1 ? ' word' : ' words') + ' of it'}</li>`).join('')}</ul>`;
const openStay = new Set();
const stayHtml = (r, again) => !r || !r.stay || !r.stay.length ? '' : `<details class="stay" data-stay="${r.id}"${openStay.has(r.id) ? ' open' : ''}><summary>${staySum(r.stay)} stayed behind to make room</summary>${stayList(r.stay)}<div class="acts">${again}<button data-do="roomSheet">Always send everything</button></div></details>`;
const CUTS = { length: 'It ran out of room before it was done. Continue picks it up from here.', held: 'The company behind this model stopped it partway. Continue asks for the rest.', quiet: 'The connection closed before it said it was done, so the end may be missing. Continue asks for the rest.' };
const cutLine = r => r && r.cut ? CUTS[r.cut === true ? 'length' : r.cut] : '';
async function begin(a, t, m, { messages, from, started, onWords, stay, whole } = {}) {
  const stop = new AbortController(), r = { id: Store.uid('r'), at: Date.now(), model: m, name: Models.nameOf(m), text: from ? from.text : '', think: '', state: 'going' }; if (from) r.from = from.id; if (whole) r.whole = true; const log = [], start = from ? '' : t.open || '', dials = dialsNow(), fresh = !messages; if (start) r.start = start; if (dials) r.dials = dials;
  t.runs.push(r); (t.show = t.show || {})[m] = r.id; live.set(r.id, stop); if (started) started(r); let last = 0, draw = 0;
  const show = now => { if (now || Date.now() - draw > 90) { draw = Date.now(); drawRun(a, t, m); } };
  try {
    const seek = messages ? null : lookFirst(a, t, stop.signal); if (seek) { r.wait = 'Looking it up on the web'; show(1); if (onWords) freshBar(); await seek; r.wait = ''; }
    messages = (messages || talkFor(a, t, m, log, whole)).map(x => ({ role: x.role, content: noPics(x.content) })); if (start && fresh && t.many > 1) messages = everyOpen(messages, start); r.stay = tidyStay(stay || log);
    r.sent = await Promise.all(messages.map(async x => [x.role, await Store.keepText(x.content)])); r.heat = heat();
    try { const b = Models.body(m, [], r.heat); r.to = b.t.to; r.asked = b.b.model; r.max = b.b.max_tokens; } catch (_) {}
    messages = await withPictures(a, t, r, messages); if (stop.signal.aborted) throw new DOMException('Stopped', 'AbortError');
    await Store.saveAsk(a); show(1); const base = r.text, join = x => !base || !x || /\s$/.test(base) || /^[\s.,;:!?'’"”)\-]/.test(x) ? base + x : base + ' ' + x;
    const got = await Models.send(m, messages, { heat: r.heat, start, dials, signal: stop.signal, say: w => { r.wait = w; show(1); if (onWords) freshBar(); }, on: (x, th) => { r.text = join(x); r.think = th; r.wait = ''; r.till = Date.now(); show(); if (onWords) onWords(); if (Date.now() - last > 2000) { last = Date.now(); Store.saveAsk(a).catch(() => {}); } } });
    r.text = join(got.text); if (a.room && t.who) r.text = roomClean(t, r.text); r.think = got.think; r.took = got.took; r.state = 'done'; if (got.finish === 'length') r.cut = 'length'; else if (got.finish === 'content_filter') r.cut = 'held'; else if (got.finish === '') r.cut = 'quiet';
  } catch (e) { r.state = e.name === 'AbortError' ? 'stopped' : 'error'; if (r.state === 'error') r.error = cantSee(r, e.message || 'Something went wrong'); }
  live.delete(r.id); r.wait = ''; r.till = a.at = Date.now(); show(1); drawAnsCount();
  try { await Store.saveAsk(a); tell({ kind: 'asks', id: a.page }); } catch (_) { toast('This answer couldn\'t be kept. Copy it before you close'); }
}

// ── putting an answer in, and taking it out again ──
function setText(text, why, a, b) {
  const old = ed.value, touch = COARSE || !ed.setSelectionRange; let ok = false; note(); W.last = 0;
  if (a != null && !touch) { ed.focus({ preventScroll: true }); ed.setSelectionRange(a, b); const put = text.slice(a, text.length - (old.length - b)); busy = true; try { ok = document.execCommand(put ? 'insertText' : 'delete', false, put) && ed.value === text; } catch (_) {} busy = false; }
  if (!ok) ed.value = text; shift(old, text); dirty = true; sel = null; under(); drawCount(); return save(why);
}
let busy = false;
// New words after a spot: a new paragraph where one just ended, a space inside one
function joined(a, w, t = ed.value) {
  if (!a.point) return w; const L = t.slice(0, a.a), R = t.slice(a.b), end = /^\s*(\n|$)/.test(R);
  const pre = !L.trim() || /\s$/.test(L) || /^[,;:.!?…)]/.test(w) ? '' : end && /[.!?…"”’'*)\]]$/.test(L) ? '\n\n' : ' ';
  return pre + w + (!R || /^\s/.test(R) ? '' : /\n/.test(w) ? '\n\n' : ' ');
}
// A picture inside replaced words is kept, right after the new ones
const withPics = (was, now) => { const l = blocksIn(was); return l.length ? now + l.map(b => '\n\n' + b.text).join('') + '\n\n' : now; };
async function putIn(a, r, words, how) {
  if (!(await save())) return; const old = ed.value;
  if (!place(a)) { const at = ed.selectionStart; return toast('That passage has changed since. Put it where your cursor is?', 'Put it there', async () => { await save(); const t = ed.value, g = at && !/\s/.test(t[at - 1] || ' ') ? ' ' : ''; await setText(t.slice(0, at) + g + words + t.slice(at), 'Put in from ' + r.name, at, at); toast('It\'s in'); }); }
  const was = { a: a.a, b: a.b, now: a.now }, gap = /\n\n/.test(words) || /\n/.test(old.slice(a.a, a.b)) ? '\n\n' : ' ';
  const piece1 = how === 'after' ? a.now + gap + words : how === 'before' ? words + gap + a.now : withPics(old.slice(a.a, a.b), joined(a, words, old)), s = a.a, e = a.b;
  const done = setText(old.slice(0, s) + piece1 + old.slice(e), 'Put in from ' + r.name, s, e);
  a.a = s; a.b = s + piece1.length; a.now = piece1; a.shown = r.id; { const i = piece1.indexOf(words); a.ink = [[s + i, s + i + words.length]]; } a.out = false; a.moved = true; if (a.point && !COARSE) ed.setSelectionRange(a.b, a.b); r.used = [...new Set([...(r.used || []), words])]; under(); await done; await save(); await Store.saveAsk(Object.assign(a, { at: Date.now() })); drawPanel(true);
  toast('It\'s in your page', 'Undo', async () => { await save(); if (!place(a)) return toast('That spot has changed since. Your earlier wording is under Earlier versions'); await swap(a, was.now); });
}
async function swap(a, words) { const s = a.a, e = a.b, d = setText(ed.value.slice(0, s) + words + ed.value.slice(e), 'Put back', s, e); a.a = s; a.b = s + words.length; a.now = words; a.ink = []; if (a.write) a.out = !words; if (a.point) a.lead = leadAt(ed.value, s); a.moved = true; under(); await d; a.at = Date.now(); await Store.saveAsk(a); drawPanel(true); toast(words ? 'Your wording is back' : 'It\'s out again'); }

// ── the answers panel ──
function openPanel() { app.dataset.panel = 'open'; if (innerWidth <= 1080) app.dataset.side = 'shut'; drawPanel(); }
const listed = () => asks.filter(a => a.turns.length);
function closePanel() { keepDraft(); if (ask) scrolls[ask.id] = $('talk').scrollTop; app.dataset.panel = ''; under(); }
const titleOf = a => a.point ? 'After: …' + noPics(a.lead || '').slice(-80).replace(/^\S*\s/, '').trim() : noPics(a.passage || '');
function drawAnsCount() { $('ansCount').textContent = asks.length || ''; }
function drawPanel(stay) {
  drawAnsCount(); const at = $('talk').scrollTop; const talking = ask ? !!ask.chat : !!W.chatTab; W.chatTab = talking; app.dataset.view = talking ? 'chat' : 'answers'; $('composer').hidden = !ask; $('backTalk').style.visibility = ask ? '' : 'hidden'; $('backTalk').dataset.do = talking ? 'allChats' : 'allTalks'; $('backTalk').setAttribute('aria-label', talking ? 'All chats' : 'All asks on this page'); $('ptitle').textContent = '';
  for (const [id, on] of [['tabChat', talking], ['tabAnswers', !talking]]) $(id).setAttribute('aria-pressed', on); $('newChatB').hidden = !talking; say.placeholder = editing ? say.placeholder : talking ? ask && ask.as ? 'Say something to them' : 'Say anything about the piece' : 'Say what to change, or ask for more';
  if (ask && ask.chat) return chatPanel(stay); if (!ask && talking) { $('talk').innerHTML = chatList(); return; }
  if (!ask) { $('talk').innerHTML = listed().length ? listed().map(a => { const n = a.turns.reduce((s, t) => s + t.runs.length, 0), t = a.turns[0] || {}, love = a.turns.flatMap(x => x.runs).flatMap(r => r.love || []); return `<div class="row"><button class="name" data-do="openAsk" data-id="${a.id}">${esc(titleOf(a).slice(0, 110))}<small>${esc(t.name || (t.say || '').slice(0, 60))}, ${say1(n, 'answer')}, ${when(a.made)}${love.length ? ', ' + say1(love.length, 'loved line') : ''}</small></button><button class="ic" data-do="hideAsk" data-id="${a.id}" aria-label="Put this ask away">${I('x')}</button></div>`; }).join('') : '<p class="soft">Highlight any words on the page and ask about them, or rest your cursor somewhere and carry on from there. The answers wait here, beside your writing, until you choose one.</p>'; $('talk').scrollTop = at; return; }
  const l = seenTurns(ask), old = ask.turns.length - l.length;
  $('talk').innerHTML = `<button class="quote" data-do="showPlace" title="Show it on the page">${esc(titleOf(ask))}</button>${ask.now !== ask.passage && place(ask) ? '<div class="bs" style="margin-top:0"><button class="b" data-do="putBack">' + (ask.point ? 'Take the new words out' : 'Put my first wording back') + '</button></div>' : ''}` +
    l.map((t, i) => `<section class="turn" id="turn-${t.id}"><div class="mine"><p>${esc([t.name, t.say].filter(Boolean).join('. '))}</p><button class="ic" data-do="copyMine" data-t="${t.id}" aria-label="Copy your words">${I('copy')}</button><button class="ic" data-do="editTurn" data-t="${t.id}" aria-label="Change your words and ask again">${I('pen')}</button></div>${rideHtml(t)}${[...new Set(t.runs.map(r => r.model))].map(m => runHtml(t, m)).join('')}${i === l.length - 1 ? `<div class="acts"><button data-do="alsoTry" data-t="${t.id}">${I('plus')}Try this on another model</button></div>` : ''}</section>`).join('') +
    (old ? `<div class="acts"><button data-do="oldTurns">See ${say1(old, 'earlier turn')} from before you changed your words</button></div>` : '');
  $('talk').scrollTop = stay ? at : 0; composer();
}
function composer() { drawTop(); drawOpen(); roomSoon(); const last = ask && seenTurns(ask).slice(-1)[0]; $('cModels').textContent = modelLine(); $('cMany').textContent = (many || (last ? last.many : ask && ask.ideas ? 10 : 1)) + ' at a time'; $('cMany').hidden = !!(ask && ask.chat && !ask.ideas); { const q = ask && ask.chat && sel && sel.b > sel.a ? noPics(ed.value.slice(sel.a, sel.b)) : ''; $('cQuote').hidden = !q; $('cQuoteT').textContent = q ? 'About: ' + q.slice(0, 90) + (q.length > 90 ? '…' : '') : ''; } document.querySelector('#composer .mic').hidden = !canHear(); roomBar(); }
const openThink = new Set();
function runHtml(t, m) {
  const l = t.runs.filter(r => r.model === m), r = l.find(x => x.id === (t.show || {})[m]) || l[l.length - 1], i = l.indexOf(r), on = r.state === 'going', id = `data-t="${t.id}" data-r="${r.id}"`;
  const opts = on && t.many > 1 && !/^={3,}\s*$/m.test(r.text) ? (r.text ? [r.text] : []) : optsOf(r, t);
  return `<article class="run" id="run-${t.id}-${esc(m)}"><div class="who"><b>${esc(r.name)}</b>${l.length > 1 ? `<button class="ic" data-do="flip" data-d="-1" ${id}${i ? '' : ' disabled style="opacity:.3"'} aria-label="The answer before">${I('left')}</button><span>${i + 1} of ${l.length}</span><button class="ic" data-do="flip" data-d="1" ${id}${i < l.length - 1 ? '' : ' disabled style="opacity:.3"'} aria-label="The next answer">${I('right')}</button>` : ''}${on ? `<button class="b" data-do="stop" ${id}>Stop</button>` : ''}</div>` +
    (r.think ? `<details data-think="${r.id}"${openThink.has(r.id) ? ' open' : ''}><summary>${on && !r.text ? 'Thinking it through' : 'Its thinking'}</summary><div class="think">${esc(r.think)}</div></details>` : '') +
    (on && !r.text ? `<p class="soft wait">${esc(r.wait || (r.think ? 'Still thinking' : 'Writing'))}</p>` : '') +
    opts.map((o, n) => `<div class="opt${(r.used || []).includes(o) && ask && ask.now.includes(o) ? ' in' : ''}"><p class="words">${ital(o)}</p>${on ? '' : `<div class="acts"><button class="main" data-do="put" data-how="in" data-n="${n}" ${id}>${ask && ask.chat ? 'Put it on the page' : 'Put it in'}</button>${t.kind === 'ideas' ? `<button data-do="keepIdea" data-n="${n}" ${id} aria-pressed="${!!kept1(o)}">${I('heart')}${kept1(o) ? 'Kept' : 'Keep it'}</button>` : ''}${ask && (ask.point || ask.chat) ? '' : `<button data-do="put" data-how="after" data-n="${n}" ${id}>After</button><button data-do="put" data-how="before" data-n="${n}" ${id}>Before</button>`}${ask && ask.chat ? '' : `<button data-do="tryOn" data-n="${n}" ${id}>See it there</button>`}<button data-do="copyOpt" data-n="${n}" ${id} aria-label="Copy this one">${I('copy')}</button><button data-do="love" data-n="${n}" ${id} aria-label="Love this one" aria-pressed="${(r.love || []).includes(o)}">${I('heart')}</button></div>`}</div>`).join('') +
    ((r.reacts || []).length ? `<div class="reacts">${r.reacts.map(x => `<button data-do="unreact" data-e="${esc(x)}" ${id} aria-label="Take ${esc(x)} back">${esc(x)}</button>`).join('')}</div>` : '') +
    (r.nopics ? `<p class="soft small">${esc(r.name)} only reads words, so the picture stayed behind.</p>` : '') +
    (r.state === 'error' ? `<p class="err">${esc(r.error)}</p>` : r.state === 'lost' ? '<p class="soft">The page closed before this one answered.</p>' : r.state === 'stopped' ? '<p class="soft">Stopped here.</p>' : r.cut ? `<p class="soft">${cutLine(r)}</p>` : '') +
    tookHtml(r) + stayHtml(r, on ? '' : `<button data-do="wholeAgain" ${id}>${I('again')}Ask again with all of it</button>`) +
    (on ? '' : `<div class="acts"><button data-do="retry" ${id}>${I('again')}Retry</button>${r.text ? `<button data-do="goOn" ${id}>${I('right')}Continue</button><button data-do="listen" ${id}>${I('ear')}${Aloud.id === r.id ? 'Stop reading' : 'Listen'}</button>${opts.length > 1 ? `<button data-do="copyRun" ${id}>${I('copy')}Copy all</button>` : ''}` : ''}${r.text ? `<button data-do="react" ${id}>${I('smile')}React</button>` : ''}${r.sent ? `<button data-do="wasSent" ${id}>What was sent</button>` : ''}</div>`) + '</article>';
}
function drawRun(a, t, m) { if (a !== ask || app.dataset.panel !== 'open') return; const el = $(`run-${t.id}-${m}`); if (!el) return; el.outerHTML = runHtml(t, m); }
const findRun = el => { const t = ask.turns.find(x => x.id === el.dataset.t); return { t, r: t && t.runs.find(x => x.id === el.dataset.r) }; };
const opt = el => { const { t, r } = findRun(el); return { t, r, words: optsOf(r, t)[+el.dataset.n] }; };

// ── reading an answer aloud ──
function hush() { Aloud.stop(); Ear.stop(); }
function listen(t, r) {
  if (Aloud.id === r.id) return Aloud.stop(); const k = ask, again = () => { if (ask === k) drawRun(k, t, r.model); };
  if (Aloud.play(r.text.replace(/^\s*\d+[.)]\s+/gm, ''), { title: t.who ? nameOf(t.who) : Models.nameOf(r.model), voice: voiceFor(t.who || k && k.as), id: r.id, done: again })) again();
}

// ── sheets ──
function sentHtml(list) { const who = { system: 'Before anything else', user: 'You', assistant: 'Its earlier answer' }; return list.map(([r, t], i) => `<h3>${who[r]} <span class="soft small">${words(t)}</span></h3><div class="sent">${esc(t)}</div>`).join(''); }
async function wasSent(r) { const l = await Promise.all(r.sent.map(async ([role, id]) => [role, ((await Store.get('texts', id)) || { text: '(this text isn\'t on this device)' }).text])); sheet('What was sent', `<p>These are the exact words that went to ${esc(r.name)}${r.to ? ' through ' + esc(r.to) : ''} at ${esc(when(r.at))}.${r.heat != null ? ' Temperature ' + esc(r.heat) + (Models.cold(r.model) ? ', though OpenRouter doesn\'t list it for this model, so it may have done nothing' : '') + '.' : ''} Your key isn't kept with them.</p>${tookSent(r)}${sentHtml(l)}`, { wide: true }); if (r.pics && r.pics.length) $('sheetBody').insertAdjacentHTML('beforeend', `<h3>${r.pics.length > 1 ? 'And these pictures' : 'And this picture'}</h3><div class="rides">${r.pics.map(id => `<span class="shot1">${pic(id)}</span>`).join('')}</div>${r.shrunk ? '<p class="soft small">' + (r.shrunk === 1 ? 'One was' : r.shrunk + ' were') + ' made smaller on the way out, 1,280 pixels on the long side. Yours is kept at full size.</p>' : ''}`); $('sheetBody').insertAdjacentHTML('beforeend', '<div class="bs"><button class="b" id="cpAll">Copy all of it</button></div>'); $('cpAll').onclick = () => copy(l.map(([a, t]) => t).join('\n\n')); }

async function versions(at) {
  if (!(await save())) return; const p = page, l = (await Store.by('versions', 'page', p.id)).sort((a, b) => b.at - a.at);
  const now = new Set(noPics(ed.value).split(/\n+/).map(x => x.trim()));
  sheet('Earlier versions', `<p class="soft">Every wording this page has had. The marked parts aren't on the page now.</p>${l.map(v => `<details data-v="${v.id}"${v.id === at ? ' open' : ''}><summary style="font-size:16px;color:inherit"><span style="flex:1">${esc(when(v.till || v.at))}${v.id === known ? ' (this is the page now)' : ''}<small class="soft" style="display:block">${words(v.text)}${blocksIn(v.text).length ? ', ' + say1(blocksIn(v.text).length, 'picture') : ''}${v.why ? '. ' + esc(v.why) : ''}${v.beside ? '. Written while another tab was open' : ''}</small></span></summary></details>`).join('')}`, { wide: true });
  const fill = d => { if (!d.open || d.dataset.done) return; d.dataset.done = 1; const v = l.find(x => x.id === d.dataset.v); d.insertAdjacentHTML('beforeend', `<div class="sent" style="font-family:var(--prose)">${noPics(v.text).split(/(\n+)/).map(x => x.trim() && !now.has(x.trim()) ? `<mark>${esc(x)}</mark>` : esc(x)).join('')}</div><div class="bs">${v.id === known ? '' : '<button class="b p" data-x="back">Bring this one back</button>'}<button class="b" data-x="copy">Copy it</button></div>`); d.querySelector('[data-x=copy]').onclick = () => copy(v.text); const b = d.querySelector('[data-x=back]'); if (b) b.onclick = async () => { closeSheet(); $('notice').hidden = true; await setText(v.text, 'Brought back from ' + when(v.till || v.at)); await save(); toast('It\'s back. What was here a moment ago is kept too'); }; };
  $('sheetBody').querySelectorAll('details').forEach(d => { d.ontoggle = () => fill(d); fill(d); }); const o = at && $('sheetBody').querySelector('details[open]'); if (o) o.scrollIntoView();
}

const pastHtml = (n, id) => n && n.past && n.past.length ? `<details><summary>Earlier wordings (${n.past.length})</summary>${n.past.map((x, i) => `<div class="sent">${esc(x.text)}</div><button class="b" data-past="${id}" data-n="${i}">Use this one again</button>`).join('')}</details>` : '';

async function bringIn() {
  sheet('Bring text in', `<p>Paste it, or choose files: ${Open.SAY}. It's added as new pages, and nothing already here is touched.</p><textarea class="in" id="inText" placeholder="Paste here" aria-label="Paste here"></textarea><div class="bs"><button class="b p" id="inPaste">Look at what we pasted</button><button class="b" id="inFile">Choose files</button></div>`);
  $('inPaste').onclick = () => { const t = $('inText').value; if (t.trim()) preview(Word.settle(Word.fromText(t)), ''); };
  $('inFile').onclick = async () => { const { got, notes } = await Open.many(await pick(Open.KINDS, true)), out = [], more = []; for (const g of got) { if (got.length > 1 && !g.paras.some(x => x.head)) out.push({ head: 1, text: g.name }); out.push(...g.paras); more.push(...g.left); } if (out.length) preview(out, got.length === 1 ? got[0].name : '', notes, more); else sayNotes(notes); };
}
function preview(paras, name, notes = [], more = []) {
  const whole1 = paras;
  const book = Word.named(paras); if (book) name = book.text.replace(/\*/g, '').trim();
  const split = Word.split(paras).filter(x => x.text || x.title), one = [{ title: name, text: Word.whole(paras) }]; let l = split.length > 1 ? split : one;
  const draw = () => { sheet('Does this look right?', `<p>${say1(l.length, 'page')}, ${words(l.map(x => x.text).join(' '))}.</p>${notes.length ? `<div class="notes1">${notes.map(x => `<p>${esc(x)}</p>`).join('')}${more.length ? `<details><summary>Read what stays out</summary><div class="sent">${esc(more.map(x => x.text).join('\n\n'))}</div></details><button class="b" id="pvM">Bring those words in too, at the end</button>` : ''}</div>` : ''}${split.length > 1 ? `<div class="bs"><button class="b${l === split ? ' p' : ''}" id="pvS">Split at the chapters</button><button class="b${l === one ? ' p' : ''}" id="pvO">Keep it as one page</button></div>` : ''}${l.map(x => `<details><summary style="font-size:16px;color:inherit"><span>${esc(x.title || 'Untitled page')} <span class="soft small">${words(x.text)}</span></span></summary><div class="sent" style="font-family:var(--prose)">${esc(x.text)}</div></details>`).join('')}<div class="bs"><button class="b p" id="pvAdd">Add to ${esc(piece.name)}</button><button class="b" id="pvNew">Make it a new piece</button></div>`, { wide: true }); if ($('pvS')) { $('pvS').onclick = () => { l = split; draw(); }; $('pvO').onclick = () => { l = one; draw(); }; } if ($('pvM')) $('pvM').onclick = () => preview([...whole1, ...more.flatMap(x => Word.fromText(x.text))], name); $('pvAdd').onclick = () => add(false); $('pvNew').onclick = () => add(true); };
  const add = async fresh => {
    if (!(await save())) return; const empty = !fresh && myPages().length === 1 && !page.head && !page.title; if (fresh) piece = await newPiece(name || l[0].title || 'New piece'); let first = null;
    for (const x of l) { const p = empty && !first ? page : await newPage(x.title, 1); if (p === page) await editRow('pages', p, { title: x.title }); const r = await Store.saveText(p.id, x.text, { why: 'Brought in' }); Object.assign(p, { head: r.head.id, words: Store.count(x.text) }); first = first || p; }
    closeSheet(); page = null; await openPage(first); toast(say1(l.length, 'page') + ' brought in');
  }; draw();
}
async function takeOut() {
  sheet('Take it out, or save a copy', `<h3 style="margin-top:0">Your writing</h3><div class="bs"><button class="b" id="oPiece">This piece as a Word file</button><button class="b" id="oPage">This page as a Word file</button><button class="b" id="oCopy">Copy this page</button></div><h3>Everything</h3><p class="soft">One zip with your pieces as Word files, your chats, notes, samples and the rest as text you can read, your pictures, and a file that lets the studio put it all back. Your keys stay out of it.</p><div class="bs"><button class="b p" id="oEx">Export all</button><button class="b" id="oIn">Bring a copy in</button></div><details><summary>Save a copy only the studio can read</summary><p class="soft">The same things in one .json file, pictures and all, with nothing in it for a person to open.</p><div class="bs"><button class="b" id="oAll">Save a copy</button></div></details><p class="soft">Bringing a copy in only adds. If a page was changed in both places, both wordings are kept under Earlier versions.</p>`);
  const W = DOCX, lostSay = m => { if (m.lost) toast(say1(m.lost, 'picture') + ' couldn\'t be set into the Word file'); return m; }, textOf = async p => p === page ? ed.value : p.head ? (await Store.get('versions', p.head)).text : '';
  $('oPiece').onclick = async () => { const l = await Promise.all(myPages().map(async p => ({ title: p.title, level: p.level, text: await textOf(p) }))); handOver(fileName(piece.name) + '.docx', Word.write(piece.name, l, lostSay(await picsOut(l.map(x => x.text)))), W); };
  $('oPage').onclick = async () => { const text = ed.value; handOver(fileName(page.title || piece.name) + '.docx', Word.write(piece.name, [{ title: page.title, text }], lostSay(await picsOut([text]))), W); }; $('oCopy').onclick = () => copy(ed.value);
  $('oAll').onclick = async () => { await save(); handOver('quill-studio-copy-' + today() + '.json', JSON.stringify(await wholeCopy()), 'application/json'); };
  $('oEx').onclick = exportAll; $('oIn').onclick = bringBack;
}

function shelf() {
  const s = Ask.shelf(piece, lib), row = (x, kind) => `<div class="row">${kind === 'e' && (lib.faces || {})[x.id] ? `<span class="face small1">${faceHtml(x.id)}</span>` : ''}<button class="name" data-view="${esc(x.id)}">${esc(x.name)}<small>${words(x.text)}, ${esc(x.from)}</small></button>${kind === 'e' ? `<button class="b" data-pin="${esc(x.id)}" aria-pressed="${x.pinned}">${x.pinned ? 'Always goes' : 'When named'}</button>` : ''}<input class="sw" type="checkbox" data-use="${esc(x.id)}" ${x.on ? 'checked' : ''} aria-label="Use ${esc(x.name)} for this piece"></div>`;
  const at = $('veil').hidden ? 0 : $('sheetBody').scrollTop;
  sheet('Samples, styles, skills, story bible', `<p>What's switched on here goes with asks about <b>${esc(piece.name)}</b>. Each piece keeps its own choices.</p>${Lend.now.here ? '<p class="soft">The ones from Bloodink are read from Bloodink. Change them there and they change here.</p>' : `<p class="soft">Bloodink's pages aren't in reach ${DEMO ? 'of this preview' : 'here'}. ${DEMO ? 'These are made up.' : 'Save a copy of each in Bloodink and bring it in below, or add your own here.'}</p>`}
   <h3>Samples of your writing</h3><p class="soft">Every ask learns your style from these: carrying on, rewriting, all of it. They stay in this browser and go only to the model you ask.</p>${s.samples.map(x => row(x)).join('') || '<p class="soft">None yet. Add a few pages that sound the way you want.</p>'}<div class="bs"><button class="b p" id="shAddS">Add a sample</button></div>
   <label class="f" for="shRoom">How much of them goes with each ask</label><select class="in" id="shRoom">${[...new Set([12000, 24000, 60000, 120000, Lend.now.styleRoom || 24000, set.styleRoom || 24000])].sort((x, y) => x - y).map(n => `<option value="${n}"${n === (set.styleRoom || Lend.now.styleRoom || 24000) ? ' selected' : ''}>Up to about ${(Math.round(n / 600) * 100).toLocaleString()} words</option>`).join('')}</select><p class="soft small">More of your own pages gives the model more to learn from, and each ask costs a little more. Every sample that's on gets a share.</p><label class="f" for="shNotes">Your notes on your style</label>${Lend.now.notes ? `<div class="sent">${esc(Lend.now.notes)}</div>` : ''}<textarea class="in" id="shNotes" placeholder="Anything you want every model to know about how you write">${esc((lib.notes && lib.notes.text) || '')}</textarea>${pastHtml(lib.notes, 'lib')}<div class="bs"><button class="b" id="shSave">Save these notes</button></div>
   <h3>Styles to rewrite in</h3><p class="soft">${(lib.styles || []).filter(x => !x.gone).map(x => esc(x.name)).join(', ') || 'None saved yet. Name or describe one, or hand in a page that sounds like it.'}</p><div class="bs"><button class="b" data-do="styles">Your styles</button></div>
   <h3>Your skills</h3><p class="soft">${s.skills.length ? s.skills.map(x => esc(x.name) + (x.on ? '' : ' (off)')).join(', ') : 'Empty until you add one.'}</p><div class="bs"><button class="b" data-do="skills">Open your skills</button></div>
   <h3>Story bible</h3><div class="bs"><button class="b" data-do="cast">The cast</button></div><p class="soft">An entry goes along when its name stands near the highlight. "Always goes" sends it every time.</p>${s.entries.map(x => row(x, 'e')).join('') || '<p class="soft">None yet.</p>'}<div class="bs"><button class="b" id="shAddE">Add an entry</button><button class="b" id="shCopy">Bring in a copy from Bloodink</button></div>`, { wide: true }); $('sheetBody').scrollTop = at;
  const pieceSet = (key, id, v) => editRow('pieces', piece, p => ({ [key]: { ...(p[key] || {}), [id]: v } }));
  $('sheetBody').querySelectorAll('[data-use]').forEach(b => { b.onchange = () => pieceSet('use', b.dataset.use, b.checked); });
  $('sheetBody').querySelectorAll('[data-pin]').forEach(b => { b.onclick = async () => { await pieceSet('pin', b.dataset.pin, b.getAttribute('aria-pressed') !== 'true'); shelf(); }; });
  $('sheetBody').querySelectorAll('[data-view]').forEach(b => { b.onclick = () => { const x = [...s.samples, ...s.entries].find(y => y.id === b.dataset.view), e = s.entries.includes(x); e ? entrySheet(x.id) : x.from === 'Bloodink' || x.from === 'Made up' ? (sheet(x.name, `<div class="sent" style="font-family:var(--prose)">${esc(x.text)}</div><div class="bs"><button class="b" id="shBack">Back to the list</button></div>`, { wide: true }), $('shBack').onclick = shelf) : form(e, x); }; });
  $('sheetBody').querySelectorAll('[data-past]').forEach(b => { b.onclick = () => { $('shNotes').value = lib.notes.past[+b.dataset.n].text; }; });
  $('shSave').onclick = async () => { const t = $('shNotes').value.trim(); lib = await keepKv('library', l => ({ ...l, notes: Store.setNote(l.notes, t) })); toast('Notes saved'); shelf(); };
  $('shRoom').onchange = () => keepSet({ styleRoom: +$('shRoom').value });
  $('shAddS').onclick = () => form(false); $('shAddE').onclick = () => form(true);
  $('shCopy').onclick = async () => { const fs = await pick('.json,application/json', true); let n = 0; for (const f of fs) try { const c = Lend.readCopy(JSON.parse(await f.text())); if (!c) throw 0; n += (c.samples || c.entries).length; lib = await keepKv('library', l => ({ ...l, samples: mergeOwn(l.samples, c.samples), entries: mergeOwn(l.entries, c.entries), notes: c.notes ? Store.joinNotes(l.notes, { text: c.notes, at: 1, past: [] }) : l.notes })); } catch (_) { toast(f.name + ' isn\'t a style or story bible copy from Bloodink'); } if (n) { toast(say1(n, 'page') + ' brought in'); shelf(); } };
}
const mergeOwn = (a, b) => { const m = new Map((a || []).map(x => [x.id, x])); for (const x of b || []) { const h = m.get(x.id); m.set(x.id, !h ? x : h.text === x.text ? { ...h, ...x } : { ...x, past: [{ text: h.text, at: h.at || 1 }, ...(h.past || [])] }); } return [...m.values()]; };
function form(entry, x) {
  sheet(x ? x.name : entry ? 'A new story bible entry' : 'Add a sample of your writing', `${x || entry ? '' : `<p>Paste some of your own writing, or choose files: ${Open.SAY}. Finished pages you love work best.</p><div class="bs"><button class="b" id="fFile">Choose files</button>${ed.value.trim() ? '<button class="b" id="fPage">Use the page that\'s open</button>' : ''}</div>`}<label class="f" for="fN">Name</label><input class="in" id="fN" value="${esc(x ? x.name : '')}">${entry ? `<label class="f" for="fA">Other names it goes by, with commas between</label><input class="in" id="fA" value="${esc(x ? x.aliases.join(', ') : '')}">` : ''}<label class="f" for="fT">${entry ? 'What\'s true about it' : 'The writing itself'}</label><textarea class="in" id="fT" style="min-height:30vh">${esc(x ? x.text : '')}</textarea>${x && x.past ? pastHtml(x, 'own') : ''}<div class="bs"><button class="b p" id="fS">Save it</button><button class="b" id="fB">Back to the list</button>${x ? '<button class="b" id="fG">Put it away</button>' : ''}</div>`, { wide: true });
  const list = entry ? 'entries' : 'samples', put = o => keepKv('library', l => { const a = l[list] || [], h = x && a.find(y => y.id === x.id), n = { ...(h || { id: Store.uid('o'), on: true, aliases: [], kind: 'other' }), ...o, at: Date.now() }; if (h && o.text != null && h.text !== o.text) n.past = [{ text: h.text, at: h.at }, ...(h.past || [])]; return { ...l, [list]: h ? a.map(y => y.id === h.id ? n : y) : [...a, n] }; });
  if ($('fPage')) $('fPage').onclick = () => { $('fN').value = [piece.name, page.title].filter(Boolean).join(', '); $('fT').value = ed.value; };
  if ($('fFile')) $('fFile').onclick = async () => {
    const r = await Open.many(await pick(Open.KINDS, true)), got = r.got.map(g => ({ name: g.name, text: g.text }));
    if (got.length === 1) { $('fN').value = got[0].name; $('fT').value = got[0].text; } else if (got.length) { for (const g of got) lib = await put(g); shelf(); if (!r.notes.length) toast(say1(got.length, 'sample') + ' added'); } sayNotes(r.notes);
  };
  $('fB').onclick = shelf; $('fS').onclick = async () => { const text = $('fT').value.trim(), name = $('fN').value.trim() || (entry || !text ? '' : text.slice(0, 40).replace(/\s+\S*$/, '') + '…'); if (!name || !text) return toast(entry ? 'It needs a name and some words' : 'It needs some words'); lib = await put({ name, text, ...(entry && { aliases: $('fA').value.split(',').map(y => y.trim()).filter(Boolean) }) }); shelf(); };
  if (x) $('fG').onclick = async () => { lib = await put({ gone: Date.now() }); shelf(); toast('Put away', 'Bring it back', async () => { lib = await put({ gone: 0 }); shelf(); }); };
  $('sheetBody').querySelectorAll('[data-past]').forEach(b => { b.onclick = () => { $('fT').value = x.past[+b.dataset.n].text; }; });
}

function wordingSheet() {
  const g = wording.guide || {}, ks = kinds().filter(k => k.id !== 'own');
  sheet('How asks are worded', `<p>These are all the instructions the studio gives a model. Change any of it. Earlier wordings are kept.</p><label class="f" for="wG">How to write for me</label><textarea class="in" id="wG" style="min-height:260px">${esc(guide())}</textarea>${pastHtml(g, 'guide')}<div class="bs"><button class="b p" id="wS">Save it</button>${guide() !== Ask.GUIDE ? '<button class="b" id="wO">Show the starting wording</button>' : ''}</div><h3>The buttons</h3>${ks.map(k => `<details><summary style="font-size:16px;color:inherit">${esc(k.name)}</summary>${kindForm(k)}</details>`).join('')}<details><summary style="font-size:16px;color:var(--hot)">Add a button of your own</summary>${kindForm({ id: 'new', name: '', text: '', many: 2 })}</details>`, { wide: true });
  $('wS').onclick = async () => { const t = $('wG').value.trim(); wording = await keepKv('wording', w => ({ ...w, guide: Store.setNote(w.guide && w.guide.at ? w.guide : { text: Ask.GUIDE, at: 1, past: [] }, t) })); toast('Saved'); wordingSheet(); };
  if ($('wO')) $('wO').onclick = () => { $('wG').value = Ask.GUIDE; toast('Here it is. Save it if you want it back'); };
  $('sheetBody').querySelectorAll('[data-past=guide]').forEach(b => { b.onclick = () => { $('wG').value = g.past[+b.dataset.n].text; $('wG').focus(); }; });
  $('sheetBody').querySelectorAll('[data-kind]').forEach(f => { const id = f.dataset.kind, q = c => f.querySelector(c), put = async o => { wording = await keepKv('wording', w => { const a = w.kinds || [], h = a.find(k => k.id === id) || Ask.KINDS.find(k => k.id === id), n = { ...(h || { id: Store.uid('k') }), ...o, at: Date.now() }; if (h && o.text != null && h.text !== o.text) n.past = [{ text: h.text, at: h.at || 1 }, ...(h.past || [])]; return { ...w, kinds: [...a.filter(k => k.id !== n.id), n] }; }); $('askbar').dataset.on = ''; drawBar(); wordingSheet(); };
    q('.ks').onclick = () => { const name = q('.kn').value.trim(), text = q('.kt').value.trim(); if (!name || !text) return toast('It needs a name and an ask'); put({ name, text, many: Math.max(1, Math.min(8, +q('.km').value || 1)) }).then(() => toast('Saved')); }; if (q('.kg')) q('.kg').onclick = () => put({ gone: Date.now() }).then(() => toast('Put away', 'Bring it back', () => put({ gone: 0 }))); f.querySelectorAll('[data-past]').forEach(b => { b.onclick = () => { q('.kt').value = kinds().find(k => k.id === id).past[+b.dataset.n].text; }; }); });
}
const kindForm = k => `<div data-kind="${esc(k.id)}"><label class="f">Name<input class="in kn" value="${esc(k.name)}" style="font-weight:400;margin-top:6px"></label><label class="f">What it asks for<textarea class="in kt" style="font-weight:400;margin-top:6px;min-height:80px">${esc(k.text)}</textarea></label><label class="f">How many versions<input class="in km" type="number" min="1" max="8" value="${k.many}" style="font-weight:400;margin-top:6px;width:100px;display:block"></label>${pastHtml(k, 'kind')}<div class="bs"><button class="b p ks">Save it</button>${k.id === 'new' ? '' : '<button class="b kg">Put it away</button>'}</div></div>`;

// Models in folds by who makes them, or in one plain run when there are only a few
const inFolds = (l, row, open, fold) => fold ? [...new Set(l.map(m => m.from))].map(f => { const g = l.filter(m => m.from === f); return `<details${open ? ' open' : ''}><summary>${esc(f)}, ${g.length}</summary>${g.map(row).join('')}</details>`; }).join('') : l.map(row).join('');
const findIn = (l, q) => l.filter(m => !q || (m.name + ' ' + m.id + ' ' + m.from).toLowerCase().includes(q));

function pickModels() {
  const all = Models.list(set.added); if (!all.length) return setup(); const find = $('pmQ') ? $('pmQ').value : '', at = $('pmQ') ? $('sheetBody').scrollTop : 0;
  sheet('Who to ask', `<p>Switch on more than one to see their answers side by side.</p>${all.length > 8 ? '<input class="in" id="pmQ" type="search" autocomplete="off" placeholder="Find a model by name" aria-label="Find a model by name">' : ''}<div id="pmL"></div><div class="bs"><button class="b" id="mAdd">Find another model</button><button class="b" data-do="setups">Setups</button><button class="b" data-do="dials">Word dials</button><button class="b" data-do="setup">Keys and settings</button></div>`, { closed: () => { $('askbar').dataset.on = ''; const v = $('own') ? $('own').value : ''; drawBar(); if (v && $('own')) $('own').value = v; composer(); } });
  const row = m => `<div class="row"><label class="name" for="m-${esc(m.id)}">${esc(m.name)}<small>${esc(m.from)}</small></label><input class="sw" id="m-${esc(m.id)}" type="checkbox" data-model="${esc(m.id)}" ${chosen().includes(m.id) ? 'checked' : ''}></div>`;
  const draw = () => {
    const q = $('pmQ') ? $('pmQ').value.trim().toLowerCase() : '', l = findIn(all, q), on = q ? [] : l.filter(m => chosen().includes(m.id)), rest = l.filter(m => !on.includes(m));
    $('pmL').innerHTML = on.map(row).join('') + inFolds(rest, row, q, all.length > 8) || '<p class="soft">None by that name.</p>';
    $('pmL').querySelectorAll('[data-model]').forEach(b => { b.onchange = () => { let n = chosen().filter(x => x !== b.dataset.model); if (b.checked) n.push(b.dataset.model); if (!n.length) { b.checked = true; return toast('Keep at least one on'); } keepSet({ models: n }); }; });
  };
  if ($('pmQ')) { $('pmQ').value = find; $('pmQ').oninput = draw; } draw(); $('sheetBody').scrollTop = at; $('mAdd').onclick = moreModels;
}
async function moreModels() {
  sheet('Find another model', `<p class="soft">Search OpenRouter's list, or type a model's full name and tap Add it. For Azure start it with azure: and for Featherless with featherless: For a model you run yourself, paste its setup code.</p><input class="in" id="mQ" type="search" aria-label="Search for a model" autocomplete="off"><div class="bs"><button class="b" id="mOwn">Add it</button><button class="b" id="mB">Back</button></div><div id="mL"></div>`);
  const add = async m => { await keepSet({ added: [...(set.added || []).filter(x => x.id !== m.id), m], models: [...new Set([...chosen(), m.id])] }); pickModels(); }; $('mB').onclick = pickModels; $('mOwn').onclick = () => { const v = $('mQ').value.trim(); if (/bloodink-model:/.test(v)) { $('mQ').value = ''; draw(); return DEMO ? toast('This preview calls no one, so none can be added') : addOwn(v).then(r => { pickModels(); toast(r.said); }, e => toast(e.message)); } if (v) add({ id: v, name: Models.nameOf(v) }); };
  let big = [], everyM = null; try { big = DEMO ? [] : await Models.browse(); } catch (_) { if ($('mL')) $('mL').innerHTML = '<p class="soft">The list isn\'t answering right now. Typing the name still works.</p>'; }
  const draw = () => { const q = $('mQ').value.toLowerCase().split(/\s+/).filter(Boolean), r = big.filter(m => q.every(w => (m.id + ' ' + m.name).toLowerCase().includes(w))), some = everyM === $('mQ').value ? r : r.slice(0, 60); $('mL').innerHTML = q.length ? some.map(m => `<div class="row"><button class="name" data-add="${esc(m.id)}">${esc(m.name)}<small>${esc(m.id)}</small></button></div>`).join('') + (r.length > some.length ? `<button class="chip morein" id="mAll">${(r.length - some.length).toLocaleString()} more. Show them all</button>` : '') : ''; if ($('mAll')) $('mAll').onclick = () => { everyM = $('mQ').value; draw(); }; $('mL').querySelectorAll('[data-add]').forEach(b => { b.onclick = () => add(big.find(m => m.id === b.dataset.add)); }); }; if ($('mQ')) $('mQ').oninput = draw;
}
// ── models the author runs themselves ──
// A pasted code is kept in the same drawer as the keys, so it never leaves in a copy. Bloodink's own list is only read.
const keepOwn = async fn => { const v = await keepKv('keys', x => ({ ...x, ownModels: fn(x.ownModels || []) })); delete v.id; Models.own = v; redrawModels(); };
async function addOwn(text) {
  const r = Models.withCode(text), m = r.list.find(x => x.id === r.id); await keepOwn(l => [...l.filter(x => x.id !== m.id), m]); let how = '';
  try { const c = await Models.card(m.id), o = parseInt(c.room), s = parseInt(c.sleep); how = 'Its key works'; if (o || s) await keepOwn(l => l.map(x => x.id === m.id ? { ...x, ...(o && { room: o }), ...(s && { sleep: s }) } : x)); } catch (e) { how = e.message; }
  return { id: m.id, said: `${m.name} ${r.again ? 'has its new key' : 'is in your list'}. ${how}` };
}
const ownRows = () => { const l = Models.mine(); return l.length ? l.map(m => `<div class="row"><span class="name">${esc(m.name || m.model)}<small>${m.lent && m.here ? 'From Bloodink, and pasted here too' : m.lent ? 'From Bloodink' : 'Pasted here'}</small></span><button class="b" data-card="${esc(m.id)}">Check it</button>${m.here ? `<button class="b" data-off="${esc(m.pasted || m.id)}">Take it off</button>` : ''}</div>`).join('') : `<p class="soft">${DEMO ? 'This preview calls no one, so none can be added here. In the real studio, every model you\'ve set up in Bloodink shows here by itself.' : 'None yet. Any you\'ve set up in Bloodink on this device show here by themselves.'}</p>`; };
function drawOwn() {
  const b = $('ownL'); if (!b) return; b.innerHTML = ownRows(); const tell = t => { if ($('ownSay')) $('ownSay').textContent = t; };
  b.querySelectorAll('[data-card]').forEach(x => { x.onclick = async () => { const n = Models.nameOf(x.dataset.card); x.disabled = true; tell('Checking ' + n); try { await Models.card(x.dataset.card); tell(n + ' is there, and its key works. Checking didn\'t wake it.'); } catch (e) { tell(n + ': ' + e.message); } x.disabled = false; }; });
  b.querySelectorAll('[data-off]').forEach(x => { x.onclick = async () => { const id = x.dataset.off, was = (Models.own.ownModels || []).find(m => m.id === id); if (!was) return; await keepOwn(l => l.filter(m => m.id !== id)); toast(was.name + (Models.mine().some(m => m.lent && m.model === was.model && m.id === was.also) ? ' stays in your list, because Bloodink has it too' : ' is off your list. The model itself is still where you run it'), 'Put it back', () => keepOwn(l => [...l.filter(m => m.id !== id), was])); }; });
  if ($('ownGo')) $('ownGo').onclick = async () => { const v = $('ownCode').value; if (!v.trim()) return tell('Paste a setup code first'); $('ownCode').value = ''; $('ownGo').disabled = true; try { tell((await addOwn(v)).said); } catch (e) { tell(e.message); } $('ownGo').disabled = false; };
}
// The list of models changed while the studio was open: everything that names one is drawn again, and typed words stay
function redrawModels() {
  const o = $('own'), v = o ? o.value : '', at = o && document.activeElement === o ? [o.selectionStart, o.selectionEnd] : null; $('askbar').dataset.on = ''; drawBar(); const n = $('own'); if (n && v) n.value = v; if (n && at) { n.focus(); n.setSelectionRange(...at); }
  composer(); if (!$('veil').hidden) { if ($('pmL')) pickModels(); drawOwn(); }
}
const modelsAre = () => JSON.stringify([Models.list(set.added), chosen(), Models.mine().map(m => [m.id, m.here, m.lent])]);
async function freshModels() {
  if (DEMO || !window.STUDIO_READY) return; const were = modelsAre(); Lend.again(); const k = await Store.get('kv', 'keys'); if (k) { delete k.id; Models.own = k; }
  if (modelsAre() !== were) redrawModels(); ownGone();
}
// A model of the author's own that was switched on and has since gone from this device is named, never swapped in silence
function ownGone() {
  const l = (set.models || []).filter(id => /^mine:/.test(id) && !Models.one(id)), k = l.join(); if (!k || k === W.goneSaid) { W.goneSaid = k; return; } W.goneSaid = k; const now = chosen();
  notice(`${named1(l)} ${l.length > 1 ? 'aren\'t' : 'isn\'t'} set up on this device any more.${now.length ? ` Until you change it, ${named1(now)} will answer.` : ''}`, ['Keys and models', () => { $('notice').hidden = true; setup(); }]);
}
const named1 = l => l.map(Models.nameOf).join(' and ');
const KEYS = [['apiKey', 'OpenRouter key'], ['azureEndpoint', 'Azure address'], ['azureKey', 'Azure key'], ['azureDeployments', 'Azure model names, one to a line'], ['featherlessKey', 'Featherless key'], ['featherlessModels', 'Featherless models, one to a line'], ['fishKey', 'Fish key, for voices'], ['deepgramKey', 'Deepgram key, for voices'], ['voiceKey', 'Azure speech key, for voices'], ['voiceRegion', 'Azure speech region'], ['groqKey', 'Groq key, for the mic'], ['tinkerKey', 'Tinker key'], ['tinkerModels', 'Tinker models, one to a line']];
function setup(lead) {
  const own = Models.own, lent = KEYS.filter(([k]) => Lend.now.set[k] && !own[k]).map(([, n]) => n);
  sheet('Models, keys and voices', `<div class="brand">${$('pieceBtn').querySelector('.mark').outerHTML}<b>Quill Studio</b></div>${lead ? `<p><b>${esc(lead)}</b></p>` : ''}<div class="bs"><button class="b" data-do="pickModels">Choose who to ask</button><button class="b" data-do="away">What's been put away</button></div>
  <h3>Voices and the mic</h3><p class="soft">${esc(voiceLine())}</p><div class="bs"><button class="b" data-do="voices">Choose the voice and the mic</button></div>
  <h3>With each ask</h3><p class="soft">Word dials: ${esc(dialLine(set.dials))}</p><div class="bs"><button class="b" data-do="dials">Word dials</button><button class="b" data-do="setups">Setups</button></div><label class="f" for="sHeat">Temperature</label><input class="in" id="sHeat" inputmode="decimal" style="width:120px" value="${esc(set.heat ?? '')}" placeholder="${esc(Lend.now.set.temperature ?? 'Theirs')}"><p class="soft small">Higher is wilder. Empty uses ${Lend.now.set.temperature != null ? 'the one from Bloodink' : 'each model\'s own'}.</p><label class="f" for="sNear">How much of the page around the highlight goes along</label><select class="in" id="sNear">${[[.5, 'About a page before it'], [1, 'About three pages before it'], [2.5, 'A long stretch'], [8, 'As much of the page as fits']].map(([v, n]) => `<option value="${v}"${(set.near || 1) === v ? ' selected' : ''}>${n}</option>`).join('')}</select>
  <h3>Keys</h3><p class="soft">${lent.length ? 'Read from Bloodink on this device: ' + esc(lent.join(', ')) + '. Anything typed here is used instead.' : DEMO ? 'This preview has no keys and calls no one. Don\'t type any here.' : 'Bloodink\'s keys aren\'t in reach here, so type yours. They stay in this browser and never go in a saved copy.'}</p>${DEMO ? '' : KEYS.map(([k, n]) => `<label class="f" for="k-${k}">${n}</label>${/Deploy|Models/.test(k) ? `<textarea class="in" id="k-${k}" style="min-height:70px">${esc(own[k] || '')}</textarea>` : `<input class="in" id="k-${k}" type="${/Key$/.test(k) ? 'password' : 'text'}" autocomplete="off" value="${esc(own[k] || '')}">`}`).join('') + '<div class="bs"><button class="b p" id="sKeys">Save the keys</button></div>'}
  <h3>Models you run yourself</h3><p class="soft">Asking one wakes its machine, and it costs you while it's awake. Only an ask you make yourself does that.</p><div id="ownL"></div>${DEMO ? '' : '<label class="f" for="ownCode">Add one by its setup code</label><div class="sayrow"><input class="in" id="ownCode" type="password" autocomplete="off" placeholder="It starts with bloodink-model:"><button class="b p" id="ownGo">Add it</button></div><p class="soft small">It stays in this browser with your keys, and it never goes in a saved copy. Bloodink isn\'t changed.</p>'}<p class="soft" id="ownSay" role="status"></p>`, { wide: true }); drawOwn();
  $('sHeat').onchange = e => { const v = e.target.value.trim(), n = Number(v); if (v && !(n >= 0 && n <= 2)) { e.target.value = set.heat ?? ''; return toast('Somewhere from 0 to 2'); } keepSet({ heat: v ? n : '' }); }; $('sNear').onchange = e => keepSet({ near: +e.target.value });
  if ($('sKeys')) $('sKeys').onclick = async () => { const o = {}; for (const [k] of KEYS) { const v = $('k-' + k).value.trim(); if (v) o[k] = v; } const v = await keepKv('keys', x => ({ id: 'keys', ...o, ...(x.ownModels && { ownModels: x.ownModels }) })); delete v.id; Models.own = v; $('askbar').dataset.on = ''; drawBar(); toast('Saved in this browser'); setup(); };
}
async function piecesSheet() {
  sheet('Your pieces', `${pieces.filter(p => !p.gone).map(p => { const l = standing(pages.filter(x => x.piece === p.id && !x.gone)); return `<div class="row">${shot(p.cover) ? `<span class="cover">${pic(p.cover)}</span>` : ''}<button class="name" data-open="${p.id}">${esc(p.name)}<small>${say1(l.length, 'page')}, ${say1(l.reduce((s, x) => s + (x.words || 0), 0), 'word')}</small></button><button class="ic" data-cover="${p.id}" aria-label="A cover for ${esc(p.name)}">${I('picture')}</button><button class="b" data-name="${p.id}">Rename</button><button class="ic" data-gone="${p.id}" aria-label="Put ${esc(p.name)} away">${I('x')}</button></div>`; }).join('')}<label class="f" for="pNew">Start a new piece</label><div class="sayrow"><input class="in" id="pNew" placeholder="Its name"><button class="b p" id="pGo">Start it</button></div>`);
  const by = id => pieces.find(p => p.id === id), b = $('sheetBody');
  b.querySelectorAll('[data-cover]').forEach(x => { x.onclick = () => { const p = by(x.dataset.cover); pickPic('A cover for ' + p.name, async id => { await editRow('pieces', p, { cover: id }); piecesSheet(); }, p.cover); }; });
  b.querySelectorAll('[data-open]').forEach(x => { x.onclick = async () => { closeSheet(); await openPiece(by(x.dataset.open)); }; }); b.querySelectorAll('[data-name]').forEach(x => { x.onclick = () => { const p = by(x.dataset.name); sheet('Rename it', `<input class="in" id="pName" aria-label="Its name" value="${esc(p.name)}"><div class="bs"><button class="b p" id="pOk">Save</button></div>`); $('pOk').onclick = async () => { const v = $('pName').value.trim(); if (v) await editRow('pieces', p, { name: v }); piecesSheet(); }; }; });
  b.querySelectorAll('[data-gone]').forEach(x => { x.onclick = async () => { const p = by(x.dataset.gone), left = pieces.filter(y => !y.gone && y !== p); await editRow('pieces', p, { gone: Date.now() }); if (p === piece) await openPiece(left[0] || await newPiece()); toast(p.name + ' is put away', 'Bring it back', async () => { await editRow('pieces', p, { gone: 0 }); await openPiece(p); if (!$('veil').hidden) piecesSheet(); }); piecesSheet(); }; }); $('pGo').onclick = async () => { const p = await newPiece($('pNew').value.trim()); closeSheet(); await openPiece(p); ed.focus(); };
}
async function away() {
  const all1 = (await Store.all('asks')).filter(a => a.gone), rows = [...pieces.filter(p => p.gone).map(p => ['pieces', p, p.name, 'Piece']), ...pages.filter(p => p.gone).map(p => ['pages', p, p.title || 'Untitled page', 'Page']), ...all1.map(a => ['asks', a, titleOf(a).slice(0, 80), 'Ask'])], own = [...(lib.samples || []).map(x => ['samples', x]), ...['entries', 'styles', 'skills', 'prompts', 'cast', 'setups'].flatMap(l => (lib[l] || []).map(x => [l, x]))].filter(([, x]) => x.gone), ks = (wording.kinds || []).filter(k => k.gone);
  sheet('What\'s been put away', rows.length + own.length + ks.length ? rows.map(([t, x, n, k], i) => `<div class="row"><span class="name">${esc(n)}<small>${k}</small></span><button class="b" data-i="${i}">Bring it back</button></div>`).join('') + own.map(([l, x], i) => `<div class="row"><span class="name">${esc(x.name)}<small>${{ entries: 'Story bible entry', samples: 'Style page', styles: 'Style', skills: 'Skill', prompts: 'Prompt', cast: 'Place in the cast', setups: 'Saved setup' }[l]}</small></span><button class="b" data-o="${i}">Bring it back</button></div>`).join('') + ks.map((k, i) => `<div class="row"><span class="name">${esc(k.name)}<small>Button</small></span><button class="b" data-k="${i}">Bring it back</button></div>`).join('') : '<p class="soft">Nothing. Whatever gets put away waits here, and nothing is ever erased.</p>');
  const back = fn => async () => { await fn(); toast('It\'s back'); away(); };
  $('sheetBody').querySelectorAll('button[data-i]').forEach(b => { const [t, x] = rows[+b.dataset.i]; b.onclick = back(async () => { await editRow(t, x, { gone: 0 }); if (t === 'asks' && x.page === page.id) { asks.unshift(x); asks.sort((a, c) => c.made - a.made); drawPanel(); under(); } }); });
  $('sheetBody').querySelectorAll('[data-o]').forEach(b => { const [l, x] = own[+b.dataset.o]; b.onclick = back(async () => { lib = await keepKv('library', y => ({ ...y, [l]: y[l].map(z => z.id === x.id ? { ...z, gone: 0, at: Date.now() } : z) })); }); }); $('sheetBody').querySelectorAll('button[data-k]').forEach(b => { const k = ks[+b.dataset.k]; b.onclick = back(async () => { wording = await keepKv('wording', w => ({ ...w, kinds: w.kinds.map(z => z.id === k.id ? { ...z, gone: 0, at: Date.now() } : z) })); }); });
}
function more() {
  const row = (x, name, hint) => `<div class="row"><button class="name" data-x="${x}">${name}${hint ? `<small>${hint}</small>` : ''}</button></div>`;
  sheet(page.title || 'This page', row('notes', 'Notes that go with your asks', Ask.noteOf(page) || Ask.noteOf(piece) ? 'Written' : 'What\'s always true, a nudge for right now, words to stay away from') + row('plan', 'Plan this chapter', 'Write what happens, then grow it into prose scene by scene') + row('board', 'The whole piece on cards', 'Move pages around, see who appears where') + row('branch', 'Branch this page', 'Another way it can go, beside this one') + (waysOf(page).length > 1 ? row('ways', 'The branches of this page', say1(waysOf(page).length, 'way')) : '') + row('earlier', 'What happens on each page', 'Short notes that keep the story straight') + row('ideas', 'Brainstorm', 'Names, turns, places, anything. Keep the ones you like') + row('often', 'Words that keep coming back') +
    '<h3>Pictures</h3>' + row('addPic', 'Add a picture to this page') + row('header', page.header ? 'Change the picture at the top' : 'A picture at the top') + row('mood', 'Mood board for this piece') + row('drop1', 'A backdrop just for this page') +
    '<h3>The page itself</h3>' + row('read', 'Read it through', 'With italics as italics') + (engine() ? row('loud', 'Read it aloud', 'The words glow as they\'re read') : '') + (canHear() ? row('speak', 'Speak onto the page', 'Your words land where the cursor is') : '') + row('up', 'Move it up') + row('downward', 'Move it down') + row('level', page.level === 2 ? 'Make it a chapter' : 'Make it a scene inside the chapter above') + row('gone', 'Put it away', 'It can always come back'));
  const move = d => async () => { const l = myPages(), i = l.indexOf(page), o = l[i + d]; if (!o) return toast(d < 0 ? 'It\'s already first' : 'It\'s already last'); const a = page.order, b = o.order; await editRow('pages', page, { order: b }); await editRow('pages', o, { order: a }); order(pages); drawSide(); toast('Moved'); };
  const acts = { notes: notesSheet, plan: planSheet, board: () => boardSheet(), branch: branchSheet, ways: waysSheet, earlier: earlierSheet, often: () => oftenSheet(), ideas: () => { closeSheet(); newChat({ ideas: true }); }, addPic: () => addPic(), header: () => pickPic('A picture at the top', id => editRow('pages', page, { header: id }).then(drawPics), page.header), mood: boardPics, drop1: () => backdropSheet('page'), read, loud: () => { closeSheet(); readPage(0); }, speak: () => { closeSheet(); Ear.start('ed'); }, up: move(-1), downward: move(1), level: async () => { await editRow('pages', page, { level: page.level === 2 ? 1 : 2 }); more(); }, gone: async () => { if (!(await save())) return; const p = page, l = [...waysOf(p).filter(x => x !== p).sort((a, b) => (b.stood || 0) - (a.stood || 0)), ...myPages().filter(x => x !== p)]; closeSheet(); if (l[0]) await openPage(l[0]); await editRow('pages', p, { gone: Date.now() }); drawWays(); if (!l[0]) await openPage( await newPage('', 1)); toast('Put away', 'Bring it back', async () => { await editRow('pages', p, { gone: 0 }); await openPage(p); }); } };
  $('sheetBody').querySelectorAll('[data-x]').forEach(b => { b.onclick = acts[b.dataset.x]; });
}
async function read(whole) {
  whole = whole === true; const l = whole ? myPages() : [page], t = await Promise.all(l.map(async p => p === page ? ed.value : p.head ? (await Store.get('versions', p.head)).text : ''));
  sheet(whole ? piece.name : page.title || piece.name, `<div class="bs" style="margin-top:0"><button class="b" id="rAll">${whole ? 'Just this page' : 'Read the whole piece'}</button>${engine() ? '<button class="b" id="rLoud">Read it aloud</button>' : ''}</div><div class="readit">${l.map((p, i) => (shot(p.header) ? `<figure class="wide">${pic(p.header, true)}</figure>` : '') + (whole && p.title ? `<h3>${esc(p.title)}</h3>` : '') + flow(t[i])).join('')}</div>`, { wide: true }); sharpen($('sheetBody')); $('rAll').onclick = () => read(!whole); if ($('rLoud')) $('rLoud').onclick = () => { if (!whole) { closeSheet(); return readPage(0); } Aloud.play(l.map((p, i) => (p.title ? p.title + '.\n\n' : '') + t[i]).join('\n\n'), { title: piece.name, id: 'piece' }); };
}

// ── what every button does ──
const DO = {
  side: () => { const open = innerWidth > 1080 ? app.dataset.side !== 'shut' : app.dataset.side === 'open'; app.dataset.side = open ? 'shut' : 'open'; },
  pieces: piecesSheet, newPage: async () => { const p = await newPage('', page.level || 1, page.id); await openPage(p); tuck(); $('title').focus(); }, page: async el => { await openPage(pages.find(p => p.id === el.dataset.id)); tuck(); }, hit: async el => { const p = pages.find(x => x.id === el.dataset.id), r = [+el.dataset.a, +el.dataset.b]; tuck(); if (p === page) goTo(...r); else await openPage(p, r); look4sel(); },
  bringIn, takeOut, exportAll, shelf, wording: wordingSheet, setup: () => setup(), more, versions: () => versions(), read, away, pickModels, closeSheet, closePanel,
  keys: el => { ed.readOnly = !ed.readOnly; el.setAttribute('aria-pressed', ed.readOnly); el.setAttribute('aria-label', ed.readOnly ? 'Turn the keyboard on' : 'Turn the keyboard off'); el.style.color = ed.readOnly ? 'var(--hot)' : ''; ed.blur(); toast(ed.readOnly ? 'Keyboard off, for reading and highlighting' : 'Keyboard on'); },
  answers: () => { if (app.dataset.panel === 'open' && !W.chatTab) closePanel(); else { showTalk(null); W.chatTab = false; openPanel(); } }, allTalks: () => { showTalk(null); W.chatTab = false; hush(); drawPanel(); under(); }, openAsk: el => { showTalk(asks.find(a => a.id === el.dataset.id)); openPanel(); under(); if (innerWidth > 760 && place(ask)) goTo(ask.a, ask.a); },
  hideAsk: async el => { const a = asks.find(x => x.id === el.dataset.id); a.gone = a.at = Date.now(); asks = asks.filter(x => x !== a); await Store.saveAsk(a); drawPanel(); under(); toast('Put away', 'Bring it back', async () => { a.gone = 0; a.at = Date.now(); await Store.saveAsk(a); if (a.page === page.id) { asks.push(a); asks.sort((x, y) => y.made - x.made); drawPanel(); under(); } }); },
  hitsAll: () => { allHits = $('find').value.trim(); drawSide(); }, goFrom: () => { const a = wordEnd(ed.selectionStart); sel = { a, b: a, point: true }; skip = {}; drawBar(); under(); }, goEnd: () => { const n = offPic(ed.value, ed.value.trimEnd().length); if (!COARSE) ed.focus({ preventScroll: true }); ed.setSelectionRange(n, n); sel = { a: n, b: n, point: true }; skip = {}; freshBar(); under(); },
  showPlace: () => { if (!place(ask)) return toast('Those words have changed since'); const { a, b } = ask; if (innerWidth <= 760) closePanel(); sel = null; goTo(a, b); }, ask: el => Ear.on() ? Ear.stop(() => DO.ask(el)) : startAsk(el.dataset.k, $('own') && $('own').value, el.dataset.far), goes: () => goes(true), goesHere: () => ask && app.dataset.panel === 'open' ? DO.goesNext() : goes(true),
  goesNext: () => { if (ask.chat) return goes(); const last = seenTurns(ask).slice(-1)[0], m = chosen()[0]; if (!m) return setup(); const t = { id: '_', kind: 'own', name: '', words: '', say: say.value.trim() || '(your words will be here)', many: many || last.many, runs: [], with: W.shown }; ask.turns.push(t); const log = []; let l; try { l = talkFor(ask, t, m, log); } finally { ask.turns.pop(); } const st = tidyStay(log); sheet('What goes with this', `<p>Everything ${esc(Models.nameOf(m))} will be given with your next words.</p>${st.length ? `<p>${staySum(st)} stay behind to make room:</p>${stayList(st)}<div class="bs"><button class="b" data-do="roomSheet">Send everything whole</button></div>` : ''}${sentHtml(l.map(x => [x.role, x.content]))}`, { wide: true }); },
  many: () => { const last = seenTurns(ask).slice(-1)[0], n = many || (last ? last.many : ask.ideas ? 10 : 1); many = ask.ideas ? n >= 20 ? 5 : n + 5 : n >= 5 ? 1 : n + 1; composer(); },
  sayMore: async () => {
    if (Ear.on()) return Ear.stop(() => DO.sayMore()); if (ask && ask.room) return roomSay();
    const t = say.value.trim(); if (!t) return say.focus(); const ms = chosen(); if (!ms.length) return setup(); const last = seenTurns(ask).slice(-1)[0], a = ask; say.value = ''; keepDraft(); const q = a.chat && sel && sel.b > sel.a ? noPics(ed.value.slice(sel.a, sel.b)) : '';
    if (editing) { const i = a.turns.indexOf(editing), e = editing; stopEdit(); a.turns.slice(i).forEach(x => { x.hidden = true; }); a.at = Date.now(); return turn(a, { id: e.kind, on: a.chat ? 'talk' : undefined, name: e.name, text: e.words, many: many || e.many }, t, ms, { many: many || e.many, skip: e.skip, was: e.id, quote: e.quote, with: e.with, open: takeOpen() }); }
    if (a.chat) { await turn(a, chatKind(a), t, ms, { many: many || (last ? last.many : 0), quote: q, open: takeOpen() }); return; }
    await turn(a, Ask.KINDS[4], t, ms, { many: many || last.many, open: takeOpen() });
  },
  copyMine: el => { const t = ask.turns.find(x => x.id === el.dataset.t); copy(t.say || t.name); }, editTurn: el => { editing = ask.turns.find(x => x.id === el.dataset.t); say.value = editing.say; say.placeholder = editing.name ? editing.name + ', and what to add' : 'Change your words'; $('ptitle').textContent = 'Changing your words'; many = editing.many; if (editing.open) keepOpen(editing.open); composer(); say.focus(); toast('Send it to ask again', 'Never mind', () => { if (editing && W.open === editing.open) { keepOpen(''); drawOpen(); } stopEdit(); say.value = ''; }); },
  oldTurns: () => { sheet('From before you changed your words', ask.turns.filter(t => t.hidden).map(t => `<h3>${esc([t.name, t.say].filter(Boolean).join('. '))}</h3>${t.runs.map(r => `<p class="soft small">${esc(r.name)}</p><div class="sent" style="font-family:var(--prose)">${esc(r.text || r.error || '')}</div>`).join('')}`).join(''), { wide: true }); },
  stop: el => { const s = live.get(el.dataset.r); if (s) s.abort(); }, flip: el => { const { t, r } = findRun(el), l = t.runs.filter(x => x.model === r.model), n = l[l.indexOf(r) + +el.dataset.d]; if (!n) return; t.show = { ...t.show, [r.model]: n.id }; drawRun(ask, t, r.model); Store.saveAsk(ask); },
  retry: async el => { const { t, r } = findRun(el), a = ask; const from = r.from && t.runs.find(x => x.id === r.from), m = r.sent ? await Promise.all(r.sent.map(async ([role, id]) => ({ role, content: ((await Store.get('texts', id)) || {}).text }))) : null; await begin(a, t, r.model, m && m.every(x => x.content) ? { messages: m, from, stay: r.stay } : {}); },
  wholeAgain: async el => { const { t, r } = findRun(el), a = ask; await begin(a, t, r.model, { whole: true }); }, roomSheet: () => roomSheet(),
  goOn: async el => { const { t, r } = findRun(el), a = ask, m = (r.sent ? await Promise.all(r.sent.map(async ([role, id]) => ({ role, content: ((await Store.get('texts', id)) || { text: '' }).text }))) : talkFor(a, t, r.model)); await begin(a, t, r.model, { from: r, stay: r.stay, messages: [...m, { role: 'assistant', content: r.text }, { role: 'user', content: 'Carry on from exactly where that stopped. Give only the new words.' }] }); },
  alsoTry: el => { const t = ask.turns.find(x => x.id === el.dataset.t), a = ask, l = Models.list(set.added).filter(m => !t.runs.some(r => r.model === m.id)); if (!l.length) return moreModels(); sheet('Try this on another model', (l.length > 8 ? '<input class="in" id="tQ" type="search" autocomplete="off" placeholder="Find a model by name" aria-label="Find a model by name">' : '') + '<div id="tL"></div><div class="bs"><button class="b" id="tM">Find another model</button></div>'); $('tM').onclick = moreModels;
    const row = m => `<div class="row"><button class="name" data-m="${esc(m.id)}">${esc(m.name)}<small>${esc(m.from)}</small></button></div>`;
    const draw = () => { const q = $('tQ') ? $('tQ').value.trim().toLowerCase() : ''; $('tL').innerHTML = inFolds(findIn(l, q), row, q, l.length > 8) || '<p class="soft">None by that name.</p>'; $('tL').querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { closeSheet(); const j = begin(a, t, b.dataset.m); drawPanel(true); const n = $(`run-${t.id}-${b.dataset.m}`); if (n) n.scrollIntoView({ block: 'nearest' }); return j; }; }); }; if ($('tQ')) $('tQ').oninput = draw; draw(); },
  listen: el => { const { t, r } = findRun(el); listen(t, r); }, copyRun: el => copy(findRun(el).r.text.replace(/^\s*={3,}\s*$/gm, '')), wasSent: el => wasSent(findRun(el).r), copyOpt: el => copy(opt(el).words),
  react: el => {
    const { t, r } = findRun(el), a = ask, set1 = e => { e = e.trim(); if (!e) return; r.reacts = (r.reacts || []).includes(e) ? r.reacts.filter(x => x !== e) : [...(r.reacts || []), e]; a.at = Date.now(); Store.saveAsk(a); closeSheet(); drawRun(a, t, r.model); };
    sheet('React to it', `<p class="soft">It goes along with your next words, so the model knows how this one landed.</p><div class="faces">${['❤️', '🖤', '🥺', '🔥', '😭', '😏', '🤭', '🫠', '🩸', '💋', '🥰', '😍', '🥹', '💕', '😌', '😳', '🫣', '🫦', '😈', '😂', '😱', '🙄', '😤', '💀', '👀', '👏', '🙌', '💯'].map(e => `<button data-e="${e}" aria-pressed="${(r.reacts || []).includes(e)}">${e}</button>`).join('')}</div><div class="sayrow"><input class="in" id="reOwn" placeholder="Or any other emoji" aria-label="Any other emoji"><button class="b p" id="reGo">Use it</button></div>`);
    $('sheetBody').querySelectorAll('[data-e]').forEach(b => { b.onclick = () => set1(b.dataset.e); }); $('reGo').onclick = () => set1($('reOwn').value);
  },
  unreact: el => { const { t, r } = findRun(el); r.reacts = r.reacts.filter(x => x !== el.dataset.e); ask.at = Date.now(); Store.saveAsk(ask); drawRun(ask, t, r.model); },
  love: el => { const { t, r, words: w } = opt(el); r.love = (r.love || []).includes(w) ? r.love.filter(x => x !== w) : [...(r.love || []), w]; ask.at = Date.now(); Store.saveAsk(ask); drawRun(ask, t, r.model); },
  put: el => { const { r, words: w } = opt(el); if (ask.chat) return chatPut(r, pickedIn(el) || w); return putIn(ask, r, w, el.dataset.how); }, putBack: async () => { if (!(await save())) return; if (!place(ask)) return toast('That spot has changed since. Look under Earlier versions'); await swap(ask, ask.passage); },
  tryOn: el => { const { r, words: w } = opt(el), a = ask; if (!place(a)) return toast('Those words have changed since'); const t = ed.value, x = Ask.cutStart(t.slice(0, a.a), 700), y = Ask.cutEnd(t.slice(a.b), 700); sheet('In its place', `<div class="readit"><p>${ital(x)}<mark id="tryAt">${ital(joined(a, w))}</mark>${ital(y)}</p></div><div class="bs"><button class="b p" id="tryPut">Put it in</button><button class="b" data-do="closeSheet">Leave the page as it is</button></div>`, { wide: true }); $('tryPut').onclick = () => { closeSheet(); putIn(a, r, w, 'in'); }; }
};
Object.assign(DO, WRITE_DO, CRAFT_DO, CHAT_DO, VOICE_DO, LOOK_DO, TOP_DO, TALK_DO, DAY_DO, WAYS_DO, CAST_DO);
const tuck = () => { if (innerWidth <= 1080) app.dataset.side = 'shut'; };
function stopEdit() { editing = null; many = null; say.placeholder = ask && ask.chat ? 'Say anything about the piece' : 'Say what to change, or ask for more'; $('ptitle').textContent = ''; composer(); }

document.addEventListener('click', async e => {
  if (e.target === $('veil')) return closeSheet(); if (app.dataset.side === 'open' && innerWidth <= 1080 && !e.target.closest('#side,[data-do=side]')) return tuck();
  const el = e.target.closest('[data-do]'); if (!el || el.disabled) return; const f = DO[el.dataset.do]; if (!f) return;
  try { await f(el, e); } catch (x) { console.error(x); toast(x.message || 'Something went wrong. Your writing is safe'); }
});
document.addEventListener('toggle', e => { const d = e.target.dataset || {}; if (d.think) openThink[e.target.open ? 'add' : 'delete'](d.think); if (d.stay) openStay[e.target.open ? 'add' : 'delete'](d.stay); }, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('veil').hidden) closeSheet(); else if (editing) { stopEdit(); say.value = ''; } else if (app.dataset.side === 'open') tuck(); return; }
  if (document.activeElement === ed && writeKeys(e)) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save().then(ok => ok && toast('Saved')); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i' && document.activeElement === ed) { e.preventDefault(); const { selectionStart: a, selectionEnd: b, value: t } = ed; if (b > a) { const on = t[a - 1] === '*' && t[b] === '*'; ed.setSelectionRange(on ? a - 1 : a, on ? b + 1 : b); const w = on ? t.slice(a, b) : '*' + t.slice(a, b) + '*'; if (!document.execCommand('insertText', false, w)) ed.setRangeText(w); typed(); } }
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !COARSE) { if (e.target === say) { e.preventDefault(); DO.sayMore(); } else if (e.target.id === 'own') { e.preventDefault(); if (sel && sel.point) DO.writeSaid(); else DO.ask({ dataset: { k: 'own' } }); } }
  if (e.key === 'Tab' && !$('veil').hidden) { const l = [...$('sheet').querySelectorAll('button,input,textarea,select,summary')].filter(x => x.offsetParent !== null), a = l[0], z = l[l.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === $('sheet'))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});
for (const n of ['blur', 'focus']) ed.addEventListener(n, () => setTimeout(() => { if (page && !W.now) under(); })); $('scroll').addEventListener('wheel', () => { W.follow = false; }, { passive: true }); $('scroll').addEventListener('touchmove', () => { W.follow = false; }, { passive: true }); ed.addEventListener('compositionstart', () => { W.composing = true; }); ed.addEventListener('compositionend', () => { W.composing = false; });
ed.addEventListener('input', () => { if (!busy) typed(); }); for (const n of ['select', 'keyup', 'mouseup', 'touchend']) ed.addEventListener(n, () => setTimeout(look4sel, n === 'touchend' ? 60 : 0)); document.addEventListener('selectionchange', () => { if (document.activeElement === ed) look4sel(); });
$('title').addEventListener('change', () => editRow('pages', page, { title: $('title').value.trim() })); $('title').addEventListener('keydown', e => { if (e.key === 'Enter') ed.focus(); }); $('find').addEventListener('input', drawSide);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') rescue(); else { catchUp().catch(() => {}); freshModels().catch(() => {}); } }); window.addEventListener('pagehide', rescue); window.addEventListener('blur', () => { if (dirty) save(); }); window.addEventListener('focus', () => { catchUp().catch(() => {}); freshModels().catch(() => {}); }); window.addEventListener('storage', e => { if (e.key === null || e.key === 'bloodink_v4_settings') freshModels().catch(() => {}); });
if (channel) channel.onmessage = async e => { const m = e.data || {}; if (m.tab === Store.TAB) return; if (m.kind === 'page' && page && m.id === page.id) await catchUp(); if (m.kind === 'asks' && page && m.id === page.id) {
  for (const x of await Store.by('asks', 'page', page.id)) { const h = asks.find(a => a.id === x.id); if (!h) { if (!x.gone) { settle(x); asks.push(x); } } else if (!h.turns.some(t => t.runs.some(r => live.has(r.id)))) { const { a, b, now } = h; Object.assign(h, Store.joinAsk(x, h), { a, b, now }); } }
  asks.sort((x, y) => y.made - x.made); under(); if (app.dataset.panel === 'open') drawPanel(true); else drawAnsCount();
}
if (m.kind === 'list') { const a = page && page.id, b = piece && piece.id; await loadAll(); piece = pieces.find(p => p.id === b) || piece; const f = pages.find(p => p.id === a); if (f) page = f; drawSide(); } };
if (window.visualViewport) { const f = () => { document.documentElement.style.setProperty('--kb', Math.max(0, Math.round(innerHeight - visualViewport.height - visualViewport.offsetTop)) + 'px'); app.dataset.kb = innerHeight - visualViewport.height > 120 ? 'up' : ''; }; visualViewport.addEventListener('resize', f); visualViewport.addEventListener('scroll', f); }

async function loadKv() { set = await Store.get('kv', 'settings') || {}; lib = await Store.get('kv', 'library') || {}; wording = await Store.get('kv', 'wording') || {}; const k = await Store.get('kv', 'keys') || {}; delete k.id; Models.own = k; await loadPics(); await loadLooks(); }
async function start() {
  paint(document); await Store.open(); if (DEMO) await DEMO_START(); else await Lend.load(); await loadKv(); look(); await unRescue(); await loadAll();
  piece = pieces.find(p => p.id === set.piece && !p.gone) || pieces.find(p => !p.gone) || await newPiece('My first piece'); await openPiece(piece); look(); lookStart(); dayStart(); drawTop();
  if (Store.temporary && !DEMO) notice('This browser isn\'t letting the studio keep anything. What you write here is gone when the page closes.', ['Copy this page', () => copy(ed.value)]);
  if (!DEMO && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.STUDIO_READY = true; if (!DEMO) ownGone();
}
// for the tests only: a look at what's open, with no way to change it
window.addEventListener('studio-blocked', () => notice('The studio is open in another tab from before it was updated. Close that one and this one will open.'));
window.STUDIO = () => ({ piece, page, asks, ask, sel, known, seen, chosen: chosen(), text: ed.value });
window.STUDIO_START = start().catch(e => { console.error(e); notice('The studio couldn\'t open what it saved. Nothing has been changed. ' + (e.message || '')); });
