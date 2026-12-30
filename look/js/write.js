// ── Writing on the page ─────────────────────────────────────────────────────
// Write puts a model's next words straight onto the page. They stand on a soft wash until
// the author changes them. Every try is kept and can be flipped back to, and every change
// can be undone and done again.
'use strict';
const W = { now: null, hist: [], fut: [], last: 0, follow: true, composing: false, mood: '', dirs: null, tray: '', style: null };
let bring = {};                                        // skills switched on for just the next ask

// ── undo and redo ──
const spots = () => asks.map(k => ({ id: k.id, a: k.a, b: k.b, now: k.now, lead: k.lead, ink: k.ink && k.ink.map(x => [...x]), out: k.out, shown: k.shown }));
const snap = t => ({ text: t == null ? ed.value : t, at: ed.selectionStart, spots: spots() });
// Remembers the page as it stands, just before something changes it
function note(text) { const s = snap(text), l = W.hist[W.hist.length - 1]; if (!l || l.text !== s.text) { W.hist.push(s); if (W.hist.length > 300) W.hist.shift(); } W.fut = []; }
async function step(from, to, why) {
  if (W.now) return toast('Stop the writing first'); const s = snap(); let g = null;
  while (from.length && !g) { const x = from.pop(); if (x.text !== s.text) g = x; }
  if (!g) return drawBar(); to.push(s); const old = ed.value; clearTimeout(timer); ed.value = g.text; shift(old, g.text);
  for (const x of g.spots) { const k = asks.find(y => y.id === x.id); if (k) Object.assign(k, x, { ink: x.ink && x.ink.map(y => [...y]), moved: true }); }
  dirty = true; sel = null; const at = Math.min(g.at, g.text.length); if (!COARSE) ed.focus({ preventScroll: true }); ed.setSelectionRange(at, at); W.last = 0; under(); drawCount(); freshBar(); await save(why); if (app.dataset.panel === 'open') drawPanel(true);
}
const undo = () => step(W.hist, W.fut, 'Undone'), redo = () => step(W.fut, W.hist, 'Done again');

// ── the model's own words, until the author touches them ──
function inkShift(ink, p, cut, added) {
  const d = added - cut, out = [];
  for (const [x, y] of ink) {
    if (y <= p) out.push([x, y]); else if (x >= p + cut) out.push([x + d, y + d]);
    else { if (x < p) out.push([x, p]); if (y > p + cut) out.push([p + added, y + d]); }
  }
  return out.filter(([x, y]) => y > x);
}
// The page underneath, in pieces: ink, words to stay away from, words used too often
function washes(t) {
  const l = []; for (const k of asks) if (k.ink) for (const [a, b] of k.ink) if (b <= t.length) l.push([a, b, 'ink']);
  const no = Ask.avoided(piece, lib); if (no.length) for (const [a, b] of Ask.slips(t, no)) if (l.some(x => x[2] === 'ink' && a < x[1] && b > x[0])) l.push([a, b, 'slip']);
  if (W.often) for (const [a, b] of Ask.slips(t, W.often)) l.push([a, b, 'often']);
  return l;
}
function washed(t, l, tip) {
  const cuts = [...new Set(l.flatMap(x => [x[0], x[1]]))].sort((a, b) => a - b);
  return (from, to, last) => {
    let h = ''; const pts = [from, ...cuts.filter(c => c > from && c < to), to], drop = i => { if (tip != null && i === tip) { h += '<i id="tip"></i>'; tip = null; } };
    if (tip != null && tip > from && tip < to && !pts.includes(tip)) { pts.push(tip); pts.sort((a, b) => a - b); }
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; drop(a); if (a === b) continue; const c = [...new Set(l.filter(x => x[0] <= a && x[1] >= b).map(x => x[2]))]; h += c.length ? `<span class="${c.join(' ')}">${esc(t.slice(a, b))}</span>` : esc(t.slice(a, b)); }
    if (last) drop(to); return h;
  };
}

