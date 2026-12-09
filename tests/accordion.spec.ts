import { expect, test, type Page } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

const SECTION_NUMBERS = [1, 2, 3] as const;

async function expectOnlyOpen(page: Page, openNumber: number | null): Promise<void> {
  const accordion = widget(page, 'accordion');
  for (const number of SECTION_NUMBERS) {
    const isOpen = number === openNumber;
    await expect(accordion.getByTestId(`accordion-trigger-${number}`)).toHaveAttribute(
      'aria-expanded',
      String(isOpen),
    );
    if (isOpen) {
      await expect(accordion.getByTestId(`accordion-panel-${number}`)).toBeVisible();
    } else {
      await expect(accordion.getByTestId(`accordion-panel-${number}`)).toBeHidden();
    }
  }
}

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('accordion starts fully collapsed', async ({ page }) => {
  await expectOnlyOpen(page, null);
});

test('clicking a trigger opens its panel', async ({ page }) => {
  await widget(page, 'accordion').getByTestId('accordion-trigger-1').click();
  await expectOnlyOpen(page, 1);
});

test('opening another panel closes the previous one', async ({ page }) => {
  const accordion = widget(page, 'accordion');
  await accordion.getByTestId('accordion-trigger-1').click();
  await accordion.getByTestId('accordion-trigger-2').click();
  await expectOnlyOpen(page, 2);
  await accordion.getByTestId('accordion-trigger-3').click();
  await expectOnlyOpen(page, 3);
});

test('clicking the open trigger again closes its panel', async ({ page }) => {
  const accordion = widget(page, 'accordion');
  await accordion.getByTestId('accordion-trigger-2').click();
  await expectOnlyOpen(page, 2);
  await accordion.getByTestId('accordion-trigger-2').click();
  await expectOnlyOpen(page, null);
});
