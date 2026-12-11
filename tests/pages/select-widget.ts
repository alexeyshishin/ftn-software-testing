import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export class SelectWidget extends WidgetSection {
  readonly combobox: Locator;
  readonly fruit: Locator;
  readonly options: Locator;
  readonly result: Locator;

  constructor(page: Page) {
    super(page, 'select');
    this.combobox = this.root.getByRole('combobox');
    this.fruit = this.byTestId('select-fruit');
    this.options = this.fruit.locator('option');
    this.result = this.byTestId('select-result');
  }

  async choose(value: string): Promise<void> {
    await this.fruit.selectOption(value);
  }
}