// ── pouring words in ──
const farWords = id => (Ask.FAR.find(f => f.id === id) || Ask.FAR[1]);
const tries = a => a.turns.flatMap(t => t.runs).filter(r => r.text || r === (W.now && W.now.r));
const shownTry = a => tries(a).find(r => r.id === a.shown) || tries(a).slice(-1)[0];
// Every change to the page made by the studio passes through here: one place, one stretch
function edit(a, b, words) {
  const old = ed.value; ed.setRangeText(words, a, b, 'preserve'); shift(old, ed.value, { p: a, cut: b - a, added: words.length }); dirty = true;
}
function pour(end) {
  const w = W.now; if (!w || page.id !== w.a.page || W.composing && !end) return; const { a, r } = w;
  let raw = String(r.text || '').replace(/^\s+/, ''); raw = raw.replace(/\s+$/, ''); if (!raw) return;
  if (w.len == null) { const all = joined({ point: true, a: a.b, b: a.b }, raw); w.pre = all.slice(0, all.indexOf(raw)); w.len = 0; if (w.start) w.start(); }
  const all = w.pre + raw; if (all.length <= w.len) return; const add = all.slice(w.len), at = a.b; w.len = all.length;
  edit(at, at, add); a.b = at + add.length; const l = a.ink[a.ink.length - 1]; if (l && l[1] === at) l[1] = a.b; else a.ink.push([at, a.b]);
  a.now = ed.value.slice(a.a, a.b); a.moved = true; under(); drawCount(); if (W.follow) follow();
  if (!end && Date.now() - w.kept > 3000) { w.kept = Date.now(); save(); }
}
function follow() { const m = $('tip'); if (!m || !m.getBoundingClientRect) return; const s = $('scroll'), r = m.getBoundingClientRect(), b = s.getBoundingClientRect(), low = b.top + b.height * .72; if (r.top > low) s.scrollTop += r.top - low; }
// One try, onto the page. Whatever happens, what already came stays.
async function runTry(a, t, m, back, whole) {
  const w = W.now = { a, t, m, r: null, len: null, kept: Date.now() }; W.follow = true; a.out = false; freshBar(); let last = 0;
  await begin(a, t, m, { whole, started: r => { w.r = r; freshBar(); }, onWords: () => { if (Date.now() - last > 60) { last = Date.now(); pour(); } } });
  const r = w.r, here = page && page.id === a.page && W.now === w; if (here) {
    pour(true);
    if (w.len != null) { const R = ed.value.slice(a.b), tail = !R || /^\s/.test(R) ? '' : /\n/.test(a.now) ? '\n\n' : ' '; if (tail) { const at = a.b; edit(at, at, tail); a.b = at + tail.length; } a.now = ed.value.slice(a.a, a.b); a.shown = r.id; a.moved = true; if (ed.selectionStart === ed.selectionEnd && ed.selectionStart >= a.a && ed.selectionStart <= a.b && !W.typing) ed.setSelectionRange(a.b, a.b); }
  }
  W.now = null; W.typing = false; if (here) { under(); drawCount(); freshBar(); await save(w.len != null ? 'Written by ' + r.name : ''); }
  a.at = Date.now(); if (r && (r.state === 'error' || !r.text)) { a.failed = r.error || (r.state === 'stopped' ? 'Stopped before any words came' : 'Nothing came back'); if (back && !r.text && here) await back(); } else delete a.failed;
  try { await Store.saveAsk(a); } catch (_) {} if (here) { freshBar(); if (app.dataset.panel === 'open' && !(ask && ask.chat)) drawPanel(true); } return r;
}
const wordEnd = i => { const t = ed.value; while (i > 0 && i < t.length && /[\p{L}\p{N}'’]/u.test(t[i - 1]) && /[\p{L}\p{N}'’]/u.test(t[i])) i++; return i; };
const spot = () => wordEnd(sel ? sel.b : ed.selectionStart);
async function writeOn(o = {}) {
  if (W.now) return; const ms = chosen(); if (!ms.length) return setup('Before the first ask, the studio needs a way to reach a model.');
  const base = kinds().find(k => k.id === (o.kind || 'write')) || Ask.KINDS.find(k => k.id === 'write'), at = o.at ?? spot(); if (Ear.on()) Ear.stop();
  if (!(await save())) return; note(); const now = Date.now(), far = farWords(set.writeLen);
  const k = { ...base, text: base.text + (base.id === 'scene' ? '' : ' ' + far.text), many: 1 };
  const n = { id: Store.uid('a'), page: page.id, piece: piece.id, made: now, at: now, a: at, b: at, passage: '', now: '', ver: known, point: true, write: true, ink: [], lead: leadAt(ed.value, at), turns: [] }; if (o.sceneId) n.scene = o.sceneId;
  const t = newTurn(n, k, (o.say || '').trim(), { skip: { ...skip }, bring: { ...bring }, mood: o.mood ?? W.mood, scene: o.scene, open: takeOpen() }); asks.unshift(n); skip = {}; bring = {}; W.mood = ''; sel = null; W.tray = ''; W.dirs = null;
  if (COARSE) ed.blur(); drawAnsCount(); const r = await runTry(n, t, ms[0]); if (o.done) await o.done(n, r); return n;
}
// Another try in the same place. The one standing there steps aside and is kept.
async function tryAgain(a, whole) {
  if (W.now) return; const ms = chosen(); if (!ms.length) return setup(); if (!place(a)) return toast('The words around this have changed. Set your cursor where it should go and tap Write');
  if (!(await save())) return; note(); const was = a.out ? null : shownTry(a), t = a.turns[a.turns.length - 1]; aside(a); under();
  await runTry(a, t, ms[0], was && (() => stand(a, was)), whole);
}
// Takes the shown try off the page, with the author's own changes to it kept on it
function aside(a) {
  const r = shownTry(a); if (r && !a.out && a.b > a.a) { r.page = a.now; r.inks = (a.ink || []).map(([x, y]) => [x - a.a, y - a.a]); }
  if (a.b > a.a) edit(a.a, a.b, ''); a.b = a.a; a.now = ''; a.ink = []; a.lead = leadAt(ed.value, a.a); a.moved = true;
}
async function stand(a, r) {
  const words = r.page ?? joined({ point: true, a: a.a, b: a.b }, r.text.trim()); edit(a.a, a.a, words); a.b = a.a + words.length; a.now = words; a.shown = r.id; a.out = false; a.moved = true;
  const pre = words.length - words.trimStart().length; a.ink = r.inks ? r.inks.map(([x, y]) => [x + a.a, y + a.a]) : [[a.a + (r.page ? 0 : pre), a.a + words.trimEnd().length]]; ed.setSelectionRange(a.b, a.b); under(); drawCount(); freshBar();
}
async function flipTry(a, d) {
  if (W.now) return; const l = tries(a), n = l[l.indexOf(shownTry(a)) + d]; if (!n) return; if (!place(a)) return toast('The words around this have changed, so this one can\'t be swapped. All of its tries are under Answers');
  await save(); note(); aside(a); await stand(a, n); await save('Another try'); await Store.saveAsk(Object.assign(a, { at: Date.now() }));
}
async function outTry(a) {
  if (W.now || !place(a)) return; await save(); note(); if (a.out) { await stand(a, shownTry(a)); await save('Put back'); } else { aside(a); a.out = true; ed.setSelectionRange(a.a, a.a); under(); drawCount(); freshBar(); await save('Taken out'); }
  await Store.saveAsk(Object.assign(a, { at: Date.now() }));
}
const hereWrite = at => asks.find(k => k.write && k.turns.length && (k.out || k.failed && k.a === k.b ? k.a === at : at > k.a && at <= k.b));

