export function byTestId(testId) {
  const element = document.querySelector(`[data-testid="${testId}"]`);
  if (!element) {
    throw new Error(`Missing element with data-testid "${testId}"`);
  }
  return element;
}
