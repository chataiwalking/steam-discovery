import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

// Capture real controls and an actual paused frame, without labels or toolbars.
const base = (process.env.E2E_BASE_URL || 'http://127.0.0.1:5173/').replace(/\/?$/, '/');
const out = process.env.SCENE_AUDIT_OUTPUT || 'output/playwright/scene-covers';
const previews = process.env.PREVIEW_OUTPUT || 'public/previews';
const only = process.env.PREVIEW_ONLY?.split(',').filter(Boolean) || process.argv.slice(2);
const lessons = JSON.parse(await readFile('src/content/lessons.json','utf8')).filter(l => !only.length || only.includes(l.id));
const experiments = new Map(JSON.parse(await readFile('src/content/experiments.json','utf8')).map(e => [e.id,e]));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
await mkdir(out+'/results',{recursive:true}); await mkdir(previews,{recursive:true});
assert.ok(lessons.length && only.every(id=>lessons.some(l=>l.id===id)), "No matching lesson or unknown PREVIEW_ONLY id");
const browser = await chromium.launch({channel:process.env.E2E_BROWSER_CHANNEL || 'chrome',headless:true});
const queue = [...lessons], failures = [];
const hashClip = async (viewport) => sha(await viewport.screenshot());
async function exercise(lesson) {
  const page = await browser.newPage({viewport:{width:1400,height:1050},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.setDefaultTimeout(30000);
  try {
    await page.goto(base+'#/lesson/'+lesson.id+'?age=4-5',{waitUntil:'domcontentloaded'});
    await page.locator('[data-scene-ready="'+lesson.id+'"]').waitFor({timeout:45000});
    const viewport=page.locator('.scene-viewport'), button=(name)=>page.getByRole('button',{name,exact:true});
    await page.addStyleTag({content:'.snapshot-tools,[data-scene-overlays]{visibility:hidden!important}'});
    await button('我来试试看').click();
    await button('暂停动画').click();
    const before=await hashClip(viewport);
    await button('继续动画').click();
    const exp=experiments.get(lesson.id);
    if(exp) {
      const slider=page.getByRole('slider',{name:exp.parameterLabel,exact:true});
      await slider.focus();await slider.press('Home');for(let i=exp.min;i<exp.targetValue;i++)await slider.press('ArrowRight');
      await page.locator('.experiment-options button').nth(exp.targetOption).click();
      await button(exp.actionLabel).click();
    } else {
      const controls={
        'day-night':['转动地球'], 'water-cycle':['↓ 降雨'],gears:['启动齿轮'],
        bridge:['桥面','桥墩','让小车过桥'],light:['红灯','绿灯','蓝灯'],shapes:['添加小球','添加小球']
      };
      for(const name of controls[lesson.id]){
        if(lesson.id==='water-cycle')await page.getByRole('button',{name:/降雨/}).click();
        else await button(name).click();
      }
    }
    const moments = {catapult:835,'day-night':580,'water-cycle':1070,bridge:2350,gears:850,shapes:520,light:530,'railway-history':1250,'plant-growth':2020,'woodblock-printing':1720,'paper-making':1840,'ancient-pottery':2010,'animal-habitats':2180,'suspension-bridge':1810,'color-wheel':1600,'tower-balance':1790,volcano:1570};
    // The readout is the object of observation. Capture it after a completed
    // run even on a slow device, instead of photographing a partial stack.
    const finalReadout = ['moon-phases', 'area-tiles', 'arch', 'measurement', 'volume-blocks', 'addition', 'archaeology-layers',
      'seasons', 'robot-path', 'balance-scale', 'subtraction', 'number-line'];
    if(finalReadout.includes(lesson.id)) {
      await page.getByText(/已完成 1 次观察/).waitFor({timeout:35000});
    } else {
      await page.waitForTimeout(moments[lesson.id]??1350);
    }
    await button('暂停动画').click();await viewport.scrollIntoViewIfNeeded();
    await page.waitForTimeout(180);
    const image=await viewport.screenshot();const after=sha(image);
    assert.notEqual(before,after,'action did not change rendered view');
    await page.waitForTimeout(220);
    assert.equal(after,await hashClip(viewport),'scene moved while paused');
    assert.equal(await viewport.locator('canvas').evaluate(c=>c.getContext('webgl2').getError()),0,'WebGL error');
    await button('继续动画').click();
    if(exp)await page.getByText(/已完成 1 次观察/).waitFor({timeout:35000});
    if(lesson.id==='bridge')await button('让小车过桥').waitFor({timeout:30000});
    assert.deepEqual(errors,[]);
    await writeFile(previews+'/'+lesson.id+'.png',image);
    await writeFile(out+'/results/'+lesson.id+'.json',JSON.stringify({id:lesson.id,title:lesson.title,subject:lesson.subject,ready:true,action:exp?.actionLabel || 'primary interaction',pausedStable:true,before,preview:after,errors}));
    console.log('PASS',lesson.id);
  }finally{await page.close();}
}
try{
 await Promise.all(Array.from({length:Math.min(3, Math.max(1, Number.parseInt(process.env.AUDIT_WORKERS,10)||1))},async()=>{
  while(queue.length) {const l=queue.shift();
   try{await exercise(l);}catch(e){failures.push(l.id);console.error('FAIL',l.id,String(e.message).slice(0,350));}
  }
 }));
}finally{await browser.close();}
if(failures.length){console.error('RETRY',failures.join(' '));process.exitCode=1;}
