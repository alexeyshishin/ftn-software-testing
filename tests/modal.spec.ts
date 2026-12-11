import { expect, test } from './support/fixtures';

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('dialog starts closed with no decision', { tag: ['@REQ-MODAL-01'] }, async ({ playground }) => {
  const { modal } = playground;
  await expect(modal.dialog).toBeHidden();
  await expect(modal.dialog).toHaveJSProperty('open', false);
  await expect(modal.confirmButton).toBeHidden();
  await expect(modal.cancelButton).toBeHidden();
  await expect(modal.result).toHaveText('No decision');
});

test('open button shows the dialog with its buttons', { tag: ['@REQ-MODAL-02'] }, async ({ playground }) => {
  const { modal } = playground;
  await modal.open();
  await expect(modal.dialog).toBeVisible();
  await expect(modal.dialog).toHaveJSProperty('open', true);
  await expect(modal.pageDialog).toBeVisible();
  await expect(modal.confirmButton).toBeVisible();
  await expect(modal.cancelButton).toBeVisible();
  await expect(modal.result).toHaveText('No decision');
});

test('confirm closes the dialog and reports Confirmed', { tag: ['@REQ-MODAL-03'] }, async ({ playground }) => {
  const { modal } = playground;
  await modal.open();
  await modal.confirm();
  await expect(modal.dialog).toBeHidden();
  await expect(modal.result).toHaveText('Confirmed');
});

test('cancel closes the dialog and reports Cancelled', { tag: ['@REQ-MODAL-03'] }, async ({ playground }) => {
  const { modal } = playground;
  await modal.open();
  await modal.cancel();
  await expect(modal.dialog).toBeHidden();
  await expect(modal.result).toHaveText('Cancelled');
});

test('Escape closes the dialog and reports Cancelled', { tag: ['@REQ-MODAL-03'] }, async ({ playground }) => {
  const { modal } = playground;
  await modal.open();
  await expect(modal.dialog).toBeVisible();
  await modal.pressEscape();
  await expect(modal.dialog).toBeHidden();
  await expect(modal.result).toHaveText('Cancelled');
});

test('Escape after a confirmed decision reports Cancelled, not the stale Confirmed', { tag: ['@REQ-MODAL-03', '@REQ-MODAL-04'] }, async ({ playground }) => {
  const { modal } = playground;
  await modal.open();
  await modal.confirm();
  await expect(modal.result).toHaveText('Confirmed');

  await modal.open();
  await expect(modal.dialog).toBeVisible();
  await modal.pressEscape();
  await expect(modal.dialog).toBeHidden();
  await expect(modal.result).toHaveText('Cancelled');
});

test('reopening the dialog clears the previous decision value', { tag: ['@REQ-MODAL-04'] }, async ({ playground }) => {
  const { modal } = playground;
  await modal.open();
  await modal.confirm();
  await expect(modal.dialog).toHaveJSProperty('returnValue', 'confirm');

  await modal.open();
  await expect(modal.dialog).toBeVisible();
  await expect(modal.dialog).toHaveJSProperty('returnValue', '');
});

test('the latest decision replaces the previous one', { tag: ['@REQ-MODAL-04'] }, async ({ playground }) => {
  const { modal } = playground;
  await modal.open();
  await modal.confirm();
  await expect(modal.result).toHaveText('Confirmed');

  await modal.open();
  await modal.cancel();
  await expect(modal.result).toHaveText('Cancelled');

  await modal.open();
  await modal.confirm();
  await expect(modal.result).toHaveText('Confirmed');
});

test('Escape while the dialog is closed keeps the current result', { tag: ['@REQ-MODAL-04'] }, async ({ playground }) => {
  const { modal } = playground;
  await modal.pressEscape();
  await expect(modal.dialog).toBeHidden();
  await expect(modal.result).toHaveText('No decision');

  await modal.open();
  await modal.confirm();
  await expect(modal.result).toHaveText('Confirmed');
  await modal.pressEscape();
  await expect(modal.dialog).toBeHidden();
  await expect(modal.result).toHaveText('Confirmed');

  await modal.open();
  await modal.cancel();
  await expect(modal.result).toHaveText('Cancelled');
  await modal.pressEscape();
  await expect(modal.dialog).toBeHidden();
  await expect(modal.result).toHaveText('Cancelled');
});
