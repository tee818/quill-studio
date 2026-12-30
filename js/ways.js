// ── Other ways to steer, and other ways to go ───────────────────────────────
// Starting an answer's first words, the dials on word choice, setups kept under a
// name, and branches of a page or a chat. A branch never replaces anything: every way
// is a page or a chat of its own, and the author moves between them.
'use strict';

// ── the words an answer starts with ──
const OPENS = 'writing-studio:open';
W.open = ''; try { W.open = localStorage.getItem(OPENS) || ''; } catch (_) {}
const keepOpen = s => { W.open = s; try { s ? localStorage.setItem(OPENS, s) : localStorage.removeItem(OPENS); } catch (_) {} };
// The opening goes with one ask, and stays with that ask each time it is tried again
const takeOpen = () => { const s = W.open; if (s) { keepOpen(''); drawOpen(); } return s; };
const openWord = () => W.open ? 'Begins: "' + W.open.replace(/\s+/g, ' ').slice(0, 40) + (W.open.length > 40 ? '…' : '') + '"' : 'Give it the first words';
function drawOpen() { const c = $('cOpen'); if (c) { c.textContent = openWord(); c.classList.toggle('lit', !!W.open); } }
function openingSheet() {
  const ms = chosen(), said = m => { const s = Models.starts(m); return `<li><b>${esc(Models.nameOf(m))}</b> ${s.go ? 'goes on from your very words.' : 'is asked to open with your words, word for word.'}${s.why ? ' ' + esc(s.why) + '.' : ''}</li>`; };
  sheet('Give it the first words', `<p>Type the first words, and the answer goes on from there. Your words stay at the front of it.</p><textarea class="in" id="opBox" aria-label="The first words of the answer" style="min-height:22vh;font-family:var(--prose)">${esc(W.open)}</textarea><div class="bs"><button class="b p" id="opGo">Use these words</button><button class="b" id="opNo"${W.open ? '' : ' hidden'}>Take them off</button></div>${ms.length ? `<ul class="staylist" style="margin-top:14px">${ms.map(said).join('')}</ul>` : ''}<p class="soft small">They go with your next ask only. If you try that one again, they go along again.</p>`);
  const end = s => { keepOpen(s); closeSheet(); drawOpen(); freshBar(); }; $('opBox').focus(); $('opGo').onclick = () => { const s = $('opBox').value.replace(/^\s+/, ''); if (!s.trim()) return $('opBox').focus(); end(s); toast('The next answer starts with your words'); }; $('opNo').onclick = () => end('');
}

// When several versions are asked for, each one has to begin that way, so it's said in the ask itself
const everyOpen = (list, start) => list.map((x, i) => i === list.length - 1 && x.role === 'user' && typeof x.content === 'string' ? { ...x, content: x.content + '\n\nBegin every version with exactly these words, and go on from them:\n' + start } : x);

// ── what became of an opening and the dials, told under the answer ──
const dialName = id => (Models.DIALS.find(d => d.id === id) || { name: id }).name, quoted = l => l.map(d => '"' + dialName(d) + '"').join(', ');
function tookLines(r) {
  const k = r && r.took, out = []; if (!k) return out;
  if (k.turned) out.push(`${r.name} turned away an answer that was already begun, so it was asked to open with your words instead.`);
  if (k.left && k.left.length) out.push(`${r.name} doesn't take ${quoted(k.left)}, so it went without.`);
  if (k.gone && k.gone.length) out.push(`${r.name} refused ${quoted(k.gone)}, so the ask went again without.`); return out;
}
const tookHtml = (r, cls = '') => tookLines(r).map(x => `<p class="soft small${cls}">${esc(x)}</p>`).join('');
const tookSent = r => {
  const k = r.took || {}, n = r.dials || {}, out = [];
  if (r.start) out.push(`You started it with: "${esc(r.start)}" ${k.start === 'go' ? 'That stood as the beginning of its answer, and it went on from there.' : k.start === 'ask' ? 'It was asked to open with those words.' : ''}`);
  const on = (k.dials || []).map(d => dialName(d) + ' ' + n[d]); if (on.length) out.push('Dials: ' + esc(on.join(', ')) + '.');
  return out.concat(tookLines(r).map(esc)).map(x => `<p>${x}</p>`).join('');
};

