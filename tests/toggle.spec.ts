import { expect, test } from './support/fixtures';

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('toggle starts off', { tag: ['@REQ-TOGGLE-01'] }, async ({ playground }) => {
  const { toggle } = playground;
  await expect(toggle.switchByRole).toHaveAttribute('aria-checked', 'false');
  await expect(toggle.switchControl).toHaveAttribute('aria-checked', 'false');
  await expect(toggle.status).toHaveText('Off');
});

test('click turns toggle on', { tag: ['@REQ-TOGGLE-02'] }, async ({ playground }) => {
  const { toggle } = playground;
  await toggle.clickSwitch();
  await expect(toggle.switchControl).toHaveAttribute('aria-checked', 'true');
  await expect(toggle.status).toHaveText('On');
});

test('second click turns toggle off again', { tag: ['@REQ-TOGGLE-02'] }, async ({ playground }) => {
  const { toggle } = playground;
  await toggle.clickSwitch();
  await toggle.clickSwitch();
  await expect(toggle.switchControl).toHaveAttribute('aria-checked', 'false');
  await expect(toggle.status).toHaveText('Off');
});

test('Space key toggles the switch when focused', { tag: ['@REQ-TOGGLE-02'] }, async ({ playground }) => {
  const { toggle } = playground;
  await toggle.focusSwitch();
  await toggle.pressSpace();
  await expect(toggle.switchControl).toHaveAttribute('aria-checked', 'true');
  await expect(toggle.status).toHaveText('On');
  await toggle.pressSpace();
  await expect(toggle.switchControl).toHaveAttribute('aria-checked', 'false');
  await expect(toggle.status).toHaveText('Off');
});
