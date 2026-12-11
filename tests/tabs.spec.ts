import { TAB_NAMES, type TabName, type TabsWidget } from './pages/tabs-widget';
import { expect, test } from './support/fixtures';

async function expectOnlySelected(tabs: TabsWidget, selectedName: TabName): Promise<void> {
  for (const name of TAB_NAMES) {
    const isSelected = name === selectedName;
    await expect(tabs.tab(name)).toHaveAttribute('aria-selected', String(isSelected));
    if (isSelected) {
      await expect(tabs.panel(name)).toBeVisible();
    } else {
      await expect(tabs.panel(name)).toBeHidden();
    }
  }
  await expect(tabs.selectedTabs).toHaveCount(1);
  await expect(tabs.visiblePanels).toHaveCount(1);
}

test.beforeEach(async ({ playground }) => {
  await playground.open();
});

test('tabs start on overview', { tag: ['@REQ-TABS-01'] }, async ({ playground }) => {
  const { tabs } = playground;
  await expect(tabs.tabs).toHaveCount(3);
  await expectOnlySelected(tabs, 'overview');
});

test('clicking details shows the details panel', { tag: ['@REQ-TABS-02'] }, async ({ playground }) => {
  const { tabs } = playground;
  await tabs.select('details');
  await expectOnlySelected(tabs, 'details');
});

test('clicking settings shows the settings panel', { tag: ['@REQ-TABS-02'] }, async ({ playground }) => {
  const { tabs } = playground;
  await tabs.select('settings');
  await expectOnlySelected(tabs, 'settings');
});

test('returning to overview restores the first panel', { tag: ['@REQ-TABS-02'] }, async ({ playground }) => {
  const { tabs } = playground;
  await tabs.select('settings');
  await tabs.select('overview');
  await expectOnlySelected(tabs, 'overview');
});
