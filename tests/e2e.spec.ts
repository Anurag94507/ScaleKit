import { expect, test, type Page } from 'playwright/test';

const routes = [
  '/',
  '/about/',
  '/contact/',
  '/project-planner/',
  '/services/',
  '/services/meta-ads/',
  '/services/web-development/',
  '/services/branding/',
  '/services/seo/',
  '/services/automation/',
  '/demos/',
  '/demos/medinova/',
  '/demos/aurevia/',
  '/demos/gyms/',
  '/demos/restaurants/',
  '/demos/salons/',
  '/demos/real-estate/',
  '/demos/ecommerce/'
];

async function closeWelcome(page: Page) {
  const close = page.locator('.v4-pop-close');
  if (await close.isVisible().catch(() => false)) {
    await close.click();
    await expect(page.locator('.v4-pop-dialog')).toHaveCount(0);
  }
}

test('homepage shows the compact hero, navigation and short sections', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/ScaleKit/i);
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toContainText('Build Better.');
  await expect(h1).toContainText('Grow Faster.');
  for (const label of ['Home', 'Services', 'Live Demos', 'About', 'Project Planner', 'Contact']) {
    await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label })).toBeVisible();
  }
  await expect(page.locator('.v4-nav-consult')).toBeVisible();
  await expect(page.getByRole('link', { name: /Explore Live Demos/i }).first()).toBeVisible();

  // The homepage is deliberately short: no full team grid, estimator or process.
  await expect(page.locator('#team')).toHaveCount(0);
  await expect(page.locator('.v4-principles')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /Featured/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /What we do/ })).toBeVisible();
});

test('welcome popup uses the real photo, asks for two fields and stays closed', async ({ page }) => {
  await page.goto('/');
  const dialog = page.getByRole('dialog', { name: /Hi, I'm Anurag/i });
  await expect(dialog).toBeVisible({ timeout: 20_000 });
  await expect(dialog.locator('.v4-pop-role')).toHaveText('Team Leader & Meta Ads Specialist');
  const photo = dialog.locator('.v4-pop-portrait img');
  expect(await photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(200);
  await expect(dialog.getByRole('button', { name: 'Request Callback' })).toBeVisible();
  await expect(dialog.getByLabel(/Email/)).toHaveCount(0);

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await page.waitForTimeout(2600);
  await expect(page.locator('.v4-pop-dialog')).toHaveCount(0);

  // The single dock reopens the one dialog.
  await page.locator('.v41-dock-main').click();
  await expect(page.locator('.v4-pop-dialog')).toHaveCount(1);
  await page.keyboard.press('Escape');
});

test('every main route opens directly and survives a refresh', async ({ page }) => {
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), `${route} status`).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    await page.reload();
    await expect(page.locator('h1').first()).toBeVisible();
  }
});

test('contact form infers context and validates two fields', async ({ page }) => {
  await page.goto('/contact/');
  await expect(page.getByRole('heading', { name: /Let's talk about/ })).toBeVisible();
  await page.getByRole('button', { name: 'Request Callback' }).click();
  await expect(page.getByText('Add your name.')).toBeVisible();
  await expect(page.getByText(/Add a number with 7 to 15 digits/)).toBeVisible();
  await page.getByPlaceholder('Your name').fill('Demo Visitor');
  await page.getByPlaceholder('+91').fill('9876543210');
  await expect(page.getByRole('button', { name: /Add email/ })).toBeVisible();
});

test('service page passes its own context to the form', async ({ page }) => {
  await page.goto('/demos/medinova/');
  await closeWelcome(page);
  const panel = page.locator('.demo-services');
  await panel.scrollIntoViewIfNeeded();
  await expect(panel.getByRole('heading', { name: /local patients find your store/i })).toBeVisible();
  await expect(panel.getByRole('button', { name: /Request a callback for this industry/i })).toBeVisible();
});

test('demo centre presents screenshots, service labs and a launch link', async ({ page }) => {
  await page.goto('/demos/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Seven worlds');
  const launch = page.getByRole('link', { name: /Launch live demo/i }).first();
  await expect(launch).toBeVisible();
  const images = page.locator('.v4-dc-flagship img, .v4-dc-card img');
  const count = await images.count();
  expect(count).toBeGreaterThanOrEqual(10);
  for (let index = 0; index < Math.min(count, 4); index += 1) {
    expect(await images.nth(index).evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(200);
  }

  const labs = page.locator('#service-labs');
  await labs.scrollIntoViewIfNeeded();
  await expect(page.getByRole('tab', { name: /Meta Ads/ })).toBeVisible();
  await expect(page.getByText(/Planning estimate only/i)).toBeVisible();

  await page.locator('.v4-dc-flagship').first().getByRole('link', { name: /Launch live demo/i }).click();
  await expect(page).toHaveURL(/\/demos\/medinova\/?$/);
  await expect(page.locator('.mn-hero')).toBeVisible();
});

test('MediNova storefront checkout creates an order in Pharmacy OS', async ({ page }) => {
  await page.goto('/demos/medinova/');
  await closeWelcome(page);
  await expect(page.locator('.mn-hero')).toBeVisible();

  await page.locator('.mn-product .mn-add').first().click();
  await expect(page.locator('.mn-cart-btn i')).toHaveText('1');
  await page.locator('.mn-cart-btn').click();
  await expect(page.getByRole('dialog', { name: 'Your bag' })).toBeVisible();
  await page.getByRole('button', { name: /Continue to checkout/i }).click();
  await page.getByPlaceholder('Demo customer').fill('Demo Test Customer');
  await page.getByPlaceholder('10-digit number').fill('9876543210');
  await page.getByPlaceholder('Flat, street, area').fill('12 Demo Street, Bandra West');
  await page.getByRole('button', { name: /Place demo order/i }).click();
  await expect(page.getByRole('heading', { name: /placed/i })).toBeVisible();
  await page.getByRole('dialog', { name: 'Order placed' }).getByRole('button', { name: /Open Pharmacy OS/i }).click();
  await page.getByRole('navigation', { name: 'Pharmacy administration' }).getByRole('button', { name: /^Orders/ }).click();
  await expect(page.getByRole('heading', { name: 'Orders', exact: true }).first()).toBeVisible();
  await expect(page.getByText('Demo Test Customer').first()).toBeVisible();
});

test('Aurevia public site opens its admissions flow', async ({ page }) => {
  await page.goto('/demos/aurevia/');
  await closeWelcome(page);
  await expect(page.locator('.av-public')).toBeVisible();
  await page.getByRole('tab', { name: 'Admissions' }).click();
  await expect(page.getByText(/Admissions · Autumn 2027/i).first()).toBeVisible();
});

test('demo route starts at the top after another demo was scrolled', async ({ page }) => {
  await page.goto('/demos/gyms/');
  await closeWelcome(page);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.goto('/demos/medinova/');
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(40);
});

test('no horizontal overflow at 320, 390, 768, 1024 and 1440', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/demos/', '/about/', '/contact/']) {
      await page.goto(route);
      await page.waitForTimeout(400);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});
