import type { FormWidget } from './pages/form-widget';
import { expect, test } from './support/fixtures';

const VALID_NAME = 'Ann';

async function expectOnlyEmailRejected(form: FormWidget): Promise<void> {
  await expect(form.emailError).toBeVisible();
  await expect(form.email).toHaveAttribute('aria-invalid', 'true');
  await expect(form.nameError).toBeHidden();
  await expect(form.success).toBeHidden();
}

async function expectEmailAccepted(form: FormWidget): Promise<void> {
  await expect(form.emailError).toBeHidden();
  await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
  await expect(form.success).toHaveText(`Thanks, ${VALID_NAME}!`);
}

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('form starts clean with native validation disabled', { tag: ['@REQ-FORM-01'] }, async ({ playground }) => {
  const { form } = playground;
  await expect(form.formElement).toHaveAttribute('novalidate');
  await expect(form.nameError).toBeHidden();
  await expect(form.emailError).toBeHidden();
  await expect(form.success).toBeHidden();
  await expect(form.name).toHaveAccessibleDescription('');
  await expect(form.email).toHaveAccessibleDescription('');
});

test('invalid fields expose their error text as the accessible description', { tag: ['@REQ-FORM-04'] }, async ({ playground }) => {
  const { form } = playground;
  await form.submit();
  await expect(form.name).toHaveAccessibleDescription('Name must be at least 2 characters');
  await expect(form.email).toHaveAccessibleDescription('Enter a valid email');

  await form.fillAndSubmit('Ann', 'ann@example.com');
  await expect(form.name).toHaveAccessibleDescription('');
  await expect(form.email).toHaveAccessibleDescription('');
});

test('reset removes the accessible description of invalid fields', { tag: ['@REQ-FORM-06'] }, async ({ playground }) => {
  const { form } = playground;
  await form.submit();
  await expect(form.name).toHaveAccessibleDescription('Name must be at least 2 characters');
  await form.reset();
  await expect(form.name).toHaveAccessibleDescription('');
  await expect(form.email).toHaveAccessibleDescription('');
});

