import { type Locator, type Page } from '@playwright/test';

export { test, type LumeTestOptions } from './fixtures';
export { LumeTestUtility, type AccessibilityConfig } from './lume-test-utility';

export async function moveMouseToElementCenter(page: Page, locator: Locator) {
    const box = await locator.boundingBox();
    if (!box) {
        throw new Error('Cannot move mouse to element with no bounding box');
    }

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
}

export async function setSurfaceTheme(page: Page, backgroundColor: string) {
    await page.evaluate(bg => {
        document.documentElement.style.backgroundColor = bg;
        document.body.style.backgroundColor = bg;
    }, backgroundColor);
}