// ── the dials ──
const dialsNow = () => { const d = set.dials || {}; return Models.wanted(d).length ? { ...d } : null; };
const dialLine = d => { const l = Models.wanted(d || {}); return l.length ? l.map(x => dialName(x) + ' ' + (d || {})[x]).join(', ') : 'All off'; };
function dialsSheet() {
  const ms = chosen(), d = { ...(set.dials || {}) };
  sheet('Word dials', '<p>These change how a model picks its next word. All of them are off until you move one.</p><div id="dlL"><p class="soft wait">Asking which ones your models take</p></div>', { wide: true });
  const draw = () => {
    if (!$('dlL')) return; const by = ms.map(m => [m, Models.dialsFor(m)]), any = Models.DIALS.filter(x => by.some(([, t]) => t.ids.includes(x.id)));
    const row = x => { const who = by.filter(([, t]) => t.ids.includes(x.id)).map(([m]) => Models.nameOf(m)), v = Number(d[x.id]) || 0; return `<div class="dial"><label class="f" for="dl-${x.id}">${esc(x.name)} <output id="do-${x.id}">${v || 'Off'}</output></label><input type="range" id="dl-${x.id}" data-dial="${x.id}" min="0" max="${x.max}" step="${x.step}" value="${v}"><p class="soft small">${esc(x.hint)}${ms.length > 1 ? ' Goes to ' + esc(who.join(', ')) + '.' : ''}</p>${v ? '' : `<button class="chip" data-good="${x.id}">Start at ${x.good}</button>`}</div>`; };
    const none = by.filter(([, t]) => !t.ids.length), kept = Models.wanted(d).filter(id => !any.some(x => x.id === id)), hot = ms.filter(m => Models.cold(m));
    $('dlL').innerHTML = (ms.length ? '' : '<p>Choose a model first.</p>') + any.map(row).join('') +
      by.filter(([, t]) => t.why).map(([m, t]) => `<p class="soft small"><b>${esc(Models.nameOf(m))}</b>${t.ids.length ? '' : ' takes none of these'}. ${esc(t.why)}.</p>`).join('') +
      (kept.length ? `<p class="soft small">${quoted(kept)} ${kept.length === 1 ? 'is' : 'are'} on for other models, and stay${kept.length === 1 ? 's' : ''} home with ${ms.length > 1 ? 'these' : 'this one'}.</p>` : '') +
      (ms.length && !any.some(x => x.id === 'xtc') ? '<p class="soft small">"Refuse the obvious word" is what other apps call XTC. It needs a model whose company takes it, or one running on your own server. What asks any model for the same thing is your list of words to stay away from, under Notes.</p>' : '') +
      (hot.length ? `<p class="soft small">${esc(hot.map(m => Models.nameOf(m)).join(', '))} ${hot.length === 1 ? 'doesn\'t' : 'don\'t'} list temperature either, so that setting may do nothing there.</p>` : '') +
      `<div class="bs">${Models.wanted(d).length ? '<button class="b" id="dlOff">Turn them all off</button>' : ''}<button class="b" data-do="pickModels">Choose who to ask</button><button class="b" data-do="notes">Words to stay away from</button></div>`;
    const put = async (id, v) => { d[id] = v; await keepSet({ dials: { ...d } }); };
    $('dlL').querySelectorAll('[data-dial]').forEach(b => { b.oninput = () => { $('do-' + b.dataset.dial).textContent = +b.value || 'Off'; }; b.onchange = async () => { await put(b.dataset.dial, +b.value); draw(); }; });
    $('dlL').querySelectorAll('[data-good]').forEach(b => { b.onclick = async () => { const x = Models.DIALS.find(y => y.id === b.dataset.good); await put(x.id, x.good); draw(); }; });
    if ($('dlOff')) $('dlOff').onclick = async () => { Object.keys(d).forEach(k => { d[k] = 0; }); await keepSet({ dials: { ...d } }); draw(); };
  };
  if (!DEMO && ms.some(m => Models.onRouter(m))) Models.browse().catch(() => {}).then(draw); else draw();
}

