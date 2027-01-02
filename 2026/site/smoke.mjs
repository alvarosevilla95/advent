// Optional Chrome and WebKit integration test for the finished local edition.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { inventory } from './day01/chapter.mjs';

const {chromium, webkit} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const browser = process.argv.includes('--webkit') ? await webkit.launch() : await chromium.launch({channel:'chrome'});
const failures = [];
const base = process.argv.includes('--local-worker') ? 'http://127.0.0.1:8787/2026/' :
  new URL('../.blood/site/public/index.html',import.meta.url).href;

async function navigate(page, hash) {
  await page.evaluate(id => {location.hash = id}, hash);
  await page.locator('#'+hash).waitFor({state:'visible'});
}

async function layout(page) {
  for (const id of ['cover','playroom','run',...Array.from({length:12},(_,i)=>'day-'+String(i+1).padStart(2,'0'))]) {
    await navigate(page,id);
    const overflow = await page.evaluate(() => {
      document.querySelectorAll('details').forEach(d=>d.open=true);
      const items = document.querySelectorAll('header, h1, h2, p, pre, .rule, figcaption, .essay, .page, .ticket, .launch, .controls');
      return [...items].filter(el=>el.clientWidth && el.scrollWidth > el.clientWidth+2)
        .map(el=>[el.tagName,el.className,el.textContent.trim().slice(0,24),el.scrollWidth-el.clientWidth]);
    });
    if (overflow.length) failures.push([page.viewportSize().width,id,overflow]);
  }
}

async function trains(page) {
  await navigate(page,'day-01');
  for(const name of ['ties','express']) {
    const reel=page.locator('[data-reel="'+name+'"]');
    const actual = await reel.evaluate(el=>{
      const slider=el.querySelector('input');
      return Array.from({length:Number(slider.max)+1},(_,i)=>{
        slider.value=i;
        slider.dispatchEvent(new Event('input'));
        return [...el.querySelectorAll('.ranking')].map(b=>({
          heading:b.firstElementChild.textContent,
          rows:[...b.querySelectorAll('.entry')].map(row=>row.lastElementChild.textContent ?
            [row.firstElementChild.textContent,Number(row.lastElementChild.textContent)] : null),
          answer:b.lastElementChild.querySelector('b').textContent
        }));
      });
    });
    assert.deepEqual(actual,inventory(name).map(({boards})=>boards.map((board,i)=>({
      heading:i?'Least common':'Most common',...board
    }))));
    await reel.locator('.reset').click();
    await reel.locator('.play').click();
    if(name==='express') await reel.locator('.play').click();
    else assert.match(await reel.innerText(),/83883906/);
  }
}

async function interactions(page) {
  await navigate(page,'playroom');
  for(const i of ['01','02','03','06','10']) {
    await page.locator('#playroom a[href="#try-'+i+'"]').click();
    assert(await page.locator('#try-'+i).isVisible());
    await page.locator('header a[href="#playroom"]').click();
  }
  await trains(page);
  await navigate(page,'day-02');
  await page.locator('.farm input').press('End');
  assert.deepEqual(await page.locator('.farm .steps').allTextContents(),['16 steps','32 steps']);
  await navigate(page,'day-03');
  await page.locator('.grove .rays').click();
  await page.locator('.plots button').first().press('Space');
  await page.locator('.grove .undo').click();
  assert.match(await page.locator('.grove .tally').textContent(),/9 trees/);
  await navigate(page,'day-05');
  await page.locator('#d05-recipe button').nth(1).click();
  assert.match(await page.locator('#d05-recipe figcaption').textContent(),/0007/);
  await navigate(page,'day-10');
  for (const key of 'RDRD') await page.locator('[data-key="'+key+'"]').click();
  assert.match(await page.locator('.radio figcaption').textContent(),/Both home/);
  await page.locator('.screening button').click();
  await page.waitForFunction(()=>{const v=document.querySelector('#day-10 video');return v.readyState>=2 && Math.abs(v.currentTime-7.6)<.1});
  await navigate(page,'day-06');
  await page.locator('#day-06 video').evaluate(async v=>{v.muted=true;await v.play();v.pause()});
  await navigate(page,'day-12');
  await page.locator('#next-tile').click();
  assert.match(await page.locator('.walk figcaption').textContent(),/7 − 7 = 0/);
  const popup=page.waitForEvent('popup');
  await page.locator('.music a').click();
  const workshop=await popup;
  try {
    await workshop.waitForFunction(()=>document.querySelector('#position')?.textContent==='0');
    assert.match(await workshop.locator('dialog').textContent(),/Real input/);
  } finally {await workshop.close()}
  await navigate(page,'run');
  await page.locator('#step').press('Home');
  for(let i=0;i<10;i++) await page.locator('#step').press('ArrowRight');
  assert.equal(await page.locator('#counter').textContent(),'826.583');
}

