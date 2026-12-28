import type { Page } from '@playwright/test';

const IMAGE =
  'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22%3E%3Crect width=%2280%22 height=%2280%22 fill=%22%23dfe6f5%22/%3E%3C/svg%3E';

export const testProducts = [
  { id: 1, title: 'Backpack', price: 10, image: IMAGE },
  { id: 2, title: 'Lamp', price: 2.5, image: IMAGE },
  { id: 3, title: 'Mug', price: 5, image: IMAGE },
];

export async function mockProductsApi(page: Page) {
  await page.route('https://fakestoreapi.com/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(testProducts),
    });
  });
}
