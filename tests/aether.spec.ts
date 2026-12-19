import {test,expect} from '@playwright/test';
test('motion controls and project presentation',async({page})=>{
 await page.goto('/Devaportfolio/');
 await expect(page.locator('.product-visual')).toHaveCount(4);
 await expect(page.locator('.product-visual img')).toHaveCount(2);
 await expect(page.locator('.product-visual.agentready')).toContainText('CONCEPT ART');
 await page.getByRole('button',{name:'Rotate sculpture'}).click();
 await expect(page.locator('.lab-object')).toHaveCSS('--turn','45deg');
 const stage=page.locator('[data-quantum]');
 await expect(stage).toBeVisible();
 const pause=page.getByRole('button',{name:'Pause geometry'});
 await expect.poll(async()=>await stage.evaluate(e=>e.classList.contains('ready'))||await pause.isDisabled()).toBeTruthy();
 if(await pause.isEnabled()){await pause.click();await expect(page.getByRole('button',{name:'Resume geometry'})).toHaveAttribute('aria-pressed','true');await page.getByRole('button',{name:'Resume geometry'}).click();}
});
test('reduced motion disables cursor tracking and cinematic pinning',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/Devaportfolio/');
 await page.mouse.move(100,100);
 await expect(page.locator('.aether-cursor')).toBeHidden();
 await expect(page.locator('.pin-spacer')).toHaveCount(0);
 await expect(page.locator('h1')).toBeVisible();
});
test('mobile product layout remains within viewport',async({page})=>{
 await page.setViewportSize({width:320,height:800});
 await page.goto('/Devaportfolio/');
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
 for(const item of await page.locator('.product-visual').all()){const box=await item.boundingBox();expect(box).not.toBeNull();expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(321);}
});
