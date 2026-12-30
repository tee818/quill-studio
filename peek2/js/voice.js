// ── Reading aloud, and speaking instead of typing ───────────────────────────
// Uses the voices and keys already set up in Bloodink. Choosing another voice here
// is kept here, so Bloodink's own choice stays as it was.
'use strict';
const FISH0 = ['391c62f379264216853c1f19dc8c8479', '78e38404355e4778818e9cde3c93c1bf', '04e9ab898fb44ccd9b7ac2357439d6ec'];
const DEEP = 'jupiter apollo arcas aries atlas draco hermes hyperion mars neptune odysseus orion orpheus pluto saturn zeus thalia andromeda helena luna cordelia athena hera selene'.split(' ');
const KOKO = [['am_michael', 'Michael, warm, American'], ['am_fenrir', 'Fenrir, deeper, American'], ['am_onyx', 'Onyx, American'], ['am_echo', 'Echo, American'], ['am_eric', 'Eric, American'], ['am_liam', 'Liam, American'], ['am_puck', 'Puck, lighter, American'], ['bm_george', 'George, British'], ['bm_lewis', 'Lewis, low, British'], ['bm_daniel', 'Daniel, British'], ['bm_fable', 'Fable, soft, British'], ['af_heart', 'Heart, American'], ['af_bella', 'Bella, American'], ['af_nicole', 'Nicole, whispering, American'], ['bf_emma', 'Emma, British']];
const ENGINES = { fish: 'Fish', own: 'The voice you made', deepgram: 'Deepgram', azure: 'Azure', kokoro: 'Kokoro, free on this device', device: 'This device\'s own voice' };
const EARS = { groq: 'Groq', local: 'Whisper, free on this device', browser: 'The browser\'s own' };
const fishId = v => (String(v || '').match(/[0-9a-f]{32}/i) || [''])[0].toLowerCase();

// What's chosen here comes first, then what Bloodink has
const vs = (k, d) => { const h = (set.voice || {})[k]; return h != null && h !== '' ? h : Lend.now.set[k] != null && Lend.now.set[k] !== '' ? Lend.now.set[k] : d; };
const setVoice = o => keepSet({ voice: { ...(set.voice || {}), ...o } });
function engines() {
  const l = []; if (Models.key('fishKey')) l.push('fish'); if (Lend.now.set.ownPcUrl && Lend.now.set.ownPcKey || Models.key('fishKey') && fishId(Lend.now.set.fishVoice)) l.push('own');
  if (Models.key('deepgramKey')) l.push('deepgram'); if (Models.key('voiceKey')) l.push('azure'); if (!DEMO) l.push('kokoro'); if (window.speechSynthesis) l.push('device'); return l;
}
function engine() {
  const l = engines(), want = (set.voice || {}).engine || { fishlib: 'fish' }[Lend.now.set.voiceEngine] || Lend.now.set.voiceEngine;
  return l.includes(want) ? want : l.includes('fish') && !want ? 'fish' : l.includes('deepgram') ? 'deepgram' : l.includes('azure') ? 'azure' : l.includes('device') ? 'device' : l[0] || '';
}
function fishVoices() {
  const gone = [...(Lend.now.set.fishRemoved || []), ...(vs('fishGone', []))].map(fishId), l = [], put = (id, name) => { id = fishId(id); if (id && !gone.includes(id) && !l.some(v => v.id === id)) l.push({ id, name: (vs('fishNames', {}))[id] || name || '' }); };
  ((set.voice || {}).fishAdded || []).forEach(v => put(v.id, v.name)); (Lend.now.set.fishVoices || []).forEach(v => put(v.id, v.name)); FISH0.forEach(id => put(id)); return l;
}
const fishNow = () => { const l = fishVoices(), id = fishId((set.voice || {}).fishVoice || Lend.now.set.fishLibVoice); return (l.find(v => v.id === id) || l[0] || {}).id || ''; };
const voiceName = () => { const e = engine(); if (e === 'fish') { const l = fishVoices(), i = l.findIndex(v => v.id === fishNow()); return 'Fish' + (l[i] ? ', ' + (l[i].name || 'voice ' + (i + 1)) : ''); } if (e === 'deepgram') { const m = String(vs('deepgramVoice', 'aura-2-jupiter-en')).split('-')[2] || ''; return 'Deepgram, ' + m.charAt(0).toUpperCase() + m.slice(1); } if (e === 'kokoro') return 'Kokoro, ' + (KOKO.find(k => k[0] === vs('kokoroVoice', 'am_michael')) || KOKO[0])[1].split(',')[0]; return ENGINES[e] || ''; };
const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
const ears = () => DEMO ? [] : [Models.key('groqKey') && canRecord() && 'groq', canRecord() && window.Worker && 'local', SR() && 'browser'].filter(Boolean);
const earNow = () => { const l = ears(), w = vs('hearEngine', ''); return l.includes(w) ? w : l[0] || ''; };
const voiceLine = () => (engine() ? 'Reads with ' + voiceName() + '. ' : 'No voice is set up yet. ') + (DEMO ? 'The mic and the fuller voices work in the real app, not in this preview.' : earNow() ? 'Listens with ' + EARS[earNow()] + '.' : 'This browser can\'t reach a microphone.');

