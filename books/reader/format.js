'use strict';

// Shared by the browser and tools/check-book.mjs. A blank line ends a block.
// Each volume can override the scan source and numbering for individual groups.
function parseVolume(source, volume, config) {
  const groups = [];
  let group, section;
  const blocks = source.replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n+/);
  for (const block of blocks) {
    if (block.startsWith('## ')) {
      const name = block.slice(3);
      const slug = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
        .replace(/[^a-z0-9]+/g, '-').replace(/^the-/, '');
      const options = config.groups?.[name] || {};
      group = {name, volume, id: 'v' + volume + '-' + slug, options, items: []};
      groups.push(group);
      section = null;
    } else if (block.startsWith('### ')) {
      if (!group) throw Error('Missing ## group before ' + block.split('\n')[0]);
      const [heading, comment] = block.slice(4).split('\n');
      const leaf = comment?.match(/^<!-- scan: (\d+) -->$/);
      const scan = leaf ? Number(leaf[1]) : null;
      const id = group.id + '-' + (group.items.length + 1);
      const title = heading.replace(/^Chapter [a-z]+[.:] /i, '').replace(/\[\^.+?\]/g, '');
      const chapter = heading.match(/^Chapter ([a-z]+)[.:] /i)?.[1].toUpperCase().replaceAll('J','I');
      const shortTitle = group.options.labels?.[group.items.length];
      section = {id, group, title, shortTitle, chapter, scan, volume, blocks: [], entries: [], breaks: new Set()};
      group.items.push(section);
    } else if (section) {
      // Attach a thematic break to the following paragraph. Bookmarks and
      // shared /p links use block indices, so layout never gets its own index.
      if (block === '* * *') {
        section.breaks.add(section.blocks.length);
        continue;
      }
      const n = group.options.entry && block.match(/^(\d+)\. /)?.[1];
      if (n) section.entries.push({n, index:section.blocks.length});
      section.blocks.push(block);
    } else if (group) {
      throw Error('Text outside a section in ' + group.name + ': ' + block.slice(0,60));
    }
  }
  return groups;
}

if (typeof module !== 'undefined') module.exports = {parseVolume};
