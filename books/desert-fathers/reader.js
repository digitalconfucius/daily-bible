'use strict';

const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const article = $('article');
const contents = $('#contents');
const dialog = $('dialog');
const panel = $('#panel');
const mobile = matchMedia('(max-width:920px)');
const directory = 'desert-fathers/';
const files = ['volume-i.md', 'volume-ii.md'];
const archives = ['paradiseorgarden01anan', 'paradiseorgarden02ann'];
const groups = [];
const sections = [];
let current, ready = false;
const roman = v => v === 1 ? 'I' : 'II';
const fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’‘]/g, "'");
const clip = (s, n) => s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;
const prefix = 'desert-fathers.';
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, data) {
  try { localStorage.setItem(prefix + key, JSON.stringify(data)); return true; }
  catch { return false; }
}
const settings = read('settings', {size: 100, dark: false});
let marks = read('marks', []);
function stylePage() {
  root.style.setProperty('--size', settings.size / 100);
  root.classList.toggle('dark', settings.dark);
}
stylePage();
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}
function icon(name, cls) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#' + name);
  svg.setAttribute('aria-hidden', 'true');
  if (cls) svg.setAttribute('class', cls);
  svg.append(use);
  return svg;
}
function button(label, fn, cls) {
  const b = el('button', label, cls);
  b.onclick = fn;
  return b;
}
function link(label, href, cls) {
  const a = el('a', label, cls);
  a.href = href;
  return a;
}

// The Markdown heading levels define volume, work, reading section and subheading.
// Scan numbers refer to the Archive's zero-based leaves, including preliminary pages.
function parse(source, volume) {
  let group, section;
  for (const block of source.trim().split(/\n\s*\n/)) {
    if (block.startsWith('## ')) {
      const name = block.slice(3);
      const slug = fold(name).replace(/[^a-z0-9]+/g,'-').replace(/^the-/, '');
      group = {name, volume, id: 'v' + volume + '-' + slug, items: []};
      groups.push(group);
    } else if (block.startsWith('### ')) {
      const [heading, comment] = block.slice(4).split('\n');
      const scan = Number(comment?.match(/scan: (\d+)/)?.[1]) || 8;
      const title = heading.replace(/^Chapter [a-z]+[.:] /i, '').replace(/\[\^.+?\]/g, '');
      const id = group.id + '-' + (group.items.length + 1);
      const chapter = heading.match(/^Chapter ([a-z]+)[.:] /i)?.[1].toUpperCase().replaceAll('J','I');
      section = {id, group, title, chapter, scan, volume, index: sections.length, blocks: [], entries: []};
      group.items.push(section);
      sections.push(section);
    } else if (section && !block.startsWith('# ')) {
      const n = volume === 2 && block.match(/^(\d+)\. /)?.[1];
      if (n) section.entries.push({n, index:section.blocks.length});
      section.blocks.push(block);
    }
  }
}
function label(s) {
  const num = s.group.items.indexOf(s)+1;
  if (s.volume === 2 && s.group.name.includes('Sayings')) {
    const topics = ['Flight from Men and Silent Contemplation','Fasting and Abstinence','Scripture, Vigils and Prayer','Weeping and Mourning for Sins','Voluntary Poverty','Patient Endurance','Obedience','Watchfulness','Love, Charity and Hospitality','Humility','Fornication','Repentance','Wonderful Works','The Solitary Life'];
    return num + '. ' + (topics[num-1] || s.title);
  }
  if (s.volume === 2 && s.entries.length) return ['The Rule of Life','Questions by the Pupils','The Vision of the Mind','Appendix'][num-1] || s.title;
  if (s.group.name === 'The Life of Saint Anthony') return ['Opening dedication','The Life of Saint Anthony','Mâr Athanasius','The words of Anthony','Concerning his Death'][num-1] || s.title;
  return (s.chapter ? s.chapter + '. ' : '') + clip(s.title, 82);
}
function showTree(volume, reveal = false) {
  for (const tab of document.querySelectorAll('[data-volume]')) {
    tab.setAttribute('aria-pressed', Number(tab.dataset.volume) === volume);
    tab.onclick = () => showTree(Number(tab.dataset.volume));
  }
  const tree = $('#tree');
  tree.replaceChildren();
  for (const group of groups.filter(g => g.volume === volume)) {
    const active = group === current.group;
    const d = el('details', '', active ? 'current' : '');
    d.open = active || (current.volume !== volume && group === groups.find(g => g.volume === volume && g.name !== 'Front matter'));
    const summary = el('summary', group.name);
    summary.append(icon('arrow'));
    d.append(summary);
    for (const s of group.items) {
      const a = link(label(s), '#' + s.id);
      if (s.entries.length) a.append(el('small', s.entries[0].n + ' – ' + s.entries.at(-1).n));
      if (s === current) a.setAttribute('aria-current', 'location');
      d.append(a);
    }
    tree.append(d);
  }
  tree.scrollTop = 0;
  const active = tree.querySelector('[aria-current]');
  if (active && (reveal || active.getBoundingClientRect().bottom > tree.getBoundingClientRect().bottom)) {
    tree.scrollTop += active.getBoundingClientRect().top - tree.getBoundingClientRect().top - tree.clientHeight / 3;
  }
}
function browse() {
  if (mobile.matches) {
    openPanel('Contents');
    panel.append(contents);
  }
  showTree(current.volume, true);
  if (!mobile.matches) $('#tree [aria-current]').focus({preventScroll:true});
}
function openPanel(title) {
  $('#panel-title').textContent = title;
  panel.replaceChildren();
  dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.onclose = () => {
  if (panel.contains(contents)) $('aside').append(contents);
};
dialog.onclick = e => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  }
};
mobile.onchange = () => { if (panel.contains(contents)) dialog.close(); };
$('#dismiss').onclick = () => dialog.close();
for (const b of document.querySelectorAll('.about')) b.onclick = () => {
  if (panel.contains(contents)) $('aside').append(contents);
  openPanel('About this edition');
  panel.append($('#edition').content.cloneNode(true));
};