// ── cutting a page into breaths ──
// Each piece remembers where it sits on the page, so the words can glow as they're read
function breaths(text, size, first) {
  const out = []; let a = 0; const re = /[^.!?…\n]*[.!?…]*["”’')\]*_]*\s*/g; let m, from = 0, room = first || size;
  const cut = (x, y) => { const say = text.slice(x, y).replace(/[\uE000-\uF8FF]/g, ' ').replace(/^={3,}$/gm, ' ').replace(/^\s*(#+|\*\s*\*\s*\*|-{3,})\s*/gm, '').replace(/[*_`~]/g, '').replace(/\s+/g, ' ').trim(); if (/[\p{L}\p{N}]/u.test(say)) { out.push({ a: x, b: y, say }); room = size; } };
  while ((m = re.exec(text)) && m[0]) {
    let end = m.index + m[0].length;
    if (end - from > room && m.index > from) { cut(from, m.index); from = m.index; }
    while (end - from > size) { let k = text.lastIndexOf(' ', from + size); if (k <= from) k = from + size; cut(from, k); from = k; }
    if (/\n\s*$/.test(m[0]) && end - from > room * .5) { cut(from, end); from = end; }
    if (re.lastIndex >= text.length) break;
  }
  if (from < text.length) cut(from, text.length); return out;
}

// ── each place a voice can come from: words in, sound out ──
async function sound(url, o, who) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 90000); let r;
  try { r = await fetch(url, { ...o, signal: c.signal }); } catch (_) { throw new Error(who + ' didn\'t answer. Check the connection and try again'); } finally { clearTimeout(t); }
  if (!r.ok) { let m = ''; try { const j = await r.json(); m = j.message || j.detail || ''; } catch (_) {} throw new Error(r.status === 401 || r.status === 403 ? who + ' didn\'t accept the key' : r.status === 402 ? who + ' says this needs credit on your account' : r.status === 429 ? who + ' wants a short rest. Try again in a minute' : who + ' had a problem (' + r.status + (m ? ': ' + m : '') + ')'); }
  const b = await r.blob(); if (!b.size) throw new Error(who + ' sent no sound'); return b;
}
const fishMake = (id, lively) => say => sound('https://api.fish.audio/v1/tts', { method: 'POST', headers: { Authorization: 'Bearer ' + Models.key('fishKey').trim(), 'Content-Type': 'application/json', model: 's3-pro-free' }, body: JSON.stringify({ text: say, reference_id: id, format: 'mp3', mp3_bitrate: 128, latency: 'balanced', temperature: Math.round((.5 + (lively - .2) * .5) * 100) / 100 }) }, 'Fish');
function wav(parts, rate) { const n = parts.reduce((s, p) => s + p.byteLength, 0), h = new DataView(new ArrayBuffer(44)), w = (o, s) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); h.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true); h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, 'data'); h.setUint32(40, n, true); return new Blob([h, ...parts], { type: 'audio/wav' }); }
const pcm = f => { const o = new Int16Array(f.length); for (let i = 0; i < f.length; i++) o[i] = Math.max(-1, Math.min(1, f[i])) * 32767; return o.buffer; };
const Deep = (() => {
  let ws = null, name = '', wait = null, bits = [], sent = [], line = Promise.resolve();
  const fail = m => { const w = wait; wait = null; ws = null; if (w) w.no(new Error(m)); };
  const open = () => new Promise((ok, no) => {
    const v = vs('deepgramVoice', 'aura-2-jupiter-en'), sp = +vs('deepgramSpeed', 1) || 1, n = v + sp; if (ws && ws.readyState === 1 && name === n) return ok(); if (ws) try { ws.onclose = null; ws.close(); } catch (_) {}
    let s; try { s = new WebSocket(`wss://api.deepgram.com/v1/speak?model=${encodeURIComponent(v)}&encoding=linear16&sample_rate=24000${sp !== 1 ? '&speed=' + sp : ''}`, ['token', Models.key('deepgramKey').trim()]); } catch (_) { return no(new Error('Deepgram couldn\'t be reached')); }
    s.binaryType = 'arraybuffer'; name = n; let up = false; s.onopen = () => { up = true; ws = s; ok(); };
    s.onmessage = e => { if (typeof e.data !== 'string') return void bits.push(e.data); let d = {}; try { d = JSON.parse(e.data); } catch (_) {} if (d.type === 'Flushed') { const w = wait, b = bits; wait = null; bits = []; if (w) b.length ? w.ok(wav(b, 24000)) : w.no(new Error('Deepgram sent no sound')); } else if (d.type === 'Error' || d.err_msg) fail('Deepgram stopped: ' + (d.err_msg || d.description || 'no reason given')); };
    s.onerror = s.onclose = () => { if (!up) no(new Error('Deepgram didn\'t open. Its key may need another look')); else if (ws === s) fail('Deepgram closed the line'); };
  });
  const one = async say => {
    for (;;) { const t = Date.now(); sent = sent.filter(x => t - x[0] < 60000); if (!sent.length || sent.reduce((s, x) => s + x[1], 0) + say.length <= 2400) break; await pause(1000); } sent.push([Date.now(), say.length]);
    await open(); bits = []; return new Promise((ok, no) => { wait = { ok, no }; ws.send(JSON.stringify({ type: 'Speak', text: say })); ws.send(JSON.stringify({ type: 'Flush' })); });
  };
  return { make: say => { const p = line.then(() => one(say)); line = p.catch(() => {}); return p; }, shut() { if (ws) { const s = ws; ws = null; s.onclose = null; try { s.send(JSON.stringify({ type: 'Close' })); s.close(); } catch (_) {} } wait = null; } };
})();
const pause = ms => new Promise(r => setTimeout(r, ms));
// Work that would freeze the page is done beside it
function side(code) { const w = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })), { type: 'module' }), open = new Map(); let n = 0; w.onmessage = e => { const d = e.data; if (d.at != null) return void (open.get(d.id) || {}).say?.(d.at); const o = open.get(d.id); open.delete(d.id); if (o) d.error ? o.no(new Error(d.error)) : o.ok(d); }; w.onerror = () => { open.forEach(o => o.no(new Error('It couldn\'t start on this device'))); open.clear(); }; return (m, move, say) => new Promise((ok, no) => { const id = ++n; open.set(id, { ok, no, say }); w.postMessage({ ...m, id }, move || []); }); }
let koko = null, whisper = null, whisperName = '';
const got1 = d => d && d.status === 'progress' && d.total ? Math.round(d.loaded / d.total * 100) : null;
async function kokoMake(say, note) {
  koko = koko || side(`let t;const P=import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js');onmessage=async e=>{const {id,text,voice,speed}=e.data;try{const K=(await P).KokoroTTS;t=t||K.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'wasm',progress_callback:p=>postMessage({id,at:{status:p.status,loaded:p.loaded,total:p.total}})});const a=await (await t).generate(text,{voice,speed}),f=a.audio;postMessage({id,f,rate:a.sampling_rate},[f.buffer]);}catch(x){postMessage({id,error:String(x&&x.message||x)});}};`);
  try { const d = await koko({ text: say, voice: vs('kokoroVoice', 'am_michael'), speed: +vs('kokoroSpeed', .95) }, [], p => { const n = got1(p); if (n != null && note) note('The voice is downloading, once: ' + n + '%'); }); return wav([pcm(d.f)], d.rate); } catch (e) { koko = null; throw new Error('Kokoro couldn\'t start: ' + e.message); }
}
const xml = t => t.replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', '\'': '&apos;' }[c]));
function maker(e, note, who) {
  const lively = +vs('fishLibLively', .5);
  if (e === 'fish') return { size: 400, make: fishMake(who || fishNow(), lively), rate: +vs('fishLibSpeed', 1) };
  if (e === 'own') { const L = Lend.now.set, rate = +(L.ownSpeed || 1), base = String(L.ownPcUrl || '').trim().replace(/\/+$/, ''), f = fishId(L.fishVoice) && Models.key('fishKey') ? fishMake(fishId(L.fishVoice), +(L.ownLively || .5)) : null, pc = base && L.ownPcKey ? say => sound((/^https?:/i.test(base) ? base : 'https://' + base) + '/speak', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ key: L.ownPcKey, text: say, feeling: '' }) }, 'Your computer') : null; return { size: 300, rate, make: pc && f && L.ownWhere !== 'computer' ? say => pc(say).catch(() => f(say)) : L.ownWhere === 'fish' && f ? f : pc || f }; }
  if (e === 'deepgram') return { size: 600, make: Deep.make, rate: 1 };
  if (e === 'azure') return { size: 900, rate: 1, make: say => sound(`https://${encodeURIComponent(String(vs('voiceRegion', 'eastus')).trim())}.tts.speech.microsoft.com/cognitiveservices/v1`, { method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': Models.key('voiceKey').trim(), 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3' }, body: `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US"><voice name="${xml(String(vs('voiceCustom', '') || vs('voiceName', 'en-US-Jimmie:DragonHDFlashLatestNeural')))}">${xml(say)}</voice></speak>` }, 'Azure') };
  if (e === 'kokoro') return { size: 180, rate: 1, make: say => kokoMake(say, note) };
  return null;
}

