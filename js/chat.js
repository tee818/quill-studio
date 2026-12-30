// ── The chat beside the page ────────────────────────────────────────────────
// An open talk about the piece. It is told the page as it stands each time, so it never talks
// about yesterday's wording. Brainstorms and talking with a character are the same thing with
// another opening.
'use strict';
let chats = [], picked = null; const drafts = {}, scrolls = {};
try { Object.assign(drafts, JSON.parse(localStorage.getItem('writing-studio:drafts') || '{}')); } catch (_) {}
const chatPage = () => 'chat:' + piece.id;
const loadChats = async () => { chats = (await Store.by('asks', 'page', chatPage())).filter(a => !a.gone).sort((a, b) => b.at - a.at); chats.forEach(settle); };
const entryOf = id => Ask.shelf(piece, lib).entries.find(e => e.id === id);
const chatName = a => a.name || (a.room ? listed1(roomNames(a)) + ' in a room' + (a.room.moment ? ': ' + a.room.moment.slice(0, 60) : '') : a.as ? 'Talking with ' + ((entryOf(a.as) || {}).name || 'someone') : a.ideas ? 'Brainstorm' : 'Chat') + (a.turns[0] ? ': ' + (a.turns[0].say || '').slice(0, 60) : '');
function chatKind(a) {
  if (a.room) return roomKind(a, nextIn(a)); const k = id => kinds().find(x => x.id === id) || Ask.KINDS.find(x => x.id === id); if (a.ideas) return k('ideas'); if (!a.as) return k('chat');
  const e = entryOf(a.as), v = k('voice'); return { ...v, id: 'chat', as: true, name: '', text: v.text + (e ? '\n\nYou are ' + e.name + '. This is what is true of you:\n' + Ask.full(e) + (laterNow()[e.id] || []).map(x => '\n' + x).join('') : '') };
}
const optsOf = (r, t) => t.kind === 'ideas' ? Ask.lines(r.text) : Ask.options(r.text, t.many);
const recent = a => a.turns.filter(t => !t.hidden).map(t => t.say + '\n' + t.runs.map(r => r.text || '').join('\n')).join('\n');
const chatCtx = (a, t, m) => { const at = Math.min(sel ? sel.a : ed.selectionStart, ed.value.length); return ctx({ ...chatKind(a), on: 'talk' }, { a: at, b: at, text: ed.value, talk: recent(a) + '\n' + t.say + '\n' + (t.quote || ''), say: t.say, many: t.many, model: m, skip: a.skip || {}, bring: a.bring || {}, earlier: earlier.length ? earlier : undefined, back: set.back }); };
// What a model is given: the top is made fresh every time, then the talk itself, newest kept
function chatTalk(a, t, m, log = [], whole) {
  if (a.room) return roomTalk(a, t, m, log, whole);
  const c = Object.assign(chatCtx(a, t, m), { log }, whole && { whole: true }), out = Ask.messages(c), l = seenTurns(a), i = l.indexOf(t), talk = []; let prev = null;
  for (let n = 0; n <= i; n++) {
    const x = l[n], u = Ask.next({ ...c, kind: { ...c.kind, id: x.kind === 'ideas' ? 'ideas' : 'chat' }, say: (x.quote ? 'About this passage:\n"""\n' + x.quote + '\n"""\n\n' : '') + x.say, many: x.many, found: x.found, with: x.with, later: n > 0, senses: null, mood: '', felt: felt(prev) }, all(out)); talk.push(u);
    if (n < i) { const r = shownRun(x, m) || x.runs.filter(y => y.text).pop(); prev = r; talk.push({ role: 'assistant', content: r ? r.text : '(no answer came)' }); }
  }
  const { list, left } = Ask.turnsFor(talk, m, c.whole || (c.bring || {})['*']); if (left) log.push({ title: say1(left, 'older message') + ' of this chat', turns: left }); return [...out, ...list];
}
function newChat(o = {}) {
  const now = Date.now(), a = { id: Store.uid('a'), page: chatPage(), piece: piece.id, chat: true, made: now, at: now, a: 0, b: 0, passage: '', now: '', turns: [], ...o };
  const bare = !o.room && chats.find(c => !c.turns.length && !c.room && !!c.ideas === !!o.ideas && c.as === o.as); if (!bare) chats.unshift(a); openChat(bare || a); return bare || a;
}
function keepDraft() { if (!ask || editing) return; const k = ask.id; if (say.value) drafts[k] = say.value; else delete drafts[k]; try { localStorage.setItem('writing-studio:drafts', JSON.stringify(drafts)); } catch (_) {} }
// Every open talk keeps its own half-typed words and its own place
function showTalk(a) { if (ask) { keepDraft(); scrolls[ask.id] = $('talk').scrollTop; } if (editing) stopEdit(); ask = a; many = null; say.value = a && drafts[a.id] || ''; }
function openChat(a) { showTalk(a); if (a) editRow('pieces', piece, { chat: a.id }); W.chatTab = true; openPanel(); $('talk').scrollTop = a && scrolls[a.id] != null ? scrolls[a.id] : 1e9; under(); if (!COARSE && a) say.focus(); }
function chatPanel(stay) {
  if (ask.room) return roomPanel(stay);
  const a = ask, at = $('talk').scrollTop, l = seenTurns(a), old = a.turns.length - l.length, e = a.as && entryOf(a.as);
  const keep = a.ideas && (piece.keepers || []).filter(k => !k.gone).length;
  $('talk').innerHTML = (l.length ? `<button class="chatname" data-do="chatMore" data-id="${a.id}" title="Name it, or save a copy"><span>${esc(chatName(a))}</span>${I('pen')}</button>` : '') + chatWaysHtml(a) + (e ? `<div class="chatwho"><span class="face">${faceHtml(e.id)}</span><b>${esc(e.name)}</b></div>` : '') + (keep ? `<div class="bs" style="margin-top:0"><button class="b" data-do="keepers">What you've kept (${keep})</button></div>` : '') +
    (l.length ? l.map((t, i) => `<section class="turn" id="turn-${t.id}"><div class="mine"><p>${t.quote ? `<span class="about">${esc(t.quote.slice(0, 160))}${t.quote.length > 160 ? '…' : ''}</span>` : ''}${esc(t.say)}</p><button class="ic" data-do="copyMine" data-t="${t.id}" aria-label="Copy your words">${I('copy')}</button><button class="ic" data-do="editTurn" data-t="${t.id}" aria-label="Change your words and send again">${I('pen')}</button><button class="ic" data-do="branchChat" data-t="${t.id}" aria-label="Branch the chat from here" title="Branch the chat from here">${I('branch')}</button></div>${rideHtml(t)}${t.left && !t.runs.some(r => r.stay) ? `<p class="soft small">${say1(t.left, 'older message')} stayed behind to make room.</p>` : ''}${[...new Set(t.runs.map(r => r.model))].map(m => runHtml(t, m)).join('')}${i === l.length - 1 ? `<div class="acts"><button data-do="alsoTry" data-t="${t.id}">${I('plus')}Try this on another model</button></div>` : ''}</section>`).join('')
      : `<p class="soft">${a.as ? 'Ask them anything. They answer from their story bible entry and from the page as it stands.' : a.ideas ? 'Say what you need: names, turns, places, reasons, the worst thing that could happen. Keep the ones you like.' : 'Talk about what you\'re writing. The page you\'re on, the samples of your writing, your notes and your story bible go along each time. Highlight something first and it goes along too. If an answer has words you want, put them on the page. Select part of it to put in only that part.'}</p>`) +
    (old ? `<div class="acts"><button data-do="oldTurns">See ${say1(old, 'earlier turn')} from before you changed your words</button></div>` : '');
  $('talk').scrollTop = stay ? at : 1e9; composer();
}
const chatList = () => (chats.length ? chats.map(a => `<div class="row"><button class="name" data-do="openChat" data-id="${a.id}">${esc(chatName(a).slice(0, 110))}<small>${a.way ? 'A branch. ' : ''}${say1(seenTurns(a).length, 'turn')}, ${when(a.at)}</small></button><button class="ic" data-do="chatMore" data-id="${a.id}" aria-label="Name this chat, or save a copy">${I('pen')}</button><button class="ic" data-do="hideChat" data-id="${a.id}" aria-label="Put this chat away">${I('x')}</button></div>`).join('') : '<p class="soft">No chats about this document yet.</p>') + '<div class="bs"><button class="b p" data-do="newChat">New chat</button><button class="b" data-do="newIdeas">Brainstorm</button><button class="b" data-do="talkWith">Talk with a character</button><button class="b" data-do="castRoom">Characters in one room</button></div>';
// Words from a chat, onto the page: over the highlight, or where the cursor rests
async function chatPut(r, words) {
  if (W.now) return toast('Stop the writing first'); if (!(await save())) return; const was = sel && sel.b > sel.a ? { ...sel } : null, at = was ? was.a : spot(), end = was ? was.b : at, old = ed.value, put = was ? withPics(ed.value.slice(at, end), words) : joined({ point: true, a: at, b: at }, words), now = Date.now();
  const n = { id: Store.uid('a'), page: page.id, piece: piece.id, made: now, at: now, a: at, b: at, passage: old.slice(at, end), now: '', ver: known, point: true, write: true, lead: leadAt(old, at), turns: [], ink: [] };
  const done = setText(old.slice(0, at) + put + old.slice(end), 'From your chat with ' + r.name, at, end), i = put.indexOf(words); Object.assign(n, { a: at, b: at + put.length, now: put, ink: [[at + i, at + i + words.length]], moved: true }); asks.unshift(n); ed.setSelectionRange(n.b, n.b); r.used = [...new Set([...(r.used || []), words])];
  under(); await done; await save(); await Store.saveAsk(n); await Store.saveAsk(ask); chatPanel(true); toast('It\'s on your page', 'Undo', undo);
}
const pickedIn = el => { const o = el.closest('.opt'); return picked && o && o.contains(picked.node) && picked.text.trim().length > 1 ? picked.text.trim() : ''; };
document.addEventListener('selectionchange', () => { const s = getSelection(), n = s && s.anchorNode, p = n && (n.nodeType === 1 ? n : n.parentElement); if (p && p.closest && p.closest('#talk .words')) picked = s.isCollapsed ? null : { node: p, text: String(s) }; });

