import { initAccordion } from './widgets/accordion.js';
import { initCheckbox } from './widgets/checkbox.js';
import { initCounter } from './widgets/counter.js';
import { initForm } from './widgets/form.js';
import { initModal } from './widgets/modal.js';
import { initRadio } from './widgets/radio.js';
import { initSelect } from './widgets/select.js';
import { initSlider } from './widgets/slider.js';
import { initTabs } from './widgets/tabs.js';
import { initText } from './widgets/text.js';
import { initTodo } from './widgets/todo.js';
import { initToggle } from './widgets/toggle.js';
import { initTooltip } from './widgets/tooltip.js';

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
