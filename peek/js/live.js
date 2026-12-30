// ── Talking out loud, back and forth ────────────────────────────────────────
// An ordinary chat, with the mic and the voice taking turns. Everything heard goes into the
// chat as a normal message and stays there. Sound that can't be written down is kept to try again.
'use strict';
const STOPWORDS = /^\W*(?:(?:ok|okay|alright|all right|please)\W+)*(?:stop|end|finish) (?:the )?(?:talking|talk|listening|conversation)(?:\W+(?:now|please))*\W*$/i;
const STRAY = /^\W*(?:thank you(?: so much| very much)?|thanks(?: for watching)?|you|bye)\W*$/i;
const Talk = (() => {
  let L = null, made = 0;
  const wait = () => Math.max(.6, +(set.talkWait || 1.3)) * 1000, now = () => performance.now();
  const STATE = { open: 'Opening the microphone', hear: 'Listening', write: 'Writing down what you said', think: 'Thinking', speak: 'Speaking', hold: 'Paused', stuck: 'It needs you' };
  const go = (state, note) => { L.state = state; L.note = note || ''; draw(); };
  const quietMic = on => { if (L && L.mic) L.mic.getAudioTracks ? L.mic.getAudioTracks().forEach(t => { t.enabled = on; }) : 0; };

  function draw() {
    const el = $('talker'); if (!el) return; document.body.classList.toggle('talking', !!L); if (!L) { el.hidden = true; el.innerHTML = ''; el.dataset.h = ''; drawTop(); return; }
    const s = L.state, cap = L.note ? `<span class="${s === 'stuck' ? 'err' : 'soft'}">${esc(L.note)}</span>` : s === 'speak' ? `<span class="soft">${esc(Aloud.saying)}</span>` : L.half || (s !== 'hear' && L.heard) ? `<span class="saidit">${esc(L.half || L.heard)}</span>` : s === 'hear' ? `<span class="soft">${L.kind === 'demo' ? 'The mic can\'t work in this preview. Tap the circle and a made-up line goes in, as if you\'d said it.' : 'Just talk. When you go quiet, it goes in.'}</span>` : '';
    const tap = { hear: 'Send what I said now', think: 'Stop it and let me talk', speak: 'Stop it and let me talk', hold: 'Go on talking', stuck: 'Listen again' }[s];
    const bs = (L.failed ? '<button class="b p" data-do="talkAgain">Try again</button><button class="b" data-do="talkSave">Keep the sound</button><button class="b" data-do="talkDrop">Let it go</button>' : '') + (L.missed ? '<button class="b p" data-do="talkAsk">Ask it again</button>' : '') + (L.spare ? '<button class="b" data-do="talkSpare">Send it anyway</button>' : '')
      + (s === 'hold' || s === 'stuck' ? (L.failed ? '' : '<button class="b" data-do="talkHold">Go on talking</button>') : s === 'write' || s === 'open' ? '' : '<button class="b" data-do="talkHold">Pause</button>') + `<button class="ic" data-do="talkSet" aria-label="How talking works">${I('gear')}</button><button class="b" data-do="talkStop">Stop</button>`;
    const h = `<button class="orb" data-do="talkTap" data-s="${s}" aria-label="${tap || STATE[s]}"${tap && !L.failed ? '' : ' disabled'}>${I(s === 'speak' ? 'ear' : s === 'hold' ? 'play' : 'mic')}</button><div class="tline"><div class="pline" aria-live="polite"><b>${STATE[s]}</b>${cap}</div><div class="soft small where">In ${esc(chatName(L.a))}${page ? ', beside ' + esc(page.title || 'your page') : ''}</div><div class="pbtns">${bs}</div></div>`;
    el.hidden = false; if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
  }
  const level = v => { const o = document.querySelector('#talker .orb'); if (o) o.style.setProperty('--lv', Math.min(1, v * 9).toFixed(2)); };

  // ── the mic ──
  async function open() {
    if (L.kind === 'demo' || L.kind === 'browser' || L.mic) return true; const me = L; go('open');
    try { me.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (_) { if (L === me) { L = null; draw(); toast('The browser is keeping the microphone off for this page'); } return false; }
    if (L !== me || me.shut) { me.mic.getTracks().forEach(t => t.stop()); me.mic = null; return false; }
    const C = window.AudioContext || window.webkitAudioContext; me.ctx = new C(); if (me.ctx.state === 'suspended') me.ctx.resume().catch(() => {}); me.an = me.ctx.createAnalyser(); me.an.fftSize = 1024; me.ctx.createMediaStreamSource(me.mic).connect(me.an); me.buf = new Float32Array(1024); return true;
  }
  function shutMic() { if (!L) return; if (L.rec) { const r = L.rec; L.rec = null; r.gone = true; if (r.m.state !== 'inactive') r.m.stop(); } if (L.sr) { const e = L.sr; L.sr = null; e.onend = e.onresult = e.onerror = null; try { e.abort(); } catch (_) {} } if (L.mic) L.mic.getTracks().forEach(t => t.stop()); if (L.ctx) L.ctx.close().catch(() => {}); L.mic = L.ctx = L.an = null; level(0); }
  // A stretch of sound: started now, and handed over when it's closed
  function tape() {
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)), m = new MediaRecorder(L.mic, type ? { mimeType: type } : {}), bits = [], r = { m, at: now() };
    r.out = new Promise(ok => { m.ondataavailable = e => { if (e.data && e.data.size) bits.push(e.data); }; m.onstop = () => ok(bits.length ? new Blob(bits, { type: m.mimeType || type || 'audio/webm' }) : null); }); m.start(); return r;
  }
  const close = r => { if (r.m.state !== 'inactive') r.m.stop(); return r.out; };
  function fresh() { Object.assign(L, { segs: [], voiced: 0, last: 0, rose: 0, half: '', said: '', prev: null, floor: L.floor || .008 }); }
  function hear(note) {
    if (!L) return; if (document.hidden) return pause('Paused while you were away'); fresh(); L.run = null; L.spare = L.spare && note ? L.spare : ''; go('hear', note);
    if (L.kind === 'demo') return; if (L.kind === 'browser') return listenHere(); quietMic(true); L.rec = tape();
  }
  // Closes this stretch and starts another without ending what's being said
  function roll(keep) { const r = L.rec; L.rec = tape(); const out = close(r); if (keep) L.segs.push(out); else L.prev = out; }
  function listenHere() {
    const me = L, R = SR(), e = new R(); let n = 0; e.lang = 'en-US'; e.interimResults = true; e.continuous = true; me.sr = e;
    e.onresult = x => { if (L !== me || me.state !== 'hear') return; let half = ''; for (let i = n; i < x.results.length; i++) { const r = x.results[i]; if (r.isFinal) { me.said = (me.said + ' ' + r[0].transcript).trim(); n = i + 1; } else half += r[0].transcript; } me.rest = half; me.half = (me.said + ' ' + half).trim(); me.last = now(); me.voiced = 999; draw(); };
    e.onerror = x => { if (L === me && /not-allowed|service/.test(x.error)) { stop(); toast('The browser is keeping the microphone off for this page'); } };
    e.onend = () => { n = 0; if (L === me && me.sr === e && me.state === 'hear') { if (me.rest) { me.said = me.half; me.rest = ''; } try { e.start(); } catch (_) {} } }; try { e.start(); } catch (_) {}
  }
  function beat() {
    if (!L) return; const t = now(); follow(); if (!L) return;
    if (L.state === 'hear' && L.kind === 'browser') { if (L.voiced && L.half && t - L.last > wait()) end(); return; }
    if (!L.an) return; L.an.getFloatTimeDomainData(L.buf); let v = 0; for (const x of L.buf) v += x * x; v = Math.sqrt(v / L.buf.length); const bar = Math.max(.012, L.floor * 2.6);
    if (L.state === 'hear') {
      level(v); if (v > bar) { L.voiced += 50; L.last = t; } else L.floor = L.floor * .95 + v * .05; if (L.voiced < 200 && L.last && t - L.last > 1500) L.voiced = 0; const long = t - L.rec.at;
      if (L.voiced >= 200) { if (t - L.last > wait()) return void end(); if (long > 45000 && t - L.last > 250 || long > 75000) roll(true); } else if (long > 30000) roll(false);
    } else if (set.talkCut && (L.state === 'speak' || L.state === 'think')) {
      // Cutting in by voice: louder and longer than an echo, with the beginning kept
      if (v > bar * 1.8) { if (!L.cut) { L.cut = tape(); L.rose = 0; } L.rose += 50; L.cutAt = t; if (L.rose >= 350) { Aloud.pauseIt(true); L.half = ''; L.over = true; const c = L.cut; L.cut = null; L.back = L.state; fresh(); L.rec = c; L.voiced = 350; L.last = t; go('hear'); } } else if (L.cut && t - L.cutAt > 400) { close(L.cut); L.cut = null; }
    }
  }
  const blobs = async () => { const l = L.voiced < 200 && L.prev ? [L.prev] : []; l.push(...L.segs); if (L.rec) { const r = L.rec; L.rec = null; l.push(close(r)); } return (await Promise.all(l)).filter(Boolean); };
  async function end() {
    if (!L || L.state !== 'hear') return; const me = L; if (me.kind === 'demo') return got((W.saying || ['And what happens next?'])[made++ % (W.saying || [1]).length]);
    if (me.kind === 'browser') { const t = me.half; const e = me.sr; me.sr = null; if (e) { e.onend = e.onresult = null; try { e.abort(); } catch (_) {} } return got(t); }
    const heard = me.voiced; go('write'); const l = await blobs(); if (L !== me) return void later(me, l); if (!set.talkCut) quietMic(false); me.failed = l; me.heardFor = heard; await writeDown();
  }
  async function writeDown() {
    const me = L, l = me.failed; me.failed = null; go('write'); const say = p => { if (L === me) { me.note = 'Learning to listen, once: ' + p + '%'; draw(); } };
    try { const out = []; for (const b of l) out.push(await Ear.hear(b, me.kind, say)); if (L !== me) { if (out.join('').trim()) keepWords(me, out.join(' ')); return; } got(out.map(t => /^\s*[[(][^\])]*[\])]\s*$/.test(t) ? '' : t).join(' ').replace(/\s+/g, ' ').trim()); }
    catch (e) { if (L !== me) { late(l); return; } me.failed = l; go('stuck', e.message + '. What you said is kept until it\'s written down'); }
  }
  const later = async (me, l) => { if (!l.length) return; try { const o = []; for (const b of l) o.push(await Ear.hear(b, me.kind)); keepWords(me, o.join(' ').replace(/\s+/g, ' ')); } catch (_) { late(l); } };
  const saveSound = l => l.forEach((b, i) => handOver('Spoken words ' + (i + 1) + (/mp4/.test(b.type) ? '.mp4' : /ogg/.test(b.type) ? '.ogg' : '.webm'), b, b.type));
  const late = l => toast('Your last words couldn\'t be written down', 'Keep the sound', () => saveSound(l));
  // Words said just before Pause or Stop go into the chat's box, so they're there to send
  function keepWords(me, t) { t = t.trim(); if (!t) return; const id = me.a.id, add = o => (o ? o.replace(/\s*$/, ' ') : '') + t; if (ask && ask.id === id && !editing) { say.value = add(say.value); say.dispatchEvent(new Event('input', { bubbles: true })); keepDraft(); } else { drafts[id] = add(drafts[id]); try { localStorage.setItem('writing-studio:drafts', JSON.stringify(drafts)); } catch (_) {} } toast('Your last words are in the chat\'s box'); }
  async function leave(me) { if (me.state !== 'hear' && !me.failed) return; if (me.kind === 'browser') return keepWords(me, me.half || ''); if (me.kind === 'demo') return; const l = me.failed || (me.voiced >= 200 ? await blobs() : []); if (l.length) return { go: () => later(me, l) }; }

  // ── what was heard goes in, and the answer comes back ──
  function got(t) {
    if (!L) return; const over = L.over; L.over = false; L.heard = t; L.half = '';
    if (!t || STRAY.test(t) && (L.heardFor || 999) < 700) { if (over && L.run) { L.state = L.back || 'speak'; L.note = ''; Aloud.pauseIt(false); draw(); return; } L.spare = t; return hear(t ? `Only a small sound, heard as “${t}”, so it wasn't sent` : 'There were no words in that, so nothing was sent'); }
    if (STOPWORDS.test(t)) { const a = L.a; hush(); stop(); return toast(`Stopped, because you said “${t}”`, 'Send that instead', () => send(a, t)); }
    if (over) hush(); send(L.a, t);
  }
  function hush() { Aloud.stop(); if (L && L.run) { const s = live.get(L.run.id); if (s) s.abort(); } if (L) L.run = null; }
  function send(a, t) {
    const ms = chosen(); if (!ms.length) { if (L) { keepWords(L, t); pause(); } return setup(); }
    if (a.piece !== piece.id && L && L.a === a) { L.a = a = chats.find(c => c.id === piece.chat && !c.room) || chats.find(c => !c.room) || newChat(); }
    const last = seenTurns(a).slice(-1)[0], q = sel && sel.b > sel.a ? noPics(ed.value.slice(sel.a, sel.b)) : ''; const p = turn(a, chatKind(a), t, ms, { many: last ? last.many : 0, quote: q }); p.catch(() => {});
    if (!L || L.a !== a) return; const u = a.turns.at(-1); L.turn = u; answer(u.runs[0]);
  }
  function answer(r) { L.run = r; L.fed = 0; L.missed = false; L.voiceOff = !Aloud.begin({ quiet: true, voice: voiceFor(L.a && L.a.as), title: 'Talking' }); go('think'); }
  // Speaks each sentence as soon as it's whole, while the rest is still being written
  function follow() {
    const r = L && L.run; if (!r || L.over || !/think|speak/.test(L.state)) return; const over = !live.has(r.id) && r.state !== 'going', t = r.text;
    if (r.wait !== L.waits) { L.waits = r.wait; if (L.state === 'think') { L.note = r.wait || ''; draw(); } }
    if (!L.voiceOff && t.length > L.fed) { const rest = t.slice(L.fed), m = over ? [rest] : rest.match(/^[\s\S]*(?:[.!?…]["”’')\]*_]*(?=\s)|\n)/); if (m && (over || m[0].trim().length > 24)) { L.fed += m[0].length; Aloud.more(m[0]); } }
    if (Aloud.trouble && L.state !== 'stuck') { L.run = null; const w = Aloud.trouble; Aloud.stop(); return go('stuck', w + '. The answer is in the chat'); }
    if (L.state === 'think' && Aloud.voicing) go('speak'); if (L.state === 'speak' && Aloud.saying !== L.line) { L.line = Aloud.saying; draw(); } if (!over) return;
    if (r.state === 'error') { Aloud.stop(); L.missed = true; return go('stuck', 'The answer didn\'t come: ' + r.error); }
    if (L.voiceOff || !Aloud.busy) { const cut = r.cut && cutLine(r); Aloud.stop(); L.run = null; const n = [L.voiceOff && 'No voice is set up, so the answer is in the chat to read', cut, r.stay && r.stay.length && staySum(r.stay) + ' stayed behind to make room. The chat has the list'].filter(Boolean).join('. '); hear(n); }
  }

  async function start() {
    if (L) return tap(); const kind = earNow() || (DEMO ? 'demo' : ''); if (!kind) return toast('This browser can\'t reach a microphone'); if (!chosen().length) return setup('Before talking, the studio needs a way to reach a model.');
    Aloud.stop(); Ear.stop(); Aloud.wake(); const a = ask && ask.chat && !ask.room ? ask : chats.find(c => c.id === piece.chat && !c.room) || chats.find(c => !c.room) || newChat(); if (ask !== a || app.dataset.panel !== 'open') openChat(a);
    L = { a, kind, state: 'open', note: '', half: '', heard: '' }; draw(); drawTop(); if (!await open() || !L) return; const me = L; L.clock = setInterval(beat, 50); awake(me); hear();
  }
  const awake = me => { try { navigator.wakeLock.request('screen').then(w => { if (L === me) me.lock = w; else w.release(); }).catch(() => {}); } catch (_) {} };
  function tap() { if (!L) return start(); const s = L.state; if (s === 'hear') return end(); if (s === 'think' || s === 'speak') { hush(); return hear(); } if (s === 'hold' || s === 'stuck' && !L.failed) return resume(); }
  async function pause(why) { if (!L) return; const me = L; if (/think|speak/.test(me.state)) { Aloud.pauseIt(true); me.was = me.state; return go('hold', why); } if (me.state === 'write' || me.state === 'open') return; const k = await leave(me); if (L !== me) return k && k.go(); me.was = ''; shutMic(); go('hold', why || 'The microphone is off'); if (k) k.go(); }
  async function resume() { if (!L) return; L.missed = false; if (L.was && L.run) { L.state = L.was; L.was = ''; L.note = ''; Aloud.pauseIt(false); return draw(); } L.was = ''; if (!await open()) return; hear(); }
  async function stop() { const me = L; if (!me || me.shut) return; clearInterval(me.clock); me.shut = true; Aloud.stop(); if (me.lock) me.lock.release().catch(() => {}); const k = await leave(me); if (L === me) { shutMic(); L = null; } draw(); if (k) await k.go(); }
  function how() {
    sheet('Talking out loud', `<p>Talk, then go quiet. What you said goes into the open chat as a message, the answer is read to you, and then it listens again. It knows the page beside it and everything said in the chat before.</p>
      <p>Tap the circle to send right away, or to stop the voice and talk. Say “stop talking” to end it. Every word on both sides stays in the chat.</p>
      <label class="f" for="tkW">How long a silence before it goes in: <span id="tkN">${(+(set.talkWait || 1.3)).toFixed(1)} seconds</span></label><input type="range" id="tkW" min="0.8" max="5" step="0.1" value="${+(set.talkWait || 1.3)}">
      <div class="row"><label class="name" for="tkC">Let me cut in by speaking<small>Best with headphones, so it doesn't hear itself. Off, you tap the circle to cut in.</small></label><input class="sw" id="tkC" type="checkbox"${set.talkCut ? ' checked' : ''}></div>
      <p class="soft small">${esc(voiceLine())} The mic is off while it's paused, and it pauses by itself when you leave this tab. If several models are switched on, all of them answer in the chat and the first is read out.</p><div class="bs"><button class="b" data-do="voices">Choose the voice and the mic</button><button class="b p" id="tkGo">${L ? 'Back to talking' : 'Start talking'}</button></div>`);
    $('tkW').oninput = e => { $('tkN').textContent = (+e.target.value).toFixed(1) + ' seconds'; keepSet({ talkWait: +e.target.value }); }; $('tkC').onchange = e => { keepSet({ talkCut: e.target.checked }); if (L && L.mic && /think|speak/.test(L.state)) quietMic(e.target.checked); }; $('tkGo').onclick = () => { closeSheet(); if (!L) start(); };
  }
  document.addEventListener('visibilitychange', () => { if (!L) return; if (document.hidden) { if (L.state === 'hear') pause('Paused while you were away'); } else if (!L.lock || L.lock.released) awake(L); });
  return { start, tap, stop, how, draw, hold: () => L && (L.state === 'hold' || L.state === 'stuck' ? resume() : pause()), get on() { return !!L; }, get state() { return L ? L.state : ''; },
    again: () => { if (L && L.failed) writeDown(); }, save: () => { if (L && L.failed) saveSound(L.failed); }, drop: () => { if (L) { L.failed = null; resume(); } }, spare: () => { if (L && L.spare) { const t = L.spare; L.spare = ''; if (L.rec) { const r = L.rec; L.rec = null; close(r); } L.heard = t; send(L.a, t); } },
    askAgain: () => { if (!L || !L.turn) return; const a = L.a, t = L.turn, m = L.run ? L.run.model : t.runs[0].model; begin(a, t, m).catch(() => {}); answer(t.runs.at(-1)); }, step: beat };
})();
const TALK_DO = { talkLive: () => (Talk.on ? Talk.stop() : Talk.start()), talkTap: () => Talk.tap(), talkHold: () => Talk.hold(), talkStop: () => Talk.stop(), talkSet: () => Talk.how(), talkAgain: () => Talk.again(), talkSave: () => Talk.save(), talkDrop: () => Talk.drop(), talkAsk: () => Talk.askAgain(), talkSpare: () => Talk.spare() };
