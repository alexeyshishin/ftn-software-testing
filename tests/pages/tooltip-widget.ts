import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

const AWAY_FROM_TRIGGER = { x: 0, y: 0 } as const;

export class TooltipWidget extends WidgetSection {
  readonly trigger: Locator;
  readonly content: Locator;
  readonly tooltipByRole: Locator;

  constructor(page: Page) {
    super(page, 'tooltip');
    this.trigger = this.byTestId('tooltip-trigger');
    this.content = this.byTestId('tooltip-content');
    this.tooltipByRole = this.root.getByRole('tooltip');
  }

  async hoverTrigger(): Promise<void> {
    await this.trigger.hover();
  }

  async moveMouseAway(): Promise<void> {
    await this.page.mouse.move(AWAY_FROM_TRIGGER.x, AWAY_FROM_TRIGGER.y);
  }

  async focusTrigger(): Promise<void> {
    await this.trigger.focus();
  }

  async blurTrigger(): Promise<void> {
    await this.trigger.blur();
  }
}
