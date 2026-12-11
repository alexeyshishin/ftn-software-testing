import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export class ToggleWidget extends WidgetSection {
  readonly switchByRole: Locator;
  readonly switchControl: Locator;
  readonly status: Locator;

  constructor(page: Page) {
    super(page, 'toggle');
    this.switchByRole = this.root.getByRole('switch');
    this.switchControl = this.byTestId('toggle-switch');
    this.status = this.byTestId('toggle-status');
  }

  async clickSwitch(): Promise<void> {
    await this.switchControl.click();
  }

  async focusSwitch(): Promise<void> {
    await this.switchControl.focus();
  }

  async pressSpace(): Promise<void> {
    await this.pressKey('Space');
  }

  async pressEnter(): Promise<void> {
    await this.pressKey('Enter');
  }
}
