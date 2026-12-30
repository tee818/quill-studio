// ── Finding your way ────────────────────────────────────────────────────────
// The front room, where every document stands and a blank page is one tap away.
// The one place that holds the samples of the author's own writing. And the menu, where everything
// else in the studio lives under a few plain names.
'use strict';
const Home = { on: false, n: 0, first: new Map(), all: false, eat: false };

// ── what a document is called ──
// A document nobody named goes by its first page's title, then by its first words.
const UNNAMED = new Set(['', 'Untitled', 'Untitled piece', 'Untitled document']);
const docPages = p => standing(pages.filter(x => x.piece === p.id && !x.gone));
const shorten = (t, n) => { t = noPics(String(t || '')).replace(/[*_#]+/g, '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '').replace(/[\s,;:.]+$/, '') + '…' : t; };
const firstOf = x => x ? x === page ? ed.value.slice(0, 1500) : Home.first.get(x.head) || '' : '';
function docName(p) { if (!p) return ''; if (!UNNAMED.has(p.name)) return p.name; const l = docPages(p), t = l.find(x => x.title), f = l.find(x => firstOf(x).trim()); return (t && t.title) || (f && shorten(firstOf(f), 42)) || 'Blank page'; }
// Reads the opening words of each document once, so the list can show them
async function learn() { for (const p of pieces.filter(x => !x.gone)) for (const x of docPages(p).slice(0, 2)) if (x.head && x !== page && !Home.first.has(x.head)) { const v = await Store.get('versions', x.head); Home.first.set(x.head, v ? v.text.slice(0, 1500) : ''); } }
// Nothing written, named, chosen or asked: a blank page still waiting
async function bare(p) {
  if (!(UNNAMED.has(p.name) || p.name === 'My first piece') || p.cover || p.chat || ['notes', 'avoid', 'use', 'pin', 'match', 'pics', 'drop'].some(k => p[k])) return false;
  const l = pages.filter(x => x.piece === p.id); if (l.some(x => x.head || x.title || x.gone || ['notes', 'steer', 'plan', 'gist', 'header', 'way', 'drop'].some(k => x[k]) || x === page && ed.value.trim())) return false;
  for (const x of l) if ((await Store.by('asks', 'page', x.id)).length) return false; return !(await Store.all('asks')).some(a => a.piece === p.id);
}
const lastTouched = p => Math.max(p.made || 0, ...docPages(p).map(x => x.at || 0));

// ── the front room ──
async function goHome(quiet) {
  if (!quiet && !(await save())) return; keepDraft(); if (!$('veil').hidden) closeSheet(); Home.on = true; app.dataset.place = 'home'; app.inert = true; $('home').hidden = false; $('homeQ').value = ''; await drawHome(); $('home').scrollTop = 0; unarm(); if (!quiet) $('home').focus({ preventScroll: true });
}
function leaveHome() { if (!Home.on) return; Home.on = false; app.dataset.place = ''; app.inert = false; $('home').hidden = true; armBack(); requestAnimationFrame(() => { if (page) { drawBar(); under(); } }); }
async function drawHome() {
  if (!Home.on) return; const n = ++Home.n; await learn(); const l = []; for (const p of pieces.filter(x => !x.gone)) if (!(await bare(p))) l.push(p); if (n !== Home.n || !Home.on) return;
  l.sort((a, b) => lastTouched(b) - lastTouched(a)); const last = l.find(p => piece && p.id === piece.id), q = $('homeQ').value.trim().toLowerCase();
  const meta = p => { const d = docPages(p), w = d.reduce((s, x) => s + (x.words || 0), 0); return [d.length > 1 ? say1(d.length, 'page') : '', w ? w.toLocaleString() + (w === 1 ? ' word' : ' words') : 'Nothing written yet', when(lastTouched(p))].filter(Boolean).join(' · '); };
  const line = p => { const nm = docName(p), x = docPages(p).find(y => firstOf(y).trim()), t = x ? shorten(firstOf(x), 150) : ''; return t && !t.startsWith(nm.replace(/…$/, '')) ? t : ''; };
  const row = p => `<div class="doc"><button class="docgo" data-do="openDoc" data-id="${p.id}">${shot(p.cover) ? `<span class="cover">${pic(p.cover)}</span>` : ''}<span class="docin"><b>${esc(docName(p))}</b>${line(p) ? `<span class="docline">${esc(line(p))}</span>` : ''}<small>${esc(meta(p))}</small></span></button><button class="ic" data-do="docMenu" data-id="${p.id}" aria-label="Rename, cover and more for ${esc(docName(p))}">${I('dots')}</button></div>`;
  const hit = q ? l.filter(p => (docName(p) + ' ' + p.name + ' ' + docPages(p).map(x => x.title + ' ' + firstOf(x)).join(' ')).toLowerCase().includes(q)) : l, sam = (piece ? Ask.shelf(piece, lib).samples.length : 0);
  $('homeLast').hidden = !last; if (last) $('homeLast').innerHTML = `<button class="last" data-do="openDoc" data-id="${last.id}"><small>Go back to</small><b>${esc(docName(last))}</b></button>`;
  $('homeMatch').innerHTML = `${I('book')}<span><b>Samples of your writing</b><small>${sam ? say1(sam, 'sample') + '. The model writes in this voice' : 'Put your own pages in here, and the model writes in that voice'}</small></span>`;
  $('homeFind').hidden = l.length < 2; $('homeH').textContent = l.length ? 'Your documents' : ''; $('homeList').innerHTML = hit.map(row).join('') || (q ? '<p class="soft">No document opens with those words. Search looks through every page.</p>' : '<p class="soft empty">Nothing here yet. Start with a blank page, or bring in something already written.</p>');
}
async function blankPage() {
  if (!(await save())) return; let p = null; for (const x of pieces.filter(y => !y.gone)) if (await bare(x)) { p = x; break; }
  if (p) { if (!UNNAMED.has(p.name)) await editRow('pieces', p, { name: 'Untitled' }); } else p = await newPiece('Untitled'); closeSheet(); await openPiece(p); tuck(); ed.focus();
}
async function openDoc(id) { const p = pieces.find(x => x.id === id); if (!p) return; if (p === piece && page) { leaveHome(); return; } await openPiece(p); }
function docMenu(id) {
  const p = pieces.find(x => x.id === id) || piece; sheet(docName(p), `<label class="f" for="pName">Its name</label><div class="sayrow"><input class="in" id="pName" placeholder="Goes by its first words until it's named" value="${esc(UNNAMED.has(p.name) ? '' : p.name)}"><button class="b p" id="pOk">Save</button></div><div class="bs"><button class="b" id="pCover">${shot(p.cover) ? 'Change the cover' : 'Give it a cover'}</button><button class="b" id="pGone">Put it away</button></div><p class="soft small">Something put away can always come back. It waits under Menu, Settings, Things put away.</p>`);
  $('pOk').onclick = async () => { await editRow('pieces', p, { name: $('pName').value.trim() || 'Untitled' }); closeSheet(); drawHome(); }; $('pName').onkeydown = e => { if (e.key === 'Enter') $('pOk').click(); };
  $('pCover').onclick = () => pickPic('A cover for ' + docName(p), async c => { await editRow('pieces', p, { cover: c }); closeSheet(); drawHome(); }, p.cover);
  $('pGone').onclick = async () => {
    const nm = docName(p), home = Home.on, left = pieces.filter(y => !y.gone && y !== p); if (!(await save())) return; await editRow('pieces', p, { gone: Date.now() }); closeSheet();
    if (p === piece) { Home.stay = true; try { await openPiece(left[0] || await newPiece('Untitled')); } finally { Home.stay = false; } } if (home) drawHome(); else await goHome();
    toast(nm + ' is put away', 'Bring it back', async () => { await editRow('pieces', p, { gone: 0 }); if (Home.on) drawHome(); else await openPiece(p); });
  };
}
// The phone's own back button closes what's on top, then goes to the front room
const armed = () => { try { return !!(history.state && history.state.studio); } catch (_) { return true; } };
function armBack() { if (!armed()) try { history.pushState({ studio: 1 }, ''); } catch (_) {} }
function unarm() { if (Home.on && $('veil').hidden && armed() && !Home.eat) { Home.eat = true; try { history.back(); } catch (_) { Home.eat = false; } } }
window.addEventListener('popstate', () => {
  if (armed()) return; if (Home.eat) { Home.eat = false; if (!Home.on || !$('veil').hidden) armBack(); return; }
  if (!$('veil').hidden) { closeSheet(); if (!Home.on) armBack(); return; } if (Home.on) return;
  if (app.dataset.side === 'open' && innerWidth <= 1080) { tuck(); return armBack(); } if (app.dataset.panel === 'open' && innerWidth <= 760) { closePanel(); return armBack(); }
  goHome();
});

// ── the samples: the author's own prose, and nothing else ──
const samplesOn = () => Ask.shelf(piece, lib).samples.filter(x => x.on);
const matchLine = () => { const l = samplesOn(); return l.length === 1 ? 'Your writing: ' + l[0].name : l.length ? 'Your writing: ' + l.length + ' samples' : 'Add your writing'; };
const MATCH_ALL = 'm:all';
// What a rewrite starts from: the document's samples, or its described style when it has no samples
const matchKey = () => { const l = samplesOn(), s = matchStyle(); return l.length === 1 ? 's:' + l[0].id : l.length ? MATCH_ALL : s ? 'y:' + s.id : ''; };
function drawMatch() { const b = $('qMatch'); if (!b || !piece) return; const t = matchLine(), s = b.querySelector('span'), none = !samplesOn().length; if (s.textContent !== t) s.textContent = t; b.classList.toggle('none', none); b.setAttribute('aria-label', none ? 'No sample of your writing is on for this document. Tap to add one' : t + '. Tap to change'); }
// Adds a whole pile in one go. A piece that's already here word for word isn't added twice, and that is said
async function addSamples(list) {
  const twice = []; let n = 0;
  lib = await keepKv('library', l => { const have = new Set([...Lend.now.samples, ...(l.samples || []).filter(x => !x.gone)].map(x => x.text.trim())), now = Date.now(), add = []; for (const g of list) { const t = g.text.trim(); if (have.has(t)) { twice.push(g.name); continue; } have.add(t); add.push({ id: Store.uid('o'), on: true, aliases: [], kind: 'other', name: g.name, text: g.text, at: now + n++ }); } return { ...l, samples: [...(l.samples || []), ...add] }; });
  return { n, twice };
}
const twiceSaid = d => d.twice.length ? [`Already here word for word, so not added again: ${d.twice.join(', ')}.`] : [];
// What the samples send at the setting that's chosen, worked out by the same hand that builds the ask
const Pile = { q: '', out: null };
function pileNow() {
  const here = !Home.on, all = Ask.shelf(here ? piece : {}, lib).samples, on = all.filter(x => x.on && x.text.trim()), ms = chosen(), m = ms.find(Models.small) || ms[0] || '', every = !!set.whole, room = every ? Infinity : Ask.roomFor(m, set.styleRoom);
  return { here, all, on, m, every, small: !!m && Models.small(m), room, share: Ask.helpings(on, room), fit: (set.fits || {})[m] };
}
const goesHtml = x => {
  const p = pileNow(), h = p.share.get(x.id); if (!p.on.some(y => y.id === x.id)) return `<p class="soft">${p.here ? 'It\'s switched off for this document, so none of it goes.' : ''}</p>`;
  if (!h) return '<p class="noroom">There\'s no room for it at the amount you\'ve chosen, so none of it goes.</p>'; if (!h.left) return '<p class="soft">All of it goes with each ask.</p>';
  return `<details><summary>See the ${say1(Ask.count(h.list.join(' ')), 'word')} that go with each ask</summary><p class="soft small">${h.list.length > 1 ? `They come from ${h.list.length} places in it, from how it opens to how it ends.` : 'They\'re from how it opens.'} Choose a bigger amount and more of it goes.</p>${h.list.map(t => `<div class="sent" style="font-family:var(--prose)">${esc(t)}</div>`).join('')}</details>`;
};
function matchSheet() {
  const p = pileNow(), { here, all, on, share } = p, many = all.length > 7, room = set.styleRoom || Lend.now.styleRoom || 24000, at = $('veil').hidden || $('sheetBody').dataset.at !== 'match' ? 0 : $('sheetBody').scrollTop, about = n => (Math.round(n / 600) * 100).toLocaleString(), w = l => l.reduce((n, x) => n + Ask.count(x), 0), mark = Pile.out, own = x => x.from !== 'Bloodink' && x.from !== 'Made up';
  if ($('veil').hidden || $('sheetBody').dataset.at !== 'match') Pile.q = ''; if (!many) Pile.q = '';
  const total = w(on.map(x => x.text)), sent = w([...share.values()].flatMap(h => h.list)), none = on.filter(x => !share.has(x.id)), name = p.m ? esc(Models.nameOf(p.m)) : 'the model';
  const goes = !on.length ? '' : sent >= total && !none.length ? `All ${say1(total, 'word')} go with each ask.` : `About ${sent.toLocaleString()} of ${say1(total, 'word')} go with each ask${p.small ? ' to ' + name : ''}.`;
  const said = x => { if (!x.on) return here ? 'switched off' : ''; const h = share.get(x.id); return !h ? x.text.trim() ? '<b class="noroom">no room for it, so none of it goes</b>' : 'nothing in it' : h.left ? `${Ask.count(h.list.join(' ')).toLocaleString()} of them go` : 'all of it goes'; };
  const sort = set.sampleSort || 'came', rows = [...all]; if (many && sort !== 'came') rows.sort(sort === 'new' ? (x, y) => (y.at || 0) - (x.at || 0) : sort === 'name' ? (x, y) => x.name.localeCompare(y.name, undefined, { numeric: true }) : (x, y) => y.text.length - x.text.length);
  sheet('Samples of your writing', `<p>${here ? `Your own finished pages. <b>${esc(docName(piece))}</b> is written in the voice of the ones switched on here, whether the model writes on, rewrites or talks with you.` : 'Your own finished pages. The model writes in their voice, in every document. Inside a document you choose which ones it follows.'} Put in as many as you like.</p>
   <div class="bs"><button class="b p" id="shFile">Put in files</button><button class="b" id="shAddS">Paste some writing</button>${here && ed.value.trim() ? '<button class="b" id="shPage">Use this page</button>' : ''}</div><p class="soft small">You can pick many files at once.${COARSE ? ' Press and hold the first one, then tap the others.' : ''}</p>
   ${on.length || here ? `<p class="now1" role="status">${on.length ? `${here ? `Right now the voice is ${on.length === 1 ? `<b>${esc(on[0].name)}</b>` : `<b>${on.length} samples</b> together`}.` : 'In a new document,'} ${here ? goes : goes.charAt(0).toLowerCase() + goes.slice(1)}${none.length ? ` <b class="noroom">${none.length === 1 ? 'One has' : none.length + ' have'} no room at this amount.</b>` : ''}` : 'No sample is on right now, so the model has no writing of yours to follow.'}</p>` : ''}
   ${all.length ? `<label class="f" for="shRoom">How much of your samples goes with each ask</label><select class="in" id="shRoom">${[...new Set([12000, 24000, 60000, 120000, Ask.EVERY, Lend.now.styleRoom || 24000, room])].sort((x, y) => x - y).map(n => `<option value="${n}"${n === room ? ' selected' : ''}>${n >= Ask.EVERY ? 'All of it' : `Up to about ${about(n)} words`}</option>`).join('')}</select>
   <p class="soft small">${p.every ? `"Always send everything whole" is on, so all of it goes whatever is chosen here. <button class="b" data-do="roomSheet">Change that</button>` : room >= Ask.EVERY ? `Every word of every sample that's on goes with every ask, and longer asks cost more each time. If it's more than a model can hold, you're asked before anything is sent.` : `The more of your writing a model reads, the closer it can sound, and the more each ask costs. Every sample that's on gets a share. A long one goes as whole passages from its start, its middle and its end.${p.small ? ` ${name} has a shorter memory, so it gets up to about ${about(12000)} words at most, unless you choose All of it.` : ''}`}</p>${p.fit && (p.every || room >= Ask.EVERY) ? `<p class="soft small">When it's more than ${name} can hold, ${p.fit === 'fit' ? 'as much as fits goes' : 'all of it is sent anyway'}, as you chose. <button class="b" id="shAsk">Ask me each time</button></p>` : ''}` : ''}
   <h3>${all.length ? say1(all.length, 'sample') + ', ' + say1(w(all.map(x => x.text)), 'word') : 'Your samples'}</h3>${many ? `<div class="pilefind"><input class="in" id="shQ" type="search" autocomplete="off" placeholder="Find a sample" aria-label="Find a sample" value="${esc(Pile.q)}"><select class="in" id="shSort" aria-label="Order">${[['came', 'In the order they came'], ['new', 'Newest first'], ['name', 'By name'], ['long', 'Longest first']].map(([v, n]) => `<option value="${v}"${v === sort ? ' selected' : ''}>${n}</option>`).join('')}</select></div>` : ''}
   ${all.length > 1 && !mark ? `<div class="bs tight">${here ? '<button class="b" id="shOn">Switch all on</button><button class="b" id="shOff">Switch all off</button>' : ''}${all.some(own) ? '<button class="b" id="shOut">Take some out</button>' : ''}</div>` : ''}
   <div id="shList">${rows.map(x => `<div class="row" data-row="${esc(x.id)}">${mark ? own(x) ? `<input class="tickbox" type="checkbox" data-mark="${esc(x.id)}" ${mark.has(x.id) ? 'checked' : ''} aria-label="Take out ${esc(x.name)}">` : '<span class="tickbox0"></span>' : ''}<button class="name" data-view="${esc(x.id)}">${esc(x.name)}<small>${words(x.text)}${said(x) ? `, <span class="goes1">${said(x)}</span>` : ''}</small>${own(x) ? '' : `<small>${mark ? 'Kept in Bloodink, so it can only be switched off' : esc(x.from)}</small>`}</button>${here && !mark ? `<input class="sw" type="checkbox" data-use="${esc(x.id)}" ${x.on ? 'checked' : ''} aria-label="Write this document in the voice of ${esc(x.name)}">` : ''}</div>`).join('') || '<p class="soft">None yet. Finished pages you love work best.</p>'}<p class="soft" id="shNone" hidden>None with those words.</p></div>
   ${mark ? '<div class="pilebar"><button class="b p" id="shGo">Take out</button><button class="b" id="shAll">Mark all</button><button class="b" id="shNo">Cancel</button></div>' : ''}
   <p class="soft small">${Lend.now.here ? 'The ones from Bloodink are read from Bloodink. Change them there and they change here.' : DEMO ? 'Bloodink isn\'t in reach of this preview. These are made up.' : 'Bloodink\'s pages aren\'t in reach here.'} All of it stays in this browser and goes only to the model you ask.</p><div class="bs"><button class="b" id="shCopy">Bring in a copy from Bloodink</button><button class="b" data-do="away">What's been put away</button></div>`, { wide: true });
  const b = $('sheetBody'); b.dataset.at = 'match'; drawMatch();
  const shown = () => { const out = new Set([...b.querySelectorAll('[data-row]')].filter(e => e.hidden).map(e => e.dataset.row)); return all.filter(x => !out.has(x.id)); }, redo = () => { matchSheet(); freshBar(); if (Home.on) drawHome(); };
  // finding one: the rows that don't match step aside, and the buttons speak of the ones still in view
  const find = () => {
    const q = Pile.q.trim().toLowerCase(), hit = new Set(all.filter(x => !q || (x.name + '\n' + x.text).toLowerCase().includes(q)).map(x => x.id)); b.querySelectorAll('[data-row]').forEach(e => { e.hidden = !hit.has(e.dataset.row); }); $('shNone').hidden = !all.length || hit.size > 0;
    if ($('shOn')) { $('shOn').textContent = q ? `Switch these ${hit.size} on` : 'Switch all on'; $('shOff').textContent = q ? `Switch these ${hit.size} off` : 'Switch all off'; $('shOn').disabled = $('shOff').disabled = !hit.size; } if (mark) bar();
  };
  const bar = () => { const l = shown().filter(own); $('shGo').textContent = mark.size ? 'Take out ' + mark.size : 'Take out'; $('shGo').disabled = !mark.size; const full = l.length && l.every(x => mark.has(x.id)); $('shAll').textContent = full ? 'Mark none' : Pile.q.trim() ? 'Mark these ' + l.length : 'Mark all'; $('shAll').onclick = () => { l.forEach(x => full ? mark.delete(x.id) : mark.add(x.id)); b.querySelectorAll('[data-mark]').forEach(e => { e.checked = mark.has(e.dataset.mark); }); bar(); }; };
  find(); b.scrollTop = at;
  if ($('shQ')) $('shQ').oninput = () => { Pile.q = $('shQ').value; find(); }; if ($('shSort')) $('shSort').onchange = async () => { await keepSet({ sampleSort: $('shSort').value }); matchSheet(); };
  const useAll = async v => { const l = shown(), was = piece.use || {}, on1 = Object.fromEntries(l.map(x => [x.id, v])), p1 = piece; await editRow('pieces', p1, o => ({ use: { ...(o.use || {}), ...on1 } })); redo(); toast(`${say1(l.length, 'sample')} switched ${v ? 'on' : 'off'} for this document`, 'Undo', async () => { await editRow('pieces', p1, o => { const u = { ...(o.use || {}) }; l.forEach(x => { if (was[x.id] === undefined) delete u[x.id]; else u[x.id] = was[x.id]; }); return { use: u }; }); freshBar(); if (b.dataset.at === 'match' && !$('veil').hidden) redo(); }); };
  if ($('shOn')) { $('shOn').onclick = () => useAll(true); $('shOff').onclick = () => useAll(false); }
  if ($('shOut')) $('shOut').onclick = () => { Pile.out = new Set(); matchSheet(); };
  if (mark) {
    b.querySelectorAll('[data-mark]').forEach(e => { e.onchange = () => { if (e.checked) mark.add(e.dataset.mark); else mark.delete(e.dataset.mark); bar(); }; }); $('shNo').onclick = () => { Pile.out = null; matchSheet(); };
    const away1 = async (ids, gone) => { lib = await keepKv('library', l => ({ ...l, samples: (l.samples || []).map(x => ids.has(x.id) ? { ...x, gone } : x) })); };
    $('shGo').onclick = async () => { const ids = new Set(mark); await away1(ids, Date.now()); Pile.out = null; redo(); toast(`${say1(ids.size, 'sample')} taken out`, ids.size === 1 ? 'Bring it back' : 'Bring them back', async () => { await away1(ids, 0); freshBar(); if (Home.on) drawHome(); if (b.dataset.at === 'match' && !$('veil').hidden) matchSheet(); }); };
  }
  b.querySelectorAll('[data-use]').forEach(x => { x.onchange = async () => { await editRow('pieces', piece, p => ({ use: { ...(p.use || {}), [x.dataset.use]: x.checked } })); matchSheet(); freshBar(); }; });
  b.querySelectorAll('[data-view]').forEach(e => { e.onclick = () => { const x = all.find(y => y.id === e.dataset.view); if (!own(x)) { sheet(x.name, `${goesHtml(x)}<div class="sent" style="font-family:var(--prose)">${esc(x.text)}</div><div class="bs"><button class="b" id="shBack">Back to the list</button></div>`, { wide: true }); $('shBack').onclick = matchSheet; } else form(false, x); }; });
  $('shAddS').onclick = () => form(false);
  const added = (d, notes = []) => { redo(); notes.push(...twiceSaid(d)); if (notes.length) sayNotes(notes); else toast(say1(d.n, 'sample') + ' added'); };
  $('shFile').onclick = async () => { const r = await Open.many(await pick(Open.KINDS, true)), got = r.got.map(g => ({ name: g.name, text: g.text })).filter(g => g.text.trim()); if (got.length) added(await addSamples(got), r.notes); else sayNotes(r.notes); };
  if ($('shPage')) $('shPage').onclick = async () => added(await addSamples([{ name: [docName(piece), page.title].filter((x, i, l) => x && l.indexOf(x) === i).join(', '), text: noPics(ed.value) }]));
  if ($('shRoom')) $('shRoom').onchange = async () => { await keepSet({ styleRoom: +$('shRoom').value }); matchSheet(); roomSoon(); }; if ($('shAsk')) $('shAsk').onclick = async () => { const f = { ...(set.fits || {}) }; delete f[p.m]; await keepSet({ fits: f }); matchSheet(); }; $('shCopy').onclick = () => bloodCopy(matchSheet);
}

// ── when it's more than a model can hold ──
// Nothing is shortened behind the author's back: the ask waits, says the sizes, and goes the way they choose.
let fitNow = null, fitLine = Promise.resolve();
async function roomFit(a, t, m, make, log, signal, wait) {
  let l = make(log); const size = x => x.reduce((n, y) => n + String(y.content).length, 0), tok = n => Math.ceil(n / 4), wd = n => (Math.max(1, Math.round(n / 580)) * 100).toLocaleString(), total = size(l);
  if (!Models.holds(m) && tok(total) >= 14000 && Models.onRouter(m) && !DEMO) { wait('Checking how much it can hold'); await Models.browse().catch(() => {}); wait(''); if (signal.aborted) throw new DOMException('Stopped', 'AbortError'); }
  const hold = Models.holds(m); if (!hold) return l; let back = 4000; try { back = Models.body(m, [], heat()).b.max_tokens || back; } catch (_) {} back = Math.min(back, hold / 3); if (tok(total) + back <= hold) return l;
  const mine = log.style || 0, fit = Math.floor((hold - back) * 3.8) - (total - mine) - (log.styles || 0) * 60, can = mine > 0 && fit >= 1200 && fit < mine; let way = (set.fits || {})[m]; if (way === 'fit' && !can) way = '';
  if (!way) { wait('Waiting for you to choose'); const turn = fitLine; let free; fitLine = new Promise(ok => { free = ok; }); await turn; try { way = signal.aborted ? 'no' : (set.fits || {})[m] || await fitSheet(m, { total, mine, hold: Math.floor((hold - back) * 4), fit, can }, wd, signal); } finally { free(); } wait(''); }
  if (way === 'all') return l; if (way !== 'fit') throw new DOMException('Stopped', 'AbortError');
  log.length = 0; fitNow = fit; try { l = make(log); } finally { fitNow = null; } return l;
}
function fitSheet(m, z, wd, signal) {
  return new Promise(done => {
    // a sheet that was already open steps aside with everything typed in it, and comes back after
    const b = $('sheetBody'), was = $('veil').hidden || (onClose && onClose.must) ? null : { at: b.dataset.at, tap: b.onclick, title: $('sheetTitle').textContent, look: $('sheet').className, top: b.scrollTop, closed: onClose, in: document.createDocumentFragment() }; if (was) { was.in.append(...b.childNodes); onClose = null; }
    const giveBack = () => { if (!was) return; b.replaceChildren(was.in); b.onclick = was.tap; if (was.at) b.dataset.at = was.at; else delete b.dataset.at; $('sheetTitle').textContent = was.title; $('sheet').className = was.look; onClose = was.closed; $('veil').hidden = false; b.scrollTop = was.top; };
    let over = false; const end = async way => { if (over) return; over = true; signal.removeEventListener('abort', stop); const keep = $('ftKeep') && $('ftKeep').checked && way !== 'no'; onClose = null; closeSheet(); giveBack(); if (keep) await keepSet({ fits: { ...(set.fits || {}), [m]: way } }); done(way); }, stop = () => end('no'), left = Object.assign(another => { if (!over) { over = true; signal.removeEventListener('abort', stop); if (!another) giveBack(); done('no'); } }, { must: true }), nm = esc(Models.nameOf(m));
    sheet('More than it can hold', `<p>This ask comes to about ${wd(z.total)} words, and <b>${nm}</b> can hold about ${wd(z.hold)}. ${z.mine ? `The samples of your writing are about ${wd(z.mine)} of it. ` : ''}Nothing has been sent yet.</p>${z.can ? '' : z.mine ? '<p>Even with none of your samples along, the rest leaves no real room for them. A model that holds more, or a shorter page, would work better.</p>' : ''}<div class="bs">${z.can ? `<button class="b p" id="ftFit">Send as much of my samples as fits, about ${wd(z.fit)} words</button>` : ''}<button class="b" id="ftAll">Send all of it anyway</button><button class="b" id="ftNo">Don't send it</button></div><label class="tick"><input class="sw" type="checkbox" id="ftKeep">Do the same each time with ${nm}</label><p class="soft small">${z.can ? 'As much as fits means whole passages from your samples. What stays behind is named under the answer. ' : ''}Sent whole, it may well be turned away. The sizes are close guesses.</p>`, { closed: left });
    if ($('ftFit')) $('ftFit').onclick = () => end('fit'); $('ftAll').onclick = () => end('all'); $('ftNo').onclick = () => end('no'); signal.addEventListener('abort', stop);
  });
}

// ── notes about style: what the author has said about writing. Kept apart from the writing itself ──
// A style described in words can go along with a whole document. The samples stay the voice.
const matchStyle = () => (piece && piece.match && (lib.styles || []).find(x => 'y:' + x.id === piece.match && !x.gone)) || null;
const matchBeside = () => { const s = matchStyle(); return s ? { name: s.name, how: s.text, pages: s.example || '' } : null; };
function styleSheet() {
  const s = Ask.shelf(piece, lib), here = !Home.on, one = here && matchStyle(), some = here && samplesOn().length, at = $('veil').hidden || $('sheetBody').dataset.at !== 'style' ? 0 : $('sheetBody').scrollTop;
  sheet('Notes about style', `<p>Anything you want to say about how the writing should work. The voice itself comes from the samples of your writing, and they lead over everything here.</p>
   <h3>Notes for every document</h3><label class="soft small" for="shNotes">These go along with every ask.</label>${Lend.now.notes ? `<p class="soft small">From Bloodink:</p><div class="sent">${esc(Lend.now.notes)}</div>` : ''}<textarea class="in" id="shNotes">${esc((lib.notes && lib.notes.text) || '')}</textarea>${pastHtml(lib.notes, 'lib')}<div class="bs"><button class="b p" id="shSave">Save these notes</button></div>
   <h3>Styles you've described</h3><p class="soft">Pick one when you rewrite a passage and want it to sound different.${here ? ' Switch one on and it goes along with this whole document too.' : ''}</p>${one ? `<p class="now1" role="status">${some ? `<b>${esc(one.name)}</b> goes along with this document. Your samples go too, and they stay the voice.` : `This document follows <b>${esc(one.name)}</b>, since none of your samples are on for it.`}</p>` : ''}${s.styles.map(x => `<div class="row"><button class="name" data-style="${esc(x.id)}">${esc(x.name)}<small>${esc(shorten(x.text || x.example, 90))}</small></button>${here ? `<input class="sw" type="checkbox" data-lead="${esc('y:' + x.id)}" ${one && one.id === x.id ? 'checked' : ''} aria-label="Send ${esc(x.name)} along with this document">` : ''}</div>`).join('') || '<p class="soft">None yet.</p>'}<div class="bs"><button class="b" id="shAddY">Describe a style</button><button class="b" data-do="match">Samples of your writing</button></div>`, { wide: true });
  const b = $('sheetBody'); b.dataset.at = 'style'; b.scrollTop = at;
  b.querySelectorAll('[data-lead]').forEach(x => { x.onchange = async () => { await editRow('pieces', piece, { match: x.checked ? x.dataset.lead : '' }); W.style = null; styleSheet(); freshBar(); }; });
  b.querySelectorAll('[data-style]').forEach(e => { e.onclick = () => styleForm((lib.styles || []).find(x => x.id === e.dataset.style)); }); $('shAddY').onclick = () => styleForm();
  b.querySelectorAll('[data-past]').forEach(e => { e.onclick = () => { $('shNotes').value = lib.notes.past[+e.dataset.n].text; }; });
  $('shSave').onclick = async () => { const t = $('shNotes').value.trim(); lib = await keepKv('library', l => ({ ...l, notes: Store.setNote(l.notes, t) })); toast('Notes saved'); styleSheet(); };
}

// ── the menu ──
// Eight plain places. Each opens on its own subject, and one closes as the next opens.
const onOff = v => v ? 'On now' : 'Off now';
function menuPlaces() {
  const two = waysOf(page).length > 1, here = !Home.on;
  return [
    here && ['page', 'This page', 'Read it, hear it, earlier versions, move it', 'eye', [
      ['read', 'Read it through', 'With italics as italics', 'read'], engine() && ['readPage', 'Read it aloud', 'The words glow as they\'re read', 'loud'], canHear() && ['speakPage', 'Speak onto the page', 'Your words land where the cursor is', 'speak'], ['versions', 'Earlier versions', 'Every way this page has stood'],
      COARSE && ['keys', ed.readOnly ? 'Turn the keyboard on' : 'Turn the keyboard off', 'Off is for reading and highlighting'], ['branch', 'Branch this page', 'Another way it can go, beside this one', 'branch'], two && ['waysSheet', 'The branches of this page', say1(waysOf(page).length, 'way'), 'ways'],
      ['pageUp', 'Move it up', '', 'up'], ['pageDown', 'Move it down', '', 'downward'], ['pageLevel', page.level === 2 ? 'Make it a chapter' : 'Make it a scene inside the chapter above', '', 'level'], ['pageAway', 'Put it away', 'It can always come back', 'gone']]],
    here && ['doc', 'This document', 'Its name, chapters, plan and cards', 'copy', [
      ['docMenu', 'Name, cover, put away'], ['newPage', 'New chapter or scene', 'After the page that\'s open'], ['bringIn', 'Bring text in', 'From a file, or pasted'], ['plan', 'Plan this chapter', 'Write what happens, then grow it into prose scene by scene', 'plan'], ['board', 'The whole document on cards', 'Move pages around, see who appears where', 'board'],
      ['earlier', 'What happens on each page', 'Short notes that keep the story straight', 'earlier'], ['often', 'Words that keep coming back', '', 'often']]],
    ['knows', 'What the model knows', 'Notes, story bible, skills, prompts', 'pen', [
      ['styles', 'Notes about style', here && matchStyle() ? matchStyle().name + ' goes along with this document' : 'What you\'ve said about writing, and styles you\'ve described'], here && ['notes', 'Notes that go with your asks', Ask.noteOf(page) || Ask.noteOf(piece) ? 'Written' : 'What\'s always true, a nudge for right now, words to stay away from', 'notes'], ['bible', 'Story bible', 'People, places, what\'s true'], ['cast', 'The cast', 'Who they are, how they talk'], ['skills', 'Your skills', 'Only the ones you put in'], ['prompts', 'Your prompts', 'Sent exactly as written'],
      ['wording', 'How asks are worded', 'Every instruction the studio gives, yours to change'], ['fouro', 'Send your kept 4o moments along', onOff(set.fouro)], ['web', 'Look things up on the web', onOff(set.web)]]],
    here && ['talk', 'Chats and ideas', 'Chats, answers, brainstorm, characters', 'chat', [
      ['topChats', 'All your chats'], ['newChat', 'Start a new chat'], ['answers', 'Answers on this page', asks.length ? say1(asks.length, 'ask') + ' so far' : 'None yet'], ['newIdeas', 'Brainstorm', 'Names, turns, places, anything. Keep the ones you like', 'ideas'], ['talkLive', 'Talk out loud, back and forth'], ['showIt', 'Show it something', 'A picture or a file, for the next ask'], ['talkWith', 'Talk with a character'], ['castRoom', 'Characters in one room'], ['journal', 'Your journal from Bloodink']]],
    ['look', 'Pictures and look', 'Colours, typefaces, backdrops, making pictures', 'picture', [
      ['looks', 'The look of it', 'Colours, typefaces, paper, size'], ['flipLight', isDark() ? 'Turn it light' : 'Turn it dark'], ['room', 'Pictures', 'Make them, bring them in, keep them'], here && ['addPic', 'Add a picture to this page', '', 'addPic'], here && ['pageHeader', page.header ? 'Change the picture at the top' : 'A picture at the top of this page', '', 'header'], here && ['moodBoard', 'Mood board for this document', '', 'mood'], here && ['dropPage', 'A backdrop just for this page', '', 'drop1']]],
    ['save', 'Save and export', 'Everything in one file, Word files, bringing a copy in', 'out', [['exportAll', 'Export all', 'Everything in one zip'], here && ['takeOut', 'As a Word file, or copied', 'This page, or the whole document'], ['copyIn', 'Bring a copy in', 'It only adds, it never replaces'], ['copyOut', 'Save a copy only the studio can read', 'One .json file, pictures and all']]],
    ['settings', 'Settings', 'Models, keys, voices, word dials, shortcuts', 'gear', [
      ['pickModels', 'Which model answers', modelLine()], ['setup', 'Models, keys and voices', 'Where asks go, and the keys for it'], ['voices', 'The voice and the mic'], ['dials', 'Word dials', 'How daring the words get'], ['setups', 'Your saved setups'], here && ['opening', 'Give it the first words', 'The first words of its answer, given by you'], ['topEdit', 'Choose your shortcuts', 'The row under the model\'s name'], ['away', 'Things put away', 'Bring any of it back']]]
  ].filter(Boolean).map(p => [...p.slice(0, 4), p[4].filter(Boolean)]);
}
function menu(open) {
  sheet('Menu', `<button class="place find1" data-do="searchAll">${I('search')}<span><b>Search everything</b><small>Every page, chat, note and file</small></span></button><button class="place find1" data-do="match">${I('book')}<span><b>Samples of your writing</b><small>${esc(Home.on ? 'Your own pages, for the voice' : matchLine())}</small></span></button>` + menuPlaces().map(([id, name, hint, icon, rows]) => `<details name="menu" class="place1" data-place="${id}"${open === id ? ' open' : ''}><summary class="place">${I(icon)}<span><b>${name}</b><small>${hint}</small></span></summary>${rows.map(([act, n, h, x]) => `<div class="row"><button class="name" data-do="${act}"${x ? ` data-x="${x}"` : ''}>${esc(n)}${h ? `<small>${esc(h)}</small>` : ''}</button></div>`).join('')}</details>`).join(''));
  $('sheetBody').querySelectorAll('details').forEach(d => { d.ontoggle = () => { if (d.open) { $('sheetBody').querySelectorAll('details[open]').forEach(o => { if (o !== d) o.open = false; }); const t = d.offsetTop; if (d.getBoundingClientRect().bottom > $('sheetBody').getBoundingClientRect().bottom) $('sheetBody').scrollTop = Math.max(0, t - 60); } }; });
}
// Things in the menu that act on the page straight away shut it behind them
const shut = f => (...a) => { closeSheet(); return f(...a); };
const movePage = d => async () => { const l = myPages(), i = l.indexOf(page), o = l[i + d]; if (!o) return toast(d < 0 ? 'It\'s already first' : 'It\'s already last'); const a = page.order, b = o.order; await editRow('pages', page, { order: b }); await editRow('pages', o, { order: a }); order(pages); drawSide(); toast('Moved'); };
async function pageAway() {
  if (!(await save())) return; const p = page, l = [...waysOf(p).filter(x => x !== p).sort((a, b) => (b.stood || 0) - (a.stood || 0)), ...myPages().filter(x => x !== p)]; closeSheet(); if (l[0]) await openPage(l[0]); await editRow('pages', p, { gone: Date.now() }); drawWays(); if (!l[0]) await openPage(await newPage('', 1));
  toast('Put away', 'Bring it back', async () => { await editRow('pages', p, { gone: 0 }); await openPage(p); });
}
const HOME_DO = {
  home: () => goHome(), blankPage, openDoc: el => openDoc(el.dataset.id), docMenu: el => docMenu(el.dataset.id || piece.id), bringNew: () => bringIn(true), findAll: async () => { const q = $('homeQ').value; await searchAll(); if (q) { $('saQ').value = q; $('saQ').oninput(); } }, match: () => matchSheet(),
  menu: el => menu(el && el.dataset.place), more: () => menu(), bible: () => bible(), pageUp: movePage(-1), pageDown: movePage(1), pageLevel: async () => { await editRow('pages', page, { level: page.level === 2 ? 1 : 2 }); menu('page'); }, pageAway, speakPage: shut(() => Ear.start('ed')),
  addPic: () => addPic(), pageHeader: () => pickPic('A picture at the top', id => editRow('pages', page, { header: id }).then(drawPics), page.header), moodBoard: () => boardPics(), dropPage: () => backdropSheet('page'), copyIn: () => { takeOut(); $('oIn').click(); }, copyOut: () => { takeOut(); $('oAll').click(); },
  strip: async () => { await keepSet({ strip: !stripOpen() }); drawTop(); }, moreWays: () => { W.ways = !W.ways; freshBar(); }, allKinds: () => { W.kinds = !W.kinds; freshBar(); }
};
const stripOpen = () => set.strip ?? (!!set.top || innerWidth > 1080);