async function workshop(page, frame, day) {
  const touch = await page.evaluate(()=>matchMedia('(pointer:coarse)').matches);
  const press = locator => touch ? locator.tap() : locator.click();
  await press(frame.locator('#guide'));
  const dialog = frame.locator('dialog');
  assert(await dialog.isVisible());
  if (touch) await press(dialog.locator('button'));
  else await page.keyboard.press('Escape');
  assert(!await dialog.isVisible());
  await press(frame.locator('h1'));
  if (day==='04') {
    assert.equal(await frame.locator('#printed').textContent(),'rrbrrrb');
    assert.equal(await frame.locator('#cargo rect').count(),4);
    assert.equal(await frame.locator('.vista').evaluate(el=>el.classList.contains('paused')),touch);
    if (touch) await press(frame.locator('#plus'));
    else await page.keyboard.press('ArrowRight');
    assert.equal(await frame.locator('#period').inputValue(),'3');
    await press(frame.locator('#best'));
    assert.equal(await frame.locator('#period').inputValue(),'4');
    await frame.locator('#scan').fill('r?');
    assert.equal(await frame.locator('#cargo rect').count(),1);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await frame.locator('#scan').evaluate(el=>el.selectionStart),1);
  }
  if (day==='05') {
    const display = frame.locator('.display');
    assert.equal(await display.textContent(),'0000');
    if (touch) await press(frame.locator('.step-btn'));
    else await page.keyboard.press('ArrowRight');
    assert.equal(await display.textContent(),'0009');
    await press(frame.locator('.back'));
    assert.equal(await display.textContent(),'0000');
    await press(frame.locator('.switch'));
    assert.equal(await frame.locator('.switch').textContent(),'Original keys');
  }
  if (day==='07') {
    await frame.locator('#mode').waitFor({state:'visible'});
    if (touch) await press(frame.locator('#next'));
    else await page.keyboard.press('ArrowRight');
    assert.equal(await frame.locator('#readout').textContent(),'2 / 96');
    if (touch) {
      const map = await frame.locator('.map').boundingBox();
      const play = await frame.locator('#play').boundingBox();
      assert(play.y >= map.y+map.height && play.y < map.y+map.height+80);
    }
    await frame.locator('#source').selectOption({index:1});
    await press(frame.locator('#wire'));
    assert.equal(await frame.locator('#wire').getAttribute('aria-pressed'),'true');
  }
  if (day==='08') {
    await press(frame.locator('#letters button').nth(1));
    assert.match(await frame.locator('#summary').textContent(),/Letter 2/);
    await press(frame.locator('nav button').last());
    assert(await frame.locator('#levels .active').count() > 1);
  }
  if (day==='09') {
    const first = frame.locator('#board button').first();
    await press(first);
    assert.equal(await frame.locator('#turns').textContent(),'1');
    await press(frame.locator('#reset'));
    assert.equal(await frame.locator('#turns').textContent(),'0');
    assert(await frame.locator('#board .lit').count() > 0);
  }
  if (day==='11') {
    assert.equal(await frame.locator('#rank').textContent(),'2');
    await press(frame.locator('#start'));
    assert.equal(await frame.locator('#cut').inputValue(),'13');
    assert.equal(await frame.locator('#lines [aria-pressed=true]').textContent(),'06');
  }
}

async function applications(page) {
  for (const day of ['04','05','07','08','09','11']) {
    await navigate(page,'day-'+day);
    const section=page.locator('#day-'+day+' .showcase');
    await section.locator('button').click();
    const frame=page.frameLocator('iframe');
    await workshop(page, frame, day);
    // Changing the route may add several rows. Wait for the child's
    // ResizeObserver message to reach the parent before checking overflow.
    const child = await page.locator('iframe').elementHandle().then(el=>el.contentFrame());
    await child.waitForFunction(()=>innerHeight>340 && Math.abs(document.body.offsetHeight+2-innerHeight)<=2);
    const size = await frame.locator('body').evaluate(el=>[innerWidth,el.scrollWidth,innerHeight,el.scrollHeight]);
    if (size[1]>size[0]+2 || size[3]>size[2]+5) failures.push([day,size]);
    await section.locator('button').click();
    assert.equal(await page.locator('iframe').count(),0);
  }
}

try {
  for (const [width,height] of [[1280,850],[390,844],[320,568],[728,850],[568,320],[844,390]]) {
    const phone = width<600 || height<500;
    const p=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone,reducedMotion:phone?'reduce':'no-preference'});
    p.setDefaultTimeout(5500);
    p.on('pageerror',e=>failures.push([width,p.url(),p.frames().map(f=>f.url()),e.message]));
    p.on('request',r=>{if(/^https?:/.test(r.url()) && !r.url().startsWith(base)) failures.push(r.url())});
    p.on('console',m=>{if(m.type()==='error' && /Content Security Policy/i.test(m.text())) failures.push(m.text().slice(0,140))});
    await p.goto(base);
    await p.evaluate(()=>document.fonts.ready);
    await layout(p);
    if(width===1280 || width===390) await interactions(p);
    await applications(p);
    await p.close();
    console.log(width, height, 'checked');
  }
  const reader=await browser.newPage({javaScriptEnabled:false,viewport:{width:375,height:810}});
  await reader.goto(new URL('../.blood/site/standalone/index.html',import.meta.url).href);
  assert.equal(await reader.locator('#stamps a').count(),12);
  for (const day of ['01','02','03','04','05','06','07','08','09','10','11','12']) {
    await reader.locator('#stamps a[href="#day-'+day+'"]').click();
    assert(await reader.locator('#day-'+day+' .essay .lead').isVisible());
    if (day==='08') {
      await reader.locator('.settings [value="3"]').check();
      assert(await reader.locator('.impression').nth(2).isVisible());
    }
    if (day==='09') {
      await reader.locator('.switches [value="line"]').check();
      assert(await reader.locator('.splice figcaption .line').isVisible());
    }
    await reader.locator('header a[href="#chapters"]').click();
  }
  await reader.close();
  console.log('Standalone reading edition checked with JavaScript off');
  assert.deepEqual(failures,[]);
} finally {await browser.close()}
