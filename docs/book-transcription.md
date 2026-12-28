# Transcribing a book for Daily Orthodox

A handover for the editor or agent preparing the next volume. Run commands from the repository root in a POSIX shell. Examples use the existing Desert Fathers sources so you can practice in a temporary directory.

**If you are fixing a word**, open the section in the reader, select the page link, compare the exact passage against the scan and edit the corresponding volume Markdown. Keep the paragraph boundary, heading, entry number and scan comment intact if they are correct. Run `node tools/check-book.mjs` and reopen the passage. No extraction or rebuild is necessary.

**If you are adding a book**, follow steps 1–8. Start with one complete section. Prove that the source, typography, links and navigation work before importing the rest.

| Step | Output to check before continuing |
| --- | --- |
| [1. Select the edition](#1-identify-the-exact-edition) | Source inventory and expected contents |
| [2. Start a draft](#2-prepare-a-private-workspace-and-a-draft) | A new route and one Markdown file per volume |
| [3. Inspect the scans](#3-obtain-and-inspect-the-sources) | Ordered leaves, including blanks, and a verified page map |
| [4. Assemble the text](#4-turn-a-web-transcription-into-a-draft) | A scratch draft with each input block accounted for |
| [5. Configure the book](#5-mark-up-the-volume-and-configure-the-reader) | Valid headings, entries, notes and scan references |
| [6. Proofread](#6-check-coverage-and-proofread) | Review report and documented editorial decisions |
| [7. Prepare plates](#7-preserve-plates-and-reading-design) | Accessible facsimiles, credits and readable typography |
| [8. Test and deliver](#8-verify-and-deliver) | Passing checks and a reviewed home page link |

## What exists and why

The first reading edition was committed as `ee0505a`. It presents E. A. Wallis Budge’s 1907 English translation from Syriac, *The Paradise, or Garden of the Holy Fathers*. The site is static. Each book has one small HTML page and one UTF-8 Markdown file per volume. The browser loads all volumes for search, parses them and displays one section at a time. A single volume may include many works, chapters and numbered passages.

| Location | Responsibility |
| --- | --- |
| [Home page](../index.html) | A discoverable relative link for each finished book |
| [Book page](../books/desert-fathers.html) | Title, cover, tool controls, volume files, scan metadata, short labels, opening section, search and sharing metadata, scan links and edition note |
| [Volume I](../books/desert-fathers/volume-i.md) and [Volume II](../books/desert-fathers/volume-ii.md) | Canonical text, editorial credits, structure, scan leaves, entry numbers and local plate references |
| [Plates](../books/desert-fathers/plates/) | Zoomable local facsimiles, separate from the landscape cover |
| [Shared parser](../books/reader/format.js) | One interpretation of headings, section IDs and numbered blocks for browser and checker |
| [Shared interface](../books/reader/reader.js) and [styles](../books/reader/reader.css) | Layout, navigation, search, notes, bookmarks, reading position, colour and size controls. Fonts and their licenses live alongside these files |
| [Tools](../tools/) | Offline authoring, comparison, preview and checks. Production pages never invoke these scripts |
| [Source inventory](desert-fathers-sources.tsv) | Download URLs, Wikisource revision links and SHA-256 checksums of the working sources used for this edition |

The handover revision separates the shared files from the edition settings. Earlier file paths in commit `ee0505a` refer to the original layout. Existing reader URLs, storage keys and Markdown files remain the same.

### Desert Fathers reference counts

| Volume | Contents groups | Sections | Numbered entries | Plates |
| --- | ---: | ---: | ---: | ---: |
| I | 8 | 182 | 0 | 8 |
| II | 4 | 21 | 1,340 | 15 |

Volume I includes the introduction, Athanasius, Palladius, the rule of Pachomius and Jerome. Its internal lists stay in the prose. The default opening is *The Life of Saint Anthony*. Volume II has 635 sayings in 14 subjects. The second sequence runs from 1 through 706 with **133 absent in print**. The scan on [page 183](https://archive.org/details/paradiseorgarden02ann/page/183) goes straight from 132 to 134. This yields 705 actual entries in that sequence. The appendix begins with 604. Keep both numbering systems distinct.

This is a reflowed reading edition. The prose was checked with automated comparisons and selected visual inspections. It has not received a complete second manual proofread. The printed tables of contents and indexes are preserved as images. Their text is outside full-text search. The navigable contents are generated from the headings.

## 1. Identify the exact edition

1. Record the author, compiler, translator, language, imprint, city, year, volume numbers and requested scope. Verify these against the title leaves. Two scans with similar names may be different editions.
2. Establish the basis for using the translation, electronic transcription, facsimiles and illustrations separately. Preserve source credits, revision links, required license notices and a description of edits. Check new material on its own terms before copying the Budge credits.
3. Pick a controlling scan per volume. Use another copy to investigate missing, damaged or repeated leaves. Record every switch of source. A searchable transcription is a useful starting point. Resolve disagreements by inspecting the controlling edition.
4. Inventory the **printed** contents before extracting. Record title matter, prefaces, introductions, works, subsections, appendices, plates, notes, indexes and blank leaves. Count expected entries by group, including restarts, omissions and repeats.
5. Keep a working ledger outside the served site. Suggested columns are `volume, work, printed page, scan leaf, section title, first words, last words, entry range, source URL, status, evidence`. Track unresolved gaps until each has a recorded disposition.

### What happened in this edition

| Use | Internet Archive item | Leaf mapping in this copy |
| --- | --- | --- |
| Volume I | [paradiseorgarden01anan](https://archive.org/details/paradiseorgarden01anan) | 470 XML leaves. Printed page 3 opens on leaf 84. Arabic page = leaf − 81 |
| Volume II | [paradiseorgarden02ann](https://archive.org/details/paradiseorgarden02ann) | 366 XML leaves. Printed page 3 opens on leaf 12. Arabic page = leaf − 9 until the duplicate scan near the end |
| Volume II indexes | [paradiseorgarden02anan](https://archive.org/details/paradiseorgarden02anan) | The Toronto scan omits the first general index page. The Princeton copy has printed page 341 at leaf 350 |

The Toronto copy repeats printed pages 334–335 on leaves 345–346. Printed page 336 follows on leaf 347. Read each once. The appendix starts before this discontinuity. A new section starting after a discontinuity would need a different offset or a group with page labels disabled.

The working transcription came from 170 linked [Volume I](https://en.wikisource.org/wiki/The_Paradise/Volume_1) pages and 18 [Volume II](https://en.wikisource.org/wiki/The_Paradise/Volume_2) pages. The links did not correspond one-to-one to chapters. For example, the two working inputs `pages/1-25` and `pages/1-26` repeated the same text. Some section boundaries fell inside a sentence. The web transcription of Anthony stopped partway through printed page 32. The rest was recovered from leaves 113–157 using the scan OCR, an independent Tesseract pass and manual corrections. Other restorations included the virgin of Caesarea, Moses the Libyan, Didymus and the opening of John’s history. The original and comparison scans, title-page and chapter references make these decisions auditable.

The TSV has 5 Archive files and 188 Wikisource page records. Its source names are stable working labels, not paths you should expect in a checkout. The hash records the original file bytes. HTML navigation, timestamps and other wrapper changes can alter a new download even when the revision of the text is unchanged. A transcluded page can also change independently of the enclosing revision. Keep the committed Markdown as the edited copy. Do not expect a fresh import to reproduce every manual correction.

## 2. Prepare a private workspace and a draft

Node.js 20 is sufficient for generating a book, previewing, assembling JSON, comparing OCR and running the structural tests. No package install is needed for these commands. Optional extraction uses Ruby with Nokogiri. Optional page work uses Poppler’s `pdftoppm`, Tesseract and ImageMagick. Browser automation uses an existing Playwright installation and Chrome.

```sh
git status --short
node --version
node --test tools/books.test.mjs
ruby -Eutf-8 -rnokogiri -e 'puts Nokogiri::VERSION'
command -v pdftoppm tesseract magick
work=$(mktemp -d)
printf '%s\n' "$work"
```

Keep that shell open or record the work path. Put downloads, OCR intermediates and plans there. Keep durable editorial evidence and source references with the final edition. On this Mac use existing executables and respect Little Snitch decisions. These scripts require neither Python nor uv. Read the machine’s Python/uv memory before any separate Python work. Avoid repeated network probes.

For a new title, replace every example argument before running the following command. Supply the identifiers after `/details/` in volume order. Use just one identifier for a single volume.

```sh
node tools/new-book.mjs example-title "Example Title" archiveid01 archiveid02
```

This creates `books/example-title.html` and `books/example-title/volume-1.md`, `volume-2.md`. The generator uses the existing reader shell, removes the old book’s artwork and credits, and fills in the volume configuration, scan links and draft metadata. It refuses existing destinations. The placeholders deliberately fail the release check. Replace all `DRAFT` text, including the subtitle, author line, edition template and Markdown credits. The home page is unchanged. Unlinked files can still be public if deployed. Keep unfinished material local.

## 3. Obtain and inspect the sources

The following example uses the actual Volume I identifier. Substitute your identifier and filenames. Inspect the item’s metadata for available filenames before assuming a suffix. Use an authorized local copy if already available.

```sh
id=paradiseorgarden01anan
curl -fLsS "https://archive.org/metadata/$id" -o "$work/item.json"
node -e 'const item=require(process.argv[1]); console.log(item.metadata.title); for(const f of item.files) console.log(f.name,f.size)' "$work/item.json"
curl -fLsS "https://archive.org/download/$id/$id.pdf" -o "$work/volume.pdf"
curl -fLsS "https://archive.org/download/$id/${id}_djvu.xml" -o "$work/volume.xml"
shasum -a 256 "$work/volume.pdf" "$work/volume.xml"
ruby -Eutf-8 tools/extract.rb archive "$work/volume.xml" > "$work/leaves.jsonl"
wc -l "$work/leaves.jsonl"
```

The XML extractor emits one JSON object per line, including empty leaves. Each has `leaf` and `text`. The integer starts at zero. Compare the leaf count and several printed page numbers to the PDF. If the PDF and XML have different preliminary sheets, establish the actual mapping first.

```sh
node -e 'const fs=require("node:fs"); for (const row of fs.readFileSync(process.argv[1],"utf8").trim().split("\n")) { const {leaf,text}=JSON.parse(row); console.log(leaf,text.length,text.slice(0,65).replace(/\n/g," "),text.slice(-12).replace(/\n/g," ")); }' "$work/leaves.jsonl" > "$work/inventory.txt"
sed -n '80,90p' "$work/inventory.txt"
```

In this example, Archive leaf 84 is `/page/n84/mode/1up`, PDF page 85, printed page 3 and JSONL row 85. A scan comment stores **84**. Prevent off-by-one errors by checking the opening words of at least three sections spread across the volume.

### Re-OCR a questionable page

```sh
leaf=113
pdf_page=$((leaf + 1))
pdftoppm -scale-to 2150 -f "$pdf_page" -l "$pdf_page" -singlefile -gray "$work/volume.pdf" "$work/page"
OMP_THREAD_LIMIT=1 tesseract "$work/page.pgm" "$work/second" --psm 6
sed -n '1,18p' "$work/second.txt"
```

Inspect the page image. In Budge, an ornate initial may disappear, the ligature “ct” may read as “6t”, and a blackletter heading may be almost entirely wrong. Printed quotation marks often repeat at every line. Rejoin words and quotes according to the image, preserving actual compound words, nested quotations and editorial brackets. Use a different segmentation or inspect columns independently for tables. If the XML is unavailable, build equivalent JSONL in PDF order, retaining empty rows for blank leaves.

## 4. Turn a web transcription into a draft

If there is no appropriate web transcription, start directly with the Markdown in step 5. Work from the scan and page OCR in manageable runs. Preserve exact first and last words for each run in your ledger so that a later run joins without skipping or repeating a line.

The HTML extractor accepts **saved Wikisource articles**. It looks for `.mw-parser-output` and removes navigation, style tags, page numbers and backlinks. It converts simple italics and numbered footnotes and emits a JSONL row containing `file` and `blocks` for each input, in argument order. It does not discover links, infer chapter boundaries or check that a page is complete. Inspect the text for leftover interface elements, broken notes and dropped or duplicated passages. For a different website, inspect the DOM and write a source-specific extractor or transcribe directly. Never execute downloaded page scripts as part of extraction.

### Worked example with the Volume I preface

The following commands write only to the scratch directory. The shell changes directory inside a subshell so that the JSONL stores a portable filename.

```sh
curl -fLsS 'https://en.wikisource.org/wiki/The_Paradise/Volume_1/Preface' -o "$work/preface.html"
extract="$PWD/tools/extract.rb"
(cd "$work" && ruby -Eutf-8 "$extract" wiki preface.html > wiki.jsonl)
node -e 'const row=JSON.parse(require("node:fs").readFileSync(process.argv[1],"utf8")); row.blocks.forEach((b,i)=>console.log(i+1,b.slice(0,75)))' "$work/wiki.jsonl"
```

In the source used here, block 1 says “Preface”, blocks 2–4 contain prose, block 5 is the signature and block 6 gives the date. If the output differs, inspect the file and adjust the plan. Give each source file a unique name. Check that every HTTP request returned the expected article. Cache successful downloads and respect rate limits. A blocked or missing response is a gap to investigate.

```sh
cat > "$work/plan.json" <<'JSON'
{
  "title": "The Paradise · Preface exercise",
  "credits": [
    "E. A. Wallis Budge, London, 1907.",
    "Practice draft from [Wikisource](https://en.wikisource.org/wiki/The_Paradise/Volume_1/Preface)."
  ],
  "groups": [
    {
      "name": "Front matter",
      "sections": [
        {
          "heading": "Preface",
          "scan": 10,
          "body": [{"file":"preface.html","from":2}]
        }
      ]
    }
  ],
  "omit": [
    {"file":"preface.html","from":1,"to":1,"reason":"Reproduced as the section heading"}
  ]
}
JSON
node tools/assemble-book.mjs "$work/plan.json" "$work/wiki.jsonl" > "$work/draft.md"
head -c 650 "$work/draft.md"
node tools/compare-book.mjs "$work/draft.md" "$work/leaves.jsonl" 10 11
```

For a whole volume, expand the ordered arrays in the plan. A `body` may mix literal paragraph strings and slices such as `{"file":"chapter.html","from":3,"to":12}`. Block numbers start at **1** and both endpoints are included. Missing `from` means the first block and missing `to` means the last. Put manually transcribed restorations in their proper position. If a corrected string replaces an extracted block, include that original block in `omit` with a reason and scan reference.

The assembler rejects duplicate input names, invalid slices, overlapping ranges, missing reasons and extracted blocks that were silently dropped. It can only account for files passed to it. Check the inputs against the independent printed inventory. It cannot detect a whole source file you forgot to download. Use one plan per volume. Redirect to a **new scratch file** every time. Shell redirection truncates an existing file before validation runs. Diff and review the output before copying into the book directory. Once hand edits start, the volume Markdown is authoritative.

## 5. Mark up the volume and configure the reader

The parser supports a small set of Markdown constructs. Use UTF-8, one physical line per paragraph and blank lines between blocks. A metadata comment immediately follows its section heading on the next line.

```md
# Letters · Volume I

Translator, edition, imprint and date.

Sources, contributor links, rights and editorial note.

## Letters from the Desert

### Chapter I: On Stillness
<!-- scan: 14 -->

*By the author*

1. The first paragraph with *emphasis* and a note.[^origin]

A continuation of the same entry.

2. The next entry.

#### A smaller heading

[^origin]: The note as printed.

![Opening page of the manuscript](plates/opening.webp)
```

The sample is illustrative. Replace its text with verified source material.

| Construct | Reader behaviour |
| --- | --- |
| `#` and introductory paragraphs | Volume title and attribution in the repository file. The reader begins at the first group. Repeat essential credits in the HTML edition note |
| `##` | Opens a contents group. Put all of its prose inside sections |
| `###` and `<!-- scan: N -->` | Creates a navigable section and scan link. Keep the comment in the same block. Use the actual zero-based leaf, including 0 if applicable |
| `Chapter xiv: Title` or `Chapter xiv. Title` | The leading chapter label moves to the page line. Old Roman `j` is displayed as `I`. Use plain headings for other formats |
| `####` | Visible subheading within a section. Use `###` instead when readers need an independent jump |
| `* * *` | A standalone Markdown thematic break. Use where the scan marks a fresh start inside a section, such as the return to narration on Volume I page 37. The reader adds space and a decorative initial to the next paragraph without changing paragraph numbers |
| Backslash at the end of a line | A hard line break within the same paragraph. Use sparingly for an intentional break, as on Volume I page 74. Ignore ordinary printed line endings |
| `*By …*` | A first-block byline. Plain opening paragraphs can have a decorative initial |
| `*text*` and `[^key]` | Inline italics and a local footnote link. Put `[^key]: Text` in the same section. Use simple letters, digits, hyphens and underscores for keys |
| `42. Text` | A numbered jump when the group enables entries. Preserve the number, period and space. Continue longer items in following paragraphs |
| `![Caption](plates/name.webp)` | One local image per block. Use letters, digits, underscores or hyphens in the filename. Supply an informative caption |

Keep printed section numbers in the heading, as in the six parts of Budge’s Introduction. Check each number against the edition being transcribed. Other translations of Anthony have numbered sections that Budge’s text lacks. When restoring a heading in an existing book, adding `####` to its existing paragraph preserves saved positions. Test a paragraph link after the edit.

Avoid raw HTML, tables, nested lists, arbitrary links in prose or automatic Markdown formatters. The viewer inserts prose as text. Links in introductory credits remain useful when reading the raw file. Renumbering lists in an editor can corrupt textual evidence.

### Book-specific settings

Edit the JSON inside `<script type="application/json" id="reader-config">` in the new HTML. Use valid JSON without comments or trailing commas. Keep the title, description, inscription, opening synopsis and `<template id="edition">` in sync. Link readers to the source scans and credits. The browser fetches the volume files publicly over HTTP. Do not add Markdown links to the page, menus, edition note or error messages. A single-volume example follows.

```json
{
  "slug": "example-title",
  "start": "v1-letters-from-the-desert-1",
  "volumes": [
    {
      "file": "volume-1.md",
      "archive": "archiveid01",
      "pageOffset": 11,
      "sections": 1,
      "groups": {
        "Letters from the Desert": {
          "entry": "letter",
          "range": [1, 2],
          "labels": ["On Stillness"]
        }
      }
    }
  ]
}
```

- `slug` matches the HTML basename and its sibling folder. This isolates saved positions and settings. Volume order follows the array. Use a different slug for a different edition.
- `start` is optional. Without it the first section opens. Select the first substantial work for a book with lengthy front matter and keep the preliminaries accessible.
- `archive` is the item identifier. `pageOffset` equals scan leaf minus printed Arabic page. Leaf 14 with offset 11 shows page 3. Omit the offset if no reliable arithmetic mapping exists. Then the group name appears with the scan link. An individual group can override `archive` and `pageOffset`. Use `"pageOffset": null` on the volume for entirely unpaginated sources. Verify the target visually.
- `sections` is the expected count across that volume. Record it once the inventory is verified. Each key in `groups` must equal the actual `##` text, including accents, punctuation and case. Groups without settings need no entry in the object.
- `entry` is the singular noun in the jump menu. Set it only where decimal numbers identify passages. `range` checks the inclusive sequence across the entire group. `skip` lists verified gaps. For numbering that restarts, create distinct groups or omit the continuous range and audit each chapter separately. A repeated entry number in a single section makes its link ambiguous.
- `labels` is optional. Supply one short contents caption per section in order. The full printed heading stays in Markdown. Review captions after a reorder. The checker can count labels but cannot verify their meaning.

### Stability of links and saved places

The parser constructs `v{volume}-{group-slug}-{section-order}`. It normalizes accents, lowercases, replaces punctuation runs with hyphens and removes a leading `the-`. The volume and section indices both start at 1. The current slug algorithm expects Latin letters or digits. If the source has only non-Latin group names, add a tested stable slug mapping before publishing. Avoid two groups that normalize to the same slug.

- `#v1-life-of-saint-anthony-2` opens the usual first reading.
- `#v2-sayings-of-the-fathers-book-i-10/482` opens a specific saying.
- `#v2-questions-and-answers-book-ii-4/706` opens the final numbered question.
- `/p40` after a section ID identifies block 40, counting from zero. It may be a paragraph, subheading, illustration or note.

The browser stores `<slug>.place`, `<slug>.marks` and `<slug>.settings` in local storage on that origin. It restores a paragraph and the fraction of the paragraph already traversed. Refreshing a link uses history state when present. A fresh direct link takes priority over a saved place. A bare URL resumes the saved position. Storage does not follow the user between devices, hosts, ports or browser profiles.

Changing a group name or inserting a section shifts links. Changing paragraph boundaries can shift saved places. Before a structural edit to a released volume, compare old and new section IDs, add a migration if necessary and test existing links. For a spelling correction keep the structure unchanged.

## 6. Check coverage and proofread

Generate one comparison report per volume. Both endpoints are inclusive Archive leaves. For the original sources in the TSV, after extracting the two XML files into `1.jsonl` and `2.jsonl` in your work directory, run the following.

```sh
node tools/compare-book.mjs books/desert-fathers/volume-i.md "$work/1.jsonl" 10 463 > "$work/report-i.txt"
node tools/compare-book.mjs books/desert-fathers/volume-ii.md "$work/2.jsonl" 12 347 > "$work/report-ii.txt"
grep -E '^(Checked|REVIEW|CHECK|UNMATCHED)' "$work"/report-*.txt
```

The tool reads only local files and never patches the book. It strips case, accents, digits, punctuation and spacing from comparison copies. It samples a 16-letter string every four letters and checks whether that string occurs anywhere in the volume. It also compares 22-letter strings near each section opening with the selected leaves to suggest the starting scan.

| Output | Next action |
| --- | --- |
| `REVIEW` | Open the leaf. It was blank, too short, below 25% matched samples, or had a stretch of at least 116 letters of unmatched samples. Find the printed text immediately before and after the suspect passage |
| `CHECK` | The opening suggests a different leaf. Compare the heading and opening sentence against both scans. A quotation or repeated phrase can fool the match |
| `UNMATCHED` | Insufficient unique opening text. Inspect short sections, plates, blackletter and sources outside the selected range manually |
| `MATCH` | The suggested and stored numbers agree. This does not prove the body is complete |

The current reports for those ranges check 454 and 336 leaves respectively, including preliminaries, blank or repeated pages. They flag 32 and 6 leaves for visual review. These counts depend on the exact scan files and thresholds. For example, printed contents are images and some headings are blackletter. The first words of Jerome’s apology suggest leaf 41 because similar text occurs in the introduction. The actual opening is on leaf 398. Verify before changing a scan comment. A report with flags still exits successfully. The editor must resolve the flags.

### Manual checks before accepting the text

1. Read across every join, especially hyphenated words, multi-page quotations, first and last paragraphs, and transitions between web articles. Search the text for the first and last distinctive phrases on each problematic page.
2. Check paragraph and chapter order against the inventory. A passage copied twice or in the wrong order can still receive high match scores. Repeated headings may be authentic. Compare the words around them.
3. Preserve spelling, archaic forms, diacritics, punctuation, names, verse references, brackets, questions, answers and notes. Do not paraphrase, translate afresh, harmonize conflicting witnesses or guess a lost line. Mark uncertainty explicitly in an editorial note if it cannot be resolved.
4. Look for common OCR failures. Check unexpected mid-word capitals, joined words, repeated words, malformed quotation marks, stranded initials and digits inside words. Search a suspected correction throughout the volume, then inspect each context before applying it.
5. Compare every number, proper name, footnote and non-Latin passage that matters to a citation with the image. The comparison tool ignores numbers and punctuation. Use a reader competent in the language for difficult readings.
6. Record any passage omitted from running text, represented only by a scan or supplied from another edition. State exactly what was checked. Reserve a claim of full proofreading for a complete page-by-page review.

## 7. Preserve plates and reading design

Use facsimiles for manuscript samples and complex reference tables where the page layout is important. Keep ordinary prose searchable. Explain image-only sections in the edition note. The Budge plates use these **one-based PDF pages**.

| PDF | Input pages | Local WebP names |
| --- | --- | --- |
| Volumes I and II | 8 and 9 in each | `frontispiece-1`, `title-1`, `frontispiece-2`, `title-2` |
| Volume I | 13–18 | `contents-7` through `contents-12` |
| Princeton Volume II | 347–349 and 351–360 | `index-337` through `index-339` and `index-341` through `index-350`. PDF page 350 is blank |

To prepare a local plate from an already verified page, select a new output filename and inspect the result at actual size.

```sh
pdftoppm -scale-to 1400 -f 8 -l 8 -singlefile -png "$work/volume.pdf" "$work/opening"
magick "$work/opening.png" -quality 86 "$work/opening.webp"
magick identify "$work/opening.webp"
```

Make the new book’s `plates/` directory if needed and copy the checked image there. The browser reserves portrait space for the existing plates. Check the actual dimensions before using landscape plates and adjust `renderBlock` if necessary. Verify that tapping the image opens a legible, full-size page.

### Visual direction

- Aim for a readable digital humanities edition. Use the shared EB Garamond prose, Cormorant SC display type, restrained red headings, gold dividers and a warm ground. Let the typography carry the character. Check the character set before using another language.
- Use a quiet cover and live HTML lettering. In this project the landscape is an original generated illustration of a desert monastery with palms and rock formations. **Do not generate people, saints or religious icons.** For a historical icon use a real, appropriately sourced reproduction. Search Greek and Russian collections when relevant and avoid Monastery Icons per project preference.
- The new shell opens with a plain parchment background. For a landscape, save a licensed local WebP and set `style="background-image:url(example-title/cover.webp)"` on `.cover`. Keep the centre free for the title and inspect both wide and narrow crops. Do not reuse another book’s landscape without considering the subject.
- Use short, distinctive contents labels when historical headings run several lines. Check that the visible chapter, neighbouring links, current entry and scan all refer to the same text. Maintain the local font license files when moving assets.

### Sharing and indexing

1. Check the generated HTML in a text editor. Set a distinct title and concise description in the head, including the Open Graph and Twitter fields. Keep the absolute canonical URL, `og:url` and Book JSON-LD URL identical. Use `https://dailyorthodox.com/books/example-title.html` with the real slug. Section links use fragments for navigation and share a single book preview.
2. Replace the draft text in the static article with a short description of the contents and working scan links. This is what a reader without JavaScript sees. The script replaces it with the selected section. Keep the transcription in the volume files.
3. Complete the Book JSON-LD using verified edition details. Check the title, language, translator or author, publisher, publication year, description and image. Keep the translator and author roles distinct. Omit unknown fields. Use valid JSON and escape any literal less-than signs as `\u003c` in script data.
4. Save a 1200 × 630 JPEG preview as `books/example-title/share.jpg`. With the local preview running and the Chrome setup below, run `node tools/share-cover.cjs example-title 8000` to capture the existing cover and its HTML lettering. The command replaces that JPEG. Inspect the result for cropping, line breaks and overlap. If needed, adjust the capture styling for that title or provide a licensed cover in the same format. Update both image descriptions. Regenerate the image after cover or inscription changes.
5. When the book is ready, change the robots value from `noindex` to `index, follow, max-image-preview:large`. Keep draft files local. A robots tag does not control access. After deployment check the canonical page and social JPEG return the expected content without authentication.

## 8. Verify and deliver

```sh
node tools/check-book.mjs books/example-title.html
node tools/check-book.mjs
node --test tools/books.test.mjs
node tools/preview.mjs 8000
```

Use the real slug in the first command. The second runs the Desert Fathers baseline. The last starts a loopback server. Open `http://127.0.0.1:8000/books/example-title.html`. If the port is occupied by the same checkout, reuse it. Otherwise choose another port. Stop a server you started with Ctrl+C when done.

The checker fails on draft markers, noindex, missing preview files, mismatched canonical or sharing URLs, direct Markdown links, malformed headings and leaf markers, backwards leaves within a source, bad group names or caption counts, declared range mismatches, duplicate links, unresolved local notes, missing or unused plates and unlisted volumes. It does not contact the Archive or confirm that a printed page number is correct.

### Optional browser automation

If Playwright and Google Chrome are already installed, in another shell run the following. Use the same preview port. If Playwright is installed outside normal Node resolution, set `NODE_PATH` to the existing directory containing the `playwright` package. There is no browser download step.

```sh
node tools/smoke-reader.cjs example-title 8000
node tools/smoke-reader.cjs desert-fathers 8000
```

The script opens a fresh browser context and renders every section at widths 320 and 1280. The Desert Fathers run also checks the unified contents, keyboard and link navigation across volumes, type size, saying 482, refresh, reopening after resize, bookmarks, search and question 706. A new edition still needs manual checks for its own content. If browser launch is blocked, report that limitation and run the offline checks independently.

### Release checklist

- [ ] All printed contents have a recorded disposition. No unresolved missing text is presented as complete.
- [ ] Check the first, middle and final section of each work. Check every special scan offset, page break, appendix, note, plate and numbering exception.
- [ ] Refresh with a deep link, then reopen the bare URL. Verify that a bookmark, a search result with accents, and a numbered jump bring the correct passage into view. Test browser Back and Forward.
- [ ] Check all volumes appear as lightweight headings in one contents list. Test Previous and Next above and below the text. Use both arrow keys across a volume boundary and check the first and last sections stop at the ends. Confirm the shortcuts leave dialogs and form fields alone.
- [ ] Inspect 320, 390, 768 and 1440 CSS pixels. Test larger text and dark mode, keyboard focus, closing the contents with Escape, tap targets, long headings and paragraph reflow. Check the first letter of each decorated opening.
- [ ] Confirm local Markdown and font requests succeed, no horizontal scrolling appears, all new image links work and the console is clean. Verify another book’s bookmarks are independent.
- [ ] Update the home page link, README, edition note, source inventory and credits. Use relative paths for hosting under a subdirectory. Keep intermediate PDFs, extracted HTML, per-page OCR and private notes outside the website.
- [ ] Run `git status --short`, inspect the intended changes, and run `git diff --check`. When a commit is requested, stage the intended paths, run `git diff --cached --check` and inspect the staged summary before committing. Treat deployment as a separate action.

### Troubleshooting

| Symptom | Likely cause and check |
| --- | --- |
| Opening message remains or the reader reports a load error | Use HTTP. Check the script paths, valid JSON, exact Markdown filename, case, serving path and first console error. A hosting fallback can return an HTML page with status 200 for a missing Markdown file |
| Text disappears immediately after a heading | Inspect the blank line after the scan comment. Keep the heading and comment together, then add a blank line before prose |
| Jump menu is missing | Match the exact group key, enable `entry` and place `N. ` at the very start of each numbered block |
| Several sections open on the wrong page | Compare leaf and printed numbers before and after the shift. Look for a repeated spread or omitted leaf. Use a group-specific mapping if appropriate |
| Search misses a visible page | Determine whether the page is a facsimile. Search covers rendered prose and headings, not printed lettering inside an image |
| A saved place seems wrong | Test with the same origin and a bare URL. Check storage permission, slug collisions, reordered sections and changed paragraph boundaries |
| The shell generator stops on a missing landmark | The base HTML changed. Update and test the relevant matcher in `tools/new-book.mjs` before generating more books |

### Handover record for the next editor

Leave a brief note with the new edition’s title, route, controlling sources and checksums, source switches, volume counts, entry gaps, opening section, changed files, decisions about spelling and normalization, visual review coverage, test results and known uncertainties. Give exact leaf and section references for any work still needed. Future editors should be able to continue from the repository without the original chat or scratch directory.
