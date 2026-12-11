import type { Locator } from '@playwright/test';
import { ACCORDION_SECTIONS, type AccordionSection, type AccordionWidget } from '../pages/accordion-widget';
import { CHECKBOX_ITEMS } from '../pages/checkbox-widget';
import type { ModalWidget } from '../pages/modal-widget';
import { TAB_NAMES, type TabName, type TabsWidget } from '../pages/tabs-widget';
import type { WidgetSection } from '../pages/widget-section';
import { expect, test } from '../support/fixtures';

interface DialogCloseAction {
  name: string;
  close: (modal: ModalWidget) => Promise<void>;
}

const DIALOG_CLOSE_ACTIONS: readonly DialogCloseAction[] = [
  { name: 'Confirm', close: (modal) => modal.confirm() },
  { name: 'Cancel', close: (modal) => modal.cancel() },
  { name: 'Escape', close: (modal) => modal.pressEscape() },
];

async function expectTabChain(widget: WidgetSection, chain: readonly Locator[]): Promise<void> {
  const [first, ...rest] = chain;
  await first.focus();
  for (const next of rest) {
    await widget.pressTab();
    await expect(next).toBeFocused();
  }
}

async function expectKeyboardSelected(tabs: TabsWidget, selectedName: TabName): Promise<void> {
  await expect(tabs.tab(selectedName)).toBeFocused();
  for (const name of TAB_NAMES) {
    const isSelected = name === selectedName;
    await expect(tabs.tab(name)).toHaveAttribute('aria-selected', String(isSelected));
    await expect(tabs.tab(name)).toHaveAttribute('tabindex', isSelected ? '0' : '-1');
    if (isSelected) {
      await expect(tabs.panel(name)).toBeVisible();
    } else {
      await expect(tabs.panel(name)).toBeHidden();
    }
  }
  await expect(tabs.selectedTabs).toHaveCount(1);
  await expect(tabs.visiblePanels).toHaveCount(1);
}

async function expectOnlyOpen(accordion: AccordionWidget, openSection: AccordionSection | null): Promise<void> {
  for (const section of ACCORDION_SECTIONS) {
    const isOpen = section === openSection;
    await expect(accordion.trigger(section)).toHaveAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      await expect(accordion.panel(section)).toBeVisible();
    } else {
      await expect(accordion.panel(section)).toBeHidden();
    }
  }
}

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('Tab moves from counter increment to reset', { tag: ['@REQ-A11Y-04'] }, async ({ playground }) => {
  const { counter } = playground;
  await expectTabChain(counter, [counter.incrementButton, counter.resetButton]);
});

test('Shift+Tab reaches counter decrement only once it is enabled', { tag: ['@REQ-A11Y-04'] }, async ({ playground }) => {
  const { counter } = playground;
  await counter.incrementButton.focus();
  await counter.pressShiftTab();
  await expect(counter.decrementButton).not.toBeFocused();

  await counter.increment();
  await expect(counter.decrementButton).toBeEnabled();
  await counter.incrementButton.focus();
  await counter.pressShiftTab();
  await expect(counter.decrementButton).toBeFocused();
});

test('Tab walks the checkbox group from Select all to the last item', { tag: ['@REQ-A11Y-04'] }, async ({ playground }) => {
  const { checkbox } = playground;
  await expectTabChain(checkbox, [checkbox.master, ...CHECKBOX_ITEMS.map((name) => checkbox.item(name))]);
});

test('Tab walks the form from name to the reset button', { tag: ['@REQ-A11Y-04'] }, async ({ playground }) => {
  const { form } = playground;
  await expectTabChain(form, [form.name, form.email, form.submitButton, form.resetButton]);
});

test('Tab reaches the text clear button only when the field has text', { tag: ['@REQ-A11Y-04'] }, async ({ playground }) => {
  const { text } = playground;
  await text.input.focus();
  await text.pressTab();
  await expect(text.clearButton).not.toBeFocused();

  await text.fill('abc');
  await expectTabChain(text, [text.input, text.clearButton]);
});

