// ── Word files, in and out ──────────────────────────────────────────────────
// A .docx is a zip of small text files. This reads and writes them here in the browser,
// so a manuscript never passes through anyone else's converter.
// Italics become *this* on the page and turn back into italics on the way out.
'use strict';
const Word = (() => {
  async function unzip(buf) {
    const d = new DataView(buf), u = new Uint8Array(buf); let e = -1;
    for (let i = u.length - 22; i >= Math.max(0, u.length - 66000); i--) if (d.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('This isn\'t a Word file (.docx)');
    const n = d.getUint16(e + 10, true), files = {}; let p = d.getUint32(e + 16, true);
    for (let k = 0; k < n; k++) {
      if (d.getUint32(p, true) !== 0x02014b50) break;
      const how = d.getUint16(p + 10, true), size = d.getUint32(p + 20, true), nl = d.getUint16(p + 28, true), xl = d.getUint16(p + 30, true), cl = d.getUint16(p + 32, true), at = d.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
      const bytes = async () => {
        const s = at + 30 + d.getUint16(at + 26, true) + d.getUint16(at + 28, true), raw = u.slice(s, s + size);
        if (how === 0) return raw;
        if (how !== 8) throw new Error('This file is packed in a way that can\'t be read here');
        return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(b => new Uint8Array(b));
      };
      files[name] = async () => new TextDecoder().decode(await bytes()); files[name].bytes = bytes;
      p += 46 + nl + xl + cl;
    }
    return files;
  }
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const kid = (n, t) => { for (const c of n ? n.childNodes : []) if (c.localName === t) return c; return null; };
  const val = n => n && (n.getAttributeNS(W, 'val') || n.getAttribute('w:val'));
  const on = n => !!n && !/^(0|false|off|none)$/i.test(val(n) || '1');

  async function read(buf) {
    const z = await unzip(buf); if (!z['word/document.xml']) throw new Error('This isn\'t a Word file (.docx)');
    const xml = s => new DOMParser().parseFromString(s, 'application/xml'), styles = {};
    if (z['word/styles.xml']) for (const s of xml(await z['word/styles.xml']()).getElementsByTagNameNS(W, 'style')) {
      const r = kid(s, 'rPr'); styles[s.getAttributeNS(W, 'styleId') || s.getAttribute('w:styleId')] = { name: (val(kid(s, 'name')) || '').toLowerCase(), i: on(kid(r, 'i')), b: on(kid(r, 'b')) };
    }
    const doc = xml(await z['word/document.xml']()), out = [];
    // What a page of plain words can't hold is counted, so it can be named to the author
    const left = [], put = (what, l) => { const t = l.map(x => x.trim()).filter(Boolean); if (t.length) left.push({ what, many: t.length, text: t.join('\n\n') }); }, box = n => { for (let x = n.parentNode; x; x = x.parentNode) if (x.localName === 'txbxContent') return x; return null; }, spare = n => { for (let x = n.parentNode; x; x = x.parentNode) if (x.localName === 'Fallback') return true; return false; };
    const plain = n => [...n.getElementsByTagNameNS(W, 'p')].map(p => [...p.getElementsByTagNameNS(W, 't')].map(x => x.textContent).join('')).join('\n');
    for (const [f, tag, what] of [['footnotes', 'footnote', 'footnote'], ['endnotes', 'endnote', 'endnote'], ['comments', 'comment', 'comment']]) if (z['word/' + f + '.xml']) put(what, [...xml(await z['word/' + f + '.xml']()).getElementsByTagNameNS(W, tag)].map(plain));
    put('stretch|es struck out with tracked changes', [...doc.getElementsByTagNameNS(W, 'del')].map(d => [...d.getElementsByTagNameNS(W, 'delText')].map(x => x.textContent).join('')));
    { const heads = []; for (const f of Object.keys(z).filter(n => /^word\/(header|footer)\d*\.xml$/.test(n))) heads.push(plain(xml(await z[f]()))); put('line|s from the top or foot of its pages', [...new Set(heads)]); }
    { const n = [...doc.getElementsByTagNameNS('*', 'blip'), ...doc.getElementsByTagNameNS('*', 'imagedata')].filter(x => !spare(x)).length; if (n) left.push({ what: 'picture', many: n, text: '' }); }
    for (const p of doc.getElementsByTagNameNS(W, 'p')) {
      if (spare(p)) continue;
      const mine = box(p), st = styles[val(kid(kid(p, 'pPr'), 'pStyle'))] || { name: '' }, h = st.name.match(/^heading (\d)/), head = h ? +h[1] : st.name === 'title' ? 1 : 0;
      const bits = [];
      for (const r of p.getElementsByTagNameNS(W, 'r')) {
        if (r.parentNode.localName === 'del' || spare(r) || box(r) !== mine) continue;   // struck words are named above; a text box comes as its own paragraphs
        const pr = kid(r, 'rPr'), rs = styles[val(kid(pr, 'rStyle'))] || {}; let t = '';
        for (const c of r.childNodes) { if (c.localName === 't') t += c.textContent; else if (c.localName === 'tab') t += '\t'; else if (c.localName === 'br' || c.localName === 'cr') { if ((c.getAttributeNS(W, 'type') || '') !== 'page') t += '\n'; } else if (c.localName === 'noBreakHyphen') t += '-'; }
        if (!t) continue;
        const i = !head && (kid(pr, 'i') ? on(kid(pr, 'i')) : !!(rs.i || st.i)), b = !head && (kid(pr, 'b') ? on(kid(pr, 'b')) : !!(rs.b || st.b)), l = bits[bits.length - 1];
        if (l && l.i === i && l.b === b) l.t += t; else bits.push({ t, i, b });
      }
      out.push({ head, ...(st.name === 'title' && { main: true }), text: bits.map(mark).join('').replace(/^\t+/, '').trimEnd() });
    }
    return Object.assign(out, { left });
  }
  const mark = ({ t, i, b }) => { if (!i && !b || !t.trim()) return t; const m = i && b ? '***' : b ? '**' : '*', a = t.match(/^\s*/)[0], z = t.match(/\s*$/)[0]; return a + m + t.trim() + m + z; };

  // Plain text into the same shape
  const fromText = s => String(s).replace(/\r\n?/g, '\n').replace(/\n([ \t]*\n){2,}/g, '\n\n\n\n').split(/\n[ \t]*\n/).map(t => { const h = t.match(/^(#{1,3})\s+(.+)$/); return h ? { head: h[1].length, text: h[2].trim() } : { head: 0, text: t.trimEnd() }; });

  // A blank line kept on purpose is a scene break, so it stays. Where nearly every paragraph has one after it, it's only spacing.
  function settle(paras) {
    let words = 0, airs = 0, gap = false, out = []; for (const p of paras) { if (p.text.trim()) { if (gap && words) airs++; words++; gap = false; } else gap = true; }
    const only = words > 1 && airs >= (words - 1) * .6; for (const p of paras) if (p.text.trim() || !only && out.length && out.at(-1).text.trim()) out.push(p);
    return Object.assign(out, paras.left ? { left: paras.left } : {});
  }

  const CHAP = /^\W{0,3}(chapter|part|book|act|scene|prologue|epilogue|interlude|afterword|foreword)\b[^.!?]{0,70}$/i;
  // The book's own name: one paragraph in Word's Title style, first, with a chapter heading right after it
  const named = paras => { const l = paras.filter(p => p.text.trim()); return l.length > 1 && l[0].main && l[1].head && !l.slice(1).some(p => p.main) ? l[0] : null; };
  // Finds where chapters begin: Word's own headings, or a short line that starts like one
  function split(paras) {
    const pages = []; let cur = null;
    const isHead = p => p.head && p.head <= 3 || !p.head && p.text.length < 80 && !p.text.includes('\n') && CHAP.test(p.text.replace(/\*/g, ''));
    const book = named(paras);
    for (const p of paras) {
      if (p === book) continue;
      if (p.text.trim() && isHead(p)) { cur = { title: p.text.replace(/\*/g, '').trim(), paras: [] }; pages.push(cur); }
      else { if (!cur) { if (!p.text.trim()) continue; cur = { title: '', paras: [] }; pages.push(cur); } cur.paras.push(p.text); }
    }
    return pages.map(x => ({ title: x.title, text: join(x.paras) }));
  }
  const join = l => l.join('\n\n').replace(/\n{5,}/g, '\n\n\n\n').trim();
  const whole = paras => join(paras.map(p => p.text));

  // ── out ──
  const T = new TextEncoder(), X = s => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\uE000-\uF8FF]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let table;
  function crc(b) { if (!table) table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }); let c = ~0; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; }
  // The pieces of a zip in order, so a big one never has to be held as a single block
  function zipParts(files) {
    if (files.length > 65000) throw new Error('There are too many files for one zip');
    const parts = [], dir = []; let at = 0;
    for (const [name, text] of files) {
      const n = T.encode(name), b = typeof text === 'string' ? T.encode(text) : text, c = crc(b), h = new DataView(new ArrayBuffer(30)), e = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 33, true); h.setUint32(14, c, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, n.length, true);
      e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x800, true); e.setUint16(14, 33, true); e.setUint32(16, c, true); e.setUint32(20, b.length, true); e.setUint32(24, b.length, true); e.setUint16(28, n.length, true); e.setUint32(42, at, true);
      parts.push(new Uint8Array(h.buffer), n, b); dir.push(new Uint8Array(e.buffer), n); at += 30 + n.length + b.length;
    }
    const size = dir.reduce((s, x) => s + x.length, 0); if (at + size > 4e9) throw new Error('It\'s too big for one zip'); const z = new DataView(new ArrayBuffer(22));
    z.setUint32(0, 0x06054b50, true); z.setUint16(8, files.length, true); z.setUint16(10, files.length, true); z.setUint32(12, size, true); z.setUint32(16, at, true);
    return [...parts, ...dir, new Uint8Array(z.buffer)];
  }
  function zip(files) {
    const all = zipParts(files), out = new Uint8Array(all.reduce((s, x) => s + x.length, 0)); let p = 0;
    for (const x of all) { out.set(x, p); p += x.length; } return out;
  }
  // *italic*, **bold**, ***both***; a star with no partner stays a star
  function runs(t) { const out = []; let m, i = 0; const rx = /(\*{1,3})(?=\S)([^*\n]*?\S)\1(?!\*)/g; while ((m = rx.exec(t))) { if (m.index > i) out.push({ t: t.slice(i, m.index) }); out.push({ t: m[2], i: m[1].length !== 2, b: m[1].length > 1 }); i = m.index + m[0].length; } if (i < t.length) out.push({ t: t.slice(i) }); return out; }
  const wr = r => `<w:r>${r.i || r.b ? `<w:rPr>${r.b ? '<w:b/>' : ''}${r.i ? '<w:i/>' : ''}</w:rPr>` : ''}${r.t.split('\n').map(x => `<w:t xml:space="preserve">${X(x)}</w:t>`).join('<w:br/>')}</w:r>`;
  // A picture on a line of its own, no wider than the page, with its words under it
  function drawn(x, n) { const w = Math.min(x.w * 9525, 5486400), h = Math.round(w * x.h / x.w), k = Math.min(1, 7315200 / h), cx = Math.round(w * k), cy = Math.round(h * k), A = 'http://schemas.openxmlformats.org/drawingml/2006/'; return `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="${A}wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Picture ${n}" descr="${X(x.alt || '')}"/><a:graphic xmlns:a="${A}main"><a:graphicData uri="${A}picture"><pic:pic xmlns:pic="${A}picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="Picture ${n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="p${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>` + (x.cap ? `<w:p><w:pPr><w:jc w:val="center"/></w:pPr>${wr({ t: x.cap, i: true })}</w:p>` : ''); }
  function write(title, pages, pics = new Map()) {
    const nums = new Map([...pics.keys()].map((c, i) => [c, i + 1]));
    const p = (t, s) => `<w:p>${s ? `<w:pPr><w:pStyle w:val="${s}"/></w:pPr>` : ''}${(s ? [{ t }] : runs(t)).map(wr).join('')}</w:p>`;
    const body = p(title, 'Title') + pages.map(g => p(g.title || 'Untitled', g.level === 2 ? 'Heading2' : 'Heading1') + g.text.replace(/([^\n])\n(?:[ \t]*\n){2,}(?=[^\n])/g, '$1\n\n\u0001\n\n').split(/([\uE000-\uF8FF](?:\n?[\uE000-\uF8FF])*)|\n{2,}/).filter(x => x && x.trim()).map(x => x.trim() === '\u0001' ? '<w:p/>' : /^[\uE000-\uF8FF]/.test(x) ? pics.has(x[0]) ? drawn(pics.get(x[0]), nums.get(x[0])) : '' : p(x.replace(/^\n+|\n+$/g, ''))).join('')).join('');
    const ns = `xmlns:w="${W}"`, H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', style = (id, name, rest) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/>${rest}</w:style>`;
    return zip([
      ['[Content_Types].xml', H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
      ['_rels/.rels', H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/_rels/document.xml.rels', H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' + [...pics].map(([c, x]) => `<Relationship Id="p${nums.get(c)}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/p${nums.get(c)}.${x.ext}"/>`).join('') + '</Relationships>'], ...[...pics].map(([c, x]) => [`word/media/p${nums.get(c)}.${x.ext}`, x.bytes]),
      ['word/styles.xml', H + `<w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:sz w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="320" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>${style('Normal', 'Normal', '').replace('<w:style ', '<w:style w:default="1" ')}${style('Title', 'Title', '<w:rPr><w:sz w:val="52"/></w:rPr>')}${style('Heading1', 'heading 1', '<w:pPr><w:keepNext/><w:pageBreakBefore/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:sz w:val="36"/></w:rPr>')}${style('Heading2', 'heading 2', '<w:pPr><w:keepNext/><w:spacing w:before="480"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:sz w:val="28"/></w:rPr>')}</w:styles>`],
      ['word/document.xml', H + `<w:document ${ns}><w:body>${body}<w:sectPr/></w:body></w:document>`]
    ]);
  }
  return { read, named, fromText, settle, split, whole, write, runs, unzip, zipParts };
})();
