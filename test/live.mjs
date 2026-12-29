// Talking out loud, back and forth, with a pretend mic, ear and voice. Every word here is made up.
import { tab, ok, sleep, got, fidb, setMode, done } from './run.mjs';
const FISH = 'a'.repeat(32), S = o => ({ bloodink_v4_settings: JSON.stringify({ model: 'openai/gpt-4o-2024-11-20', apiKey: 'sk-pretend', fishKey: 'fk', groqKey: 'gq', voiceEngine: 'fishlib', fishLibVoice: FISH, fishVoices: [{ id: FISH, name: 'Ember' }], ...o }) }), LS = S({});
let heard = [], groqDown = 0, fishDown = false; const spoken = [], sounds = [];
const prep = w => {
  w.loud = 0; w.tracks = []; w.HTMLMediaElement.prototype.play = function () { w.now = this; return Promise.resolve(); }; w.HTMLMediaElement.prototype.pause = function () {};
  const real = w.fetch; w.fetch = async (u, o) => {
    if (/fish\.audio\/v1\/tts/.test(u)) { if (fishDown) return new Response('{}', { status: 402 }); spoken.push(JSON.parse(o.body).text); return new Response(new Blob(['mp3']), { status: 200 }); }
    if (/groq/.test(u)) { sounds.push(o); if (groqDown-- > 0) return new Response('{}', { status: 401 }); return new Response(JSON.stringify({ text: heard.length ? heard.shift() : '' }), { status: 200 }); } return real(u, o);
  };
  w.FormData = FormData; w.Worker = class {}; w.MediaRecorder = class { constructor() { this.state = 'inactive'; } static isTypeSupported() { return true; } start() { this.state = 'recording'; } stop() { this.state = 'inactive'; this.ondataavailable({ data: new Blob(['sound']) }); this.onstop(); } };
  w.AudioContext = class { createAnalyser() { return { getFloatTimeDomainData: b => b.fill(w.loud) }; } createMediaStreamSource() { return { connect() {} }; } close() { return Promise.resolve(); } };
  Object.defineProperty(w.navigator, 'mediaDevices', { value: { getUserMedia: async () => { if (w.noMic) throw new Error('no'); const t = { enabled: true, stop() { this.off = true; } }; w.tracks.push(t); return { getTracks: () => [t], getAudioTracks: () => [t] }; } } });
};
const idb = new fidb.IDBFactory(), a = await tab({ idb, store: LS, prep }), ev = s => a.T.run(s), w = a.w, st = () => ev('Talk.state'), till = async (f, n = 160) => { for (let i = 0; i < n; i++) { if (f()) return true; await sleep(25); } return false; };
const talk = async (t, ms = 450) => { heard.push(t); w.loud = .2; await sleep(ms); w.loud = 0; }, voiceOut = async () => { for (let i = 0; i < 40 && st() !== 'hear'; i++) { if (w.now && w.now.onended) w.now.onended(); await sleep(40); } };
const chats = () => got.filter(g => g.body.messages && !g.body.tools), last = () => chats().at(-1).body.messages, turns = () => ev('ask.turns.map(t=>t.say)');
await ev('keepSet({talkWait:.6})'); await a.type('Heat climbs my wrists. Ilario says nothing.');
ok('the button is at the top and by the box', !!a.$('#qStrip [data-do=talkLive]') && !!a.$('#composer [data-do=talkLive]')); await a.click('#qStrip [data-do=talkLive]', 80);
ok('it opens a chat and listens', st() === 'hear' && ev('!!ask.chat') && !a.$('#talker').hidden && /Listening/.test(a.text('#talker')), a.text('#talker')); ok('the button shows it is on', a.$('#qStrip [data-do=talkLive]').getAttribute('aria-pressed') === 'true'); ok('says which chat and page', /In Chat/.test(a.text('#talker .where')) && /beside/.test(a.text('#talker .where')));
await sleep(800); ok('silence sends nothing', chats().length === 0 && sounds.length === 0 && st() === 'hear');
await talk('What does the heat want from her?'); ok('writes it down and asks', await till(() => chats().length === 1), st()); ok('what was heard is in the chat, word for word', turns()[0] === 'What does the heat want from her?' && /What does the heat want/.test(a.text('#talk'))); ok('it knows the page', /Heat climbs my wrists/.test(JSON.stringify(last())));
ok('then it speaks', await till(() => st() === 'speak'), st() + a.text('#talker')); ok('and the words being spoken show', a.text('#talker .pline').length > 12); await voiceOut(); ok('then listens again by itself', st() === 'hear');
{ const t = ev("ask.turns[0].runs[0].text").replace(/\s|[*_`]|===/g, ''), s = spoken.join('').replace(/\s/g, ''); ok('every word of the answer was spoken', t === s, [t.slice(-80), s.slice(-80)]); }
await talk('And Ilario?'); await till(() => chats().length === 2); ok('it remembers what was said', /What does the heat want/.test(JSON.stringify(last()))); await till(() => st() === 'speak');
// tapping to cut in, with a long answer still being written
await a.click('#talker .orb'); ok('a tap stops the voice and listens', st() === 'hear' && !ev('Aloud.on')); await a.idle(); setMode('slow'); await talk('Go on'); await till(() => st() === 'speak' || st() === 'think'); await sleep(300); await a.click('#talker .orb'); await a.idle(); ok('and stops one still being written, keeping it', st() === 'hear' && ev("ask.turns.at(-1).runs[0].state") === 'stopped' && ev("ask.turns.at(-1).runs[0].text").length > 5); setMode('ok');
// sending at once with a tap
heard.push('Now'); w.loud = .2; await sleep(120); w.loud = 0; await a.click('#talker .orb'); ok('a tap while listening sends right away', await till(() => turns().at(-1) === 'Now')); await till(() => st() === 'speak'); await voiceOut();
// noises, and small sounds
{ const n = chats().length; await talk('Thank you.', 300); await till(() => /small sound/.test(a.text('#talker'))); ok('a stray sound is not sent, and it says so', chats().length === n && /Thank you/.test(a.text('#talker')), a.text('#talker')); await a.click('[data-do=talkSpare]'); ok('unless they want it sent', await till(() => turns().at(-1) === 'Thank you.')); await till(() => st() === 'speak'); await voiceOut(); await talk('[BLANK_AUDIO]'); ok('no words, nothing sent', await till(() => /no words in that/.test(a.text('#talker')))); }
// it can't be written down
{ const n = chats().length; groqDown = 1; await talk('SHOULD COME LATER'); ok('sound is kept when it fails', await till(() => st() === 'stuck') && /kept until it's written down/.test(a.text('#talker')) && /Keep the sound/.test(a.text('#talker')), a.text('#talker')); await a.click('[data-do=talkSave]'); await sleep(30); await a.click('[data-do=talkAgain]'); ok('and goes in on another try', await till(() => turns().at(-1) === 'SHOULD COME LATER') && chats().length <= n + 1, turns()); await till(() => st() === 'speak'); }
// pause while it speaks, and go on
await a.click('[data-do=talkHold]'); ok('paused', st() === 'hold' && ev('Aloud.on')); await a.click('[data-do=talkHold]'); ok('goes on where it was', st() === 'speak'); await voiceOut();
// pause while speaking: the words are kept in the box, and the mic is off
heard.push('half a thought'); w.loud = .2; await sleep(400); await a.click('[data-do=talkHold]'); w.loud = 0; ok('half a thought is kept in the box', await till(() => a.$('#say').value === 'half a thought'), a.$('#say').value); ok('the mic is off while paused', w.tracks.at(-1).off === true && st() === 'hold'); a.set('#say', ''); await a.click('[data-do=talkHold]', 80); ok('and on again', st() === 'hear' && !w.tracks.at(-1).off);
// a draft in the box is left alone
a.set('#say', 'MY DRAFT'); await talk('Said out loud'); await till(() => turns().at(-1) === 'Said out loud'); ok('a half-typed message stays', a.$('#say').value === 'MY DRAFT'); a.set('#say', ''); await till(() => st() === 'speak'); await voiceOut();
// an answer that fails
setMode('401'); await talk('Will this work'); ok('says when no answer comes', await till(() => st() === 'stuck') && /answer didn't come/.test(a.text('#talker')), a.text('#talker')); setMode('ok'); await a.click('[data-do=talkAsk]'); ok('asks again', await till(() => st() === 'speak'), st()); await voiceOut();
fishDown = true; await talk('No voice today'); ok('says when the voice stops', await till(() => st() === 'stuck') && /answer is in the chat/.test(a.text('#talker')), a.text('#talker')); fishDown = false; await a.idle(); await a.click('[data-do=talkHold]', 80); ok('and carries on', st() === 'hear');
// a long talk is cut into stretches and joined again
{ const n = sounds.length; heard = ['the first stretch', 'and the second']; w.loud = .2; await sleep(300); ev("(()=>{const p=performance.now.bind(performance),o=80000;performance.now=()=>p()+o})()"); await sleep(120); w.loud = 0; ok('nothing of a long talk is lost', await till(() => /the first stretch and the second/.test(turns().at(-1))), [sounds.length - n, turns().at(-1)]); await till(() => st() === 'speak'); await voiceOut(); }
// cutting in by voice
await a.click('[data-do=talkSet]'); { const e = a.$('#tkC'); e.checked = true; e.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(30); } await a.click('#tkGo'); await talk('Tell me more'); await till(() => st() === 'speak'); await talk('Wait, no', 600); ok('speaking over it cuts in', await till(() => turns().at(-1) === 'Wait, no'), [st(), turns().at(-1)]); await till(() => st() === 'speak'); await talk('', 600); ok('a cough does not', await till(() => st() === 'speak') && ev('Aloud.on')); await ev('keepSet({talkCut:false})'); await voiceOut();
// away from the tab
Object.defineProperty(w.document, 'hidden', { value: true, configurable: true }); w.document.dispatchEvent(new w.Event('visibilitychange')); await sleep(40); ok('pauses when they leave', st() === 'hold' && /while you were away/.test(a.text('#talker')) && w.tracks.at(-1).off); Object.defineProperty(w.document, 'hidden', { value: false, configurable: true }); await a.click('[data-do=talkHold]', 80);
// another page: it follows
await a.click('[data-do=newPage]', 80); await a.type('The second page, all salt.'); await talk('And this page?'); await till(() => turns().at(-1) === 'And this page?'); await till(() => st() === 'speak'); ok('it follows to another page', /all salt/.test(JSON.stringify(last()))); await voiceOut();
// saying stop
{ const n = chats().length; await talk('Okay, stop talking.'); ok('it stops when told', await till(() => !ev('Talk.on')) && a.$('#talker').hidden && chats().length === n && w.tracks.at(-1).off); ok('and the words can still go', /Send that instead/.test(a.text('#toast')), a.text('#toast')); ok('but not for a line about stopping', !ev('STOPWORDS').test('She told him to stop talking about the glass') && ev('STOPWORDS').test('stop listening')); }
// everything is kept
{ const l = turns(), b = await tab({ idb, store: LS, prep }); await b.click('[data-do=chat]', 80); const all = b.text('#talk'); ok('all of it is there after closing', l.every(t => all.includes(t)), l); }
w.noMic = true; await a.click('#qStrip [data-do=talkLive]', 80); ok('no mic, says so', !ev('Talk.on') && /microphone off/.test(a.text('#toast')));
ok('Bloodink is as it was', w.localStorage.getItem('bloodink_v4_settings') === LS.bloodink_v4_settings);
// the browser's own ear, and no voice
{ let sr; const c = await tab({ store: S({ fishKey: '', groqKey: '' }), prep: x => { prep(x); x.MediaRecorder = undefined; x.webkitSpeechRecognition = class { start() { sr = this; } abort() {} stop() {} }; } }); await c.T.run('keepSet({talkWait:.6})'); c.T.run('Aloud').begin = () => false; await c.click('#qStrip [data-do=talkLive]', 80); const say = (t, f) => sr.onresult({ results: [Object.assign([{ transcript: t }], { isFinal: f })] }); say('Heard by the', false); ok('shows words as they come', /Heard by the/.test(c.text('#talker'))); say('Heard by the browser', true); let k = 0; while (k++ < 80 && !c.T.run('ask.turns.length')) await sleep(25); ok('the browser\'s ear works', c.T.run('ask.turns[0]&&ask.turns[0].say') === 'Heard by the browser'); await c.idle(); await sleep(150); ok('no voice, so it says the answer is there to read', /No voice is set up/.test(c.text('#talker')) && c.T.run('Talk.state') === 'hear', c.text('#talker')); await c.click('[data-do=talkStop]'); }
done();
