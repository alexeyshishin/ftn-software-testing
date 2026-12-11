import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export class ModalWidget extends WidgetSection {
  readonly openButton: Locator;
  readonly dialog: Locator;
  readonly pageDialog: Locator;
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;
  readonly result: Locator;

  constructor(page: Page) {
    super(page, 'modal');
    this.openButton = this.byTestId('modal-open');
    this.dialog = this.byTestId('modal-dialog');
    this.pageDialog = page.getByRole('dialog');
    this.confirmButton = this.byTestId('modal-confirm');
    this.cancelButton = this.byTestId('modal-cancel');
    this.result = this.byTestId('modal-result');
  }

  async open(): Promise<void> {
    await this.openButton.click();
  }

  async confirm(): Promise<void> {
    await this.confirmButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }

  async pressEscape(): Promise<void> {
    await this.pressKey('Escape');
  }

  async focusOpenButton(): Promise<void> {
    await this.openButton.focus();
  }

  async openWithEnter(): Promise<void> {
    await this.focusOpenButton();
    await this.pressKey('Enter');
  }
}
