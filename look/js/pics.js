// ── Pictures ────────────────────────────────────────────────────────────────
// Every picture is kept in this browser, in the studio's own drawer. A small one
// for lists, a middling one for showing, and the original when there's room.
// On the page a picture stands on lines of its own: one hidden letter that says
// which picture, then one hidden letter for each line it is tall. Those letters
// never reach a model, a word count, or anything copied out.
'use strict';
const FILL = '\uF8FF', HAS_PIC = /[\uE000-\uF8FF]/, codeOf = c => c.charCodeAt(0).toString(16);

// Where the hidden letters are, with the empty lines they stand on
function picCuts(t) {
  if (!HAS_PIC.test(t)) return []; const out = [], rx = /[\uE000-\uF8FF](?:\n?[\uE000-\uF8FF])*/g; let m;
  while ((m = rx.exec(t))) {
    let s = m.index, e = s + m[0].length, up = 0, down = 0; while (up < 2 && t[s - 1 - up] === '\n') up++; while (down < 2 && t[e + down] === '\n') down++;
    if (!t.slice(0, s).trim() || up > down) e += down; else s -= up;
    if (out.length && s < out[out.length - 1][1]) s = out[out.length - 1][1]; out.push([s, e]);
  }
  return out;
}
const noPics = t => { t = String(t ?? ''); let h = '', i = 0; for (const [s, e] of picCuts(t)) { h += t.slice(i, s); i = e; } return h + t.slice(i); };
const picAt = (t, i) => { let n = i; for (const [s, e] of picCuts(t)) { if (i >= e) n -= e - s; else if (i > s) n -= i - s; } return n; };
// The pictures standing on this text: where each starts and ends, and how many lines tall it is
function blocksIn(t) {
  if (!HAS_PIC.test(t)) return []; const out = [], rx = /^([\uE000-\uF7FF])((?:\n\uF8FF)*)$/gm; let m;
  while ((m = rx.exec(t))) out.push({ a: m.index, b: m.index + m[0].length, c: m[1], lines: 1 + m[2].length / 2, text: m[0] });
  return out;
}
// Typing beside a picture can push words onto its lines. This gives the words a line of their
// own again, so nothing is ever written behind a picture, and drops lines left without one.
function tidyPics(t, at) {
  const out = []; let on = false;
  for (const line of t.split('\n')) {
    if (!HAS_PIC.test(line)) { out.push(line); on = false; continue; }
    for (const part of line.match(/[\uE000-\uF8FF]|[^\uE000-\uF8FF]+/g)) { if (part === FILL) { if (on) out.push(part); } else { out.push(part); on = HAS_PIC.test(part); } }
  }
  if (HAS_PIC.test(out[out.length - 1])) out.push(''); const now = out.join('\n'); if (now === t) return null;
  // the cursor stays with the same letter it stood beside
  const real = c => c !== '\n' && !HAS_PIC.test(c), ahead = at < t.length && real(t[at]); let n = 0, i = 0; for (let k = 0; k < at; k++) if (real(t[k])) n++;
  if (ahead) n++; for (; i < now.length && n; i++) if (real(now[i])) n--; return { text: now, at: ahead ? i - 1 : i };
}
// A cursor can't stand inside a picture: it steps over, the way it was going
function offPic(t, i, back) { const b = blocksIn(t).find(x => i >= x.a && i <= x.b); return !b ? i : back && b.a > 0 ? b.a - 1 : Math.min(t.length, b.b + 1); }

