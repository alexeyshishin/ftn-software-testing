import { expect, test, type Locator, type Page } from '@playwright/test';
import { openPlayground, widget } from './support/playground';

function todoWidget(page: Page): Locator {
  return widget(page, 'todo');
}

async function addTask(page: Page, text: string): Promise<void> {
  const todo = todoWidget(page);
  await todo.getByTestId('todo-input').fill(text);
  await todo.getByTestId('todo-add').click();
}

test.beforeEach(async ({ page }) => {
  await openPlayground(page);
});

test('todo list starts empty with the empty state shown', async ({ page }) => {
  const todo = todoWidget(page);
  await expect(todo.getByTestId('todo-empty')).toBeVisible();
  await expect(todo.getByTestId('todo-empty')).toHaveText('No tasks yet');
  await expect(todo.getByTestId('todo-item')).toHaveCount(0);
  await expect(todo.getByTestId('todo-remaining')).toHaveText('0 items left');
  await expect(todo.getByTestId('todo-add')).toBeDisabled();
});

test('adding a task lists it and clears the input', async ({ page }) => {
  const todo = todoWidget(page);
  await addTask(page, 'Buy milk');
  await expect(todo.getByTestId('todo-item')).toHaveCount(1);
  await expect(todo.getByTestId('todo-item').first()).toContainText('Buy milk');
  await expect(todo.getByTestId('todo-empty')).toBeHidden();
  await expect(todo.getByTestId('todo-remaining')).toHaveText('1 item left');
  await expect(todo.getByTestId('todo-input')).toHaveValue('');
  await expect(todo.getByTestId('todo-add')).toBeDisabled();
});

test('a second task uses the plural remaining label', async ({ page }) => {
  const todo = todoWidget(page);
  await addTask(page, 'Buy milk');
  await addTask(page, 'Walk dog');
  await expect(todo.getByTestId('todo-item')).toHaveCount(2);
  await expect(todo.getByTestId('todo-item').nth(0)).toContainText('Buy milk');
  await expect(todo.getByTestId('todo-item').nth(1)).toContainText('Walk dog');
  await expect(todo.getByTestId('todo-remaining')).toHaveText('2 items left');
});

test('completing a task lowers the remaining count and can be undone', async ({ page }) => {
  const todo = todoWidget(page);
  await addTask(page, 'Buy milk');
  await addTask(page, 'Walk dog');
  const firstToggle = todo.getByTestId('todo-item').nth(0).getByTestId('todo-item-toggle');
  await firstToggle.check();
  await expect(firstToggle).toBeChecked();
  await expect(todo.getByTestId('todo-remaining')).toHaveText('1 item left');
  await firstToggle.uncheck();
  await expect(firstToggle).not.toBeChecked();
  await expect(todo.getByTestId('todo-remaining')).toHaveText('2 items left');
});

test('removing a task deletes only that task and restores the empty state', async ({ page }) => {
  const todo = todoWidget(page);
  await addTask(page, 'first task');
  await addTask(page, 'second task');
  await addTask(page, 'third task');

  await todo
    .getByTestId('todo-item')
    .filter({ hasText: 'second task' })
    .getByTestId('todo-item-remove')
    .click();
  await expect(todo.getByTestId('todo-item')).toHaveCount(2);
  await expect(todo.getByTestId('todo-item').filter({ hasText: 'second task' })).toHaveCount(0);
  await expect(todo.getByTestId('todo-item').nth(0)).toContainText('first task');
  await expect(todo.getByTestId('todo-item').nth(1)).toContainText('third task');
  await expect(todo.getByTestId('todo-remaining')).toHaveText('2 items left');

  await todo.getByTestId('todo-item').nth(0).getByTestId('todo-item-remove').click();
  await todo.getByTestId('todo-item').nth(0).getByTestId('todo-item-remove').click();
  await expect(todo.getByTestId('todo-item')).toHaveCount(0);
  await expect(todo.getByTestId('todo-empty')).toBeVisible();
  await expect(todo.getByTestId('todo-remaining')).toHaveText('0 items left');
});

test('Enter in the input adds a task', async ({ page }) => {
  const todo = todoWidget(page);
  await todo.getByTestId('todo-input').fill('Press enter');
  await todo.getByTestId('todo-input').press('Enter');
  await expect(todo.getByTestId('todo-item')).toHaveCount(1);
  await expect(todo.getByTestId('todo-item').first()).toContainText('Press enter');
  await expect(todo.getByTestId('todo-input')).toHaveValue('');
});

test('whitespace-only input cannot be added', async ({ page }) => {
  const todo = todoWidget(page);
  await todo.getByTestId('todo-input').fill('     ');
  await expect(todo.getByTestId('todo-add')).toBeDisabled();
  await todo.getByTestId('todo-input').press('Enter');
  await expect(todo.getByTestId('todo-item')).toHaveCount(0);
  await expect(todo.getByTestId('todo-empty')).toBeVisible();
  await expect(todo.getByTestId('todo-remaining')).toHaveText('0 items left');
});

test('add button becomes enabled once the input has text', async ({ page }) => {
  const todo = todoWidget(page);
  await expect(todo.getByTestId('todo-add')).toBeDisabled();
  await todo.getByTestId('todo-input').fill('x');
  await expect(todo.getByTestId('todo-add')).toBeEnabled();
  await todo.getByTestId('todo-input').fill('');
  await expect(todo.getByTestId('todo-add')).toBeDisabled();
});

test('duplicate tasks are allowed', async ({ page }) => {
  const todo = todoWidget(page);
  await addTask(page, 'Same task');
  await addTask(page, 'Same task');
  await expect(todo.getByTestId('todo-item').filter({ hasText: 'Same task' })).toHaveCount(2);
  await expect(todo.getByTestId('todo-remaining')).toHaveText('2 items left');
});
