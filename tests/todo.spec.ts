import { expect, test } from './support/fixtures';

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('todo list starts empty with the empty state shown', { tag: ['@REQ-TODO-01', '@REQ-TODO-03'] }, async ({ playground }) => {
  const { todo } = playground;
  await expect(todo.emptyState).toBeVisible();
  await expect(todo.emptyState).toHaveText('No tasks yet');
  await expect(todo.items).toHaveCount(0);
  await expect(todo.remaining).toHaveText('0 items left');
  await expect(todo.addButton).toBeDisabled();
});

test('adding a task lists it and clears the input', { tag: ['@REQ-TODO-02', '@REQ-TODO-03'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('Buy milk');
  await expect(todo.items).toHaveCount(1);
  await expect(todo.item(0)).toContainText('Buy milk');
  await expect(todo.emptyState).toBeHidden();
  await expect(todo.remaining).toHaveText('1 item left');
  await expect(todo.input).toHaveValue('');
  await expect(todo.addButton).toBeDisabled();
});

test('a second task uses the plural remaining label', { tag: ['@REQ-TODO-03'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('Buy milk');
  await todo.add('Walk dog');
  await expect(todo.items).toHaveCount(2);
  await expect(todo.item(0)).toContainText('Buy milk');
  await expect(todo.item(1)).toContainText('Walk dog');
  await expect(todo.remaining).toHaveText('2 items left');
});

test('completing a task lowers the remaining count and can be undone', { tag: ['@REQ-TODO-03', '@REQ-TODO-04'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('Buy milk');
  await todo.add('Walk dog');
  await todo.complete(0);
  await expect(todo.itemToggle(0)).toBeChecked();
  await expect(todo.remaining).toHaveText('1 item left');
  await todo.uncomplete(0);
  await expect(todo.itemToggle(0)).not.toBeChecked();
  await expect(todo.remaining).toHaveText('2 items left');
});

test('removing a task deletes only that task and restores the empty state', { tag: ['@REQ-TODO-05'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('first task');
  await todo.add('second task');
  await todo.add('third task');

  await todo.removeWithText('second task');
  await expect(todo.items).toHaveCount(2);
  await expect(todo.itemsWithText('second task')).toHaveCount(0);
  await expect(todo.item(0)).toContainText('first task');
  await expect(todo.item(1)).toContainText('third task');
  await expect(todo.remaining).toHaveText('2 items left');

  await todo.removeAt(0);
  await todo.removeAt(0);
  await expect(todo.items).toHaveCount(0);
  await expect(todo.emptyState).toBeVisible();
  await expect(todo.remaining).toHaveText('0 items left');
});

test('Enter in the input adds a task', { tag: ['@REQ-TODO-02'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.typeTask('Press enter');
  await todo.pressEnter();
  await expect(todo.items).toHaveCount(1);
  await expect(todo.item(0)).toContainText('Press enter');
  await expect(todo.input).toHaveValue('');
});

test('whitespace-only input cannot be added', { tag: ['@REQ-TODO-02'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.typeTask('     ');
  await expect(todo.addButton).toBeDisabled();
  await todo.pressEnter();
  await expect(todo.items).toHaveCount(0);
  await expect(todo.emptyState).toBeVisible();
  await expect(todo.remaining).toHaveText('0 items left');
});

test('add button becomes enabled once the input has text', { tag: ['@REQ-TODO-02'] }, async ({ playground }) => {
  const { todo } = playground;
  await expect(todo.addButton).toBeDisabled();
  await todo.typeTask('x');
  await expect(todo.addButton).toBeEnabled();
  await todo.typeTask('');
  await expect(todo.addButton).toBeDisabled();
});

test('duplicate tasks are allowed', { tag: ['@REQ-TODO-02'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('Same task');
  await todo.add('Same task');
  await expect(todo.itemsWithText('Same task')).toHaveCount(2);
  await expect(todo.remaining).toHaveText('2 items left');
});

test('surrounding whitespace is trimmed from a new task', { tag: ['@REQ-TODO-02'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('   Buy milk   ');
  await expect(todo.items).toHaveCount(1);
  await expect(todo.itemTitle(0)).toHaveJSProperty('textContent', 'Buy milk');
  await expect(todo.input).toHaveValue('');
});

test('completing the only task leaves 0 items left and undoing it restores 1', { tag: ['@REQ-TODO-03', '@REQ-TODO-04'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('Buy milk');
  await todo.complete(0);
  await expect(todo.items).toHaveCount(1);
  await expect(todo.emptyState).toBeHidden();
  await expect(todo.remaining).toHaveText('0 items left');
  await todo.uncomplete(0);
  await expect(todo.itemToggle(0)).not.toBeChecked();
  await expect(todo.remaining).toHaveText('1 item left');
});

test('completing tasks one by one counts down to all done', { tag: ['@REQ-TODO-03', '@REQ-TODO-04'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('first task');
  await todo.add('second task');
  await todo.add('third task');
  await todo.complete(0);
  await expect(todo.remaining).toHaveText('2 items left');
  await todo.complete(1);
  await expect(todo.remaining).toHaveText('1 item left');
  await todo.complete(2);
  await expect(todo.remaining).toHaveText('0 items left');
  await expect(todo.items).toHaveCount(3);
  await expect(todo.emptyState).toBeHidden();
});

test('unchecking tasks of an all-done list counts back up', { tag: ['@REQ-TODO-03', '@REQ-TODO-04'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('first task');
  await todo.add('second task');
  await todo.add('third task');
  await todo.complete(0);
  await todo.complete(1);
  await todo.complete(2);
  await expect(todo.remaining).toHaveText('0 items left');
  await todo.uncomplete(0);
  await expect(todo.remaining).toHaveText('1 item left');
  await todo.uncomplete(1);
  await expect(todo.remaining).toHaveText('2 items left');
  await todo.uncomplete(2);
  await expect(todo.remaining).toHaveText('3 items left');
});

test('adding a task to an all-done list counts only the new tasks', { tag: ['@REQ-TODO-02', '@REQ-TODO-03'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('done task');
  await todo.complete(0);
  await expect(todo.remaining).toHaveText('0 items left');
  await todo.add('new task');
  await expect(todo.remaining).toHaveText('1 item left');
  await todo.add('another task');
  await expect(todo.remaining).toHaveText('2 items left');
  await expect(todo.items).toHaveCount(3);
  await expect(todo.itemToggle(0)).toBeChecked();
});

test('removing done tasks from an all-done list ends in the empty state', { tag: ['@REQ-TODO-03', '@REQ-TODO-05'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('first task');
  await todo.add('second task');
  await todo.complete(0);
  await todo.complete(1);
  await todo.removeWithText('first task');
  await expect(todo.items).toHaveCount(1);
  await expect(todo.emptyState).toBeHidden();
  await expect(todo.remaining).toHaveText('0 items left');
  await todo.removeWithText('second task');
  await expect(todo.items).toHaveCount(0);
  await expect(todo.emptyState).toBeVisible();
  await expect(todo.remaining).toHaveText('0 items left');
});

test('removing done tasks from a mixed list keeps the remaining count', { tag: ['@REQ-TODO-03', '@REQ-TODO-05'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('first task');
  await todo.add('second task');
  await todo.add('third task');
  await todo.complete(0);
  await todo.complete(1);
  await expect(todo.remaining).toHaveText('1 item left');
  await todo.removeWithText('first task');
  await expect(todo.items).toHaveCount(2);
  await expect(todo.remaining).toHaveText('1 item left');
  await todo.removeWithText('second task');
  await expect(todo.items).toHaveCount(1);
  await expect(todo.itemToggle(0)).not.toBeChecked();
  await expect(todo.remaining).toHaveText('1 item left');
});

test('removing active tasks from a mixed list counts down to all done', { tag: ['@REQ-TODO-03', '@REQ-TODO-05'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.add('first task');
  await todo.add('second task');
  await todo.add('third task');
  await todo.complete(0);
  await expect(todo.remaining).toHaveText('2 items left');
  await todo.removeWithText('second task');
  await expect(todo.items).toHaveCount(2);
  await expect(todo.remaining).toHaveText('1 item left');
  await todo.removeWithText('third task');
  await expect(todo.items).toHaveCount(1);
  await expect(todo.itemToggle(0)).toBeChecked();
  await expect(todo.emptyState).toBeHidden();
  await expect(todo.remaining).toHaveText('0 items left');
});
