// Runs the whole studio in a pretend browser, against a pretend model company on this computer.
import { createRequire } from 'module'; import fs from 'fs'; import http from 'http';
const require = createRequire('/home/user/t/package.json'), { JSDOM, VirtualConsole } = require('jsdom'), fidb = require('fake-indexeddb');
const root = new URL('..', import.meta.url).pathname, sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, bad = 0; const ok = (n, v, more) => { v ? pass++ : (bad++, console.log('  FAIL', n, more ?? '')); };
// the pretend company
export let looks = 0; const got = []; let mode = 'ok';
// a pretend machine of the author's own: how many more times it says it's still waking, and what it does then
export const door = { naps: 0, blips: 0, no: 0, cards: 0, slept: 0 };
const srv = http.createServer(async (q, s) => {
  let b = ''; for await (const c of q) b += c; const U = decodeURIComponent(q.url), J = (o, n = 200) => { s.writeHead(n, { 'Content-Type': 'application/json' }); s.end(JSON.stringify(o)); };
  // the pretend picture makers
  if (/images\/models$/.test(U)) return J({ data: [{ id: 'lab/one', name: 'Lab One', description: 'Draws', architecture: { input_modalities: ['text', 'image'] }, supported_parameters: { aspect_ratio: { values: ['1:1', '3:2'] } } }, { id: 'lab/two', name: 'Lab Two', architecture: { input_modalities: ['text'] }, supported_parameters: {} }] });
  if (/lab\/one\/endpoints/.test(U)) return J({ endpoints: [{ pricing: [{ billable: 'output_image', unit: 'image', cost_usd: .04 }, { billable: 'input_image', unit: 'image', cost_usd: .01 }] }] });
  if (/lab\/two\/endpoints/.test(U)) return J({ endpoints: [{ pricing: [{ billable: 'output_token', unit: 'token', cost_usd: .00003 }] }] });
  if (/\/images$/.test(U)) { const j = JSON.parse(b); got.push({ url: U, body: j, auth: q.headers.authorization }); if (mode === 'nopic' && j.model === 'lab/two') return J({ error: { message: 'Not that one' } }, 400); return J({ data: [{ b64_json: Buffer.from('picture ' + got.length).toString('base64'), media_type: 'image/png' }], usage: { cost: .041 } }); }
  if (/own\.test\/v1\/models$/.test(U)) { door.cards++; return /good/.test(q.headers.authorization) ? J({ data: [], bloodink: { name: 'Lamp', room: 65536, sleep: 300 } }) : J({ error: { message: 'no', code: 'key' } }, 401); }
  if (/own\.test/.test(U)) {
    got.push({ url: U, body: JSON.parse(b), auth: q.headers.authorization, at: Date.now() });
    if (door.naps > 0 && door.blips > 0 && door.slept) { door.blips--; return s.destroy(); }
    if (door.naps > 0) { door.naps--; door.slept = door.naps; return J({ error: { message: 'Waking', code: 'waking' }, waking_for: 3 }, 503); }
    if (door.no) return J({ error: { message: door.no === 402 ? 'It opens again on the 1st' : 'no', code: 'x' } }, door.no);
    s.writeHead(200, { 'Content-Type': 'text/event-stream' }); s.write(': here\n\n'); const m = JSON.parse(b).model; s.write('data: ' + JSON.stringify({ choices: [{ delta: { content: 'Words from ' + m } }] }) + '\n\n'); s.write('data: [DONE]\n\n'); return s.end();
  }
  if (/v1\/models$/.test(U)) { looks++; return mode === 'nolist' ? J({}, 500) : J({ data: [{ id: 'openai/gpt-4o-2024-11-20', name: 'GPT-4o (Nov 2024)', context_length: 128000, supported_parameters: ['temperature', 'frequency_penalty', 'presence_penalty'] }, { id: 'deepseek/deepseek-r1-0528', name: 'R1', supported_parameters: ['temperature', 'min_p', 'repetition_penalty', 'frequency_penalty', 'presence_penalty'] }, { id: 'moonshotai/kimi-k3.2-flash', name: 'Kimi', supported_parameters: ['max_tokens'] }] }); }
  const j = JSON.parse(b); got.push({ url: q.url, body: j, auth: q.headers.authorization || q.headers['api-key'] });
  // the pretend look-up
  if (j.tools || j.plugins) { if (mode === 'notools' && j.tools || mode === 'noweb') return J({ error: { message: 'web search not here' } }, 400); await sleep(mode === 'webslow' ? 400 : 30); return J({ choices: [{ message: { content: 'Glass is gathered at 1100 degrees.', annotations: [{ type: 'url_citation', url_citation: { url: 'https://glass.test/heat', title: 'On <b>heat</b>' } }, { type: 'url_citation', url_citation: { url: 'javascript:alert(1)', title: 'Bad' } }] } }], usage: { cost: .0052 } }); }
  if (mode === 'routerdown' && /openrouter/.test(U)) return J({ error: { message: 'No one is serving it' } }, 503);
  const H = { 'Content-Type': 'text/event-stream' }, d = o => s.write('data: ' + JSON.stringify(o) + '\n\n'), t = x => d({ choices: [{ delta: { content: x } }] });
  if (mode === '401') { s.writeHead(401); return s.end(JSON.stringify({ error: { message: 'No such key' } })); }
  if (mode === 'nostart' && j.messages && j.messages.at(-1).role === 'assistant') return J({ error: { message: 'This model does not support assistant message prefill. The conversation must end with a user message.' } }, 400);
  if (mode === 'nodial' && 'min_p' in j) return J({ error: { message: 'Unsupported parameter: min_p' } }, 400);
  if (mode === 'noroute' && j.provider) return J({ error: { message: 'No endpoints found that can handle the requested parameters.' } }, 404);
  if (mode === 'nosystem' && j.messages[0].role === 'system') { s.writeHead(400); return s.end(JSON.stringify({ error: { message: 'system role not supported' } })); }
  if (mode === 'blind' && Array.isArray(j.messages.at(-1).content)) { s.writeHead(404); return s.end(JSON.stringify({ error: { message: 'No endpoints found that support image input' } })); }
  if (mode === 'maxc' && j.max_tokens) { s.writeHead(400); return s.end(JSON.stringify({ error: { message: "use 'max_completion_tokens' instead" } })); }
  if (mode === 'drop') { s.writeHead(200, H); t('Half a '); setTimeout(() => s.destroy(), 40); return; }
  if (mode === 'mid') { s.writeHead(200, H); t('Some words'); d({ error: { message: 'upstream fell over' } }); return s.end(); }
  if (mode === 'held' || mode === 'long' || mode === 'quiet') { s.writeHead(200, H); t('Half of the'); if (mode !== 'quiet') { d({ choices: [{ delta: {}, finish_reason: mode === 'held' ? 'content_filter' : 'length' }] }); s.write('data: [DONE]\n\n'); } return s.end(); }
  if (mode === 'empty') { s.writeHead(200, H); s.write('data: [DONE]\n\n'); return s.end(); }
  if (mode === 'plain') { s.writeHead(200, { 'Content-Type': 'application/json' }); return s.end(JSON.stringify({ choices: [{ message: { content: 'All at once' } }] })); }
  if (mode === 'slow') { s.writeHead(200, H); let i = 0; const c = setInterval(() => { if (s.destroyed || i > 60) { clearInterval(c); return s.end(); } t('word' + i++ + ' '); }, 25); return; }
  s.writeHead(200, H);
  if (mode === 'field') { d({ choices: [{ delta: { reasoning: 'Weigh the lamp. ' } }] }); d({ choices: [{ delta: { reasoning: 'Then the door.' } }] }); t('The lamp leans.'); d({ choices: [{ delta: {}, finish_reason: 'stop' }] }); s.write('data: [DONE]\n\n'); return s.end(); }
  if (mode === 'allthought') { t('Weigh the lamp. '); await sleep(250); t('Then the door.'); d({ choices: [{ delta: {}, finish_reason: 'length' }] }); s.write('data: [DONE]\n\n'); return s.end(); }
  if (/r1/i.test(j.model)) { s.write(': OPENROUTER PROCESSING\n\n'); t('Let me feel '); t('it.</th'); t('ink>\n\nCopper '); t('on the tongue.\n\n===\n\nA second one.'); }
  else { const c0 = j.messages.at(-1).content, ask = Array.isArray(c0) ? c0[0].text : c0; if (/Carry on from exactly/.test(ask)) t('and the rest of it.'); else { const n = /Put a line holding only === between them/.test(ask) && !/Give \d/.test(ask) ? 3 : +(ask.match(/Give (\d+)/) || [, 1])[1]; for (let i = 0; i < n; i++) { if (i) t(/line of its own/.test(ask) ? '\n' : '\n\n===\n\n'); t(`Answer <b>${got.length}</b>`); t(` number ${i + 1}.`); } } }
  d({ choices: [{ delta: {}, finish_reason: 'stop' }] }); s.write('data: [DONE]\n\n'); s.end();
}).listen(0); await new Promise(r => srv.once('listening', r)); const port = srv.address().port;

