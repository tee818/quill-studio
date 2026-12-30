// ── The cast, and characters in one room ────────────────────────────────────
// The cast is a shelf of empty places for the author to fill. Each filled one belongs to
// a story bible entry, so nothing is written twice. In a room, two or more of them take
// turns, one ask to a turn, and never past the number of turns the author set.
'use strict';

const castAll = () => (lib.cast || []).filter(x => !x.gone && entryOf(x.entry)), castOf = id => castAll().find(x => x.entry === id);
const nameOf = id => (entryOf(id) || {}).name || ((lib.cast || []).find(x => x.entry === id) || {}).name || 'Someone';
const voiceFor = id => { const c = id && castOf(id); return c && c.fish && Models.key('fishKey') ? c.fish : ''; };
const SEATS = 4;
const CAST = [
  ['voice', 'How they talk', 'Lines they\'ve really said, word for word. A handful is plenty.'],
  ['want', 'What they want', 'What they\'d say they want, and what they\'d never say.'],
  ['wound', 'The wound they carry', 'What still hurts, and what they do so nobody sees it.']
];
const filled = c => [...CAST.filter(([k]) => (c[k] || '').trim()).map(([, n]) => n), ...(Object.values(c.feels || {}).some(Boolean) ? ['Feelings about the others'] : [])];