function inline(parent, text) {
  // Only emphasis and footnotes are interpreted. All prose is inserted as text.
  for (const bit of text.split(/(\*[^*]+\*|\[\^[\w-]+\])/)) {
    if (/^\*.+\*$/.test(bit)) parent.append(el('em', bit.slice(1,-1)));
    else if (bit.startsWith('[^')) {
      const index = current.blocks.findIndex(b => b.startsWith(bit + ':'));
      const ref = link('*', '#' + current.id + '/p' + index);
      ref.setAttribute('aria-label', 'Read footnote');
      const sup = el('sup');
      sup.append(ref);
      parent.append(sup);
    } else parent.append(bit);
  }
}
function renderBlock(text, i, lead) {
  const image = text.match(/^!\[(.*?)\]\((plates\/[\w-]+\.webp)\)$/);
  if (image) {
    const figure = el('figure');
    const img = el('img');
    img.loading = 'lazy';
    [img.width, img.height] = image[2].includes('index-') ? [856,1380] : image[2].includes('contents-') ? [842,1350] : [873,1400];
    img.src = directory + image[2];
    img.alt = image[1];
    const a = link('',img.src);
    a.append(img);
    figure.append(a, el('figcaption', image[1]));
    return figure;
  }
  if (text.startsWith('#### ')) return el('h3', text.slice(5));
  const p = el('p');
  const entry = current.entries.find(e => e.index === i);
  if (entry) {
    const a = link(entry.n + '.', '#' + current.id + '/' + entry.n, 'number');
    a.title = 'Link to entry ' + entry.n;
    p.append(a);
    text = text.replace(/^\d+\. /,'');
  }
  if (text.startsWith('[^')) {
    text = text.replace(/^\[\^.+?\]: /, '* ');
    p.className = 'note';
  } else if (lead && !entry && /^[A-Z]/.test(text)) {
    p.className = 'drop';
    const word = text.match(/^[A-ZÂÎÊ]+\b/)?.[0];
    if (word && word.length > 1) {
      p.append(el('span', word[0]+word.slice(1).toLowerCase(), 'first-word'));
      text = text.slice(word.length);
    }
  }
  inline(p,text);
  return p;
}
function turn(delta) {
  const s = sections[current.index + delta];
  const b = $(delta > 0 ? '#next' : '#prev');
  b.disabled = !s;
  b.title = s ? label(s) : '';
  b.onclick = () => go(s.id);
  if (!s) return;
  const a = link(clip(label(s), 50), '#' + s.id, delta > 0 ? 'forward' : 'previous');
  if (delta > 0) a.append(icon('arrow'));
  else a.prepend(icon('arrow','back'));
  $('#turn').append(a);
}
function render(s) {
  current = s;
  document.title = s.title + ' · The Desert Fathers';
  const vol = 'Volume ' + roman(s.volume);
  const page = s.volume === 1 ? s.scan - 81 : s.scan - 9;
  const pageLabel = page > 0 ? 'Page ' + page : s.group.name;
  $('#location').textContent = [vol, s.chapter && 'Ch. ' + s.chapter, pageLabel].filter(Boolean).join(' · ');
  $('#location').title = 'View original scan (opens in a new tab)';
  const original = s.group.name === 'Indexes'
    ? 'paradiseorgarden02anan/page/n' + s.scan
    : archives[s.volume-1] + '/page/n' + s.scan;
  $('#location').href = 'https://archive.org/details/' + original + '/mode/1up';
  $('#running').replaceChildren(el('span',label(s)), icon('arrow'));
  const head = el('div', '', 'heading');
  head.append(el('h2', s.title, s.title.length > 45 ? 'long' : ''));
  const byline = s.blocks[0].match(/^\*By (.*)\*$/);
  if (byline) head.append(el('div', byline[0].slice(1,-1), 'byline'));
  head.append(icon('flourish','flourish'));
  article.replaceChildren(head);
  if (s.entries.length) {
    const jump = el('label', s.group.name.includes('Sayings') ? 'Jump to saying' : 'Jump to entry');
    jump.id = 'jump';
    const select = el('select');
    select.add(new Option(s.entries[0].n + ' – ' + s.entries.at(-1).n,''));
    for (const e of s.entries) select.add(new Option(e.n, e.n));
    select.onchange = () => { if (select.value) go(s.id + '/' + select.value); };
    jump.append(select);
    head.append(jump);
  }
  const body = el('div','','prose');
  for (let [i,t] of s.blocks.entries()) {
    if (byline && !i) continue;
    const block = renderBlock(t,i,i === (byline ? 1 : 0));
    block.dataset.block = i;
    body.append(block);
  }
  const scan = link('View original scan ↗', $('#location').href, 'scan');
  scan.target = '_blank';
  scan.rel = 'noopener';
  article.append(body, scan);
  $('#turn').replaceChildren();
  turn(-1);
  turn(1);
  showTree(s.volume);
}
// Keep the chapter controls available even far into a long collection.
function sectionPanel() {
  openPanel('Volume ' + roman(current.volume));
  panel.append(el('p', current.group.name, 'overline'), el('h3', current.title));
  const select = $('#jump select');
  if (select) {
    const label = $('#jump').cloneNode(true);
    label.removeAttribute('id');
    label.className = 'row';
    const picker = label.querySelector('select');
    picker.onchange = () => { if (picker.value) go(current.id + '/' + picker.value); };
    panel.append(label);
  }
  panel.append(link('Beginning of section', '#' + current.id, 'result'));
  for (const delta of [-1,1]) {
    const s = sections[current.index+delta];
    if (!s) continue;
    const a = link('', '#' + s.id, 'result row');
    a.append(el('small', delta === -1 ? 'Previous' : 'Next'), label(s));
    panel.append(a);
  }
}

