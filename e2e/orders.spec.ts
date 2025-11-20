import { test, expect } from '@playwright/test';

test.describe('Admin Orders Management', () => {
  test.describe('Orders Page Access', () => {
    test('should redirect to login if not authenticated', async ({ page }) => {
      await page.goto('/orders');
      await expect(page).toHaveURL(/\/login/);
    });
  });

  test.describe('Order Detail Page', () => {
    test('should redirect to login for order detail', async ({ page }) => {
      await page.goto('/orders/test-order-id');
      await expect(page).toHaveURL(/\/login/);
    });
  });
});

test.describe('Admin Restaurants Management', () => {
  test.describe('Restaurants Page Access', () => {
    test('should redirect to login if not authenticated', async ({ page }) => {
      await page.goto('/restaurants');
      await expect(page).toHaveURL(/\/login/);
    });
  });

  test.describe('Restaurant Detail Page', () => {
    test('should redirect to login for restaurant detail', async ({ page }) => {
      await page.goto('/restaurants/test-restaurant-id');
      await expect(page).toHaveURL(/\/login/);
    });
  });
});

test.describe('Admin Drivers Management', () => {
  test.describe('Drivers Page Access', () => {
    test('should redirect to login if not authenticated', async ({ page }) => {
      await page.goto('/drivers');
      await expect(page).toHaveURL(/\/login/);
    });
  });
});

test.describe('Admin Users Management', () => {
  test.describe('Users Page Access', () => {
    test('should redirect to login if not authenticated', async ({ page }) => {
      await page.goto('/users');
      await expect(page).toHaveURL(/\/login/);
    });
  });
});