function castSheet() {
  const l = castAll(), empty = Math.max(1, (set.places || SEATS) - l.length);
  sheet('The cast', `<p>Places for the people in your work. Fill in as much or as little as you like. Each one joins your story bible.</p><div class="cast">${l.map(c => `<button class="slot" data-slot="${c.id}"><span class="face">${faceHtml(c.entry)}</span><b>${esc(nameOf(c.entry))}</b><small>${esc(filled(c).join(', ') || 'Only a name so far')}</small></button>`).join('')}${Array.from({ length: empty }, () => `<button class="slot empty" data-slot=""><span class="face">${I('plus')}</span><b>An empty place</b></button>`).join('')}</div><div class="bs"><button class="b" id="csM">Add another place</button><button class="b p" data-do="castRoom">Put characters in one room</button></div>`, { wide: true });
  $('csM').onclick = async () => { await keepSet({ places: l.length + empty + 1 }); castSheet(); };
  $('sheetBody').querySelectorAll('[data-slot]').forEach(b => { b.onclick = () => slotForm(l.find(c => c.id === b.dataset.slot)); });
}
const keepDrafts = () => { try { localStorage.setItem('writing-studio:drafts', JSON.stringify(drafts)); } catch (_) {} };
function slotForm(c, link) {
  const e = c ? entryOf(c.entry) : link && entryOf(link), read = !!e && /^(Bloodink|Made up)$/.test(e.from), key = 'slot:' + (c ? c.id : e ? e.id : 'new'), others = castAll().filter(x => x !== c), free = c || e ? [] : Ask.shelf(piece, lib).entries.filter(x => !castOf(x.id));
  let d = {}; try { d = JSON.parse(drafts[key] || '{}'); } catch (_) {} const has = Object.keys(d).length, v = (k, was) => esc(d[k] ?? was ?? ''), vs1 = fishVoices();
  const box = (id, name, hint, was, tall) => `<label class="f" for="sl-${id}">${esc(name)}</label><textarea class="in" id="sl-${id}" data-f="${esc(id)}" style="min-height:${tall || 84}px" placeholder="${esc(hint)}">${v(id, was)}</textarea>`;
  sheet(e ? e.name : 'An empty place', `${free.length ? `<label class="f" for="slL">Someone already in your story bible</label><select class="in" id="slL"><option value="">Someone new</option>${free.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select>` : ''}${e ? `<div class="bible"><button class="face" id="slF" aria-label="A face for ${esc(e.name)}">${faceHtml(e.id)}</button><p class="soft" style="flex:1">Tap the picture to give them a face.</p></div>` : ''}
   ${e ? '' : `<label class="f" for="sl-name">Name</label><input class="in" id="sl-name" data-f="name" value="${v('name')}">`}
   ${CAST.map(([k, n, h]) => box(k, n, h, c && c[k], k === 'voice' ? 140 : 84)).join('')}
   ${others.map(o => box('feel:' + o.entry, 'How they feel about ' + nameOf(o.entry), 'Optional', c && (c.feels || {})[o.entry], 60)).join('')}
   ${read ? `<label class="f">Anything else</label><div class="sent" style="font-family:var(--prose)">${esc(e.text)}</div><p class="soft small">${e.from === 'Bloodink' ? 'Read from Bloodink. Change it there.' : 'Made up for this preview.'}</p>` : box('text', 'Anything else', 'Looks, history, habits, what they don\'t know yet. This is their story bible entry.', e && e.text, 140)}
   <label class="f" for="slV">Their voice, for reading aloud</label><select class="in" id="slV"><option value="">The one you've picked for everything</option>${vs1.map((x, i) => `<option value="${esc(x.id)}"${c && c.fish === x.id ? ' selected' : ''}>Fish, ${esc(x.name || 'voice ' + (i + 1))}</option>`).join('')}</select>${Models.key('fishKey') ? '' : '<p class="soft small">A Fish voice speaks once your Fish key is in.</p>'}
   ${has ? '<p class="soft small">Some of this wasn\'t saved last time. It\'s been put back for you.</p>' : ''}<div class="bs"><button class="b p" id="slS">Save</button><button class="b" data-do="cast">Back to the cast</button>${c ? '<button class="b" id="slG">Take them out of the cast</button>' : ''}</div>
   ${c && (c.was || []).length ? `<details><summary>Earlier wordings (${c.was.length})</summary>${c.was.map(w => `<p class="soft small">${esc(when(w.at))}</p><div class="sent" style="font-family:var(--prose)">${esc([...CAST.filter(([k]) => w[k]).map(([k, n]) => n + ':\n' + w[k]), ...Object.entries(w.feels || {}).filter(([, t]) => t).map(([id, t]) => 'About ' + nameOf(id) + ':\n' + t)].join('\n\n'))}</div>`).join('')}</details>` : ''}`, { wide: true });
  const fields = () => [...$('sheetBody').querySelectorAll('[data-f]')], b = $('sheetBody');
  b.oninput = x => { if (!x.target.dataset.f || !fields().includes(x.target)) return; const o = {}; fields().forEach(f => { o[f.dataset.f] = f.value; }); drafts[key] = JSON.stringify(o); keepDrafts(); };
  if ($('slL')) $('slL').onchange = () => { if ($('slL').value) slotForm(null, $('slL').value); };
  const saveIt = async () => {
    const o = {}; fields().forEach(f => { o[f.dataset.f] = f.value.trim(); }); let id = e && e.id, name = e ? e.name : o.name; if (!name) { $('sl-name').focus(); toast('A name is all it needs'); return null; }
    if (!e) { await putLib('entries', null, { id: id = Store.uid('o'), on: true, aliases: [], kind: 'other', name, text: o.text }); id = (lib.entries.find(x => x.id === id) || lib.entries[lib.entries.length - 1]).id; } else if (!read && o.text !== (e.text || '')) await putLib('entries', lib.entries.find(x => x.id === id), { text: o.text });
    const feels = { ...((c && c.feels) || {}) }; for (const k of Object.keys(o)) if (k.startsWith('feel:')) feels[k.slice(5)] = o[k]; const n = { entry: id, name, voice: o.voice, want: o.want, wound: o.wound, feels, fish: $('slV').value };
    lib = await keepKv('library', l => { const a = l.cast || [], h = c && a.find(x => x.id === c.id) || a.find(x => x.entry === id && x.gone), says = x => JSON.stringify([x.voice || '', x.want || '', x.wound || '', Object.entries(x.feels || {}).filter(([, t]) => t).sort()]), m = { ...(h || { id: Store.uid('o'), made: Date.now() }), ...n, gone: 0, at: Date.now() }; if (h && says(h) !== says(m) && says(h) !== says({})) m.was = [{ voice: h.voice, want: h.want, wound: h.wound, feels: h.feels, at: h.at }, ...(h.was || [])]; return { ...l, cast: h ? a.map(x => x === h ? m : x) : [...a, m] }; });
    delete drafts[key]; keepDrafts(); return id;
  };
  $('slS').onclick = async () => { const id = await saveIt(); if (id) { castSheet(); toast(nameOf(id) + ' is in the cast'); } };
  if ($('slF')) $('slF').onclick = async () => { const id = await saveIt(), f = (lib.faces || {})[id]; pickPic('A face for ' + nameOf(id), async p => { await setFace(id, p); slotForm(castOf(id)); }, f && f.id); };
  if ($('slG')) $('slG').onclick = async () => { await putLib('cast', c, { gone: Date.now() }); castSheet(); toast('Out of the cast. Their story bible entry stays', 'Bring them back', async () => { await putLib('cast', c, { gone: 0 }); castSheet(); }); };
}

// ── the room ──
const rooms = new Map();          // rooms with turns still to come
const roomNames = a => a.room.who.map(nameOf), listed1 = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
const spoke = a => seenTurns(a).filter(t => t.who), nextIn = a => { const l = a.room.who, t = spoke(a).pop(); return l[(l.indexOf(t ? t.who : '') + 1) % l.length]; };
const roomLimit = a => Math.max(1, Math.min(40, +a.room.limit || 4));
const whoText = id => { const e = entryOf(id); return e ? [Ask.full(e), ...(laterNow()[id] || [])].filter(Boolean).join('\n') : ''; };
const roomKind = (a, who) => { const k = kinds().find(x => x.id === 'room') || Ask.KINDS.find(x => x.id === 'room'), t = whoText(who); return { ...k, id: 'chat', as: true, name: nameOf(who), text: k.text + '\n\nIn the room: ' + listed1(roomNames(a)) + '.\n\nYou are ' + nameOf(who) + '.' + (t ? ' This is what is true of you:\n' + t : '') }; };
const lineOf = (x, m) => { if (x.dir) return '[A direction from the author: ' + x.say + ']'; if (x.mine) return nameOf(x.who) + ': ' + x.say; const r = shownRun(x, m) || x.runs.filter(y => y.text).pop(); return r && r.text ? nameOf(x.who) + ': ' + r.text : ''; };
// What one speaker is given: who they are, the page, the moment, and everything said so far
function roomTalk(a, t, m, log = [], whole) {
  const l = seenTurns(a), all1 = l.slice(0, l.indexOf(t)).map(x => lineOf(x, m)).filter(Boolean), me = nameOf(t.who), at = Math.min(ed.selectionStart, ed.value.length), bring = a.bring || {};
  let left = whole || bring['*'] ? Infinity : Models.small(m) ? 12000 : 48000; const said = []; for (let i = all1.length - 1; i >= 0; i--) { left -= all1[i].length; if (left < 0 && said.length) break; said.unshift(all1[i]); }
  const gone = all1.length - said.length; if (gone) log.push({ title: say1(gone, 'earlier line') + ' of this room', turns: gone });
  const moment = (a.room.moment || '').trim(), say = [moment && '[THE MOMENT]\n' + moment, said.length ? '[WHAT HAS BEEN SAID AND DONE SO FAR]\n' + said.join('\n\n') : 'Nobody has spoken yet.', 'Now ' + me + '. Give only ' + me + '\'s next turn.'].filter(Boolean).join('\n\n');
  const c = Object.assign(ctx({ ...roomKind(a, t.who), on: 'talk' }, { a: at, b: at, text: ed.value, talk: roomNames(a).join('\n') + '\n' + moment + '\n' + said.slice(-6).join('\n'), say, many: 1, model: m, skip: { ...(a.skip || {}), ['e:' + t.who]: true }, bring, plain: true, earlier: earlier.length ? earlier : undefined, back: set.back }), { log }, whole && { whole: true });
  const out = Ask.messages(c); return [...out, Ask.next({ ...c, found: t.found, with: t.with, later: false, senses: null, mood: '' }, all(out) + '\n--- ' + me)];
}
const safe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const roomClean = (t, text) => text.replace(new RegExp('^\\s*[*_"\\[]*' + safe(nameOf(t.who)) + '[*_\\]]*\\s*:[*_]*\\s*', 'i'), '');
const alsoSpoke = (a, t, text) => a.room.who.filter(id => id !== t.who && new RegExp('^\\s*[*_\\[]*' + safe(nameOf(id)) + '[*_\\]]*\\s*:', 'im').test(text)).map(nameOf);
async function roomStep(a, who) { const m = chosen()[0], t = newTurn(a, roomKind(a, who), '', { many: 1, open: takeOpen() }); t.kind = 'room'; t.who = who; const p = begin(a, t, m); drawPanel(); await p; return t; }
async function roomGo(a, n, who) {
  if (rooms.has(a.id)) { const g = rooms.get(a.id); g.left = Math.max(g.left, n || 1); return; } if (!chosen().length) return setup();
  const g = { left: n || roomLimit(a), stop: false }; rooms.set(a.id, g);
  try { while (g.left > 0 && !g.stop) {
    if (ask !== a || app.dataset.panel !== 'open') { toast('The room stopped when you left it. Nothing goes on without you there'); break; }
    const w = who || nextIn(a); who = null; g.left--; const t = await roomStep(a, w), r = t.runs[t.runs.length - 1]; if (!r || r.state !== 'done' || !r.text.trim()) break;
  } } finally { rooms.delete(a.id); if (ask === a) drawPanel(true); }
}
function roomStop() { const g = ask && rooms.get(ask.id); if (g) { g.stop = true; g.left = 0; } if (ask) ask.turns.forEach(t => t.runs.forEach(r => { const s = live.get(r.id); if (s) s.abort(); })); roomBar(); }
async function roomSay() {
  const a = ask, text = say.value.trim(), as = W.roomAs && a.room.who.includes(W.roomAs) ? W.roomAs : ''; if (!text) return roomGo(a);
  const t = { id: Store.uid('t'), at: Date.now(), kind: 'room', name: as ? nameOf(as) : '', words: '', say: text, many: 1, skip: {}, runs: [], ...(as ? { who: as, mine: true } : { dir: true }) }; a.turns.push(t); a.at = Date.now(); say.value = ''; keepDraft(); await Store.saveAsk(a); drawPanel(); await roomGo(a, 1);
}
function roomBar() {
  const el = $('roombar'), a = ask, on = !!(a && a.room); el.hidden = !on; $('composer').dataset.room = on ? 'on' : ''; if (!on) { if (el.innerHTML) { el.innerHTML = ''; say.placeholder = 'Say what to change, or ask for more'; } return; }
  const g = rooms.get(a.id), n = roomLimit(a), nx = nextIn(a), as = W.roomAs && a.room.who.includes(W.roomAs) ? W.roomAs : '', m = chosen()[0];
  el.innerHTML = `<div class="bs">${g ? `<button class="b p" data-do="roomStop">${I('stop')}Stop</button><span class="soft small">${g.left ? say1(g.left, 'more turn') + ' after this one' : 'This is the last one'}</span>` : `<button class="b p" data-do="roomGo">Let them talk, ${say1(n, 'turn')}</button><button class="ic" data-do="roomLess" aria-label="One turn fewer"${n < 2 ? ' disabled' : ''}>−</button><button class="ic" data-do="roomPlus" aria-label="One turn more"${n > 39 ? ' disabled' : ''}>+</button>`}</div>${g ? '' : `<div class="picks" role="group" aria-label="Who speaks next">${a.room.who.map(id => `<button class="b" data-do="roomOne" data-id="${esc(id)}" aria-pressed="${id === nx}">${esc(nameOf(id))}${id === nx ? ' is next' : ''}</button>`).join('')}</div>`}<select class="in" id="rAs" aria-label="Who your words are from"><option value="">Give a direction</option>${a.room.who.map(id => `<option value="${esc(id)}"${id === as ? ' selected' : ''}>Speak as ${esc(nameOf(id))}</option>`).join('')}</select><p class="soft small">Each turn is one ask${m ? ', to ' + esc(Models.nameOf(m)) + (chosen().length > 1 ? ' (the first one you\'ve chosen)' : '') : ''}. When you send something, the next one answers it.</p>`;
  $('rAs').onchange = () => { W.roomAs = $('rAs').value; roomBar(); say.focus(); }; say.placeholder = as ? 'What ' + nameOf(as) + ' says or does' : 'What happens next, or what to lean into';
}
function roomPanel(stay) {
  const a = ask, at = $('talk').scrollTop, l = seenTurns(a), acts = (t, x) => `<button class="ic" data-do="branchChat" data-t="${t.id}" aria-label="Branch the room from here" title="Branch the room from here">${I('branch')}</button>${x}`;
  const voice = t => { const r = t.runs.find(x => x.text), o = r && alsoSpoke(a, t, (shownRun(t, r.model) || r).text); return o && o.length && !t.runs.some(x => x.state === 'going') ? `<p class="soft small">This one spoke for ${esc(listed1(o))} too.</p>` : ''; };
  $('talk').innerHTML = `<button class="chatname" data-do="chatMore" data-id="${a.id}" title="Name it, or save a copy"><span>${esc(chatName(a))}</span>${I('pen')}</button>${chatWaysHtml(a)}<button class="moment" data-do="roomSet"><b>The moment</b><span>${esc(a.room.moment || 'Not set. Tap to say where they are and what just happened')}</span></button>` + l.map(t => t.dir ? `<section class="turn dir" id="turn-${t.id}"><div class="mine"><p><span class="about">Your direction</span>${esc(t.say)}</p>${acts(t, `<button class="ic" data-do="roomPen" data-t="${t.id}" aria-label="Change this">${I('pen')}</button>`)}</div></section>`
    : `<section class="turn" id="turn-${t.id}"><div class="speaker"><span class="face small1">${faceHtml(t.who)}</span><b>${esc(nameOf(t.who))}</b>${t.mine ? '<span class="soft small">by you</span>' : ''}${acts(t, t.mine ? `<button class="ic" data-do="roomPen" data-t="${t.id}" aria-label="Change this line">${I('pen')}</button>` : '')}</div>${t.mine ? `<p class="words">${ital(t.say)}</p><div class="acts"><button class="main" data-do="roomPut" data-t="${t.id}">Put it on the page</button></div>` : [...new Set(t.runs.map(r => r.model))].map(m => runHtml(t, m)).join('') + voice(t)}</section>`).join('');
  $('talk').scrollTop = stay ? at : 1e9; composer();
}
function roomForm(a) {
  const es = Ask.shelf(piece, lib).entries, cs = castAll().map(c => c.entry), on = new Set(a ? a.room.who : []), row = id => `<label class="row"><input type="checkbox" data-in="${esc(id)}"${on.has(id) ? ' checked' : ''}><span class="face small1">${faceHtml(id)}</span><span class="name">${esc(nameOf(id))}</span></label>`, rest = es.filter(e => !cs.includes(e.id)), d = drafts['room:' + (a ? a.id : 'new')];
  sheet(a ? 'This room' : 'Characters in one room', es.length < 2 ? '<p>A room needs at least two people. Fill two places in the cast, or add them to your story bible.</p><div class="bs"><button class="b p" data-do="cast">Open the cast</button></div>' : `<p>Pick two or more. They take turns, each speaking from their own story bible entry and only what they'd know.</p>${cs.map(row).join('')}${rest.length ? `${cs.length ? '<h3>Others in your story bible</h3>' : ''}${rest.map(e => row(e.id)).join('')}` : ''}<label class="f" for="rmM">The moment</label><textarea class="in" id="rmM" style="min-height:110px" placeholder="Where they are, and what has just happened">${esc(d ?? (a ? a.room.moment || '' : ''))}</textarea><label class="f" for="rmL">How many turns before they stop</label><input class="in" id="rmL" type="number" min="1" max="40" value="${a ? roomLimit(a) : 4}"><p class="soft small">Each turn is one ask to your model. They never go past this number by themselves, and you can stop them any time.</p><div class="bs"><button class="b p" id="rmS">${a ? 'Keep it like this' : 'Open the room'}</button></div>${a && (a.room.past || []).length ? `<details><summary>Earlier moments</summary>${a.room.past.map(x => `<p class="soft small">${esc(when(x.at))}</p><div class="sent">${esc(x.moment)}</div>`).join('')}</details>` : ''}`, { wide: true });
  if (!$('rmS')) return; const key = 'room:' + (a ? a.id : 'new'); $('rmM').oninput = () => { drafts[key] = $('rmM').value; keepDrafts(); };
  $('rmS').onclick = async () => {
    const who = [...$('sheetBody').querySelectorAll('[data-in]')].filter(x => x.checked).map(x => x.dataset.in), moment = $('rmM').value.trim(), limit = Math.max(1, Math.min(40, Math.round(+$('rmL').value) || 4)); if (who.length < 2) return toast('Pick at least two'); delete drafts[key]; keepDrafts(); closeSheet();
    if (!a) return newChat({ room: { who, moment, limit } }); const was = a.room; a.room = { ...was, who: [...was.who.filter(x => who.includes(x)), ...who.filter(x => !was.who.includes(x))], moment, limit, ...(was.moment && was.moment !== moment && { past: [{ moment: was.moment, at: Date.now() }, ...(was.past || [])] }) }; a.at = Date.now(); await Store.saveAsk(a); drawPanel(true);
  };
}
function roomPen(t) {
  sheet(t.dir ? 'Your direction' : nameOf(t.who) + '\'s line', `<textarea class="in" id="rpT" style="min-height:26vh;font-family:var(--prose)">${esc(t.say)}</textarea><div class="bs"><button class="b p" id="rpS">Save it</button></div>${(t.past || []).length ? `<h3>How it was before</h3>${t.past.map(x => `<div class="sent" style="font-family:var(--prose)">${esc(x.say)}</div>`).join('')}` : ''}<p class="soft small">What the others have already said stays as it is.</p>`); const a = ask; $('rpT').focus();
  $('rpS').onclick = async () => { const s = $('rpT').value.trim(); if (!s) return; if (s !== t.say) { t.past = [{ say: t.say, at: Date.now() }, ...(t.past || [])]; t.say = s; a.at = Date.now(); await Store.saveAsk(a); } closeSheet(); drawPanel(true); };
}
const limitBy = async d => { const a = ask; a.room.limit = Math.max(1, Math.min(40, roomLimit(a) + d)); a.at = Date.now(); roomBar(); await Store.saveAsk(a); };
const CAST_DO = {
  cast: () => castSheet(), castRoom: () => roomForm(), roomSet: () => roomForm(ask), roomGo: () => roomGo(ask), roomStop: () => roomStop(), roomLess: () => limitBy(-1), roomPlus: () => limitBy(1),
  roomOne: el => roomGo(ask, 1, el.dataset.id), roomPen: el => roomPen(turnOf(el)), roomPut: el => { const t = turnOf(el); return chatPut(t, pickedIn(el) || t.say); }
};