// Store position inside a particular paragraph. This survives reflow and font changes.
function offset() { return $('header').offsetHeight + 20; }
function position() {
  const blocks = $('.prose').children;
  let lo = 0, hi = blocks.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (blocks[mid].getBoundingClientRect().top <= offset() + 1) lo = mid + 1;
    else hi = mid;
  }
  if (!lo) return {id:current.id, y:scrollY};
  const block = blocks[lo-1];
  const rect = block.getBoundingClientRect();
  return {id:current.id, p:block.dataset.block, ratio:Math.max(0, (offset() - rect.top) / rect.height)};
}
function restore(pos) {
  const block = article.querySelector('[data-block="' + Number(pos.p) + '"]');
  if (block) {
    const r = block.getBoundingClientRect();
    scrollBy(0, r.top - offset() + (pos.ratio || 0) * r.height);
  } else if (pos.y != null) scrollTo(0, pos.y);
  else $('#reading').scrollIntoView();
}
let lastPosition, layoutWidth;
function remember() {
  if (!ready) return;
  if (layoutWidth !== innerWidth && lastPosition?.id === current.id) restore(lastPosition);
  layoutWidth = innerWidth;
  lastPosition = position();
  save('place', lastPosition);
  history.replaceState(lastPosition,'');
}
addEventListener('resize', remember);
let timer;
addEventListener('scroll', () => {
  if (!ready) return;
  const height = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.width = (height > 0 ? scrollY * 100 / height : 0) + '%';
  clearTimeout(timer);
  timer = setTimeout(remember, 180);
}, {passive:true});
addEventListener('pagehide', remember);
document.addEventListener('visibilitychange', () => { if (document.hidden) remember(); });
history.scrollRestoration = 'manual';
function go(hash, saved, push = true) {
  const highlight = article.querySelector('mark');
  if (highlight) highlight.replaceWith(highlight.textContent);
  if (push) {
    remember();
    history.pushState(null,'','#' + hash);
  }
  if (dialog.open) dialog.close();
  const [id, target] = hash.split('/');
  const s = sections.find(item => item.id === id) || sections.find(item => item.title === 'The Life of Saint Anthony');
  if (s !== current) render(s);
  const entry = s.entries.find(e => e.n === target);
  const p = entry?.index ?? (target?.startsWith('p') ? Number(target.slice(1)) : undefined);
  if ($('#jump')) $('#jump select').value = entry?.n || '';
  $('#reading').focus({preventScroll:true});
  restore(saved?.id === s.id ? saved : {p, y:!hash ? 0 : undefined});
  ready = true;
  remember();
}
addEventListener('popstate', e => { if (ready) go(location.hash.slice(1),e.state,false); });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#v"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  go(a.hash.slice(1));
});

