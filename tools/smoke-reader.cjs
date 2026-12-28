// Optional local browser test. Requires installed Playwright and Chrome.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const slug = process.argv[2] || 'desert-fathers';
const port = Number(process.argv[3] || 8000);
if (!/^[a-z0-9-]+$/.test(slug)) throw Error('Expected a book slug, not a URL');
const url = 'http://127.0.0.1:' + port + '/books/' + slug + '.html';

async function test() {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844}});
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{ if (r.status()>=400) errors.push(r.status() + ' ' + r.url()); });
    page.setDefaultTimeout(7000);
    const waitForReader = () => page.waitForFunction(()=>document.querySelector('article h2') && ready);
    await page.goto(url);
    await waitForReader();
    await page.click('#browse');
    await page.waitForSelector('dialog #tree a[aria-current]');
    if (slug === 'desert-fathers') {
      await page.click('[data-volume="2"]');
      await page.click('#tree a:has-text("Humility")');
      await page.selectOption('#jump select','482');
      const visible = () => page.evaluate(()=>current.blocks[position().p]?.slice(0,24));
      const text = await visible();
      assert.match(text,/^482\. /);
      await page.reload();
      await waitForReader();
      assert.equal(await visible(),text);
      await page.click('#bookmarks');
      await page.click('dialog .action');
      await page.click('#dismiss');
      await page.setViewportSize({width:1280,height:900});
      await page.goto(url);
      await waitForReader();
      assert.equal(await visible(),text);
      await page.click('#find');
      await page.fill('dialog input','arsenius');
      await page.click('.result');
      await page.waitForSelector('article mark');
      await page.click('#bookmarks');
      await page.click('.result');
      assert.equal(await visible(),text);
      await page.goto(url+'#v2-questions-and-answers-book-ii-4/706');
      await page.waitForFunction(()=>current.blocks[position().p]?.startsWith('706.'));
    } else await page.click('#dismiss');

    for (const width of [320,1280]) {
      await page.setViewportSize({width,height:850});
      const count = await page.evaluate(()=>{
        for (const s of sections) {
          render(s);
          if (!document.querySelector('.prose').innerText.trim()) throw Error('Empty ' + s.id);
          if (document.body.scrollWidth > innerWidth) throw Error('Overflow ' + s.id);
        }
        return sections.length;
      });
      console.log(slug, width + 'px', count, 'sections');
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
}
test().catch(e=>{console.error(e);process.exitCode=1;});
