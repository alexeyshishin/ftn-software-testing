import { expect, test } from '@playwright/test';
import {
  extractLocators,
  extractUniqueLocators,
  firstErrorLine,
  stripAnsi,
} from '../../reporters/failed-element';

const COUNTER_VALUE = "getByTestId('widget-counter').getByTestId('counter-value')";
const TOGGLE_STATUS = "getByTestId('widget-toggle').getByTestId('toggle-status')";

const EXPECT_FAILURE =
  "Error: \u001b[2mexpect(\u001b[22m\u001b[31mlocator\u001b[39m\u001b[2m).\u001b[22mtoHaveText\u001b[2m(\u001b[22m\u001b[32mexpected\u001b[39m\u001b[2m)\u001b[22m failed\n\nLocator:  getByTestId('widget-counter').getByTestId('counter-value')\nExpected: \u001b[32m\"999\"\u001b[39m\nReceived: \u001b[31m\"0\"\u001b[39m\nTimeout:  1000ms\n\nCall log:\n\u001b[2m  - Expect \"toHaveText\" getByTestId('widget-counter').getByTestId('counter-value') with timeout 1000ms\u001b[22m\n\u001b[2m  - waiting for getByTestId('widget-counter').getByTestId('counter-value')\u001b[22m\n\u001b[2m    11 × locator resolved to <span data-testid=\"counter-value\">0</span>\u001b[22m\n\u001b[2m       - unexpected value \"0\"\u001b[22m\n";

const EXPECT_FAILURE_CHAINED =
  "Error: \u001b[2mexpect(\u001b[22m\u001b[31mlocator\u001b[39m\u001b[2m).\u001b[22mtoHaveText\u001b[2m(\u001b[22m\u001b[32mexpected\u001b[39m\u001b[2m)\u001b[22m failed\n\nLocator:  getByRole('button', { name: 'Increment' }).first()\nExpected: \u001b[32m\"nope\"\u001b[39m\nReceived: \u001b[31m\"Increment\"\u001b[39m\nTimeout:  500ms\n\nCall log:\n\u001b[2m  - Expect \"toHaveText\" getByRole('button', { name: 'Increment' }).first() with timeout 500ms\u001b[22m\n\u001b[2m  - waiting for getByRole('button', { name: 'Increment' }).first()\u001b[22m\n\u001b[2m    7 × locator resolved to <button type=\"button\" data-testid=\"counter-increment\">Increment</button>\u001b[22m\n\u001b[2m      - unexpected value \"Increment\"\u001b[22m\n";

const SOFT_FIRST =
  "Error: \u001b[2mexpect(\u001b[22m\u001b[31mlocator\u001b[39m\u001b[2m).\u001b[22mtoHaveText\u001b[2m(\u001b[22m\u001b[32mexpected\u001b[39m\u001b[2m)\u001b[22m failed\n\nLocator:  getByTestId('widget-counter').getByTestId('counter-value')\nExpected: \u001b[32m\"1\"\u001b[39m\nReceived: \u001b[31m\"0\"\u001b[39m\nTimeout:  500ms\n\nCall log:\n\u001b[2m  - Expect \"soft toHaveText\" getByTestId('widget-counter').getByTestId('counter-value') with timeout 500ms\u001b[22m\n\u001b[2m  - waiting for getByTestId('widget-counter').getByTestId('counter-value')\u001b[22m\n\u001b[2m    7 × locator resolved to <span data-testid=\"counter-value\">0</span>\u001b[22m\n\u001b[2m      - unexpected value \"0\"\u001b[22m\n";

const SOFT_SECOND =
  "Error: \u001b[2mexpect(\u001b[22m\u001b[31mlocator\u001b[39m\u001b[2m).\u001b[22mtoHaveText\u001b[2m(\u001b[22m\u001b[32mexpected\u001b[39m\u001b[2m)\u001b[22m failed\n\nLocator:  getByTestId('widget-toggle').getByTestId('toggle-status')\nExpected: \u001b[32m\"O\u001b[7mn\u001b[27m\"\u001b[39m\nReceived: \u001b[31m\"O\u001b[7mff\u001b[27m\"\u001b[39m\nTimeout:  500ms\n\nCall log:\n\u001b[2m  - Expect \"soft toHaveText\" getByTestId('widget-toggle').getByTestId('toggle-status') with timeout 500ms\u001b[22m\n\u001b[2m  - waiting for getByTestId('widget-toggle').getByTestId('toggle-status')\u001b[22m\n\u001b[2m    7 × locator resolved to <span data-testid=\"toggle-status\">Off</span>\u001b[22m\n\u001b[2m      - unexpected value \"Off\"\u001b[22m\n";

const BARE_TIMEOUT =
  "\u001b[31mTest timeout of 3000ms exceeded.\u001b[39m";

const CLICK_TIMEOUT =
  "Error: locator.click: Test timeout of 3000ms exceeded.\nCall log:\n\u001b[2m  - waiting for getByTestId('no-such-element')\u001b[22m\n";

