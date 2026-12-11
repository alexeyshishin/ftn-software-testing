import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export const ACCORDION_SECTIONS = [1, 2, 3] as const;

export type AccordionSection = (typeof ACCORDION_SECTIONS)[number];

export class AccordionWidget extends WidgetSection {
  constructor(page: Page) {
    super(page, 'accordion');
  }

  trigger(section: AccordionSection): Locator {
    return this.byTestId(`accordion-trigger-${section}`);
  }

  panel(section: AccordionSection): Locator {
    return this.byTestId(`accordion-panel-${section}`);
  }

  async clickTrigger(section: AccordionSection): Promise<void> {
    await this.trigger(section).click();
  }

  async focusTrigger(section: AccordionSection): Promise<void> {
    await this.trigger(section).focus();
  }

  async pressEnter(): Promise<void> {
    await this.pressKey('Enter');
  }

  async pressSpace(): Promise<void> {
    await this.pressKey('Space');
  }
}