test('Tab reaches the todo add button only when a task is typed', { tag: ['@REQ-A11Y-04'] }, async ({ playground }) => {
  const { todo } = playground;
  await todo.input.focus();
  await todo.pressTab();
  await expect(todo.addButton).not.toBeFocused();

  await todo.typeTask('Buy milk');
  await expectTabChain(todo, [todo.input, todo.addButton]);
});

test('Tab walks the accordion triggers in order', { tag: ['@REQ-A11Y-04'] }, async ({ playground }) => {
  const { accordion } = playground;
  await expectTabChain(
    accordion,
    ACCORDION_SECTIONS.map((section) => accordion.trigger(section)),
  );
});

test('opening the dialog focuses cancel and Tab moves to confirm', { tag: ['@REQ-A11Y-07'] }, async ({ playground }) => {
  const { modal } = playground;
  await modal.openWithEnter();
  await expect(modal.dialog).toBeVisible();
  await expect(modal.cancelButton).toBeFocused();
  await modal.pressTab();
  await expect(modal.confirmButton).toBeFocused();
});

for (const { name, close } of DIALOG_CLOSE_ACTIONS) {
  test(`${name} returns focus to the open button`, { tag: ['@REQ-A11Y-07'] }, async ({ playground }) => {
    const { modal } = playground;
    await modal.openWithEnter();
    await expect(modal.dialog).toBeVisible();
    await expect(modal.openButton).not.toBeFocused();
    await close(modal);
    await expect(modal.dialog).toBeHidden();
    await expect(modal.openButton).toBeFocused();
  });
}

test('tabs start with roving tabindex on the selected tab', { tag: ['@REQ-A11Y-05'] }, async ({ playground }) => {
  const { tabs } = playground;
  await tabs.focusTab('overview');
  await expectKeyboardSelected(tabs, 'overview');
});

test('ArrowRight selects and focuses the next tab', { tag: ['@REQ-A11Y-05'] }, async ({ playground }) => {
  const { tabs } = playground;
  await tabs.focusTab('overview');
  await tabs.pressArrowRight();
  await expectKeyboardSelected(tabs, 'details');
  await tabs.pressArrowRight();
  await expectKeyboardSelected(tabs, 'settings');
});

test('ArrowRight on the last tab wraps to the first', { tag: ['@REQ-A11Y-05'] }, async ({ playground }) => {
  const { tabs } = playground;
  await tabs.select('settings');
  await tabs.focusTab('settings');
  await tabs.pressArrowRight();
  await expectKeyboardSelected(tabs, 'overview');
});

test('ArrowLeft selects and focuses the previous tab', { tag: ['@REQ-A11Y-05'] }, async ({ playground }) => {
  const { tabs } = playground;
  await tabs.select('settings');
  await tabs.focusTab('settings');
  await tabs.pressArrowLeft();
  await expectKeyboardSelected(tabs, 'details');
  await tabs.pressArrowLeft();
  await expectKeyboardSelected(tabs, 'overview');
});

test('ArrowLeft on the first tab wraps to the last', { tag: ['@REQ-A11Y-05'] }, async ({ playground }) => {
  const { tabs } = playground;
  await tabs.focusTab('overview');
  await tabs.pressArrowLeft();
  await expectKeyboardSelected(tabs, 'settings');
});

test('End selects the last tab and Home selects the first', { tag: ['@REQ-A11Y-05'] }, async ({ playground }) => {
  const { tabs } = playground;
  await tabs.focusTab('overview');
  await tabs.pressEnd();
  await expectKeyboardSelected(tabs, 'settings');
  await tabs.pressHome();
  await expectKeyboardSelected(tabs, 'overview');
});

