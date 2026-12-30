// ── Your journal ────────────────────────────────────────────────────────────
// The journal is Bloodink's: it is only ever read here, when you open it.
'use strict';
const wrote = m => (typeof m.content === 'string' ? m.content : Array.isArray(m.content) ? m.content.map(x => x && (x.text || (x.type && x.type !== 'text' ? '(a picture)' : ''))).filter(Boolean).join('\n') : '').trim();
const dayName = k => k ? new Date(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8)).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Before there were days';
const Journal = { who: () => String(Lend.now.set.reachCharName || '').trim() || 'Bloodink', async days() {
  const l = await Lend.journal(); return l.map(c => { const m = /(\d{8})/.exec(String(c.id)), k = m ? m[1] : ''; return { id: String(c.id), k, name: dayName(k), list: (Array.isArray(c.messages) ? c.messages : []).filter(x => x && typeof x === 'object').map(x => ({ me: x.role === 'user', sum: !!x.isSynthesis, text: wrote(x) })).filter(x => x.text) }; }).filter(d => d.list.length).sort((a, b) => b.k.localeCompare(a.k));
} };
const bloodinkAt = () => /^https?:$/.test(location.protocol) && Lend.now.here ? new URL('../Bloodink/', document.baseURI).href : '';
async function journalSheet() {
  const at = bloodinkAt(), go = at ? `<a class="b" href="${esc(at)}" target="_blank" rel="noopener">Write in it, in Bloodink</a>` : '', days = await Journal.days();
  if (!days.length) return sheet('Your journal', `<p>${Lend.now.here ? 'There are no journal days in Bloodink on this device yet.' : 'Your journal lives in Bloodink. It shows here once the studio is open at the same address as Bloodink, in the browser where you use it.'}</p>${go ? `<div class="bs">${go}</div>` : ''}`);
  sheet('Your journal', `<p>${Lend.now.here ? 'These are your days from Bloodink, as this device has them.' : 'These days are made up, to show you how your journal looks here.'} The studio only reads them. Nothing in them goes to a model unless you bring it along.</p>${go ? `<div class="bs">${go}</div>` : ''}<input class="in" id="jQ" type="search" autocomplete="off" placeholder="Find any words in it" aria-label="Find any words in it"><div id="jL"></div>`, { wide: true });
  const draw = () => {
    const q = $('jQ').value.trim().toLowerCase(), l = days.map(d => { const h = q.length > 1 ? d.list.filter(x => x.text.toLowerCase().includes(q)) : []; return { d, h }; }).filter(x => q.length < 2 || x.h.length);
    $('jL').innerHTML = l.map(({ d, h }) => { const x = h[0] || d.list.find(y => y.me) || d.list[0], i = h.length ? Math.max(0, x.text.toLowerCase().indexOf(q) - 40) : 0, bit = x.text.slice(i, i + 120).replace(/\s+/g, ' '), k = h.length ? bit.toLowerCase().indexOf(q) : -1; return `<div class="row"><button class="name" data-day="${esc(d.id)}">${esc(d.name)}<small>${say1(h.length || d.list.length, h.length ? 'place' : 'message')}. ${k < 0 ? esc(bit) : esc(bit.slice(0, k)) + '<mark>' + esc(bit.slice(k, k + q.length)) + '</mark>' + esc(bit.slice(k + q.length))}…</small></button></div>`; }).join('') || '<p class="soft">Those words aren\'t in it.</p>';
  };
  draw(); $('jQ').oninput = draw; $('jL').onclick = e => { const b = e.target.closest('[data-day]'); if (b) daySheet(days, b.dataset.day); };
}
function daySheet(days, id) {
  const i = days.findIndex(d => d.id === id), d = days[i], who = Journal.who(), put = l => l.map(x => (x.sum ? 'Summary' : x.me ? 'Me' : who) + ': ' + x.text).join('\n\n');
  sheet(d.name, `<div class="bs"><button class="b" id="jB">All days</button>${days[i + 1] ? '<button class="b" id="jP">The day before</button>' : ''}${i ? '<button class="b" id="jN">The day after</button>' : ''}</div><p class="soft">Tick the parts to bring along with the next thing you ask, or bring the whole day.</p>${d.list.map((x, n) => `<label class="jl${x.me ? ' me' : ''}"><input type="checkbox" data-n="${n}"><span><b>${x.sum ? 'A summary' : x.me ? 'You' : esc(who)}</b><span class="jt">${esc(x.text)}</span></span></label>`).join('')}<div class="bs stick"><button class="b p" id="jT" disabled>Bring what's ticked</button><button class="b" id="jA">Bring the whole day</button><button class="b" id="jC">Copy the day</button></div>`, { wide: true });
  const b = $('sheetBody'), on = () => [...b.querySelectorAll('[data-n]')].filter(x => x.checked).map(x => d.list[+x.dataset.n]); b.scrollTop = 0; b.querySelectorAll('[data-n]').forEach(x => { x.onchange = () => { $('jT').disabled = !on().length; }; });
  const bring = l => { show1({ kind: 'doc', name: 'Journal, ' + d.name, text: put(l) }); closeSheet(); toast('It goes along with the next thing you ask', 'Leave it out', () => { W.shown = W.shown.filter(x => x.name !== 'Journal, ' + d.name); drawWith(); freshBar(); }); };
  $('jB').onclick = journalSheet; if (days[i + 1]) $('jP').onclick = () => daySheet(days, days[i + 1].id); if (i) $('jN').onclick = () => daySheet(days, days[i - 1].id); $('jT').onclick = () => bring(on()); $('jA').onclick = () => bring(d.list); $('jC').onclick = () => copy(put(d.list));
}

