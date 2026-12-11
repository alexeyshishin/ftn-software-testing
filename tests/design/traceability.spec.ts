import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { FAULTS } from '../faults/catalog';

const TESTS_DIR = path.resolve(__dirname, '..');
const DESIGN_FILE = path.resolve(__dirname, '../../TEST_DESIGN.md');
const SPEC_SUFFIX = '.spec.ts';
const A11Y_DIR = 'a11y';
const SMOKE_SPEC = 'smoke.spec.ts';
const REQUIREMENTS_HEADING = '## Requirements';
const MATRIX_HEADING = '## Traceability matrix';
const SECTION_PREFIX = '## ';
const REQUIREMENT_ID = /^REQ-[A-Z0-9]+-\d{2}$/u;
const REQUIREMENT_TAG = /^@REQ-[A-Z0-9]+-\d{2}$/u;
const TEST_CALL = /\btest\(/gu;
const TAGGED_TEST_CALL =
  /test\((?<title>'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`), \{ tag: \[(?<tags>'[^']*'(?:, '[^']*')*)\] \}, async /uy;
const TEMPLATE_PLACEHOLDER = /\$\{(?<name>[^}]*)\}/gu;
const TEMPLATE_VALUE = '[^@]+';
const REGEX_SPECIAL = /[.*+?^${}()|[\]\\]/gu;
const ESCAPED_CHARACTER = /\\(?<character>.)/gu;

interface SpecTest {
  spec: string;
  line: number;
  title: string;
  titlePattern: RegExp;
  tags: string[];
}

interface ParsedSpec {
  spec: string;
  tests: SpecTest[];
  untagged: string[];
}

function specFiles(): string[] {
  return readdirSync(TESTS_DIR, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith(SPEC_SUFFIX))
    .map((file) => file.split(path.sep).join('/'))
    .sort();
}

function isPageSpec(spec: string): boolean {
  const parts = spec.split('/');
  return parts.length === 1 || (parts.length === 2 && parts[0] === A11Y_DIR);
}

function requirementScope(spec: string): string {
  if (spec.startsWith(`${A11Y_DIR}/`)) {
    return 'A11Y';
  }
  if (spec === SMOKE_SPEC) {
    return 'PAGE';
  }
  return spec.slice(0, -SPEC_SUFFIX.length).toUpperCase();
}

function lineAt(source: string, index: number): number {
  return source.slice(0, index).split('\n').length;
}

function unquote(literal: string): string {
  return literal.slice(1, -1).replace(ESCAPED_CHARACTER, '$<character>');
}

function readableTitle(literal: string): string {
  return unquote(literal).replace(TEMPLATE_PLACEHOLDER, '<$<name>>');
}

function titlePattern(literal: string): RegExp {
  const parts = unquote(literal).split(TEMPLATE_PLACEHOLDER);
  const fixedParts = parts.filter((_, index) => index % 2 === 0);
  const source = fixedParts.map((part) => part.replace(REGEX_SPECIAL, '\\$&')).join(TEMPLATE_VALUE);
  return new RegExp(`^${source}$`, 'u');
}

function parseTags(list: string): string[] {
  return list.split(', ').map(unquote);
}

function parseSpec(spec: string): ParsedSpec {
  const source = readFileSync(path.join(TESTS_DIR, spec), 'utf8');
  const tests: SpecTest[] = [];
  const untagged: string[] = [];
  for (const call of source.matchAll(TEST_CALL)) {
    TAGGED_TEST_CALL.lastIndex = call.index;
    const match = TAGGED_TEST_CALL.exec(source);
    const line = lineAt(source, call.index);
    if (!match?.groups) {
      untagged.push(`${spec}:${line}`);
      continue;
    }
    const { title, tags } = match.groups;
    tests.push({
      spec,
      line,
      title: readableTitle(title),
      titlePattern: titlePattern(title),
      tags: parseTags(tags),
    });
  }
  return { spec, tests, untagged };
}

function sectionLines(document: string, heading: string): string[] {
  const lines = document.split('\n');
  const start = lines.indexOf(heading);
  if (start === -1) {
    throw new Error(`TEST_DESIGN.md has no "${heading}" section`);
  }
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith(SECTION_PREFIX));
  return end === -1 ? rest : rest.slice(0, end);
}

function tableCells(line: string): string[] {
  return line
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.trim().replace(/^`|`$/gu, ''));
}

function requirementRows(lines: readonly string[]): string[][] {
  return lines
    .filter((line) => line.startsWith('|'))
    .map(tableCells)
    .filter((cells) => REQUIREMENT_ID.test(cells[0] ?? ''));
}

function difference(left: readonly string[], right: readonly string[]): string[] {
  const rightSet = new Set(right);
  return [...new Set(left)].filter((item) => !rightSet.has(item)).sort();
}

function duplicates(items: readonly string[]): string[] {
  return [...new Set(items.filter((item, index) => items.indexOf(item) !== index))].sort();
}

function matrixRow(requirement: string, spec: string, title: string): string {
  return `${requirement} | ${spec} | ${title}`;
}

function printedTitleMatches(specTest: SpecTest, printed: string): boolean {
  const suffix = ` ${specTest.tags.join(' ')}`;
  return printed.endsWith(suffix) && specTest.titlePattern.test(printed.slice(0, -suffix.length));
}

const allSpecs = specFiles();
const pageSpecs = allSpecs.filter(isPageSpec).map(parseSpec);
const infrastructureSpecs = allSpecs.filter((spec) => !isPageSpec(spec)).map(parseSpec);
const pageTests = pageSpecs.flatMap((parsed) => parsed.tests);
const usedRequirements = pageTests.flatMap((specTest) => specTest.tags.map((tag) => tag.slice(1)));
const design = readFileSync(DESIGN_FILE, 'utf8');
const definedRequirements = requirementRows(sectionLines(design, REQUIREMENTS_HEADING)).map(([id]) => id);
const documentedMatrix = requirementRows(sectionLines(design, MATRIX_HEADING)).map(([id, spec, title]) =>
  matrixRow(id, spec ?? '', title ?? ''),
);
const actualMatrix = pageTests.flatMap((specTest) =>
  specTest.tags.map((tag) => matrixRow(tag.slice(1), specTest.spec, specTest.title)),
);

test('page specs and infrastructure specs are found', () => {
  expect(pageSpecs.length).toBeGreaterThan(0);
  expect(pageTests.length).toBeGreaterThan(0);
  expect(infrastructureSpecs.map((parsed) => parsed.spec)).toContain('design/traceability.spec.ts');
});

test('every page test declares its requirement tags in the fixed form', () => {
  expect(pageSpecs.flatMap((parsed) => parsed.untagged)).toEqual([]);
});

test('every tag is a requirement id of the spec scope', () => {
  const misplaced = pageTests.flatMap((specTest) =>
    specTest.tags
      .filter((tag) => !(REQUIREMENT_TAG.test(tag) && tag.startsWith(`@REQ-${requirementScope(specTest.spec)}-`)))
      .map((tag) => `${specTest.spec}:${specTest.line} ${tag}`),
  );
  expect(misplaced).toEqual([]);
});

test('requirement ids in TEST_DESIGN.md are unique', () => {
  expect(definedRequirements.length).toBeGreaterThan(0);
  expect(duplicates(definedRequirements)).toEqual([]);
});

test('every requirement in TEST_DESIGN.md has a tagged test', () => {
  expect(difference(definedRequirements, usedRequirements)).toEqual([]);
});

test('every spec tag is a requirement in TEST_DESIGN.md', () => {
  expect(difference(usedRequirements, definedRequirements)).toEqual([]);
});

test('traceability matrix in TEST_DESIGN.md matches the spec tags', () => {
  expect(duplicates(documentedMatrix), 'duplicate matrix rows').toEqual([]);
  expect(difference(actualMatrix, documentedMatrix), 'tagged tests missing from the matrix').toEqual([]);
  expect(difference(documentedMatrix, actualMatrix), 'matrix rows without a tagged test').toEqual([]);
});

test('infrastructure specs carry no requirement tags', () => {
  const tagged = infrastructureSpecs.flatMap((parsed) =>
    parsed.tests.map((specTest) => `${specTest.spec}:${specTest.line}`),
  );
  expect(tagged).toEqual([]);
});

test('every fault names its killing test as the list reporter prints it', () => {
  const unmatched = FAULTS.filter((fault) => {
    const widgetTests = pageTests.filter((specTest) => specTest.spec === `${fault.widget}${SPEC_SUFFIX}`);
    return !widgetTests.some((specTest) => printedTitleMatches(specTest, fault.killedBy));
  }).map((fault) => `${fault.id}: ${fault.killedBy}`);
  expect(unmatched).toEqual([]);
});
