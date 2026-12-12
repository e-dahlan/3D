import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const url=process.env.FUSION_URL||'http://127.0.0.1:4179';
const server=process.env.FUSION_URL?null:spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4179','--strictPort'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 page.on('pageerror',e=>console.log('PAGE ERROR',e.stack));page.on('console',m=>console.log('CONSOLE',m.type(),m.text().slice(0,1000)));page.on('requestfailed',r=>console.log('REQUEST FAILED',r.url(),r.failure()));page.on('response',r=>{if(r.status()>=400)console.log('HTTP ERROR',r.status(),r.url())});
 await page.addInitScript(()=>{localStorage.setItem('formforge-lang','en');const W=window.Worker;window.Worker=class extends W{constructor(...args){super(...args);this.addEventListener('error',e=>console.error('WORKER ERROR',e.message,e.filename,e.lineno));this.addEventListener('message',e=>{if(e.data?.type==='error'||e.data?.type==='log')console.log('WORKER',e.data.type,e.data.message);if(e.data?.type==='result')console.log('EXACT MESHES',e.data.meshes.map(m=>m.part+':'+m.buffer.byteLength).join(','));});}};});
 for(const [style,label] of [['fusion','KIMO'],['playful','KIMO'],['graffiti','KIMO'],['graffiti','كيمو']]){
  const settings={params:{fusion_style:style,label,fusion_use:'keychain'},colors:{},names:[],copies:1,printMode:'ams'};
  await page.goto(url+'/?browser-fusion='+style+'#/model/lab_crazy?settings='+encodeURIComponent(JSON.stringify(settings)));
  await page.locator('.status.ready,.render-error').first().waitFor({timeout:120000});
  assert.equal(await page.locator('.render-error').count(),0,await page.locator('.render-error').allTextContents().then(a=>a.join(' ')));
  const font=page.getByRole('button',{name:/^(English|Latin) font$/});if(label==='KIMO'){const expected={fusion:'Montserrat',playful:'Fredoka',graffiti:'Sedgwick Ave Display'}[style];assert.ok((await font.textContent()).includes(expected),'font selector '+style);}
  await page.screenshot({path:'fusion-'+style+(label==='KIMO'?'':'-ar')+'.png'});
  console.log('FUSION BROWSER PASS',style,label);
 }
 const settings={params:{label:'AHMED',fusion_style:'fusion',fusion_use:'keychain',total_width:65,fusion_loop_side:'top'},colors:{},names:[],copies:1,printMode:'ams'};
 await page.goto(url+'/?browser-fusion=switch#/model/lab_crazy?settings='+encodeURIComponent(JSON.stringify(settings)));
 await page.locator('.status.ready').waitFor({timeout:120000});
 for(const [name,font] of [['Playful','Fredoka'],['Graffiti','Sedgwick Ave Display'],['Fusion','Montserrat']]){
  await page.getByRole('button',{name,exact:true}).click();
  await page.waitForFunction(expected=>document.querySelector('.font-picker-current')?.textContent.includes(expected),font);
  await page.locator('.status.ready').waitFor({timeout:120000});
  assert.equal(await page.locator('.render-error').count(),0);
  assert.ok(await page.locator('input').evaluateAll(inputs=>inputs.some(i=>i.value==='AHMED')));
  console.log('STYLE SWITCH PASS',name,font);
 }
}finally{await browser?.close();server?.kill();}
