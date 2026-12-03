import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createPreviewServer } from './preview.mjs';
import { openBrowser } from './browser.mjs';

const server = createPreviewServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
try {
  for (const reduced of [false, true]) {
    const browser = await openBrowser(reduced);
    try {
    await browser.command('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/test` });
    const result = await browser.evaluate(`new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error('Sandbox checks timed out')),10000);
      const observer=new MutationObserver(check);
      function check(){const text=document.getElementById('results')?.textContent;if(text&&text!=='RUNNING'){clearTimeout(timer);observer.disconnect();resolve(JSON.parse(text));}}
      observer.observe(document,{subtree:true,childList:true,characterData:true});check();
    })`);
    for (const test of result.results) console.log(`${test.passed ? 'PASS' : 'FAIL'} ${reduced ? '(reduced motion) ' : ''}${test.name}${test.errors.length ? ': ' + test.errors.join('; ') : ''}`);
    assert.equal(result.passed, result.total);
    console.log(`${result.passed}/${result.total} sandbox scenarios passed${reduced ? ' with reduced motion' : ''}.`);
    if (!reduced && process.argv.includes('--capture')) {
      await browser.command('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
      await browser.evaluate(`new Promise(resolve=>{if(document.readyState==='complete')resolve();else window.addEventListener('load',resolve,{once:true});})`);
      const image = await browser.command('Page.captureScreenshot', { format: 'png' });
      await mkdir(new URL('../previews/', import.meta.url), { recursive: true });
      await writeFile(new URL('../previews/companion.png', import.meta.url), Buffer.from(image.data, 'base64'));
      console.log('Captured previews/companion.png');
    }
    } finally { await browser.close(); }
  }
} finally {
  await new Promise(resolve => server.close(resolve));
}
