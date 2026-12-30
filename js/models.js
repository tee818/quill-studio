// ── Talking to the models ───────────────────────────────────────────────────
// Keys are read from Bloodink's settings when both apps share an address, or from the
// ones typed here. A request goes straight from this browser to the company whose model
// was picked, and nowhere else.
'use strict';
const Models = (() => {
  let own = {};                                   // keys typed into this app
  const extra = new Map();                        // stand-ins, for tests and the preview
  const key = k => own[k] || Lend.now.set[k] || '';
  const lines = t => String(t || '').split(/[\n,]/).map(x => x.trim()).filter(Boolean);
  const R1ID = 'deepseek/deepseek-r1', R1F = 'featherless:deepseek-ai/DeepSeek-R1-0528', R1 = /^deepseek(-ai)?\/deepseek-r1(-0528)?$/i;
  // The same models Bloodink offers, by who makes them
  const ALL = {
    'OpenAI': 'openai/gpt-4o-2024-11-20|GPT-4o (Nov 2024), openai/gpt-4o-2024-08-06|GPT-4o (Aug 2024), openai/gpt-4o|GPT-4o, openai/gpt-4o-mini|GPT-4o Mini, openai/gpt-4.1|GPT-4.1, openai/gpt-5.5|GPT-5.5, openai/gpt-5.6-sol|GPT-5.6 Sol, openai/gpt-5.6-terra|GPT-5.6 Terra, openai/gpt-6.3-astra|GPT-6.3 Astra',
    'Anthropic': 'anthropic/claude-fable-5.2|Claude Fable 5.2, anthropic/claude-fable-5.1|Claude Fable 5.1, anthropic/claude-fable-5|Claude Fable 5, anthropic/claude-opus-5|Claude Opus 5, anthropic/claude-opus-4.6|Claude Opus 4.6, anthropic/claude-opus-4|Claude Opus 4, anthropic/claude-sonnet-4.5|Claude Sonnet 4.5, anthropic/claude-haiku-4.5|Claude Haiku 4.5',
    'DeepSeek': 'deepseek/deepseek-r1|DeepSeek R1, deepseek/deepseek-v3.2|DeepSeek V3.2, tngtech/deepseek-r1t2-chimera|DeepSeek R1T2 Chimera, deepseek/deepseek-v4.1-flash-1017|DeepSeek V4.1 Flash (Oct), deepseek/deepseek-v4-flash|DeepSeek V4 Flash, deepseek/deepseek-v4-pro|DeepSeek V4 Pro, deepseek/deepseek-v4-pro-0813|DeepSeek V4 Pro (Aug), deepseek/deepseek-chat-v3-0324|DeepSeek V3 0324, deepseek/deepseek-chat-v3.1|DeepSeek V3.1, deepseek/deepseek-v3.1-terminus|DeepSeek V3.1 Terminus',
    'Thinking Machines': 'thinkingmachines/inkling|Inkling, thinkingmachines/inkling-small|Inkling Small, thinkingmachines/inkling-2-small|Inkling 2 Small, thinkingmachines/inkling-2-mini|Inkling 2 Mini',
    'AionLabs': 'aion-labs/aion-2.0|Aion 2.0, aion-labs/aion-3.5|Aion 3.5',
    'xAI': 'x-ai/grok-3|Grok 3, x-ai/grok-3-mini|Grok 3 Mini, x-ai/grok-4.7|Grok 4.7',
    'Google': 'google/gemini-4-argon|Gemini 4 Argon, google/gemini-4-carbon|Gemini 4 Carbon, google/gemini-3.8-flash|Gemini 3.8 Flash, google/gemini-3.1-pro-preview|Gemini 3.1 Pro, google/gemini-2.5-flash|Gemini 2.5 Flash, google/gemma-3-27b-it|Gemma 3 27B, google/gemma-4-31b-it|Gemma 4 31B',
    'Qwen': 'qwen/qwen4-max|Qwen4 Max, qwen/qwen4-35b-a3b|Qwen4 35B, qwen/qwen3.8-max-0902|Qwen3.8 Max, qwen/qwen3.8-27b|Qwen3.8 27B, qwen/qwen3.7-max|Qwen3.7 Max, qwen/qwen3.5-397b-a17b|Qwen3.5 397B, qwen/qwen-2.5-72b-instruct|Qwen 2.5 72B',
    'Mistral': 'mistralai/mistral-large-2407|Mistral Large',
    'Moonshot': 'moonshotai/kimi-k3.2-flash|Kimi K3.2 Flash, moonshotai/kimi-k3.1-pro|Kimi K3.1 Pro, moonshotai/kimi-k3|Kimi K3, moonshotai/kimi-k2.6|Kimi K2.6, moonshotai/kimi-k2.5|Kimi K2.5',
    'Z.ai': 'z-ai/glm-5.4|GLM 5.4, z-ai/glm-5.3|GLM 5.3, z-ai/glm-4.6|GLM 4.6',
    'Xiaomi': 'xiaomi/mimo-v2.6-pro|MiMo V2.6 Pro',
    'Meta': 'meta/muse-wonder|Muse Wonder, meta/muse-ember|Muse Ember, meta/muse-spark-1.3|Muse Spark 1.3',
    'Baidu': 'baidu/ernie-5.5-flash-preview|ERNIE 5.5 Flash Preview'
  };
  // Writing models on Featherless. think: false is asked to answer straight away, true thinks first
  const PICKS = [
    { id: 'KaraKaraModel/gpt4o-distil-paperwitch-abliteration-L33-70b', name: 'GPT-4o distil 70B' },
    { id: 'XeyonAI/Mistral-Helcyon-Mercury-12b-v3.2', name: 'Helcyon Mercury 12B' },
    { id: 'TheDrummer/Cydonia-24B-v4.3', name: 'Cydonia 24B v4.3' },
    { id: 'MuXodious/gpt-4o-distil-Llama-3.3-70B-Instruct-PaperWitch-heresy', name: 'GPT-4o distil 70B heresy' },
    { id: 'MuXodious/gpt-4o-distil-Llama-3.1-8B-Instruct-PaperWitch-heresy', name: 'GPT-4o distil 8B heresy' },
    { id: 'inflatebot/MN-12B-Mag-Mell-R1', name: 'Mag-Mell 12B' },
    { id: 'Sao10K/L3.3-70B-Euryale-v2.3', name: 'Euryale 70B' },
    { id: 'TheDrummer/Rocinante-12B-v1.1', name: 'Rocinante 12B' },
    { id: 'wesjos/Qwen3.8-27B-gpt4o', name: 'Qwen3.8 27B GPT-4o', think: false },
    { id: 'HeXis-YS/Prentis-EQ-2-abliterated', name: 'Prentis EQ 2 27B', think: true },
    { id: 'OmniDimen/OmniDimen-e', name: 'OmniDimen-e 27B', think: true },
    { id: 'amylynn/Hemmingway-1.5-Unlocked', name: 'Hemmingway 1.5 Unlocked 27B', think: true }
  ];
  const MORE = Object.entries(ALL).flatMap(([by, l]) => l.split(', ').map(x => { const [id, name] = x.split('|'); return { id, name, by }; }));
  const thinks = m => (PICKS.find(p => p.id.toLowerCase() === String(m || '').toLowerCase()) || {}).think;
  const tinkers = () => { const l = lines(key('tinkerModels')); return l.length ? l : ['thinkingmachines/Inkling-2-Mini-Base']; };

  // ── models the author runs themselves ──
  // They come from Bloodink's list on this device, and from setup codes pasted into the studio.
  // The same model from both places shows once. Of its two keys, the one set last is used.
  const HERE = 'mine:here:', times = { knock: 4000, wake: 900000, blips: 8 };
  const sound = l => (Array.isArray(l) ? l : []).filter(m => m && m.id && m.url && m.model), base = u => String(u || '').trim().replace(/\/+$/, '');
  const twin = (a, b) => a.model === b.model && base(a.url) === base(b.url);
  function mine() {
    const out = sound(Lend.now.set.ownModels).map(m => ({ ...m, lent: true }));
    for (const p of sound(own.ownModels)) {
      const h = out.find(m => m.lent && twin(m, p)); if (!h) { out.push({ ...p, here: true }); continue; }
      h.here = true; h.pasted = p.id; if (p.was === h.key) h.key = p.key; if (!h.name) h.name = p.name; if (!parseInt(h.room)) h.room = p.room;
    }
    return out;
  }
  const one = id => { const l = mine(); return l.find(m => m.id === id) || l.find(m => m.pasted === id || m.also === id); };
  const same = id => /^mine:/.test(id) ? (one(id) || { id }).id : id;       // the name it goes by now
  // A setup code is one line holding an address, a key and a name. A phone may have broken it in two.
  function readCode(text) {
    for (const t of [String(text || ''), String(text || '').replace(/\s+/g, '')]) {
      const c = /bloodink-model:([\w-]+)/.exec(t); if (!c) continue;
      try {
        const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c[1].replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0))));
        if (o && o.u && o.k && o.m) return { url: String(o.u), key: String(o.k).trim(), model: String(o.m).trim(), name: String(o.n || ''), room: parseInt(o.c) || 0 };
      } catch (_) {}
    }
    return null;
  }
  // Gives back the pasted list with this one in it. Anything wrong with the code is said in plain words, never with the code itself.
  function withCode(text) {
    const c = readCode(text); if (!c) throw new Error('That isn\'t a whole setup code. It starts with bloodink-model: and it\'s one long line, so copy all of it');
    let u; try { u = new URL(c.url); } catch (_) {} if (!u || u.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) throw new Error('The address inside that code isn\'t a safe one, so it wasn\'t added');
    if (!/^[\x21-\x7e]+$/.test(c.key)) throw new Error('The key inside that code is broken. Copy the code again');
    const m = { url: u.origin + (u.pathname.replace(/\/+$/, '').replace(/\/chat\/completions$/, '') || '/v1'), key: c.key, model: c.model, name: c.name.replace(/[<>&"'`]/g, '').trim().slice(0, 60) || c.model, room: c.room };
    const l = sound(own.ownModels), old = l.find(x => twin(x, m)), lent = sound(Lend.now.set.ownModels).find(x => twin(x, m)); if (lent) { m.was = lent.key; m.also = lent.id; } else if (old && old.also) m.also = old.also;
    const slug = c.model.toLowerCase().replace(/[^a-z0-9._-]+/g, '-'); let id = old ? old.id : HERE + slug; for (let n = 2; !old && l.some(x => x.id === id); n++) id = HERE + slug + '-' + n;
    return { list: old ? l.map(x => x === old ? { ...x, ...m } : x) : [...l, { id, ...m }], id, again: !!old };
  }
  // Asks only for the model's card. The machine stays asleep through it.
  async function card(id) {
    const m = one(id); if (!m) throw new Error('It isn\'t set up on this device'); const c = new AbortController(), out = setTimeout(() => c.abort(), 45000); let r;
    try { r = await fetch(base(m.url) + '/models', { headers: { Authorization: 'Bearer ' + m.key }, signal: c.signal }); } catch (_) { throw new Error('It couldn\'t be reached just now. Check the connection'); } finally { clearTimeout(out); }
    if (r.status === 401 || r.status === 403) throw new Error('It answered, but it turned the key away. Paste its newest setup code'); if (!r.ok) throw new Error('It answered with a problem (' + r.status + ')');
    return ((await r.json().catch(() => null)) || {}).bloodink || {};
  }

  // Every model that can be picked right now. `added` are the ones chosen from the big list.
  function list(added) {
    const out = [], seen = new Set(), add = (id, name, from) => { if (id && !seen.has(id)) { seen.add(id); out.push({ id, name, from }); } };
    extra.forEach((m, id) => add(id, m.name, 'Stand-in'));
    if (key('apiKey')) {
      const b = Lend.now.set.model;
      MORE.forEach(m => add(m.id, m.name, m.by));
      if (b && !/^(azure|featherless|tinker|mine):/.test(b)) add(b, nameOf(b), whereOf(b));
    }
    if (key('azureEndpoint') && key('azureKey')) lines(key('azureDeployments')).forEach(d => add('azure:' + d, d, 'Azure'));
    if (key('featherlessKey')) {
      const l = lines(key('featherlessModels')), have = l.map(m => m.toLowerCase());
      l.forEach(m => add('featherless:' + m, m.split('/').pop(), 'Featherless')); PICKS.forEach(p => { if (!have.includes(p.id.toLowerCase())) add('featherless:' + p.id, p.name, 'Featherless'); });
      add(R1ID, nameOf(R1ID), whereOf(R1ID));      // Featherless runs it too, so it doesn't need the other key
    }
    if (key('tinkerKey')) tinkers().forEach(m => add('tinker:' + m, nameOf('tinker:' + m), 'Tinker'));
    mine().forEach(m => add(m.id, m.name || m.model, 'Your own'));
    (added || []).forEach(m => add(m.id, m.name || nameOf(m.id), whereOf(m.id)));
    return out;
  }
  // A model sits with whoever makes it. One from a maker the studio doesn't know sits under OpenRouter.
  const maker = id => { const m = MORE.find(x => x.id === id), v = String(id).split('/')[0], o = !m && v !== 'tngtech' && MORE.find(x => x.id.split('/')[0] === v); return (m || o || { by: 'OpenRouter' }).by; };
  // With only a Featherless key, R1 goes there
  const route = id => id === R1ID && !key('apiKey') && key('featherlessKey') ? R1F : id;
  const whereOf = id => /^azure:/.test(id) ? 'Azure' : /^featherless:/.test(id) ? 'Featherless' : /^tinker:/.test(id) ? 'Tinker' : /^mine:/.test(id) ? 'Your own' : extra.has(id) ? 'Stand-in' : maker(id);
  const nameOf = id => { const s = MORE.find(m => m.id === id) || PICKS.find(m => 'featherless:' + m.id === id) || (id === 'tinker:thinkingmachines/Inkling-2-Mini-Base' ? { name: 'Inkling 2 Mini Base' } : null) || extra.get(id) || one(id); return s ? s.name || s.model : String(id).replace(/^(azure|featherless|tinker|mine:here|mine):/, '').split('/').pop(); };
  // Models with a short memory get smaller helpings
  function small(id) {
    id = route(id);
    if (/^(featherless|tinker):/.test(id)) return true;
    if (/^mine:/.test(id)) { const m = one(id); return !m || (parseInt(m.room) || 32768) < 60000; }
    return !!(extra.get(id) || {}).small;
  }

  // How much a model can hold at once, in tokens, where that is known. OpenRouter's own list says it for its models
  function holds(id) {
    id = route(id); if (extra.has(id)) return extra.get(id).room || null; if (/^mine:/.test(id)) { const m = one(id); return m ? parseInt(m.room) || 32768 : null; }
    if (/^(featherless|tinker):/.test(id)) return 32768; return ((big || []).find(m => m.id === id) || {}).room || null;
  }

  function target(id) {
    const json = { 'Content-Type': 'application/json' };
    if (/^azure:/.test(id)) {
      let base = ''; try { base = new URL(key('azureEndpoint').trim()).origin; } catch (_) {}
      if (!base || !key('azureKey')) throw new Error('Azure isn\'t set up here yet. Add its address and key under Keys');
      return { to: 'Azure', url: base + '/openai/v1/chat/completions', model: id.slice(6), headers: { ...json, 'api-key': key('azureKey') } };
    }
    if (/^featherless:/.test(id)) {
      if (!key('featherlessKey')) throw new Error('Featherless isn\'t set up here yet. Add its key under Keys');
      return { to: 'Featherless', url: 'https://api.featherless.ai/v1/chat/completions', model: id.slice(12), headers: { ...json, Authorization: 'Bearer ' + key('featherlessKey') } };
    }
    if (/^tinker:/.test(id)) {
      if (!key('tinkerKey')) throw new Error('Tinker isn\'t set up here yet. Add its key under Keys');
      return { to: 'Tinker', plain: true, url: 'https://tinker.thinkingmachines.dev/services/tinker-prod/oai/api/v1/completions', model: id.slice(7), headers: { ...json, Authorization: 'Bearer ' + key('tinkerKey') } };
    }
    if (/^mine:/.test(id)) {
      const m = one(id); if (!m) throw new Error('This model of yours isn\'t set up on this device. Paste its setup code under Keys');
      return { to: m.name || m.model, url: base(m.url) + '/chat/completions', model: m.model, cap: Math.max(512, Math.min(8192, Math.floor((parseInt(m.room) || 32768) / 4))), headers: { ...json, Authorization: 'Bearer ' + m.key } };
    }
    if (!key('apiKey')) throw new Error('There\'s no OpenRouter key here yet. Add one under Keys');
    return { to: 'OpenRouter', url: 'https://openrouter.ai/api/v1/chat/completions', model: id === R1ID ? 'deepseek/deepseek-r1-0528' : id, headers: { ...json, Authorization: 'Bearer ' + key('apiKey'), 'X-Title': 'Quill Studio' } };
  }
  // ── the first words of an answer, written by the author ──
  // Some models can be handed an answer already begun and go on from it. The rest are asked to open that way.
  const lateClaude = m => { const x = /claude-(?:[a-z]+-)?(\d+)(?:[.-](\d{1,2})(?!\d))?/i.exec(m); return !!x && (+x[1] > 4 || +x[1] === 4 && +(x[2] || 0) >= 6); };
  function starts(id) {
    id = route(id);
    const x = extra.get(id); if (x) return x.starts || { go: true, why: 'This stand-in goes on from your words' };
    const ask = why => ({ go: false, why });
    if (/^tinker:/.test(id)) return { go: true, why: 'It goes on from your very words' };
    if (/^azure:/.test(id) || /^openai\//.test(id)) return ask('OpenAI\'s models always start their own answer, so this one is asked to open with your words');
    if (/^anthropic\//.test(id) && lateClaude(id)) return ask('The newer Claudes turn away an answer that\'s already begun, so this one is asked to open with your words');
    if (/^featherless:/.test(id)) return ask('Featherless doesn\'t say whether it goes on from a begun answer, so this one is asked to open with your words');
    if (/^mine:/.test(id)) return ask('Your own server may or may not go on from a begun answer, so this one is asked to open with your words');
    return { go: true, why: 'Your words go along as the start of its own answer. OpenRouter doesn\'t list which models hold to that, so if it begins again, the repeat is taken off' };
  }
  const OPEN = s => '\n\nBegin your answer with exactly these words, unchanged, then go straight on from them as one unbroken piece of writing:\n\n' + s;
  function withStart(messages, start, go) {
    if (!start) return messages; if (go) return [...messages, { role: 'assistant', content: start.trimEnd() }];
    const i = messages.map(m => m.role).lastIndexOf('user'); if (i < 0) return [...messages, { role: 'user', content: OPEN(start).trim() }];
    return messages.map((m, n) => n !== i ? m : { ...m, content: Array.isArray(m.content) ? m.content.map((p, k) => k === m.content.findIndex(q => q.type === 'text') ? { ...p, text: p.text + OPEN(start) } : p) : m.content + OPEN(start) });
  }
  // The author's words stand once at the front, whether the model repeated them or not
  const flat = c => /[“”„"]/.test(c) ? '"' : /[‘’']/.test(c) ? '\'' : /[–—]/.test(c) ? '-' : c.toLowerCase();
  function begun(start, text) {
    if (!start) return text; const s = start.trimEnd(), S = [...s].filter(c => !/\s/.test(c)), lead = text.replace(/^[\s*_"“]+/, m => /["“]/.test(s[0]) && /["“]/.test(m) ? s[0] : '');
    for (const x of [text, lead]) {
      let i = 0, n = 0; while (i < x.length && n < S.length) { if (/\s/.test(x[i])) { i++; continue; } if (flat(x[i]) !== flat(S[n])) break; i++; n++; }
      if (n === S.length) return s + x.slice(i); if (i >= x.length) return s;      // still repeating the author's words
    }
    return s + (!text || /^\s/.test(text) || /^[,.;:!?…’”)\]\-—]/.test(text) || /[-—“‘(\[\n]$/.test(s) ? '' : ' ') + text;
  }

  // ── the dials ──
  // by: the setting's name on the wire. Only what a host says it takes is ever sent.
  const DIALS = [
    { id: 'xtc', by: ['xtc_probability', 'xtc_threshold'], name: 'Refuse the obvious word', hint: 'How often it has to pass over its first, easiest word and reach for another one it also meant.', max: 1, step: .05, good: .5 },
    { id: 'min', by: ['min_p'], name: 'Drop the words that don\'t belong', hint: 'Cuts the wild misfires, so the temperature can go higher and still make sense. A little goes far.', max: .5, step: .01, good: .05 },
    { id: 'rep', by: ['repetition_penalty'], name: 'Don\'t circle back', hint: 'Makes every word already on the page cost more to use again. Too high and it starts avoiding "the".', max: .5, step: .01, good: .1 },
    { id: 'freq', by: ['frequency_penalty'], name: 'Wear out a favourite word', hint: 'The more often a word has been used, the harder it is to use again.', max: 2, step: .1, good: .4 },
    { id: 'pres', by: ['presence_penalty'], name: 'Keep bringing something new', hint: 'Leans away from anything it has already said once, however briefly.', max: 2, step: .1, good: .4 }
  ];
  const wire = { xtc: v => ({ xtc_probability: v, xtc_threshold: .1 }), min: v => ({ min_p: v }), rep: v => ({ repetition_penalty: Math.round((1 + v) * 100) / 100 }), freq: v => ({ frequency_penalty: v }), pres: v => ({ presence_penalty: v }) };
  const wanted = d => DIALS.filter(x => Number((d || {})[x.id]) > 0).map(x => x.id);
  // What this model's company says it takes. { ids, why, sure }
  function dialsFor(id) {
    id = route(id);
    const x = extra.get(id); if (x) return { ids: x.dials || [], why: x.dials ? 'A stand-in, so nothing really changes' : 'This stand-in takes none of them' };
    if (/^tinker:/.test(id)) return { ids: [], why: 'Tinker skips settings it doesn\'t know without a word, and it doesn\'t list these, so none are sent' };
    if (/^azure:/.test(id)) return { ids: ['freq', 'pres'], why: 'Azure takes these two. A model that thinks first may refuse them' };
    if (/^featherless:/.test(id)) return { ids: ['min', 'rep', 'freq', 'pres'], why: 'Featherless lists these four' };
    if (/^mine:/.test(id)) return { ids: ['min', 'rep', 'freq', 'pres'], why: 'Your own model is sent these four. The door in front of it drops anything else without a word, so the rest aren\'t sent' };
    const l = listed(id); if (!l) return { ids: [], unknown: true, why: 'OpenRouter hasn\'t said yet what this model takes, so none are sent' };
    const ids = DIALS.filter(d => d.by.every(b => l.includes(b))).map(d => d.id); return { ids, why: ids.length ? 'OpenRouter lists ' + (ids.length === 1 ? 'this one' : 'these') + ' for it' : 'OpenRouter lists none of these for it' };
  }
  const listed = id => { const m = big && big.find(x => x.id === (id === R1ID ? 'deepseek/deepseek-r1-0528' : id)); return m && m.takes; };
  const cold = id => { const l = onRouter(id) && listed(id); return !!l && !l.includes('temperature'); };      // it has said it doesn't take a temperature
  const onRouter = id => !extra.has(id) && !/^(azure|featherless|tinker|mine):/.test(route(id));

  // The body of a request, exactly as it goes out. Also shown under "What was sent".
  // more: { start, dials, asked } where asked means the opening goes as a request, not a begun answer
  function body(id, messages, heat, more = {}) {
    id = route(id);
    const x = extra.get(id), t = x ? { to: 'a stand-in on this page', model: id } : target(id), start = String(more.start || '').trim() ? more.start : '';
    const go = !!start && !more.asked && starts(id).go; if (!t.plain || !go) messages = withStart(messages, start, go);
    const b = { model: t.model, messages, stream: true, max_tokens: 8000 };
    if (heat != null && heat !== '') b.temperature = Number(heat);
    const can = dialsFor(id).ids, want = wanted(more.dials), sent = want.filter(d => can.includes(d)); sent.forEach(d => Object.assign(b, wire[d](Number(more.dials[d]))));
    if (sent.length && onRouter(id)) b.provider = { require_parameters: true };      // so it only goes where they're really used
    if (t.to === 'Azure') b.max_tokens = 8000;
    if (/^featherless:/.test(id)) b.max_tokens = Math.min(4000, parseInt(key('featherlessMaxTokens')) || 4000);
    if (t.cap) b.max_tokens = Math.min(b.max_tokens, t.cap);
    if (/^featherless:/.test(id) && thinks(t.model) === false) b.chat_template_kwargs = { enable_thinking: false };
    if (/^featherless:/.test(id) && thinks(t.model)) b.max_tokens += 4000;
    // A base model has no chat of its own. It is given one plain page to carry on.
    if (t.plain) { const who = { user: 'Author', assistant: 'Writer' }, top = messages.filter(m => m.role === 'system').map(m => m.content), talk = messages.filter(m => m.role !== 'system').map(m => who[m.role] + ': ' + m.content); delete b.messages; delete b.stream; Object.assign(b, { prompt: [...top, ...talk, 'Writer:' + (go ? ' ' + start.trimEnd() : '')].join('\n\n'), max_tokens: 2000, stop: ['\nAuthor:', '\nWriter:'] }); }
    if (R1.test(t.model)) b.max_tokens += 8000;       // it thinks first, so it gets room for that too
    return { t, b, start, go, sent, left: want.filter(d => !can.includes(d)) };
  }

  const pause = (ms, signal) => new Promise((ok, no) => {
    const stop = () => { clearTimeout(c); no(new DOMException('Stopped', 'AbortError')); };
    const c = setTimeout(() => { signal && signal.removeEventListener('abort', stop); ok(); }, ms);
    if (signal) { if (signal.aborted) stop(); else signal.addEventListener('abort', stop, { once: true }); }
  });
  async function why(res) {
    const raw = await res.text().catch(() => ''); let m = '';
    try { const j = JSON.parse(raw); m = (j.error && (j.error.message || j.error)) || j.message || j.detail || ''; if (j.error && j.error.metadata && j.error.metadata.raw) m += ' ' + String(j.error.metadata.raw).slice(0, 200); } catch (_) { m = raw.slice(0, 200); }
    return { status: res.status, text: typeof m === 'string' ? m : JSON.stringify(m), code: (() => { try { return JSON.parse(raw).error.code; } catch (_) { return ''; } })() };
  }
  function plain(e, to, mine) {
    if (mine && (e.status === 401 || e.status === 403)) return to + ' turned the key away. Paste its newest setup code under Keys. ' + e.text;
    if (mine && e.status === 402) return to + ' has reached the spending limit set for it. ' + e.text;
    if (e.status === 401 || e.status === 403) return to + ' didn\'t accept the key. ' + e.text;
    if (e.status === 402) return to + ' says the account needs credit. ' + e.text;
    if (e.status === 404) return to + ' can\'t find that model right now. ' + e.text;
    if (e.status === 429) return to + ' is busy or has reached a limit. Give it a minute and tap Retry. ' + e.text;
    return to + ' had a problem (' + e.status + '). ' + e.text;
  }
  // Some hosts take only one note at the top, some want another name for the length limit.
  // Their own refusal says which, and the request is tried once more that way.
  function reshape(b, e) {
    if (e.status !== 400 && e.status !== 422) return null;
    if (/max_completion_tokens/i.test(e.text) && b.max_tokens) { const n = { ...b, max_completion_tokens: b.max_tokens }; delete n.max_tokens; return n; }
    if (/temperature/i.test(e.text) && b.temperature != null) { const n = { ...b }; delete n.temperature; return n; }
    // a setting this model won't have, taken out by its own name
    const no = Object.entries({ xtc: /xtc/i, min: /min_p/i, rep: /repetition_penalty/i, freq: /frequency_penalty/i, pres: /presence_penalty/i }).filter(([d, x]) => x.test(e.text) && Object.keys(wire[d](1)).some(k => k in b)).map(x => x[0]);
    if (no.length) return { ...without(b, no), drop: no };
    if (/system (message|role|prompt)/i.test(e.text) && b.messages && b.messages[0].role === 'system') { const [s, u, ...r] = b.messages; return { ...b, messages: [{ role: 'user', content: Array.isArray(u.content) ? [{ type: 'text', text: s.content }, ...u.content] : s.content + '\n\n' + u.content }, ...r] }; }
    return null;
  }

  const without = (b, l) => { const n = { ...b }; l.forEach(d => Object.keys(wire[d](1)).forEach(k => delete n[k])); if (!DIALS.some(d => d.by.some(k => k in n))) delete n.provider; return n; };

  // Thinking that arrives inside the answer itself (<think>…</think>) is lifted out of it.
  // R1 sometimes sends only the closing tag, so its words are held as thinking until that tag or the end.
  function sieve(waits) {
    const O = '<think>', C = '</think>'; let mode = 'start', buf = '';
    const tail = (x, tag) => { for (let n = Math.min(tag.length - 1, x.length); n > 0; n--) if (tag.startsWith(x.slice(-n))) return n; return 0; };
    return {
      held: () => waits && mode === 'start' ? buf : '',
      apart() { if (mode !== 'start') return ''; mode = 'text'; const t = buf; buf = ''; return t; },
      push(c) {
        buf += c; let think = '', text = '';
        if (mode === 'start') {
          const lead = buf.trimStart();
          if (lead.startsWith(O)) { mode = 'think'; buf = lead.slice(O.length); }
          else if (waits) { const i = buf.indexOf(C); if (i < 0) return { think, text }; think = buf.slice(0, i); buf = buf.slice(i + C.length); mode = 'gap'; }
          else if (O.startsWith(lead)) return { think, text };
          else mode = 'text';
        }
        if (mode === 'think') {
          const i = buf.indexOf(C);
          if (i < 0) { const k = tail(buf, C); think += buf.slice(0, buf.length - k); buf = buf.slice(buf.length - k); return { think, text }; }
          think += buf.slice(0, i); buf = buf.slice(i + C.length); mode = 'gap';
        }
        if (mode === 'gap') { buf = buf.trimStart(); if (!buf) return { think, text }; mode = 'text'; }
        text = buf; buf = ''; return { think, text };
      },
      end(short) { const t = buf; buf = ''; return mode === 'think' || short && waits && mode === 'start' ? { think: t, text: '' } : { think: '', text: t }; }
    };
  }

  // Sends one request and hands the words over as they come.
  // on(textSoFar, thinkingSoFar), say(a line about waiting)
  async function send(id, messages, { heat, signal, on, say, start, dials } = {}) {
    const x = extra.get(id);
    if (x) { const y = body(id, messages, heat, { start, dials }), g = await x.answer(y.b.messages, { signal, on: on && ((a, b) => on(begun(y.start, a), b)) }); return { ...g, text: begun(y.start, g.text), took: { start: y.start ? y.go ? 'go' : 'ask' : '', dials: y.sent, left: y.left } }; }
    if (wanted(dials).length && [id].some(onRouter)) await browse().catch(() => {});
    const go = [route(id)]; if (id === R1ID && go[0] === id && key('featherlessKey')) go.push(R1F);
    for (let i = 0; i < go.length; i++) {
      try { return await once(go[i], messages, { heat, signal, on, say, start, dials }); }
      catch (e) { if (e.name === 'AbortError' || i === go.length - 1 || e.begun) throw e; if (say) say('OpenRouter couldn\'t reach it, so Featherless is trying'); }
    }
  }
  const long = ms => { const s = Math.round(ms / 1000), m = Math.floor(s / 60); return s < 10 ? '' : s < 90 ? ', ' + s + ' seconds so far' : ', ' + m + ' minute' + (m > 1 ? 's' : '') + (s % 60 ? ' ' + s % 60 + ' seconds' : '') + ' so far'; };
  async function once(id, messages, { heat, signal, on, say, start, dials }) {
    // A machine of the author's own costs money awake. Nothing without a Stop on the screen may start it.
    if (/^mine:/.test(id) && !signal) throw new Error('Your own model is only asked when you ask it yourself');
    let y = body(id, messages, heat, { start, dials }), now = y.b, res = null, tries = 0, reshaped = 0, waking = 0, lost = 0; const t = y.t, gone = [], from = Date.now(), until = from + (t.cap ? times.wake : 600000);
    const doze = () => { waking++; if (say) say(t.to + ' is waking up' + long(Date.now() - from) + '. Your ask is waiting with it, and Stop ends the wait'); return pause(times.knock, signal); };
    for (;;) {
      try { res = await fetch(t.url, { method: 'POST', headers: t.headers, body: JSON.stringify(now), signal }); }
      catch (e) { if (e.name === 'AbortError') throw e; if (waking && ++lost <= times.blips) { await doze(); continue; } throw new Error('Couldn\'t reach ' + t.to + '. Check the connection and tap Retry'); }
      lost = 0; if (res.ok) break;
      const e = await why(res);
      if (t.cap && e.status === 503 && e.code === 'waking') { if (Date.now() - from < times.wake) { await doze(); continue; } throw new Error(t.to + ' didn\'t wake in ' + Math.round(times.wake / 60000) + ' minutes. Retry waits again, or its setup notebook can show you why'); }
      // A begun answer turned away is asked for in words. Settings no maker of this model will take are left out. Both are told.
      if (y.go && !t.plain && (e.status === 400 || e.status === 422) && /prefill|prefix|assistant|last message|final message|end with|continu/i.test(e.text)) { y = { ...body(id, messages, heat, { start, dials, asked: true }), turned: true }; now = without(y.b, gone); continue; }
      if (now.provider && e.status === 404 && /endpoint|parameter|route/i.test(e.text)) { gone.push(...y.sent.filter(d => !gone.includes(d))); now = without(now, y.sent); continue; }
      const n = reshaped < 4 && reshape(now, e);
      if (n) { if (n.drop) { gone.push(...n.drop); delete n.drop; } now = n; reshaped++; continue; }
      // A full or sleeping model is asked again until it opens. Stop ends the wait.
      const full = e.status === 503 && /^featherless:/.test(id) || e.status === 429 && /capacity|throttled/i.test(e.text);
      if (full && Date.now() < until) { tries++; if (say) say('This model is full. Still asking'); await pause(Math.min(4000 * Math.pow(1.4, tries), 20000), signal); continue; }
      throw new Error(plain(e, t.to, !!t.cap));
    }
    if (waking && say) say(t.to + ' is awake. Its first words are on their way');
    let text = '', think = '', finish = '', usage = null, some = false;
    const sv = sieve(R1.test(t.model) || /^featherless:/.test(id) && thinks(t.model) === true);
    const take = (d) => {
      if (d.error) { const e = new Error(t.to + ' stopped partway: ' + (d.error.message || 'no reason given')); e.begun = some; throw e; }
      if (d.usage) usage = d.usage;
      const c = d.choices && d.choices[0]; if (!c) return; if (c.finish_reason) finish = c.finish_reason;
      const m = { ...(c.delta || c.message || {}) };
      let th = typeof m.reasoning === 'string' ? m.reasoning : typeof m.reasoning_content === 'string' ? m.reasoning_content : '';
      if (!th && Array.isArray(m.reasoning_details)) th = m.reasoning_details.map(r => r.text || r.summary || '').join('');
      if (th) { text += sv.apart(); think += th; }
      if (typeof c.text === 'string' && !m.content) m.content = y.start ? c.text : c.text.trimStart();
      if (typeof m.content === 'string' && m.content) { const r = sv.push(m.content); text += r.text; think += r.think; }
      if (text || think) some = true;
      if (on) on(begun(y.start, text), think + sv.held());
    };
    if (!/event-stream/i.test(res.headers.get('Content-Type') || '')) { take(await res.json()); finish = finish || 'stop'; }
    else {
      const rd = res.body.getReader(), dec = new TextDecoder(); let left = '';
      const eat = l => { l = l.trim(); if (!l.startsWith('data:')) return; const s = l.slice(5).trim(); if (s === '[DONE]') finish = finish || 'stop'; if (!s || s === '[DONE]') return; let d; try { d = JSON.parse(s); } catch (_) { return; } take(d); };
      try {
        for (;;) { const { done, value } = await rd.read(); if (done) break; left += dec.decode(value, { stream: true }); const ls = left.split('\n'); left = ls.pop(); ls.forEach(eat); }
        eat(left);
      } catch (e) { if (e.name === 'AbortError' || signal && signal.aborted) throw new DOMException('Stopped', 'AbortError'); if (some) { e.begun = true; if (!/stopped partway/.test(e.message)) e = Object.assign(new Error('The connection dropped partway'), { begun: true }); } throw e; }
    }
    // Featherless hands R1's thinking over unmarked until it's done. If the room ran out before that, it was all thinking.
    const e = sv.end(finish === 'length' && !y.go && !think && /^featherless:/.test(id)); text += e.text; think += e.think; if (on) on(begun(y.start, text), think);
    if (!text.trim()) throw new Error(finish === 'content_filter' ? t.to + ' held this one back' : finish === 'length' && think ? 'It ran out of room while it was still thinking. Tap Retry, or ask for a little less at once' : 'Nothing came back' + (think ? ' except its thinking' : '') + '. Tap Retry, or try another model');
    return { text: begun(y.start, text), think, finish, usage, took: { start: y.start ? y.go ? 'go' : 'ask' : '', turned: y.turned, dials: y.sent.filter(d => !gone.includes(d)), left: y.left, gone, to: t.to } };
  }
  // The public list of models on OpenRouter. No key goes with this look-up.
  let big = null;
  async function browse() { if (big) return big; const r = await fetch('https://openrouter.ai/api/v1/models'); if (!r.ok) throw new Error('OpenRouter didn\'t answer'); const d = await r.json(); big = (d.data || []).map(m => ({ id: String(m.id), name: String(m.name || m.id), room: parseInt(m.context_length) || 0, takes: Array.isArray(m.supported_parameters) ? m.supported_parameters.map(String) : null })); return big; }

  return { mine, one, same, readCode, withCode, card, times, long, list, nameOf, small, holds, body, send, browse, sieve, extra, key, starts, dialsFor, DIALS, wanted, begun, onRouter, cold, has: () => list().length > 0, get own() { return own; }, set own(v) { own = v || {}; } };
})();
