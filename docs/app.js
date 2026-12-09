'use strict';

const COUNTER_MIN = 0;
const COUNTER_MAX = 10;
const CHECKBOX_ITEM_NAMES = ['a', 'b', 'c'];
const RADIO_SIZE_NAMES = ['small', 'medium', 'large'];
const ACCORDION_INDEXES = [1, 2, 3];
const TAB_NAMES = ['overview', 'details', 'settings'];
const NAME_MIN_LENGTH = 2;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLIDER_LOW_MAX = 33;
const SLIDER_MEDIUM_MAX = 66;

function byTestId(testId) {
  const element = document.querySelector(`[data-testid="${testId}"]`);
  if (!element) {
    throw new Error(`Missing element with data-testid "${testId}"`);
  }
  return element;
}

function pluralizeItems(count) {
  return count === 1 ? 'item' : 'items';
}

function initCounter() {
  const value = byTestId('counter-value');
  const increment = byTestId('counter-increment');
  const decrement = byTestId('counter-decrement');
  const reset = byTestId('counter-reset');
  let count = COUNTER_MIN;

  function render() {
    value.textContent = String(count);
    decrement.disabled = count <= COUNTER_MIN;
    increment.disabled = count >= COUNTER_MAX;
  }

  increment.addEventListener('click', () => {
    count = Math.min(COUNTER_MAX, count + 1);
    render();
  });
  decrement.addEventListener('click', () => {
    count = Math.max(COUNTER_MIN, count - 1);
    render();
  });
  reset.addEventListener('click', () => {
    count = COUNTER_MIN;
    render();
  });

  render();
}

function initToggle() {
  const toggle = byTestId('toggle-switch');
  const status = byTestId('toggle-status');
  let isOn = false;

  function render() {
    toggle.setAttribute('aria-checked', String(isOn));
    status.textContent = isOn ? 'On' : 'Off';
  }

  toggle.addEventListener('click', () => {
    isOn = !isOn;
    render();
  });

  render();
}

function initCheckbox() {
  const all = byTestId('checkbox-all');
  const items = CHECKBOX_ITEM_NAMES.map((name) => byTestId(`checkbox-item-${name}`));
  const count = byTestId('checkbox-count');

  function render() {
    const selected = items.filter((item) => item.checked).length;
    all.checked = selected === items.length;
    all.indeterminate = selected > 0 && selected < items.length;
    count.textContent = `${selected} of ${items.length} selected`;
  }

  all.addEventListener('change', () => {
    for (const item of items) {
      item.checked = all.checked;
    }
    render();
  });
  for (const item of items) {
    item.addEventListener('change', render);
  }

  render();
}

function initRadio() {
  const radios = RADIO_SIZE_NAMES.map((name) => byTestId(`radio-size-${name}`));
  const result = byTestId('radio-result');

  for (const radio of radios) {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        result.textContent = `Size: ${radio.value}`;
      }
    });
  }
}

function initText() {
  const input = byTestId('text-input');
  const echo = byTestId('text-echo');
  const count = byTestId('text-count');
  const clear = byTestId('text-clear');

  function render() {
    const text = input.value;
    echo.textContent = text === '' ? '(empty)' : text;
    count.textContent = `${text.length} / ${input.maxLength}`;
    clear.disabled = text === '';
  }

  input.addEventListener('input', render);
  clear.addEventListener('click', () => {
    input.value = '';
    render();
    input.focus();
  });

  render();
}

function initForm() {
  const form = byTestId('form-name').form;
  const nameInput = byTestId('form-name');
  const emailInput = byTestId('form-email');
  const nameError = byTestId('form-name-error');
  const emailError = byTestId('form-email-error');
  const success = byTestId('form-success');

  function isNameValid() {
    return nameInput.value.trim().length >= NAME_MIN_LENGTH;
  }

  function isEmailValid() {
    return EMAIL_PATTERN.test(emailInput.value);
  }

  function showFieldState(input, error, isValid) {
    error.hidden = isValid;
    if (isValid) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    } else {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
    }
  }

  function showSuccess() {
    success.textContent = `Thanks, ${nameInput.value.trim()}!`;
    success.hidden = false;
  }

  function clearFeedback() {
    showFieldState(nameInput, nameError, true);
    showFieldState(emailInput, emailError, true);
    success.hidden = true;
    success.textContent = '';
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const nameValid = isNameValid();
    const emailValid = isEmailValid();
    showFieldState(nameInput, nameError, nameValid);
    showFieldState(emailInput, emailError, emailValid);
    if (nameValid && emailValid) {
      showSuccess();
    } else {
      success.hidden = true;
      success.textContent = '';
    }
  });
  form.addEventListener('reset', clearFeedback);
}

