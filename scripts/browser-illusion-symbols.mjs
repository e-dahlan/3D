import {chromium} from 'playwright';import {spawn} from 'node:child_process';import assert from 'node:assert/strict';
const url='http://127.0.0.1:4178',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4178','--strictPort'],{stdio:'inherit'});let browser;
try{for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});await page.addInitScript(()=>localStorage.setItem('formforge-lang','en'));
 await page.goto(url+'/#/model/lab_illusion');await page.locator('.status.ready').waitFor({timeout:120000});
 assert.equal(await page.locator('.customize-scroll>.preset-chooser button').count(),3);
 const names=page.locator('.studio-steps input[type=text],.studio-steps input[lang=en]');await names.nth(0).fill('AHMED');await names.nth(1).fill('MOHAMD');
 await page.getByRole('button',{name:'Insert Heart',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('[data-testid=illusion-pairs]').textContent.includes('♥'));
 await page.getByRole('button',{name:'Add decoration',exact:true}).click();await page.locator('.status.ready').waitFor({timeout:120000});
 await page.getByRole('button',{name:'Edit decoration in 3D',exact:true}).click();
 const overlay=page.locator('.mono-resize-overlay[data-part="illusion_decor_1"]');await overlay.waitFor({state:'visible',timeout:60000});
 await overlay.locator('.mono-rotate-handle').focus();await page.keyboard.press('ArrowRight');
 await page.getByRole('button',{name:'Finish decoration editing',exact:true}).click();await page.locator('.status.ready').waitFor({timeout:120000});
 await page.getByRole('button',{name:'View first name',exact:true}).click();await page.screenshot({path:'illusion-first.png'});
 await page.getByRole('button',{name:'View second name',exact:true}).click();await page.screenshot({path:'illusion-second.png'});
 console.log('ILLUSION BROWSER PASS');}finally{await browser?.close();server.kill();}
