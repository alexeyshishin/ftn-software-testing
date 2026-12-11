import type { WidgetName } from '../support/playground';

export interface Fault {
  id: string;
  widget: WidgetName;
  description: string;
  find: string;
  replace: string;
  killedBy: string;
}

export const FAULTS: readonly Fault[] = [
  {
    id: 'counter-max-eleven',
    widget: 'counter',
    description: 'upper bound raised from 10 to 11',
    find: 'const COUNTER_MAX = 10;',
    replace: 'const COUNTER_MAX = 11;',
    killedBy: 'counter stops at 10 and increment recovers after decrement @REQ-COUNTER-03',
  },
  {
    id: 'toggle-sticks-on',
    widget: 'toggle',
    description: 'click always sets On instead of flipping the state',
    find: 'isOn = !isOn;',
    replace: 'isOn = true;',
    killedBy: 'second click turns toggle off again @REQ-TOGGLE-02',
  },
  {
    id: 'checkbox-no-indeterminate',
    widget: 'checkbox',
    description: 'master checkbox never becomes indeterminate',
    find: 'all.indeterminate = selected > 0 && selected < items.length;',
    replace: 'all.indeterminate = false;',
    killedBy: 'selecting one item makes the master checkbox indeterminate @REQ-CHECKBOX-02 @REQ-CHECKBOX-03',
  },
  {
    id: 'radio-inverted-checked',
    widget: 'radio',
    description: 'result is written only for an unchecked radio, so it never updates',
    find: 'if (radio.checked) {',
    replace: 'if (!radio.checked) {',
    killedBy: 'choosing medium updates the result @REQ-RADIO-02',
  },
  {
    id: 'text-clear-skips-render',
    widget: 'text',
    description: 'clear empties the input without re-rendering echo, count and button',
    find: "input.value = '';\n    render();",
    replace: "input.value = '';",
    killedBy: 'clear empties the field and disables itself @REQ-TEXT-04',
  },
  {
    id: 'form-name-untrimmed',
    widget: 'form',
    description: 'name length is measured before trimming whitespace',
    find: 'return nameInput.value.trim().length >= NAME_MIN_LENGTH;',
    replace: 'return nameInput.value.length >= NAME_MIN_LENGTH;',
    killedBy: 'whitespace around a one-character name does not make it valid @REQ-FORM-02',
  },
  {
    id: 'select-placeholder-blank',
    widget: 'select',
    description: 'placeholder shows an empty label instead of none',
    find: "return 'none';",
    replace: "return '';",
    killedBy: 'returning to the placeholder resets the result @REQ-SELECT-02',
  },
  {
    id: 'accordion-no-collapse',
    widget: 'accordion',
    description: 'clicking the open trigger keeps its panel open',
    find: 'setOpenIndex(nextOpenIndex(isOpen, index));',
    replace: 'setOpenIndex(index);',
    killedBy: 'clicking the open trigger again closes its panel @REQ-ACCORDION-03',
  },
  {
    id: 'tabs-panel-not-toggled',
    widget: 'tabs',
    description: 'aria-selected moves but panels keep their initial hidden state',
    find: 'panels[index].hidden = !isSelected;',
    replace: '',
    killedBy: 'clicking details shows the details panel @REQ-TABS-02',
  },
  {
    id: 'modal-stale-return-value',
    widget: 'modal',
    description: 'returnValue is not reset when the dialog opens',
    find: "dialog.returnValue = '';",
    replace: '',
    killedBy: 'reopening the dialog clears the previous decision value @REQ-MODAL-04',
  },
  {
    id: 'todo-singular-for-zero',
    widget: 'todo',
    description: 'zero remaining tasks use the singular label',
    find: 'if (count === 1) {',
    replace: 'if (count <= 1) {',
    killedBy: 'todo list starts empty with the empty state shown @REQ-TODO-01 @REQ-TODO-03',
  },
  {
    id: 'slider-low-exclusive',
    widget: 'slider',
    description: 'Low upper bound compared with < instead of <=',
    find: 'if (value <= SLIDER_LOW_MAX) {',
    replace: 'if (value < SLIDER_LOW_MAX) {',
    killedBy: 'slider at 33 reports Low @REQ-SLIDER-02 @REQ-SLIDER-03',
  },
  {
    id: 'tooltip-blur-keeps-open',
    widget: 'tooltip',
    description: 'blur no longer hides the tooltip',
    find: "trigger.addEventListener('blur', hide);",
    replace: '',
    killedBy: 'focusing the trigger shows the tooltip and blur hides it @REQ-TOOLTIP-02',
  },
];

export function countOccurrences(source: string, fragment: string): number {
  return source.split(fragment).length - 1;
}

export function findFault(id: string): Fault {
  const fault = FAULTS.find((candidate) => candidate.id === id);
  if (!fault) {
    const known = FAULTS.map((candidate) => candidate.id).join(', ');
    throw new Error(`Unknown BUG "${id}". Known faults: ${known}`);
  }
  return fault;
}
