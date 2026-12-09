import { expect, test } from '@playwright/test';
import {
  type FailedTestEntry,
  type ReportData,
  renderReport,
} from '../../reporters/render-report';

const COUNTER_VALUE = "getByTestId('widget-counter').getByTestId('counter-value')";
const TOGGLE_STATUS = "getByTestId('widget-toggle').getByTestId('toggle-status')";
const HTML_ROOT = "locator('html')";
const LISTED_LIMIT = 20;
const LINE_LIMIT = 200;

function greenData(overrides: Partial<ReportData> = {}): ReportData {
  return {
    status: 'passed',
    passed: 88,
    failed: 0,
    flaky: 0,
    skipped: 0,
    failures: [],
    errors: [],
    ...overrides,
  };
}

function failure(overrides: Partial<FailedTestEntry> = {}): FailedTestEntry {
  return {
    location: 'tests/counter.spec.ts:12',
    title: 'counter increments',
    elements: [COUNTER_VALUE],
    errorLine: 'Error: expect(locator).toHaveText(expected) failed',
    ...overrides,
  };
}

function manyFailures(count: number, elements: readonly string[]): FailedTestEntry[] {
  return Array.from({ length: count }, (_, index) =>
    failure({ location: `tests/many.spec.ts:${index + 1}`, title: `case ${index + 1}`, elements }),
  );
}

function redData(failures: FailedTestEntry[]): ReportData {
  return greenData({
    status: 'failed',
    passed: 88 - failures.length,
    failed: failures.length,
    failures,
  });
}

function listedTestLines(report: string): string[] {
  return report.split('\n').filter((line) => line.startsWith('  - '));
}

test.describe('renderReport green run', () => {
  test('renders counters only', () => {
    expect(renderReport(greenData())).toBe(
      [
        '# Test report',
        '',
        '- Result: passed',
        '- Ran: 88',
        '- Passed: 88',
        '- Failed: 0',
        '- Skipped: 0',
        '',
      ].join('\n'),
    );
  });

  test('has no Failures or Errors section', () => {
    const report = renderReport(greenData());
    expect(report).not.toContain('## Failures');
    expect(report).not.toContain('## Errors');
  });

  test('is deterministic for the same input', () => {
    expect(renderReport(greenData())).toBe(renderReport(greenData()));
  });
});

test.describe('renderReport counters', () => {
  test('Ran is Passed plus Failed', () => {
    const report = renderReport(redData(manyFailures(3, [COUNTER_VALUE])));
    expect(report).toContain('- Ran: 88');
    expect(report).toContain('- Passed: 85');
    expect(report).toContain('- Failed: 3');
  });

  test('Skipped is separate from Ran', () => {
    const report = renderReport(greenData({ status: 'timedout', passed: 10, skipped: 78 }));
    expect(report).toContain('- Result: timedout');
    expect(report).toContain('- Ran: 10');
    expect(report).toContain('- Skipped: 78');
  });

  test('Flaky line appears only when flaky is above zero and counts into Ran', () => {
    expect(renderReport(greenData())).not.toContain('Flaky');
    const report = renderReport(greenData({ passed: 86, flaky: 2 }));
    expect(report).toContain('- Ran: 88');
    expect(report).toContain('- Flaky: 2');
  });
});

test.describe('renderReport failures', () => {
  test('shows the element and the test with file and line', () => {
    const report = renderReport(redData([failure()]));
    expect(report).toContain('## Failures');
    expect(report).toContain(`- Element: \`${COUNTER_VALUE}\` (1 test)`);
    expect(report).toContain('  - tests/counter.spec.ts:12 counter increments');
  });

  test('shows no locator in error with the first error line', () => {
    const report = renderReport(
      redData([failure({ elements: [], errorLine: 'Error: boom', title: 'plain expect' })]),
    );
    expect(report).toContain('- Element: no locator in error (1 test)');
    expect(report).toContain('  - tests/counter.spec.ts:12 plain expect (error: `Error: boom`)');
  });

  test('omits the error part when there is no error line', () => {
    const report = renderReport(redData([failure({ elements: [], errorLine: '' })]));
    expect(report).toContain('  - tests/counter.spec.ts:12 counter increments\n');
    expect(report).not.toContain('(error:');
  });

  test('lists every element of a multi-element failure once, in order', () => {
    const report = renderReport(redData([failure({ elements: [COUNTER_VALUE, TOGGLE_STATUS] })]));
    expect(report).toContain(`- Elements: \`${COUNTER_VALUE}\`, \`${TOGGLE_STATUS}\` (1 test)`);
  });

  test('groups failures with the same element set into one group', () => {
    const report = renderReport(redData(manyFailures(3, [HTML_ROOT])));
    expect(report.match(/^- Element/gm)).toHaveLength(1);
    expect(report).toContain(`- Element: \`${HTML_ROOT}\` (3 tests)`);
    expect(listedTestLines(report)).toHaveLength(3);
  });

  test('keeps groups with different element sets apart, in order of first appearance', () => {
    const report = renderReport(
      redData([
        failure({ title: 'a', elements: [COUNTER_VALUE] }),
        failure({ title: 'b', elements: [TOGGLE_STATUS] }),
        failure({ title: 'c', elements: [COUNTER_VALUE] }),
      ]),
    );
    const counterAt = report.indexOf(`- Element: \`${COUNTER_VALUE}\` (2 tests)`);
    const toggleAt = report.indexOf(`- Element: \`${TOGGLE_STATUS}\` (1 test)`);
    expect(counterAt).toBeGreaterThan(-1);
    expect(toggleAt).toBeGreaterThan(counterAt);
  });

  test('does not merge an element set with a different order', () => {
    const report = renderReport(
      redData([
        failure({ elements: [COUNTER_VALUE, TOGGLE_STATUS] }),
        failure({ elements: [TOGGLE_STATUS, COUNTER_VALUE] }),
      ]),
    );
    expect(report.match(/^- Elements/gm)).toHaveLength(2);
  });

  test('prints locator html as is', () => {
    const report = renderReport(redData(manyFailures(2, [HTML_ROOT])));
    expect(report).toContain(`\`${HTML_ROOT}\``);
  });
});

