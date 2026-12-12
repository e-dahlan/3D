import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:4175';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4175','--strictPort'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.addInitScript(()=>localStorage.setItem('formforge-lang','en'));
 await page.goto(url+'/#/model/monogram');
 await page.locator('.status.ready').waitFor({timeout:90000});
 await page.getByRole('button',{name:'Edit name on model',exact:true}).click();
 const handle=page.locator('.mono-resize-handle');
 await handle.first().waitFor({state:'visible',timeout:20000});
 const a=await handle.nth(0).boundingBox(),b=await handle.nth(2).boundingBox();
 assert.ok(a&&b);
 const x=a.x+a.width/2,y=a.y+a.height/2,dx=x-b.x-b.width/2,dy=y-b.y-b.height/2;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx*.18,y+dy*.18,{steps:12});await page.mouse.up();
 await page.waitForFunction(()=>parseInt(document.querySelector('[data-testid="monogram-drag-scale"]').textContent)>100);
 await page.locator('.status.ready').waitFor({timeout:90000});
 async function turn(){
  const a=await handle.nth(0).boundingBox(),b=await handle.nth(2).boundingBox(),r=await page.locator('.mono-rotate-handle').boundingBox();
  assert.ok(a&&b&&r);
  const cx=(a.x+b.x+a.width)/2,cy=(a.y+b.y+a.height)/2,x=r.x+r.width/2,y=r.y+r.height/2;
  const dx=x-cx,dy=y-cy,angle=.52;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(cx+dx*Math.cos(angle)-dy*Math.sin(angle),cy+dx*Math.sin(angle)+dy*Math.cos(angle),{steps:12});await page.mouse.up();
 }
 await turn();
 await page.waitForFunction(()=>parseInt(document.querySelector('[data-testid="monogram-name-angle"]').textContent)!==0);
 await page.locator('.status.ready').waitFor({timeout:90000});
 await page.getByRole('button',{name:'Star',exact:true}).click();
 await page.locator('.status.ready').waitFor({timeout:90000});
 await page.getByRole('button',{name:'Edit decoration on model',exact:true}).click();
 await page.locator('.mono-resize-overlay[data-part="Decor_1"]').waitFor({state:'visible',timeout:20000});
 const d0=await handle.nth(0).boundingBox(),d2=await handle.nth(2).boundingBox();
 assert.ok(d0&&d2);
 const xx=d0.x+d0.width/2,yy=d0.y+d0.height/2;
 await page.mouse.move(xx,yy);await page.mouse.down();await page.mouse.move(xx+(d0.x-d2.x)*.30,yy+(d0.y-d2.y)*.30,{steps:12});await page.mouse.up();
 await page.waitForFunction(()=>parseInt(document.querySelector('[data-testid="monogram-decoration-1-transform"]').textContent)>12);
 await page.locator('.status.ready').waitFor({timeout:90000});
 await turn();
 await page.waitForFunction(()=>parseInt(document.querySelector('[data-testid="monogram-decoration-1-transform"]').textContent.split('·')[1])!==0);
 await page.locator('.status.ready').waitFor({timeout:90000});
 await page.screenshot({path:'monogram-resize.png'});
 console.log('MONOGRAM BROWSER PASS direct proportional resize');
}finally{await browser?.close();server.kill();}
