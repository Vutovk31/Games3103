// GM08K: isolated synthetic zero-config derivative; no original images.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gm08k-'));let browser;
try{
const root=path.join(__dirname,'..');
fs.copyFileSync(path.join(root,'index.html'),path.join(dir,'index.html'));
fs.cpSync(path.join(root,'engine'),path.join(dir,'engine'),{recursive:true});
browser=await chromium.launch();
const seed=await browser.newPage();
const assets=await seed.evaluate(()=>Object.fromEntries(['front','three_quarter','side','rear_three_quarter','rear','portrait','eyes'].map((name,i)=>{const c=document.createElement('canvas');c.width=name==='eyes'?312:135;c.height=name==='eyes'?135:351;const ctx=c.getContext('2d');ctx.fillStyle='hsl('+i*45+',70%,50%)';ctx.fillRect(0,0,c.width,c.height);return ['Mira_'+name+'.webp',c.toDataURL('image/webp')]})));
await seed.close();
const html=path.join(dir,'index.html'),js=path.join(dir,'engine','mira-view.js');
const h=fs.readFileSync(html,'utf8'),s=fs.readFileSync(js,'utf8');
assert.ok(h.includes('<head>'));assert.ok(s.includes('const urls=new Map();'));
fs.writeFileSync(html,h.replace('<head>','<head><script>if(!location.search){location.replace(location.pathname+"?level=1&free=1&view=mira"+location.hash);}</script>'));
fs.writeFileSync(js,s.replace('const urls=new Map();','const urls=new Map(Object.entries('+JSON.stringify(assets)+'));'));
for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(pathToFileURL(html).href);
const stage=page.getByRole('region',{name:'Игровой экран Миры'});await stage.waitFor();
assert.equal(new URL(page.url()).searchParams.get('view'),'mira');
const img=stage.locator('img');await page.waitForFunction(()=>document.querySelector('section[aria-label="Игровой экран Миры"] img')?.naturalWidth>0);
assert.equal(await img.getAttribute('src'),assets['Mira_front.webp']);await page.waitForFunction(()=>document.querySelector('section[aria-label="Игровой экран Миры"]').dataset.bodyMotion==='breathing');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('section[aria-label="Игровой экран Миры"]').dataset.bodyMotion==='still');await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForFunction(()=>document.querySelector('section[aria-label="Игровой экран Миры"]').dataset.bodyMotion==='breathing');assert.equal(await stage.getAttribute('data-expression'),'neutral');
for(const [name,url] of Object.entries(assets)){await stage.locator('button[data-file="'+name+'"]').click();assert.equal(await img.getAttribute('src'),url);await page.waitForFunction(()=>{const i=document.querySelector('section[aria-label="Игровой экран Миры"] img');return i.complete&&i.naturalWidth>0});}
await page.waitForFunction(()=>document.querySelector('section[aria-label="Игровой экран Миры"]').dataset.bodyMotion==='still');console.log('LH04B BODY MOTION PASS',viewport);await stage.getByRole('slider').fill('2');assert.equal(await stage.getByRole('slider').inputValue(),'2');await stage.getByRole('button',{name:'Сбросить приближение'}).click();assert.equal(await stage.getByRole('slider').inputValue(),'1');
await stage.getByRole('button',{name:'Моргнуть',exact:true}).click();await page.waitForFunction(()=>document.querySelector('section[aria-label="Игровой экран Миры"]').dataset.action==='blink');
await page.waitForFunction(()=>Number(document.querySelector('section[aria-label="Игровой экран Миры"] svg[data-layer=dryness] ellipse').getAttribute('opacity'))>.02);
const before=Number(await stage.locator('svg[data-layer=dryness] ellipse').first().getAttribute('opacity'));
await stage.getByRole('button',{name:'Закапать',exact:true}).click();await page.waitForFunction(()=>document.querySelector('section[aria-label="Игровой экран Миры"]').dataset.action==='drop');await page.waitForFunction(b=>Number(document.querySelector('section[aria-label="Игровой экран Миры"] svg[data-layer=dryness] ellipse').getAttribute('opacity'))<b,before);
await stage.getByRole('button',{name:'Пауза',exact:true}).click();await page.locator('#again').click();assert.equal(await page.locator('#meter').getAttribute('aria-valuenow'),'100');await page.goto(pathToFileURL(html).href+'?level=1&free=1&view=mira&care=1');await stage.waitFor();assert.equal(await page.locator('#meter').getAttribute('aria-valuenow'),'35');assert.equal(await page.locator('#tear-film-status').getAttribute('data-stability'),'40');await page.waitForFunction(()=>document.querySelector('section[aria-label="Игровой экран Миры"]').dataset.expression==='discomfort');await stage.getByRole('button',{name:'Закапать',exact:true}).click();await page.waitForFunction(()=>Number(document.querySelector('#meter').getAttribute('aria-valuenow'))>35);assert.equal(await stage.getAttribute('data-expression'),'relieved');await stage.getByRole('button',{name:'Пауза',exact:true}).click();await page.locator('#again').click();assert.equal(await page.locator('#meter').getAttribute('aria-valuenow'),'35');await stage.getByRole('button',{name:'Глаза',exact:true}).click();
for(let attempt=0;attempt<16;attempt++){
if(await page.locator('#dialog').isVisible())break;
await stage.getByRole('button',{name:'Закапать',exact:true}).click();
await page.waitForTimeout(850);
if(await page.locator('#dialog').isVisible())break;
if(attempt%3===0){await stage.getByRole('button',{name:'Моргнуть',exact:true}).click();await page.waitForTimeout(750);}
}
await page.locator('#dialog').waitFor({state:'visible',timeout:5000});
assert.equal(await page.locator('#title').textContent(),'Комфорт Миры восстановлен');await page.waitForFunction(()=>document.querySelector('section[aria-label="Игровой экран Миры"]').dataset.expression==='satisfied');console.log('LH03B EXPRESSION STATES PASS',viewport);
await page.locator('#again').click();
assert.equal(await page.locator('#meter').getAttribute('aria-valuenow'),'35');
console.log('GM09D NATURAL CARE WIN PASS',viewport);
await stage.getByRole('button',{name:'Свободный режим',exact:true}).click();await page.waitForURL(u=>!u.searchParams.has('care'));assert.equal(await page.locator('#meter').getAttribute('aria-valuenow'),'100');console.log('GM09C CARE START RESTART FREE PASS',viewport);assert.deepEqual(errors,[]);await page.close();console.log('GM08K SYNTHETIC ZERO CONFIG PASS',viewport);console.log('GM09B DIRECT CONTROLS PASS',viewport);
}
}finally{if(browser)await browser.close();fs.rmSync(dir,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1});
