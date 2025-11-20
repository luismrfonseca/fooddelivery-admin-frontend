import { test, expect } from '@playwright/test';

test.describe('Admin Authentication', () => {
  test.describe('Login Page', () => {
    test('should display admin login form', async ({ page }) => {
      await page.goto('/login');
      
      await expect(page.getByRole('heading', { name: /admin/i })).toBeVisible();
      await expect(page.getByLabel(/email/i)).toBeVisible();
      await expect(page.getByLabel(/password/i)).toBeVisible();
      await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
    });

    test('should show validation errors for empty form', async ({ page }) => {
      await page.goto('/login');
      
      await page.getByRole('button', { name: /sign in/i }).click();
      
      // Check for validation errors
      await expect(page.getByText(/required/i)).toBeVisible();
    });

    test('should show error for invalid credentials', async ({ page }) => {
      await page.goto('/login');
      
      await page.getByLabel(/email/i).fill('invalid@example.com');
      await page.getByLabel(/password/i).fill('wrongpassword');
      await page.getByRole('button', { name: /sign in/i }).click();
      
      // Should show error message
      await page.waitForTimeout(1000);
      const errorVisible = await page.getByText(/invalid|error|failed/i).isVisible();
      expect(errorVisible).toBeTruthy();
    });
  });

  test.describe('Protected Routes', () => {
    test('dashboard should redirect to login if not authenticated', async ({ page }) => {
      await page.goto('/dashboard');
      await expect(page).toHaveURL(/\/login/);
    });

    test('orders should redirect to login if not authenticated', async ({ page }) => {
      await page.goto('/orders');
      await expect(page).toHaveURL(/\/login/);
    });

    test('restaurants should redirect to login if not authenticated', async ({ page }) => {
      await page.goto('/restaurants');
      await expect(page).toHaveURL(/\/login/);
    });

    test('drivers should redirect to login if not authenticated', async ({ page }) => {
      await page.goto('/drivers');
      await expect(page).toHaveURL(/\/login/);
    });

    test('users should redirect to login if not authenticated', async ({ page }) => {
      await page.goto('/users');
      await expect(page).toHaveURL(/\/login/);
    });
  });
});
