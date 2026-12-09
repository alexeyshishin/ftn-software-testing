import { byTestId } from '../dom.js';

function selectedLabel(value) {
  if (value === '') {
    return 'none';
  }
  return value;
}

export function initSelect() {
  const select = byTestId('select-fruit');
  const result = byTestId('select-result');

  function render() {
    result.textContent = `Selected: ${selectedLabel(select.value)}`;
  }

  select.addEventListener('change', render);

  render();
}
