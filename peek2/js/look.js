// ── The look of it ──────────────────────────────────────────────────────────
// A look is a name and a few choices: two colours for the page, one for the list,
// one that glows, two typefaces, a paper, and how soft the edges are. Everything
// else is mixed from those. The starting ones can be changed; a change is kept as
// your own look and the one it came from stays as it was.
'use strict';
const LOOKS = [
  { id: 'plain', name: 'Plain paper', auto: true, prose: 'Literata', ui: 'Figtree', tex: '', r: 10 },
  { id: 'web', name: 'Red web', desk: '#0d0809', ink: '#f0dfe0', side: '#3a0710', glow: '#d3303f', prose: 'Literata', ui: 'Figtree', tex: 'web', much: 45, r: 6 },
  { id: 'lamp', name: 'Lamp and honey', desk: '#1d140c', ink: '#f3e3c8', side: '#3b2410', glow: '#d08a2b', prose: 'EB Garamond', ui: 'Figtree', tex: 'grain', much: 40, r: 14 },
  { id: 'moss', name: 'Moss', desk: '#0f1712', ink: '#dfe8dc', side: '#1c3324', glow: '#5f9a63', prose: 'Lora', ui: 'Figtree', tex: 'linen', much: 35, r: 12 },
  { id: 'river', name: 'Night river', desk: '#0a1220', ink: '#dbe6f2', side: '#10274a', glow: '#4d8fd1', prose: 'Spectral', ui: 'Figtree', tex: 'stars', much: 50, r: 16 },
  { id: 'fig', name: 'Fig', desk: '#170f1c', ink: '#eee1f0', side: '#3c1a48', glow: '#b45fc4', prose: 'Cormorant Garamond', ui: 'Figtree', tex: 'grain', much: 35, r: 18 },
  { id: 'shell', name: 'Shell', desk: '#fff6f3', ink: '#3a2024', side: '#a34a5c', glow: '#b83c56', prose: 'Lora', ui: 'Figtree', tex: 'linen', much: 30, r: 20 },
  { id: 'letter', name: 'Old letter', desk: '#f3e8d2', ink: '#33261a', side: '#5a3a22', glow: '#96431f', prose: 'IM Fell English', ui: 'Figtree', tex: 'lines', much: 35, r: 2 }
];
const FONTS = [['Literata', 'serif'], ['EB Garamond', 'serif'], ['Cormorant Garamond', 'serif'], ['Lora', 'serif'], ['Spectral', 'serif'], ['Crimson Pro', 'serif'], ['IM Fell English', 'serif'], ['Figtree', 'sans-serif'], ['Atkinson Hyperlegible', 'sans-serif'], ['Nunito', 'sans-serif'], ['Courier Prime', 'monospace'], ['Georgia', 'serif', true], ['system-ui', 'sans-serif', true]];
const TEXES = [['', 'None'], ['grain', 'Grain'], ['linen', 'Linen'], ['lines', 'Ruled lines'], ['web', 'Spider\'s web'], ['stars', 'Stars']];
let looks = [];
async function loadLooks() { looks = ((await Store.get('kv', 'looks')) || {}).list || []; }
const myLooks = () => looks.filter(x => !x.gone), allLooks = () => [...myLooks(), ...LOOKS], lookNow = () => allLooks().find(x => x.id === set.look) || LOOKS[0];
const keepLook = async x => { x = { ...x, at: Date.now() }; const v = await keepKv('looks', k => { const l = k.list || []; return { ...k, list: l.some(y => y.id === x.id) ? l.map(y => y.id === x.id ? x : y) : [...l, x] }; }); looks = v.list; return x; };

