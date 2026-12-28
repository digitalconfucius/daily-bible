// Find possible missing passages and approximate section starts. Never rewrites prose.
import {readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {createReadStream} from 'node:fs';
import format from '../books/reader/format.js';

const [file, pages, from, to] = process.argv.slice(2);
const first = Number(from ?? 0);
const last = Number(to ?? Number.MAX_SAFE_INTEGER);
if (!file || !pages || !Number.isSafeInteger(first) || !Number.isSafeInteger(last) || first < 0 || last < first) {
  throw Error('Usage: node tools/compare-book.mjs volume.md leaves.jsonl [firstLeaf lastLeaf]');
}
const normalize = s => s.normalize('NFD').toLowerCase().replace(/[^\p{Letter}]/gu,'');
const text = readFileSync(file, 'utf8');
const groups = format.parseVolume(text,1,{});
const sections = groups.flatMap(g => g.items);
if (!sections.length) throw Error('Expected a Markdown volume with ## groups and ### sections');
const clean = normalize(text);
const windows = new Set();
for (let i=0; i+16<=clean.length; i++) windows.add(clean.slice(i,i+16));

// Index just the opening words of each section. Exclude non-prose blocks.
const openings = new Map();
for (const section of sections) {
  const body = section.blocks.filter(b => !/^(?:!\[|#### |\[\^|\*By )/.test(b)).join(' ');
  const start = normalize(body).slice(0,500);
  for (let i=0; i+22<=start.length; i+=4) openings.set(start.slice(i,i+22),null);
  section.start = start;
}

let checked = 0, flagged = 0, prev = -1;
for await (const line of createInterface({input:createReadStream(pages),crlfDelay:Infinity})) {
  const {leaf,text} = JSON.parse(line);
  if (leaf !== ++prev || typeof text !== 'string') throw Error('Invalid or out-of-order leaf at row ' + (prev+1));
  if (leaf < first || leaf > last) continue;
  checked++;
  const page = normalize(text);
  for (let i=0; i+22<=page.length; i++) {
    const key = page.slice(i,i+22);
    const seen = openings.get(key);
    if (seen !== undefined) openings.set(key, seen === null || seen === leaf ? leaf : -1);
  }
  let hit = 0, samples = 0, gap = 0, longest = 0, start = 0;
  for (let i=0; i+16<=page.length; i+=4) {
    samples++;
    if (windows.has(page.slice(i,i+16))) { hit++; gap = 0; }
    else {
      gap += 4;
      if (gap > longest) { longest = gap; start = i+4-gap; }
    }
  }
  if (!samples || hit/samples < .25 || longest >= 116) {
    flagged++;
    console.log('REVIEW',leaf, samples ? Math.round(100*hit/samples)+'% matched' : 'short/blank',
      'gap',longest,page.slice(start,start+60));
  }
}
if (!checked || (to != null && last > prev)) throw Error('Leaf range exceeds the source');
console.log('Checked', checked, 'leaves;',flagged,'for review.');
for (const s of sections) {
  const votes = [];
  for (let i=0; i+22<=s.start.length && votes.length<11; i+=4) {
    const leaf = openings.get(s.start.slice(i,i+22));
    if (leaf != null && leaf >= 0) votes.push(leaf);
  }
  const guess = votes.length >= 3 ? votes.sort((a,b)=>a-b)[Math.floor(votes.length/2)] : null;
  const status = guess == null ? 'UNMATCHED' : guess === s.scan ? 'MATCH' : 'CHECK';
  console.log(status,'stored',s.scan,'suggested',guess,s.title.slice(0,75));
}