// ── the bar under the page ──
const freshBar = () => { const b = $('askbar'); if (b) { b.dataset.key = ''; drawBar(); } };
const bt = (label, act, more = '', cls = '') => `<button data-do="${act}" class="${cls}" ${more}>${label}</button>`;
const lens = () => `<div class="picks" role="group" aria-label="How much to write">${Ask.FAR.map(f => bt(f.name, 'len', `data-far="${f.id}" aria-pressed="${farWords(set.writeLen).id === f.id}"`)).join('')}</div>`;
function restBar(at) {
  const h = !sel && hereWrite(at), l = h ? tries(h) : [], i = h ? l.indexOf(shownTry(h)) : -1, near = !sel && asks.find(k => at >= k.a && at <= k.b && k.b > k.a && !k.write), n = page && page.plan ? nextScene() : null;
  const again = h ? bt('Try again', 'tryAgain', `data-id="${h.id}"`) + (l.length > 1 ? `<span class="flips">${bt(I('left'), 'flipTry', `data-id="${h.id}" data-d="-1" aria-label="The try before"${i > 0 ? '' : ' disabled'}`, 'sq')}<span>${i + 1} of ${l.length}</span>${bt(I('right'), 'flipTry', `data-id="${h.id}" data-d="1" aria-label="The next try"${i < l.length - 1 ? '' : ' disabled'}`, 'sq')}</span>` : '') + (l.length ? bt(h.out ? 'Put it back' : 'Take it out', 'outTry', `data-id="${h.id}"`) : '') : '';
  const now1 = (n ? bt('Write the next scene', 'writeScene') : '') + again + (near ? bt(`Open the answers for this ${near.passage ? 'passage' : 'part'}`, 'openAsk', `data-id="${near.id}"`) : '');
  return `<div class="asks slim mainrow">${bt(I('undo'), 'undo', 'aria-label="Undo"' + (W.hist.length ? '' : ' disabled'), 'sq')}${bt(I('redo'), 'redo', 'aria-label="Redo"' + (W.fut.length ? '' : ' disabled'), 'sq')}${mic('ed')}${bt('Write', 'write', '', 'main')}${bt('More ways', 'moreWays', `aria-expanded="${!!W.ways}"`)}</div>` + (now1 ? `<div class="asks slim now1row">${now1}</div>` : '') +
    `<div class="asks ways1"${W.ways ? '' : ' hidden'}>${bt('Ideas for what\'s next', 'next3')}${bt('Say what happens here', 'goFrom')}${ed.value.trim() && kinds().some(k => k.id === 'go') ? bt('Say what happens at the end', 'goEnd', 'id="goEnd"') : ''}${bt(esc(openWord()), 'opening')}${h && l.length ? bt('What was sent', 'trySent', `data-id="${h.id}"`) : ''}</div>` + (h && h.failed ? `<p class="err barline" style="margin:8px 0 0">${esc(h.failed)}</p>` : '') + (h && !h.out && !h.failed && cutLine(shownTry(h)) ? `<p class="soft small barline">${cutLine(shownTry(h)).replace('Continue', 'Write')}</p>` : '') + (h && !h.out ? tookHtml(shownTry(h), ' barline') : '') + (h && !h.out ? stayHtml(shownTry(h), bt('Try again with all of it', 'tryWhole', `data-id="${h.id}"`)) : '') + dirsHtml();
}
function dirsHtml() {
  const d = W.dirs; if (!d) return ''; if (d.wait) return '<p class="soft wait barline" style="margin-top:8px">Looking for three ways on</p>'; if (d.error) return `<p class="err barline" style="margin-top:8px">${esc(d.error)}</p>`;
  return `<div class="dirs">${d.list.map((x, i) => bt(esc(x), 'takeDir', `data-n="${i}"`)).join('')}</div><div class="asks slim">${bt('Three others', 'next3')}${bt('Close these', 'noDirs')}</div>${d.note ? `<p class="soft small barline">${esc(d.note)}</p>` : ''}`;
}
function moodHtml() { return `<div class="picks" role="group" aria-label="Mood">${bt('As it is', 'mood', `data-m="" aria-pressed="${!W.mood}"`)}${Ask.MOODS.map(m => bt(m, 'mood', `data-m="${m}" aria-pressed="${W.mood === m}"`)).join('')}</div><input class="in" id="ownMood" placeholder="Or a mood of your own" aria-label="A mood of your own" value="${esc(W.mood && !Ask.MOODS.includes(W.mood) ? W.mood : '')}">`; }
const sensesOn = () => ({ cross: true, body: true, ...(set.senses || { sight: true, smell: true, touch: true }) });
const SENSE = { sight: 'Sight', sound: 'Sound', smell: 'Smell', touch: 'Touch', taste: 'Taste', metaphor: 'Metaphor', cross: 'Let the senses cross', body: 'Through the body', each: 'One version for each' };
const sensesHtml = () => { const s = sensesOn(); return `<div class="picks" role="group" aria-label="Senses">${Object.keys(SENSE).map(k => bt(SENSE[k], 'sense', `data-s="${k}" aria-pressed="${!!s[k]}"`)).join('')}</div>`; };
// The four asks reached for most stand in view. The rest wait under More, and one that's being shaped shows them all
const FIRST4 = ['rewrite', 'restyle', 'metaphor', 'describe'];
const markFirst = () => { const l = markKinds(); return [...FIRST4.map(id => l.find(k => k.id === id)).filter(Boolean), ...l.filter(k => !FIRST4.includes(k.id))]; };
function drawBar() {
  const bar = $('askbar'), at = page ? ed.selectionStart : 0; bar.dataset.at = at; if (!page) { bar.hidden = true; return; }
  const mouth = canHear(), h = !sel && hereWrite(at), near = !sel && asks.find(k => at >= k.a && at <= k.b && k.b > k.a), l = h ? tries(h) : [];
  const on = W.now ? 'writing' : sel ? sel.point ? 'go' : 'sel' : 'here', can = ed.value.trim() || prior.trim() || page.plan || W.hist.length;
  if (on === 'here' && !can) { if (bar.dataset.key !== 'mouth') { bar.hidden = false; bar.dataset.key = 'mouth'; bar.dataset.on = 'mouth'; bar.innerHTML = `<div class="asks slim">${mouth ? mic('ed') + '<span class="soft barline">Speak or type your first line</span>' : ''}${kinds().some(k => k.id === 'go') ? bt('Have the model begin', 'goFrom') : ''}${bt('Bring in a file', 'bringIn')}</div>`; } return; }
  const key = [on, W.shown.map(x => x.id).join(), !!set.web, W.tray, W.mood, h && [h.id, h.shown, h.out, h.failed, l.length], near && near.id, !!W.hist.length, !!W.fut.length, W.now && W.now.r && W.now.r.wait, JSON.stringify(W.dirs), set.writeLen, W.open, W.ways, W.kinds, matchKey(), on === 'sel' || on === 'go' ? JSON.stringify([set.senses, W.style, W.mood]) : ''].join('|');
  roomSoon(); if (bar.dataset.key === key && !bar.hidden) return; const own = $('own') ? $('own').value : '', how = $('ownStyle') ? $('ownStyle').value : null, was = document.activeElement && document.activeElement.id, slide = bar.querySelector('.asks') ? bar.querySelector('.asks').scrollLeft : 0, same = bar.dataset.on === on;
  bar.hidden = false; bar.dataset.key = key; bar.dataset.on = on;
  const row = (ph, id, go) => `<div class="sayrow"><textarea id="own" rows="1" placeholder="${ph}" aria-label="${ph}"></textarea>${mic('own')}${go || ''}</div>${withHtml()}<div class="chips" id="barMore" style="margin:2px 0 -8px"${W.kinds ? '' : ' hidden'}><button class="chip" data-do="match" id="cSam">${esc(matchLine())}</button><button class="chip" data-do="pickModels">${esc(modelLine())}</button><button class="chip" data-do="goes">What goes with this</button><button class="chip" data-do="opening">${esc(openWord())}</button><button class="chip" data-do="showIt">Show it something</button>${engine() && sel && sel.b > sel.a ? '<button class="chip" data-do="readSel">Hear it</button>' : ''}</div>`;
  if (on === 'writing') bar.innerHTML = `<div class="asks slim"><p class="soft wait barline" style="margin:0;flex:1;align-self:center">${esc(W.now.r && W.now.r.wait || 'Writing with ' + Models.nameOf(W.now.m))}</p>${bt('Stop', 'stopWrite', '', 'main')}</div>`;
  else if (on === 'here') bar.innerHTML = withHtml() + restBar(at);
  else if (on === 'go') bar.innerHTML = `${lens()}${W.tray === 'mood' ? moodHtml() : ''}${row('What happens next? (optional)')}<div class="asks" style="margin-top:12px;padding-bottom:0">${bt('Write it on the page', 'writeSaid')}${bt('See versions first', 'ask', 'data-k="go"', 'quiet')}${bt(W.mood ? 'Mood: ' + esc(W.mood) : 'Mood', 'tray', `data-tray="mood" aria-expanded="${W.tray === 'mood'}"`, 'quiet')}${bt('More', 'allKinds', `aria-expanded="${!!W.kinds}"`, 'quiet')}${bt('Never mind', 'noSel', '', 'quiet')}</div>`;
  else bar.innerHTML = `<div class="asks">${markFirst().map((k, i) => bt(esc(k.name), k.id === 'describe' ? 'tray' : k.id === 'restyle' ? 'tray' : 'ask', `data-k="${esc(k.id)}"${k.id === 'describe' ? ` data-tray="senses" aria-expanded="${W.tray === 'senses'}"` : k.id === 'restyle' ? ` data-tray="style" aria-expanded="${W.tray === 'style'}"` : ''}${i > 3 && !W.kinds ? ' hidden' : ''}`)).join('')}${bt(W.kinds ? 'Fewer' : 'More', 'allKinds', `aria-expanded="${!!W.kinds}"`, 'quiet')}</div>${W.tray === 'senses' ? sensesHtml() + `<div class="bs tight">${bt('Describe it', 'ask', 'data-k="describe"', 'b p')}</div>` : W.tray === 'style' ? styleHtml() : ''}` + row('Or ask in your own words', 'own', `<button class="ic go" data-do="ask" data-k="own" aria-label="Ask">${I('up')}</button>`);
  if (same && own && $('own')) $('own').value = own; if (W.fill != null && $('own')) { $('own').value = W.fill; W.fill = null; } if (how != null && $('ownStyle')) $('ownStyle').value = how; if (same && was && was !== 'ed' && $(was) && $(was).focus && bar.contains($(was))) $(was).focus();
  const a = bar.querySelector('.asks'); if (a && same) a.scrollLeft = slide;
  if ($('ownMood')) $('ownMood').onchange = e => { W.mood = e.target.value.trim(); drawBar(); };
}

