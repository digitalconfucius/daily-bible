![logo](bible_logo.png)

# daily-bible
This website helps you read the Bible in a year according to the [Orthodox Study Bible](https://en.wikipedia.org/wiki/Orthodox_Study_Bible) yearly planner.

See the live webpage here: https://digitalconfucius.github.io/daily-bible/

# How to use this tool
Whenever you want to begin the reading schedule, click on [Day 1](https://digitalconfucius.github.io/daily-bible/index.html?day=1).
Then, finish reading it (ideally within a day), and press the "next" button to get the tomorrow's assignment.
**Continue this every day to finish the entire Bible in a year!**
Use the on-screen textbox or the "Save Progress" button to keep track of your progress. 

# local server

`cd daily-bible`
`python3 -m http.server`

Local version will be live on localhost:8000 (or whatever default setting you have for python web server).

# Process
1) Convert OSB Study guide from [PDF](https://github.com/digitalconfucius/daily-bible/blob/main/raw_data/osb_study_guide.pdf) to [CSV](https://github.com/digitalconfucius/daily-bible/blob/main/raw_data/osb_study_guide.csv).
2) Clean up lots of dirty data, weird symbols, strange spacing, and missing entries from conversion process.
3) Download raw Bible data from the [sacred-texts Bible repository](https://sacred-texts.com/bib/osrc/index.htm).
4) Convert the OSB study guide from its own abbreviation style to the sacred-text style. [(1)](https://github.com/digitalconfucius/daily-bible/commit/d36fd55bea07605b7fa528b8d50f3348969f8836)
5) Change {1-2 Samuel 1-2 Kings} to {1-4 Kings} according to the Orthodox style. [(1)](https://github.com/digitalconfucius/daily-bible/commit/a23370e7d513bb7f53bdb98a261983a7824da4bb) [(2)](https://github.com/digitalconfucius/daily-bible/commit/16db2b3242a2ebc63a6f345c7de4da55a25d7707) 
6) Augment KJV Bible with Psalm 151. [(1)](https://github.com/digitalconfucius/daily-bible/commit/2b22362e3953af38b68f85a48af0842a74eb4a02)
7) Merge KJV Bible and Apocrypha together.
8) [Parse Bible](https://github.com/digitalconfucius/daily-bible/blob/main/raw_data/bible_parser.py) into JavaScript dictionary format.
9) Given a user-specified day, extract the OSB study plan for that day.
10) Augment study plan into user-readable English.
11) Extract corresponding Bible chapters for that study plan.
12) Extract verses from the assignments
13) Handle chapter/verse ranges.
14) Handle edge cases with separate books in a single reading.
15) Handle differences between Vulgate and Septuagint psalm numbering [(1)](http://www.churchofthenativity.net/church-of-the-nativity/orthodoxy/faqs/why-are-your-psalms-numbered-differently-than-in-all-non-orthodox-bibles) [(2)](https://www.oca.org/liturgics/outlines/septuagint-numbering-psalms)

# Other Features
- Save your reading progress!
- Share it on Twitter!

## The Desert Fathers

[The reader](books/desert-fathers.html) opens E. A. Wallis Budge’s 1907 translation of *The Paradise, or Garden of the Holy Fathers*. Serve the repository over HTTP and visit `/books/desert-fathers.html`. The browser reads [Volume I](books/desert-fathers/volume-i.md) and [Volume II](books/desert-fathers/volume-ii.md) directly. Corrections need no build step.

Each `##` heading is a group in the contents. Each `###` heading starts a reading section. The adjacent `<!-- scan: N -->` identifies the zero-based Internet Archive leaf near its opening. Use a blank line between paragraphs. The reader understands `####` subheadings, italic emphasis, footnotes and local plate images. Keep the printed entry numbers at the beginning of paragraphs in Volume II. Section links use the group name and the section’s position within it.

The reading text combines the supplied [Volume I](https://archive.org/details/paradiseorgarden01anan) and [Volume II](https://archive.org/details/paradiseorgarden02ann) scans with [Wikisource contributors’ transcriptions](https://en.wikisource.org/wiki/The_Paradise). The frontispieces, title pages, printed contents and indexes are also preserved as plates. The indexes come from [the Princeton copy](https://archive.org/details/paradiseorgarden02anan), which includes page 341. The printed text skips entry 133 in Book II on page 183. This is a reflowed reading edition and may contain transcription errors. See the notes in each volume for attribution and licensing.

# Technical information
This is a self-contained static web app with zero backend. We made this decision for speed and ease of hosting on Github Pages. One tradeoff is that all the local data needs to be loaded into memory, including the full text of the Bible. Modern web browsers should be able to handle it well. You could conceivably download this app and use it to read the full Bible in a year without any internet access.

The core business logic is contained in [index.js](index.js).

The main English text is the King James Bible with "Apocrypha", which is in the public domain. Additionally, we source Psalm 151 from the NSRV: http://bible.oremus.org/?ql=364191858.

# Resources
Bible Data Project (KJV): https://sacred-texts.com/bib/osrc/index.htm

Orthodox Study Bible, Yearly Reading List ([PDF](https://github.com/digitalconfucius/daily-bible/blob/main/raw_data/osb_study_guide.pdf)). [CSV version](https://github.com/digitalconfucius/daily-bible/blob/main/raw_data/osb_study_guide.csv) by me.

# Screenshots

![image](https://github.com/digitalconfucius/daily-bible/assets/156959605/753b46d9-273f-435e-b8a5-49cdd0a957ce)

![image](https://github.com/digitalconfucius/daily-bible/assets/156959605/edad5408-33e1-4dc9-a18d-4f5b5d53c817)
