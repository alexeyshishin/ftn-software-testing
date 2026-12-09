const ANSI_PATTERN = /\u001B\[[0-9;]*m/g;
const EXPECT_LOCATOR_PATTERN = /^Locator:\s+(.+)$/m;
const WAITING_FOR_PATTERN =
  /^\s*- waiting for ((?:getBy\w+\(|locator\(|frameLocator\().+?)(?: to be (?:visible|hidden|attached|detached))?$/m;
const STRICT_MODE_PATTERN = /strict mode violation: (.+?) resolved to \d+ elements?/;
const LINE_BREAK_PATTERN = /\r?\n/;

export function stripAnsi(text: string): string {
  return text.replace(ANSI_PATTERN, '');
}

function matchFirstGroup(pattern: RegExp, text: string): string | undefined {
  return pattern.exec(text)?.[1]?.trim();
}

function fromExpectLocator(text: string): string | undefined {
  return matchFirstGroup(EXPECT_LOCATOR_PATTERN, text);
}

function fromWaitingFor(text: string): string | undefined {
  return matchFirstGroup(WAITING_FOR_PATTERN, text);
}

function fromStrictMode(text: string): string | undefined {
  return matchFirstGroup(STRICT_MODE_PATTERN, text);
}

export function extractLocators(message: string): string[] {
  const plain = stripAnsi(message);
  const found = fromExpectLocator(plain) ?? fromWaitingFor(plain) ?? fromStrictMode(plain);
  return found ? [found] : [];
}

export function extractUniqueLocators(messages: readonly string[]): string[] {
  const all = messages.flatMap(extractLocators);
  return [...new Set(all)];
}

export function firstErrorLine(messages: readonly string[]): string {
  for (const message of messages) {
    const line = stripAnsi(message)
      .split(LINE_BREAK_PATTERN)
      .map((candidate) => candidate.trim())
      .find((candidate) => candidate !== '');
    if (line) {
      return line;
    }
  }
  return '';
}
