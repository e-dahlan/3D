import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:4177',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4177','--strictPort'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.addInitScript(()=>localStorage.setItem('formforge-lang','en'));
 const settings={params:{sweep_style:'rounded',label:'STUDIO',caption:'CREATE'},colors:{},names:[],copies:1,printMode:'ams'};
 await page.goto(url+'/#/model/lab_sweep?settings='+encodeURIComponent(JSON.stringify(settings)));
 await page.locator('.status.ready').waitFor({timeout:120000});
 const chooser=page.locator('.customize-scroll > .preset-chooser');
 assert.equal(await chooser.getByRole('button').count(),6);
 await chooser.getByRole('button',{name:'Capsule',exact:true}).click();
 await page.locator('.status.ready').waitFor({timeout:120000});
 assert.ok(await page.locator('.studio-steps input').evaluateAll(es=>es.some(e=>e.value==='STUDIO')&&es.some(e=>e.value==='CREATE')));
 const buttons=page.getByRole('button',{name:'Edit on model',exact:true});
 await buttons.nth(1).click();
 const overlay=page.locator('.mono-resize-overlay[data-part="sweep_line_2"]');
 await overlay.waitFor({state:'visible',timeout:60000});
 const handles=overlay.locator('.mono-resize-handle'),a=await handles.nth(0).boundingBox(),b=await handles.nth(2).boundingBox();assert.ok(a&&b);
 const x=a.x+a.width/2,y=a.y+a.height/2;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+(a.x-b.x)*.12,y+(a.y-b.y)*.12,{steps:12});await page.mouse.up();
 const readout='[data-testid="sweep_line_2-transform"]';
 await page.waitForFunction(sel=>parseInt(document.querySelector(sel).textContent.split('·').at(-1))>100,readout);
 await overlay.waitFor({state:'visible',timeout:60000});
 const r=await overlay.locator('.mono-rotate-handle').boundingBox(),c=await handles.nth(0).boundingBox(),d=await handles.nth(2).boundingBox();assert.ok(r&&c&&d);
 const cx=(c.x+d.x+c.width)/2,cy=(c.y+d.y+c.height)/2,rx=r.x+r.width/2,ry=r.y+r.height/2,dx=rx-cx,dy=ry-cy,angle=.35;
 await page.mouse.move(rx,ry);await page.mouse.down();await page.mouse.move(cx+dx*Math.cos(angle)-dy*Math.sin(angle),cy+dx*Math.sin(angle)+dy*Math.cos(angle),{steps:10});await page.mouse.up();
 await page.waitForFunction(sel=>parseInt(document.querySelector(sel).textContent.split('·')[2])!==0,readout);
 await overlay.waitFor({state:'visible',timeout:60000});
 await page.keyboard.press('ArrowRight');await page.waitForFunction(sel=>parseFloat(document.querySelector(sel).textContent)>0,readout);
 await page.screenshot({path:'sweep-editor.png'});
 await page.getByRole('button',{name:'Add symbol',exact:true}).click();
 await page.getByRole('button',{name:'Add symbol',exact:true}).click();
 const symbolCard=page.locator('.mono-ornament').filter({has:page.locator('[data-testid="sweep_symbol_2-transform"]')});
 await symbolCard.getByRole('button',{name:'Edit on model',exact:true}).click();
 const symbol=page.locator('.mono-resize-overlay[data-part="sweep_symbol_2"]');
 await symbol.waitFor({state:'visible',timeout:60000});
 // Keyboard on the same 3D handles exercises proportional and rotation
 // commits independently of the text line and camera.
 await symbol.locator('.mono-resize-handle').first().focus();
 await page.keyboard.press('ArrowUp');
 await page.waitForFunction(()=>parseInt(document.querySelector('[data-testid="sweep_symbol_2-transform"]').textContent.split('·').at(-1))>100);
 await symbol.waitFor({state:'visible',timeout:60000});
 await symbol.locator('.mono-rotate-handle').focus();await page.keyboard.press('ArrowRight');
 await page.waitForFunction(()=>parseInt(document.querySelector('[data-testid="sweep_symbol_2-transform"]').textContent.split('·')[2])===5);
 await symbol.waitFor({state:'visible',timeout:60000});
 await symbolCard.getByRole('button',{name:'Lock position',exact:true}).click();
 await symbol.waitFor({state:'hidden',timeout:20000});
 await symbolCard.getByRole('button',{name:'Unlock',exact:true}).click();
 await symbol.waitFor({state:'visible',timeout:20000});
 await page.getByRole('button',{name:'View curved sculpture',exact:true}).click();
 await page.locator('.status.ready').waitFor({timeout:120000});
 await page.screenshot({path:'sweep-curved.png'});
 console.log('SWEEP BROWSER PASS independent profile controls');
}finally{await browser?.close();server.kill();}
