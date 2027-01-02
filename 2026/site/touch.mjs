// Real multitouch input in Chrome. WebKit also exercises the single-pointer
// path, accessible controls, and the same camera through the built Wasm.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const {chromium, webkit} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const local = process.argv.includes('--local-worker');
const base = local ? 'http://127.0.0.1:8787/2026/' : new URL('../.blood/site/public/', import.meta.url);
const useWebKit = process.argv.includes('--webkit');
const browser = useWebKit ? await webkit.launch() : await chromium.launch({channel:'chrome'});
const errors = [];

async function pinch(page, session, box) {
  const x = Math.round(box.x+box.width/2), y = Math.round(box.y+box.height/2);
  const left = {id:1,x:x-32,y}, right = {id:2,x:x+32,y};
  const send = (type,...touchPoints) => session.send('Input.dispatchTouchEvent',{type,touchPoints});
  const depth = async value => page.waitForFunction(v=>document.querySelector('#depth').textContent==='Depth '+v,value);
  // Doubling the separation should double magnification. A level spans
  // nineteen rooms, so this is a fractional change rather than one tap.
  const expected = Math.log(2)/Math.log(19);
  await send('touchStart',left,right);
  const wide = [{...left,x:x-64},{...right,x:x+64}];
  await send('touchMove',...wide);
  await depth(expected.toFixed(2));
  assert.equal(await page.evaluate(()=>visualViewport.scale),1);
  await send('touchEnd',wide[0]);
  await send('touchMove',{...wide[1],x:x+40});
  await send('touchEnd');
  await depth(expected.toFixed(2));
  assert.equal(await page.locator('#follow').getAttribute('aria-pressed'),'false');

  // Contract, cancel both contacts, then tap with a little finger jitter.
  await send('touchStart',...wide);
  await send('touchMove',left,right);
  await depth('0.00');
  await send('touchCancel');
  await send('touchStart',left);
  await send('touchMove',{...left,x:left.x+3});
  await send('touchEnd');
  await depth('1.00');
  await send('touchStart',left,right);
  await send('touchMove',...wide);
  await depth((1+expected).toFixed(2));
  await send('touchEnd');
  await page.waitForTimeout(160);
  assert.equal(await page.locator('#depth').textContent(),'Depth '+(1+expected).toFixed(2));
  assert.equal(await page.locator('#position').textContent(),'0');
}

// Exercise touch hit testing on the page the apps open from. The action
// below each print opens the project, while the day link opens its essay.
async function reading(page, session) {
  await page.goto(new URL(local ? './' : 'index.html',base).href);
  await page.tap('header a[href="#playroom"]');
  const title = page.locator('#playroom li').nth(2);
  await title.scrollIntoViewIfNeeded();
  const action = await title.locator('span').boundingBox();
  await page.touchscreen.tap(action.x+action.width/2,action.y+action.height/2);
  await page.waitForURL('**#try-03');
  const grid = page.locator('.plots');
  const trees = grid.locator('[aria-pressed=true]');
  assert.equal(await trees.count(),9);
  if (session) {
    // Default vertical drag scrolls the essay without editing. The same
    // gesture paints a stroke after explicit opt-in, undone in a single tap.
    async function swipe() {
      await grid.evaluate(el=>el.scrollIntoView({block:'center'}));
      const box = await grid.boundingBox();
      const x = box.x+box.width/18;
      const send = (type, y) => session.send('Input.dispatchTouchEvent',
        {type,touchPoints:y ? [{x,y}] : []});
      await send('touchStart',box.y+box.height*.86);
      for (let i=1;i<=7;i++) await send('touchMove',box.y+box.height*(.86-i*.09));
      await send('touchEnd');
    }
    await swipe();
    assert.equal(await trees.count(),9);
    await page.tap('.grove .paint');
    await swipe();
    assert(await trees.count()>9);
    await page.tap('.grove .undo');
    assert.equal(await trees.count(),9);
  }
  await page.tap('header a[href="#playroom"]');
  await page.tap('#playroom a[href="#day-12"]');
  for (const visit of await page.locator('.ledger button').all()) {
    await visit.tap();
    assert.equal(await visit.getAttribute('aria-pressed'),'true');
  }
  const pair = page.locator('.pairs button').last();
  await pair.tap();
  assert.equal(await page.locator('.doorways polyline').getAttribute('points'), await pair.getAttribute('data-points'));
}

try {
  const page = await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  page.setDefaultTimeout(7000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(new URL('workshop.html',base).href);
  await page.waitForFunction(()=>document.querySelector('#position').textContent==='0');
  const session = useWebKit ? null : await page.context().newCDPSession(page);
  for (const [width,height] of [[390,844],[844,390],[568,320],[320,568],[375,667],[768,1024]]) {
    await page.setViewportSize({width,height});
    await page.waitForFunction(w=>innerWidth===w,width);
    const v = await page.locator('#viewport').boundingBox();
    const nav = await page.locator('nav').boundingBox();
    assert(nav.y+nav.height<=height+1, JSON.stringify({width,height,nav}));
    assert(Math.abs(v.width-v.height)<1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if (session) await pinch(page,session,v);
    else {
      await page.tap('#viewport');
      await page.waitForFunction(()=>document.querySelector('#depth').textContent==='Depth 1.00');
    }
    await page.tap('#help');
    await page.tap('#restart');
    await page.waitForFunction(()=>document.querySelector('#depth').textContent==='Depth 0.00');
    await page.tap('[aria-label="Zoom in one level"]');
    await page.waitForFunction(()=>document.querySelector('#depth').textContent==='Depth 1.00');
    await page.tap('[aria-label="Zoom out one level"]');
    await page.waitForFunction(()=>document.querySelector('#depth').textContent==='Depth 0.00');
    console.log(width,height,'workshop passed');
  }
  for (const [width,height] of [[390,844],[568,320]]) {
    await page.setViewportSize({width,height});
    await reading(page,session);
    console.log(width,height,'reading passed');
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
