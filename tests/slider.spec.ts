import { expect, test, type Page } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

const LEVEL_BOUNDARIES = [
  { value: 0, level: 'Low' },
  { value: 33, level: 'Low' },
  { value: 34, level: 'Medium' },
  { value: 66, level: 'Medium' },
  { value: 67, level: 'High' },
  { value: 100, level: 'High' },
] as const;

async function expectSliderState(page: Page, value: number, level: string): Promise<void> {
  const slider = widget(page, 'slider');
  await expect(slider.getByTestId('slider-input')).toHaveValue(String(value));
  await expect(slider.getByTestId('slider-value')).toHaveText(`${value}%`);
  await expect(slider.getByTestId('slider-level')).toHaveText(level);
  await expect(slider.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(value));
}

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('slider starts at 0 and Low', async ({ page }) => {
  const input = widget(page, 'slider').getByTestId('slider-input');
  await expect(input).toHaveAttribute('min', '0');
  await expect(input).toHaveAttribute('max', '100');
  await expect(input).toHaveAttribute('step', '1');
  await expectSliderState(page, 0, 'Low');
});

for (const { value, level } of LEVEL_BOUNDARIES) {
  test(`slider at ${value} reports ${level}`, async ({ page }) => {
    await widget(page, 'slider').getByTestId('slider-input').fill(String(value));
    await expectSliderState(page, value, level);
  });
}

test('ArrowRight raises the value by one step', async ({ page }) => {
  const input = widget(page, 'slider').getByTestId('slider-input');
  await input.focus();
  await page.keyboard.press('ArrowRight');
  await expectSliderState(page, 1, 'Low');
});

test('ArrowRight crosses the Low to Medium boundary', async ({ page }) => {
  const input = widget(page, 'slider').getByTestId('slider-input');
  await input.fill('33');
  await expectSliderState(page, 33, 'Low');
  await input.press('ArrowRight');
  await expectSliderState(page, 34, 'Medium');
});

test('ArrowLeft crosses the High to Medium boundary', async ({ page }) => {
  const input = widget(page, 'slider').getByTestId('slider-input');
  await input.fill('67');
  await expectSliderState(page, 67, 'High');
  await input.press('ArrowLeft');
  await expectSliderState(page, 66, 'Medium');
});