// ── the player ──
const Aloud = (() => {
  let run = 0, st = null, el = null;
  const QUIET = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  const audio = () => el || (el = new Audio());
  function draw() {
    const p = $('player'); if (st && st.quiet) return; if (!st) { if (!Ear.on()) p.hidden = true; if ($('under')) under(); return; } p.hidden = false; p.setAttribute('aria-label', 'Reading aloud'); const more = st.i < st.l.length - 1;
    const line = st.failed ? `<span class="err">${esc(st.failed)}</span>` : `<b>${esc(st.title)}</b><span class="soft">${esc(st.note || (st.held ? 'Paused' : st.wait ? 'Getting the voice ready' : 'Reading with ' + voiceName()))}</span>`;
    const h = `<div class="pline" aria-live="polite">${line}</div><div class="pbtns"><button class="ic" data-do="aloudBack" aria-label="Back a little"${st.i ? '' : ' disabled'}>${I('left')}</button>${st.failed ? '<button class="b p" data-do="aloudAgain">Try again</button>' : `<button class="ic p" data-do="aloudHold" aria-label="${st.held ? 'Go on reading' : 'Pause'}">${I(st.held ? 'play' : 'pause')}</button>`}<button class="ic" data-do="aloudOn" aria-label="On a little"${more ? '' : ' disabled'}>${I('right')}</button><button class="ic" data-do="aloudStop" aria-label="Stop reading">${I('x')}</button></div>`;
    if (p.dataset.h !== h) { p.dataset.h = h; p.innerHTML = h; } if (st.page) { under(); const m = $('under').querySelector('s'), b = $('scroll').getBoundingClientRect(), r = m && m.getBoundingClientRect(); if (r && (r.bottom > b.bottom - 90 || r.top < b.top)) $('scroll').scrollTop += r.top - b.top - b.height * .3; }
  }
  const get = s => st.made[s] || (st.made[s] = st.m.make(st.l[s].say).then(b => URL.createObjectURL(b)).catch(e => { if (st) delete st.made[s]; throw e; }));
  async function piece() {
    const my = ++run, s = st; if (!s) return; if (s.i >= s.l.length) { if (s.open) { s.idle = true; return; } return stop(); } s.failed = ''; s.wait = true; s.note = ''; draw();
    if (!s.m) {
      const u = new SpeechSynthesisUtterance(s.l[s.i].say), v = speechSynthesis.getVoices().find(x => x.name === vs('deviceVoice', '')); if (v) u.voice = v; u.rate = +vs('deviceSpeed', .95); s.u = u;
      u.onstart = () => { if (my === run) { s.wait = false; draw(); } }; u.onend = () => { if (my === run && !s.held) { s.i++; piece(); } }; u.onerror = e => { if (my === run && !/interrupt|cancel/.test(e.error)) { s.failed = 'This device\'s voice stopped'; draw(); } };
      speechSynthesis.cancel(); if (!s.held) speechSynthesis.speak(u); return;
    }
    try {
      const url = await get(s.i); if (my !== run) return; s.wait = false; s.note = ''; const a = audio(); a.src = url; a.playbackRate = a.defaultPlaybackRate = s.m.rate || 1; if ('preservesPitch' in a) a.preservesPitch = true;
      a.onended = () => { if (my === run) { s.i++; piece(); } }; a.onerror = () => { if (my === run) { s.failed = 'That bit of sound wouldn\'t play'; draw(); } };
      draw(); if (s.i + 1 < s.l.length) get(s.i + 1).catch(() => {}); if (!s.held) await a.play();
    } catch (e) { if (my !== run) return; s.wait = false; s.failed = e.name === 'NotAllowedError' ? 'The browser wants one more tap before it plays' : e.message; draw(); }
  }
  // text, then where it came from: a title, an id for its button, the page and spot it starts at
  // Opens the sound with the person's own tap, so the browser lets a voice follow later
  function wake() { const a = audio(); a.onended = a.onerror = null; a.src = QUIET; const p = a.play(); if (p && p.catch) p.catch(() => {}); }
  // For talking out loud: sentences are handed over one after another as they're written
  function begin(o) { stop(); const e = engine(); if (!e) return false; st = { l: [], m: maker(o.voice ? 'fish' : e, () => {}, o.voice), i: 0, made: [], held: false, off: 0, open: true, idle: true, ...o }; return true; }
  function more(text) { const s = st; if (!s || !s.open) return; const n = s.m ? s.m.size : 220, l = breaths(text, n, s.l.length ? n : Math.min(160, n)); if (!l.length) return; s.l.push(...l); if (s.idle) { s.idle = false; piece(); } else if (s.m && !s.wait && s.l[s.i + 1]) get(s.i + 1).catch(() => {}); }
  function play(text, o = {}) {
    if (Talk.on && /hear|think|speak/.test(Talk.state)) Talk.hold(); stop(); Ear.stop(); const e = engine(); if (!e) return DO.voices(); const m = maker(o.voice ? 'fish' : e, t => { if (st) { st.note = t; draw(); } }, o.voice), l = breaths(text, m ? m.size : 220, m ? Math.min(160, m.size) : 160); if (!l.length) return toast('There are no words there to read');
    if (m) wake();
    st = { l, m, i: 0, made: [], held: false, title: 'Reading', off: 0, ...o }; piece(); return true;
  }
  function stop() { run++; const s = st; st = null; if (!s) return; if (el) { try { el.pause(); } catch (_) {} el.onended = el.onerror = null; } try { speechSynthesis.cancel(); } catch (_) {} Deep.shut(); s.made.forEach(p => p && p.then(u => URL.revokeObjectURL(u)).catch(() => {})); draw(); if (s.done) s.done(); }
  function hold() { if (!st) return; st.held = !st.held; if (!st.m) { if (st.held) { run++; speechSynthesis.cancel(); draw(); } else piece(); return; } if (st.held) audio().pause(); else if (!st.wait) audio().play().catch(() => piece()); draw(); }
  const jump = d => { if (!st) return; st.i = Math.max(0, Math.min(st.l.length - 1, st.i + d)); if (el) el.pause(); piece(); };
  return { play, stop, hold, jump, wake, begin, more, pauseIt: on => { if (st && !!st.held !== on) hold(); }, get busy() { return !!st && !st.idle; }, get voicing() { return !!st && !st.idle && !st.wait && !st.failed; }, get saying() { return st && st.l[st.i] ? st.l[st.i].say : ''; }, get trouble() { return st ? st.failed : ''; }, again: () => piece(), get id() { return st ? st.id : ''; }, get on() { return !!st; }, spot(p) { return st && st.page === p && st.l[st.i] && st.src && !st.wait ? [st.off + st.l[st.i].a, st.off + st.l[st.i].b, st.src] : null; } };
})();
// The words being read, found again if the page has been written on since
function readingAt(pageId, t) { const s = Aloud.spot(pageId); if (!s) return null; let [a, b, src] = s; const w = src.slice(a, b), k = w.length - w.trimEnd().length; b -= k; a += w.length - w.trimStart().length; const want = src.slice(a, b); if (t.slice(a, b) === want) return [a, b]; const at = t.indexOf(want); return at < 0 ? null : [at, at + want.length]; }
function readPage(from, to) {
  const t = ed.value, a = from || 0, b = to == null ? t.length : to; Aloud.play(t.slice(a, b), { title: page.title || docName(piece) || 'This page', id: 'page', page: page.id, off: a, src: t });
}

