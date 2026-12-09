import { defineConfig, devices } from '@playwright/test';

const VIEWPORT = { width: 1280, height: 720 };

const MISSING_BASE_URL_HELP =
  'BASE_URL is required. Example: BASE_URL=http://localhost:8080/ npm test';

function resolveBaseUrl(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (trimmed === '') {
    throw new Error(MISSING_BASE_URL_HELP);
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`BASE_URL is not a valid URL: "${trimmed}". ${MISSING_BASE_URL_HELP}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`BASE_URL must use http or https: "${trimmed}". ${MISSING_BASE_URL_HELP}`);
  }
  const lastSegment = parsed.pathname.split('/').pop() ?? '';
  if (lastSegment.includes('.')) {
    throw new Error(
      `BASE_URL must point to a directory, not a file: "${trimmed}". Example: BASE_URL=https://user.github.io/repo/ npm test`,
    );
  }
  parsed.search = '';
  parsed.hash = '';
  if (!parsed.pathname.endsWith('/')) {
    parsed.pathname = `${parsed.pathname}/`;
  }
  return parsed.toString();
}

const CI_WORKERS = 3;
const LOCAL_WORKERS = 1;
const CI_GLOBAL_TIMEOUT_MS = 10 * 60 * 1000;
const NO_GLOBAL_TIMEOUT_MS = 0;
const FALSY_CI_VALUES = ['', 'false', '0'];
const REPORT_FILE = 'test-report/report.md';

function isCi(env: NodeJS.ProcessEnv): boolean {
  return !FALSY_CI_VALUES.includes((env.CI ?? '').trim().toLowerCase());
}

const ci = isCi(process.env);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: 0,
  workers: ci ? CI_WORKERS : LOCAL_WORKERS,
  forbidOnly: ci,
  globalTimeout: ci ? CI_GLOBAL_TIMEOUT_MS : NO_GLOBAL_TIMEOUT_MS,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['./reporters/markdown-reporter.ts', { outputFile: REPORT_FILE }],
  ],
  use: {
    baseURL: resolveBaseUrl(process.env.BASE_URL),
    locale: 'en-US',
    viewport: VIEWPORT,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: VIEWPORT },
    },
  ],
});
