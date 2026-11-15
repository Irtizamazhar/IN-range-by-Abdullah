// Built application with write-blocking fixtures; no credentials or real catalog access.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const root=process.cwd(),socket=net.createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));const base=`http://127.0.0.1:${port}`;
const hashImages=()=>[1,2,3].map(n=>createHash('sha256').update(fs.readFileSync(`public/images/hero/hero${n}.png`)).digest('hex'));
const hashes=hashImages();
const headings=['FIND IT.\nREQUEST IT.\nJORO IT.',"CAN'T FIND IT?\nREQUEST A POST.",'YOUR BUSINESS.\nYOUR MARKETPLACE.'];
const descriptions=['Discover products, explore new styles, and shop your way on JORO.',"Tell sellers what you're looking for and discover available offers.",'Showcase your products and reach more customers across Pakistan.'];
const labels=[['Explore Products','Request a Post'],['Request a Post','Explore Products'],['Sell on JORO','Explore Products']];
const child=spawn(process.execPath,['--require',path.join(root,'scripts/fixtures/seo-prisma.cjs'),path.join(root,'node_modules/next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(port)],{env:{...process.env,NODE_ENV:'production',DATABASE_URL:'mysql://fixture:fixture@127.0.0.1:9/fixture',JORO_DEPLOY_MIGRATIONS:'false',MAINTENANCE_MODE:'false',NEXTAUTH_SECRET:'local-carousel-fixture',NEXTAUTH_URL:base,JORO_LIVE_CHAT:'false',JORO_NEWSLETTER:'false',JORO_HOMEPAGE_PROMOTIONS:'false'},stdio:['ignore','pipe','pipe','ipc']});
let log='',browser,lastPage;child.stdout.on('data',d=>log+=d);child.stderr.on('data',d=>log+=d);
const waitSlide=(page,n)=>page.waitForFunction(n=>{const card=document.querySelector('[data-hero-active]'),slide=card?.querySelector('[aria-roledescription="slide"][aria-hidden="false"]');return card?.getAttribute('data-hero-active')===String(n)&&card.getBoundingClientRect().width>0&&getComputedStyle(slide).opacity==='1'&&slide.querySelector('img')?.naturalWidth>0;},n,{timeout:8000});
try {
  for(let i=0;!log.includes('Ready in');i++){if(i>450||child.exitCode!==null)throw Error('Local fixture did not start');await new Promise(r=>setTimeout(r,100));}
  browser=await chromium.launch({executablePath:['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync),headless:true});
  const html=await (await fetch(base)).text(),tags=(html.match(/<img\b[^>]*>/g)||[]).filter(tag=>/hero[123]\.png/.test(tag));assert.equal(tags.length,1);assert.ok(tags[0].includes('hero1.png'));assert.match(tags[0],/fetchPriority="high"/i);
  for(const width of [320,360,375,390,414,430,767,768,1024,1440,1920]){
    const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'no-preference'}),errors=[];lastPage=page;page.on('pageerror',e=>errors.push(e.message));await page.mouse.move(0,0);await page.goto(base,{waitUntil:'networkidle'});
    const hero=page.getByRole('region',{name:'JORO highlights'});await hero.waitFor({state:'visible'});await waitSlide(page,1);await page.evaluate(()=>document.fonts.ready);const initial=await hero.evaluate(element=>element.getBoundingClientRect().toJSON());assert.ok(initial.width>0&&initial.height>0);
    for(const n of [1,2,3]){
      await waitSlide(page,n);const selected=hero.locator('[aria-roledescription="slide"][aria-hidden="false"]');
      await page.waitForFunction(expected=>document.querySelector('[aria-roledescription="slide"][aria-hidden="false"] h1')?.innerText===expected,headings[n-1]);
      if(width<768&&n===1)assert.equal(await selected.locator('p').isVisible(),false);else assert.equal(await selected.locator('p').innerText(),descriptions[n-1]);assert.deepEqual(await selected.locator('a,button').allTextContents(),labels[n-1]);assert.ok((await selected.locator('img').getAttribute('src')).includes(`hero${n}.png`));
      assert.equal(await hero.getByRole('heading',{level:1}).count(),1);assert.equal(await hero.getByRole('button',{name:/slide/i}).count(),0);assert.equal(await hero.locator('[aria-label="Choose a slide"],[aria-current],[role="progressbar"]').count(),0);
      const geometry=await hero.evaluate(element=>{const card=element.querySelector('[data-hero-active]'),slide=card.querySelector('[aria-hidden="false"]'),img=slide.querySelector('img'),photo=img.parentElement,copy=slide.querySelector('h1').parentElement,rect=element.getBoundingClientRect(),p=photo.getBoundingClientRect(),c=copy.getBoundingClientRect();const square=node=>{const s=getComputedStyle(node);return s.borderTopLeftRadius==='0px'&&s.borderTopRightRadius==='0px'&&s.borderBottomLeftRadius==='0px'&&s.borderBottomRightRadius==='0px'&&s.boxShadow==='none'&&s.borderTopWidth==='0px'&&s.borderBottomWidth==='0px';};return{left:rect.left,right:rect.right,width:document.documentElement.clientWidth,height:rect.height,square:[card,photo,img].every(square),stageBottom:element.querySelector('[aria-live]').getBoundingClientRect().bottom,heroBottom:rect.bottom,copyRight:c.right,copyBottom:c.bottom,copyBackground:getComputedStyle(copy).backgroundColor,photoTop:p.top,photoWidth:p.width,photoHeight:p.height,photoPosition:getComputedStyle(photo).position,photoMask:getComputedStyle(photo).maskImage,imageFit:getComputedStyle(img).objectFit,headingColor:getComputedStyle(slide.querySelector('h1')).color};});
      assert.equal(geometry.left,0);assert.equal(geometry.right,geometry.width);assert.equal(geometry.square,true);assert.ok(Math.abs(geometry.stageBottom-geometry.heroBottom)<1);assert.equal(geometry.height,initial.height);assert.equal(geometry.imageFit,'cover');
      if(width<768){assert.equal(geometry.copyBackground,'rgba(0, 0, 0, 0)');assert.equal(geometry.photoPosition,'absolute');assert.notEqual(geometry.photoMask,'none');assert.equal(geometry.headingColor,'rgb(0, 90, 60)');assert.ok(geometry.height<=620);}else if(width<1024)assert.ok(geometry.copyBottom<=geometry.photoTop+1);else{assert.ok(geometry.copyRight<=geometry.width*.36);assert.ok(Math.abs(geometry.photoWidth/geometry.photoHeight-3)<.01);}
      if(width>=768 && width!==1920){const baseline=JSON.parse(fs.readFileSync(`.release-prep/incremental-mobile-hero-before-${width}.json`));assert.ok(Math.abs(initial.height-baseline.hero.height)<1);assert.equal(initial.x,baseline.hero.x);assert.equal(initial.width,baseline.hero.width);}
      if(width===1920){const baseline=await sharp('.release-prep/hero-full-width-1920-slide-1.png').metadata();assert.equal(initial.width,baseline.width);assert.equal(Math.round(initial.height),baseline.height);}
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth),false);
      for(const link of await selected.locator('a').all()){const label=await link.innerText();assert.equal(await link.getAttribute('href'),label.startsWith('Sell')?'/sell':'/products');}
      if(width>=768 && n===1)await page.screenshot({path:`.release-prep/mobile-hero-final-full-${width}.png`,fullPage:true});
      await hero.screenshot({path:`.release-prep/hero-mobile-signature-${width}-slide-${n}.png`});
    }
    if(width===320){await waitSlide(page,1);await page.waitForTimeout(500);assert.equal(await hero.locator('[data-hero-active]').getAttribute('data-hero-active'),'1');}
    if(width===390){await waitSlide(page,1);await hero.getByRole('button',{name:'Request a Post',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Post a Want',exact:true});await dialog.waitFor();await dialog.getByRole('button',{name:'Close Post a Want',exact:true}).click();await dialog.waitFor({state:'detached'});}
    if(width<768){const homeNav=page.getByRole('link',{name:'Home',exact:true}).filter({visible:true});assert.ok(await homeNav.count()>0);}
    assert.deepEqual(errors,[]);console.log(`PASS ${width}px: three paired slides, continuous mobile composition or unchanged 768px+ bounds, automatic rotation, correct CTAs, stable height, no controls/overflow/JS errors`);await page.close();
  }
  const page=await browser.newPage({viewport:{width:390,height:1000},reducedMotion:'reduce'});lastPage=page;await page.goto(base,{waitUntil:'networkidle'});await page.waitForTimeout(5500);assert.equal(await page.locator('[data-hero-active]').getAttribute('data-hero-active'),'1');assert.equal(await page.locator('[data-hero-active]').getAttribute('data-hero-running'),'false');assert.equal(await page.getByRole('region',{name:'JORO highlights'}).locator('img').count(),1);await page.close();
  assert.deepEqual(hashImages(),hashes);await new Promise((resolve,reject)=>{child.once('message',result=>{try{assert.equal(result.blockedWrites,0);resolve();}catch(error){reject(error);}});child.send({type:'seo-fixture'});});console.log('PASS wraparound without duplicate advance, reduced-motion static first slide, unchanged supplied PNGs and zero DB writes.');
}catch(error){if(lastPage&&!lastPage.isClosed())await lastPage.screenshot({path:'.release-prep/hero-full-width-failure.png'});throw error;}finally{await browser?.close();if(child.exitCode===null){const exited=new Promise(r=>child.once('exit',r));child.kill();await exited;}}
