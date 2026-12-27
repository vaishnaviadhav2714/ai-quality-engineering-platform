
import { Locator, Page } from '@playwright/test';
import { SearchBar } from '../components/search-bar';

export class HomePage {
  readonly searchBar: SearchBar;
  readonly welcomeDialog: Locator;
  readonly welcomeCloseButton: Locator;

  constructor(private readonly page: Page) {
    this.searchBar = new SearchBar(this.page);

    this.welcomeDialog = this.page
      .getByRole('dialog')
      .filter({
        has: this.page.getByRole('heading', {
          name: 'Welcome to OWASP Juice Shop!',
          exact: true,
        }),
      });

    this.welcomeCloseButton = this.welcomeDialog.getByRole('button', {
      name: 'Close Welcome Banner',
    });
  }

 async open() {
  await this.page.goto('/', {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });

  // Dismiss cookie notification if present.
  const cookieDismissButton = this.page.getByRole('button', {
    name: 'dismiss cookie message',
  });

  if (await cookieDismissButton.isVisible().catch(() => false)) {
    await cookieDismissButton.click();
  }

  // Wait for and close the welcome dialog.
  await this.welcomeDialog.waitFor({
    state: 'visible',
    timeout: 10000,
  }).catch(() => {});

  if (await this.welcomeDialog.isVisible().catch(() => false)) {
    await this.welcomeCloseButton.click();
  }

  // Wait until the overlay no longer blocks the page.
  await this.page.locator('.cdk-overlay-backdrop').waitFor({
    state: 'hidden',
    timeout: 10000,
  });
}
}