import { byTestId } from '../dom.js';

const COUNTER_MIN = 0;
const COUNTER_MAX = 10;

export function initCounter() {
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
