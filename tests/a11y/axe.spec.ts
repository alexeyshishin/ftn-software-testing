import type { AxeViolation } from '../pages/axe-scanner';
import { expect, test } from '../support/fixtures';
import { WIDGET_NAMES } from '../support/playground';

const WHITESPACE_PATTERN = /\s+/g;

type AxeNode = AxeViolation['nodes'][number];

function formatTarget(node: AxeNode): string {
  return node.target.flat().join(' >>> ');
}

function violationHeadline(violation: AxeViolation): string {
  const targets = violation.nodes.map(formatTarget).join(', ');
  return `${violation.id} at ${targets}`;
}

function nodeDetails(node: AxeNode): string[] {
  const fix = (node.failureSummary ?? '').replace(WHITESPACE_PATTERN, ' ').trim();
  return [`  target: ${formatTarget(node)}`, `  html: ${node.html}`, `  fix: ${fix}`];
}

function violationDetails(violation: AxeViolation): string[] {
  const impact = violation.impact ?? 'unknown';
  const summary = `- ${violation.id} (${impact}): ${violation.help} ${violation.helpUrl}`;
  return [summary, ...violation.nodes.flatMap(nodeDetails)];
}

function describeViolations(scope: string, violations: readonly AxeViolation[]): string {
  const headline = `axe found ${violations.length} violation(s) in ${scope}: ${violations.map(violationHeadline).join('; ')}`;
  return [headline, ...violations.flatMap(violationDetails)].join('\n');
}

function expectNoViolations(scope: string, violations: readonly AxeViolation[]): void {
  expect(violations.map(violationHeadline), describeViolations(scope, violations)).toEqual([]);
}

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('whole page has no WCAG 2.1 A/AA violations', { tag: ['@REQ-A11Y-01'] }, async ({ playground }) => {
  expectNoViolations('the whole page', await playground.axe.scanPage());
});

for (const name of WIDGET_NAMES) {
  test(`${name} section has no WCAG 2.1 A/AA violations`, { tag: ['@REQ-A11Y-02'] }, async ({ playground }) => {
    expectNoViolations(`section ${name}`, await playground.axe.scanSection(name));
  });
}

test('open modal dialog has no WCAG 2.1 A/AA violations', { tag: ['@REQ-A11Y-03'] }, async ({ playground }) => {
  const { modal } = playground;
  await modal.open();
  await expect(modal.dialog).toBeVisible();
  expectNoViolations('section modal with the dialog open', await playground.axe.scanSection('modal'));
});

test('invalid form with visible errors has no WCAG 2.1 A/AA violations', { tag: ['@REQ-A11Y-03'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit('A', 'not-an-email');
  await expect(form.nameError).toBeVisible();
  await expect(form.emailError).toBeVisible();
  await expect(form.name).toHaveAttribute('aria-invalid', 'true');
  expectNoViolations('section form with validation errors', await playground.axe.scanSection('form'));
});

test('submitted form with success message has no WCAG 2.1 A/AA violations', { tag: ['@REQ-A11Y-03'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit('Ann', 'ann@example.com');
  await expect(form.success).toBeVisible();
  expectNoViolations('section form after a successful submit', await playground.axe.scanSection('form'));
});

test('todo list with active and done tasks has no WCAG 2.1 A/AA violations', { tag: ['@REQ-A11Y-03'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('Write tests');
  await todo.add('Ship release');
  await todo.complete(0);
  await expect(todo.items).toHaveCount(2);
  await expect(todo.itemToggle(0)).toBeChecked();
  await expect(todo.itemToggle(1)).not.toBeChecked();
  expectNoViolations('section todo with active and done tasks', await playground.axe.scanSection('todo'));
});

test('expanded accordion has no WCAG 2.1 A/AA violations', { tag: ['@REQ-A11Y-03'] }, async ({ playground }) => {
  const { accordion } = playground;
  await accordion.clickTrigger(1);
  await expect(accordion.panel(1)).toBeVisible();
  expectNoViolations('section accordion with panel 1 expanded', await playground.axe.scanSection('accordion'));
});

test('shown tooltip has no WCAG 2.1 A/AA violations', { tag: ['@REQ-A11Y-03'] }, async ({ playground }) => {
  const { tooltip } = playground;
  await tooltip.hoverTrigger();
  await expect(tooltip.content).toBeVisible();
  expectNoViolations('section tooltip with the tooltip shown', await playground.axe.scanSection('tooltip'));
});
