// Built application, write-blocking fixtures only. Never connects to a database.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const socket=net.createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
const base=`http://127.0.0.1:${port}`,root=process.cwd();
const child=spawn(process.execPath,['--require',path.join(root,'scripts/fixtures/seo-prisma.cjs'),path.join(root,'node_modules/next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(port)],{env:{...process.env,NODE_ENV:'production',DATABASE_URL:'mysql://fixture:fixture@127.0.0.1:9/fixture',JORO_DEPLOY_MIGRATIONS:'false',JORO_FIXTURE_DESCRIPTION_CASES:'true',JORO_HOMEPAGE_PROMOTIONS:'true',JORO_FIXTURE_CAMPAIGNS:'true',JORO_LIVE_CHAT:'false',JORO_NEWSLETTER:'false',NEXTAUTH_SECRET:'local-seo-fixture-not-production',NEXTAUTH_URL:base,MAINTENANCE_MODE:'false'},stdio:['ignore','pipe','pipe','ipc']});
let log='',browser;child.stdout.on('data',d=>log+=d);child.stderr.on('data',d=>log+=d);
try {
  for(let i=0;!log.includes('Ready in');i++){if(i>450||child.exitCode!==null)throw Error('Read-only fixture failed to start');await new Promise(r=>setTimeout(r,100));}
  browser=await chromium.launch({executablePath:['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync),headless:true});
  for(const width of [390,1440]){
    const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base,{waitUntil:'networkidle'});
    assert.equal(await page.locator('img:not([alt])').count(),0);
    assert.ok(await page.locator('img[alt="JORO.pk"]').count()>0);
    assert.equal(await page.locator('img[alt="Fixture product collection"]').count(),1);
    assert.ok(await page.locator('.joro-v4-hero [aria-hidden="true"] img[alt=""]').count()>0);
    const cardImages=await page.locator('[data-product-card] img').evaluateAll(images=>images.map(image=>image.getAttribute('alt')));
    assert.ok(cardImages.length>0);assert.ok(cardImages.every(alt=>alt&&alt.trim()));
    for(const number of [1,2,3]){
      const route=`/products/fixture-phone-${number}`;
      const response=await page.goto(base+route,{waitUntil:'networkidle'});assert.equal(response.status(),200);
      // Assert in server-delivered HTML as well as the hydrated DOM.
      const html=await response.text();assert.match(html,/<meta name="description" content="[^"]+"/);
      const summary=await page.locator('meta[name="description"]').getAttribute('content');
      assert.equal(await page.locator('meta[property="og:description"]').getAttribute('content'),summary);
      assert.equal(await page.locator('meta[name="twitter:description"]').getAttribute('content'),summary);
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://joro.pk'+route);
      if(number===1){assert.ok(Array.from(summary).length>=140&&Array.from(summary).length<=155);assert.ok(summary.startsWith('Vendor-provided cotton shirts'));assert.ok(!summary.includes('<p>'));}
      if(number===2)assert.equal(summary,'Vendor short description.');
      if(number===3)assert.equal(summary,'Fixture phone 3 — Phones');
      const schemas=(await page.locator('script[type="application/ld+json"]').allTextContents()).map(text=>JSON.parse(text));
      const product=schemas.find(node=>node['@type']==='Product');assert.equal(product.name,`Fixture phone ${number}`);assert.equal(product.url,'https://joro.pk'+route);assert.equal(product.offers.price,1200.5+number-1);
      for(const field of ['brand','gtin','gtin13','review','aggregateRating'])assert.equal(field in product,false);
      if(number===1){assert.ok(product.description.endsWith('Vendor content remains intact.'));assert.ok(product.description.length>155);assert.equal(product.offers.availability,'https://schema.org/OutOfStock');assert.equal(product.image.length,2);assert.ok(await page.locator('img[alt="Fixture phone 1"]').count()>0);await page.getByRole('button',{name:'Show Fixture phone 1, image 2',exact:true}).click();}
      assert.equal(await page.locator('img:not([alt])').count(),0);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    }
    assert.deepEqual(errors,[]);console.log(`PASS ${width}px: server/DOM descriptions, whole-word bounds, truthful short/fallback copy, image alt/labels, decorative images, JSON-LD and canonicals preserved; no JS errors/overflow`);await page.close();
  }
  await new Promise((resolve,reject)=>{child.once('message',result=>{try{assert.equal(result.blockedWrites,0);resolve();}catch(error){reject(error);}});child.send({type:'seo-fixture'});});
  console.log('PASS: zero attempted database writes; fixtures only, no vendor records or image files modified.');
}finally{await browser?.close();if(child.exitCode===null){const exited=new Promise(r=>child.once('exit',r));child.kill();await exited;}}