const FILL_TIMEOUT =
  "Error: locator.fill: Test timeout of 3000ms exceeded.\nCall log:\n\u001b[2m  - waiting for getByRole('textbox', { name: 'nothing' })\u001b[22m\n";

const STRICT_VIOLATION =
  "Error: locator.click: Error: strict mode violation: getByRole('button') resolved to 12 elements:\n    1) <button disabled type=\"button\" data-testid=\"counter-decrement\">Decrement</button> aka getByTestId('counter-decrement')\n    2) <button type=\"button\" data-testid=\"counter-increment\">Increment</button> aka getByTestId('counter-increment')\n    3) <button type=\"button\" data-testid=\"counter-reset\">Reset</button> aka getByTestId('counter-reset')\n    4) <button disabled type=\"button\" data-testid=\"text-clear\">Clear</button> aka getByTestId('text-clear')\n    5) <button type=\"submit\" data-testid=\"form-submit\">Submit</button> aka getByTestId('form-submit')\n    6) <button type=\"reset\" data-testid=\"form-reset\">Reset form</button> aka getByTestId('form-reset')\n    7) <button type=\"button\" aria-expanded=\"false\" id=\"accordion-trigger-1\" aria-controls=\"accordion-panel-1\" data-testid=\"accordion-trigger-1\">Section 1</button> aka getByTestId('accordion-trigger-1')\n    8) <button type=\"button\" aria-expanded=\"false\" id=\"accordion-trigger-2\" aria-controls=\"accordion-panel-2\" data-testid=\"accordion-trigger-2\">Section 2</button> aka getByTestId('accordion-trigger-2')\n    9) <button type=\"button\" aria-expanded=\"false\" id=\"accordion-trigger-3\" aria-controls=\"accordion-panel-3\" data-testid=\"accordion-trigger-3\">Section 3</button> aka getByTestId('accordion-trigger-3')\n    10) <button type=\"button\" data-testid=\"modal-open\">Open dialog</button> aka getByTestId('modal-open')\n    ...\n\nCall log:\n\u001b[2m  - waiting for getByRole('button')\u001b[22m\n";

const WAIT_FOR_VISIBLE =
  "TimeoutError: locator.waitFor: Timeout 500ms exceeded.\nCall log:\n\u001b[2m  - waiting for getByTestId('never-appears') to be visible\u001b[22m\n";

const WAIT_FOR_HIDDEN =
  "TimeoutError: locator.waitFor: Timeout 500ms exceeded.\nCall log:\n\u001b[2m  - waiting for getByTestId('widget-counter') to be hidden\u001b[22m\n\u001b[2m    7 \u00d7 locator resolved to visible <section data-testid=\"widget-counter\" aria-labelledby=\"counter-heading\">\u2026</section>\u001b[22m\n";

const PLAIN_EXPECT =
  "Error: \u001b[2mexpect(\u001b[22m\u001b[31mreceived\u001b[39m\u001b[2m).\u001b[22mtoBe\u001b[2m(\u001b[22m\u001b[32mexpected\u001b[39m\u001b[2m) // Object.is equality\u001b[22m\n\nExpected: \u001b[32m2\u001b[39m\nReceived: \u001b[31m1\u001b[39m";

const THROWN =
  "Error: boom";

const EVALUATE =
  "Error: page.evaluate: Error: in page\n    at eval (eval at evaluate (:370:30), <anonymous>:2:11)\n    at UtilityScript.evaluate (<anonymous>:372:16)\n    at UtilityScript.<anonymous> (<anonymous>:1:44)";

const GOTO =
  "Error: page.goto: net::ERR_UNSAFE_PORT at http://127.0.0.1:1/\nCall log:\n\u001b[2m  - navigating to \"http://127.0.0.1:1/\", waiting until \"load\"\u001b[22m\n";

const TO_HAVE_URL =
  "Error: \u001b[2mexpect(\u001b[22m\u001b[31mpage\u001b[39m\u001b[2m).\u001b[22mtoHaveURL\u001b[2m(\u001b[22m\u001b[32mexpected\u001b[39m\u001b[2m)\u001b[22m failed\n\nExpected: \u001b[32m\"http://\u001b[7mexample.invalid\u001b[27m/\"\u001b[39m\nReceived: \u001b[31m\"http://\u001b[7m127.0.0.1:8099\u001b[27m/\"\u001b[39m\nTimeout:  1000ms\n\nCall log:\n\u001b[2m  - Expect \"toHaveURL\" with timeout 1000ms\u001b[22m\n\u001b[2m    11 × locator resolved to <html lang=\"en\" data-ready=\"true\">…</html>\u001b[22m\n\u001b[2m       - unexpected value \"http://127.0.0.1:8099/\"\u001b[22m\n";

const MESSAGES_WITHOUT_LOCATOR = {
  'a plain expect': PLAIN_EXPECT,
  'a thrown error': THROWN,
  'page.evaluate': EVALUATE,
  'page.goto': GOTO,
  toHaveURL: TO_HAVE_URL,
  'a bare test timeout': BARE_TIMEOUT,
};

