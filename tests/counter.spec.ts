import { expect, test } from './support/fixtures';

const COUNTER_MAX = 10;

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('counter starts at 0 with decrement disabled', { tag: ['@REQ-COUNTER-01'] }, async ({ playground }) => {
  const { counter } = playground;
  await expect(counter.value).toHaveText('0');
  await expect(counter.decrementButton).toBeDisabled();
  await expect(counter.incrementButton).toBeEnabled();
  await expect(counter.resetButton).toBeEnabled();
});

test('increment raises value and enables decrement', { tag: ['@REQ-COUNTER-02'] }, async ({ playground }) => {
  const { counter } = playground;
  await counter.increment();
  await expect(counter.value).toHaveText('1');
  await expect(counter.decrementButton).toBeEnabled();
  await counter.increment();
  await expect(counter.value).toHaveText('2');
});

test('decrement lowers value and stops at 0', { tag: ['@REQ-COUNTER-02', '@REQ-COUNTER-03'] }, async ({ playground }) => {
  const { counter } = playground;
  await counter.increment();
  await counter.decrement();
  await expect(counter.value).toHaveText('0');
  await expect(counter.decrementButton).toBeDisabled();
});

test('counter stops at 10 and increment recovers after decrement', { tag: ['@REQ-COUNTER-03'] }, async ({ playground }) => {
  const { counter } = playground;
  await counter.increment(COUNTER_MAX);
  await expect(counter.value).toHaveText('10');
  await expect(counter.incrementButton).toBeDisabled();
  await expect(counter.decrementButton).toBeEnabled();

  await counter.decrement();
  await expect(counter.value).toHaveText('9');
  await expect(counter.incrementButton).toBeEnabled();
});

test('reset returns counter to 0 from any value', { tag: ['@REQ-COUNTER-04'] }, async ({ playground }) => {
  const { counter } = playground;
  await counter.increment(3);
  await expect(counter.value).toHaveText('3');
  await counter.reset();
  await expect(counter.value).toHaveText('0');
  await expect(counter.decrementButton).toBeDisabled();
});

test('reset works at the upper bound and re-enables increment', { tag: ['@REQ-COUNTER-04'] }, async ({ playground }) => {
  const { counter } = playground;
  await counter.increment(COUNTER_MAX);
  await expect(counter.incrementButton).toBeDisabled();
  await counter.reset();
  await expect(counter.value).toHaveText('0');
  await expect(counter.incrementButton).toBeEnabled();
});

test('forced click on the disabled decrement keeps the value at 0', { tag: ['@REQ-COUNTER-03'] }, async ({ playground }) => {
  const { counter } = playground;
  await expect(counter.decrementButton).toBeDisabled();
  await counter.forceClickDecrement();
  await expect(counter.value).toHaveText('0');
  await expect(counter.decrementButton).toBeDisabled();
});

test('forced click on the disabled increment keeps the value at 10', { tag: ['@REQ-COUNTER-03'] }, async ({ playground }) => {
  const { counter } = playground;
  await counter.increment(COUNTER_MAX);
  await expect(counter.incrementButton).toBeDisabled();
  await counter.forceClickIncrement();
  await expect(counter.value).toHaveText('10');
  await expect(counter.incrementButton).toBeDisabled();
});
