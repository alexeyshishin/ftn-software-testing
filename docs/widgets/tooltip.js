import { byTestId } from '../dom.js';

export function initTooltip() {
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
