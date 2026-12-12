import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:4176',server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4176','--strictPort'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.addInitScript(()=>localStorage.setItem('formforge-lang','en'));
 const settings={params:{main_name:'أحمد',sub_text:'Ahmed',show_second_name:true,secondary_font:'Liberation Serif:style=Bold Italic',base_color:'#384B65',text_color:'#ECC16D'},colors:{},names:[],copies:1,printMode:'ams'};
 await page.goto(url+'/#/model/calligraphy_name?settings='+encodeURIComponent(JSON.stringify(settings)));
 await page.locator('.status.ready').waitFor({timeout:120000});
 assert.ok(await page.locator('.customize-scroll > :first-child').evaluate(el=>el.classList.contains('preset-chooser')||el.classList.contains('family-chooser')));
 await page.getByRole('button',{name:'Edit second name',exact:true}).click();
 const overlay=page.locator('.mono-resize-overlay[data-part="part_2"]'),handles=overlay.locator('.mono-resize-handle');
 await overlay.waitFor({state:'visible',timeout:20000});
 const a=await handles.nth(0).boundingBox(),b=await handles.nth(2).boundingBox();
 assert.ok(a&&b);const x=a.x+a.width/2,y=a.y+a.height/2;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+(a.x-b.x)*.12,y+(a.y-b.y)*.12,{steps:12});await page.mouse.up();
 await page.waitForFunction(()=>parseInt(document.querySelector('[data-testid="calligraphy-secondary-edit"]').textContent.split('·').at(-1))>100);
 await page.locator('.status.ready').waitFor({timeout:120000});
 const r=await overlay.locator('.mono-rotate-handle').boundingBox(),c=await handles.nth(0).boundingBox(),d=await handles.nth(2).boundingBox();
 assert.ok(r&&c&&d);const cx=(c.x+d.x+c.width)/2,cy=(c.y+d.y+c.height)/2,rx=r.x+r.width/2,ry=r.y+r.height/2,dx=rx-cx,dy=ry-cy,angle=.35;
 await page.mouse.move(rx,ry);await page.mouse.down();await page.mouse.move(cx+dx*Math.cos(angle)-dy*Math.sin(angle),cy+dx*Math.sin(angle)+dy*Math.cos(angle),{steps:10});await page.mouse.up();
 await page.waitForFunction(()=>parseInt(document.querySelector('[data-testid="calligraphy-secondary-edit"]').textContent.split('·')[2])!==0);
 await page.locator('.status.ready').waitFor({timeout:120000});
 await page.getByRole('button',{name:'Edit first name',exact:true}).click();
 await page.locator('.mono-resize-overlay[data-part="part_1"]').waitFor({state:'visible',timeout:20000});
 await page.keyboard.press('ArrowRight');
 await page.waitForFunction(()=>parseFloat(document.querySelector('[data-testid="calligraphy-primary-edit"]').textContent)>0);
 await page.locator('.status.ready').waitFor({timeout:120000});
 await page.screenshot({path:'calligraphy-direct-edit.png'});
 await page.getByRole('button',{name:'Finish editing',exact:true}).click();
 await page.locator('.calligraphy-edit-banner').waitFor({state:'hidden'});
 console.log('CALLIGRAPHY BROWSER PASS style first, proportional scaling, rotation and movement');
}finally{await browser?.close();server.kill();}
