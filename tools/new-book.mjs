// Create a local draft. The generator deliberately does not publish or link it.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const [slug, title, ...ids] = process.argv.slice(2);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug || '') || !title?.trim() || /[\r\n]/.test(title)
    || !ids.length || ids.some(id => !/^[a-zA-Z0-9][\w.-]*$/.test(id))) {
  console.error('Usage: node tools/new-book.mjs slug "Book title" ARCHIVE_ID [ARCHIVE_ID ...]');
  process.exit(1);
}
const root = fileURLToPath(new URL('../books/', import.meta.url));
const dir = resolve(root,slug);
if (existsSync(dir) || existsSync(dir + '.html')) throw Error('Refusing to overwrite ' + dir);
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const volumes = ids.map((archive,i) => ({file:'volume-' + (i+1) + '.md',archive}));
const config = JSON.stringify({slug,volumes},null,2);
const name = escape(title);
const links = volumes.map(({file},i) => '<a href="' + slug + '/' + file + '">Vol. ' + (i+1) + '</a>');
const scans = ids.map((id,i) => '<a href="https://archive.org/details/' + id + '">Scan ' + (i+1) + '</a>');

// Reuse the existing accessible shell. Fail closed if its landmarks have changed.
let html = readFileSync(resolve(root,'desert-fathers.html'),'utf8');
function replace(pattern, text) {
  if (!pattern.test(html)) throw Error('Update the shell landmarks in new-book.mjs: ' + pattern);
  html = html.replace(pattern, () => text);
}
replace(/<title>[\s\S]*?<meta name="description".*?>/, '<title>' + name + ' · Daily Orthodox</title>\n  <meta name="description" content="Read and search ' + name + '.">');
replace(/id="reader-config">[\s\S]*?<\/script>/,'id="reader-config">\n' + config + '\n  </script>');
replace(/aria-label="Search both volumes"/,'aria-label="Search this book"');
replace(/<div class="cover"[^>]*>/,'<div class="cover">');
replace(/<h1>[\s\S]*?<div class="caps">.*?<\/div>/,'<h1>' + name + '</h1>\n      <p>DRAFT · Add the edition subtitle</p>\n      <div class="caps">DRAFT · Author and year</div>');
replace(/<span>Markdown<\/span>[\s\S]*?<\/footer>/,'<span>Markdown</span>\n        ' + links.join('\n        ') + '\n      </footer>');
replace(/<template id="edition">[\s\S]*?<\/template>/,'<template id="edition">\n    <p>DRAFT · Add bibliography, source credits, rights, corrections and limitations.</p>\n    <p>' + scans.join(' · ') + '</p>\n  </template>');
if (/paradiseorgarden|Wallis Budge|The Desert Fathers|desert-fathers\//i.test(html)) {
  throw Error('Source-specific text remains in the shell. Inspect the template first.');
}
mkdirSync(dir);
for (const [i,{file,archive}] of volumes.entries()) {
  const source = '# ' + title + ' · Volume ' + (i+1) + '\n\nDRAFT · Credit all sources, including the [scan](https://archive.org/details/' + archive + ').\n\n## Main text\n\n### Opening\n<!-- scan: 0 -->\n\nDRAFT · Replace with the checked text.\n';
  writeFileSync(resolve(dir,file), source, {flag:'wx'});
}
writeFileSync(dir + '.html',html,{flag:'wx'});
console.log('Draft created at books/' + slug + '.html. Follow docs/book-transcription.md before linking it.');
