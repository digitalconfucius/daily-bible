import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import format from '../books/reader/format.js';

const root = fileURLToPath(new URL('../',import.meta.url));
const run = (script,...args) => spawnSync(process.execPath,[script,...args], {encoding:'utf8'});
const check = (...args) => run(join(root,'tools/check-book.mjs'),...args);
function scratch(t) {
  const dir = mkdtempSync(join(tmpdir(),'book-test-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  return dir;
}

test('published Markdown passes with original deep links', () => {
  const result = check();
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/203 section links, 23 plates/);
  const html = readFileSync(join(root,'books/desert-fathers.html'),'utf8');
  assert.match(html,/name="twitter:card" content="summary_large_image"/);
  assert.match(html,/property="og:type" content="book"/);
  assert.doesNotMatch(html,/Markdown|href="[^"]*\.md"/i);
  const config = JSON.parse(html.match(/id="reader-config">([\s\S]*?)<\/script>/)[1]);
  const items = config.volumes.flatMap((v,i)=>format.parseVolume(
    readFileSync(join(root,'books/desert-fathers',v.file),'utf8'),i+1,v)).flatMap(g=>g.items);
  assert.equal(items.find(s=>s.id===config.start).title,'The Life of Saint Anthony');
  assert.deepEqual(items.filter(s=>s.group.name==='Introduction').map(s=>s.title.split('.')[0]),
    ['I','II','III','IV','V','VI']);
  const narration = items.find(s=>s.id==='v1-life-of-saint-anthony-4');
  assert.ok(narration.breaks.has(10));
  assert.match(narration.blocks[10],/^AND as the blessed man Anthony/);
  assert.match(items.find(s=>s.id==='v1-histories-of-the-holy-men-book-i-21').blocks[1],
    /^#### A Preface concerning/);
  const sayings = items.find(s=>s.id==='v2-sayings-of-the-fathers-book-i-11');
  assert.match(sayings.blocks[sayings.entries.find(e=>e.n==='594').index-1],/^#### Excellent Counsels/);
  for (const [id,n] of [['v2-sayings-of-the-fathers-book-i-10','482'],['v2-questions-and-answers-book-ii-4','706']]) {
    assert.ok(items.find(s=>s.id===id).entries.some(e=>e.n===n));
  }
});

test('create a separate book, reject collisions, drafts and broken references', t => {
  const dir = scratch(t);
  for (const path of ['books','tools']) mkdirSync(join(dir,path));
  for (const path of ['tools/new-book.mjs','books/desert-fathers.html']) copyFileSync(join(root,path),join(dir,path));
  const create = (...ids) => run(join(dir,'tools/new-book.mjs'),'test-book','Life & Letters',...ids);
  const page = join(dir,'books/test-book.html');
  const md = join(dir,'books/test-book/volume-1.md');
  const result = create('example01');
  assert.equal(result.status,0,result.stderr);
  assert.notEqual(create('example01').status,0);
  assert.match(check(page).stderr,/placeholders/);
  const draft = readFileSync(page,'utf8');
  assert.doesNotMatch(draft,/desert-fathers|Budge|Palladius|paradiseorgarden/i);
  assert.match(draft,/content="noindex"/);
  assert.match(check(page).stderr,/noindex/);
  copyFileSync(join(root,'books/desert-fathers/share.jpg'),join(dir,'books/test-book/share.jpg'));
  const html = draft.replace('noindex','index, follow').replaceAll('DRAFT','Test').replace('"archive": "example01"',
    '"archive":"example01","groups":{"Main text":{"entry":"letter","range":[1,3],"skip":[2]}}');
  assert.match(html,/Life &amp; Letters/);
  writeFileSync(page,html.replace('<footer>','<footer><a href="test-book/volume-1.md">Source</a>'));
  assert.match(check(page).stderr,/public Markdown links/);
  writeFileSync(page,html);
  const body = '# Letters\n\n## Main text\n\n### Letter\n<!-- scan: 0 -->\n\n1. One.\n\n3. Three.\n';
  writeFileSync(md,body);
  assert.equal(check(page).status,0);
  for (const [bad,expected] of [
    [body.replace('3. Three','2. Two'),/expected 3/],
    [body.replace('<!--','\n<!--'),/invalid heading/],
    [body+'\nUnresolved[^x]\n',/missing local footnote/],
    [body+'\n![Index](plates/test.webp)\n',/missing or invalid plate/],
    [body.replace('### Letter','### Letter\n<!-- scan: 2 -->\n\n### Next'),/backwards scan/]
  ]) {
    writeFileSync(md,bad);
    const failure = check(page);
    assert.notEqual(failure.status,0);
    assert.match(failure.stderr,expected);
  }
});

test('suggest the first leaf and report a missing passage without edits', t => {
  const dir = scratch(t);
  const md = join(dir,'volume.md'), pages = join(dir,'leaves.jsonl');
  const text = 'The first chapter begins with a description of the journey through the valley.';
  const missing = 'A paragraph from an omitted page needs to be restored from the printed text. '.repeat(4);
  const content = '# Book\n\n## Work\n\n### Chapter\n<!-- scan: 0 -->\n\n' + text;
  writeFileSync(md,content);
  writeFileSync(pages,[text,missing].map((text,leaf)=>JSON.stringify({leaf,text})).join('\n'));
  const result = run(join(root,'tools/compare-book.mjs'),md,pages);
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/MATCH stored 0 suggested 0/);
  assert.match(result.stdout,/REVIEW 1 /);
  assert.equal(readFileSync(md,'utf8'),content);
});

test('assemble a volume only when each extracted block is accounted for once', t => {
  const dir = scratch(t);
  const input = join(dir,'input.jsonl'), plan = join(dir,'plan.json');
  const file = 'preface.html';
  writeFileSync(input, JSON.stringify({file,blocks:['Preface','The first paragraph.','The second.']}));
  const section = {heading:'Preface',scan:10,body:[{file,from:2}]};
  const spec = {title:'Letters',credits:['Source note.'],groups:[{name:'Introduction',sections:[section]}]};
  function assemble() {
    writeFileSync(plan,JSON.stringify(spec));
    return run(join(root,'tools/assemble-book.mjs'),plan,input);
  }
  assert.match(assemble().stderr,/Unaccounted block/);
  spec.omit = [{file,to:1,reason:'Already the section heading'}];
  const result = assemble();
  assert.equal(result.status,0,result.stderr);
  assert.deepEqual(format.parseVolume(result.stdout,1,{})[0].items[0].blocks,['The first paragraph.','The second.']);
  section.body.push({file,from:3});
  assert.match(assemble().stderr,/Reused block/);
});
