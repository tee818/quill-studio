// The cast's empty places, and characters in one room. Everyone here is made up.
import { tab, ok, sleep, got, fidb, setMode, done } from './run.mjs';
const VOICE = 'a'.repeat(32), LS = { bloodink_v4_settings: JSON.stringify({ model: 'openai/gpt-4o-2024-11-20', apiKey: 'sk-pretend', fishKey: 'fk', fishVoices: [{ id: VOICE, name: 'Gravel' }] }) };
const idb = new fidb.IDBFactory(), spoken = [], prep = w => {
  w.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; w.HTMLMediaElement.prototype.pause = function () {};
  const real = w.fetch; w.fetch = async (u, o) => /fish\.audio\/v1\/tts/.test(u) ? (spoken.push(JSON.parse(o.body)), new Response(new Blob(['mp3']), { status: 200 })) : real(u, o);
}, a = await tab({ idb, store: LS, prep }), ev = s => a.T.run(s), asks = () => got.filter(g => g.body.messages), all = () => JSON.stringify(asks().at(-1).body.messages);
const pick = (sel, v) => { const s = a.$(sel); s.value = v; s.dispatchEvent(new a.w.Event('change', { bubbles: true })); };
await a.type('The kitchen holds its breath.');

// ── empty places ──
ev('castSheet()'); ok('every place is empty to begin with', a.$$('.slot.empty').length === 4 && a.$$('.slot').length === 4 && ev('(lib.entries||[]).length') === 0);
await a.click('#csM', 40); ok('another place can be added', a.$$('.slot.empty').length === 5);
await a.click('.slot.empty', 40); a.set('#sl-voice', '"I never said that."'); ok('half-typed words are kept', /never said/.test(a.w.localStorage.getItem('writing-studio:drafts')));
ev('closeSheet()'); ev('slotForm()'); ok('and put back', /never said/.test(a.$('#sl-voice').value) && /put back/.test(a.text('#sheetBody')));
await a.click('#slS', 40); ok('only a name is asked for', ev('(lib.cast||[]).length') === 0);
a.set('#sl-name', 'Bram'); a.set('#sl-want', 'The key'); a.set('#sl-wound', 'SECRET WOUND OF BRAM'); a.set('#sl-text', 'A locksmith.'); a.$('#slV').value = VOICE;
await a.click('#slS', 100); ok('filling one makes a bible entry', ev('lib.entries.length') === 1 && ev('lib.entries[0].text') === 'A locksmith.' && ev('lib.cast[0].entry===lib.entries[0].id'));
ok('the draft is cleared', !/never said/.test(a.w.localStorage.getItem('writing-studio:drafts')));
await ev("putLib('entries',null,{id:'eTova',on:true,aliases:[],kind:'other',name:'Tova',text:'Keeps the inn.'})");
await ev("putLib('entries',null,{id:'eWen',on:true,aliases:[],kind:'other',name:'Wen',text:'A lodger.'})");
ev('slotForm()'); pick('#slL', 'eTova'); await sleep(30);
ok('someone in the bible can take a place, with their words there', a.$('#sl-text').value === 'Keeps the inn.' && !a.$('#sl-name'));
const bram = ev('lib.entries.find(e=>e.name==="Bram").id'); ok('and there is room for how they feel about the others', /How they feel about Bram/.test(a.text('#sheetBody')));
a.set(`[data-f="feel:${bram}"]`, 'She counts his lies.'); a.set('#sl-voice', 'Sit. Eat. Then lie to me.'); await a.click('#slS', 100); ok('linked, not copied', ev('lib.entries.length') === 3 && ev('lib.cast.length') === 2);
ev('slotForm(castOf("eTova"))'); a.set('#sl-voice', 'Eat first.'); await a.click('#slS', 80); ok('an earlier wording is kept', ev('castOf("eTova").was[0].voice') === 'Sit. Eat. Then lie to me.'); ev('closeSheet()');
ev('newChat()'); await sleep(40); a.set('#say', 'What does Bram want?'); await a.click('[data-do=sayMore]', 60); await a.idle(); ok('an ordinary ask that names them carries their place too', /The key/.test(all()) && /A locksmith/.test(all()));

