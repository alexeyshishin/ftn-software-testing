import { expect, test } from '@playwright/test';
import { WIDGET_NAMES, openPlayground, originOf, widget } from './support/playground';

const INTERACTIVE_SELECTOR = [
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'summary',
  '[role="switch"]',
  '[role="tab"]',
  '[tabindex]',
].join(', ');

test('page has expected title, language and heading', async ({ page }) => {
  await openPlayground(page);
  await expect(page).toHaveTitle('UI Playground');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByTestId('page-title')).toHaveText('UI Playground');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('UI Playground');
});

test('page renders all 13 widget sections', async ({ page }) => {
  await openPlayground(page);
  await expect(page.locator('section[data-testid^="widget-"]')).toHaveCount(13);
  for (const name of WIDGET_NAMES) {
    await expect(widget(page, name)).toBeVisible();
  }
});

test('page emits no console errors and no page errors', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      problems.push(`console.error: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => {
    problems.push(`pageerror: ${error.message}`);
  });
  await openPlayground(page);
  expect(problems).toEqual([]);
});

test('page requests only same-origin resources', async ({ page, baseURL }) => {
  const requestedOrigins = new Set<string>();
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      requestedOrigins.add(url.origin);
    }
  });
  await openPlayground(page);
  expect([...requestedOrigins]).toEqual([originOf(baseURL)]);
});

test('stylesheet and script load with status 200 and take effect', async ({ page }) => {
  const statusByFileName = new Map<string, number>();
  page.on('response', (response) => {
    const fileName = new URL(response.url()).pathname.split('/').pop() ?? '';
    statusByFileName.set(fileName, response.status());
  });
  await openPlayground(page);
  expect(statusByFileName.get('styles.css')).toBe(200);
  expect(statusByFileName.get('app.js')).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');

  const displayOfHiddenProbe = await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.hidden = true;
    probe.style.display = 'block';
    document.body.append(probe);
    const display = getComputedStyle(probe).display;
    probe.remove();
    return display;
  });
  expect(displayOfHiddenProbe).toBe('none');
});

test('static data-testid values are unique', async ({ page }) => {
  await openPlayground(page);
  const duplicates = await page.locator('[data-testid]').evaluateAll((elements) => {
    const occurrences = new Map<string, number>();
    for (const element of elements) {
      const testId = element.getAttribute('data-testid') ?? '';
      occurrences.set(testId, (occurrences.get(testId) ?? 0) + 1);
    }
    return [...occurrences].filter(([, count]) => count > 1).map(([testId]) => testId);
  });
  expect(duplicates).toEqual([]);
});

test('every interactive element has a non-empty data-testid', async ({ page }) => {
  await openPlayground(page);
  const todo = widget(page, 'todo');
  await todo.getByTestId('todo-input').fill('Meta check task');
  await todo.getByTestId('todo-add').click();
  await expect(todo.getByTestId('todo-item')).toHaveCount(1);
  await expect(page.getByTestId('modal-confirm')).toHaveCount(1);
  await expect(page.getByTestId('modal-cancel')).toHaveCount(1);

  const report = await page.locator(INTERACTIVE_SELECTOR).evaluateAll((elements) => {
    const focusable = elements.filter((element) => {
      const tabindex = element.getAttribute('tabindex');
      return tabindex === null || Number(tabindex) >= 0;
    });
    const missing = focusable
      .filter((element) => (element.getAttribute('data-testid') ?? '').trim() === '')
      .map((element) => element.outerHTML.slice(0, 120));
    return { total: focusable.length, missing };
  });
  expect(report.total).toBeGreaterThan(0);
  expect(report.missing).toEqual([]);
});
