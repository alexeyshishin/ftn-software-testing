import { byTestId } from '../dom.js';

const SLIDER_LOW_MAX = 33;
const SLIDER_MEDIUM_MAX = 66;

function sliderLevel(value) {
  if (value <= SLIDER_LOW_MAX) {
    return 'Low';
  }
  if (value <= SLIDER_MEDIUM_MAX) {
    return 'Medium';
  }
  return 'High';
}

export function initSlider() {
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