// ── the room ──
ev('roomForm()'); ok('the cast comes first, then the rest', /Bram[\s\S]*Tova[\s\S]*Others in your story bible[\s\S]*Wen/.test(a.text('#sheetBody')));
const tick = id => { a.$(`[data-in="${id}"]`).checked = true; }; tick(bram); await a.click('#rmS', 30); ok('one is not enough', !a.$('#veil').hidden);
tick('eTova'); a.set('#rmM', 'The key is on the table.'); a.set('#rmL', '3'); await a.click('#rmS', 80);
ok('the room is open and nothing was asked by itself', ev('!!ask.room') && ev('ask.turns.length') === 0 && a.text('#roombar').includes('3 turns'));
let n = asks().length; ev('roomGo(ask)'); await sleep(1500); await a.idle(); await sleep(200); ok('it stops at the limit', asks().length - n === 3 && ev('seenTurns(ask).length') === 3, asks().length - n);
await sleep(300); ok('and stays stopped', asks().length - n === 3); ok('they take turns', ev('seenTurns(ask).map(t=>nameOf(t.who)).join()') === 'Bram,Tova,Bram');
const g = asks().slice(-3).map(x => JSON.stringify(x.body.messages));
ok('each speaks as themselves', /You are Bram/.test(g[0]) && /You are Tova/.test(g[1]) && /SECRET WOUND/.test(g[0]));
ok("and is never told the other's secrets", !/SECRET WOUND/.test(g[1]) && /She counts his lies/.test(g[1]) && !/She counts his lies/.test(g[2]));
ok('the moment and what was said go along', /The key is on the table/.test(g[1]) && /Bram: /.test(g[1]) && /Tova: /.test(g[2]));
ok('a system message and one ask', asks().at(-1).body.messages.map(m => m.role).join() === 'system,user', asks().at(-1).body.messages.map(m => m.role).join());
ok('three speakers on screen', a.$$('#talk .speaker').length === 3);
a.set('#say', 'The lamp goes out.'); n = asks().length; await a.click('[data-do=sayMore]', 60); await a.idle(); await sleep(150);
ok('a direction, then one answer', asks().length - n === 1 && /A direction from the author: The lamp goes out\./.test(all()) && ev('spoke(ask).at(-1).who') === 'eTova', asks().length - n);
pick('#rAs', bram); a.set('#say', 'I took nothing.'); await a.click('[data-do=sayMore]', 60); await a.idle(); await sleep(150);
ok('stepping in as one of them', /Bram: I took nothing\./.test(all()) && /You are Tova/.test(all()) && /by you/.test(a.text('#talk')));
n = asks().length; await a.click('#roombar [data-id="eTova"]', 80); await a.idle(); await sleep(100); ok('anyone can be made next', asks().length - n === 1 && ev('spoke(ask).at(-1).who') === 'eTova');
const c1 = ev('seenTurns(ask).length'); await a.click('#talk .turn:nth-of-type(2) [data-do=retry]', 80); await a.idle(); await sleep(80);
ok('one turn rolled again, the rest untouched', ev('seenTurns(ask).length') === c1 && ev('seenTurns(ask)[1].runs.length') === 2 && /You are Tova/.test(all()));
ok('its own name is taken off the front', ev("roomClean({who:'eTova'},'**Tova:** Eat.')") === 'Eat.' && ev("roomClean({who:'eTova'},'Tova eats.')") === 'Tova eats.');
ok('and speaking for the other is noticed', ev("alsoSpoke(ask,{who:'eTova'},'Eat.\\nBram: No.').join()") === 'Bram');
await a.click('#talk [data-do=roomPut]', 120); ok('a line goes on the page', ev('ed.value').includes('I took nothing.') && ev('ed.value').includes('The kitchen holds its breath.'));
await a.click('[data-do=roomPlus]', 40); ok('the limit can be changed there', /4 turns/.test(a.text('#roombar')));

