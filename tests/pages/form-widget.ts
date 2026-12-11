import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export class FormWidget extends WidgetSection {
  readonly formElement: Locator;
  readonly name: Locator;
  readonly email: Locator;
  readonly submitButton: Locator;
  readonly resetButton: Locator;
  readonly nameError: Locator;
  readonly emailError: Locator;
  readonly success: Locator;

  constructor(page: Page) {
    super(page, 'form');
    this.formElement = this.root.locator('form');
    this.name = this.byTestId('form-name');
    this.email = this.byTestId('form-email');
    this.submitButton = this.byTestId('form-submit');
    this.resetButton = this.byTestId('form-reset');
    this.nameError = this.byTestId('form-name-error');
    this.emailError = this.byTestId('form-email-error');
    this.success = this.byTestId('form-success');
  }

  async fill(name: string, email: string): Promise<void> {
    await this.name.fill(name);
    await this.email.fill(email);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async fillAndSubmit(name: string, email: string): Promise<void> {
    await this.fill(name, email);
    await this.submit();
  }

  async reset(): Promise<void> {
    await this.resetButton.click();
  }
}
