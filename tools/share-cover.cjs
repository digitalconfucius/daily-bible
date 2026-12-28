// Capture the actual HTML inscription and local artwork for social cards.
const {chromium} = require('playwright');
const {join} = require('node:path');
const {writeFileSync} = require('node:fs');
const slug = process.argv[2] || 'desert-fathers';
const port = Number(process.argv[3] || 8000);
if (!/^[a-z0-9-]+$/.test(slug)) throw Error('Expected a book slug');
const url = 'http://127.0.0.1:' + port + '/books/' + slug + '.html';

async function capture() {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const page = await browser.newPage({viewport:{width:1200,height:630}});
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on('response',r=>{ if (!r.ok()) errors.push(r.url()); });
    await page.goto(url);
    await page.addStyleTag({content:`
      body > :not(.cover,.symbols) { display:none }
      .cover { height:630px; width:1200px; border:0; background-size:115% 100% }
      .inscription { padding-bottom:52px; width:52% }
      .emblem svg { width:41px; height:57px }
      .emblem { margin-bottom:20px }
      h1 { font-size:82px; line-height:.98; text-wrap:balance }
      .cover p { font-size:29px; text-wrap:balance; margin:24px 0 }
      .cover .caps { font-size:17px }
    `});
    await page.evaluate(()=>document.fonts.ready);
    if (errors.length || !(await page.locator('.cover h1').innerText())) throw Error('Check cover assets: ' + errors);
    const jpeg = await page.screenshot({type:'jpeg',quality:92});
    writeFileSync(join(__dirname,'..','books',slug,'share.jpg'),jpeg);
  } finally { await browser.close(); }
}
capture().catch(e=>{console.error(e);process.exitCode=1;});
