import { expect, test, type Locator, type Page } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

interface FormFields {
  name: Locator;
  email: Locator;
  submit: Locator;
  reset: Locator;
  nameError: Locator;
  emailError: Locator;
  success: Locator;
}

function formFields(page: Page): FormFields {
  const form = widget(page, 'form');
  return {
    name: form.getByTestId('form-name'),
    email: form.getByTestId('form-email'),
    submit: form.getByTestId('form-submit'),
    reset: form.getByTestId('form-reset'),
    nameError: form.getByTestId('form-name-error'),
    emailError: form.getByTestId('form-email-error'),
    success: form.getByTestId('form-success'),
  };
}

async function fillAndSubmit(fields: FormFields, name: string, email: string): Promise<void> {
  await fields.name.fill(name);
  await fields.email.fill(email);
  await fields.submit.click();
}

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('form starts clean with native validation disabled', async ({ page }) => {
  const fields = formFields(page);
  await expect(widget(page, 'form').locator('form')).toHaveAttribute('novalidate');
  await expect(fields.nameError).toBeHidden();
  await expect(fields.emailError).toBeHidden();
  await expect(fields.success).toBeHidden();
  await expect(fields.name).toHaveAccessibleDescription('');
  await expect(fields.email).toHaveAccessibleDescription('');
});

test('invalid fields expose their error text as the accessible description', async ({ page }) => {
  const fields = formFields(page);
  await fields.submit.click();
  await expect(fields.name).toHaveAccessibleDescription('Name must be at least 2 characters');
  await expect(fields.email).toHaveAccessibleDescription('Enter a valid email');

  await fillAndSubmit(fields, 'Ann', 'ann@example.com');
  await expect(fields.name).toHaveAccessibleDescription('');
  await expect(fields.email).toHaveAccessibleDescription('');
});

test('reset removes the accessible description of invalid fields', async ({ page }) => {
  const fields = formFields(page);
  await fields.submit.click();
  await expect(fields.name).toHaveAccessibleDescription('Name must be at least 2 characters');
  await fields.reset.click();
  await expect(fields.name).toHaveAccessibleDescription('');
  await expect(fields.email).toHaveAccessibleDescription('');
});

test('surrounding whitespace is trimmed in the thank-you message', async ({ page }) => {
  const fields = formFields(page);
  await fillAndSubmit(fields, '  Ann  ', 'ann@example.com');
  await expect(fields.success).toHaveText('Thanks, Ann!');
});

test('empty submit shows both errors and marks fields invalid', async ({ page }) => {
  const fields = formFields(page);
  await fields.submit.click();
  await expect(fields.nameError).toBeVisible();
  await expect(fields.nameError).toHaveText('Name must be at least 2 characters');
  await expect(fields.emailError).toBeVisible();
  await expect(fields.emailError).toHaveText('Enter a valid email');
  await expect(fields.name).toHaveAttribute('aria-invalid', 'true');
  await expect(fields.email).toHaveAttribute('aria-invalid', 'true');
  await expect(fields.success).toBeHidden();
});

test('invalid email alone shows only the email error', async ({ page }) => {
  const fields = formFields(page);
  await fillAndSubmit(fields, 'Ann', 'a@b');
  await expect(fields.emailError).toBeVisible();
  await expect(fields.nameError).toBeHidden();
  await expect(fields.email).toHaveAttribute('aria-invalid', 'true');
  await expect(fields.name).not.toHaveAttribute('aria-invalid', 'true');
  await expect(fields.success).toBeHidden();
});

test('one-character name alone shows only the name error', async ({ page }) => {
  const fields = formFields(page);
  await fillAndSubmit(fields, 'a', 'ann@example.com');
  await expect(fields.nameError).toBeVisible();
  await expect(fields.emailError).toBeHidden();
  await expect(fields.name).toHaveAttribute('aria-invalid', 'true');
  await expect(fields.email).not.toHaveAttribute('aria-invalid', 'true');
  await expect(fields.success).toBeHidden();
});

test('whitespace around a one-character name does not make it valid', async ({ page }) => {
  const fields = formFields(page);
  await fillAndSubmit(fields, '   a   ', 'ann@example.com');
  await expect(fields.nameError).toBeVisible();
  await expect(fields.success).toBeHidden();
});

test('two-character name is the shortest valid name', async ({ page }) => {
  const fields = formFields(page);
  await fillAndSubmit(fields, 'Al', 'al@example.com');
  await expect(fields.success).toBeVisible();
  await expect(fields.success).toHaveText('Thanks, Al!');
  await expect(fields.nameError).toBeHidden();
});

test('valid submit shows the thank-you message and no errors', async ({ page }) => {
  const fields = formFields(page);
  await fillAndSubmit(fields, 'Ann', 'ann@example.com');
  await expect(fields.success).toBeVisible();
  await expect(fields.success).toHaveText('Thanks, Ann!');
  await expect(fields.nameError).toBeHidden();
  await expect(fields.emailError).toBeHidden();
  await expect(fields.name).not.toHaveAttribute('aria-invalid', 'true');
  await expect(fields.email).not.toHaveAttribute('aria-invalid', 'true');
});

test('invalid resubmit hides the previous thank-you message', async ({ page }) => {
  const fields = formFields(page);
  await fillAndSubmit(fields, 'Ann', 'ann@example.com');
  await expect(fields.success).toBeVisible();
  await expect(fields.success).toHaveText('Thanks, Ann!');

  await fillAndSubmit(fields, 'a', 'ann@example.com');
  await expect(fields.success).toBeHidden();
  await expect(fields.nameError).toBeVisible();
});

test('correcting the fields clears errors and aria-invalid', async ({ page }) => {
  const fields = formFields(page);
  await fields.submit.click();
  await expect(fields.nameError).toBeVisible();
  await expect(fields.emailError).toBeVisible();

  await fillAndSubmit(fields, 'Ann', 'ann@example.com');
  await expect(fields.nameError).toBeHidden();
  await expect(fields.emailError).toBeHidden();
  await expect(fields.name).not.toHaveAttribute('aria-invalid', 'true');
  await expect(fields.email).not.toHaveAttribute('aria-invalid', 'true');
  await expect(fields.success).toHaveText('Thanks, Ann!');
});

test('reset clears the values, errors and success message', async ({ page }) => {
  const fields = formFields(page);
  await fillAndSubmit(fields, 'Ann', 'ann@example.com');
  await expect(fields.success).toBeVisible();
  await fields.reset.click();
  await expect(fields.name).toHaveValue('');
  await expect(fields.email).toHaveValue('');
  await expect(fields.success).toBeHidden();

  await fields.submit.click();
  await expect(fields.nameError).toBeVisible();
  await fields.reset.click();
  await expect(fields.nameError).toBeHidden();
  await expect(fields.emailError).toBeHidden();
  await expect(fields.name).not.toHaveAttribute('aria-invalid', 'true');
});
