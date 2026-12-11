import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { WIDGET_NAMES } from '../support/playground';
import { countOccurrences, FAULTS, findFault } from './catalog';

const WIDGETS_DIR = path.resolve(__dirname, '../../docs/widgets');

function widgetSource(widget: string): string {
  return readFileSync(path.join(WIDGETS_DIR, `${widget}.js`), 'utf8');
}

test('catalog has exactly one fault per widget', () => {
  expect(FAULTS.map((fault) => fault.widget).sort()).toEqual([...WIDGET_NAMES].sort());
});

test('fault ids are unique', () => {
  const ids = FAULTS.map((fault) => fault.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('unknown fault id is rejected', () => {
  expect(() => findFault('no-such-fault')).toThrow('Unknown BUG "no-such-fault"');
});

for (const fault of FAULTS) {
  test(`fault ${fault.id} matches docs/widgets/${fault.widget}.js exactly once`, () => {
    const source = widgetSource(fault.widget);
    expect(countOccurrences(source, fault.find)).toBe(1);
    expect(fault.replace).not.toBe(fault.find);
    expect(source.replace(fault.find, fault.replace)).not.toBe(source);
    expect(fault.killedBy.trim()).not.toBe('');
  });
}
