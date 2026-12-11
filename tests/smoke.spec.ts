import { expect, test } from './support/fixtures';
import { originOf, WIDGET_NAMES } from './support/playground';

test('page has expected title, language and heading', { tag: ['@REQ-PAGE-01'] }, async ({ page, playground }) => {
  await playground.open();
  await expect(page).toHaveTitle('UI Playground');
  await expect(playground.html).toHaveAttribute('lang', 'en');
  await expect(playground.title).toHaveText('UI Playground');
  await expect(playground.mainHeading).toHaveText('UI Playground');
});

test('page renders all 13 widget sections', { tag: ['@REQ-PAGE-02'] }, async ({ playground }) => {
  await playground.open();
  await expect(playground.widgetSections).toHaveCount(13);
  for (const name of WIDGET_NAMES) {
    await expect(playground.section(name)).toBeVisible();
  }
});

test('page emits no console errors and no page errors', { tag: ['@REQ-PAGE-03'] }, async ({ page, playground }) => {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      problems.push(`console.error: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => {
    problems.push(`pageerror: ${error.message}`);
  });
  await playground.open();
  expect(problems).toEqual([]);
});

test('page requests only same-origin resources', { tag: ['@REQ-PAGE-04'] }, async ({ page, playground, baseURL }) => {
  const requestedOrigins = new Set<string>();
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      requestedOrigins.add(url.origin);
    }
  });
  await playground.open();
  expect([...requestedOrigins]).toEqual([originOf(baseURL)]);
});

test('stylesheet and script load with status 200 and take effect', { tag: ['@REQ-PAGE-04'] }, async ({ page, playground }) => {
  const statusByFileName = new Map<string, number>();
  page.on('response', (response) => {
    const fileName = new URL(response.url()).pathname.split('/').pop() ?? '';
    statusByFileName.set(fileName, response.status());
  });
  await playground.open();
  expect(statusByFileName.get('styles.css')).toBe(200);
  expect(statusByFileName.get('app.js')).toBe(200);
  await expect(playground.html).toHaveAttribute('data-ready', 'true');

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

test('static data-testid values are unique', { tag: ['@REQ-PAGE-05'] }, async ({ playground }) => {
  await playground.open();
  const duplicates = await playground.elementsWithTestId.evaluateAll((elements) => {
    const occurrences = new Map<string, number>();
    for (const element of elements) {
      const testId = element.getAttribute('data-testid') ?? '';
      occurrences.set(testId, (occurrences.get(testId) ?? 0) + 1);
    }
    return [...occurrences].filter(([, count]) => count > 1).map(([testId]) => testId);
  });
  expect(duplicates).toEqual([]);
});

test('every interactive element has a non-empty data-testid', { tag: ['@REQ-PAGE-05'] }, async ({ playground }) => {
  await playground.open();
  const { todo, modal } = playground;
  await todo.add('Meta check task');
  await expect(todo.items).toHaveCount(1);
  await expect(modal.confirmButton).toHaveCount(1);
  await expect(modal.cancelButton).toHaveCount(1);

  const report = await playground.interactiveElements.evaluateAll((elements) => {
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
