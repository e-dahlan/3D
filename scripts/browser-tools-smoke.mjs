// Browser integration smoke test on the built site. No printer connection.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const port=4173,url='http://127.0.0.1:'+port;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 page.setDefaultTimeout(60000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('formforge-lang','en'));
 await page.goto(url+'/#/tools');
 if(process.env.PHASE_FOUR==='1'){
  await page.getByRole('button',{name:'Site settings and installation'}).click();
  await page.getByLabel('Allow anonymous usage counting').check();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  const manifest=await page.request.get(url+'/manifest.webmanifest');assert.equal((await manifest.json()).display,'standalone');
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  console.log('PASS manifest, service worker registration and opt-in usage setting');
 }
 const service=page.locator('.workshop-services').getByRole('button',{name:/Mesh operations/});
 await service.click();
 const panel=page.locator('.geometry-tools');
 const choose=async name=>panel.getByRole('button',{name,exact:true}).click();
 const apply=async()=>panel.getByRole('button',{name:'Apply and preview',exact:true}).click();
 const status=async text=>panel.getByRole('status').filter({hasText:text}).waitFor({timeout:180000});
 await choose('Model editor');await apply();await status('Design generated');
 await page.locator('.workshop-dimensions').getByText('40 mm',{exact:true}).waitFor();
 console.log('PASS model editor creates and displays real geometry');
 const measurement=page.getByLabel('Point measurement',{exact:true});
 await measurement.selectOption('distance');
 const canvas=page.locator('.viewport-body canvas').first();await canvas.waitFor();
 const b=await canvas.boundingBox();assert.ok(b&&b.width>100);
 await canvas.click({position:{x:b.width/2-8,y:b.height/2}});
 await canvas.click({position:{x:b.width/2+8,y:b.height/2}});
 await page.getByText(/2 \/ 2 · .+ mm/).waitFor();
 await measurement.selectOption('off');
 console.log('PASS WebGL surface point measurement');
 if(process.env.PHASE_TWO==='1'){
  const paint=page.getByLabel('Surface painting',{exact:true});
  await paint.selectOption('plane');
  await canvas.click({position:{x:b.width/2,y:b.height/2}});
  await page.getByRole('button',{name:'Clear colors',exact:true}).waitFor();
  await paint.selectOption('off');
  const exportButton=page.locator('.workshop-export').getByRole('button',{name:/3MF/i}).first();
  const downloaded=page.waitForEvent('download');await exportButton.click();const dl=await downloaded;
  const path=await dl.path();const {readFile}=await import('node:fs/promises'),JSZip=(await import('jszip')).default;
  const zip=await JSZip.loadAsync(await readFile(path)),xml=await zip.file('3D/3dmodel.model').async('string');
  assert.match(xml,/#EC743BFF/i);assert.match(xml,/<triangle[^>]+pid="1" p1="/);
  await page.locator('input[type=file][accept*=".stl"]').first().setInputFiles({name:'painted.3mf',mimeType:'model/3mf',buffer:await readFile(path)});
  await page.getByRole('button',{name:'Clear colors',exact:true}).waitFor();
  console.log('PASS paint, 3MF export and 3MF reimport');
  await choose('SVG to 3D');
  await panel.locator('input[type=file][accept*=".svg"]').setInputFiles({name:'test.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 20"><rect width="40" height="20"/></svg>')});
  await apply();await status('Design generated successfully');
  await page.locator('.workshop-dimensions').getByText('100 mm',{exact:true}).waitFor();
  console.log('PASS SVG extrusion');
  await choose('Image relief');await panel.getByRole('button',{name:'Use sample image'}).click();await apply();await status('Design generated successfully');
  console.log('PASS image relief');
  await choose('Smart box');await apply();await status('Design generated successfully');
  console.log('PASS smart box');
  await choose('Mounting bracket');await apply();await status('Design generated successfully');
  console.log('PASS mounting bracket');
  await choose('Model editor');await apply();await status('Design generated');
 }
 await choose('Boolean operations');
 await panel.getByRole('button',{name:'Use second sample'}).click();
 await panel.getByLabel('Operation',{exact:true}).selectOption('difference');
 await panel.getByLabel('X (mm)',{exact:true}).fill('0');
 await apply();await status('Boolean operation complete');
 console.log('PASS Boolean subtraction');
 await choose('Printability');await apply();await panel.getByText('Orientations ranked by overhang area',{exact:true}).waitFor({timeout:180000});
 console.log('PASS printability report');
 await choose('Sliding joints');await apply();await status('Joint test pair generated');
 console.log('PASS sliding joint model generation');
 // Use an actual binary STL from the application's own test mesh generator.
 const {testMesh}=await import('../src/lib/advanced-geometry.js');
 const upload=page.locator('input[type=file][accept*=".stl"]').first();
 await upload.setInputFiles({name:'sample.stl',mimeType:'application/octet-stream',buffer:Buffer.from(testMesh())});
 await page.locator('.workshop-dimensions').getByText('60 mm',{exact:true}).waitFor();
 await page.locator('.workshop-services').getByRole('button',{name:/Split & connect/}).click();
 await page.getByLabel('Split & connect',{exact:true}).selectOption('manual');
 await page.getByLabel('Cutting axis',{exact:true}).selectOption('0');
 await page.getByLabel('Joint type',{exact:true}).selectOption('hex');
 await page.getByRole('button',{name:'Divide model',exact:true}).click();
 await page.locator('.workshop-results').waitFor({timeout:180000});
 await page.getByLabel('Seam for motion and check',{exact:true}).selectOption({index:1});
 await page.getByRole('button',{name:'Check interference',exact:true}).click();
 await page.getByText(/Motion samples: 8/).waitFor({timeout:180000});
 console.log('PASS split with keyed joints and sampled assembly check');
 if(process.env.PHASE_THREE==='1'){
  await page.locator('.workshop-services').getByRole('button',{name:/Printer calibration/}).click();
  const center=page.locator('.calibration-center');
  await center.getByRole('button',{name:'Generate calibration model',exact:true}).click();
  await center.getByRole('status').filter({hasText:'Calibration gauge and test pin generated'}).waitFor({timeout:180000});
  await center.getByLabel('Best radial clearance (mm)',{exact:true}).selectOption('0.2');
  await center.getByRole('button',{name:'Save calibration result',exact:true}).click();
  await center.getByText('Measured result saved on this device.',{exact:true}).waitFor();
  await center.getByRole('button',{name:'Use clearance in split tool',exact:true}).click();
  assert.equal(await page.getByLabel('Joint type',{exact:true}).inputValue(),'round');
  console.log('PASS calibration generation, local record and applying clearance');
 }
 if(process.env.PHASE_FOUR==='1'){
  const counts=await page.evaluate(()=>JSON.parse(localStorage.getItem('dahlan-local-usage-v1')||'{}'));
  assert.ok(counts['tool:geometry']>0);assert.ok(counts['export:3mf']>0);
  await page.getByRole('button',{name:'Site settings and installation'}).click();await page.getByLabel('Allow anonymous usage counting').uncheck();assert.equal(await page.evaluate(()=>localStorage.getItem('dahlan-local-usage-v1')),null);
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await page.goto(url+'/?tool=calibration#/tools');await page.locator('.calibration-center').waitFor();
  console.log('PASS local counts, opt-out and calibration deep link');
 }
 assert.deepEqual(errors,[]);
}finally{await browser?.close();server.kill();}
