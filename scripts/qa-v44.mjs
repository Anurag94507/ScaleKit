import {chromium} from 'playwright';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const dir='screenshots/v44';fs.mkdirSync(dir,{recursive:true});
const results=[];
const base='http://127.0.0.1:4180';
for (const width of [390,1440]) {
 const page=await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'no-preference'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Preview exercises UI without writing to production.
 await page.route('https://scalekit-api-t8hc.onrender.com/**',route=>route.abort());
 for(const slug of ['', 'about/','contact/','demos/gyms/','demos/medinova/','demos/aurevia/','demos/restaurants/','demos/salons/','demos/real-estate/','demos/education/','demos/ecommerce/']){
  const r=await page.goto(base+'/'+slug,{waitUntil:'networkidle'});
  await page.waitForTimeout(150); const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  const row={width,slug:slug||'home',status:r.status(),overflow};
  if(slug===''){
   await page.screenshot({path:dir+'/home-'+width+'.png'});
   const menu=page.getByRole('button',{name:'Open menu'}); if(await menu.isVisible()){await menu.click();await page.waitForTimeout(550);row.menuFont=await page.locator('.xp-menu-link').first().evaluate(e=>getComputedStyle(e).fontSize);await page.screenshot({path:dir+'/menu-'+width+'.png'});await page.keyboard.press('Escape');}
  }
  if(slug==='about/')row.portraits=await page.locator('img[src*="studio.webp"]').count();
  if(slug.startsWith('demos/')){
   const story=page.locator('.sk-object-story');await story.waitFor({state:'visible',timeout:10000}).catch(()=>null);
   if(await story.count()){
     await story.evaluate(e=>window.scrollTo(0,e.getBoundingClientRect().top+scrollY-100)); await page.waitForTimeout(200);
     row.initial=await story.locator('.sk-object-stage').getAttribute('data-step');
     if(slug==='demos/gyms/'){await page.getByRole('button',{name:'Enable weight impact sound'}).click();row.audio=await page.getByRole('button',{name:'Sound on — mute'}).getAttribute('aria-pressed');}
     await story.evaluate(e=>{const s=e.querySelector('.sk-object-stage');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-100+(e.offsetHeight-s.offsetHeight)*.85)});
     await page.waitForTimeout(700);row.final=await story.locator('.sk-object-stage').getAttribute('data-step');
     row.sticky=await story.locator('.sk-object-stage').evaluate(e=>Math.round(e.getBoundingClientRect().top));
     if(['demos/gyms/','demos/medinova/','demos/aurevia/'].includes(slug))await page.screenshot({path:dir+'/'+slug.split('/')[1]+'-'+width+'.png'});
   }else row.story='missing';
  }
  row.errors=errors.splice(0);results.push(row);console.log(JSON.stringify(row));
 }
 await page.close();
}
await browser.close();fs.writeFileSync('QA_V44.json',JSON.stringify(results,null,2));