// ── setups ──
// What a setup holds: who is asked, the prompts and skills that are on for this document, temperature and dials
function setupNow() {
  const s = Ask.shelf(piece, lib), pages1 = s.skills.filter(k => k.on).flatMap(k => k.pages.filter(g => g.on).map(g => k.id + '/' + g.name));
  return { models: chosen(), heat: set.heat ?? '', dials: { ...(dialsNow() || {}) }, prompts: s.prompts.filter(x => x.on).map(x => x.id), skills: [...s.skills.filter(x => x.on).map(x => x.id), ...pages1] };
}
const setupKey = x => JSON.stringify([x.models, String(x.heat ?? ''), Models.wanted(x.dials || {}).map(d => [d, x.dials[d]]), [...x.prompts].sort(), [...x.skills].sort()]);
const setupsOf = () => (lib.setups || []).filter(x => !x.gone), setupOn = () => { const k = setupKey(setupNow()); return setupsOf().find(x => setupKey(x) === k); };
const named = (list, ids) => ids.map(id => ((lib[list] || []).find(x => x.id === id && !x.gone) || {}).name).filter(Boolean);
const setupSays = x => [x.models.map(Models.nameOf).join(', ') || 'No model', (n => n.length ? 'prompts: ' + n.join(', ') : 'no prompts')(named('prompts', x.prompts)), (n => n.length ? 'skills: ' + n.join(', ') : 'no skills')(named('skills', x.skills.filter(id => !id.includes('/')))), x.heat !== '' && x.heat != null ? 'temperature ' + x.heat : '', Models.wanted(x.dials || {}).length ? dialLine(x.dials) : ''].filter(Boolean).join('. ');
async function wearSetup(x) {
  const was = setupNow(), use = {}, s = Ask.shelf(piece, lib); s.prompts.forEach(p => { use[p.id] = x.prompts.includes(p.id); }); s.skills.forEach(k => { use[k.id] = x.skills.includes(k.id); k.pages.forEach(g => { use[k.id + '/' + g.name] = x.skills.includes(k.id + '/' + g.name); }); });
  await keepSet({ models: x.models, heat: x.heat ?? '', dials: { ...(x.dials || {}) } }); await editRow('pieces', piece, p => ({ use: { ...(p.use || {}), ...use } })); freshBar(); composer(); return was;
}
async function keepSetup(x, name) {
  const now = setupNow(); lib = await keepKv('library', l => { const a = l.setups || [], h = x && a.find(y => y.id === x.id), n = { ...(h || { id: Store.uid('o') }), ...now, name: name || h.name, at: Date.now() }; if (h && setupKey(h) !== setupKey(n)) { const { past, ...old } = h; n.was = [old, ...(h.was || [])].map(({ was, ...y }) => y); } return { ...l, setups: h ? a.map(y => y.id === h.id ? n : y) : [...a, n] }; });
}
function setupsSheet() {
  const l = setupsOf(), on = setupOn();
  sheet('Setups', `<p>A setup keeps who you're asking, the prompts and skills that are on, the temperature and the word dials, under one name. Tap a name to switch.</p>${l.map(x => `<div class="row"><button class="name" data-wear="${x.id}" aria-pressed="${on === x}">${esc(x.name)}<small>${on === x ? 'On now. ' : ''}${esc(setupSays(x))}</small></button><button class="ic" data-open="${x.id}" aria-label="Change ${esc(x.name)}">${I('pen')}</button></div>`).join('') || '<p class="soft">None saved yet.</p>'}<h3>How it's set right now</h3><p class="soft">${esc(setupSays(setupNow()))}</p><label class="f" for="suN">Save it as</label><div class="sayrow"><input class="in" id="suN" placeholder="A name for it"><button class="b p" id="suS">Save</button></div><p class="soft small">Prompts and skills switch for ${esc(docName(piece))}, the document that's open.</p>`);
  const b = $('sheetBody'), by = id => l.find(x => x.id === id);
  $('suS').onclick = async () => { const n = $('suN').value.trim(); if (!n) return $('suN').focus(); await keepSetup(null, n); setupsSheet(); toast('Saved'); };
  b.querySelectorAll('[data-wear]').forEach(x => { x.onclick = async () => { const s = by(x.dataset.wear), was = await wearSetup(s), known = new Set(Models.list(set.added).map(m => m.id)), off = s.models.filter(m => !known.has(Models.same(m))), lost = ['prompts', 'skills'].reduce((n, k) => n + s[k].filter(id => !id.includes('/') && !named(k, [id]).length).length, 0); setupsSheet(); toast(s.name + ' is on' + (off.length ? '. ' + off.map(Models.nameOf).join(', ') + ' isn\'t in your list any more' : '') + (lost ? '. ' + say1(lost, 'prompt or skill', 'prompts or skills') + ' from it ' + (lost === 1 ? 'has' : 'have') + ' been put away' : ''), 'Go back', async () => { await wearSetup(was); if (!$('veil').hidden) setupsSheet(); }); }; });
  b.querySelectorAll('[data-open]').forEach(x => { x.onclick = () => setupForm(by(x.dataset.open)); });
}
function setupForm(x) {
  sheet(x.name, `<label class="f" for="suR">Name</label><div class="sayrow"><input class="in" id="suR" value="${esc(x.name)}"><button class="b" id="suK">Rename</button></div><h3>What it holds</h3><p>${esc(setupSays(x))}</p><div class="bs"><button class="b p" id="suU">Change it to how things are set now</button><button class="b" id="suG">Put it away</button><button class="b" id="suB">Back</button></div>${(x.was || []).length ? `<h3>How it was before</h3>${x.was.map((y, i) => `<div class="row"><span class="name">${esc(when(y.at))}<small>${esc(setupSays(y))}</small></span><button class="b" data-was="${i}">Use this one</button></div>`).join('')}` : ''}`);
  const put = o => putLib('setups', x, o); $('suB').onclick = setupsSheet; $('suK').onclick = async () => { const n = $('suR').value.trim(); if (!n) return; await put({ name: n }); setupsSheet(); };
  $('suU').onclick = async () => { await keepSetup(x); setupsSheet(); toast('Changed. How it was before is kept with it'); };
  $('suG').onclick = async () => { await put({ gone: Date.now() }); setupsSheet(); toast('Put away', 'Bring it back', async () => { await put({ gone: 0 }); setupsSheet(); }); };
  $('sheetBody').querySelectorAll('[data-was]').forEach(b => { b.onclick = async () => { const y = x.was[+b.dataset.was]; await wearSetup(y); setupsSheet(); toast('Set the way it was then'); }; });
}

