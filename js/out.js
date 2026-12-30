// ── Everything out, in one file, and back in ────────────────────────────────
// Export all makes one zip: pieces as Word files, everything else as plain text a
// person can read, the pictures as pictures, and one file that lets the studio put
// it all back. It is made here in the browser and handed to the author. Nothing is sent.
'use strict';
const BACK = 'For the studio, to bring it all back in.json', ZIP = 'application/zip';
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

// Names a computer and a phone will both take, and never the same one twice in a folder
const cleanName = (s, max = 60) => { const t = [...noPics(s).replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, max).join('').replace(/^[. ]+|[. ]+$/g, ''); return /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(t) ? t + ' (named so)' : t || 'Untitled'; };
function folder() {
  const files = [], had = new Set();
  const put = (dir, name, ext, data) => { let n = cleanName(name), k = 2; const at = m => dir + m + ext; while (had.has(at(n).toLowerCase())) n = cleanName(name) + ' (' + k++ + ')'; had.add(at(n).toLowerCase()); files.push([at(n), data]); return at(n); };
  return { files, put };
}
const bytesOf = d => { const m = /^data:([^;,]*);base64,/.exec(d || ''); if (!m) return null; const b = atob(d.slice(m[0].length)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return { head: m[0], kind: m[1], u }; };
const base64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x6000) s += String.fromCharCode(...u.subarray(i, i + 0x6000)); return btoa(s); };
const extOf = kind => '.' + (kind.split('/')[1] || 'img').replace('jpeg', 'jpg').replace('svg+xml', 'svg').replace(/[^a-z0-9]/gi, '');

// A whole copy, with the half-written chat messages that wait outside the database
async function wholeCopy() { keepDraft(); return { ...await Store.copyOut(), drafts: { ...drafts } }; }

