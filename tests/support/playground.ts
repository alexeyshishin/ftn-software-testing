import { expect, type Locator, type Page } from '@playwright/test';

export const WIDGET_NAMES = [
  'counter',
  'toggle',
  'checkbox',
  'radio',
  'text',
  'form',
  'select',
  'accordion',
  'tabs',
  'modal',
  'todo',
  'slider',
  'tooltip',
] as const;

export type WidgetName = (typeof WIDGET_NAMES)[number];

export async function openPlayground(page: Page): Promise<void> {
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
}

export function widget(page: Page, name: WidgetName): Locator {
  return page.getByTestId(`widget-${name}`);
}

export function originOf(baseURL: string | undefined): string {
  if (!baseURL) {
    throw new Error('baseURL is not configured');
  }
  return new URL(baseURL).origin;
}
