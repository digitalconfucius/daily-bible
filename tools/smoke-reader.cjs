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
      assert.deepEqual(await page.locator('#tree h3').allTextContents(),['Volume I','Volume II']);
      const fontSize = () => page.locator('article').evaluate(el=>getComputedStyle(el).fontSize);
      assert.equal(await fontSize(),'21px');
      await page.click('#tree summary:has-text("The Sayings of the Fathers")');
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
      assert.equal(await fontSize(),'19px');
      await page.keyboard.press('ArrowRight');
      await page.goBack();
      assert.equal(await visible(),text);
      await page.click('#appearance');
      await page.click('[aria-label="Increase text size"]');
      assert.ok(parseFloat(await fontSize())>19);
      await page.click('[aria-label="Decrease text size"]');
      assert.equal(await fontSize(),'19px');
      await page.click('#dismiss');
      await page.click('aside .about');
      assert.equal(await page.locator('a[href$=".md"]').count(),0);
      assert.doesNotMatch(await page.locator('dialog').innerText(),/Markdown/i);
      await page.click('#dismiss');
      await page.click('#find');
      await page.fill('dialog input','arsenius');
      const before = page.url();
      await page.keyboard.press('ArrowLeft');
      assert.equal(page.url(),before);
      await page.click('.result');
      await page.waitForSelector('article mark');
      await page.click('#bookmarks');
      await page.click('.result');
      assert.equal(await visible(),text);
      await page.goto(url+'#v2-questions-and-answers-book-ii-4/706');
      await page.waitForFunction(()=>current.blocks[position().p]?.startsWith('706.'));
      const index = () => page.evaluate(()=>current.index);
      const boundary = await page.evaluate(()=>sections.findIndex(s=>s.volume===2));
      await page.evaluate(i=>go(sections[i].id),boundary-1);
      for (const [forward,back] of [['#next','#prev'],['#turn .forward','#turn .previous']]) {
        await page.click(forward);
        assert.equal(await index(),boundary);
        await page.click(back);
        assert.equal(await index(),boundary-1);
      }
      await page.keyboard.press('ArrowRight');
      assert.equal(await index(),boundary);
      await page.keyboard.press('ArrowLeft');
      assert.equal(await index(),boundary-1);
      await page.goBack();
      await page.waitForFunction(i=>current.index===i,boundary);
      await page.goForward();
      await page.waitForFunction(i=>current.index===i,boundary-1);
      // This paragraph link predates the restoration of the printed drop cap.
      await page.goto(url+'#v1-life-of-saint-anthony-4/p10');
      await page.waitForFunction(()=>current.id==='v1-life-of-saint-anthony-4' && position().p==='10');
      const restart = page.locator('.prose .section-break.drop[data-block="10"]');
      assert.match(await restart.textContent(),/^And as the blessed man Anthony/);
      await page.reload();
      await waitForReader();
      assert.equal(await page.evaluate(()=>position().p),'10');
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('.prose [data-block="6"] br').count(),1);
    } else await page.click('#dismiss');

    for (const width of [320,1280]) {
      await page.setViewportSize({width,height:850});
      const count = await page.evaluate(()=>{
        for (const s of sections) {
          render(s);
          for (const [delta,buttons] of [[-1,['#prev','#turn .previous']],[1,['#next','#turn .forward']]]) {
            const target = sections[s.index+delta];
            for (const button of buttons) {
              const href = document.querySelector(button)?.getAttribute('href');
              if (target ? href !== '#' + target.id : href) throw Error('Wrong link ' + button + ' in ' + s.id);
            }
          }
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
