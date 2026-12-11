import type { Locator, Page } from '@playwright/test';
import { WidgetSection } from './widget-section';

export class TodoWidget extends WidgetSection {
  readonly input: Locator;
  readonly addButton: Locator;
  readonly emptyState: Locator;
  readonly items: Locator;
  readonly remaining: Locator;

  constructor(page: Page) {
    super(page, 'todo');
    this.input = this.byTestId('todo-input');
    this.addButton = this.byTestId('todo-add');
    this.emptyState = this.byTestId('todo-empty');
    this.items = this.byTestId('todo-item');
    this.remaining = this.byTestId('todo-remaining');
  }

  item(index: number): Locator {
    return this.items.nth(index);
  }

  itemsWithText(text: string): Locator {
    return this.items.filter({ hasText: text });
  }

  itemToggle(index: number): Locator {
    return this.item(index).getByTestId('todo-item-toggle');
  }

  itemTitle(index: number): Locator {
    return this.item(index).locator('label > span');
  }

  async typeTask(text: string): Promise<void> {
    await this.input.fill(text);
  }

  async pressEnter(): Promise<void> {
    await this.input.press('Enter');
  }

  async add(text: string): Promise<void> {
    await this.typeTask(text);
    await this.addButton.click();
  }

  async complete(index: number): Promise<void> {
    await this.itemToggle(index).check();
  }

  async uncomplete(index: number): Promise<void> {
    await this.itemToggle(index).uncheck();
  }

  async removeAt(index: number): Promise<void> {
    await this.item(index).getByTestId('todo-item-remove').click();
  }

  async removeWithText(text: string): Promise<void> {
    await this.itemsWithText(text).getByTestId('todo-item-remove').click();
  }
}
