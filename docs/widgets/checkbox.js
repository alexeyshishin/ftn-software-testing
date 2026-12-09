import { byTestId } from '../dom.js';

const CHECKBOX_ITEM_NAMES = ['a', 'b', 'c'];

export function initCheckbox() {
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