test.describe('stripAnsi', () => {
  test('removes color and dim codes', () => {
    expect(stripAnsi('\u001b[2m  - waiting for x\u001b[22m \u001b[31mred\u001b[39m')).toBe(
      '  - waiting for x red',
    );
  });

  test('leaves plain text untouched', () => {
    expect(stripAnsi('Error: boom')).toBe('Error: boom');
  });
});

test.describe('extractLocators', () => {
  test('reads the Locator line with two spaces after the colon', () => {
    expect(extractLocators(EXPECT_FAILURE)).toEqual([COUNTER_VALUE]);
  });

  test('reads the Locator line with one space after the colon', () => {
    expect(extractLocators('Error: expect(locator).toBeVisible() failed\n\nLocator: getByTestId(\'x\')\n')).toEqual([
      "getByTestId('x')",
    ]);
  });

  test('keeps a chain with first() verbatim', () => {
    expect(extractLocators(EXPECT_FAILURE_CHAINED)).toEqual([
      "getByRole('button', { name: 'Increment' }).first()",
    ]);
  });

  test('reads waiting for from a click timeout', () => {
    expect(extractLocators(CLICK_TIMEOUT)).toEqual(["getByTestId('no-such-element')"]);
  });

  test('reads waiting for from a fill timeout', () => {
    expect(extractLocators(FILL_TIMEOUT)).toEqual(["getByRole('textbox', { name: 'nothing' })"]);
  });

  test('drops the to be visible suffix of waitFor', () => {
    expect(extractLocators(WAIT_FOR_VISIBLE)).toEqual(["getByTestId('never-appears')"]);
  });

  test('drops the to be hidden suffix of waitFor', () => {
    expect(extractLocators(WAIT_FOR_HIDDEN)).toEqual(["getByTestId('widget-counter')"]);
  });

  test('reads the expression before resolved to from a strict mode violation', () => {
    expect(extractLocators(STRICT_VIOLATION)).toEqual(["getByRole('button')"]);
  });

  test('reads a strict mode violation without a call log', () => {
    expect(
      extractLocators("Error: locator.click: Error: strict mode violation: locator('li') resolved to 1 element:"),
    ).toEqual(["locator('li')"]);
  });

  test('prefers the Locator line over the call log', () => {
    const message = "Locator:  getByTestId('a')\n  - waiting for getByTestId('b')";
    expect(extractLocators(message)).toEqual(["getByTestId('a')"]);
  });

  test('accepts waiting for with locator() and frameLocator()', () => {
    expect(extractLocators("Call log:\n  - waiting for locator('#x')")).toEqual(["locator('#x')"]);
    expect(extractLocators("Call log:\n  - waiting for frameLocator('#f').getByText('y')")).toEqual([
      "frameLocator('#f').getByText('y')",
    ]);
  });

  test('ignores waiting for lines that are not locators', () => {
    expect(extractLocators('Call log:\n  - waiting for navigation to finish...')).toEqual([]);
  });

  for (const [name, message] of Object.entries(MESSAGES_WITHOUT_LOCATOR)) {
    test(`returns nothing for ${name}`, () => {
      expect(extractLocators(message)).toEqual([]);
    });
  }
});

test.describe('extractUniqueLocators', () => {
  test('keeps order of first appearance across soft failures', () => {
    expect(extractUniqueLocators([SOFT_FIRST, SOFT_SECOND])).toEqual([COUNTER_VALUE, TOGGLE_STATUS]);
  });

  test('lists a repeated locator once', () => {
    expect(extractUniqueLocators([SOFT_FIRST, SOFT_SECOND, SOFT_FIRST])).toEqual([
      COUNTER_VALUE,
      TOGGLE_STATUS,
    ]);
  });

  test('finds the locator in the second error after a bare timeout', () => {
    expect(extractUniqueLocators([BARE_TIMEOUT, CLICK_TIMEOUT])).toEqual([
      "getByTestId('no-such-element')",
    ]);
  });

  test('returns nothing when no error has a locator', () => {
    expect(extractUniqueLocators([THROWN, BARE_TIMEOUT])).toEqual([]);
  });

  test('returns nothing for no errors', () => {
    expect(extractUniqueLocators([])).toEqual([]);
  });
});

test.describe('firstErrorLine', () => {
  test('returns the first non-empty line without ansi', () => {
    expect(firstErrorLine([BARE_TIMEOUT])).toBe('Test timeout of 3000ms exceeded.');
  });

  test('skips leading blank lines and messages', () => {
    expect(firstErrorLine(['', '\n\n  Error: boom\nsecond'])).toBe('Error: boom');
  });

  test('returns an empty string when there is nothing to show', () => {
    expect(firstErrorLine([])).toBe('');
    expect(firstErrorLine(['\n  \n'])).toBe('');
  });
});