test('ArrowUp and ArrowDown leave the tab selection unchanged', { tag: ['@REQ-A11Y-05'] }, async ({ playground }) => {
  const { tabs } = playground;
  await tabs.select('details');
  await tabs.focusTab('details');
  await tabs.pressArrowDown();
  await tabs.pressArrowUp();
  await expectKeyboardSelected(tabs, 'details');
});

test('Tab skips unselected tabs and Shift+Tab returns to the selected one', { tag: ['@REQ-A11Y-05'] }, async ({ playground }) => {
  const { tabs } = playground;
  await tabs.focusTab('overview');
  await tabs.pressArrowRight();
  await expectKeyboardSelected(tabs, 'details');
  await tabs.pressTab();
  for (const name of TAB_NAMES) {
    await expect(tabs.tab(name)).not.toBeFocused();
  }
  await tabs.pressShiftTab();
  await expect(tabs.tab('details')).toBeFocused();
});

test('ArrowDown checks the next size and updates the result', { tag: ['@REQ-A11Y-06'] }, async ({ playground }) => {
  const { radio } = playground;
  await radio.choose('small');
  await radio.focusSize('small');
  await radio.pressArrowDown();
  await expect(radio.size('medium')).toBeChecked();
  await expect(radio.size('medium')).toBeFocused();
  await expect(radio.size('small')).not.toBeChecked();
  await expect(radio.checkedRadios).toHaveCount(1);
  await expect(radio.result).toHaveText('Size: medium');
  await radio.pressArrowDown();
  await expect(radio.size('large')).toBeChecked();
  await expect(radio.result).toHaveText('Size: large');
});

test('ArrowUp checks the previous size and updates the result', { tag: ['@REQ-A11Y-06'] }, async ({ playground }) => {
  const { radio } = playground;
  await radio.choose('large');
  await radio.focusSize('large');
  await radio.pressArrowUp();
  await expect(radio.size('medium')).toBeChecked();
  await expect(radio.size('medium')).toBeFocused();
  await expect(radio.size('large')).not.toBeChecked();
  await expect(radio.checkedRadios).toHaveCount(1);
  await expect(radio.result).toHaveText('Size: medium');
});

test('ArrowDown on the last size wraps to the first', { tag: ['@REQ-A11Y-06'] }, async ({ playground }) => {
  const { radio } = playground;
  await radio.choose('large');
  await radio.focusSize('large');
  await radio.pressArrowDown();
  await expect(radio.size('small')).toBeChecked();
  await expect(radio.checkedRadios).toHaveCount(1);
  await expect(radio.result).toHaveText('Size: small');
});

test('Enter toggles the switch when focused', { tag: ['@REQ-A11Y-08'] }, async ({ playground }) => {
  const { toggle } = playground;
  await toggle.focusSwitch();
  await toggle.pressEnter();
  await expect(toggle.switchControl).toHaveAttribute('aria-checked', 'true');
  await expect(toggle.status).toHaveText('On');
  await toggle.pressEnter();
  await expect(toggle.switchControl).toHaveAttribute('aria-checked', 'false');
  await expect(toggle.status).toHaveText('Off');
});

test('Enter on a focused accordion trigger opens and closes its panel', { tag: ['@REQ-A11Y-08'] }, async ({ playground }) => {
  const { accordion } = playground;
  await accordion.focusTrigger(1);
  await accordion.pressEnter();
  await expectOnlyOpen(accordion, 1);
  await expect(accordion.trigger(1)).toBeFocused();
  await accordion.pressEnter();
  await expectOnlyOpen(accordion, null);
});

test('Space on a focused accordion trigger opens its panel and closes the open one', { tag: ['@REQ-A11Y-08'] }, async ({ playground }) => {
  const { accordion } = playground;
  await accordion.focusTrigger(2);
  await accordion.pressSpace();
  await expectOnlyOpen(accordion, 2);
  await accordion.focusTrigger(3);
  await accordion.pressSpace();
  await expectOnlyOpen(accordion, 3);
  await expect(accordion.trigger(3)).toBeFocused();
});
