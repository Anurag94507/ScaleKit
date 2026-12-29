/** Browser verification of the 4.1 targeted update. All backend requests are
 * intercepted to prevent writes to the deployed Supabase/API. */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const port = Number(process.env.SK_TEST_PORT || 4192);
const base = 'http://127.0.0.1:' + port;
const server = spawn(process.execPath, ['scripts/serve-static.mjs','cloudflare-preview',String(port)], {stdio:'ignore'});
let browser;
const report=[];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitServer(){
  for(let i=0;i<50;i++){try{if((await fetch(base)).ok)return;}catch{}await sleep(150);}
  throw Error('Preview server did not start');
}
async function run(name,fn){await fn();report.push(name);console.log('PASS',name);}
const routes=['medinova','aurevia','gyms','restaurants','salons','real-estate','education','ecommerce'];
const errors=[];
const screenshotDir='screenshots/targeted-42';
try {
  await waitServer();await mkdir(screenshotDir,{recursive:true});
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote']});
  const context=await browser.newContext({viewport:{width:1440,height:900}});
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin===base)return route.continue();
    if(url.pathname==='/api/chat' && route.request().method()==='POST')return route.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify({reply:'Mock assistant response for browser verification.'})});
    if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST,GET,OPTIONS','access-control-allow-headers':'content-type,x-demo-token'}});
    return route.fulfill({status:503,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:'{"error":"Offline QA"}'});
  });
  const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  await run('Non-home page does not auto-open the welcome',async()=>{
    await p.goto(base+'/about/');await p.waitForTimeout(1700);assert.equal(await p.locator('.v4-pop-dialog').count(),0);
  });
  await run('Original logo and photo, homepage-only popup, once even before dismissal',async()=>{
    await p.goto(base+'/');await p.locator('.v4-pop-dialog').waitFor({state:'visible',timeout:6000});
    assert.equal(await p.locator('.xp-brand-mark svg').count(),1);
    assert.equal(await p.locator('.v4-pop-portrait img').evaluate(i=>i.complete&&i.naturalWidth>0),true);
    await p.locator('.v4-pop-portrait img').evaluate(i=>i.decode());
    await p.waitForTimeout(550);
    assert(await p.locator('.v4-pop-portrait img').evaluate(i=>i.getBoundingClientRect().height>100));
    await p.screenshot({path:screenshotDir+'/welcome.png'});
    await p.reload();await p.waitForTimeout(1800);assert.equal(await p.locator('.v4-pop-dialog').count(),0);
    await p.screenshot({path:screenshotDir+'/home.png'});
    await p.goto(base+'/contact/');await p.waitForTimeout(1500);assert.equal(await p.locator('.v4-pop-dialog').count(),0);
  });
  await run('Manual callback works outside homepage and closes',async()=>{
    await p.locator('.v4-nav-consult').click();await p.locator('.v4-pop-dialog').waitFor();
    await p.locator('.v4-pop-close').click();await p.locator('.v4-pop-dialog').waitFor({state:'detached'});
  });
  await run('Original ScaleKit assistant opens, receives mock reply, closes and reopens',async()=>{
    await p.goto(base+'/');
    await p.getByRole('button',{name:'Ask ScaleKit assistant'}).click();
    await p.getByRole('dialog',{name:'Scalekit Assistant'}).waitFor({timeout:10000});
    await p.locator('.chat-panel input').fill('Website demo question');
    await p.locator('.chat-panel input').press('Enter');
    await p.getByText('Mock assistant response for browser verification.').waitFor({timeout:10000});
    await p.screenshot({path:screenshotDir+'/assistant.png'});
    await p.getByRole('button',{name:'Close chat'}).click();
    await p.locator('.chat-panel').waitFor({state:'detached'});
    assert.equal(await p.locator('.chat-launcher').count(),0);
    await p.getByRole('button',{name:'Ask ScaleKit assistant'}).click();
    await p.getByRole('dialog',{name:'Scalekit Assistant'}).waitFor();
    await p.getByRole('button',{name:'Close chat'}).click();
  });
  for(const slug of routes){
    await run(slug+' desktop: reversible hero motion and section reveals',async()=>{
      await p.goto(base+'/demos/'+slug+'/');
      const hero=p.locator('[data-sk-motion="hero-media"]').first();
      await hero.waitFor({state:'attached',timeout:12000});
      const start=await hero.evaluate(e=>({y:parseFloat(e.style.getPropertyValue('--sk-y')),s:parseFloat(e.style.getPropertyValue('--sk-scale'))}));
      const coords=await hero.evaluate(e=>{const s=e.closest('section');return {top:s.getBoundingClientRect().top+scrollY,height:s.offsetHeight}});
      await p.evaluate(({top,height})=>window.scrollTo({top:top+height*.36,behavior:'instant'}),coords);
      await p.waitForFunction(()=>Number(document.querySelector('[data-sk-motion="hero-media"]')?.getAttribute('data-sk-progress'))>.15);
      const during=await hero.evaluate(e=>({y:parseFloat(e.style.getPropertyValue('--sk-y')),s:parseFloat(e.style.getPropertyValue('--sk-scale'))}));
      assert(during.y>start.y+5,slug+' image shift '+JSON.stringify(during));
      assert(during.s>start.s,slug+' image scaling');
      if(['medinova','aurevia','gyms'].includes(slug))await p.screenshot({path:screenshotDir+'/'+slug+'-scroll.png'});
      await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await p.waitForFunction(()=>Number(document.querySelector('[data-sk-motion="hero-media"]')?.getAttribute('data-sk-progress'))<.01);
      const back=await hero.evaluate(e=>parseFloat(e.style.getPropertyValue('--sk-y')));assert(Math.abs(back-start.y)<1);
      assert(await p.locator('h1').first().isVisible());
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug+' desktop overflow');
      if(['medinova','aurevia','gyms'].includes(slug))await p.screenshot({path:screenshotDir+'/'+slug+'-top.png'});
      await p.locator('.demo-services').scrollIntoViewIfNeeded();
      await p.waitForFunction(()=>document.querySelector('.demo-services [data-sk-motion]')!==null);
    });
  }
  await run('MediNova original cart, checkout and Pharmacy OS (offline mirror)',async()=>{
    await p.goto(base+'/demos/medinova/');
    await p.locator('.mn-product .mn-add').first().click();await p.locator('.mn-cart-btn').click();
    await p.getByRole('button',{name:/Continue to checkout/i}).click();
    await p.getByPlaceholder('Demo customer').fill('QA Test Customer');
    await p.getByPlaceholder('10-digit number').fill('9876543210');
    await p.getByPlaceholder('Flat, street, area').fill('Fictional QA Address');
    await p.getByRole('button',{name:/Place demo order/i}).click();
    await p.getByRole('dialog',{name:'Order placed'}).getByRole('button',{name:/Open Pharmacy OS/i}).click();
    await p.getByRole('navigation',{name:'Pharmacy administration'}).getByRole('button',{name:/^Orders/}).click();
    await p.getByText('QA Test Customer').first().waitFor();
    assert.equal(await p.locator('.mn-hero').count(),0);
  });
  await run('Aurevia original Admissions and public-view return',async()=>{
    await p.goto(base+'/demos/aurevia/');
    await p.getByRole('tab',{name:'Admissions'}).click();
    await p.getByText(/Admissions · Autumn 2027/i).first().waitFor();
    await p.getByRole('tab',{name:'University',exact:true}).click();
    await p.locator('.av-public').waitFor();await p.locator('[data-sk-motion="hero-media"]').first().waitFor({state:'attached'});
  });
  await p.setViewportSize({width:390,height:844});
  for(const slug of routes){
    await run(slug+' mobile: no overflow and scroll motion',async()=>{
      await p.goto(base+'/demos/'+slug+'/');
      await p.locator('section:is(.mn-hero,.av-hero,.dxg-hero,.dxr-hero,.dxs-hero,.dxre-hero,.dxe-hero,.dxc-hero)').first().waitFor();
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug+' mobile overflow');
      const top=await p.locator('section:is(.mn-hero,.av-hero,.dxg-hero,.dxr-hero,.dxs-hero,.dxre-hero,.dxe-hero,.dxc-hero)').first().evaluate(s=>s.getBoundingClientRect().top+scrollY+s.offsetHeight*.40);
      await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),top);
      await p.waitForFunction(()=>Number(document.querySelector('[data-sk-motion="hero-media"]')?.getAttribute('data-sk-progress'))>.1);
      if(['medinova','aurevia','gyms'].includes(slug))await p.screenshot({path:screenshotDir+'/'+slug+'-mobile.png'});
    });
  }
  await run('Reduced motion disables enhancements; original content remains visible',async()=>{
    await p.emulateMedia({reducedMotion:'reduce'});await p.goto(base+'/demos/gyms/');
    await p.waitForTimeout(500);assert.equal(await p.locator('[data-sk-motion]').count(),0);assert(await p.locator('h1').isVisible());
  });
  assert.deepEqual(errors,[]);
  await run('No browser page exceptions',async()=>{});
  await writeFile(screenshotDir+'/report.json',JSON.stringify({passed:report,errors,backend:'intercepted; demo offline mirror and mocked chat',date:new Date().toISOString()},null,2));
  console.log('ALL PASSED',report.length);
} finally {await browser?.close();server.kill();}