async function buildExport(tell = () => {}) {
  await save(); const c = await wholeCopy(), { files, put } = folder(), n = {}, add = (k, x = 1) => { n[k] = (n[k] || 0) + x; }, not = [], live1 = x => !x.gone;
  const texts = new Map(c.versions.map(v => [v.id, v.text])), textOf = p => texts.get(p.head) || '', lib1 = c.kv.find(k => k.id === 'library') || {}, word1 = c.kv.find(k => k.id === 'wording') || {}, P = new Map(c.pieces.map(p => [p.id, p])), G = new Map(c.pages.map(p => [p.id, p]));
  const away1 = x => x.gone ? 'Put away/' : '', note = x => (x && x.text || '').trim(), names = new Map(c.pictures.map(x => [x.id, x]));
  const order = l => l.sort((a, b) => (a.order || 0) - (b.order || 0)), breath = () => new Promise(r => setTimeout(r));
  // the pieces, as Word files
  let lost = 0; const pieceDir = new Map(), had = new Set();
  for (const p of c.pieces) {
    let nm = cleanName(docName(p)), k = 2; while (had.has(nm.toLowerCase())) nm = cleanName(docName(p)) + ' (' + k++ + ')'; had.add(nm.toLowerCase()); pieceDir.set(p.id, nm);
    tell('Making Word files: ' + docName(p)); await breath();
    const own = c.pages.filter(g => g.piece === p.id), main = new Set(standing(own.filter(live1))), sets = p.gone ? [[own, 'Put away/Pieces/', nm]] : [[own.filter(x => main.has(x)), 'Pieces/', nm], [own.filter(x => live1(x) && !main.has(x)), 'Other branches/', nm + ', other branches'], [own.filter(x => x.gone), 'Put away/Pieces/', nm + ', pages put away']];
    for (const [l, dir, name] of sets) if (l.length) {
      const g = order(l).map(x => ({ title: x.title + (dir !== 'Pieces/' && x.way && x.way.name ? ' (' + x.way.name + ')' : ''), level: x.level, text: textOf(x) })), pics = await picsOut(g.map(x => x.text), p); lost += pics.lost;
      put(dir, name, '.docx', Word.write(docName(p), g, pics)); if (dir === 'Pieces/') { add('pieces'); add('pages', l.length); } else if (dir === 'Other branches/') add('ways', l.length); else add('away');
    }
    const about = [], sec = (h, t) => { if (t && t.trim()) about.push(h + '\n\n' + t.trim()); };
    sec('Always true for this piece', note(p.notes)); sec('Words to stay away from in this piece', note(p.avoid)); sec('Ideas you kept', (p.keepers || []).filter(live1).map(x => '- ' + x.text).join('\n')); sec('Words on the mood board', (p.mood || []).filter(x => !x.gone && x.text).map(x => '- ' + x.text).join('\n'));
    for (const g of order(own)) { const t = g.title || 'Untitled'; sec('Note on ' + t, note(g.notes)); sec('A nudge on ' + t, note(g.steer)); sec('What happens in ' + t, note(g.gist)); sec('The plan of ' + t, [note(g.plan && g.plan.notes), ...((g.plan && g.plan.scenes) || []).filter(live1).map((s, i) => `${i + 1}. ${s.text}${s.done ? ' (on the page)' : ''}`)].filter(Boolean).join('\n')); }
    if (about.length) { put(away1(p) + 'Notes and plans/', nm, '.txt', nm + '\n\n' + about.join('\n\n\n') + '\n'); add('notes'); }
  }
  // chats, and the answers kept beside each page
  tell('Writing out your chats and answers'); await breath();
  const docs = new Set(), byPage = new Map();
  for (const a of c.asks.filter(x => x.turns && (x.turns.length || x.room && x.room.moment)).sort((x, y) => (x.made || 0) - (y.made || 0))) {
    const g = G.get(a.page), p = P.get(a.piece || (g && g.piece)), pn = p ? pieceDir.get(p.id) : 'No piece', off = a.gone || !p || p.gone || !a.chat && (!g || g.gone);
    for (const t of a.turns) for (const x of t.with || []) if (x.text && !docs.has(x.text)) { docs.add(x.text); put('What you showed a model/', x.name || 'A document', '.txt', x.text); add('shown'); }
    if (a.chat) { put((off ? 'Put away/' : '') + 'Chats/' + pn + '/', chatName(a), '.txt', chatText(a)); add(off ? 'away' : 'chats'); }
    else { const k = (off ? 'Put away/' : '') + 'Answers/' + pn + '/|' + (g ? g.id : ''); if (!byPage.has(k)) byPage.set(k, []); byPage.get(k).push(chatText(a, a.point ? 'Carrying on after: …' + noPics(a.lead || '').slice(-200).trim() : 'Asked about: ' + noPics(a.passage || 'the page'))); add(off ? 'away' : 'answers'); }
  }
  for (const [k, l] of byPage) { const [dir, id] = k.split('|'); put(dir, (G.get(id) || {}).title || 'A page with no name', '.txt', l.join('\n\n==========\n\n')); }
  // samples, story bible, styles, skills, prompts, notes, wording. What Bloodink lends is copied out too, and said to be Bloodink's
  const B = Lend.now, mine = (l, from) => (l || []).map(x => ({ ...x, lent: from ? x.from : '' })), one = (dir, x, body, key) => { put(away1(x) + dir, x.name + (x.lent === 'Bloodink' ? ', from Bloodink' : ''), '.txt', body.trim() + '\n'); add(x.gone ? 'away' : key); };
  const lentToo = (own, lent) => { const s = new Set((lent || []).map(x => x.id)); return [...mine(lent, 1), ...mine(own).filter(x => !s.has(x.id))]; };
  for (const x of lentToo(lib1.samples, B.samples)) one('Samples of your writing/', x, x.text, 'samples');
  for (const x of lentToo(lib1.entries, B.entries)) { const later = (lib1.later || []).filter(y => y.entry === x.id && !y.gone).map(y => `From ${(G.get(y.page) || {}).title || 'a page'} on: ${y.text}`); one('Story bible/', x, [x.name + (x.kind ? ` (${x.kind})` : ''), (x.aliases || []).length && 'Also called: ' + x.aliases.join(', '), note((lib1.triggers || {})[x.id]) && 'Also brought along by: ' + note(lib1.triggers[x.id]), x.text, later.length && 'What changes as the story goes\n\n' + later.join('\n')].filter(Boolean).join('\n\n'), 'entries'); }
  { const called = id => ([...(lib1.entries || []), ...(B.entries || [])].find(e => e.id === id) || {}).name; for (const x of lib1.cast || []) { const nm = called(x.entry) || x.name || 'Someone', v = fishVoices().find(y => y.id === x.fish); one('The cast/', { ...x, name: nm }, [nm, Ask.castWords({ id: x.entry, name: nm }, { ...lib1, cast: (lib1.cast || []).map(y => y === x ? { ...y, gone: 0 } : y) }), v && 'Read aloud by: Fish, ' + (v.name || 'a voice of yours'), 'The rest about them is in the Story bible folder.'].filter(Boolean).join('\n\n'), 'cast'); } }
  for (const x of lib1.setups || []) one('Saved setups/', x, x.name + '\n\n' + setupSays(x), 'setups');
  for (const x of lib1.styles || []) one('Styles you described/', x, [x.text, x.example && 'A short example of it\n\n' + x.example].filter(Boolean).join('\n\n'), 'styles');
  for (const x of lib1.skills || []) one('Skills/', x, [x.when && 'When it\'s for: ' + x.when, x.text, ...(x.pages || []).map(g => '==========\n' + g.name + '\n\n' + g.text)].filter(Boolean).join('\n\n'), 'skills');
  for (const x of lib1.prompts || []) one('Prompts/', x, x.text, 'prompts');
  { const l = [['Notes about style', note(lib1.notes)], ['Notes about style, from Bloodink', (B.notes || '').trim()], ['Words to stay away from everywhere', note(lib1.avoid)]].filter(x => x[1]); if (l.length) { put('Notes and plans/', 'For every piece', '.txt', l.map(x => x.join('\n\n')).join('\n\n\n') + '\n'); add('notes'); } }
  { const g = word1.guide && word1.guide.at ? note(word1.guide) : '', l = [g && 'How to write for me\n\n' + g, ...(word1.kinds || []).filter(live1).map(k => `The button "${k.name}"\n\n${k.text || ''}`)].filter(Boolean); if (l.length) { put('', 'How your asks are worded', '.txt', l.join('\n\n\n') + '\n'); add('wording'); } }
  // pictures, as the best copy kept here. The file for the studio points at them, so none is in twice
  const about = []; let k = 0; const rows = [];
  for (const f of c.picfiles) {
    if (!(k++ % 5)) { tell(`Adding your pictures: ${k} of ${c.picfiles.length}`); await breath(); }
    const x = names.get(f.id) || {}, big = f.orig ? 'orig' : 'show', d = bytesOf(f[big]);
    if (!d || base64(d.u) !== f[big].slice(d.head.length)) { rows.push(f); not.push(`The picture "${nameShot(x)}" couldn't be made into a file of its own. It's still in the file for the studio.`); continue; }
    const at = put(away1(x) + 'Pictures/', nameShot(x), extOf(d.kind), d.u); rows.push({ ...f, [big]: '', beside: { at, head: d.head, big } }); add(x.gone ? 'away' : 'pictures');
    about.push([at, x.prompt && 'Made from: ' + x.prompt, x.modelName || x.model ? 'Made by: ' + (x.modelName || x.model) : '', x.shrunk && 'Kept a little smaller than the original, to save room'].filter(Boolean).join('\n'));
  }
  if (about.length) put('Pictures/', 'About these pictures', '.txt', about.join('\n\n') + '\n');
  if (lost) not.push(`${say1(lost, 'picture')} couldn't be set into the Word files. ${lost === 1 ? 'It\'s' : 'They\'re'} in the Pictures folder.`);
  if (live.size) not.push('An answer is still being written, so only the part that has arrived is in here.');
  tell('Closing the file'); await breath();
  const counts = [['pieces', 'piece', 'pieces', 'as Word files'], ['pages', 'page', 'pages', 'inside them'], ['ways', 'other branch of a page', 'other branches of your pages', 'in a folder of their own'], ['chats', 'chat'], ['answers', 'ask on a page', 'asks on your pages', 'with every answer'], ['notes', 'file of notes and plans', 'files of notes and plans'], ['samples', 'sample of your writing', 'samples of your writing'], ['entries', 'story bible entry', 'story bible entries'], ['cast', 'person in the cast', 'people in the cast'], ['setups', 'saved setup'], ['styles', 'style you described', 'styles you described'], ['skills', 'skill'], ['prompts', 'prompt'], ['wording', 'file with how your asks are worded'], ['shown', 'document you showed a model', 'documents you showed a model'], ['pictures', 'picture'], ['away', 'thing you put away', 'things you put away', 'in a folder of their own']].filter(x => n[x[0]]).map(([id, a, b, more]) => say1(n[id], a, b) + (more ? ', ' + more : ''));
  const only = ['Earlier versions of your pages, your earlier notes and wordings, the thinking a model showed, exactly what was sent with each ask, half-written chat messages, and your looks and settings are in the file for the studio. They come back when you bring this in.', 'Covers, backdrops, mood boards and pictures at the top of a page are in the Pictures folder. The Word files hold the pictures that sit inside the text.'];
  const out = ['Your keys. They stay in this browser, so you\'d type them again on another device.', ...(B.here ? ['What lives in Bloodink itself: its chats, its journal, its kept 4o moments, and any of its prompts you haven\'t taken in here. Its samples, story bible and style notes are in here to read, but bringing this file in doesn\'t put them back into Bloodink.'] : []), ...not];
  files.unshift(['Read me first.txt', `Everything from Quill Studio, saved ${new Date().toLocaleString()}\n\nWhat's in here\n\n${counts.map(x => '- ' + x).join('\n')}\n\nHow to open it\n\nThe Word files open in Word, Google Docs and most writing apps. The .txt files open anywhere.\n\nTo put it all back into the studio, keep this whole zip as it is. In the studio choose "Take it out, or save a copy", then "Bring a copy in", and pick the zip. It only adds.\n\nOnly in the file for the studio\n\n${only.map(x => '- ' + x).join('\n')}\n\nNot in here\n\n${out.map(x => '- ' + x).join('\n')}\n`]);
  files.push([BACK, JSON.stringify({ ...c, picfiles: rows, picturesBeside: rows.some(r => r.beside) || undefined })]);
  return { blob: new Blob(Word.zipParts(files), { type: ZIP }), name: 'quill-studio-' + today() + '.zip', counts, only, out, files: files.length };
}

