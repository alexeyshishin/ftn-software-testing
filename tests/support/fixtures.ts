import { test as base, expect, type Page, type Route } from '@playwright/test';
import { countOccurrences, type Fault, findFault } from '../faults/catalog';
import { PlaygroundPage } from '../pages/playground-page';

export const FAULT_INJECTION_ERROR = 'Fault injection error';

interface FaultInjection {
  problems: string[];
  applied: boolean;
}

function faultFromEnv(env: NodeJS.ProcessEnv): Fault | undefined {
  const id = (env.BUG ?? '').trim();
  if (id === '') {
    return undefined;
  }
  return findFault(id);
}

const activeFault = faultFromEnv(process.env);

async function fulfillWithFault(route: Route, fault: Fault, injection: FaultInjection): Promise<void> {
  const response = await route.fetch();
  const source = await response.text();
  const occurrences = countOccurrences(source, fault.find);
  if (occurrences !== 1) {
    injection.problems.push(
      `${FAULT_INJECTION_ERROR}: "${fault.id}" expected 1 occurrence of its find fragment in ${route.request().url()}, got ${occurrences}`,
    );
    await route.fulfill({ response });
    return;
  }
  injection.applied = true;
  await route.fulfill({
    status: response.status(),
    contentType: response.headers()['content-type'],
    body: source.replace(fault.find, fault.replace),
  });
}

async function injectFault(page: Page, fault: Fault): Promise<FaultInjection> {
  const injection: FaultInjection = { problems: [], applied: false };
  await page.route(`**/widgets/${fault.widget}.js`, (route) => fulfillWithFault(route, fault, injection));
  return injection;
}

function assertInjected(fault: Fault, injection: FaultInjection): void {
  if (injection.problems.length > 0) {
    throw new Error(injection.problems.join('\n'));
  }
  if (!injection.applied) {
    throw new Error(`${FAULT_INJECTION_ERROR}: "${fault.id}" was not applied, widgets/${fault.widget}.js was never requested`);
  }
}

interface PlaygroundFixtures {
  playground: PlaygroundPage;
}

export const test = base.extend<PlaygroundFixtures>({
  page: async ({ page }, use) => {
    if (!activeFault) {
      await use(page);
      return;
    }
    const injection = await injectFault(page, activeFault);
    await use(page);
    assertInjected(activeFault, injection);
  },
  playground: async ({ page }, use) => {
    await use(new PlaygroundPage(page));
  },
});

export { expect };