// ── speaking instead of typing ──
const Ear = (() => {
  let s = null, seq = 0;
  const on = () => !!s;
  function draw() {
    const p = $('player'); document.querySelectorAll('.mic').forEach(b => b.setAttribute('aria-pressed', String(!!s && !s.over && s.box === b.dataset.for))); if (!s) { if (!Aloud.on) p.hidden = true; return; }
    p.hidden = false; p.dataset.h = ''; p.setAttribute('aria-label', 'Speaking'); const left = s.q.filter(x => !x.done).length;
    p.innerHTML = `<div class="pline" aria-live="polite">${s.failed ? `<span class="err">${esc(s.failed)}</span><span class="soft">What you said is kept until it's written down</span>` : `<b>${s.over ? 'Writing down what you said' : 'Listening'}</b><span class="soft">${esc(s.note || s.half || (s.over ? '' : 'Say it, then tap Done'))}</span>`}</div><div class="pbtns">${s.failed ? '<button class="b p" data-do="earAgain">Try again</button><button class="b" data-do="earSave">Keep the sound</button>' : ''}${s.over ? '' : '<button class="b p" data-do="earDone">Done</button>'}${s.over && left && !s.failed ? '' : s.over ? `<button class="ic" data-do="earDrop" aria-label="Close">${I('x')}</button>` : ''}</div>`;
  }
  // Puts words where the cursor was, in the page or in a box, even if it's been typed in since
  function put(words) {
    words = words.replace(/\s+/g, ' ').trim(); if (!words || !s) return;
    if (s.box === 'ed') {
      if (!page || page.id !== s.page) { s.lost.push(words); return; }
      const t = ed.value; let k = 0; while (k < t.length && k < s.was.length && t[k] === s.was[k]) k++; if (k < s.at) s.at = Math.max(k, Math.min(t.length, s.at + t.length - s.was.length));
      const w = (s.at && !/[\s(“"‘—-]$/.test(t.slice(0, s.at)) ? ' ' : '') + words + (/^[\p{L}\p{N}]/u.test(t.slice(s.at)) ? ' ' : ''); const now = t.slice(0, s.at) + w + t.slice(s.at); setText(now, 'Spoken in', s.at, s.at); s.at += w.length; s.was = now; return;
    }
    const b = $(s.box); if (!b) { s.lost.push(words); return; } const v = b.value, at = Math.min(s.at, v.length) || v.length, w = (at && !/\s$/.test(v.slice(0, at)) ? ' ' : '') + words; b.value = v.slice(0, at) + w + v.slice(at); s.at = at + w.length; b.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function finish() { if (!s || !s.over || s.q.some(x => !x.done)) return draw(); const l = s.lost, go = s.after; s = null; draw(); if (go) go(); if (l.length) { const t = l.join(' '); toast('The page changed while you were speaking', 'Copy the words', () => copy(t)); } }
  async function groq(blob) {
    const f = new FormData(); f.append('file', blob, 'speech.' + (/mp4/.test(blob.type) ? 'mp4' : /ogg/.test(blob.type) ? 'ogg' : 'webm')); f.append('model', 'whisper-large-v3'); f.append('response_format', 'json'); let r;
    try { r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + Models.key('groqKey').trim() }, body: f }); } catch (_) { throw new Error('Groq didn\'t answer'); }
    if (!r.ok) throw Object.assign(new Error(r.status === 401 ? 'Groq didn\'t accept the key' : 'Groq had a problem (' + r.status + ')'), { last: r.status === 401 }); return (await r.json()).text || '';
  }
  async function local(blob, tell) {
    const name = 'onnx-community/whisper-' + vs('hearModel', 'base.en'), C = window.AudioContext || window.webkitAudioContext, c = new C(), d = await c.decodeAudioData(await blob.arrayBuffer()); c.close();
    const o = new OfflineAudioContext(1, Math.max(1, Math.ceil(d.duration * 16000)), 16000), n = o.createBufferSource(); n.buffer = d; n.connect(o.destination); n.start(); const f = (await o.startRendering()).getChannelData(0).slice();
    if (!whisper || whisperName !== name) { whisperName = name; whisper = side(`let p;const L=import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js');onmessage=async e=>{const {id,f,name}=e.data;try{const T=await L;T.env.allowLocalModels=false;p=p||T.pipeline('automatic-speech-recognition',name,{dtype:'q8',device:'wasm',progress_callback:x=>postMessage({id,at:{status:x.status,loaded:x.loaded,total:x.total}})});const r=await (await p)(f,f.length>464000?{chunk_length_s:30,stride_length_s:5}:{});postMessage({id,text:r.text});}catch(x){postMessage({id,error:String(x&&x.message||x)});}};`); }
    try { return (await whisper({ f, name }, [], p => { const g = got1(p); if (g != null && tell) tell(g); })).text || ''; } catch (e) { whisper = null; throw new Error('Whisper couldn\'t start: ' + e.message); }
  }
  async function work() {
    if (!s || s.busy || s.failed) return; const me = s, x = me.q.find(q => !q.done); if (!x) return finish(); me.busy = true;
    for (let i = 0; ; i++) { try { const t = await (me.kind === 'groq' ? groq : local)(x.blob, g => { if (s === me) { me.note = 'Learning to listen, once: ' + g + '%'; draw(); } }); if (s !== me) return; me.note = ''; x.done = true; put(/^\s*[[(][^\])]*[\])]\s*$/.test(t) ? '' : t); break; } catch (e) { if (s !== me) return; if (i >= 2 || e.last || me.kind === 'local') { me.failed = e.message; break; } await pause(1200 * (i + 1)); } }
    me.busy = false; if (me.failed) draw(); else work();
  }
  function tape(me) {
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)), r = new MediaRecorder(me.mic, type ? { mimeType: type } : {}), bits = []; me.rec = r;
    r.ondataavailable = e => { if (e.data && e.data.size) bits.push(e.data); }; r.onstop = () => { clearTimeout(me.clock); if (bits.length) me.q.push({ blob: new Blob(bits, { type: r.mimeType || type || 'audio/webm' }) }); if (!me.over) tape(me); else me.mic.getTracks().forEach(t => t.stop()); draw(); work(); };
    r.start(); me.clock = setTimeout(() => { if (r.state !== 'inactive') r.stop(); }, 45000);
  }
  async function start(box) {
    if (s) { if (!s.over) { const same = s.box === box; stop(); if (same) return; } else if (s.failed || s.q.some(x => !x.done)) return toast('One moment. The last words are still being written down'); s = null; }
    if (Talk.on && /hear|think|speak/.test(Talk.state)) await Talk.hold(); const kind = earNow(), b = $(box); if (!kind) return toast('This browser can\'t reach a microphone'); if (!b) return; Aloud.stop();
    const me = s = { id: ++seq, box, kind, at: document.activeElement === b || box === 'ed' ? b.selectionEnd : b.value.length, was: ed.value, page: page && page.id, q: [], lost: [], half: '', note: '', failed: '', over: false };
    if (kind === 'browser') {
      const R = SR(), e = new R(); let n = 0; e.lang = 'en-US'; e.interimResults = true; e.continuous = true; me.sr = e;
      e.onresult = x => { if (s !== me) return; let half = ''; for (let i = n; i < x.results.length; i++) { const r = x.results[i]; if (r.isFinal) { put(r[0].transcript); n = i + 1; } else half += r[0].transcript; } me.half = half; draw(); };
      e.onerror = x => { if (/not-allowed|service/.test(x.error)) { me.over = true; toast('The browser is keeping the microphone off for this page'); } }; e.onend = () => { n = 0; if (s === me && !me.over) { try { return e.start(); } catch (_) {} } if (s === me) { if (me.half) put(me.half); me.over = true; finish(); } };
      try { e.start(); } catch (_) { s = null; } return draw();
    }
    me.note = 'Opening the microphone'; draw();
    try { me.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (_) { if (s === me) s = null; draw(); return toast('The browser is keeping the microphone off for this page'); }
    if (s !== me || me.over) { me.mic.getTracks().forEach(t => t.stop()); if (s === me) finish(); return; } me.note = ''; tape(me); draw();
  }
  function stop(after) { if (!s) return; if (after) s.after = after; if (s.over) return; s.over = true; if (s.sr) { try { s.sr.stop(); } catch (_) {} } else if (s.rec && s.rec.state !== 'inactive') s.rec.stop(); draw(); }
  // One stretch of sound to words, tried three times where the connection may be at fault
  async function hear(blob, kind, tell) { for (let i = 0; ; i++) try { return await (kind === 'groq' ? groq : local)(blob, tell); } catch (e) { if (i >= 2 || e.last || kind !== 'groq') throw e; await pause(1200 * (i + 1)); } }
  return { on, start, stop, draw, hear, again() { if (s) { s.failed = ''; draw(); work(); } }, save() { if (s) s.q.filter(x => !x.done).forEach((x, i) => handOver('Spoken words ' + (i + 1) + (/mp4/.test(x.blob.type) ? '.mp4' : /ogg/.test(x.blob.type) ? '.ogg' : '.webm'), x.blob, x.blob.type)); }, drop() { if (s && s.over) { s = null; draw(); } } };
})();
const canHear = () => !!earNow();
const mic = id => canHear() ? `<button class="ic mic" data-do="mic" data-for="${id}" aria-label="Speak it" aria-pressed="false">${I('mic')}</button>` : '';

