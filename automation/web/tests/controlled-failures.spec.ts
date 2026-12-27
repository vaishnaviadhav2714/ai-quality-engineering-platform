import { expect } from '@playwright/test';
import { test } from '../fixtures/test-fixtures';
import { PRODUCT_TEST_DATA } from '../test-data/products';

test('Controlled failure - incorrect product expectation', async ({
  homePage,
  page,
}) => {
  await homePage.open();

  await homePage.searchBar.open();

  await homePage.searchBar.searchFor(PRODUCT_TEST_DATA.searchTerm);

  await expect(
    page.getByText('TestPilot Fake Product'),
  ).toBeVisible();
});

test('Controlled failure - invalid search data', async ({
  homePage,
  page,
}) => {
  await homePage.open();

  await homePage.searchBar.open();

  await homePage.searchBar.searchFor(
    'testpilot-nonexistent-product-98765',
  );

  await expect(page.getByText('No results found')).toBeVisible();
  await expect(page.getByText('TestPilot Fake Product')).toBeVisible();
});