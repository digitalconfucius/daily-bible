'use strict';

const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const pageTitle = document.title;
const article = $('article');
const contents = $('#contents');
const dialog = $('dialog');
const panel = $('#panel');
const mobile = matchMedia('(max-width:920px)');
const book = JSON.parse($('#reader-config').textContent);
const directory = book.slug + '/';
const files = book.volumes.map(volume => volume.file);
const groups = [];
const sections = [];
let current, ready = false;
const roman = v => ['I','II','III','IV','V','VI','VII','VIII','IX','X'][v-1] || String(v);
const fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’‘]/g, "'");
const clip = (s, n) => s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;
const prefix = book.slug + '.';
const excerpt = text => text.replace(/^#### /,'').replaceAll('\\\n',' ');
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

function label(s) {
  if (s.shortTitle) return s.shortTitle;
  return (s.chapter ? s.chapter + '. ' : '') + clip(s.title, 82);
}
function buildTree() {
  const tree = $('#tree');
  let volume;
  for (const group of groups) {
    if (volume !== group.volume && book.volumes.length > 1) {
      volume = group.volume;
      tree.append(el('h3', 'Volume ' + roman(volume)));
    }
    const d = el('details');
    const summary = el('summary', group.name);
    summary.append(icon('arrow'));
    d.append(summary);
    for (const s of group.items) {
      const a = link(label(s), '#' + s.id);
      if (s.entries.length) a.append(el('small', s.entries[0].n + ' – ' + s.entries.at(-1).n));
      d.append(a);
    }
    tree.append(d);
  }
}
function showCurrent() {
  const tree = $('#tree');
  const active = tree.querySelector('a[href="#' + current.id + '"]');
  const group = active.closest('details');
  const previous = tree.querySelector('.current');
  if (previous && previous !== group) {
    previous.classList.remove('current');
    previous.open = false;
  }
  tree.querySelector('[aria-current]')?.removeAttribute('aria-current');
  active.setAttribute('aria-current','location');
  group.classList.add('current');
  group.open = true;
  const bounds = tree.getBoundingClientRect();
  const item = active.getBoundingClientRect();
  if (item.top < bounds.top || item.bottom > bounds.bottom) {
    tree.scrollTop += item.top - bounds.top - tree.clientHeight / 3;
  }
}
function browse() {
  if (mobile.matches) {
    openPanel('Contents');
    panel.append(contents);
  }
  showCurrent();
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
  // Interpret Markdown hard breaks, emphasis and footnotes without inserting HTML.
  for (const bit of text.split(/(\\\n|\*[^*]+\*|\[\^[\w-]+\])/)) {
    if (bit === '\\\n') parent.append(el('br'));
    else if (/^\*.+\*$/.test(bit)) parent.append(el('em', bit.slice(1,-1)));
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
  const forward = delta > 0;
  const direction = forward ? 'Next' : 'Previous';
  const b = $(forward ? '#next' : '#prev');
  if (!s) {
    b.removeAttribute('href');
    b.removeAttribute('title');
    return;
  }
  b.href = '#' + s.id;
  b.title = label(s) + (forward ? ' (→)' : ' (←)');
  const a = link('', '#' + s.id, forward ? 'forward' : 'previous');
  const caption = el('span');
  caption.append(el('small', direction), clip(label(s), 50));
  a.append(caption);
  if (delta > 0) a.append(icon('arrow'));
  else a.prepend(icon('arrow','back'));
  $('#turn').append(a);
}
function render(s) {
  current = s;
  document.title = s.id === (book.start || sections[0].id) ? pageTitle : label(s) + ' · ' + $('h1').textContent;
  const vol = 'Volume\u00a0' + roman(s.volume);
  const volume = book.volumes[s.volume-1];
  const offset = s.group.options.pageOffset ?? volume.pageOffset;
  const page = offset == null ? null : s.scan - offset;
  const pageLabel = page > 0 ? 'Page\u00a0' + page : s.group.name;
  $('#location').textContent = [vol, s.chapter && 'Ch.\u00a0' + s.chapter, pageLabel].filter(Boolean).join(' · ');
  $('#location').title = 'View original scan (opens in a new tab)';
  const archive = s.group.options.archive || volume.archive;
  const original = archive + '/page/n' + s.scan;
  $('#location').href = 'https://archive.org/details/' + original + '/mode/1up';
  $('#running').replaceChildren(el('span',label(s)), icon('arrow'));
  const head = el('div', '', 'heading');
  head.append(el('h2', s.title, s.title.length > 45 ? 'long' : ''));
  const byline = s.blocks[0].match(/^\*By (.*)\*$/);
  if (byline) head.append(el('div', byline[0].slice(1,-1), 'byline'));
  head.append(icon('flourish','flourish'));
  article.replaceChildren(head);
  if (s.entries.length) {
    const jump = el('label', 'Jump to ' + s.group.options.entry);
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
    const restart = s.breaks.has(i);
    const afterHeading = s.blocks[i-1]?.startsWith('#### ') && /^[A-Z]{2,} /.test(t);
    const block = renderBlock(t,i,restart || afterHeading || i === (byline ? 1 : 0));
    if (restart) block.classList.add('section-break');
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
  showCurrent();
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
function updateProgress() {
  const start = $('#reading').offsetTop - offset();
  const height = root.scrollHeight - innerHeight - start;
  const fraction = height > 0 ? (scrollY - start) / height : 0;
  $('#progress').style.width = Math.min(100, Math.max(0, fraction * 100)) + '%';
}
addEventListener('resize', () => { remember(); updateProgress(); });
let timer;
addEventListener('scroll', () => {
  if (!ready) return;
  updateProgress();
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
  const s = sections.find(item => item.id === id) || sections.find(item => item.id === book.start) || sections[0];
  if (s !== current) render(s);
  const entry = s.entries.find(e => e.n === target);
  const p = entry?.index ?? (target?.startsWith('p') ? Number(target.slice(1)) : undefined);
  if ($('#jump')) $('#jump select').value = entry?.n || '';
  $('#reading').focus({preventScroll:true});
  restore(saved?.id === s.id ? saved : {p, y:!hash ? 0 : undefined});
  updateProgress();
  ready = true;
  remember();
}
addEventListener('popstate', e => {
  if (ready) go(location.hash.slice(1) || e.state?.id || '', e.state, false);
});
document.addEventListener('keydown', e => {
  if (!ready || dialog.open || e.defaultPrevented || e.isComposing || e.repeat ||
      e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
      e.target.isContentEditable || e.target.closest('input, textarea, select')) return;
  const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!delta) return;
  const next = sections[current.index + delta];
  if (!next) return;
  e.preventDefault();
  go(next.id);
});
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
  openPanel($('#find').getAttribute('aria-label'));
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
      s.folded ??= s.blocks.map(t => fold(excerpt(t)));
      for (let [i,t] of s.folded.entries()) {
        const at = /^\d+$/.test(q) ? (t.startsWith(q + '. ') ? 0 : -1) : t.indexOf(q);
        if (at === -1 || t.startsWith('![')) continue;
        const raw = excerpt(s.blocks[i]);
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
      row.append(result(s,clip(excerpt(s.blocks[m.p] || s.group.name),110),m.p,m.ratio),remove);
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
    updateProgress();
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
  books.forEach((source,i) => {
    groups.push(...parseVolume(source,i+1,book.volumes[i]));
  });
  buildTree();
  for (const group of groups) {
    for (const section of group.items) {
      section.index = sections.length;
      sections.push(section);
    }
  }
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
  article.prepend(el('p','The reader could not load. Try reloading, or follow the links below to the scanned edition.'));
});