// ── choosing the voice and the mic ──
function voices() {
  const l = engines(), e = engine(), V = Lend.now.set, has = k => !!Models.key(k), opt = (v, n, c) => `<option value="${esc(v)}"${v === c ? ' selected' : ''}>${esc(n)}</option>`;
  const speed = (k, d, lo, hi) => `<label class="f" for="v-${k}">How fast: <span>${(+vs(k, d)).toFixed(2)}</span></label><input type="range" id="v-${k}" data-vs="${k}" min="${lo}" max="${hi}" step="0.05" value="${+vs(k, d)}">`;
  const body = { fish: () => `${fishVoices().map((v, i) => `<div class="row"><button class="name" data-fish="${v.id}" aria-pressed="${v.id === fishNow()}">${esc(v.name || 'Voice ' + (i + 1))}<small>${v.id === fishNow() ? 'Reading now' : 'Tap to use it'}</small></button><button class="b" data-fname="${v.id}">Name</button><button class="b" data-fgone="${v.id}">Take off</button></div>`).join('')}<label class="f" for="vFish">Add a voice from Fish: its page address, or its id</label><div class="sayrow"><input class="in" id="vFish" autocomplete="off"><button class="b" id="vFishAdd">Add</button></div>${speed('fishLibSpeed', 1, .7, 1.4)}<label class="f" for="v-fishLibLively">How lively: <span>${(+vs('fishLibLively', .5)).toFixed(2)}</span></label><input type="range" id="v-fishLibLively" data-vs="fishLibLively" min="0.2" max="1" step="0.05" value="${+vs('fishLibLively', .5)}">`,
    own: () => `<p class="soft">The voice you made in Bloodink, from ${V.ownPcUrl && V.ownPcKey ? 'your computer' + (fishId(V.fishVoice) ? ', or Fish when the computer is off' : '') : 'Fish'}. Its settings are in Bloodink.</p>`,
    deepgram: () => { const now = vs('deepgramVoice', 'aura-2-jupiter-en'), a = DEEP.map(n => 'aura-2-' + n + '-en'); if (!a.includes(now)) a.unshift(now); return `<label class="f" for="v-deepgramVoice">Voice</label><select class="in" id="v-deepgramVoice" data-vs="deepgramVoice">${a.map(x => opt(x, (y => y.charAt(0).toUpperCase() + y.slice(1))(x.split('-')[2] || x), now)).join('')}</select>${speed('deepgramSpeed', 1, .7, 1.5)}`; },
    azure: () => `<label class="f" for="v-voiceCustom">Voice name</label><input class="in" id="v-voiceCustom" data-vs="voiceCustom" value="${esc(vs('voiceCustom', '') || vs('voiceName', 'en-US-Jimmie:DragonHDFlashLatestNeural'))}">`,
    kokoro: () => `<p class="soft">Downloads once, about 90 MB, then needs no key and no connection. It can be slow on a small laptop.</p><label class="f" for="v-kokoroVoice">Voice</label><select class="in" id="v-kokoroVoice" data-vs="kokoroVoice">${KOKO.map(k => opt(k[0], k[1], vs('kokoroVoice', 'am_michael'))).join('')}</select>${speed('kokoroSpeed', .95, .7, 1.2)}`,
    device: () => { const a = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)) : []; return `<label class="f" for="v-deviceVoice">Voice</label><select class="in" id="v-deviceVoice" data-vs="deviceVoice"><option value="">The usual one</option>${a.map(v => opt(v.name, v.name, vs('deviceVoice', ''))).join('')}</select>${speed('deviceSpeed', .95, .7, 1.4)}`; } };
  const more = [!has('fishKey') && 'Fish', !has('deepgramKey') && 'Deepgram', !has('voiceKey') && 'Azure'].filter(Boolean), h = ears();
  sheet('Voices and the mic', `<h3>Who reads</h3><div class="picks" role="group" aria-label="Who reads">${l.map(x => `<button class="b" data-eng="${x}" aria-pressed="${x === e}">${ENGINES[x]}</button>`).join('')}</div>${body[e] ? body[e]() : ''}<div class="bs"><button class="b p" id="vTry">Hear it</button></div>${more.length ? `<p class="soft">${DEMO ? 'In the real app, ' + more.join(', ') + ' join this list from the keys in Bloodink.' : more.join(', ') + ' will show here once there\'s a key, in Bloodink or under Keys.'}</p>` : ''}
  <h3>Who listens</h3>${h.length ? `<div class="picks" role="group" aria-label="Who listens">${h.map(x => `<button class="b" data-ear="${x}" aria-pressed="${x === earNow()}">${EARS[x]}</button>`).join('')}</div>${earNow() === 'local' ? `<p class="soft">Downloads once, then the sound never leaves this device.</p><label class="f" for="v-hearModel">Size</label><select class="in" id="v-hearModel" data-vs="hearModel">${[['tiny.en', 'Small and quick'], ['base.en', 'In between'], ['small.en', 'Best ear, slowest']].map(([v, n]) => opt(v, n, vs('hearModel', 'base.en'))).join('')}</select>` : earNow() === 'groq' ? '<p class="soft">What you say goes to Groq to be written down.</p>' : '<p class="soft">The browser may send what you say to its maker to be written down.</p>'}` : `<p class="soft">${DEMO ? 'The mic works in the real app, not in this preview.' : 'This browser can\'t reach a microphone.'}</p>`}
  <p class="soft">Picking something here leaves Bloodink's own voice as it is.</p>`);
  const S = $('sheetBody'), re = () => { const y = S.scrollTop; voices(); $('sheetBody').scrollTop = y; }, line = () => 'The door was open, and somebody had left the light on for us.';
  S.querySelectorAll('[data-eng]').forEach(b => { b.onclick = async () => { Aloud.stop(); await setVoice({ engine: b.dataset.eng }); re(); }; }); S.querySelectorAll('[data-ear]').forEach(b => { b.onclick = async () => { await setVoice({ hearEngine: b.dataset.ear }); re(); }; });
  S.querySelectorAll('[data-vs]').forEach(x => { x.oninput = () => { const t = x.previousElementSibling && x.previousElementSibling.querySelector('span'); if (x.type === 'range' && t) t.textContent = (+x.value).toFixed(2); }; x.onchange = () => setVoice({ [x.dataset.vs]: x.type === 'range' ? +x.value : x.value.trim() }); });
  S.querySelectorAll('[data-fish]').forEach(b => { b.onclick = async () => { await setVoice({ fishVoice: b.dataset.fish }); re(); Aloud.play(line(), { title: 'A line to hear' }); }; });
  S.querySelectorAll('[data-fgone]').forEach(b => { b.onclick = async () => { const id = b.dataset.fgone, was = vs('fishGone', []); await setVoice({ fishGone: [...was, id] }); re(); toast('Taken off this list', 'Bring it back', async () => { await setVoice({ fishGone: was }); re(); }); }; });
  S.querySelectorAll('[data-fname]').forEach(b => { b.onclick = () => { const r = b.closest('.row'), v = fishVoices().find(x => x.id === b.dataset.fname); r.innerHTML = `<input class="in" aria-label="Name for this voice" value="${esc(v.name)}"><button class="b p">Save</button>`; const i = r.querySelector('input'); i.focus(); r.querySelector('button').onclick = async () => { await setVoice({ fishNames: { ...vs('fishNames', {}), [v.id]: i.value.trim() } }); re(); }; }; });
  if ($('vFishAdd')) $('vFishAdd').onclick = async () => { const id = fishId($('vFish').value); if (!id) return toast('A Fish voice id is 32 letters and numbers. It\'s in the voice\'s address'); let name = ''; try { const r = await fetch('https://api.fish.audio/model/' + id, { headers: { Authorization: 'Bearer ' + Models.key('fishKey').trim() } }); if (r.ok) name = String((await r.json()).title || ''); } catch (_) {} await setVoice({ fishAdded: [{ id, name }, ...((set.voice || {}).fishAdded || []).filter(v => v.id !== id)], fishGone: vs('fishGone', []).filter(x => x !== id), fishVoice: id }); re(); };
  $('vTry').onclick = () => Aloud.play(line(), { title: 'A line to hear' });
}
const VOICE_DO = { voices, aloudHold: () => Aloud.hold(), aloudStop: () => Aloud.stop(), aloudBack: () => Aloud.jump(-1), aloudOn: () => Aloud.jump(1), aloudAgain: () => Aloud.again(), earDone: () => Ear.stop(), earAgain: () => Ear.again(), earSave: () => Ear.save(), earDrop: () => Ear.drop(), mic: el => Ear.start(el.dataset.for), readPage: () => readPage(0), readSel: () => { const s = sel; if (s) readPage(s.a, s.b > s.a ? s.b : undefined); }, readHere: () => readPage(ed.selectionStart) };
