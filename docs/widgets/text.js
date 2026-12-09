import { byTestId } from '../dom.js';

function echoLabel(text) {
  if (text === '') {
    return '(empty)';
  }
  return text;
}

export function initText() {
  const input = byTestId('text-input');
  const echo = byTestId('text-echo');
  const count = byTestId('text-count');
  const clear = byTestId('text-clear');

  function render() {
    const text = input.value;
    echo.textContent = echoLabel(text);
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