function initSelect() {
  const select = byTestId('select-fruit');
  const result = byTestId('select-result');

  function render() {
    result.textContent = `Selected: ${select.value === '' ? 'none' : select.value}`;
  }

  select.addEventListener('change', render);

  render();
}

function initAccordion() {
  const triggers = ACCORDION_INDEXES.map((index) => byTestId(`accordion-trigger-${index}`));
  const panels = ACCORDION_INDEXES.map((index) => byTestId(`accordion-panel-${index}`));

  function setOpenIndex(openIndex) {
    triggers.forEach((trigger, index) => {
      const isOpen = index === openIndex;
      trigger.setAttribute('aria-expanded', String(isOpen));
      panels[index].hidden = !isOpen;
    });
  }

  triggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      setOpenIndex(isOpen ? -1 : index);
    });
  });

  setOpenIndex(-1);
}

function initTabs() {
  const tabs = TAB_NAMES.map((name) => byTestId(`tab-${name}`));
  const panels = TAB_NAMES.map((name) => byTestId(`tabpanel-${name}`));

  function selectTab(selectedIndex) {
    tabs.forEach((tab, index) => {
      const isSelected = index === selectedIndex;
      tab.setAttribute('aria-selected', String(isSelected));
      panels[index].hidden = !isSelected;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index));
  });

  selectTab(0);
}

function initModal() {
  const openButton = byTestId('modal-open');
  const dialog = byTestId('modal-dialog');
  const result = byTestId('modal-result');
  const dialogForm = dialog.querySelector('form');

  openButton.addEventListener('click', () => {
    dialog.returnValue = '';
    dialog.showModal();
  });
  dialogForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const decision = event.submitter ? event.submitter.value : 'cancel';
    dialog.close(decision);
  });
  dialog.addEventListener('close', () => {
    result.textContent = dialog.returnValue === 'confirm' ? 'Confirmed' : 'Cancelled';
  });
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

function initTodo() {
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

function sliderLevel(value) {
  if (value <= SLIDER_LOW_MAX) {
    return 'Low';
  }
  if (value <= SLIDER_MEDIUM_MAX) {
    return 'Medium';
  }
  return 'High';
}

function initSlider() {
  const input = byTestId('slider-input');
  const valueLabel = byTestId('slider-value');
  const level = byTestId('slider-level');
  const progress = byTestId('slider-progress');
  const fill = progress.querySelector('.progress-fill');

  function render() {
    const value = Number(input.value);
    valueLabel.textContent = `${value}%`;
    level.textContent = sliderLevel(value);
    progress.setAttribute('aria-valuenow', String(value));
    fill.style.width = `${value}%`;
  }

  input.addEventListener('input', render);

  render();
}

function initTooltip() {
  const trigger = byTestId('tooltip-trigger');
  const content = byTestId('tooltip-content');

  function show() {
    content.hidden = false;
  }

  function hide() {
    content.hidden = true;
  }

  trigger.addEventListener('mouseenter', show);
  trigger.addEventListener('mouseleave', hide);
  trigger.addEventListener('focus', show);
  trigger.addEventListener('blur', hide);

  hide();
}

function init() {
  initCounter();
  initToggle();
  initCheckbox();
  initRadio();
  initText();
  initForm();
  initSelect();
  initAccordion();
  initTabs();
  initModal();
  initTodo();
  initSlider();
  initTooltip();
  document.documentElement.dataset.ready = 'true';
}

init();
