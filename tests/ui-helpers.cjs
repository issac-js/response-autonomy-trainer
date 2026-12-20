// Follow the visible compact practice exit before choosing the main navigation.
exports.navigate=async function(page,target){
 const back=page.locator('#practiceBack');
 if(await back.isVisible())await back.click();
 if(target==='home'&&await page.isVisible('#homeSpotlight'))return;
 if(target!=='home'&&await page.isVisible('#toolsToggle')&&!await page.isVisible('#toolList'))await page.click('#toolsToggle');
 await page.locator(`[data-nav="${target}"]`).click();
};