// ── where next: three directions ──
async function next3() {
  if (W.dirs && W.dirs.wait) return; const ms = chosen(); if (!ms.length) return setup('Before the first ask, the studio needs a way to reach a model.');
  const k = kinds().find(x => x.id === 'next3') || Ask.KINDS.find(x => x.id === 'next3'), at = spot(), p = page, own = $('own') ? $('own').value.trim() : '', old = W.dirs && W.dirs.list; if (!(await save())) return; const now = Date.now(), d = W.dirs = { wait: true };
  const n = { id: Store.uid('a'), page: page.id, piece: piece.id, made: now, at: now, a: at, b: at, passage: '', now: '', ver: known, point: true, lead: leadAt(ed.value, at), turns: [] };
  const t = newTurn(n, k, [own, old ? 'You already gave me these, so go elsewhere:\n' + old.join('\n') : ''].filter(Boolean).join('\n\n'), { skip: { ...skip }, bring: { ...bring } }); asks.unshift(n); sel = null; freshBar(); let r = null;
  await begin(n, t, ms[0], { started: x => { r = x; } }); if (W.dirs !== d || page !== p) return;
  const l = Ask.options(r.text, 3); W.dirs = l.length ? { list: l, at, note: [r.error || cutLine(r), r.stay && r.stay.length ? staySum(r.stay) + ' stayed behind to make room. They\'re named under this ask in Answers.' : ''].filter(Boolean).join(' ') } : { error: r.error || 'Nothing came back. Try once more' }; freshBar();
}

