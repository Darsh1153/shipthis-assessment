import { test, expect } from '@playwright/test';

test('login, search, filter, pagination, and detail page', async ({ page }) => {
  const email = `ui${Date.now()}@example.com`;
  const password = 'password123';

  await page.goto('/register');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByLabel('Age').fill('21');
  await page.getByRole('button', { name: 'Register' }).click();

  await expect(page.getByText('Showing')).toBeVisible();

  await page.getByLabel('Search').fill('Alpha');
  await expect(page.getByText('Alpha Search Match')).toBeVisible();

  await page.getByLabel('Type').selectOption('Movie');
  await expect(page.getByText('Alpha Search Match')).toBeVisible();

  await page.getByRole('link', { name: 'Alpha Search Match' }).click();
  await expect(page.getByRole('heading', { name: 'Alpha Search Match' })).toBeVisible();
  await expect(page.getByText('Actor One, Jane Doe')).toBeVisible();
});

test('under-18 user never sees R titles in UI', async ({ page }) => {
  const email = `kidui${Date.now()}@example.com`;
  const password = 'password123';

  await page.goto('/register');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByLabel('Age').fill('16');
  await page.getByRole('button', { name: 'Register' }).click();

  await expect(page.getByText('Restricted R Flick')).toHaveCount(0);

  await page.getByLabel('Search').fill('Restricted');
  await expect(page.getByText('No titles match your query.')).toBeVisible();
});
