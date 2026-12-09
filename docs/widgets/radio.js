import { byTestId } from '../dom.js';

const RADIO_SIZE_NAMES = ['small', 'medium', 'large'];

export function initRadio() {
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