test('surrounding whitespace is trimmed in the thank-you message', { tag: ['@REQ-FORM-02', '@REQ-FORM-05'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit('  Ann  ', 'ann@example.com');
  await expect(form.success).toHaveText('Thanks, Ann!');
});

test('empty submit shows both errors and marks fields invalid', { tag: ['@REQ-FORM-02', '@REQ-FORM-03', '@REQ-FORM-04'] }, async ({ playground }) => {
  const { form } = playground;
  await form.submit();
  await expect(form.nameError).toBeVisible();
  await expect(form.nameError).toHaveText('Name must be at least 2 characters');
  await expect(form.emailError).toBeVisible();
  await expect(form.emailError).toHaveText('Enter a valid email');
  await expect(form.name).toHaveAttribute('aria-invalid', 'true');
  await expect(form.email).toHaveAttribute('aria-invalid', 'true');
  await expect(form.success).toBeHidden();
});

test('invalid email alone shows only the email error', { tag: ['@REQ-FORM-03', '@REQ-FORM-04'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit('Ann', 'a@b');
  await expect(form.emailError).toBeVisible();
  await expect(form.nameError).toBeHidden();
  await expect(form.email).toHaveAttribute('aria-invalid', 'true');
  await expect(form.name).not.toHaveAttribute('aria-invalid', 'true');
  await expect(form.success).toBeHidden();
});

test('one-character name alone shows only the name error', { tag: ['@REQ-FORM-02', '@REQ-FORM-04'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit('a', 'ann@example.com');
  await expect(form.nameError).toBeVisible();
  await expect(form.emailError).toBeHidden();
  await expect(form.name).toHaveAttribute('aria-invalid', 'true');
  await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
  await expect(form.success).toBeHidden();
});

test('whitespace around a one-character name does not make it valid', { tag: ['@REQ-FORM-02'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit('   a   ', 'ann@example.com');
  await expect(form.nameError).toBeVisible();
  await expect(form.success).toBeHidden();
});

test('two-character name is the shortest valid name', { tag: ['@REQ-FORM-02', '@REQ-FORM-05'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit('Al', 'al@example.com');
  await expect(form.success).toBeVisible();
  await expect(form.success).toHaveText('Thanks, Al!');
  await expect(form.nameError).toBeHidden();
});

test('valid submit shows the thank-you message and no errors', { tag: ['@REQ-FORM-04', '@REQ-FORM-05'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit('Ann', 'ann@example.com');
  await expect(form.success).toBeVisible();
  await expect(form.success).toHaveText('Thanks, Ann!');
  await expect(form.nameError).toBeHidden();
  await expect(form.emailError).toBeHidden();
  await expect(form.name).not.toHaveAttribute('aria-invalid', 'true');
  await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
});

test('invalid resubmit hides the previous thank-you message', { tag: ['@REQ-FORM-05'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit('Ann', 'ann@example.com');
  await expect(form.success).toBeVisible();
  await expect(form.success).toHaveText('Thanks, Ann!');

  await form.fillAndSubmit('a', 'ann@example.com');
  await expect(form.success).toBeHidden();
  await expect(form.nameError).toBeVisible();
});

test('correcting the fields clears errors and aria-invalid', { tag: ['@REQ-FORM-04', '@REQ-FORM-05'] }, async ({ playground }) => {
  const { form } = playground;
  await form.submit();
  await expect(form.nameError).toBeVisible();
  await expect(form.emailError).toBeVisible();

  await form.fillAndSubmit('Ann', 'ann@example.com');
  await expect(form.nameError).toBeHidden();
  await expect(form.emailError).toBeHidden();
  await expect(form.name).not.toHaveAttribute('aria-invalid', 'true');
  await expect(form.email).not.toHaveAttribute('aria-invalid', 'true');
  await expect(form.success).toHaveText('Thanks, Ann!');
});

test('reset clears the values, errors and success message', { tag: ['@REQ-FORM-06'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit('Ann', 'ann@example.com');
  await expect(form.success).toBeVisible();
  await form.reset();
  await expect(form.name).toHaveValue('');
  await expect(form.email).toHaveValue('');
  await expect(form.success).toBeHidden();

  await form.submit();
  await expect(form.nameError).toBeVisible();
  await form.reset();
  await expect(form.nameError).toBeHidden();
  await expect(form.emailError).toBeHidden();
  await expect(form.name).not.toHaveAttribute('aria-invalid', 'true');
});

test('whitespace-only name is rejected', { tag: ['@REQ-FORM-02', '@REQ-FORM-04'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit('  ', 'ann@example.com');
  await expect(form.nameError).toBeVisible();
  await expect(form.name).toHaveAttribute('aria-invalid', 'true');
  await expect(form.emailError).toBeHidden();
  await expect(form.success).toBeHidden();
});

test('email without @ is rejected', { tag: ['@REQ-FORM-03'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit(VALID_NAME, 'annexample.com');
  await expectOnlyEmailRejected(form);
});

test('email with a space inside is rejected', { tag: ['@REQ-FORM-03'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit(VALID_NAME, 'ann @example.com');
  await expectOnlyEmailRejected(form);
});

test('email with two @ signs is rejected', { tag: ['@REQ-FORM-03'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit(VALID_NAME, 'ann@@example.com');
  await expectOnlyEmailRejected(form);
});

test('email with a subdomain is accepted', { tag: ['@REQ-FORM-03', '@REQ-FORM-05'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit(VALID_NAME, 'ann@mail.example.com');
  await expectEmailAccepted(form);
});

test('surrounding spaces in the email are stripped by the browser', { tag: ['@REQ-FORM-03', '@REQ-FORM-05'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit(VALID_NAME, '  ann@example.com  ');
  await expect(form.email).toHaveValue('ann@example.com');
  await expectEmailAccepted(form);
});

test('email with a trailing dot is accepted by the current pattern', { tag: ['@REQ-FORM-03', '@REQ-FORM-05'] }, async ({ playground }) => {
  const { form } = playground;
  await form.fillAndSubmit(VALID_NAME, 'a@b.c.');
  await expectEmailAccepted(form);
});