function keepersSheet() {
  const l = (piece.keepers || []).filter(k => !k.gone); sheet('What you\'ve kept', l.map(k => `<div class="row"><span class="name">${esc(k.text)}</span><button class="ic" data-c="${k.id}" aria-label="Copy it">${I('copy')}</button><button class="ic" data-rm="${k.id}" aria-label="Put it away">${I('x')}</button></div>`).join('') + `<label class="f" for="kpNew">Add one yourself</label><textarea class="in" id="kpNew" style="min-height:60px"></textarea><div class="bs"><button class="b" id="kpAdd">Keep it</button></div>` || '');
  const set1 = (id, o) => editRow('pieces', piece, p => ({ keepers: p.keepers.map(k => k.id === id ? { ...k, ...o, at: Date.now() } : k) })); $('kpAdd').onclick = async () => { for (const t of Ask.lines($('kpNew').value)) await keepIdea(t); keepersSheet(); };
  $('sheetBody').querySelectorAll('[data-c]').forEach(b => { b.onclick = () => copy(l.find(k => k.id === b.dataset.c).text); }); $('sheetBody').querySelectorAll('[data-rm]').forEach(b => { b.onclick = async () => { await set1(b.dataset.rm, { gone: Date.now() }); keepersSheet(); toast('Put away', 'Bring it back', async () => { await set1(b.dataset.rm, { gone: 0 }); keepersSheet(); }); }; });
}
const kept1 = t => (piece.keepers || []).find(k => k.text === t && !k.gone);
const keepIdea = text => editRow('pieces', piece, p => { const l = p.keepers || [], h = l.find(k => k.text === text); return { keepers: h ? l.map(k => k === h ? { ...k, gone: k.gone ? 0 : Date.now(), at: Date.now() } : k) : [...l, { id: Store.uid('k'), text, at: Date.now() }] }; });

