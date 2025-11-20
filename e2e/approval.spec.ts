import { test, expect } from '@playwright/test';

test.describe('Admin Approval Workflows', () => {
  test.describe('Restaurant Approval', () => {
    test('should redirect to login for restaurant management', async ({ page }) => {
      await page.goto('/restaurants');
      await expect(page).toHaveURL(/\/login/);
    });

    test('should redirect to login for individual restaurant', async ({ page }) => {
      await page.goto('/restaurants/test-id');
      await expect(page).toHaveURL(/\/login/);
    });
  });

  test.describe('Driver Approval', () => {
    test('should redirect to login for driver management', async ({ page }) => {
      await page.goto('/drivers');
      await expect(page).toHaveURL(/\/login/);
    });

    test('should redirect to login for individual driver', async ({ page }) => {
      await page.goto('/drivers/test-id');
      await expect(page).toHaveURL(/\/login/);
    });
  });

  test.describe('User Management', () => {
    test('should redirect to login for user management', async ({ page }) => {
      await page.goto('/users');
      await expect(page).toHaveURL(/\/login/);
    });
  });
});

test.describe('Admin Navigation', () => {
  test.describe('Sidebar Navigation', () => {
    test('login page should be accessible', async ({ page }) => {
      await page.goto('/login');
      
      // Check for admin login form
      await expect(page.getByLabel(/email/i)).toBeVisible();
      await expect(page.getByLabel(/password/i)).toBeVisible();
    });
  });

  test.describe('Protected Routes', () => {
    const protectedRoutes = [
      '/dashboard',
      '/orders',
      '/restaurants',
      '/drivers',
      '/users',
    ];

    for (const route of protectedRoutes) {
      test(`${route} should redirect to login`, async ({ page }) => {
        await page.goto(route);
        await expect(page).toHaveURL(/\/login/);
      });
    }
  });
});

test.describe('Admin Login Form', () => {
  test.describe('Form Validation', () => {
    test('should show email input', async ({ page }) => {
      await page.goto('/login');
      await expect(page.getByLabel(/email/i)).toBeVisible();
    });

    test('should show password input', async ({ page }) => {
      await page.goto('/login');
      await expect(page.getByLabel(/password/i)).toBeVisible();
    });

    test('should show submit button', async ({ page }) => {
      await page.goto('/login');
      await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
    });

    test('should accept email input', async ({ page }) => {
      await page.goto('/login');
      
      const emailInput = page.getByLabel(/email/i);
      await emailInput.fill('admin@test.com');
      
      await expect(emailInput).toHaveValue('admin@test.com');
    });

    test('should accept password input', async ({ page }) => {
      await page.goto('/login');
      
      const passwordInput = page.getByLabel(/password/i);
      await passwordInput.fill('testpassword');
      
      await expect(passwordInput).toHaveValue('testpassword');
    });
  });
});