// ── mixing the colours ──
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = l => '#' + l.map(n => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return hex(x.map((n, i) => n + (y[i] - n) * k)); };
const light = h => { const [r, g, b] = rgb(h).map(n => { n /= 255; return n <= .03928 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const apart = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
// Moves a colour toward black or white until words in it can be read on what's behind it
const legible = (c, on, need = 4.5) => { const to = light(on) > .18 ? '#000000' : '#ffffff'; for (let k = 0; k <= 1; k += .06) { const m = mix(c, to, k); if (apart(m, on) >= need) return m; } return to; };
function colours(l) {
  const ink = legible(l.ink, l.desk, 7), onside = light(l.side) > .3 ? '#1c1113' : '#fbf1f1', btn = apart('#ffffff', l.glow) >= 4.5 ? l.glow : legible(l.glow, '#ffffff');
  return { desk: l.desk, ink, soft: legible(mix(ink, l.desk, .38), l.desk), line: mix(l.desk, ink, .17), panel: mix(mix(l.desk, l.side, .1), ink, .035), card: mix(l.desk, light(l.desk) > .5 ? '#ffffff' : ink, light(l.desk) > .5 ? .6 : .08), side: l.side, sidelit: mix(l.side, onside, .13), onside, sidesoft: legible(mix(onside, l.side, .28), l.side), hot: legible(l.glow, l.desk), btn, mark: mix(l.desk, l.glow, .38), faint: mix(l.desk, l.glow, .14) };
}
// ── papers, all drawn here ──
const svgUrl = s => 'url("data:image/svg+xml,' + encodeURIComponent(s).replace(/'/g, '%27') + '")';
function paper(kind, ink) {
  const box = (w, h, body) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`), r = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(77);
  if (kind === 'grain') return [box(220, 220, `<filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${light(ink) > .5 ? 1 : 0} 0 0 0 0 ${light(ink) > .5 ? 1 : 0} 0 0 0 0 ${light(ink) > .5 ? 1 : 0} 0 0 0 .55 0"/></filter><rect width="220" height="220" filter="url(#g)"/>`), 'auto', 'repeat'];
  if (kind === 'linen') return [box(8, 8, `<path d="M0 1h8M0 5h8" stroke="${ink}" stroke-opacity=".5" stroke-width=".7"/><path d="M1 0v8M5 0v8" stroke="${ink}" stroke-opacity=".32" stroke-width=".7"/>`), 'auto', 'repeat'];
  if (kind === 'lines') return [box(40, 40, `<path d="M0 39.5h40" stroke="${ink}" stroke-opacity=".6"/>`), 'auto', 'repeat'];
  if (kind === 'stars') return [box(420, 420, Array.from({ length: 70 }, () => `<circle cx="${(r() * 420).toFixed(1)}" cy="${(r() * 420).toFixed(1)}" r="${(.4 + r() * r() * 1.5).toFixed(2)}" fill="${ink}" fill-opacity="${(.35 + r() * .65).toFixed(2)}"/>`).join('')), 'auto', 'repeat'];
  if (kind === 'web') {                                  // an orb web hung from the top corner, its threads sagging between the spokes
    const n = 13, R = 1000, at = (i, d) => { const a = i / (n - 1) * Math.PI / 2; return [R - Math.cos(a) * d, Math.sin(a) * d]; }, f = p => p.map(x => x.toFixed(1)).join(' '); let d = ''; for (let i = 0; i < n; i++) d += `M${R} 0L${f(at(i, 960 + r() * 60))}`;
    for (let k = 1; k < 17; k++) { const D = 18 * k + 2.3 * k * k; for (let i = 0; i < n - 1; i++) { const a = at(i, D * (.98 + (i % 3) * .015)), b = at(i + 1, D * (.98 + ((i + 1) % 3) * .015)), c = at(i + .5, D * .9); d += `M${f(a)}Q${f(c)} ${f(b)}`; } }
    return [box(R, R, `<path d="${d}" fill="none" stroke="${ink}" stroke-opacity=".75" stroke-width="1.1"/>`), 'min(90vh,900px)', 'no-repeat'];
  }
  return ['none', 'auto', 'repeat'];
}
const fontsIn = new Set(['Literata', 'Figtree']);
const fontUrl = f => 'https://fonts.googleapis.com/css2?family=' + f.replace(/ /g, '+') + (f === 'IM Fell English' ? ':ital@0;1' : /Atkinson|Courier/.test(f) ? ':ital,wght@0,400;0,700;1,400' : ':ital,wght@0,400;0,600;1,400') + '&display=swap';
function bringFont(f) { const x = FONTS.find(y => y[0] === f); if (!x || x[2] || fontsIn.has(f)) return; fontsIn.add(f); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = fontUrl(f); document.head.append(l); }
const stack = f => { const x = FONTS.find(y => y[0] === f) || FONTS[0]; return `Blank,${x[2] ? x[0] : `"${x[0]}"`},${x[1] === 'serif' ? 'Georgia,serif' : x[1] === 'monospace' ? '"Courier New",monospace' : 'system-ui,sans-serif'}`; };

function look(trial) {
  const l = trial || lookNow(), d = document.documentElement, s = d.style, b = Lend.now.set.theme; const put = (k, v) => v == null ? s.removeProperty('--' + k) : s.setProperty('--' + k, v);
  const names = ['desk', 'ink', 'soft', 'line', 'panel', 'card', 'side', 'sidelit', 'onside', 'sidesoft', 'hot', 'btn', 'mark', 'faint'];
  if (l.auto) { const t = set.theme || (DEMO || !b ? 'auto' : b === 'light' ? 'light' : 'dark'); if (t !== 'auto') d.dataset.theme = t; else delete d.dataset.theme; names.forEach(n => put(n, null)); }
  else { d.dataset.theme = light(l.desk) > .3 ? 'light' : 'dark'; const c = colours(l); names.forEach(n => put(n, c[n])); }
  put('size', (set.size || 18) + 'px'); bringFont(l.prose); bringFont(l.ui); put('prose', stack(l.prose)); put('ui', stack(l.ui)); put('r', (l.r ?? 10) + 'px');
  const [img, size, rep] = paper(l.tex, l.auto ? '#777777' : l.ink); put('tex', img); put('texsize', size); put('texrep', rep); put('much', l.tex ? (l.much ?? 35) / 100 : 0); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = l.auto ? '#4b0d1a' : l.side; drawDrop(l); if (page) setTimeout(under);
}

// ── backdrops: this page's own, or the piece's, or everywhere ──
const WHERE = [['page', 'This page'], ['piece', 'This whole document'], ['all', 'Everywhere']];
const dropAt = w => w === 'page' ? page && page.drop : w === 'piece' ? piece && piece.drop : set.drop;
const dropNow = () => { for (const [w] of WHERE) { const d = dropAt(w); if (d && (d.none || shot(d.id))) return d.none ? null : d; } return null; };
let dropShown = '';
function drawDrop(l, trial) {
  const d = trial || dropNow(), box = $('drop'), s = document.documentElement.style; app.dataset.drop = d ? 'on' : '';
  if (!d) { box.innerHTML = ''; dropShown = ''; s.removeProperty('--sheer'); return; }
  s.setProperty('--dim', (d.dim ?? 45) / 100); s.setProperty('--blur', (d.blur ?? 2) + 'px'); s.setProperty('--sheer', (d.sheet ?? 55) + '%');
  if (dropShown !== d.id) { dropShown = d.id; box.innerHTML = pic(d.id, true); sharpen(box); }
}
const keepDrop = (w, d) => w === 'page' ? editRow('pages', page, { drop: d }) : w === 'piece' ? editRow('pieces', piece, { drop: d }) : keepSet({ drop: d });
function backdropSheet(w, id) {
  w = w || (WHERE.find(([x]) => dropAt(x)) || ['piece'])[0]; let d = { ...(dropAt(w) || {}) }; if (id) d = { ...d, id, none: false }; const back = () => { drawDrop(lookNow()); };
  const slide = (k, name, v, max, a, z) => `<label class="f" for="d-${k}">${name}</label><div class="slide"><small>${a}</small><input type="range" id="d-${k}" min="0" max="${max}" value="${v}"><small>${z}</small></div>`;
  const draw = () => {
    sheet('Backdrop', `<div class="bs" style="margin-top:0">${WHERE.map(([x, n]) => `<button class="b${x === w ? ' p' : ''}" data-w="${x}" aria-pressed="${x === w}">${n}</button>`).join('')}</div><div class="bs"><button class="b" id="dPick">${d.id ? 'Choose another picture' : 'Choose a picture'}</button>${d.id || d.none ? '<button class="b" id="dOff">Take it off here</button>' : ''}${w !== 'all' && !d.none ? '<button class="b" id="dNone">Keep this one bare</button>' : ''}</div>${d.none ? `<p class="soft">Bare, even where a wider backdrop is set.</p>` : ''}${d.id && shot(d.id) ? `<div class="trydrop">${pic(d.id, true)}<div class="trysheet">${ital(noPics(ed.value).trim().slice(0, 260) || 'Your words will sit here, over the picture.')}</div></div>${slide('dim', 'Dim it', d.dim ?? 45, 92, 'Vivid', 'Faint')}${slide('blur', 'Blur it', d.blur ?? 2, 30, 'Sharp', 'Soft')}${slide('sheet', 'The page behind your words', d.sheet ?? 55, 100, 'Clear', 'Solid')}<div class="bs"><button class="b p" id="dOk">Use it</button></div>` : ''}`, { closed: back });
    sharpen($('sheetBody')); $('sheetBody').querySelectorAll('[data-w]').forEach(b => { b.onclick = () => { w = b.dataset.w; const had = dropAt(w); d = had ? { ...had, ...(id && { id, none: false }) } : d.id ? { ...d } : {}; draw(); }; });
    for (const k of ['dim', 'blur', 'sheet']) if ($('d-' + k)) $('d-' + k).oninput = e => { d[k] = +e.target.value; drawDrop(null, d); };
    $('dPick').onclick = () => { back(); pickPic('A backdrop', x => backdropSheet(w, x)); }; if ($('dOff')) $('dOff').onclick = async () => { await keepDrop(w, null); back(); backdropSheet(w); }; if ($('dNone')) $('dNone').onclick = async () => { await keepDrop(w, { ...d, none: true }); back(); closeSheet(); toast('Bare from now on'); };
    if ($('dOk')) $('dOk').onclick = async () => { await keepDrop(w, { ...d, none: false, at: Date.now() }); closeSheet(); back(); }; if (d.id && !d.none) drawDrop(null, d); else back();
  }; draw();
}

// ── the sheet of looks ──
const swatch = l => { const c = l.auto ? null : colours(l); return `<span class="swatch" style="${c ? `--a:${c.desk};--b:${c.side};--c:${c.btn};--d:${c.ink}` : '--a:light-dark(#fff,#120c0e);--b:#4b0d1a;--c:#a8141e;--d:light-dark(#1b1214,#efe4e4)'};font-family:${esc(stack(l.prose)).replace(/&quot;/g, '\'')}"><i></i><b>Aa</b></span>`; };
function looksSheet() {
  const on = lookNow(); sheet('The look of it', `<div class="looks">${allLooks().map(l => `<button data-l="${esc(l.id)}" aria-pressed="${l.id === on.id}">${swatch(l)}<span>${esc(l.name)}</span></button>`).join('')}</div><div class="bs"><button class="b p" id="lEdit">Change ${esc(on.name)}</button><button class="b" id="lNew">Make a new one</button><button class="b" id="lDrop">Backdrop</button></div>${on.auto ? `<h3>Light or dark</h3><div class="bs" style="margin-top:0">${[['auto', 'Same as this device'], ['light', 'Light'], ['dark', 'Dark']].map(([v, n]) => `<button class="b" data-theme-pick="${v}" aria-pressed="${(set.theme || 'auto') === v}">${n}</button>`).join('')}</div>` : ''}<label class="f" for="sSize">Size of the words</label><div class="slide"><small>Small</small><input type="range" id="sSize" min="15" max="28" value="${set.size || 18}"><small>Large</small></div>`, { wide: true });
  const b = $('sheetBody'); b.querySelectorAll('[data-l]').forEach(x => { x.onclick = async () => { await keepSet({ look: x.dataset.l }); look(); looksSheet(); }; }); b.querySelectorAll('[data-theme-pick]').forEach(x => { x.onclick = async () => { await keepSet({ theme: x.dataset.themePick }); look(); looksSheet(); }; });
  $('sSize').oninput = e => { keepSet({ size: +e.target.value }); look(); }; $('lEdit').onclick = () => lookEdit(on); $('lNew').onclick = () => lookEdit(on, true); $('lDrop').onclick = () => backdropSheet();
}
function lookEdit(from, fresh) {
  const own = !fresh && looks.some(x => x.id === from.id), dark = document.documentElement.dataset.theme === 'dark' || !document.documentElement.dataset.theme && window.matchMedia && matchMedia('(prefers-color-scheme:dark)').matches;
  let done = false; const n = { ...(from.auto ? { desk: dark ? '#120c0e' : '#ffffff', ink: dark ? '#efe4e4' : '#1b1214', side: dark ? '#2d0a12' : '#4b0d1a', glow: '#a8141e' } : {}), ...from, auto: undefined, id: own ? from.id : Store.uid('l'), name: own ? from.name : fresh ? '' : from.name + ', mine' };
  const col = (k, name) => `<label class="col"><input type="color" data-c="${k}" value="${n[k]}">${name}</label>`, opts = (l, v) => l.map(([x, t]) => `<option value="${esc(x)}"${x === v ? ' selected' : ''}>${esc(t)}</option>`).join(''), fs = FONTS.map(f => [f[0], f[0] === 'system-ui' ? 'This device\'s own' : f[0]]);
  sheet(own ? from.name : 'A look of your own', `<label class="f" for="lName">Its name</label><input class="in" id="lName" value="${esc(n.name)}" placeholder="A mood, a story, a season"><h3>Colours</h3><div class="cols">${col('desk', 'The page')}${col('ink', 'The words')}${col('side', 'The list')}${col('glow', 'Buttons and glow')}</div><h3>Typefaces</h3><label class="f" for="lP">For your writing</label><select class="in" id="lP">${opts(fs, n.prose)}</select><label class="f" for="lU">For everything else</label><select class="in" id="lU">${opts(fs, n.ui)}</select><h3>Paper</h3><select class="in" id="lT" aria-label="Paper">${opts(TEXES, n.tex)}</select><label class="f" for="lM">How strongly it shows</label><div class="slide"><small>Faint</small><input type="range" id="lM" min="5" max="100" value="${n.much ?? 35}"><small>Strong</small></div><label class="f" for="lR">Edges</label><div class="slide"><small>Sharp</small><input type="range" id="lR" min="0" max="24" value="${n.r ?? 10}"><small>Soft</small></div><p class="readit" id="lTry">${ital(noPics(ed.value).trim().slice(0, 220) || 'Your words, in this look.')}</p><div class="bs"><button class="b p" id="lOk">Save this look</button>${own ? '<button class="b" id="lGone">Put it away</button>' : ''}</div>`, { closed: () => { if (!done) look(); } });
  const show = () => look(n); $('sheetBody').querySelectorAll('[data-c]').forEach(i => { i.oninput = () => { n[i.dataset.c] = i.value; show(); }; }); $('lP').onchange = () => { n.prose = $('lP').value; show(); }; $('lU').onchange = () => { n.ui = $('lU').value; show(); }; $('lT').onchange = () => { n.tex = $('lT').value; show(); }; $('lM').oninput = () => { n.much = +$('lM').value; show(); }; $('lR').oninput = () => { n.r = +$('lR').value; show(); }; show();
  $('lOk').onclick = async () => { n.name = $('lName').value.trim() || 'My look ' + (myLooks().length + 1); done = true; const was = own && looks.find(x => x.id === n.id); if (was) { const { past, ...w } = was; n.past = [w, ...(past || [])]; } await keepLook(n); await keepSet({ look: n.id }); look(); looksSheet(); toast(n.name + ' is saved'); };
  if ($('lGone')) $('lGone').onclick = async () => { done = true; await keepLook({ ...from, gone: Date.now() }); await keepSet({ look: '' }); look(); looksSheet(); toast(from.name + ' is put away', 'Bring it back', async () => { await keepLook({ ...from, gone: 0 }); await keepSet({ look: from.id }); look(); looksSheet(); }); };
}
const LOOK_DO = { ...PIC_DO, looks: looksSheet, backdrop: () => backdropSheet() };
// Pictures can be pasted or dropped straight onto the page, and the cursor steps over them
function lookStart() {
  let last = 0; document.addEventListener('selectionchange', () => { if (document.activeElement !== ed || !HAS_PIC.test(ed.value)) return; const a = ed.selectionStart; if (a === ed.selectionEnd) { const to = offPic(ed.value, a, a < last); if (to !== a) ed.setSelectionRange(to, to); last = to; } });
  const files = d => [...((d && d.files) || [])].filter(f => /^image\//.test(f.type)), take = async fs => { for (const x of await addFiles(fs)) await putOnPage(x.id); };
  // Copied words leave the pictures behind. Cut words take them along when they're pasted back in the studio.
  let cut = null; const lift = e => { const a = ed.selectionStart, b = ed.selectionEnd, raw = ed.value.slice(a, b); if (!e.clipboardData || !HAS_PIC.test(raw)) return; e.preventDefault(); const clean = noPics(raw); e.clipboardData.setData('text/plain', clean); cut = null; if (e.type === 'cut') { cut = { clean, raw }; ed.setRangeText('', a, b, 'end'); typed(); } };
  ed.addEventListener('copy', lift); ed.addEventListener('cut', lift); ed.addEventListener('paste', e => { const t = e.clipboardData && e.clipboardData.getData('text/plain').replace(/\r/g, ''); if (cut && t === cut.clean) { e.preventDefault(); ed.setRangeText(cut.raw, ed.selectionStart, ed.selectionEnd, 'end'); cut = null; typed(); } });
  ed.addEventListener('paste', e => { const f = files(e.clipboardData); if (f.length && !e.clipboardData.getData('text/plain')) { e.preventDefault(); take(f); } });
  $('desk').addEventListener('dragover', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); }); $('desk').addEventListener('drop', e => { const f = files(e.dataTransfer); if (f.length) { e.preventDefault(); take(f); } });
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (page) drawPics(); }).observe($('paper'));
}