test.describe('renderReport limit', () => {
  test('lists at most 20 tests and counts the rest in one line', () => {
    const report = renderReport(redData(manyFailures(88, [HTML_ROOT])));
    expect(listedTestLines(report)).toHaveLength(LISTED_LIMIT);
    expect(report).toContain(`- Element: \`${HTML_ROOT}\` (88 tests)`);
    expect(report).toContain('+68 more');
    expect(report).toContain('- Failed: 88');
  });

  test('has no more line at exactly 20 tests', () => {
    const report = renderReport(redData(manyFailures(LISTED_LIMIT, [HTML_ROOT])));
    expect(listedTestLines(report)).toHaveLength(LISTED_LIMIT);
    expect(report).not.toContain(' more');
  });

  test('shares the limit across groups', () => {
    const report = renderReport(
      redData([...manyFailures(15, [HTML_ROOT]), ...manyFailures(15, [COUNTER_VALUE])]),
    );
    expect(listedTestLines(report)).toHaveLength(LISTED_LIMIT);
    expect(report).toContain('+10 more');
    expect(report).toContain(`- Element: \`${COUNTER_VALUE}\` (15 tests)`);
  });

  test('skips groups that start after the limit is used up', () => {
    const report = renderReport(
      redData([...manyFailures(20, [HTML_ROOT]), ...manyFailures(5, [COUNTER_VALUE])]),
    );
    expect(report).not.toContain(COUNTER_VALUE);
    expect(report).toContain('+5 more');
  });
});

test.describe('renderReport text safety', () => {
  test('collapses line breaks in the title and the error line', () => {
    const report = renderReport(
      redData([failure({ elements: [], title: 'multi\nline\n  title', errorLine: 'Error:\n  broken\nstuff' })]),
    );
    expect(report).toContain('counter.spec.ts:12 multi line title (error: `Error: broken stuff`)');
    expect(report).not.toContain('multi\nline');
  });

  test('cuts the error line to 200 characters', () => {
    const report = renderReport(redData([failure({ elements: [], errorLine: 'x'.repeat(500) })]));
    const expected = `${'x'.repeat(LINE_LIMIT - 3)}...`;
    expect(expected).toHaveLength(LINE_LIMIT);
    expect(report).toContain(`(error: \`${expected}\`)`);
  });

  test('keeps an error line of exactly 200 characters whole', () => {
    const line = 'y'.repeat(LINE_LIMIT);
    const report = renderReport(redData([failure({ elements: [], errorLine: line })]));
    expect(report).toContain(`\`${line}\``);
  });

  test('fences a locator that contains a backtick with a longer run', () => {
    const report = renderReport(redData([failure({ elements: ["locator('a`b')"] })]));
    expect(report).toContain("- Element: ``locator('a`b')`` (1 test)");
  });

  test('pads a locator that starts or ends with a backtick', () => {
    const report = renderReport(redData([failure({ elements: ['`tick`'] })]));
    expect(report).toContain('- Element: `` `tick` `` (1 test)');
  });

  test('keeps a pipe inside a locator', () => {
    const report = renderReport(redData([failure({ elements: ["getByText('a|b')"] })]));
    expect(report).toContain("- Element: `getByText('a|b')` (1 test)");
  });
});

test.describe('renderReport errors', () => {
  test('lists top-level errors in an Errors section', () => {
    const report = renderReport(
      greenData({ status: 'failed', passed: 0, errors: ['Error: No tests found'] }),
    );
    expect(report).toContain('- Result: failed');
    expect(report).toContain('- Ran: 0');
    expect(report).toContain('## Errors\n\n- `Error: No tests found`');
  });

  test('collapses and cuts top-level errors like error lines', () => {
    const report = renderReport(
      greenData({ status: 'failed', passed: 0, errors: [`SyntaxError:\n${'z'.repeat(400)}`] }),
    );
    const errorLine = report.split('\n').find((line) => line.startsWith('- `SyntaxError')) ?? '';
    expect(errorLine).toHaveLength(`- \`${'x'.repeat(LINE_LIMIT)}\``.length);
  });

  test('places Errors after Failures', () => {
    const report = renderReport({ ...redData([failure()]), errors: ['Error: late'] });
    expect(report.indexOf('## Errors')).toBeGreaterThan(report.indexOf('## Failures'));
  });
});