// What the buttons here do. Added to the rest in app.js.
const WRITE_DO = {
  undo, redo, write: () => writeOn(), writeSaid: () => Ear.on() ? Ear.stop(() => DO.writeSaid()) : writeOn({ say: $('own') ? $('own').value : '', mood: $('ownMood') && $('ownMood').value.trim() || W.mood }), stopWrite: () => { const r = W.now && W.now.r, s = r && live.get(r.id); if (s) s.abort(); },
  tryWhole: el => tryAgain(asks.find(a => a.id === el.dataset.id), true), tryAgain: el => tryAgain(asks.find(a => a.id === el.dataset.id)), flipTry: el => flipTry(asks.find(a => a.id === el.dataset.id), +el.dataset.d), outTry: el => outTry(asks.find(a => a.id === el.dataset.id)), trySent: el => { const r = shownTry(asks.find(a => a.id === el.dataset.id)); if (r && r.sent) wasSent(r); },
  len: async el => { await keepSet({ writeLen: el.dataset.far }); drawBar(); }, tray: el => { W.tray = W.tray === el.dataset.tray ? '' : el.dataset.tray; drawBar(); }, noSel: () => { const a = sel ? sel.a : 0; sel = null; W.tray = ''; ed.setSelectionRange(a, a); under(); freshBar(); },
  mood: el => { W.mood = el.dataset.m; drawBar(); }, sense: async el => { const s = sensesOn(); s[el.dataset.s] = !s[el.dataset.s]; await keepSet({ senses: s }); drawBar(); },
  next3, noDirs: () => { W.dirs = null; drawBar(); }, takeDir: el => { const d = W.dirs, a = Math.min(d.at, ed.value.length); W.fill = d.list[+el.dataset.n]; sel = { a, b: a, point: true }; W.dirs = null; freshBar(); under(); const o = $('own'); if (o && !COARSE) o.focus(); }
};
function writeKeys(e) {
  const z = e.key && e.key.toLowerCase(); if (!(e.ctrlKey || e.metaKey) || e.altKey) return false;
  if (z === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return true; } if (z === 'y' || z === 'z' && e.shiftKey) { e.preventDefault(); redo(); return true; }
  if (e.key === 'Enter') { e.preventDefault(); writeOn(); return true; } return false;
}
