import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export const RADIO_SIZES = ['small', 'medium', 'large'] as const;

export type RadioSize = (typeof RADIO_SIZES)[number];

export class RadioWidget extends WidgetSection {
  readonly radios: Locator;
  readonly checkedRadios: Locator;
  readonly result: Locator;

  constructor(page: Page) {
    super(page, 'radio');
    this.radios = this.root.getByRole('radio');
    this.checkedRadios = this.root.getByRole('radio', { checked: true });
    this.result = this.byTestId('radio-result');
  }

  size(name: RadioSize): Locator {
    return this.byTestId(`radio-size-${name}`);
  }

  async choose(name: RadioSize): Promise<void> {
    await this.size(name).check();
  }

  async focusSize(name: RadioSize): Promise<void> {
    await this.size(name).focus();
  }

  async pressArrowDown(): Promise<void> {
    await this.pressKey('ArrowDown');
  }

  async pressArrowUp(): Promise<void> {
    await this.pressKey('ArrowUp');
  }
}
