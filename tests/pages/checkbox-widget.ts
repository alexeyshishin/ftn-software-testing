import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export const CHECKBOX_ITEMS = ['a', 'b', 'c'] as const;

export type CheckboxItem = (typeof CHECKBOX_ITEMS)[number];

export class CheckboxWidget extends WidgetSection {
  readonly master: Locator;
  readonly count: Locator;

  constructor(page: Page) {
    super(page, 'checkbox');
    this.master = this.byTestId('checkbox-all');
    this.count = this.byTestId('checkbox-count');
  }

  item(name: CheckboxItem): Locator {
    return this.byTestId(`checkbox-item-${name}`);
  }

  async checkItem(name: CheckboxItem): Promise<void> {
    await this.item(name).check();
  }

  async uncheckItem(name: CheckboxItem): Promise<void> {
    await this.item(name).uncheck();
  }

  async checkMaster(): Promise<void> {
    await this.master.check();
  }

  async uncheckMaster(): Promise<void> {
    await this.master.uncheck();
  }

  async clickMaster(): Promise<void> {
    await this.master.click();
  }
}
