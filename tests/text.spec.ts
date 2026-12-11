import { expect, test } from './support/fixtures';

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('text field starts empty with clear disabled', { tag: ['@REQ-TEXT-01'] }, async ({ playground }) => {
  const { text } = playground;
  await expect(text.input).toHaveValue('');
  await expect(text.input).toHaveAttribute('maxlength', '20');
  await expect(text.echo).toHaveText('(empty)');
  await expect(text.count).toHaveText('0 / 20');
  await expect(text.clearButton).toBeDisabled();
});

test('typing echoes the value and updates the counter', { tag: ['@REQ-TEXT-02'] }, async ({ playground }) => {
  const { text } = playground;
  await text.fill('hello');
  await expect(text.echo).toHaveText('hello');
  await expect(text.count).toHaveText('5 / 20');
  await expect(text.clearButton).toBeEnabled();
});

test('input is limited to 20 characters', { tag: ['@REQ-TEXT-03'] }, async ({ playground }) => {
  const { text } = playground;
  await text.typeSequentially('abcdefghijklmnopqrstuvwxy');
  await expect(text.input).toHaveValue('abcdefghijklmnopqrst');
  await expect(text.echo).toHaveText('abcdefghijklmnopqrst');
  await expect(text.count).toHaveText('20 / 20');
});

test('clear empties the field and disables itself', { tag: ['@REQ-TEXT-04'] }, async ({ playground }) => {
  const { text } = playground;
  await text.fill('something');
  await text.clear();
  await expect(text.input).toHaveValue('');
  await expect(text.echo).toHaveText('(empty)');
  await expect(text.count).toHaveText('0 / 20');
  await expect(text.clearButton).toBeDisabled();
});

test('deleting all typed characters restores the empty state', { tag: ['@REQ-TEXT-02'] }, async ({ playground }) => {
  const { text } = playground;
  await text.fill('abc');
  await text.fill('');
  await expect(text.echo).toHaveText('(empty)');
  await expect(text.count).toHaveText('0 / 20');
  await expect(text.clearButton).toBeDisabled();
});

test('typing 19 characters keeps all 19', { tag: ['@REQ-TEXT-02', '@REQ-TEXT-03'] }, async ({ playground }) => {
  const { text } = playground;
  await text.typeSequentially('abcdefghijklmnopqrs');
  await expect(text.input).toHaveValue('abcdefghijklmnopqrs');
  await expect(text.echo).toHaveText('abcdefghijklmnopqrs');
  await expect(text.count).toHaveText('19 / 20');
});

test('typing 20 characters fills the field to the limit', { tag: ['@REQ-TEXT-02', '@REQ-TEXT-03'] }, async ({ playground }) => {
  const { text } = playground;
  await text.typeSequentially('abcdefghijklmnopqrst');
  await expect(text.input).toHaveValue('abcdefghijklmnopqrst');
  await expect(text.echo).toHaveText('abcdefghijklmnopqrst');
  await expect(text.count).toHaveText('20 / 20');
});

test('typing 21 characters drops the 21st', { tag: ['@REQ-TEXT-03'] }, async ({ playground }) => {
  const { text } = playground;
  await text.typeSequentially('abcdefghijklmnopqrstu');
  await expect(text.input).toHaveValue('abcdefghijklmnopqrst');
  await expect(text.echo).toHaveText('abcdefghijklmnopqrst');
  await expect(text.count).toHaveText('20 / 20');
});

test('clear moves focus back to the text field', { tag: ['@REQ-TEXT-04'] }, async ({ playground }) => {
  const { text } = playground;
  await text.fill('abc');
  await text.clear();
  await expect(text.input).toBeFocused();
});
