import { expect, test } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('tooltip is hidden by default and linked to its trigger', async ({ page }) => {
  const tooltip = widget(page, 'tooltip');
  const content = tooltip.getByTestId('tooltip-content');
  await expect(content).toBeHidden();
  await expect(content).toHaveText('Tooltip text');
  await expect(content).toHaveAttribute('role', 'tooltip');
  const contentId = await content.getAttribute('id');
  expect(contentId).toBeTruthy();
  await expect(tooltip.getByTestId('tooltip-trigger')).toHaveAttribute(
    'aria-describedby',
    contentId ?? '',
  );
});

test('hovering the trigger shows the tooltip and leaving hides it', async ({ page }) => {
  const tooltip = widget(page, 'tooltip');
  await tooltip.getByTestId('tooltip-trigger').hover();
  await expect(tooltip.getByTestId('tooltip-content')).toBeVisible();
  await expect(tooltip.getByRole('tooltip')).toHaveText('Tooltip text');

  await page.mouse.move(0, 0);
  await expect(tooltip.getByTestId('tooltip-content')).toBeHidden();
});

test('focusing the trigger shows the tooltip and blur hides it', async ({ page }) => {
  const tooltip = widget(page, 'tooltip');
  await tooltip.getByTestId('tooltip-trigger').focus();
  await expect(tooltip.getByTestId('tooltip-content')).toBeVisible();

  await tooltip.getByTestId('tooltip-trigger').blur();
  await expect(tooltip.getByTestId('tooltip-content')).toBeHidden();
});

test('tooltip can be shown again after being hidden', async ({ page }) => {
  const tooltip = widget(page, 'tooltip');
  await tooltip.getByTestId('tooltip-trigger').hover();
  await expect(tooltip.getByTestId('tooltip-content')).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(tooltip.getByTestId('tooltip-content')).toBeHidden();
  await tooltip.getByTestId('tooltip-trigger').hover();
  await expect(tooltip.getByTestId('tooltip-content')).toBeVisible();
});