// ── stopping, and leaving ──
setMode('slow'); n = asks().length; ev('roomGo(ask)'); await sleep(60); ok('the stop is there while they talk', !!a.$('[data-do=roomStop]'));
await a.click('[data-do=roomStop]', 300); await a.idle(); await sleep(200); ok('stop stops it', asks().length - n === 1 && !a.$('[data-do=roomStop]') && ev('rooms.size') === 0, asks().length - n); setMode('');
const room = ev('ask.id'); n = asks().length; setMode('slow'); ev('roomGo(ask)'); await sleep(60); ev('newChat()'); await sleep(2200); setMode(''); ok('leaving the room stops it too', asks().length - n <= 1 && ev('rooms.size') === 0, asks().length - n);
ok('a new chat is not a room', !ev('ask.room') && a.$('#roombar').hidden); ev(`openChat(chats.find(c=>c.id==='${room}'))`); await sleep(60);

// ── branches, a copy, and closing ──
const c2 = ev('seenTurns(ask).length'); await a.click('#talk [data-do=branchChat]', 120);
ok('a room branches like a chat', ev('!!ask.room') && ev('seenTurns(ask).length') === 1 && ev(`seenTurns(chats.find(c=>c.id==='${room}')).length`) === c2); ev(`openChat(chats.find(c=>c.id==='${room}'))`); await sleep(60);
const copy = ev('chatText(ask)'); ok('the saved copy names who spoke', /\*\*Bram\*\*/.test(copy) && /\*\*Tova\*\*/.test(copy) && /The key is on the table/.test(copy) && /The lamp goes out/.test(copy) && /Your direction/.test(copy), copy.slice(0, 600));
await a.click('#talk .moment', 40); a.set('#rmM', 'Morning.'); await a.click('#rmS', 60); ok('a new moment, the old one kept', ev('ask.room.moment') === 'Morning.' && ev('ask.room.past[0].moment') === 'The key is on the table.');
const b = await tab({ idb, store: LS }); ok('cast and room are there after closing', b.T.run('castAll().length') === 2 && b.T.run('chats.some(c=>c.room&&c.room.moment==="Morning.")'));
ok('a voice of their own', ev(`voiceFor('${bram}')`) === VOICE && ev("voiceFor('eTova')") === ''); ev(`Aloud.play('Hello there.',{voice:voiceFor('${bram}')})`); await sleep(150); ok('it reads in that voice', spoken.length > 0 && spoken.every(x => x.reference_id === VOICE)); ev('Aloud.stop()');
ev('slotForm(castOf("eTova"))'); await a.click('#slG', 60); ok('out of the cast, still in the bible', ev('castAll().length') === 1 && !!ev('entryOf("eTova")'));
await a.click('#toast button', 60); ok('and back, words and all', ev('castOf("eTova").voice') === 'Eat first.');
// ── two copies that both changed: neither side's words go ──
const J = ev("JSON.stringify([Store.joinLibrary({cast:[{id:'c',entry:'e',voice:'new',at:5}],setups:[{id:'s',name:'A',models:['x'],at:1}]},{cast:[{id:'c',entry:'e',voice:'old',at:2,was:[{voice:'oldest',at:1}]}],setups:[{id:'s',name:'A',models:['y'],at:9}]}),Store.joinAsk({id:'a',at:5,room:{who:[],moment:'new'},turns:[{id:'t',at:1,say:'new',runs:[]}]},{id:'a',at:2,room:{who:[],moment:'old'},turns:[{id:'t',at:1,say:'old',runs:[]}]})])"), [L, A] = JSON.parse(J);
ok('cast wordings from both', L.cast[0].voice === 'new' && L.cast[0].was.map(x => x.voice).join() === 'old,oldest', J); ok('setups from both', L.setups[0].models[0] === 'y' && L.setups[0].was[0].models[0] === 'x', J); ok('rooms from both', A.room.moment === 'new' && A.room.past[0].moment === 'old' && A.turns[0].say === 'new' && A.turns[0].past[0].say === 'old', J);
done();
