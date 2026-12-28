// Run from any directory. This validates the reading text, never changes it.
import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import format from '../books/reader/format.js';

const htmlFile = resolve(process.argv[2] || fileURLToPath(new URL('../books/desert-fathers.html', import.meta.url)));
const html = readFileSync(htmlFile,'utf8');
const config = JSON.parse(html.match(/<script type="application\/json" id="reader-config">([\s\S]*?)<\/script>/)[1]);
const dir = htmlFile.replace(/\.html$/,'');
const ids = new Set(), plates = new Set(), files = new Set();
let errors = 0;
function check(condition, message) {
  if (!condition) {console.error('ERROR', message); errors++;}
}
const archiveId = id => /^[a-zA-Z0-9][\w.-]*$/.test(id || '');
check(dir.endsWith('/' + config.slug) && /^[a-z0-9-]+$/.test(config.slug),'Book slug must match directory');
check(!html.includes('DRAFT'),'Replace edition placeholders in ' + htmlFile);
check(config.volumes.length, 'No volumes');
check(!/<a\b[^>]*\bhref=["'][^"']*\.md(?:["'?#])/i.test(html),'Remove public Markdown links');
const url = 'https://dailyorthodox.com/books/' + config.slug;
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] || '{}');
check(schema['@type'] === 'Book' && schema.name && schema.url === url + '.html', 'Check Book structured data');
check(html.includes('<link rel="canonical" href="' + schema.url + '">') &&
  html.includes('property="og:url" content="' + schema.url + '"'), 'Check the canonical and sharing URLs');
check(!/name="robots"[^>]*noindex/i.test(html),'Remove noindex when ready to publish');
check(schema.image === url + '/share.jpg' && existsSync(join(dir,'share.jpg')) &&
  ['og:image','twitter:image'].every(field=>html.includes('"' + field + '" content="' + schema.image + '"')),
  'Check the local cover and social preview URLs');
for (const [i,v] of config.volumes.entries()) {
  const file = v.file;
  if (!/^[\w-]+\.md$/.test(file)) throw Error('Expected a local Markdown filename');
  check(!files.has(file),file + ' listed twice');
  files.add(file);
  check(archiveId(v.archive),file + ' invalid Archive identifier');
  const md = readFileSync(join(dir,file),'utf8').replace(/\r\n?/g,'\n');
  check(md.startsWith('# ') && md.match(/^# /gm)?.length === 1,file + ' needs one volume title');
  check(!/DRAFT|\uFFFD|\u0000|\u200b|\u00ad/.test(md),file + ' has placeholders, damaged or invisible characters');
  for (const block of md.trim().split(/\n[ \t]*\n+/)) {
    if (block.startsWith('### ')) {
      check(/^### [^\n]+\n<!-- scan: \d+ -->$/.test(block),file + ' invalid heading or scan: ' + block.slice(0,80));
    } else {
      check(!/^#####|<!--|\n#|^#{1,4}\s.*\n/.test(block),file + ' missing blank line or unsupported heading: ' + block.slice(0,80));
    }
  }
  const groups = format.parseVolume(md,i+1,v);
  const sections = groups.flatMap(g => g.items);
  check(sections.length && (v.sections == null || sections.length === v.sections),file + ' unexpected section count ' + sections.length);
  for (const name of Object.keys(v.groups || {})) check(groups.some(g => g.name === name), file + ' unmatched group ' + name);
  let count = 0;
  const lastScan = new Map();
  for (const g of groups) {
    const opt = g.options;
    const archive = opt.archive ?? v.archive;
    check(archiveId(archive),g.name + ' invalid scan source');
    check(g.items.length && /[a-z0-9]/.test(g.id.slice(g.id.indexOf('-')+1)),g.name + ' empty group or unusable slug');
    check(!opt.labels || opt.labels.length === g.items.length,g.name + ' navigation label count mismatch');
    const numbers = g.items.flatMap(s => s.entries.map(e => Number(e.n)));
    count += numbers.length;
    if (opt.range) {
      const [first,last] = opt.range;
      const skip = opt.skip ?? [];
      check(Number.isSafeInteger(first) && Number.isSafeInteger(last) && last >= first && last-first < 1000000, g.name + ' invalid range');
      if (Number.isSafeInteger(first) && Number.isSafeInteger(last) && last-first < 1000000) {
        const expected = Array.from({length:Math.max(0,last-first+1)},(_,j) => first+j).filter(n=>!skip.includes(n));
        const bad = expected.findIndex((n,j) => numbers[j] !== n);
        check(bad === -1 && numbers.length === expected.length, g.name + ' expected ' + (expected[bad] ?? 'end') + ', found ' + (numbers[bad < 0 ? expected.length : bad] ?? 'end'));
      }
    }
    for (const s of g.items) {
      const where = file + ' #' + s.id;
      check(!ids.has(s.id),where + ' duplicate anchor');
      ids.add(s.id);
      check(s.title.trim() && s.blocks.length,where + ' empty title or section');
      check(Number.isSafeInteger(s.scan) && s.scan >= (lastScan.get(archive) ?? 0),where + ' missing or backwards scan number');
      lastScan.set(archive,s.scan);
      check(new Set(s.entries.map(e=>e.n)).size === s.entries.length,where + ' duplicate numbered link');
      const refs = new Set(), notes = new Set();
      for (const b of s.blocks) {
        if (b.startsWith('![')) {
          const path = b.match(/^!\[[^\]]+\]\((plates\/[\w-]+\.webp)\)$/)?.[1];
          check(path && existsSync(join(dir,path)),where + ' missing or invalid plate ' + b);
          if (path) plates.add(path);
        }
        const note = b.match(/^\[\^([\w-]+)\]: /)?.[1];
        if (note) {
          check(!notes.has(note),where + ' duplicate footnote ' + note);
          notes.add(note);
        }
        for (const [,id] of b.matchAll(/\[\^([\w-]+)\](?!:)/g)) refs.add(id);
      }
      for (const ref of refs) check(notes.has(ref),where + ' missing local footnote ' + ref);
      for (const note of notes) check(refs.has(note),where + ' unreferenced footnote ' + note);
    }
  }
  console.log(file + ': ' + groups.length + ' groups, ' + sections.length + ' sections, ' + count + ' numbered entries');
}
if (config.start) check(ids.has(config.start), 'Unknown opening section ' + config.start);
for (const f of readdirSync(dir)) if (f.endsWith('.md')) check(files.has(f), 'Unlisted volume ' + f);
const images = join(dir,'plates');
if (existsSync(images)) for (const f of readdirSync(images)) if (f.endsWith('.webp')) check(plates.has('plates/' + f), 'Unused plate ' + f);
console.log(ids.size + ' section links, ' + plates.size + ' plates, ' + errors + ' errors');
if (errors) process.exitCode = 1;