const channels = new Set();
class BC { constructor(n) { this.n = n; channels.add(this); } postMessage(d) { const m = structuredClone(d); for (const c of channels) if (c !== this && c.n === this.n && c.idb === this.idb) setTimeout(() => c.onmessage && c.onmessage({ data: m }), 1); } close() { channels.delete(this); } }
const errors = [];
export async function tab({ idb = new fidb.IDBFactory(), store = {}, demo, width = 1400, coarse, prep, base = root, file = base + 'index.html' } = {}) {
  const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented|Could not parse CSS/.test(e.message)) errors.push(e.message + (e.detail ? ' ' + e.detail.stack : '')); }); vc.on('error', (...a) => errors.push(a.map(x => x && x.stack || x).join(' ')));
  let html = fs.readFileSync(file, 'utf8'); const srcs = [...html.matchAll(/<script(?: src="(js\/[^"]+)")?>([\s\S]*?)<\/script>/g)].map(m => m[1] ? fs.readFileSync(base + m[1], 'utf8') : m[2]); html = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<link[^>]*>/g, '').replace(/<style>[\s\S]*?<\/style>/, '');
  const dom = new JSDOM(html, { url: 'https://tee818.github.io/studio/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc }), w = dom.window;
  Object.defineProperty(w, 'innerWidth', { value: width, writable: true }); w.matchMedia = q => ({ matches: /coarse/.test(q) && !!coarse });
  for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
  const Chan = class extends BC { constructor(n) { super(n); this.idb = idb; } };
  Object.assign(w, { indexedDB: idb, BroadcastChannel: Chan, structuredClone, TextDecoder, TextEncoder, DecompressionStream, Response, Blob, AbortController, DOMException, copied: [], files: [] });
  w.fetch = (u, o) => { w.lastReal = u; return fetch(`http://localhost:${port}/` + encodeURIComponent(u), o); };
  Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: async t => { w.copied.push(t); } } });
  w.Element.prototype.scrollIntoView = () => {}; w.document.execCommand = undefined; w.document.execCommand = (c, _, t) => { const e = w.document.activeElement; if (c !== 'insertText' || !e.setRangeText || t === '') return false; e.setRangeText(t, e.selectionStart, e.selectionEnd, 'end'); e.dispatchEvent(new w.Event('input', { bubbles: true })); return true; };
  w.URL.createObjectURL = b => { w.files.push(b); return 'blob:x'; }; w.URL.revokeObjectURL = () => {};
  // a pretend picture: 1200 by 800, and shrinking it gives a short stand-in
  w.Image = class { set src(v) { this.data = v; this.naturalWidth = 1200; this.naturalHeight = 800; setTimeout(() => /broken/.test(v) ? this.onerror && this.onerror() : this.onload && this.onload(), 1); } }; let cv = 0;
  w.HTMLCanvasElement.prototype.getContext = () => ({ drawImage() {}, fillRect() {}, clearRect() {} }); w.HTMLCanvasElement.prototype.toDataURL = function (k) { return `data:${k || 'image/png'};base64,` + Buffer.from('small ' + ++cv).toString('base64'); };
  if (prep) prep(w);
  w.eval(srcs.join('\n;\n') + '\n;window.T={Store,Lend,Models,Ask,Word,run:s=>eval(s)};'); await w.eval('window.STUDIO_START'); await sleep(20);
  const $ = q => w.document.querySelector(q), $$ = q => [...w.document.querySelectorAll(q)];
  const h = { w, $, $$, idb, T: w.T, S: () => w.STUDIO(), text: q => ($(q) || {}).textContent || '',
    go: async (act, ms = 40) => { $('#moreBtn').click(); await sleep(20); const e = $('#sheetBody [data-do=' + act + ']'); if (!e) throw new Error('not in the menu: ' + act); e.click(); await sleep(ms); },
    click: async (q, ms = 30) => { const e = typeof q === 'string' ? $(q) : q; if (!e) throw new Error('no ' + q); e.click(); await sleep(ms); },
    type: async (t, wait = 850) => { const e = $('#ed'); e.focus(); e.value = t; e.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(wait); },
    mark: async t => { const e = $('#ed'), i = e.value.indexOf(t); if (i < 0) throw new Error('no text ' + t); e.focus(); e.setSelectionRange(i, i + t.length); e.dispatchEvent(new w.Event('mouseup', { bubbles: true })); await sleep(10); },
    set: (q, v) => { const e = $(q); e.value = v; e.dispatchEvent(new w.Event('input', { bubbles: true })); e.dispatchEvent(new w.Event('change', { bubbles: true })); },
    idle: async () => { for (let i = 0; i < 200; i++) { await sleep(20); if (!$$('[data-do=stop]').length) return; } throw new Error('never idle'); } }; return h;
}
export { ok, sleep, got, errors, fidb, root }; export const setMode = m => { mode = m; };
export const done = () => { errors.forEach(e => { bad++; console.log('  ERROR', String(e).slice(0, 900)); }); console.log(bad ? 'BAD ' + bad : 'GOOD', pass, 'checks passed'); process.exit(bad ? 1 : 0); };
