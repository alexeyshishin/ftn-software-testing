import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export class SliderWidget extends WidgetSection {
  readonly input: Locator;
  readonly value: Locator;
  readonly level: Locator;
  readonly progressbar: Locator;

  constructor(page: Page) {
    super(page, 'slider');
    this.input = this.byTestId('slider-input');
    this.value = this.byTestId('slider-value');
    this.level = this.byTestId('slider-level');
    this.progressbar = this.root.getByRole('progressbar');
  }

  async setValue(value: number): Promise<void> {
    await this.input.fill(String(value));
  }

  async focusInput(): Promise<void> {
    await this.input.focus();
  }

  async stepUp(): Promise<void> {
    await this.input.press('ArrowRight');
  }

  async stepDown(): Promise<void> {
    await this.input.press('ArrowLeft');
  }
}