// ── branches of a page ──
// Ways of one page share a place in the piece. The one stood there last is the one the piece reads.
const wayOf = p => p.way ? p.way.of : p.id;
function standing(l) { const m = new Map(); for (const p of l) { const k = wayOf(p), h = m.get(k); if (!h || (p.stood || 0) > (h.stood || 0) || (p.stood || 0) === (h.stood || 0) && p.id === k) m.set(k, p); } return l.filter(p => m.get(wayOf(p)) === p); }
const waysOf = p => pages.filter(x => x.piece === p.piece && !x.gone && wayOf(x) === wayOf(p)).sort((a, b) => a.made - b.made);
const wayName = p => p.way && p.way.name || (n => n ? 'Way ' + (n + 1) : 'The first way')(pages.filter(x => wayOf(x) === wayOf(p)).sort((a, b) => a.made - b.made).indexOf(p));
async function standUp(p) { const cur = waysOf(p).length > 1 && standing(waysOf(p))[0]; if (!cur || cur === p) return; await editRow('pages', p, { stood: Math.max(Date.now(), (cur.stood || 0) + 1), order: cur.order, level: cur.level }); order(pages); }
async function takeWay(p) { if (p === page) return; const at = ed.selectionStart; await openPage(p); const n = Math.min(at, ed.value.length); if (!COARSE) ed.setSelectionRange(n, n); drawWays(); }
function drawWays() {
  const el = $('ways'); if (!el) return; const l = page ? waysOf(page) : []; el.hidden = l.length < 2; if (el.hidden) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="picks" role="group" aria-label="Ways this page can go">${l.map(p => `<button class="b" data-do="takeWay" data-id="${p.id}" aria-pressed="${p === page}">${esc(wayName(p))}</button>`).join('')}<button class="b" data-do="waysSheet">Branches</button></div>`;
}
const lineEnd = (t, i) => { const n = t.indexOf('\n', i); return n < 0 ? t.length : n; };
function branchSheet() {
  const t = ed.value, at = Math.min(sel ? sel.b : ed.selectionStart, t.length), end = lineEnd(t, at), start = t.lastIndexOf('\n', at - 1) + 1, line = noPics(t.slice(start, end)).trim();
  sheet('Branch this page', `<p>A branch is another way the page can go. This page stays exactly as it is, and the new one sits beside it.</p>${t.trim() ? `<p class="soft">Your cursor is in this line:</p><div class="sent" style="font-family:var(--prose)">${esc(line.slice(0, 300) || '(an empty line)')}${line.length > 300 ? '…' : ''}</div>` : ''}<label class="f" for="brN">Name this way (optional)</label><input class="in" id="brN" placeholder="She stays"><div class="bs"><button class="b p" id="brHere">Keep everything through this line, then go another way</button><button class="b" id="brCur">Split right at the cursor</button><button class="b" id="brAll">Start from the whole page</button></div>${waysOf(page).length > 1 ? '<div class="bs"><button class="b" data-do="waysSheet">See the branches of this page</button></div>' : ''}`);
  const go = n => async () => { const name = $('brN').value.trim(); closeSheet(); await branchAt(n, name); }; $('brHere').onclick = go(end); $('brCur').onclick = go(at); $('brAll').onclick = go(t.length);
}
async function branchAt(n, name = '') {
  if (W.now) return toast('Stop the writing first'); if (!(await save())) return; const from = page, t = ed.value.slice(0, n), now = Date.now(), { gist, gone, stood, ...row } = from;
  const p = { ...row, id: Store.uid('g'), way: { of: wayOf(from), from: from.id, at: n, ...(name && { name }) }, stood: Math.max(now, (from.stood || 0) + 1), made: now, at: now, head: '', words: 0 };
  await Store.put('pages', p); pages.push(p); order(pages); if (t) { const r = await Store.saveText(p.id, t, { known: '', seen: '', why: 'Branched from ' + wayName(from) }); Object.assign(p, r && r.page || await Store.get('pages', p.id)); }
  tell({ kind: 'list' }); await openPage(p); const e = ed.value.length; if (!COARSE) ed.focus({ preventScroll: true }); ed.setSelectionRange(e, e); drawBar(); toast('You\'re on the new way. The other one is untouched', 'Go back to it', () => takeWay(from));
}
async function waysSheet() {
  await save(); const l = waysOf(page), t = await Promise.all(l.map(pageText));
  let same = 0; if (l.length > 1) { const s = Math.min(...t.map(x => x.length)); while (same < s && t.every(x => x[same] === t[0][same])) same++; }
  sheet('Branches of this page', `<p>All of them are kept whole. The one that's open is the one the document reads, exports and sends along.</p>${l.map((p, i) => `<div class="row"><button class="name" data-w="${p.id}" aria-pressed="${p === page}">${esc(wayName(p))}<small>${p === page ? 'Open now. ' : ''}${words(t[i])}${l.length > 1 && t[i].slice(same).trim() ? '. Goes its own way at: ' + esc(noPics(t[i].slice(same)).trim().replace(/\s+/g, ' ').slice(0, 90)) : ''}</small></button><button class="b" data-wn="${p.id}">Name</button>${l.length > 1 ? `<button class="ic" data-wg="${p.id}" aria-label="Put ${esc(wayName(p))} away">${I('x')}</button>` : ''}</div>`).join('')}<div class="bs"><button class="b p" data-do="branch">Branch from the cursor</button></div>`, { wide: true });
  const b = $('sheetBody'), by = id => l.find(p => p.id === id); b.querySelectorAll('[data-w]').forEach(x => { x.onclick = async () => { closeSheet(); await takeWay(by(x.dataset.w)); }; });
  b.querySelectorAll('[data-wn]').forEach(x => { x.onclick = () => { const p = by(x.dataset.wn), r = x.closest('.row'); r.innerHTML = `<input class="in" aria-label="Name this way" value="${esc(p.way && p.way.name || '')}" placeholder="${esc(wayName(p))}"><button class="b p">Save</button>`; const i = r.querySelector('input'); i.focus(); r.querySelector('button').onclick = async () => { await editRow('pages', p, v => ({ way: { ...(v.way || { of: v.id }), name: i.value.trim() } })); drawWays(); waysSheet(); }; }; });
  b.querySelectorAll('[data-wg]').forEach(x => { x.onclick = async () => { const p = by(x.dataset.wg), other = l.filter(y => y !== p).sort((c, d) => (d.stood || 0) - (c.stood || 0))[0]; if (p === page) await openPage(other); await editRow('pages', p, { gone: Date.now() }); drawWays(); waysSheet(); toast('Put away', 'Bring it back', async () => { await editRow('pages', p, { gone: 0 }); await takeWay(p); if (!$('veil').hidden) waysSheet(); }); }; });
}

