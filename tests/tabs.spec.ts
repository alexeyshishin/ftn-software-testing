import { expect, test, type Page } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

const TAB_NAMES = ['overview', 'details', 'settings'] as const;

async function expectOnlySelected(page: Page, selectedName: (typeof TAB_NAMES)[number]): Promise<void> {
  const tabs = widget(page, 'tabs');
  for (const name of TAB_NAMES) {
    const isSelected = name === selectedName;
    await expect(tabs.getByTestId(`tab-${name}`)).toHaveAttribute('aria-selected', String(isSelected));
    if (isSelected) {
      await expect(tabs.getByTestId(`tabpanel-${name}`)).toBeVisible();
    } else {
      await expect(tabs.getByTestId(`tabpanel-${name}`)).toBeHidden();
    }
  }
  await expect(tabs.getByRole('tab', { selected: true })).toHaveCount(1);
  await expect(tabs.getByRole('tabpanel')).toHaveCount(1);
}

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('tabs start on overview', async ({ page }) => {
  await expect(widget(page, 'tabs').getByRole('tab')).toHaveCount(3);
  await expectOnlySelected(page, 'overview');
});

test('clicking details shows the details panel', async ({ page }) => {
  await widget(page, 'tabs').getByTestId('tab-details').click();
  await expectOnlySelected(page, 'details');
});

test('clicking settings shows the settings panel', async ({ page }) => {
  await widget(page, 'tabs').getByTestId('tab-settings').click();
  await expectOnlySelected(page, 'settings');
});

test('returning to overview restores the first panel', async ({ page }) => {
  const tabs = widget(page, 'tabs');
  await tabs.getByTestId('tab-settings').click();
  await tabs.getByTestId('tab-overview').click();
  await expectOnlySelected(page, 'overview');
});