let packing = null;
async function exportAll() {
  if (packing) return toast('It\'s still being put together');
  sheet('Export all', '<p id="exNow" role="status">Gathering everything</p><p class="soft">It\'s made here, on this device. Nothing is sent anywhere.</p>');
  let r; try { packing = buildExport(t => { if ($('exNow')) $('exNow').textContent = t; }); r = await packing; } catch (e) { console.error(e); if ($('exNow')) $('exNow').textContent = 'The file couldn\'t be made, and nothing was changed. ' + (e.message || ''); else toast('The export couldn\'t be made'); return; } finally { packing = null; }
  const size = r.blob.size > 1e6 ? (r.blob.size / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(r.blob.size / 1000)) + ' KB', file = typeof File === 'function' ? new File([r.blob], r.name, { type: ZIP }) : null;
  let can = false; try { can = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (_) {}
  const list = l => `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  sheet('Export all', `<p id="exNow" role="status">${esc(r.name)}, ${size}.</p><div class="bs"><button class="b p" id="exSave">Save the file</button>${can ? '<button class="b" id="exShare">Share it</button>' : ''}</div><p class="soft">${can ? 'Share hands it to another app, such as your cloud drive.' : 'To keep it in a cloud drive, save it first, then open the drive\'s own app or site, choose upload, and pick it from your downloads.'}</p><h3>What's in it</h3>${list(r.counts)}<p class="soft">There's a Read me first inside, and one file that lets the studio put everything back.</p><h3>What isn't</h3>${list(r.out)}<details><summary>What's kept only in the file for the studio</summary>${list(r.only)}</details>`);
  const give = async () => { const went = await handOver(r.name, r.blob, ZIP); if ($('exNow')) $('exNow').textContent = went === false ? r.name + ' is ready, and it isn\'t saved yet.' : r.name + ' went to your downloads. If you don\'t see it there, save it again.'; if (went !== false && $('exSave')) $('exSave').textContent = 'Save it again'; };
  $('exSave').onclick = give; if (can) $('exShare').onclick = async () => { try { await navigator.share({ files: [file], title: r.name }); } catch (e) { if (e.name !== 'AbortError') toast('This browser wouldn\'t share it. Save the file, then upload it from your downloads'); } };
  await give();
}

// ── back in ──
// Takes the zip as it was saved, one that was opened and packed again, or the older .json copies
async function openCopy(f) {
  const buf = await f.arrayBuffer(), u = new Uint8Array(buf); let c, no = 0;
  const wrong = () => new Error('That file isn\'t a copy from the studio');
  if (u[0] === 0x50 && u[1] === 0x4b) {
    let z; try { z = await Word.unzip(buf); } catch (_) { throw new Error('That zip couldn\'t be opened. It may not have finished saving'); }
    const at = Object.keys(z).find(x => x === BACK || x.endsWith('/' + BACK)); if (!at) throw wrong(); const base = at.slice(0, -BACK.length);
    try { c = JSON.parse(await z[at]()); } catch (_) { throw new Error('The studio\'s part of that zip is damaged, so nothing was brought in'); }
    c.picfiles = (await Promise.all((c.picfiles || []).map(async ({ beside, ...x }) => { if (!beside) return x; const g = z[base + beside.at]; if (!g) { no++; return x.show ? x : null; } return { ...x, [beside.big === 'orig' ? 'orig' : 'show']: beside.head + base64(await g.bytes()) }; }))).filter(Boolean);
  } else {
    try { c = JSON.parse(new TextDecoder().decode(u)); } catch (_) { throw wrong(); }
    if (c && Array.isArray(c.picfiles)) c.picfiles = c.picfiles.map(({ beside, ...x }) => { if (!beside) return x; no++; return x.show ? x : null; }).filter(Boolean);
  }
  if (!c || !c.writingStudio) throw wrong();
  for (const x of c.picfiles || []) if (x.orig === '') delete x.orig; return { c, no };
}
async function bringBack() {
  const [f] = await pick('.zip,.json,application/zip,application/json'); if (!f) return;
  try {
    const { c, no } = await openCopy(f); await save(); const s = await Store.copyIn(c), id = page.id, pid = piece.id; let half = 0;
    for (const [k, t] of Object.entries(c.drafts || {})) if (typeof t === 'string' && t && !drafts[k]) { drafts[k] = t; half++; } if (half) try { localStorage.setItem('writing-studio:drafts', JSON.stringify(drafts)); } catch (_) {}
    await loadKv(); bigOnes.clear(); look(); await loadAll(); piece = pieces.find(p => p.id === pid) || pieces[0]; page = null; await openPage(pages.find(p => p.id === id)); drawTop();
    const L = s.lib || {}, got = [[s.pieces, 'piece'], [s.pages, 'page'], [s.versions, 'version'], [s.asks, 'chat or ask', 'chats and asks'], [s.pictures, 'picture'], [L.samples, 'sample'], [L.entries, 'story bible entry', 'story bible entries'], [L.cast, 'person in the cast', 'people in the cast'], [L.setups, 'saved setup'], [L.styles, 'described style'], [L.skills, 'skill'], [L.prompts, 'prompt'], [L.looks, 'look'], [L.kinds, 'button wording'], [half, 'half-written message']].filter(x => x[0]).map(x => say1(...x));
    const cs = s.settings, to = pieces.find(p => cs && p.id === cs.piece && !p.gone && p.id !== pid) || (s.pieces && pieces.find(p => (c.pieces || []).some(q => q.id === p.id) && !p.gone && p.id !== pid));
    sheet('The copy is in', `<p>${got.join(', ') || 'Nothing new'} added.${s.newer ? ' ' + say1(s.newer, 'page') + ' moved on to newer wording.' : ''}${s.two ? ' ' + say1(s.two, 'page') + ' had been changed in both places. The wording from here stays on the page, and the other is under Earlier versions.' : ''}</p>${no ? `<p>${say1(no, 'picture')} came in smaller or not at all, because the full size ${no === 1 ? 'one is' : 'ones are'} in the zip's Pictures folder. Bring in the whole zip to have ${no === 1 ? 'it' : 'them'}.</p>` : ''}${to ? `<div class="bs"><button class="b p" id="inOpen">Open ${esc(to.name)}</button></div>` : ''}${cs ? '<h3>Your settings</h3><p class="soft">The settings on this device stay as they are: the look, the models you picked, your quick buttons. The copy has its own.</p><div class="bs"><button class="b" id="inSet">Use the ones from the copy</button></div>' : ''}<p class="soft">Keys are never in a copy. If this is a new device, type them in Settings.</p>`);
    if (to) $('inOpen').onclick = async () => { closeSheet(); await openPiece(to); };
    if (cs) $('inSet').onclick = async e => { const { id: _, piece: __, ...o } = cs; await keepSet({ topKnows: 0, ...o }); look(); drawTop(); under(); e.target.disabled = true; toast('They\'re in use now'); };
  } catch (e) { toast(e.message); }
}
