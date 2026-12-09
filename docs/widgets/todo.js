import { byTestId } from '../dom.js';

function pluralizeItems(count) {
  if (count === 1) {
    return 'item';
  }
  return 'items';
}

function createTodoItem(text) {
  const item = document.createElement('li');
  item.dataset.testid = 'todo-item';

  const label = document.createElement('label');
  const toggle = document.createElement('input');
  toggle.type = 'checkbox';
  toggle.dataset.testid = 'todo-item-toggle';
  const title = document.createElement('span');
  title.textContent = text;
  label.append(toggle, title);

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.dataset.testid = 'todo-item-remove';
  remove.textContent = 'Remove';

  item.append(label, remove);
  return { item, toggle, remove };
}

export function initTodo() {
  const input = byTestId('todo-input');
  const add = byTestId('todo-add');
  const list = byTestId('todo-list');
  const empty = byTestId('todo-empty');
  const remaining = byTestId('todo-remaining');

  function renderAddState() {
    add.disabled = input.value.trim() === '';
  }

  function renderList() {
    const items = Array.from(list.children);
    const left = items.filter((item) => !item.classList.contains('is-done')).length;
    empty.hidden = items.length > 0;
    remaining.textContent = `${left} ${pluralizeItems(left)} left`;
  }

  function addTodo() {
    const text = input.value.trim();
    if (text === '') {
      return;
    }
    const { item, toggle, remove } = createTodoItem(text);
    toggle.addEventListener('change', () => {
      item.classList.toggle('is-done', toggle.checked);
      renderList();
    });
    remove.addEventListener('click', () => {
      item.remove();
      renderList();
    });
    list.append(item);
    input.value = '';
    renderAddState();
    renderList();
  }

  input.addEventListener('input', renderAddState);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addTodo();
    }
  });
  add.addEventListener('click', addTodo);

  renderAddState();
  renderList();
}
