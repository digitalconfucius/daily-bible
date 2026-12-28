// Assemble reviewed sections into a new draft on stdout. Refuse silent data loss.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const [planFile, extraction] = process.argv.slice(2);
if (!planFile || !extraction) throw Error('Usage: node tools/assemble-book.mjs plan.json wiki.jsonl');
const plan = JSON.parse(readFileSync(planFile,'utf8'));
const inputs = new Map();
const valid = text => typeof text === 'string' && text.trim().length && !/[\r\n]/.test(text);
for (const row of readFileSync(extraction,'utf8').split(/\r?\n/).filter(Boolean)) {
  const {file,blocks} = JSON.parse(row);
  assert(valid(file) && !inputs.has(file),'Missing or repeated file: ' + file);
  assert(Array.isArray(blocks) && blocks.length && blocks.every(valid),'Invalid blocks in ' + file);
  inputs.set(file,{blocks,used:new Set()});
}
// A slice uses inclusive, one-based block numbers. Every block must be used once
// or explicitly excluded with a reason recorded in the plan.
function take({file,from=1,to}) {
  const input = inputs.get(file);
  assert(input,'Unknown file: ' + file);
  const end = to ?? input.blocks.length;
  assert(Number.isInteger(from) && Number.isInteger(end) && from>0 && from<=end && end<=input.blocks.length,
    'Out-of-range slice: ' + file);
  for (let i=from;i<=end;i++) {
    assert(!input.used.has(i),'Reused block: ' + file + ' #' + i);
    input.used.add(i);
  }
  return input.blocks.slice(from-1,end);
}
assert(valid(plan.title) && plan.credits?.length && plan.credits.every(valid),'Add title and credits');
assert(plan.groups?.length,'Add groups');
const out = ['# ' + plan.title,...plan.credits];
for (const group of plan.groups) {
  assert(valid(group.name) && group.sections?.length,'Each group needs a name and sections');
  out.push('## ' + group.name);
  for (const {heading,scan,body} of group.sections) {
    assert(valid(heading) && Number.isSafeInteger(scan) && scan>=0 && body?.length,'Invalid section: ' + heading);
    out.push('### ' + heading + '\n<!-- scan: ' + scan + ' -->');
    for (const part of body) {
      if (typeof part === 'string') {
        assert(valid(part),'Use one string per paragraph');
        out.push(part);
      } else out.push(...take(part));
    }
  }
}
for (const omission of plan.omit || []) {
  assert(valid(omission.reason),'Explain each omission');
  take(omission);
}
for (const [file,{blocks,used}] of inputs) {
  const missing = blocks.findIndex((_,i)=>!used.has(i+1));
  assert(missing===-1,'Unaccounted block: ' + file + ' #' + (missing+1));
}
process.stdout.write(out.join('\n\n')+'\n');
