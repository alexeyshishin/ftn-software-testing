import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import type { WidgetName } from '../support/playground';
import { widgetSectionTestId } from './widget-section';

export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] as const;

export type AxeViolation = Awaited<ReturnType<AxeBuilder['analyze']>>['violations'][number];

export function widgetSectionSelector(name: WidgetName): string {
  return `[data-testid="${widgetSectionTestId(name)}"]`;
}

export class AxeScanner {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async scanPage(): Promise<AxeViolation[]> {
    const results = await this.builder().analyze();
    return results.violations;
  }

  async scanSection(name: WidgetName): Promise<AxeViolation[]> {
    const results = await this.builder().include(widgetSectionSelector(name)).analyze();
    return results.violations;
  }

  private builder(): AxeBuilder {
    return new AxeBuilder({ page: this.page }).withTags([...WCAG_TAGS]);
  }
}
