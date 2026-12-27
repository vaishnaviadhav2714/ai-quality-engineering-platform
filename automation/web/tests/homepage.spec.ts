import { expect } from '@playwright/test';
import { test } from '../fixtures/test-fixtures';

test('Homepage loads successfully', async ({ homePage, page }) => {
  await homePage.open();

  await expect(page).toHaveURL(/#\/$/);
  await expect(homePage.searchBar.searchButton).toBeVisible();
});