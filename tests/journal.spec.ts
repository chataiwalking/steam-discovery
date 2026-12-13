import { test, expect, type Page } from '@playwright/test';

function action(page:Page,name:string){return page.getByRole('button',{name,exact:true});}

async function openLight(page:Page, age:string) {
  await page.goto('./#/lesson/light?age='+age);
  await expect(page.locator('[data-scene-ready="light"] canvas')).toBeVisible({timeout:45000});
  await expect(action(page,'我来试试看')).toBeInViewport();
}

test('returning to the demonstration keeps the same photos until the lesson is left',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await openLight(page,'4-5');
  await action(page,'我来试试看').click();
  for(const name of ['红灯','绿灯']) {
    await action(page,name).click();
    await action(page,'拍下这一刻').click();
    await expect(action(page,'看观察照片')).toContainText(name==='红灯'?'1/2':'2/2');
  }
  const pictures=page.locator('dialog[open] figure img');
  await expect(pictures).toHaveCount(2);
  const pair=await pictures.evaluateAll(imgs=>imgs.map(img=>img.getAttribute('src')));
  expect(pair[0]).not.toBe(pair[1]);
  await action(page,'关闭观察照片').click();
  await page.locator('.lesson-stepper button').first().click();
  await expect(action(page,'拍下这一刻')).toHaveCount(0);
  await action(page,'我来试试看').click();
  await action(page,'看观察照片').click();
  await expect(pictures).toHaveCount(2);
  expect(await pictures.evaluateAll(imgs=>imgs.map(img=>img.getAttribute('src')))).toEqual(pair);
  const file=page.waitForEvent('download');
  await action(page,'保存观察单').click();
  const download=await file;
  expect(download.suggestedFilename()).toBe('科学观察单-彩光画室.png');
  expect(await download.failure()).toBeNull();
  await action(page,'关闭观察照片').click();
  await page.getByRole('link',{name:'回到小岛'}).click();
  await page.goBack();
  await action(page,'我来试试看').click();
  await expect(action(page,'拍下这一刻')).toBeVisible();
  await expect(action(page,'看观察照片')).toHaveCount(0);
});

test('two tabs collect independently and Back returns to the filtered book',async({page,context})=>{
  const older=await context.newPage();
  await openLight(page,'2-3');
  await openLight(older,'6-8');
  for(const tab of [page,older]){
    await tab.bringToFront();
    await action(tab,'我来试试看').click();
    await action(tab,'红灯').click();
    await action(tab,'去发现小规律').click();
    for(const name of ['红灯','绿灯','蓝灯'])await action(tab,name).click();
    await action(tab,'收下这颗发现星').click();
    await expect(tab.getByRole('dialog',{name:'探索完成'})).toBeVisible();
  }
  await older.close();
  await page.bringToFront();
  await page.goto('./#/discoveries');
  const book=page.getByRole('dialog',{name:'我的发现收藏'});
  await expect(book.locator('.book-age button').first()).toContainText('1 颗');
  await expect(book.locator('.book-age button').last()).toContainText('1 颗');
  await book.locator('.book-age button').first().click();
  await action(page,'只看点亮的').click();
  await book.locator('.book-list>button').first().click();
  await expect(page.locator('main.lesson-page')).toHaveAttribute('data-age','2-3');
  await page.goBack();
  await expect(book).toBeVisible();
  await expect(action(page,'看全部课程')).toHaveAttribute('aria-pressed','true');
  await expect(book.locator('.book-list>button')).toHaveCount(1);
});

test('pausing while the narration manifest loads keeps the speaker and animation together',async({page})=>{
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/audio/manifest.json',async route=>{await gate;await route.continue();});
  await openLight(page,'4-5');
  const first=page.waitForRequest('**/audio/manifest.json');
  await action(page,'听讲解').click();
  await first;
  await action(page,'暂停动画').click();
  const loaded=page.waitForResponse('**/audio/manifest.json');
  release();
  await loaded;
  await expect(action(page,'继续讲解')).toBeVisible();
  await action(page,'继续动画').click();
  await expect(action(page,'暂停讲解')).toBeVisible();
  await expect(action(page,'暂停动画')).toBeVisible();
});