// What goes with the next ask, or with this chat. Every part can be opened, and left out.
// The next ask as it stands, before it is sent
function nextAsk(m) {
  const find = id => kinds().find(x => x.id === id) || Ask.KINDS.find(x => x.id === id), own = $('own') ? $('own').value : '';
  const kid = sel ? sel.point ? 'write' : own.trim() ? 'own' : W.tray === 'senses' ? 'describe' : W.tray === 'style' ? 'restyle' : 'metaphor' : 'write', k = kid === 'write' ? { ...find('write'), text: find('write').text + ' ' + farWords(set.writeLen).text } : find(kid);
  const { style, ...rest } = shaping(kid), at = sel || { a: spot(), b: spot() };
  return ctx({ on: 'mark', ...k }, { with: W.shown, earlier, back: set.back, ...rest, ...(style && { lead: style }), mood: W.mood, a: at.a, b: at.b, say: own, model: m, bring, skip });
}
// Of the chosen models, what the one with the least room would leave behind
function stayNext(chat) {
  let worst = []; const size = l => l.reduce((s, x) => s + (x.left || 0) + (x.turns || 0), 0);
  for (const m of chosen()) {
    const log = []; if (chat) { const t = { id: '_', kind: 'own', name: '', words: '', say: say.value, many: 1, runs: [], with: W.shown }; chat.turns.push(t); try { talkFor(chat, t, m, log); } finally { chat.turns.pop(); } } else Ask.messages(Object.assign(nextAsk(m), { log }));
    const l = tidyStay(log); if (size(l) > size(worst)) worst = l;
  }
  return worst;
}
let roomT = 0;
function roomSoon() {
  clearTimeout(roomT); roomT = setTimeout(() => {
    if (!page) return; try {
      const c = $('cRoom'); if (c) { const l = ask && !$('composer').hidden && !W.now ? stayNext(ask) : []; c.hidden = !l.length; c.textContent = l.length ? staySum(l) + ' will stay behind to make room' : ''; }
      const g = document.querySelector('#askbar [data-do="goes"]'); if (g) { const l = stayNext(null); g.textContent = 'What goes with this' + (l.length ? ' (' + staySum(l) + ' stay behind)' : ''); }
    } catch (_) {}
  }, 350);
}
function roomSheet() {
  sheet('Room', `<p>Long pages, samples and story bible entries go in helpings, so an ask stays quick and doesn't cost much. Whatever stays behind is named under the answer.</p><label class="tick"><input class="sw" type="checkbox" id="rAll" ${set.whole ? 'checked' : ''}>Always send everything whole</label><p class="soft small">Then nothing you've switched on is shortened, and no older message of a chat stays behind. Each ask costs more. If one is more than a model can hold and we know its size, you're asked before anything is sent. Otherwise the model may turn it away, and says so.</p><div class="bs"><button class="b" data-do="goesHere">See what goes with the next one</button><button class="b" data-do="shelf">Samples and story bible</button></div>`);
  $('rAll').onchange = async () => { await keepSet({ whole: $('rAll').checked }); toast(set.whole ? 'Everything goes whole from now on' : 'Long ones go in helpings again'); roomSoon(); };
}
function goes(first) {
  const ms = chosen(); if (!ms.length) return setup(); let m = ms[0]; const chat = !first && ask && ask.chat ? ask : null;
  const no = chat ? (chat.skip = chat.skip || {}) : skip, yes = chat ? (chat.bring = chat.bring || {}) : bring, own = $('own') ? $('own').value : '', c = () => chat ? chatCtx(chat, { say: say.value, many: 1 }, m) : { ...nextAsk(m), say: own };
  const draw = () => {
    const p = Ask.parts(c()), on = p.filter(x => x.on), stay = Ask.stayed(p), line = x => `<details${x.under ? ' style="margin-left:20px"' : ''}><summary style="font-size:16px;color:inherit"><span style="flex:1">${esc(x.title)} <span class="soft small">${words(x.text)}${x.room ? ', stays behind to make room' : x.on && x.left ? ', and ' + x.left.toLocaleString() + ' more stay behind' : ''}${x.pinned ? ', always goes' : ''}</span></span>${x.fixed ? '' : `<input class="sw" type="checkbox" data-part="${esc(x.key)}" ${x.on ? 'checked' : ''} aria-label="Send ${esc(x.title)}">`}</summary>${x.on && x.left && !x.room ? `<div class="bs"><button class="b" data-whole="${esc(x.key)}">Send all of it</button></div>` : ''}<div class="sent">${esc(x.text)}</div></details>`, sk = p.filter(x => x.group === 'skill'), pr = p.filter(x => x.group === 'prompt');
    $('sheetBody').innerHTML = `<p>${chat ? 'This is what the chat is given each time you write, made fresh from the page as it stands. What you switch off stays off for this chat.' : 'This is everything the next ask carries. Switch a part off to leave it out this once.'}</p>${ms.length > 1 ? `<div class="bs">${ms.map(x => `<button class="b${x === m ? ' p' : ''}" data-m="${esc(x)}">${esc(Models.nameOf(x))}</button>`).join('')}</div>` : ''}<p class="soft small">${words(on.map(x => x.text).join(' '))} in all, going to ${esc(Models.nameOf(m))}. ${Models.small(m) ? 'It has a shorter memory, so long parts go in smaller helpings.' : ''}</p>${stay.length ? `<div class="stayall"><p><b>${staySum(stay)}</b> stay behind to make room.</p>${stayList(stay)}<div class="bs"><button class="b p" data-whole="*">${chat ? 'Send all of it in this chat' : 'Send all of it this time'}</button><button class="b" data-do="roomSheet">Always send everything</button></div></div>` : yes['*'] ? '<div class="stayall"><p>Everything goes whole ' + (chat ? 'in this chat' : 'this time') + '.</p><div class="bs"><button class="b" data-whole="-">Go back to helpings</button></div></div>' : set.whole ? '<p class="soft">Everything goes whole. <button class="b" data-do="roomSheet">Change that</button></p>' : ''}${pr.length ? `<h3>Your prompts</h3>${pr.map(line).join('')}<h3>The rest</h3>` : ''}${p.filter(x => x.group !== 'skill' && x.group !== 'prompt').map(line).join('')}${chat && W.shown.length ? `<p class="soft">With your next words: ${esc(W.shown.map(x => x.name).join(', '))}.</p>` : ''}${set.web ? '<p class="soft">It looks your words up on the web first. What it finds shows under your ask, and in What was sent.</p>' : ''}${sk.length ? `<h3>Your skills</h3><p class="soft small">${chat ? 'Switch one on for this chat.' : 'Switch one on for just this ask.'}</p>${sk.map(line).join('')}` : ''}${chat && seenTurns(chat).length ? `<p class="soft">Then the chat itself, ${say1(seenTurns(chat).length, 'turn')} so far.</p>` : ''}<div class="bs"><button class="b" data-do="shelf">Samples and story bible</button><button class="b" data-do="prompts">Your prompts</button><button class="b" data-do="skills">Your skills</button><button class="b" data-do="notes">Notes</button><button class="b" data-do="wording">How asks are worded</button></div>`;
  };
  sheet('What goes with this', '', { wide: true }); draw();
  $('sheetBody').onclick = e => {
    const b = e.target.closest('[data-m]'); if (b) { m = b.dataset.m; draw(); } const wh = e.target.closest('[data-whole]'); if (wh) { const k = wh.dataset.whole; if (k === '-') delete yes['*']; else yes[k] = true; if (chat) Store.saveAsk(chat); roomSoon(); draw(); return; } const key = e.target.dataset.part; if (!key) return; e.stopPropagation(); const skill = /^(k:|p:|guide$|f:rest$)/.test(key) || Ask.parts(c()).some(x => x.key === key && x.room);
    if (e.target.checked) { delete no[key]; if (skill) yes[key] = true; } else { no[key] = true; if (skill) delete yes[key]; } if (chat) Store.saveAsk(chat); const s = $('sheetBody').scrollTop, open = [...$('sheetBody').querySelectorAll('details')].map(d => d.open); setTimeout(() => { draw(); [...$('sheetBody').querySelectorAll('details')].forEach((d, i) => { d.open = !!open[i]; }); $('sheetBody').scrollTop = s; });
  };
}
const CHAT_DO = {
  chat: () => { if (app.dataset.panel === 'open' && W.chatTab && innerWidth > 760) return closePanel(); const a = ask && ask.chat && ask.piece === piece.id ? ask : chats.find(c => c.id === piece.chat) || chats[0]; if (a) openChat(a); else newChat(); },
  tabChat: () => { const a = chats.find(c => c.id === piece.chat) || chats[0]; if (a) openChat(a); else newChat(); }, tabAnswers: () => { showTalk(null); W.chatTab = false; drawPanel(); under(); },
  allChats: () => { showTalk(null); W.chatTab = true; drawPanel(); }, openChat: el => openChat(chats.find(a => a.id === el.dataset.id)), newChat: () => newChat(), newIdeas: () => newChat({ ideas: true }), keepers: keepersSheet,
  talkWith: () => { const l = Ask.shelf(piece, lib).entries; sheet('Talk with a character', l.length ? '<p class="soft">They answer from their story bible entry, in their own voice.</p>' + l.map(e => `<div class="row"><span class="face small1">${faceHtml(e.id)}</span><button class="name" data-e="${esc(e.id)}">${esc(e.name)}</button></div>`).join('') : '<p>Add someone to your story bible first. They speak from what\'s written there.</p><div class="bs"><button class="b p" data-do="shelf">Open the story bible</button></div>'); $('sheetBody').querySelectorAll('[data-e]').forEach(b => { b.onclick = () => { closeSheet(); newChat({ as: b.dataset.e }); }; }); },
  hideChat: async el => { const a = chats.find(x => x.id === el.dataset.id); a.gone = a.at = Date.now(); chats = chats.filter(x => x !== a); await Store.saveAsk(a); if (ask === a) showTalk(null); drawPanel(); toast('Put away', 'Bring it back', async () => { a.gone = 0; a.at = Date.now(); await Store.saveAsk(a); chats.unshift(a); drawPanel(); }); },
  keepIdea: async el => { const { t, r, words: w } = opt(el); await keepIdea(w); drawRun(ask, t, r.model); }, noQuote: () => { sel = null; const a = ed.selectionStart; ed.setSelectionRange(a, a); under(); freshBar(); composer(); }
};
