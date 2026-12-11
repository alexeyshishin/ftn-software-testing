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

export function originOf(baseURL: string | undefined): string {
  if (!baseURL) {
    throw new Error('baseURL is not configured');
  }
  return new URL(baseURL).origin;
}
