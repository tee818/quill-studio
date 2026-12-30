// ── Opening files ───────────────────────────────────────────────────────────
// One reader for everything that is brought in. All of it happens here, in the browser.
// It either gives back every word it found or says plainly why it couldn't.
'use strict';
const Open = (() => {
  const KINDS = '.docx,.pdf,.txt,.md,.markdown,.rtf,.html,.htm,.csv,.json,.js,.py,text/plain,application/pdf', SAY = 'Word (.docx), PDF, text, Markdown, rich text (.rtf), web pages, and plain files like .csv or .json';
  const ext = f => (String(f.name || '').match(/\.([a-z0-9]+)$/i) || [])[1]?.toLowerCase() || '';
  // Old text files aren't always in the usual alphabet. Read wrongly, their quote marks and accents would be lost.
  function letters(buf) {
    const b = new Uint8Array(buf); if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b); if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (_) { return new TextDecoder('windows-1252').decode(b); }
  }
  const BLOCK = /^(p|div|section|article|header|footer|main|li|ul|ol|blockquote|pre|table|tr|h[1-6]|dt|dd|dl|figure|figcaption|hr)$/;
  function web(s) {
    const d = new DOMParser().parseFromString(s, 'text/html'); d.querySelectorAll('script,style,noscript,template').forEach(x => x.remove()); const out = []; let line = '';
    const end = head => { const t = line.replace(/[ \t]*\n[ \t]*/g, '\n').trim(); if (t) out.push(head ? { head, main: head === 1, text: t } : { text: t }); line = ''; };
    const walk = n => { for (const c of n.childNodes) {
      if (c.nodeType === 3) { line += n.closest && n.closest('pre') ? c.data : c.data.replace(/\s+/g, ' '); continue; } if (c.nodeType !== 1) continue; const k = c.localName;
      if (k === 'br') line += '\n'; else if (BLOCK.test(k)) { end(); walk(c); end(/^h[1-3]$/.test(k) ? +k[1] : 0); } else if (k === 'td' || k === 'th') { walk(c); line += '   '; }
      else if (/^(i|em|b|strong)$/.test(k) && c.textContent.trim()) { const m = /^(i|em)$/.test(k) ? '*' : '**', was = line; line = ''; walk(c); const t = line; line = was + t.match(/^\s*/)[0] + m + t.trim() + m + t.match(/\s*$/)[0]; } else walk(c);
    } }; const n = d.querySelectorAll('img,svg,video,audio').length; walk(d.body || d); end(); return Object.assign(out, n ? { left: [{ what: 'picture', many: n, text: '' }] } : {});
  }
  // Rich text: the words, with its codes taken out. Tables of fonts, colors and pictures are codes too.
  function rich(s) {
    if (!/^\s*\{\\rtf/.test(s)) throw new Error('it says it\'s rich text, but it isn\'t');
    const page = (s.match(/\\ansicpg(\d+)/) || [])[1]; let dec; try { dec = new TextDecoder('windows-' + (page || 1252)); } catch (_) { dec = new TextDecoder('windows-1252'); }
    const SKIP = new Set(['fonttbl', 'colortbl', 'stylesheet', 'info', 'pict', 'object', 'themedata', 'colorschememapping', 'latentstyles', 'datastore', 'generator', 'listtable', 'listoverridetable', 'rsidtbl', 'xmlnstbl', 'fldinst', 'filetbl', 'revtbl', 'bkmkstart', 'bkmkend', 'mmathpr', 'wgrffmtfilter', 'expandedcolortbl']);
    const SIGN = { par: '\n\n', sect: '\n\n', page: '\n\n', line: '\n', tab: '\t', emdash: '\u2014', endash: '\u2013', lquote: '\u2018', rquote: '\u2019', ldblquote: '\u201c', rdblquote: '\u201d', bullet: '\u2022', cell: '   ', row: '\n\n', emspace: ' ', enspace: ' ' };
    const ASIDE = { footnote: 'footnote', annotation: 'comment', header: 'page heading', headerl: 'page heading', headerr: 'page heading', headerf: 'page heading', footer: 'page footing', footerl: 'page footing', footerr: 'page footing', footerf: 'page footing' }, aside = [];
    let out = '', st = { off: false, uc: 1 }, skip = 0, raw = []; const pile = [], pour = () => { if (raw.length) { keep(dec.decode(new Uint8Array(raw))); raw = []; } }, keep = t => { if (st.aside) st.aside.text += t; else out += t; }, add = t => { pour(); if (!st.off) keep(t); }, rx = /\\([a-z]+)(-?\d+)? ?|\\'([0-9a-f]{2})|\\([^a-z])|([{}])|[\r\n]+|([^\\{}\r\n])/gi; let m, star = false;
    while ((m = rx.exec(s))) {
      if (m[5] === '{') { pour(); pile.push({ ...st }); star = false; } else if (m[5] === '}') { pour(); st = pile.pop() || st; skip = 0; star = false; }
      else if (m[1]) { const w = m[1], n = m[2] == null ? null : +m[2]; if (w === 'bin' && n) { rx.lastIndex += n; continue; } if (ASIDE[w] && !(st.off && !star)) { pour(); st.off = false; star = false; aside.push(st.aside = { what: ASIDE[w], text: '' }); continue; } if (star || SKIP.has(w)) { st.off = true; star = false; continue; } if (w === 'u' && n != null) { add(String.fromCharCode(n < 0 ? n + 65536 : n)); skip = st.uc; } else if (w === 'uc') st.uc = n || 0; else if (SIGN[w]) { if (skip) skip--; else add(SIGN[w]); } }
      else if (m[3]) { if (skip) skip--; else if (!st.off) raw.push(parseInt(m[3], 16)); }
      else if (m[4] != null) { if (m[4] === '*') star = true; else if (m[4] === '~') add('\u00a0'); else if (m[4] === '_') add('-'); else if (/[\\{}]/.test(m[4])) add(m[4]); else if (/[\r\n]/.test(m[4])) add('\n\n'); }
      else if (m[6]) { if (skip) skip--; else add(m[6]); }
    }
    pour(); const left = []; for (const what of new Set(aside.map(x => x.what))) { const l = aside.filter(x => x.what === what).map(x => x.text.trim()).filter(Boolean); if (l.length) left.push({ what, many: l.length, text: l.join('\n\n') }); }
    const n = (s.match(/\\pict\b/g) || []).length - (s.match(/\\nonshppict\b/g) || []).length; if (n > 0) left.push({ what: 'picture', many: n, text: '' });
    return Object.assign(Word.fromText(out), { left });
  }
  // PDFs hold lines, not paragraphs. The lines are joined back up; nothing is dropped, page numbers included.
  const lib = { at: 'js/pdf/pdf.min.mjs', worker: 'js/pdf/pdf.worker.min.mjs', load: null }; let pdfs = null;
  async function pdf(buf, tell) {
    if (lib.none) throw new Error(lib.none);
    try { pdfs = pdfs || await (lib.load ? lib.load() : import(new URL(lib.at, document.baseURI).href)); if (!lib.load) pdfs.GlobalWorkerOptions.workerSrc = new URL(lib.worker, document.baseURI).href; } catch (_) { throw new Error('the part that reads PDFs couldn\'t load. Check the connection and try again'); }
    let d; try { d = await pdfs.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise; } catch (e) { throw new Error(/password/i.test(String(e && (e.name + e.message))) ? 'it\'s locked with a password. Save a copy without one and bring that' : 'this PDF couldn\'t be opened'); }
    const out = [], bare = []; let open = null;
    for (let n = 1; n <= d.numPages; n++) {
      if (tell && n % 20 === 0) tell(`Reading page ${n} of ${d.numPages}`); const c = await (await d.getPage(n)).getTextContent(), lines = []; let l = null;
      for (const i of c.items) { if (i.str == null) continue; const y = i.transform[5], x = i.transform[4], h = Math.abs(i.transform[3]) || i.height || 10; if (!i.str && !i.hasEOL) continue;
        if (l && i.str && Math.abs(y - l.y) > h * .6) l = null; if (!l && i.str.trim()) lines.push(l = { y, x, h, end: x, t: '' }); if (l) { if (l.t && i.str && x - l.end > h * .15 && !/\s$/.test(l.t) && !/^\s/.test(i.str)) l.t += ' '; l.t += i.str; l.end = x + (i.width || 0); if (i.str.trim()) l.h = h; } if (i.hasEOL) l = null; }
      const real = lines.filter(x => x.t.trim()); if (!real.length) { bare.push(n); continue; }
      const mid = a => { const s = [...a].sort((p, q) => p - q); return s[s.length >> 1]; }, gaps = real.slice(1).map((x, i) => real[i].y - x.y).filter(g => g > 0), gap = gaps.length ? mid(gaps) : 0, left = Math.min(...real.map(x => x.x)), right = Math.max(...real.map(x => x.end));
      real.forEach((x, i) => {
        const p = real[i - 1], t = x.t.trim(), fresh = p ? p.y - x.y > gap * 1.35 || p.y - x.y < 0 || x.x - left > x.h * .8 && x.x - p.x > x.h * .5 || p.end < right - (right - left) * .25 && /[.!?"\u201d\u2019:]$/.test(p.t.trim()) || Math.abs(x.h - p.h) > 1.5 : !open || /[.!?"\u201d\u2019]$/.test(open.text) || !/^[a-z]/.test(t);
        if (fresh || !open) out.push(open = { text: t }); else open.text += /[-\u2010]$/.test(open.text) ? t : ' ' + t;
      });
    }
    if (!out.length) throw new Error('its pages are pictures, with no words in them that can be read. A saved copy with real text would work');
    return Object.assign(out, { bare });
  }
  async function paras(f, tell) {
    const k = ext(f), b = await f.arrayBuffer();
    if (k === 'docx') return Word.settle(await Word.read(b)); if (k === 'pdf' || f.type === 'application/pdf') return pdf(b, tell);
    if (['doc', 'odt', 'pages', 'wps', 'epub'].includes(k)) throw new Error('that kind can\'t be opened here. Save it as .docx or PDF and bring that');
    const s = letters(b); if (k === 'rtf') return Word.settle(rich(s)); if (k === 'html' || k === 'htm') return web(s);
    if (['csv', 'json', 'js', 'py'].includes(k)) return [{ text: s.replace(/\r\n?/g, '\n').trim() }].filter(x => x.text);
    if (/\u0000/.test(s)) throw new Error('there\'s no text in it that can be read'); return Word.settle(Word.fromText(s));
  }
  // What didn't come along, in plain words. Files opened together keep all their notes.
  const leftSaid = p => (p.left || []).map(x => { const [a, b] = x.what.split('|'); return x.many + ' ' + (x.many === 1 ? a + (b || '').replace(/^\S+/, '') : b ? a + b : a + 's'); }).join(', ');
  async function many(files) {
    const got = [], notes = [];
    let n = 0; for (const f of files) try {
      if (++n % 5 === 0 && files.length > 5) toast(`Reading file ${n} of ${files.length}`);
      const p = await paras(f, t => toast(t)); if (!Word.whole(p).trim()) { notes.push(f.name + ' has no words in it.'); continue; }
      const l = leftSaid(p), b = bareSaid(p); if (l) notes.push(`${f.name}: not brought in: ${l}.`); if (b) notes.push(f.name + ': ' + b + '.'); got.push({ f, name: f.name.replace(/\.\w+$/, ''), paras: p, text: Word.whole(p).trim(), left: (p.left || []).filter(x => x.text) });
    } catch (e) { notes.push(f.name + ' didn\'t come in: ' + (e.message || 'this file couldn\'t be opened').replace(/\.$/, '') + '.'); }
    return { got, notes };
  }
  const bareSaid = p => p.bare && p.bare.length ? `${p.bare.length === 1 ? 'Page ' + p.bare[0] + ' is' : p.bare.length + ' pages are'} a picture with no words that can be read, so ${p.bare.length === 1 ? 'it isn\'t' : 'they aren\'t'} here` + (p.bare.length > 1 ? ': ' + p.bare.join(', ') : '') : '';
  return { KINDS, SAY, paras, many, letters, lib };
})();
