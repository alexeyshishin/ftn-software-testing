import type { SliderWidget } from './pages/slider-widget';
import { expect, test } from './support/fixtures';

const LEVEL_BOUNDARIES = [
  { value: 0, level: 'Low' },
  { value: 33, level: 'Low' },
  { value: 34, level: 'Medium' },
  { value: 66, level: 'Medium' },
  { value: 67, level: 'High' },
  { value: 100, level: 'High' },
] as const;

async function expectSliderState(slider: SliderWidget, value: number, level: string): Promise<void> {
  await expect(slider.input).toHaveValue(String(value));
  await expect(slider.value).toHaveText(`${value}%`);
  await expect(slider.level).toHaveText(level);
  await expect(slider.progressbar).toHaveAttribute('aria-valuenow', String(value));
}

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('slider starts at 0 and Low', { tag: ['@REQ-SLIDER-01', '@REQ-SLIDER-02'] }, async ({ playground }) => {
  const { slider } = playground;
  await expect(slider.input).toHaveAttribute('min', '0');
  await expect(slider.input).toHaveAttribute('max', '100');
  await expect(slider.input).toHaveAttribute('step', '1');
  await expectSliderState(slider, 0, 'Low');
});

for (const { value, level } of LEVEL_BOUNDARIES) {
  test(`slider at ${value} reports ${level}`, { tag: ['@REQ-SLIDER-02', '@REQ-SLIDER-03'] }, async ({ playground }) => {
    const { slider } = playground;
    await slider.setValue(value);
    await expectSliderState(slider, value, level);
  });
}

test('ArrowRight raises the value by one step', { tag: ['@REQ-SLIDER-04'] }, async ({ playground }) => {
  const { slider } = playground;
  await slider.focusInput();
  await slider.pressKey('ArrowRight');
  await expectSliderState(slider, 1, 'Low');
});

test('ArrowRight crosses the Low to Medium boundary', { tag: ['@REQ-SLIDER-03', '@REQ-SLIDER-04'] }, async ({ playground }) => {
  const { slider } = playground;
  await slider.setValue(33);
  await expectSliderState(slider, 33, 'Low');
  await slider.stepUp();
  await expectSliderState(slider, 34, 'Medium');
});

test('ArrowLeft crosses the High to Medium boundary', { tag: ['@REQ-SLIDER-03', '@REQ-SLIDER-04'] }, async ({ playground }) => {
  const { slider } = playground;
  await slider.setValue(67);
  await expectSliderState(slider, 67, 'High');
  await slider.stepDown();
  await expectSliderState(slider, 66, 'Medium');
});

test('values outside 0..100 are clamped to the nearest bound', { tag: ['@REQ-SLIDER-01'] }, async ({ playground }) => {
  const { slider } = playground;
  await slider.setValue(50);
  await expectSliderState(slider, 50, 'Medium');
  await slider.setValue(-1);
  await expectSliderState(slider, 0, 'Low');
  await slider.setValue(101);
  await expectSliderState(slider, 100, 'High');
});
