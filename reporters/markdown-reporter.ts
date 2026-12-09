import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestError,
} from '@playwright/test/reporter';
import { extractUniqueLocators, firstErrorLine } from './failed-element';
import { type FailedTestEntry, renderReport } from './render-report';

interface MarkdownReporterOptions {
  outputFile?: string;
}

interface OutcomeCounts {
  passed: number;
  failed: number;
  flaky: number;
  skipped: number;
}

const DEFAULT_OUTPUT_FILE = 'test-report/report.md';
const UNKNOWN_ERROR = 'unknown error';

function errorText(error: TestError): string {
  return error.message ?? error.stack ?? error.value ?? '';
}

function toFailedEntry(test: TestCase): FailedTestEntry {
  const messages = (test.results.at(-1)?.errors ?? []).map(errorText);
  const relativeFile = path.relative(process.cwd(), test.location.file).split(path.sep).join('/');
  return {
    location: `${relativeFile}:${test.location.line}`,
    title: test.title,
    elements: extractUniqueLocators(messages),
    errorLine: firstErrorLine(messages),
  };
}

function classify(tests: readonly TestCase[]): { counts: OutcomeCounts; failures: FailedTestEntry[] } {
  const counts: OutcomeCounts = { passed: 0, failed: 0, flaky: 0, skipped: 0 };
  const failures: FailedTestEntry[] = [];
  for (const test of tests) {
    const outcome = test.outcome();
    if (outcome === 'expected') {
      counts.passed++;
    } else if (outcome === 'flaky') {
      counts.flaky++;
    } else if (outcome === 'unexpected') {
      counts.failed++;
      failures.push(toFailedEntry(test));
    } else {
      counts.skipped++;
    }
  }
  return { counts, failures };
}

class MarkdownReporter implements Reporter {
  private readonly outputPath: string;
  private suite: Suite | undefined;
  private readonly errors: string[] = [];

  constructor(options: MarkdownReporterOptions = {}) {
    this.outputPath = path.resolve(process.cwd(), options.outputFile ?? DEFAULT_OUTPUT_FILE);
  }

  onBegin(_config: FullConfig, suite: Suite): void {
    this.suite = suite;
    rmSync(this.outputPath, { force: true });
  }

  onError(error: TestError): void {
    this.errors.push(firstErrorLine([errorText(error)]) || UNKNOWN_ERROR);
  }

  onEnd(result: FullResult): void {
    const { counts, failures } = classify(this.suite?.allTests() ?? []);
    const markdown = renderReport({
      status: result.status,
      ...counts,
      failures,
      errors: this.errors,
    });
    mkdirSync(path.dirname(this.outputPath), { recursive: true });
    writeFileSync(this.outputPath, markdown);
  }

  printsToStdio(): boolean {
    return false;
  }
}

export default MarkdownReporter;