function result(s, text, p, ratio = 0, query = '') {
  const a = link('', '#' + s.id + (p == null ? '' : '/p' + p), 'result');
  a.append(el('small', 'Vol. ' + roman(s.volume) + ' · ' + label(s)),text);
  if (ratio || query) a.onclick = e => {
    if (!e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      e.stopPropagation();
      go(a.hash.slice(1), {id:s.id,p,ratio});
      if (query) revealMatch(p,query);
    }
  };
  return a;
}
function revealMatch(p, query) {
  const block = article.querySelector('[data-block="' + p + '"]');
  const nodes = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    const index = fold(node.data).indexOf(query);
    if (index < 0) continue;
    const match = node.splitText(index);
    match.splitText(query.length);
    const mark = el('mark',match.data);
    match.replaceWith(mark);
    if (mark.getBoundingClientRect().bottom > innerHeight - 40) mark.scrollIntoView({block:'center'});
    remember();
    break;
  }
}
function search() {
  openPanel('Search both volumes');
  const input = el('input');
  input.type = 'search';
  input.placeholder = 'Name, phrase or saying number';
  input.setAttribute('aria-label',input.placeholder);
  const list = el('div','','results');
  const count = el('div','','note');
  count.setAttribute('role','status');
  panel.append(input, count, list);
  input.focus();
  const update = () => {
    const q = fold(input.value.trim());
    list.replaceChildren();
    count.textContent = '';
    if (!q) return;
    const matches = [];
    for (const s of sections) {
      if (fold(s.title + ' ' + label(s)).includes(q) && !/^\d+$/.test(q)) matches.push([s,s.group.name]);
      s.folded ??= s.blocks.map(fold);
      for (let [i,t] of s.folded.entries()) {
        const at = /^\d+$/.test(q) ? (t.startsWith(q + '. ') ? 0 : -1) : t.indexOf(q);
        if (at === -1 || t.startsWith('![')) continue;
        const raw = s.blocks[i];
        const snippet = (at > 44 ? '…' : '') + raw.slice(Math.max(at-44,0),at+q.length+86) + (raw.length > at+q.length+86 ? '…' : '');
        matches.push([s,snippet,i,0,q]);
      }
    }
    count.textContent = matches.length + (matches.length === 1 ? ' result' : ' results');
    list.scrollTop = 0;
    let cursor = 0;
    function more() {
      list.querySelector('button')?.remove();
      for (const item of matches.slice(cursor,cursor+40)) list.append(result(...item));
      cursor += 40;
      if (cursor < matches.length) list.append(button('More results',more,'action'));
    }
    more();
  };
  input.oninput = update;
}
function bookmarks() {
  const here = position();
  openPanel('Bookmarks');
  function draw() {
    panel.replaceChildren();
    const add = button('Bookmark this passage', () => {
      marks = [here,...marks.filter(m => m.id !== here.id || m.p !== here.p)];
      storeMarks();
    },'action');
    function storeMarks() {
      draw();
      if (!save('marks', marks)) panel.prepend(el('p','Storage is unavailable. Bookmarks will last until you leave this page.'));
    }
    panel.append(add);
    if (!marks.length) panel.append(el('p','Your last reading position is saved automatically in this browser.'));
    for (const m of marks) {
      const s = sections.find(item => item.id === m.id);
      if (!s) continue;
      const row = el('div','','row');
      const remove = button('', () => {
        marks = marks.filter(item => m !== item);
        storeMarks();
      });
      remove.setAttribute('aria-label','Remove bookmark');
      remove.append(icon('close'));
      row.append(result(s,clip(s.blocks[m.p] || s.group.name,110),m.p,m.ratio),remove);
      panel.append(row);
    }
  }
  draw();
}
function appearance() {
  openPanel('Reading settings');
  const size = el('div','','row');
  const value = el('span');
  const smaller = button('A−', () => change(-10));
  const larger = button('A+', () => change(10));
  const theme = button('', () => { settings.dark = !settings.dark; change(0); },'action');
  const row = el('div','','row');
  smaller.setAttribute('aria-label','Decrease text size');
  larger.setAttribute('aria-label','Increase text size');
  row.append(el('span','Page colour'),theme);
  size.append(value,smaller,larger);
  panel.append(size,row);
  const pos = position();
  function change(delta) {
    settings.size += delta;
    smaller.disabled = settings.size <= 80;
    larger.disabled = settings.size >= 150;
    value.textContent = 'Text size · ' + settings.size + '%';
    theme.textContent = settings.dark ? 'Use parchment' : 'Use dark mode';
    stylePage();
    restore(pos);
    save('settings',settings);
  }
  change(0);
}
async function start() {
  const books = await Promise.all(files.map(async file => {
    const response = await fetch(directory + file);
    if (!response.ok) throw new Error(file + ' unavailable');
    return response.text();
  }));
  books.forEach((book,i) => parse(book,i+1));
  await Promise.all([document.fonts.ready, document.fonts.load('22px EB'), document.fonts.load('italic 22px EB'), document.fonts.load('40px Display')].map(p => p.catch(() => {})));
  const saved = location.hash ? history.state : read('place',null);
  go(location.hash.slice(1) || saved?.id || '',saved,false);
  $('#browse').onclick = browse;
  $('#running').onclick = sectionPanel;
  new IntersectionObserver(([entry]) => {
    $('header').classList.toggle('inside', entry.boundingClientRect.bottom < $('header').offsetHeight);
  }, {rootMargin:'-60px 0px 0px 0px'}).observe($('.passage'));
  $('#find').onclick = search;
  $('#appearance').onclick = appearance;
  $('#bookmarks').onclick = bookmarks;
}
start().catch(error => {
  console.error(error);
  article.replaceChildren(el('p','The reading text could not be opened. Reload this page or use the Markdown files below.'));
});