// ── keeping them ──
let shots = []; const bigOnes = new Map();
const Pix = {
  open: data => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok({ img: i, w: i.naturalWidth || 1000, h: i.naturalHeight || 1000 }); i.onerror = () => no(new Error('This browser can\'t open that kind of picture. A JPG or PNG will work')); i.src = data; }),
  shrink({ img, w, h }, max, kind = 'image/webp') { const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL(kind, .86); }
};
const readData = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('That picture couldn\'t be read')); r.readAsDataURL(f); });
async function loadPics() { shots = (await Store.all('pictures')).sort((a, b) => b.made - a.made); }
const shot = id => shots.find(x => x.id === id), gallery = () => shots.filter(x => !x.gone);
const bigOf = id => { if (!bigOnes.has(id)) bigOnes.set(id, Store.get('picfiles', id).then(f => f ? f.show : '')); return bigOnes.get(id); };
async function keepPic(data, o = {}) {
  const p = await Pix.open(data), id = Store.uid('i'), show = Math.max(p.w, p.h) > 1700 || data.length > 1.5e6 ? Pix.shrink(p, 1700) : data, small = Pix.shrink(p, 480); let orig;
  if (show !== data) { let room = 1e9; try { const e = await navigator.storage.estimate(); room = e.quota - e.usage; } catch (_) {} if (data.length < 4e7 && room > data.length * 4 + 3e8) orig = data; }
  const x = { id, name: '', w: p.w, h: p.h, made: Date.now(), ...o, small }; if (show !== data && !orig) x.shrunk = true;
  try { await Store.run(['pictures', 'picfiles'], true, t => { t.put('picfiles', { id, show, ...(orig && { orig }) }); t.put('pictures', x); }); } catch (_) { throw new Error('This browser has no room left for that picture'); }
  bigOnes.set(id, Promise.resolve(show)); shots.unshift(x); return x;
}
async function addFiles(files) { const got = []; for (const f of files) try { if (!/^image\//.test(f.type)) throw new Error(f.name + ' isn\'t a picture'); got.push(await keepPic(await readData(f), { name: String(f.name || '').replace(/\.\w+$/, ''), from: 'yours' })); } catch (e) { toast(e.message); } return got; }
const choosePics = async many => addFiles(await pick('image/*', many));
const nameShot = x => x.name || (x.prompt || '').slice(0, 60) || 'A picture';
const pic = (id, big) => { const x = shot(id); return x ? `<img src="${esc(x.small)}" alt="${esc(x.alt || nameShot(x))}"${big ? ` data-big="${esc(id)}"` : ''} draggable="false">` : ''; };
// The small one shows at once and the clear one takes its place when it's read
const sharpen = root => root.querySelectorAll('img[data-big]').forEach(async i => { const id = i.dataset.big; delete i.dataset.big; const d = await bigOf(id); if (d) i.src = d; });
const faceHtml = id => { const f = (lib.faces || {})[id], e = entryOf(id); return f && f.id && shot(f.id) ? pic(f.id) : `<span>${esc(((e && e.name) || '?').slice(0, 1))}</span>`; };

// ── on the page ──
const boxOf = (p, c) => { const k = codeOf(c), x = (p.pics || {})[k]; if (x) return x; for (const q of pieces) if ((q.pics || {})[k]) return q.pics[k]; return null; };
const lineH = () => (set.size || 18) * 1.75;
function linesFor(x, wide) { const w = Math.min(wide || $('ed').clientWidth || 640, 640), h = w * x.h / x.w; return Math.max(4, Math.min(16, Math.round(h / lineH()))); }
const blockText = (c, n) => c + ('\n' + FILL).repeat(Math.max(3, Math.min(40, n)) - 1);
// Puts a picture's lines after the paragraph the spot is in
function placeBlock(t, i, block) {
  i = offPic(t, i); let j = t.indexOf('\n', i); if (j < 0) j = t.length; if (!t.slice(0, i).trim() && t.slice(i).trim()) j = 0;
  const L = t.slice(0, j), R = t.slice(j), gap = R.startsWith('\n') && !R.startsWith('\n\n') && R.trim() ? '\n' : '\n\n', have = L.match(/\n*$/)[0].length;
  const pre = L.trim() ? '\n'.repeat(Math.max(0, gap.length - have)) : '', post = R.startsWith(gap) ? '' : gap.slice((R.match(/^\n*/) || [''])[0].length); return L + pre + block + post + R;
}
const dropBlock = (t, b) => { const cut = picCuts(t).find(([s, e]) => s <= b.a && e >= b.b), one = picCuts(t).length && cut && blocksIn(t.slice(...cut)).length === 1; if (one) return t.slice(0, cut[0]) + t.slice(cut[1]); return (t.slice(0, b.a) + t.slice(b.b)).replace(/\n{3,}/g, '\n\n'); };
async function putOnPage(id, at) {
  const x = shot(id); if (!x) return; const used = new Set([...Object.keys(piece.pics || {}), ...pieces.flatMap(q => Object.keys(q.pics || {}))]); let c; do c = String.fromCharCode(0xE000 + Math.floor(Math.random() * 0x17FF)); while (used.has(codeOf(c)));
  await save(); const t = ed.value, spotNow = at ?? (sel ? sel.b : ed.selectionStart); await editRow('pieces', piece, p => ({ pics: { ...(p.pics || {}), [codeOf(c)]: { id, cap: '', at: Date.now() } } }));
  await setText(placeBlock(t, spotNow, blockText(c, linesFor(x))), 'Added a picture'); closeSheet(); const f = $('pics').querySelector(`[data-c="${codeOf(c)}"]`); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'center' });
  toast('It\'s on the page. Tap it to change its size or add words under it');
}
const addPic = () => pickPic('Add a picture to this page', id => putOnPage(id));
function drawPics() {
  drawHeads(); const box = $('pics'), l = blocksIn(ed.value), keep = new Set(l.map(b => codeOf(b.c)));
  for (const f of [...box.children]) if (!keep.has(f.dataset.c)) f.remove(); if (!l.length) return;
  const marks = $('under').querySelectorAll('.pm'), H = lineH();
  l.forEach((b, i) => {
    const k = codeOf(b.c), x = boxOf(piece, b.c), m = [...marks].find(y => y.dataset.c === k); let f = box.querySelector(`[data-c="${k}"]`);
    if (!f) { f = document.createElement('figure'); f.dataset.c = k; box.append(f); }
    const what = x ? [x.id, x.cap, x.fit, x.side].join('|') : 'none';
    if (f.dataset.what !== what) { f.dataset.what = what; f.className = [x && x.fit === 'wide' ? 'wide' : '', x && x.side || ''].join(' ').trim(); f.innerHTML = x && shot(x.id) ? `<button data-do="onPage" data-c="${k}" aria-label="Change this picture">${pic(x.id, true)}</button>${x.cap ? `<figcaption>${esc(x.cap)}</figcaption>` : ''}<i class="grip" aria-hidden="true"></i>` : `<button data-do="onPage" data-c="${k}">This picture isn't in this browser</button>`; sharpen(f); grip(f); }
    f.style.top = (m ? m.offsetTop - box.offsetTop : 0) + 'px'; f.style.height = b.lines * H + 'px';
  });
}
// Pulling the lower edge makes a picture taller or shorter, a line at a time
function grip(f) {
  const g = f.querySelector('.grip'); if (!g) return; let y = 0, from = 0;
  g.onpointerdown = e => { e.preventDefault(); y = e.clientY; const b = blocksIn(ed.value).find(x => codeOf(x.c) === f.dataset.c); from = b ? b.lines : 0; g.setPointerCapture(e.pointerId); };
  g.onpointermove = e => { if (from) f.style.height = Math.max(3, from + Math.round((e.clientY - y) / lineH())) * lineH() + 'px'; };
  g.onpointerup = e => { if (!from) return; const n = from + Math.round((e.clientY - y) / lineH()); from = 0; tall(f.dataset.c, n); }; g.onpointercancel = () => { from = 0; drawPics(); };
}
const blockOf = k => blocksIn(ed.value).find(x => codeOf(x.c) === k);
async function tall(k, n) { const b = blockOf(k); if (!b) return; const t = ed.value; n = Math.max(3, Math.min(40, n)); if (n === b.lines) return drawPics(); await setText(t.slice(0, b.a) + blockText(b.c, n) + t.slice(b.b)); }
const boxSet = (k, o) => editRow('pieces', piece, p => ({ pics: { ...(p.pics || {}), [k]: { ...(boxOf(p, String.fromCharCode(parseInt(k, 16))) || {}), ...o, at: Date.now() } } })).then(drawPics);
async function movePic(k, up) {
  const b = blockOf(k); if (!b) return; const t = ed.value, rest = dropBlock(t, b), at = picAt2(t, b.a, b); let to;
  if (up) { const L = rest.slice(0, at).replace(/\s+$/, ''), j = L.lastIndexOf('\n'); if (!L) return toast('It\'s already at the top'); to = j < 0 ? 0 : L.slice(0, j).replace(/\s+$/, '').length; }
  else { const R = rest.slice(at), m = R.match(/^\s*[^\n]+/); if (!m || !m[0].trim()) return toast('It\'s already at the end'); to = at + m[0].length; }
  await setText(placeBlock(rest, to, b.text), 'Moved a picture');
}
const picAt2 = (t, i, b) => { const r = dropBlock(t, b); let n = 0; while (n < i && n < r.length && r[n] === t[n]) n++; return n; };
function onPage(k) {
  const x = boxOf(piece, String.fromCharCode(parseInt(k, 16))), b = blockOf(k); if (!b) return; const s = x && shot(x.id);
  const chip = (g, v, name, on) => `<button class="b${on ? ' p' : ''}" data-${g}="${v}" aria-pressed="${!!on}">${name}</button>`;
  sheet('This picture', `${s ? `<div class="onepic">${pic(s.id, true)}</div>` : ''}<label class="f" for="qCap">Words under it</label><input class="in" id="qCap" value="${esc(x && x.cap || '')}"><label class="f">How tall</label><div class="bs">${chip('n', -2, 'Shorter')}${chip('n', 2, 'Taller')}</div><label class="f">How it sits</label><div class="bs">${chip('fit', '', 'All of it', !x || !x.fit)}${chip('fit', 'wide', 'Fill the width', x && x.fit === 'wide')}</div>${x && x.fit === 'wide' ? '' : `<div class="bs">${chip('side', 'left', 'Left', x && x.side === 'left')}${chip('side', '', 'Middle', !x || !x.side)}${chip('side', 'right', 'Right', x && x.side === 'right')}</div>`}<label class="f">Where it is</label><div class="bs"><button class="b" data-mv="1">Up a paragraph</button><button class="b" data-mv="0">Down a paragraph</button></div><div class="bs">${s ? '<button class="b" id="qUse">Use it somewhere else</button>' : ''}<button class="b" id="qOff">Take it off the page</button></div><p class="soft small">Taken off, it stays with your pictures.</p>`);
  const cap = async () => { const v = $('qCap').value.trim(); if (v !== (x && x.cap || '')) await boxSet(k, { cap: v }); }; $('qCap').onchange = cap; sharpen($('sheetBody'));
  const on = (q, fn) => $('sheetBody').querySelectorAll(q).forEach(e => { e.onclick = async () => { await cap(); await fn(e.dataset); if (!$('veil').hidden && blockOf(k)) onPage(k); }; });
  on('[data-n]', d => tall(k, blockOf(k).lines + +d.n)); on('[data-fit]', d => boxSet(k, { fit: d.fit })); on('[data-side]', d => boxSet(k, { side: d.side })); on('[data-mv]', d => movePic(k, d.mv === '1'));
  if ($('qUse')) $('qUse').onclick = () => onePic(s.id); $('qOff').onclick = async () => { const was = ed.value; await setText(dropBlock(was, blockOf(k)), 'Took a picture off'); closeSheet(); toast('It\'s off the page, and still with your pictures', 'Put it back', () => setText(was, 'Put a picture back')); };
}
// A page as flowing text, pictures in their places, for reading through
const flow = t => t.split(/([\uE000-\uF8FF](?:\n?[\uE000-\uF8FF])*)|\n{2,}/).filter(x => x && x.trim()).map(x => { if (!HAS_PIC.test(x[0])) return `<p>${ital(x.replace(/^\n+|\n+$/g, ''))}</p>`; const o = boxOf(piece, x[0]); return o && shot(o.id) ? `<figure class="${o.fit === 'wide' ? 'wide' : ''} ${o.side || ''}">${pic(o.id, true)}${o.cap ? `<figcaption>${esc(o.cap)}</figcaption>` : ''}</figure>` : ''; }).join('');
// The picture at the top of a page
function drawHeads() {
  const h = $('heads'), id = page && page.header; if (h.dataset.id === (id || '')) return; h.dataset.id = id || '';
  h.innerHTML = id && shot(id) ? `<button data-do="topPic" aria-label="Change the picture at the top">${pic(id, true)}</button>` : ''; sharpen(h);
}

// ── choosing one ──
const galHtml = (l, on) => `<div class="gal">${l.map(x => `<button data-p="${esc(x.id)}"${x.id === on ? ' aria-current="true"' : ''} aria-label="${esc(nameShot(x))}">${pic(x.id)}</button>`).join('')}</div>`;
function pickPic(title, fn, current) {
  const l = gallery(); sheet(title, `<div class="bs" style="margin-top:0"><button class="b p" id="gFile">Choose from this device</button><button class="b" id="gMake">Make one</button>${current ? '<button class="b" id="gOff">Take it off</button>' : ''}</div>${l.length ? galHtml(l, current) : '<p class="soft">Your pictures will wait here once you add or make some.</p>'}`, { wide: true });
  const go = async id => { closeSheet(); await fn(id); }; $('sheetBody').querySelectorAll('[data-p]').forEach(b => { b.onclick = () => go(b.dataset.p); });
  $('gFile').onclick = async () => { const [x] = await choosePics(false); if (x) await go(x.id); }; $('gMake').onclick = () => room(); if ($('gOff')) $('gOff').onclick = () => go('');
}
const setFace = (e, id) => keepKv('library', l => ({ ...l, faces: { ...(l.faces || {}), [e]: { id, at: Date.now() } } })).then(l => { lib = l; });
// One picture, up close, with everything it can become
function onePic(id) {
  const x = shot(id); if (!x) return; const es = Ask.shelf(piece, lib).entries, made = x.prompt;
  sheet(nameShot(x).slice(0, 60), `<div class="onepic">${pic(id, true)}</div><div class="bs"><button class="b" data-u="page">Onto the page</button><button class="b" data-u="top">Top of this page</button><button class="b" data-u="cover">Cover of ${esc(docName(piece))}</button><button class="b" data-u="drop">Backdrop</button><button class="b" data-u="mood">Mood board</button>${es.length ? '<button class="b" data-u="face">A face in the bible</button>' : ''}</div><div id="faces1" hidden>${es.map(e => `<div class="row"><span class="face small1">${faceHtml(e.id)}</span><button class="name" data-e="${esc(e.id)}">${esc(e.name)}</button></div>`).join('')}</div>${made ? `<h3>How it was made</h3><div class="sent">${esc(x.prompt)}</div><p class="soft small">${esc(x.modelName || x.model)}, ${esc(when(x.made))}${x.cost != null ? '. It cost ' + money(x.cost) : ''}</p>` : `<p class="soft small">${x.from === 'yours' ? 'You added this' : ''} ${esc(when(x.made))}${x.shrunk ? '. Kept a little smaller than the original, to save room' : ''}</p>`}<label class="f" for="uName">Its name</label><input class="in" id="uName" value="${esc(x.name || '')}"><div class="bs">${made ? '<button class="b" id="uAgain">Start from this prompt</button>' : ''}<button class="b" id="uRef">Hand it to a picture model</button><button class="b" id="uOut">Save it to this device</button><button class="b" id="uGone">Put it away</button></div><div class="bs"><button class="b" id="uAll">All your pictures</button></div>`, { wide: true });
  sharpen($('sheetBody')); const act = { page: () => putOnPage(id), top: async () => { await editRow('pages', page, { header: id }); closeSheet(); drawPics(); $('scroll').scrollTop = 0; toast('It\'s at the top of this page'); }, cover: async () => { await editRow('pieces', piece, { cover: id }); drawSide(); closeSheet(); toast('It\'s the cover of ' + docName(piece)); }, drop: () => backdropSheet(null, id), mood: async () => { await toBoard(id); boardPics(); }, face: () => { $('faces1').hidden = !$('faces1').hidden; } };
  $('sheetBody').querySelectorAll('[data-u]').forEach(b => { b.onclick = act[b.dataset.u]; }); $('sheetBody').querySelectorAll('[data-e]').forEach(b => { b.onclick = async () => { await setFace(b.dataset.e, id); entrySheet(b.dataset.e); }; });
  const change = async o => Object.assign(x, await Store.change('pictures', id, p => ({ ...p, ...o }))); $('uName').onchange = () => change({ name: $('uName').value.trim() });
  if ($('uAgain')) $('uAgain').onclick = () => { G.prompt = x.prompt; room(); }; $('uRef').onclick = () => { if (!G.refs.includes(id)) G.refs.push(id); room(); }; $('uAll').onclick = () => room(true);
  $('uOut').onclick = async () => { const f = await Store.get('picfiles', id), d = f.orig || f.show, m = d.match(/^data:image\/([\w+.-]+)[^,]*,/); if (!m) return toast('That picture couldn\'t be read'); const r = await (await fetch(d)).arrayBuffer(); handOver(nameShot(x).replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 50) + '.' + m[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg'), r, 'image/' + m[1]); };
  $('uGone').onclick = async () => { await change({ gone: Date.now() }); room(true); toast('Put away. Wherever it\'s in use, it stays', 'Bring it back', async () => { await change({ gone: 0 }); room(true); }); };
}

// ── the mood board ──
const moods = () => (piece.mood || []).filter(x => !x.gone);
const keepMood = fn => editRow('pieces', piece, p => ({ mood: fn(p.mood || []) }));
const toBoard = id => { const n = moods().length; return keepMood(l => [...l, { id: Store.uid('m'), pic: id, x: 4 + n * 23 % 68, y: 5 + n * 17 % 55, w: 30, at: Date.now() }]); };
let moodOn = '';
function boardPics() {
  const l = moods(), one = l.find(x => x.id === moodOn);
  sheet('Mood board for ' + docName(piece), `<div class="bs" style="margin-top:0"><button class="b p" id="mPic">Add a picture</button><button class="b" id="mNote">Add a note</button></div><div id="mood">${l.map(x => `<div class="pin${x.text != null ? ' note' : ''}${x.id === moodOn ? ' on' : ''}" data-m="${x.id}" tabindex="0" style="left:${x.x}%;top:${x.y}%;width:${x.w}%">${x.text != null ? esc(x.text) : pic(x.pic, true)}</div>`).join('') || '<p class="soft">Pin pictures and words here, and drag them where they feel right.</p>'}</div>${one ? `<div class="bs"><button class="b" data-w="-6">Smaller</button><button class="b" data-w="6">Bigger</button><button class="b" id="mTop">Bring to the front</button>${one.text != null ? '<button class="b" id="mEdit">Change the words</button>' : '<button class="b" id="mOpen">Open it</button>'}<button class="b" id="mOff">Take it off</button></div>` : l.length ? '<p class="soft small">Tap one to change its size. Drag to move it.</p>' : ''}`, { wide: true });
  const b = $('sheetBody'), M = $('mood'), change = (id, o) => keepMood(p => p.map(x => x.id === id ? { ...x, ...o, at: Date.now() } : x)); sharpen(b);
  $('mPic').onclick = () => pickPic('Add to the mood board', async id => { if (id) await toBoard(id); boardPics(); });
  const words1 = x => { sheet(x ? 'Change the words' : 'A note for the board', `<textarea class="in" id="mText" aria-label="The words">${esc(x ? x.text : '')}</textarea><div class="bs"><button class="b p" id="mSave">${x ? 'Save' : 'Pin it'}</button></div>`); $('mText').focus(); $('mSave').onclick = async () => { const v = $('mText').value.trim(); if (v) await (x ? change(x.id, { text: v }) : keepMood(p => [...p, { id: Store.uid('m'), text: v, x: 8 + l.length * 19 % 60, y: 8 + l.length * 23 % 60, w: 26, at: Date.now() }])); boardPics(); }; };
  $('mNote').onclick = () => words1();
  M.querySelectorAll('[data-m]').forEach(el => {
    let s = null; const x = l.find(y => y.id === el.dataset.m), pick1 = () => { moodOn = moodOn === x.id ? '' : x.id; boardPics(); };
    el.onpointerdown = e => { s = { x: e.clientX, y: e.clientY, l: x.x, t: x.y, far: false }; try { el.setPointerCapture(e.pointerId); } catch (_) {} };
    el.onpointermove = e => { if (!s) return; const r = M.getBoundingClientRect(), dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.abs(dx) + Math.abs(dy) > 5) s.far = true; if (!s.far) return; s.nx = Math.max(-5, Math.min(95, s.l + dx / (r.width || 1) * 100)); s.ny = Math.max(-2, Math.min(95, s.t + dy / (r.height || 1) * 100)); el.style.left = s.nx + '%'; el.style.top = s.ny + '%'; };
    el.onpointerup = async () => { const z = s; s = null; if (!z) return; if (z.far) await change(x.id, { x: z.nx, y: z.ny }); else pick1(); }; el.onpointercancel = () => { s = null; };
    el.onkeydown = async e => { const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]; if (d) { e.preventDefault(); await change(x.id, { x: x.x + d[0], y: x.y + d[1] }); boardPics(); } else if (e.key === 'Enter') pick1(); };
  });
  if (!one) return; b.querySelectorAll('[data-w]').forEach(e => { e.onclick = async () => { await change(one.id, { w: Math.max(10, Math.min(96, one.w + +e.dataset.w)) }); boardPics(); }; });
  $('mTop').onclick = async () => { await keepMood(p => [...p.filter(x => x.id !== one.id), { ...one, at: Date.now() }]); boardPics(); }; if ($('mEdit')) $('mEdit').onclick = () => words1(one); if ($('mOpen')) $('mOpen').onclick = () => onePic(one.pic);
  $('mOff').onclick = async () => { await change(one.id, { gone: Date.now() }); moodOn = ''; boardPics(); toast('It\'s off the board', 'Put it back', async () => { await change(one.id, { gone: 0 }); boardPics(); }); };
}

// ── the picture room ──
const money = n => '$' + (n >= 1 ? n.toFixed(2) : n >= .1 ? n.toFixed(2) : n.toFixed(4).replace(/0{1,2}$/, ''));
const Img = {
  stand: null, all: null, prices: new Map(),
  async list() {
    if (this.stand) return this.stand.list; if (this.all) return this.all; const was = await Store.get('kv', 'picmodels'); if (was && Date.now() - was.at < 864e5) return (this.all = was.list);
    try { const r = await fetch('https://openrouter.ai/api/v1/images/models'); if (!r.ok) throw 0; const d = await r.json(), list = (d.data || []).map(m => { const p = m.supported_parameters || {}; return { id: m.id, name: m.name || m.id, about: String(m.description || '').slice(0, 220), shapes: (p.aspect_ratio && p.aspect_ratio.values) || null, refs: ((m.architecture || {}).input_modalities || []).includes('image') || !!p.input_references }; }); if (!list.length) throw 0; await Store.put('kv', { id: 'picmodels', at: Date.now(), list }); return (this.all = list); }
    catch (_) { if (was) return (this.all = was.list); throw new Error('OpenRouter\'s list of picture models didn\'t come. Check the connection and try again'); }
  },
  // What one picture costs, as OpenRouter lists it. Some makers charge by size or by token, and then it says so.
  price(id) {
    if (this.stand) return Promise.resolve(this.stand.price(id)); if (this.prices.has(id)) return this.prices.get(id);
    const p = (async () => { const r = await fetch('https://openrouter.ai/api/v1/images/models/' + id.split('/').map(encodeURIComponent).join('/') + '/endpoints'); if (!r.ok) throw 0; const d = await r.json(), e = d.endpoints || (d.data || {}).endpoints || []; return priceOf(e.flatMap(x => x.pricing || [])); })().catch(() => { this.prices.delete(id); return { text: 'The price didn\'t come' }; }); this.prices.set(id, p); return p;
  },
  async make(m, prompt, shape, refs) {
    if (this.stand) return this.stand.make(m, prompt, shape); const key = Models.key('apiKey'); if (!key) throw new Error('There\'s no OpenRouter key here yet. Add one under Keys');
    const body = { model: m.id, prompt, n: 1, ...(shape && (!m.shapes || m.shapes.includes(shape)) && { aspect_ratio: shape }), ...(refs.length && m.refs && { input_references: refs.map(url => ({ type: 'image_url', image_url: { url } })) }) }; let r;
    try { r = await fetch('https://openrouter.ai/api/v1/images', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key, 'X-Title': 'Quill Studio' }, body: JSON.stringify(body) }); } catch (_) { throw new Error('OpenRouter couldn\'t be reached from this page'); }
    const d = await r.json().catch(() => null); if (!r.ok || !d || !d.data) throw new Error((d && d.error && (d.error.message || d.error)) || 'No picture came back (' + r.status + ')');
    const x = d.data.find(y => y.b64_json || y.url); if (!x) throw new Error('No picture came back'); return { data: x.b64_json ? `data:${x.media_type || 'image/png'};base64,${x.b64_json}` : await readData(await (await fetch(x.url)).blob()), cost: d.usage && typeof d.usage.cost === 'number' ? d.usage.cost : null };
  }
};
function priceOf(l) {
  const out = l.filter(x => x.billable === 'output_image'), n = (u) => out.filter(x => x.unit === u).map(x => +x.cost_usd).filter(x => x >= 0), ref = l.filter(x => /^input_(image|reference)$/.test(x.billable) && x.unit === 'image').map(x => +x.cost_usd).filter(x => x > 0), im = n('image'), mp = n('megapixel');
  const more = ref.length ? ', and ' + money(Math.max(...ref)) + ' for each picture handed in' : '';
  if (im.length) { const a = Math.min(...im), b = Math.max(...im); return { each: b, ref: ref.length ? Math.max(...ref) : 0, text: (a === b ? money(b) : money(a) + ' to ' + money(b)) + ' a picture' + more }; }
  if (mp.length) return { each: Math.max(...mp), loose: true, ref: ref.length ? Math.max(...ref) : 0, text: 'About ' + money(Math.max(...mp)) + ' for each million dots, so a big picture costs more' + more };
  return { text: out.length || l.length ? 'Charged by how much it draws. The cost shows once it\'s made' : 'No price is listed' };
}
const SHAPES = [['', 'Up to the model'], ['1:1', 'Square'], ['2:3', 'Tall, like a cover'], ['9:16', 'Phone'], ['3:2', 'Wide'], ['16:9', 'Wider'], ['21:9', 'Banner']];
const G = { prompt: '', refs: [], n: 1, jobs: [], from: '' }, picModels = () => (set.picModels || []);
let roomN = 0;
async function room(all) {
  all = all === true; const l = gallery(), here = ++roomN, ms = picModels(), hl = sel && sel.b > sel.a ? noPics(ed.value.slice(sel.a, sel.b)).trim() : '', make = !all;
  sheet('Pictures', `<div class="bs" style="margin-top:0"><button class="b${make ? ' p' : ''}" id="rmMake" aria-pressed="${make}">Make one</button><button class="b${all ? ' p' : ''}" id="rmAll" aria-pressed="${all}">Yours${l.length ? ` (${l.length})` : ''}</button><button class="b" id="rmAdd">Add your own</button></div>` + (make ? `<label class="f" for="gP">What should it show?</label><textarea class="in" id="gP" placeholder="The light, the place, who is there, how it should feel">${esc(G.prompt)}</textarea><div class="bs"><button class="b" id="gDraft">${hl ? 'Write it from my highlight' : 'Write it from this page'}</button></div><p class="soft small" id="gFrom">${G.drafting ? 'Writing a prompt for you to change.' : esc(G.from)}</p>
    <label class="f">Picture models</label><div id="gMs">${ms.map(m => `<div class="row"><span class="name">${esc(m.name)}<small data-price="${esc(m.id)}">Looking up the price</small></span><button class="ic" data-no="${esc(m.id)}" aria-label="Leave ${esc(m.name)} out">${I('x')}</button></div>`).join('')}</div><div class="bs"><button class="b" id="gPick">${ms.length ? 'Choose others' : 'Choose picture models'}</button></div>
    <label class="f" for="gS">Shape</label><select class="in" id="gS">${SHAPES.map(([v, n]) => `<option value="${v}"${v === (set.picShape || '') ? ' selected' : ''}>${n}</option>`).join('')}</select><label class="f" for="gN">How many from each</label><select class="in" id="gN">${[1, 2, 3, 4].map(n => `<option${n === G.n ? ' selected' : ''}>${n}</option>`).join('')}</select>
    <label class="f">Pictures to go by</label><p class="soft small">A face, a place, a colour you want kept. They go to the models you chose.</p><div class="gal little">${G.refs.map(id => `<button data-ref="${esc(id)}" aria-label="Leave this one out">${pic(id)}</button>`).join('')}</div><div class="bs"><button class="b" id="gRef">Hand one in</button></div><p id="gSum" class="soft"></p><div class="bs"><button class="b p" id="gGo" disabled>Make it</button></div><div id="gJobs"></div>` : l.length ? galHtml(l) : '<p class="soft">Nothing here yet. Add your own, or make one.</p>'), { wide: true });
  const b = $('sheetBody'); $('rmMake').onclick = () => room(); $('rmAll').onclick = () => room(true); $('rmAdd').onclick = async () => { if ((await choosePics(true)).length) room(true); }; b.querySelectorAll('[data-p]').forEach(x => { x.onclick = () => onePic(x.dataset.p); });
  if (!make) return; const P = $('gP'); P.oninput = () => { G.prompt = P.value; ready(); }; $('gS').onchange = async () => { await keepSet({ picShape: $('gS').value }); ready(); }; $('gN').onchange = () => { G.n = +$('gN').value; ready(); };
  b.querySelectorAll('[data-no]').forEach(x => { x.onclick = async () => { await keepSet({ picModels: picModels().filter(m => m.id !== x.dataset.no) }); room(); }; }); b.querySelectorAll('[data-ref]').forEach(x => { x.onclick = () => { G.refs = G.refs.filter(i => i !== x.dataset.ref); room(); }; });
  $('gPick').onclick = pickPicModels; $('gRef').onclick = () => pickPic('A picture to go by', id => { if (id && !G.refs.includes(id)) G.refs.push(id); room(); });
  $('gDraft').onclick = () => draftPrompt(hl); $('gGo').onclick = () => makePics(); drawJobs();
  const cost = new Map(); await Promise.all(ms.map(async m => { const c = await Img.price(m.id); cost.set(m.id, c); if (here !== roomN) return; const s = b.querySelector(`[data-price="${CSS.escape(m.id)}"]`); if (s) s.textContent = c.text; })); if (here === roomN && $('gP')) { room.cost = cost; ready(); }
  function ready() {
    if (!$('gGo') || here !== roomN) return; const c = room.cost, n = ms.length * G.n, sum = ms.reduce((s, m) => { const x = c && c.get(m.id); return s + (x && x.each != null ? (x.each + (m.refs ? G.refs.length : 0) * (x.ref || 0)) * G.n : 0); }, 0), dark = ms.filter(m => !(c && c.get(m.id) && c.get(m.id).each != null)), shape = set.picShape, notes = [];
    for (const m of ms) { if (shape && m.shapes && !m.shapes.includes(shape)) notes.push(m.name + ' picks its own shape.'); if (G.refs.length && !m.refs) notes.push(m.name + ' can\'t take a picture to go by, so it gets only your words.'); }
    const about = !ms.length ? '' : dark.length === ms.length ? 'The price can\'t be known before' : 'about ' + money(sum) + (dark.length ? ', plus what ' + dark.map(m => m.name).join(' and ') + ' charges' : ''); room.about = about;
    $('gSum').textContent = notes.join(' '); $('gGo').disabled = !ms.length || !G.prompt.trim() || !c; $('gGo').textContent = !ms.length ? 'Choose a model first' : `Make ${say1(n, 'picture')}` + (c ? (dark.length === ms.length ? ' (price shows after)' : ', ' + about) : '');
  }
  ready();
}
async function pickPicModels() {
  sheet('Picture models', '<p class="soft">Getting the list from OpenRouter.</p>', { wide: true, closed: () => {} }); let l; try { l = await Img.list(); } catch (e) { $('sheetBody').innerHTML = `<p>${esc(e.message)}</p><div class="bs"><button class="b" id="pmBack">Back</button></div>`; $('pmBack').onclick = () => room(); return; }
  const on = new Map(picModels().map(m => [m.id, m])); $('sheetBody').innerHTML = `<p>Pick one, or several to see side by side. They run through your OpenRouter key.</p><input class="in" id="pmF" type="search" placeholder="Find a model" aria-label="Find a model"><div id="pmAll"></div><div class="bs" id="pmEnd"><button class="b p" id="pmOk">Use these</button></div>`;
  const draw = () => { const q = $('pmF').value.trim().toLowerCase(); $('pmAll').innerHTML = l.filter(m => !q || (m.name + ' ' + m.id).toLowerCase().includes(q)).sort((a, b) => on.has(b.id) - on.has(a.id) || a.name.localeCompare(b.name)).map(m => `<label class="row"><span class="name">${esc(m.name)}<small>${esc(m.about)}${m.refs ? ' Takes pictures to go by.' : ''}</small></span><input class="sw" type="checkbox" data-m="${esc(m.id)}"${on.has(m.id) ? ' checked' : ''}></label>`).join('') || '<p class="soft">None by that name.</p>'; $('pmAll').querySelectorAll('[data-m]').forEach(i => { i.onchange = () => { const m = l.find(x => x.id === i.dataset.m); i.checked ? on.set(m.id, { id: m.id, name: m.name, shapes: m.shapes, refs: m.refs }) : on.delete(m.id); }; }); };
  $('pmF').oninput = draw; draw(); $('pmOk').onclick = async () => { await keepSet({ picModels: [...on.values()] }); room(); };
}
// A writing model turns the passage into a prompt. It lands in the box, to be changed before anything is made.
async function draftPrompt(hl) {
  const text = hl || noPics(ed.value).trim(); if (!text) return toast('There\'s nothing on this page to go by yet'); const m = chosen()[0]; if (!m) return setup();
  G.drafting = true; $('gFrom').textContent = 'Writing a prompt with ' + Models.nameOf(m) + '.'; $('gDraft').disabled = true; let r; try { r = await quietAsk(kinds().find(k => k.id === 'picture') || Ask.KINDS.find(k => k.id === 'picture'), '', { text }); } finally { G.drafting = false; }
  if (r && r.text && r.text.trim()) { G.prompt = r.text.trim(); { const why = r.error || cutLine(r); G.from = 'Written by ' + r.name + '. ' + (why ? 'It may not be all of it. ' + why.replace(/ Continue .*$/, '') + ' ' : '') + 'Change anything you like before you make it.'; } } else G.from = (r && r.error) || 'No prompt came back. Try again, or write your own.'; if (!$('veil').hidden && $('gP')) room();
}
async function makePics() {
  const ms = picModels(), prompt = G.prompt.trim(); if (!ms.length || !prompt) return; if (!Img.stand && !Models.key('apiKey')) return setup('Making a picture needs your OpenRouter key.'); const refs = await Promise.all(G.refs.map(bigOf)), shape = set.picShape || '', b = { at: Date.now(), prompt, list: ms.flatMap(m => Array.from({ length: G.n }, () => ({ m, state: 'going' }))) }; G.jobs.unshift(b); drawJobs(); const j = $('gJobs'); if (j && j.scrollIntoView) j.scrollIntoView({ block: 'nearest' });
  await Promise.all(b.list.map(async x => { try { const r = await Img.make(x.m, prompt, shape, refs.filter(Boolean)); x.id = (await keepPic(r.data, { prompt, model: x.m.id, modelName: x.m.name, cost: r.cost, from: 'made', shape })).id; x.cost = r.cost; x.state = 'done'; } catch (e) { x.state = 'error'; x.error = e.message || 'It didn\'t work'; } drawJobs(); }));
  if ($('veil').hidden) { const n = b.list.filter(x => x.id).length; toast(n ? say1(n, 'picture') + ' ready' : 'No picture came back', 'See', () => room()); }
}
function drawJobs() {
  const j = $('gJobs'); if (!j) return; j.innerHTML = G.jobs.map(b => `<p class="soft small jobP">${esc(b.prompt.slice(0, 120))}</p><div class="gal side1">${b.list.map(x => `<figure>${x.id ? `<button data-p="${esc(x.id)}" aria-label="Open this picture">${pic(x.id, true)}</button>` : x.state === 'error' ? `<div class="blank err">${esc(x.error)}</div>` : '<div class="blank wait">Making it</div>'}<figcaption>${esc(x.m.name)}${x.cost != null ? ', ' + money(x.cost) : ''}</figcaption></figure>`).join('')}</div>`).join(''); sharpen(j); j.querySelectorAll('[data-p]').forEach(x => { x.onclick = () => onePic(x.dataset.p); });
}
// For Word files: the pictures a text uses, in a kind Word can open
async function picsOut(texts, of = piece) {
  const out = new Map(); let lost = 0; for (const b of texts.flatMap(blocksIn)) { const x = boxOf(of, b.c), s = x && shot(x.id); if (!s || out.has(b.c)) continue; try { let d = await bigOf(s.id); if (!/^data:image\/(png|jpeg)/.test(d)) d = Pix.shrink(await Pix.open(d), 1700, 'image/jpeg'); const bin = atob(d.split(',')[1]); out.set(b.c, { bytes: Uint8Array.from(bin, c => c.charCodeAt(0)), ext: /^data:image\/png/.test(d) ? 'png' : 'jpeg', w: s.w, h: s.h, cap: x.cap || '', alt: nameShot(s) }); } catch (_) { lost++; } }
  return Object.assign(out, { lost });
}
const PIC_DO = {
  room: () => room(), onPage: el => onPage(el.dataset.c), topPic: () => pickPic('A picture at the top', id => editRow('pages', page, { header: id }).then(drawPics), page.header),
  cover: () => pickPic('A cover for ' + docName(piece), id => editRow('pieces', piece, { cover: id }), piece.cover),
  faceOf: el => { const id = el.dataset.id, f = (lib.faces || {})[id]; pickPic('A face for ' + ((entryOf(id) || {}).name || 'them'), async p => { await setFace(id, p); entrySheet(id); }, f && f.id); }
};
