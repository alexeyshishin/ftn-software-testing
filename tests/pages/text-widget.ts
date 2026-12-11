import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export class TextWidget extends WidgetSection {
  readonly input: Locator;
  readonly echo: Locator;
  readonly count: Locator;
  readonly clearButton: Locator;

  constructor(page: Page) {
    super(page, 'text');
    this.input = this.byTestId('text-input');
    this.echo = this.byTestId('text-echo');
    this.count = this.byTestId('text-count');
    this.clearButton = this.byTestId('text-clear');
  }

  async fill(value: string): Promise<void> {
    await this.input.fill(value);
  }

  async typeSequentially(value: string): Promise<void> {
    await this.input.pressSequentially(value);
  }

  async clear(): Promise<void> {
    await this.clearButton.click();
  }
}
