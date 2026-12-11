import { ACCORDION_SECTIONS, type AccordionSection, type AccordionWidget } from './pages/accordion-widget';
import { expect, test } from './support/fixtures';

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

test('accordion starts fully collapsed', { tag: ['@REQ-ACCORDION-01'] }, async ({ playground }) => {
  await expectOnlyOpen(playground.accordion, null);
});

test('clicking a trigger opens its panel', { tag: ['@REQ-ACCORDION-02'] }, async ({ playground }) => {
  const { accordion } = playground;
  await accordion.clickTrigger(1);
  await expectOnlyOpen(accordion, 1);
});

test('opening another panel closes the previous one', { tag: ['@REQ-ACCORDION-02'] }, async ({ playground }) => {
  const { accordion } = playground;
  await accordion.clickTrigger(1);
  await accordion.clickTrigger(2);
  await expectOnlyOpen(accordion, 2);
  await accordion.clickTrigger(3);
  await expectOnlyOpen(accordion, 3);
});

test('clicking the open trigger again closes its panel', { tag: ['@REQ-ACCORDION-03'] }, async ({ playground }) => {
  const { accordion } = playground;
  await accordion.clickTrigger(2);
  await expectOnlyOpen(accordion, 2);
  await accordion.clickTrigger(2);
  await expectOnlyOpen(accordion, null);
});
