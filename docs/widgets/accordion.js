import { byTestId } from '../dom.js';

const ACCORDION_SECTION_NAMES = ['1', '2', '3'];
const NO_OPEN_INDEX = -1;

function nextOpenIndex(isOpen, index) {
  if (isOpen) {
    return NO_OPEN_INDEX;
  }
  return index;
}

export function initAccordion() {
  const triggers = ACCORDION_SECTION_NAMES.map((name) => byTestId(`accordion-trigger-${name}`));
  const panels = ACCORDION_SECTION_NAMES.map((name) => byTestId(`accordion-panel-${name}`));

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
      setOpenIndex(nextOpenIndex(isOpen, index));
    });
  });

  setOpenIndex(NO_OPEN_INDEX);
}
