import {test,expect} from '@playwright/test';
test.use({viewport:{width:320,height:720}});
test('homepage and keyboard focus',async({page})=>{await page.goto('/Devaportfolio/',{waitUntil:'domcontentloaded'});await expect(page.getByRole('heading',{level:1})).toBeVisible();await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();});
test('work navigation and mobile overflow',async({page})=>{await page.goto('/Devaportfolio/',{waitUntil:'domcontentloaded'});await page.getByRole('link',{name:'Work',exact:true}).click();await expect(page).toHaveURL(/#work$/);await expect(page.locator('#work')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();});
