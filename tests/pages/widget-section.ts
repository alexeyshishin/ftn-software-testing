import type { Locator, Page } from '@playwright/test';
import type { WidgetName } from '../support/playground';

export function widgetSectionTestId(name: WidgetName): string {
  return `widget-${name}`;
}

export class WidgetSection {
  readonly root: Locator;
  protected readonly page: Page;

  constructor(page: Page, name: WidgetName) {
    this.page = page;
    this.root = page.getByTestId(widgetSectionTestId(name));
  }

  async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  async pressTab(): Promise<void> {
    await this.pressKey('Tab');
  }

  async pressShiftTab(): Promise<void> {
    await this.pressKey('Shift+Tab');
  }

  protected byTestId(testId: string): Locator {
    return this.root.getByTestId(testId);
  }
}
