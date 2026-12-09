import { expect, test } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('counter starts at 0 with decrement disabled', async ({ page }) => {
  const counter = widget(page, 'counter');
  await expect(counter.getByTestId('counter-value')).toHaveText('0');
  await expect(counter.getByTestId('counter-decrement')).toBeDisabled();
  await expect(counter.getByTestId('counter-increment')).toBeEnabled();
  await expect(counter.getByTestId('counter-reset')).toBeEnabled();
});

test('increment raises value and enables decrement', async ({ page }) => {
  const counter = widget(page, 'counter');
  await counter.getByTestId('counter-increment').click();
  await expect(counter.getByTestId('counter-value')).toHaveText('1');
  await expect(counter.getByTestId('counter-decrement')).toBeEnabled();
  await counter.getByTestId('counter-increment').click();
  await expect(counter.getByTestId('counter-value')).toHaveText('2');
});

test('decrement lowers value and stops at 0', async ({ page }) => {
  const counter = widget(page, 'counter');
  await counter.getByTestId('counter-increment').click();
  await counter.getByTestId('counter-decrement').click();
  await expect(counter.getByTestId('counter-value')).toHaveText('0');
  await expect(counter.getByTestId('counter-decrement')).toBeDisabled();
});

test('counter stops at 10 and increment recovers after decrement', async ({ page }) => {
  const counter = widget(page, 'counter');
  for (let click = 0; click < 10; click += 1) {
    await counter.getByTestId('counter-increment').click();
  }
  await expect(counter.getByTestId('counter-value')).toHaveText('10');
  await expect(counter.getByTestId('counter-increment')).toBeDisabled();
  await expect(counter.getByTestId('counter-decrement')).toBeEnabled();

  await counter.getByTestId('counter-decrement').click();
  await expect(counter.getByTestId('counter-value')).toHaveText('9');
  await expect(counter.getByTestId('counter-increment')).toBeEnabled();
});

test('reset returns counter to 0 from any value', async ({ page }) => {
  const counter = widget(page, 'counter');
  for (let click = 0; click < 3; click += 1) {
    await counter.getByTestId('counter-increment').click();
  }
  await expect(counter.getByTestId('counter-value')).toHaveText('3');
  await counter.getByTestId('counter-reset').click();
  await expect(counter.getByTestId('counter-value')).toHaveText('0');
  await expect(counter.getByTestId('counter-decrement')).toBeDisabled();
});

test('reset works at the upper bound and re-enables increment', async ({ page }) => {
  const counter = widget(page, 'counter');
  for (let click = 0; click < 10; click += 1) {
    await counter.getByTestId('counter-increment').click();
  }
  await expect(counter.getByTestId('counter-increment')).toBeDisabled();
  await counter.getByTestId('counter-reset').click();
  await expect(counter.getByTestId('counter-value')).toHaveText('0');
  await expect(counter.getByTestId('counter-increment')).toBeEnabled();
});
