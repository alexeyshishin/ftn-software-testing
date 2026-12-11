import { expect, test } from './support/fixtures';

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('tooltip is hidden by default and linked to its trigger', { tag: ['@REQ-TOOLTIP-01'] }, async ({ playground }) => {
  const { tooltip } = playground;
  await expect(tooltip.content).toBeHidden();
  await expect(tooltip.content).toHaveText('Tooltip text');
  await expect(tooltip.content).toHaveAttribute('role', 'tooltip');
  const contentId = await tooltip.content.getAttribute('id');
  expect(contentId).toBeTruthy();
  await expect(tooltip.trigger).toHaveAttribute('aria-describedby', contentId ?? '');
});

test('hovering the trigger shows the tooltip and leaving hides it', { tag: ['@REQ-TOOLTIP-02'] }, async ({ playground }) => {
  const { tooltip } = playground;
  await tooltip.hoverTrigger();
  await expect(tooltip.content).toBeVisible();
  await expect(tooltip.tooltipByRole).toHaveText('Tooltip text');

  await tooltip.moveMouseAway();
  await expect(tooltip.content).toBeHidden();
});

test('focusing the trigger shows the tooltip and blur hides it', { tag: ['@REQ-TOOLTIP-02'] }, async ({ playground }) => {
  const { tooltip } = playground;
  await tooltip.focusTrigger();
  await expect(tooltip.content).toBeVisible();

  await tooltip.blurTrigger();
  await expect(tooltip.content).toBeHidden();
});

test('tooltip can be shown again after being hidden', { tag: ['@REQ-TOOLTIP-02'] }, async ({ playground }) => {
  const { tooltip } = playground;
  await tooltip.hoverTrigger();
  await expect(tooltip.content).toBeVisible();
  await tooltip.moveMouseAway();
  await expect(tooltip.content).toBeHidden();
  await tooltip.hoverTrigger();
  await expect(tooltip.content).toBeVisible();
});
