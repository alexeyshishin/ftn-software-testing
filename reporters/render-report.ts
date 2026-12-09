export interface FailedTestEntry {
  location: string;
  title: string;
  elements: readonly string[];
  errorLine: string;
}

export interface ReportData {
  status: string;
  passed: number;
  failed: number;
  flaky: number;
  skipped: number;
  failures: readonly FailedTestEntry[];
  errors: readonly string[];
}

interface FailureGroup {
  elements: readonly string[];
  tests: FailedTestEntry[];
}

const MAX_LISTED_TESTS = 20;
const MAX_LINE_LENGTH = 200;
const ELLIPSIS = '...';
const NO_LOCATOR_LABEL = 'no locator in error';
const WHITESPACE_PATTERN = /\s+/g;
const BACKTICK_RUN_PATTERN = /`+/g;
const LIST_INDENT = '  ';

function collapseWhitespace(text: string): string {
  return text.replace(WHITESPACE_PATTERN, ' ').trim();
}

function truncate(text: string): string {
  if (text.length <= MAX_LINE_LENGTH) {
    return text;
  }
  return `${text.slice(0, MAX_LINE_LENGTH - ELLIPSIS.length)}${ELLIPSIS}`;
}

function summarize(text: string): string {
  return truncate(collapseWhitespace(text));
}

function longestBacktickRun(text: string): number {
  const runs = [...text.matchAll(BACKTICK_RUN_PATTERN)].map((match) => match[0].length);
  return Math.max(0, ...runs);
}

function codeSpan(text: string): string {
  const fence = '`'.repeat(longestBacktickRun(text) + 1);
  const touchesBacktick = text.startsWith('`') || text.endsWith('`');
  const body = touchesBacktick ? ` ${text} ` : text;
  return `${fence}${body}${fence}`;
}

function testsLabel(count: number): string {
  return count === 1 ? '1 test' : `${count} tests`;
}

function groupByElements(failures: readonly FailedTestEntry[]): FailureGroup[] {
  const groups = new Map<string, FailureGroup>();
  for (const failure of failures) {
    const key = JSON.stringify(failure.elements);
    const group = groups.get(key) ?? { elements: failure.elements, tests: [] };
    group.tests.push(failure);
    groups.set(key, group);
  }
  return [...groups.values()];
}

function renderHeader(data: ReportData): string[] {
  const ran = data.passed + data.failed + data.flaky;
  const flakyLine = data.flaky > 0 ? [`- Flaky: ${data.flaky}`] : [];
  return [
    '# Test report',
    '',
    `- Result: ${data.status}`,
    `- Ran: ${ran}`,
    `- Passed: ${data.passed}`,
    `- Failed: ${data.failed}`,
    ...flakyLine,
    `- Skipped: ${data.skipped}`,
  ];
}

function renderElements(elements: readonly string[]): string {
  if (elements.length === 0) {
    return `Element: ${NO_LOCATOR_LABEL}`;
  }
  const label = elements.length === 1 ? 'Element' : 'Elements';
  return `${label}: ${elements.map(codeSpan).join(', ')}`;
}

function renderTest(test: FailedTestEntry): string {
  const base = `${LIST_INDENT}- ${test.location} ${collapseWhitespace(test.title)}`;
  const errorLine = summarize(test.errorLine);
  if (test.elements.length > 0 || errorLine === '') {
    return base;
  }
  return `${base} (error: ${codeSpan(errorLine)})`;
}

function renderFailures(failures: readonly FailedTestEntry[]): string[] {
  const lines = ['', '## Failures', ''];
  let listed = 0;
  for (const group of groupByElements(failures)) {
    if (listed >= MAX_LISTED_TESTS) {
      break;
    }
    lines.push(`- ${renderElements(group.elements)} (${testsLabel(group.tests.length)})`);
    const visible = group.tests.slice(0, MAX_LISTED_TESTS - listed);
    lines.push(...visible.map(renderTest));
    listed += visible.length;
  }
  const hidden = failures.length - listed;
  if (hidden > 0) {
    lines.push('', `+${hidden} more`);
  }
  return lines;
}

function renderErrors(errors: readonly string[]): string[] {
  return ['', '## Errors', '', ...errors.map((error) => `- ${codeSpan(summarize(error))}`)];
}

export function renderReport(data: ReportData): string {
  const lines = [
    ...renderHeader(data),
    ...(data.failures.length > 0 ? renderFailures(data.failures) : []),
    ...(data.errors.length > 0 ? renderErrors(data.errors) : []),
  ];
  return `${lines.join('\n')}\n`;
}
