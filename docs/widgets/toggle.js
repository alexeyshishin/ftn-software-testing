import { byTestId } from '../dom.js';

function statusLabel(isOn) {
  if (isOn) {
    return 'On';
  }
  return 'Off';
}

export function initToggle() {
  const toggle = byTestId('toggle-switch');
  const status = byTestId('toggle-status');
  let isOn = false;

  function render() {
    toggle.setAttribute('aria-checked', String(isOn));
    status.textContent = statusLabel(isOn);
  }

  toggle.addEventListener('click', () => {
    isOn = !isOn;
    render();
  });

  render();
}
