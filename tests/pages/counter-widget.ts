import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export class CounterWidget extends WidgetSection {
  readonly value: Locator;
  readonly decrementButton: Locator;
  readonly incrementButton: Locator;
  readonly resetButton: Locator;

  constructor(page: Page) {
    super(page, 'counter');
    this.value = this.byTestId('counter-value');
    this.decrementButton = this.byTestId('counter-decrement');
    this.incrementButton = this.byTestId('counter-increment');
    this.resetButton = this.byTestId('counter-reset');
  }

  async increment(times = 1): Promise<void> {
    for (let click = 0; click < times; click += 1) {
      await this.incrementButton.click();
    }
  }

  async decrement(): Promise<void> {
    await this.decrementButton.click();
  }

  async reset(): Promise<void> {
    await this.resetButton.click();
  }

  async forceClickIncrement(): Promise<void> {
    await this.incrementButton.click({ force: true });
  }

  async forceClickDecrement(): Promise<void> {
    await this.decrementButton.click({ force: true });
  }
}