// ── a chat's own name, and a copy of it ──
function chatText(a, title = chatName(a)) {
  const lead = t => t.mine ? '**' + nameOf(t.who) + '**, written by you, ' : t.dir ? '**Your direction**, ' : '**You**, ';
  const one = t => (t.who && !t.mine ? '' : lead(t) + `${new Date(t.at || a.made).toLocaleString()}\n\n${t.quote ? '> ' + noPics(t.quote).replace(/\n/g, '\n> ') + '\n\n' : ''}${t.say || t.name || ''}`) + `${(t.with || []).map(x => '\n\n(Shown: ' + x.name + ')').join('')}${t.found && t.found.text ? '\n\n(Looked up)\n\n' + t.found.text + (t.found.links || []).map(l => '\n- ' + (l.title || '') + ' ' + l.url).join('') : ''}\n\n` + t.runs.filter(r => r.text).map(r => { const l = t.runs.filter(x => x.text && x.model === r.model); return `**${t.who ? nameOf(t.who) + '**, ' + r.name : r.name + '**'}${l.length > 1 ? `, answer ${l.indexOf(r) + 1} of ${l.length}` : ''}\n\n${r.text}`; }).join('\n\n'), old = a.turns.filter(t => t.hidden);
  return `# ${title}\n\n${a.room ? 'In the room: ' + listed1(roomNames(a)) + '\n\nThe moment: ' + (a.room.moment || 'not set') + '\n\n---\n\n' : ''}${seenTurns(a).map(one).join('\n\n---\n\n')}${old.length ? '\n\n# From before you changed your words\n\n' + old.map(one).join('\n\n---\n\n') : ''}\n`;
}
function chatMore(id) {
  const a = chats.find(x => x.id === id); if (!a) return;
  sheet('This chat', `<label class="f" for="cN">Its name</label><input class="in" id="cN" value="${esc(a.name || '')}" placeholder="${esc(chatName({ ...a, name: '' }).slice(0, 80))}"><div class="bs"><button class="b p" id="cS">Keep this name</button></div><h3>A copy of it</h3><p class="soft">Every word on both sides, earlier answers included.</p><div class="bs"><button class="b" id="cF">Save it to a file</button><button class="b" id="cC">Copy it all</button></div>`);
  $('cS').onclick = async () => { a.name = $('cN').value.trim(); await Store.saveAsk(a); closeSheet(); drawPanel(true); }; $('cC').onclick = () => copy(chatText(a)); $('cF').onclick = () => handOver(fileName(chatName(a).slice(0, 60)) + '.md', chatText(a), 'text/markdown');
}
// Pictures and documents dropped or pasted into the chat are shown to it, the way the button does
function dayStart() {
  const shown = async l => { const p = l.filter(f => /^image\//.test(f.type)), d = l.filter(f => !/^image\//.test(f.type)); if (p.length) for (const x of await addFiles(p)) show1({ kind: 'pic', pic: x.id, name: nameShot(x).slice(0, 60) }); if (d.length) await showDocs(d); };
  $('say').addEventListener('paste', e => { const f = [...((e.clipboardData && e.clipboardData.files) || [])]; if (f.length && !e.clipboardData.getData('text/plain')) { e.preventDefault(); shown(f); } });
  $('panel').addEventListener('dragover', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); }); $('panel').addEventListener('drop', e => { const f = [...((e.dataTransfer && e.dataTransfer.files) || [])]; if (f.length) { e.preventDefault(); if (ask) shown(f); else toast('Open a chat first, then drop it there'); } });
}
const DAY_DO = { journal: journalSheet, chatMore: el => chatMore(el.dataset.id) };
