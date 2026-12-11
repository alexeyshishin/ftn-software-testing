import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export const TAB_NAMES = ['overview', 'details', 'settings'] as const;

export type TabName = (typeof TAB_NAMES)[number];

export class TabsWidget extends WidgetSection {
  readonly tabs: Locator;
  readonly selectedTabs: Locator;
  readonly visiblePanels: Locator;

  constructor(page: Page) {
    super(page, 'tabs');
    this.tabs = this.root.getByRole('tab');
    this.selectedTabs = this.root.getByRole('tab', { selected: true });
    this.visiblePanels = this.root.getByRole('tabpanel');
  }

  tab(name: TabName): Locator {
    return this.byTestId(`tab-${name}`);
  }

  panel(name: TabName): Locator {
    return this.byTestId(`tabpanel-${name}`);
  }

  async select(name: TabName): Promise<void> {
    await this.tab(name).click();
  }

  async focusTab(name: TabName): Promise<void> {
    await this.tab(name).focus();
  }

  async pressArrowLeft(): Promise<void> {
    await this.pressKey('ArrowLeft');
  }

  async pressArrowRight(): Promise<void> {
    await this.pressKey('ArrowRight');
  }

  async pressArrowUp(): Promise<void> {
    await this.pressKey('ArrowUp');
  }

  async pressArrowDown(): Promise<void> {
    await this.pressKey('ArrowDown');
  }

  async pressHome(): Promise<void> {
    await this.pressKey('Home');
  }

  async pressEnd(): Promise<void> {
    await this.pressKey('End');
  }
}
