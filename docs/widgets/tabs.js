import { byTestId } from '../dom.js';

const TAB_NAMES = ['overview', 'details', 'settings'];

export function initTabs() {
  const tabs = TAB_NAMES.map((name) => byTestId(`tab-${name}`));
  const panels = TAB_NAMES.map((name) => byTestId(`tabpanel-${name}`));

  function selectTab(selectedIndex) {
    tabs.forEach((tab, index) => {
      const isSelected = index === selectedIndex;
      tab.setAttribute('aria-selected', String(isSelected));
      panels[index].hidden = !isSelected;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index));
  });

  selectTab(0);
}
