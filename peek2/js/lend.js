// ── What Bloodink lends ─────────────────────────────────────────────────────
// Reads Bloodink's settings, style pages and story bible when both apps live at the
// same address. It only ever looks: there is no line in this file that writes.
'use strict';
const Lend = (() => {
  const EMPTY = { here: false, set: {}, samples: [], notes: '', styleRoom: 24000, entries: [], bibleRoom: 16000, moments: [] };
  let now = { ...EMPTY };

  // Opens a drawer only if it already exists. If the browser starts making a new one, that is cancelled.
  async function look(name, table, key) {
    try { if (indexedDB.databases) { const l = await indexedDB.databases(); if (!l.some(d => d.name === name)) return null; } } catch (_) {}
    return new Promise(res => {
      let r; try { r = indexedDB.open(name); } catch (_) { return res(null); }
      r.onupgradeneeded = () => { try { r.transaction.abort(); } catch (_) {} };
      r.onerror = r.onblocked = () => res(null);
      r.onsuccess = () => {
        const d = r.result, done = v => { d.close(); res(v || null); };
        try {
          if (!d.objectStoreNames.contains(table)) return done(null);
          const q = d.transaction(table, 'readonly').objectStore(table).get(key);
          q.onsuccess = () => done(q.result); q.onerror = () => done(null);
        } catch (_) { done(null); }
      };
    });
  }
  // Looks at Bloodink's settings once more, for a model or a key added there while the studio was open
  const SET = 'bloodink_v4_settings'; let raw = '';
  function again() {
    let r = raw, set; try { r = localStorage.getItem(SET) || ''; if (r === raw) return false; set = JSON.parse(r || '{}') || {}; } catch (_) { return false; }
    raw = r; now = { ...now, set, here: now.here || !!Object.keys(set).length }; return true;
  }
  async function load() {
    let set = {};
    try { raw = localStorage.getItem(SET) || ''; set = JSON.parse(raw || '{}') || {}; } catch (_) {}
    let style = null, bible = null, voice = null;
    try { [style, bible, voice] = await Promise.all([look('bloodink-style', 'lib', 'lib'), look('bloodink-codex', 'lib', 'lib'), look('bloodink-4o', 'lib', 'lib')]); } catch (_) {}
    now = {
      here: !!(Object.keys(set).length || style || bible), set,
      samples: ((style && style.samples) || []).filter(s => s && String(s.text || '').trim()).map(s => ({ id: String(s.id), name: String(s.name || 'My writing'), text: String(s.text), on: s.on !== false, from: 'Bloodink' })),
      notes: String((style && style.notes) || ''), styleRoom: (style && style.budget) || 24000,
      entries: ((bible && bible.entries) || []).filter(e => e && String(e.text || '').trim()).map(entry('Bloodink')),
      bibleRoom: (bible && bible.budget) || 16000,
      // moments the author marked as kept in the 4o voice, and hasn't put away
      moments: kept4o(voice)
    };
    return now;
  }
  const kept4o = v => { const off = new Set(((v && v.gone) || []).map(x => String((x && x.id) || x))); return ((v && Array.isArray(v.moments) && v.moments) || []).filter(m => m && m.kept === true && !off.has(String(m.id)) && String(m.assistant || '').trim()).map(m => ({ id: String(m.id), title: String(m.title || 'A kept moment'), when: String(m.when || ''), user: String(m.user || ''), assistant: String(m.assistant) })); };
  // The prompts Bloodink holds, for the author to read and pick from
  function prompts(s = now.set) {
    const out = [], add = (src, name, text, note) => { if (typeof text === 'string' && text.trim()) out.push({ src, name, text: text.trim(), note, from: 'Bloodink' }); };
    add('main', 'Your main prompt', s.systemPrompt); add('character', s.reachCharName ? 'Character: ' + s.reachCharName : 'Your character', s.reachPersona);
    for (const [id, t] of Object.entries((s.modelNotes && typeof s.modelNotes === 'object' && s.modelNotes) || {})) add('note:' + id, 'Your note for ' + Models.nameOf(id), t, 'It already goes along whenever you ask that model');
    return out;
  }
  const entry = from => e => ({ id: String(e.id), name: String(e.name || 'Unnamed'), aliases: (Array.isArray(e.aliases) ? e.aliases : []).map(String), kind: String(e.kind || 'other'), text: String(e.text), on: e.on !== false, pinned: !!e.pinned, from });
  // The copy files Bloodink's own "Save a copy" makes, for a device where Bloodink isn't
  function readCopy(c) {
    if (c && Array.isArray(c.samples)) return { samples: c.samples.filter(s => s && String(s.text || '').trim()).map(s => ({ id: String(s.id), name: String(s.name || 'My writing'), text: String(s.text), on: s.on !== false, at: s.editedAt || s.addedAt || 1 })), notes: String(c.notes || '') };
    if (c && c.bloodinkStoryBible && Array.isArray(c.entries)) return { entries: c.entries.filter(e => e && String(e.text || '').trim()).map(e => ({ ...entry('')(e), at: e.editedAt || e.addedAt || 1 })) };
    return null;
  }
  // The journal's days, read only when the author opens them
  async function journal() {
    if (now.journal) return now.journal; let d = null; try { d = await look('bloodink', 'kv', 'data'); } catch (_) {}
    return ((d && Array.isArray(d.chats) && d.chats) || []).filter(c => c && /^bloodink-journal/.test(String(c.id || '')));
  }
  return { load, again, journal, readCopy, prompts, get now() { return now; }, set now(v) { now = { ...EMPTY, ...v }; } };
})();
