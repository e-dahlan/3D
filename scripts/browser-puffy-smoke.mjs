import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const url=process.env.PUFFY_TEST_URL||'http://127.0.0.1:4174';
const server=process.env.PUFFY_TEST_URL?null:spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4174','--strictPort'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<100&&server;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>console.log('REQUEST FAILED',r.url(),r.failure()?.errorText));
 await page.addInitScript(()=>localStorage.setItem('formforge-lang','en'));
 const preset=page.waitForResponse(r=>r.url().includes('puffy-v10-bubble.stl')&&r.ok(),{timeout:20000});
 await page.goto(url+'/?puffy=v10#/model/puffy_names');
 await preset;await page.locator('.status.ready').waitFor({timeout:20000});
 console.log('PUFFY BROWSER PASS exact preset loaded and rendered');
 assert.equal(await page.locator('.puffy-style-grid').count(),1);
 assert.equal(await page.locator('.puffy-style-grid .family-option').count(),4);
 assert.equal(await page.locator('.studio-preset-list').count(),0);
 assert.equal(await page.getByRole('combobox',{name:'Surface',exact:true}).count(),0);
 assert.equal(await page.getByRole('button',{name:'Balloon',exact:true}).count(),1);
 console.log('PUFFY BROWSER PASS single visual style chooser');
 const ready=async()=>{
  await page.locator('.status.waiting,.status.loading').first().waitFor({timeout:15000});
  await page.locator('.status.ready,.status.error').first().waitFor({timeout:60000});
  assert.equal(await page.locator('.status.error').count(),0,await page.locator('.render-error').allTextContents());
  assert.match(await page.locator('.viewport-footer .measurement strong').innerText(),/mm/);
 };
 const name=page.getByRole('textbox',{name:'Name',exact:true});
 await name.fill('فاطمة');await ready();console.log('PUFFY BROWSER PASS custom Arabic name');
 await name.fill('KIMO');await ready();console.log('PUFFY BROWSER PASS custom Latin name');
 await page.screenshot({path:'puffy-v10-latin.png'});
 await name.fill('كيمو');await ready();await page.screenshot({path:'puffy-v10-arabic.png'});
 assert.deepEqual(errors,[]);
}finally{await browser?.close();server?.kill();}