// ── branches of a chat ──
const chatRoot = a => a.way ? a.way.of : a.id, chatWays = a => chats.filter(x => chatRoot(x) === chatRoot(a)).sort((x, y) => x.made - y.made);
const chatWay = a => a.way && a.way.name || (n => n > 0 ? 'Way ' + (n + 1) : 'The first way')(chatWays(a).indexOf(a));
const chatWaysHtml = a => { const l = chatWays(a); return l.length < 2 ? '' : `<div class="picks ways" role="group" aria-label="Ways this chat went">${l.map(x => `<button class="b" data-do="openChat" data-id="${x.id}" aria-pressed="${x === a}">${esc(chatWay(x))}</button>`).join('')}</div>`; };
async function branchChat(a, t) {
  const l = seenTurns(a), upto = l.slice(0, l.indexOf(t) + 1), now = Date.now(), copy1 = JSON.parse(JSON.stringify(upto)); copy1.forEach(x => x.runs.forEach(r => { if (r.state === 'going') { r.state = 'stopped'; r.wait = ''; } }));
  const { gone, ...row } = a, n = { ...row, id: Store.uid('a'), made: now, at: now, turns: copy1, way: { of: chatRoot(a), from: a.id, turn: t.id } }; if (row.room) n.room = JSON.parse(JSON.stringify(row.room));
  await Store.saveAsk(n); chats.unshift(n); openChat(n); toast('A new way from here. The other one is untouched', 'Go back to it', () => openChat(a));
}

const WAYS_DO = {
  opening: () => openingSheet(), dials: () => dialsSheet(), setups: () => setupsSheet(), branch: () => branchSheet(), waysSheet: () => { waysSheet(); }, takeWay: el => takeWay(pages.find(p => p.id === el.dataset.id)),
  branchChat: el => { const t = ask.turns.find(x => x.id === el.dataset.t); if (t) return branchChat(ask, t); }
};
