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
async function addSamples(list) { for (const g of list) lib = await keepKv('library', l => ({ ...l, samples: [...(l.samples || []), { id: Store.uid('o'), on: true, aliases: [], kind: 'other', name: g.name, text: g.text, at: Date.now() }] })); }
function matchSheet() {
  const s = Ask.shelf(piece, lib), here = !Home.on, on = s.samples.filter(x => x.on), at = $('veil').hidden || $('sheetBody').dataset.at !== 'match' ? 0 : $('sheetBody').scrollTop, room = set.styleRoom || Lend.now.styleRoom || 24000, about = n => (Math.round(n / 600) * 100).toLocaleString();
  const goes = () => { const all = on.reduce((n, x) => n + x.text.trim().length, 0), w = words(on.map(x => x.text).join('\n')); return all <= room ? `All ${w} go with each ask.` : `About ${about(room)} of ${w} go with each ask.`; };
  sheet('Samples of your writing', `<p>${here ? `Your own finished pages. <b>${esc(docName(piece))}</b> is written in the voice of the ones switched on here, whether the model writes on, rewrites or talks with you.` : 'Put your own finished pages in here. The model writes in their voice, in every document. Inside a document you choose which ones it follows.'}</p>
   <div class="bs"><button class="b p" id="shFile">Put in a file</button><button class="b" id="shAddS">Paste some writing</button>${here && ed.value.trim() ? '<button class="b" id="shPage">Use this page</button>' : ''}</div>
   ${here ? `<p class="now1" role="status">${on.length ? `Right now the voice is ${on.length === 1 ? `<b>${esc(on[0].name)}</b>` : `<b>${on.length} samples</b> together`}. ${goes()}` : 'No sample is on right now, so the model has no writing of yours to follow.'}</p>` : ''}
   <h3>Your pages</h3>${s.samples.map(x => `<div class="row"><button class="name" data-view="${esc(x.id)}">${esc(x.name)}<small>${words(x.text)}, ${esc(x.from)}</small></button>${here ? `<input class="sw" type="checkbox" data-use="${esc(x.id)}" ${x.on ? 'checked' : ''} aria-label="Write this document in the voice of ${esc(x.name)}">` : ''}</div>`).join('') || '<p class="soft">None yet. Finished pages you love work best.</p>'}
   <label class="f" for="shRoom">How much of your pages goes with each ask</label><select class="in" id="shRoom">${[...new Set([12000, 24000, 60000, 120000, Lend.now.styleRoom || 24000, set.styleRoom || 24000])].sort((x, y) => x - y).map(n => `<option value="${n}"${n === room ? ' selected' : ''}>Up to about ${about(n)} words</option>`).join('')}</select><p class="soft small">The more of your writing a model reads, the closer it can sound, and each ask costs a little more. Every page that's on gets a share.</p>
   <p class="soft small">${Lend.now.here ? 'The ones from Bloodink are read from Bloodink. Change them there and they change here.' : DEMO ? 'Bloodink isn\'t in reach of this preview. These are made up.' : 'Bloodink\'s pages aren\'t in reach here.'} All of it stays in this browser and goes only to the model you ask.</p><div class="bs"><button class="b" id="shCopy">Bring in a copy from Bloodink</button></div>`, { wide: true });
  const b = $('sheetBody'); b.dataset.at = 'match'; b.scrollTop = at; drawMatch();
  b.querySelectorAll('[data-use]').forEach(x => { x.onchange = async () => { await editRow('pieces', piece, p => ({ use: { ...(p.use || {}), [x.dataset.use]: x.checked } })); matchSheet(); freshBar(); }; });
  b.querySelectorAll('[data-view]').forEach(e => { e.onclick = () => { const x = s.samples.find(y => y.id === e.dataset.view); if (x.from === 'Bloodink' || x.from === 'Made up') { sheet(x.name, `<div class="sent" style="font-family:var(--prose)">${esc(x.text)}</div><div class="bs"><button class="b" id="shBack">Back to the list</button></div>`, { wide: true }); $('shBack').onclick = matchSheet; } else form(false, x); }; });
  $('shAddS').onclick = () => form(false);
  const added = n => { matchSheet(); freshBar(); if (Home.on) drawHome(); toast(say1(n, 'sample') + ' added'); };
  $('shFile').onclick = async () => { const r = await Open.many(await pick(Open.KINDS, true)), got = r.got.map(g => ({ name: g.name, text: g.text })).filter(g => g.text.trim()); if (got.length) { await addSamples(got); added(got.length); } sayNotes(r.notes); };
  if ($('shPage')) $('shPage').onclick = async () => { await addSamples([{ name: [docName(piece), page.title].filter((x, i, l) => x && l.indexOf(x) === i).join(', '), text: noPics(ed.value) }]); added(1); };
  $('shRoom').onchange = async () => { await keepSet({ styleRoom: +$('shRoom').value }); matchSheet(); }; $('shCopy').onclick = () => bloodCopy(matchSheet);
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
