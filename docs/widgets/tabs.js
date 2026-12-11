import { byTestId } from '../dom.js';

const TAB_NAMES = ['overview', 'details', 'settings'];

function wrapIndex(currentIndex, delta, length) {
  return (currentIndex + delta + length) % length;
}

function tabIndexValue(isSelected) {
  if (isSelected) {
    return '0';
  }
  return '-1';
}

export function initTabs() {
  const tabs = TAB_NAMES.map((name) => byTestId(`tab-${name}`));
  const panels = TAB_NAMES.map((name) => byTestId(`tabpanel-${name}`));

  function selectTab(selectedIndex) {
    tabs.forEach((tab, index) => {
      const isSelected = index === selectedIndex;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', tabIndexValue(isSelected));
      panels[index].hidden = !isSelected;
    });
  }

  function focusAndSelectTab(index) {
    tabs[index].focus();
    selectTab(index);
  }

  function keyTargetIndex(key, currentIndex) {
    if (key === 'ArrowLeft') {
      return wrapIndex(currentIndex, -1, tabs.length);
    }
    if (key === 'ArrowRight') {
      return wrapIndex(currentIndex, 1, tabs.length);
    }
    if (key === 'Home') {
      return 0;
    }
    if (key === 'End') {
      return tabs.length - 1;
    }
    return null;
  }

  function handleKeydown(event, currentIndex) {
    const targetIndex = keyTargetIndex(event.key, currentIndex);
    if (targetIndex === null) {
      return;
    }
    event.preventDefault();
    focusAndSelectTab(targetIndex);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', (event) => handleKeydown(event, index));
  });

  selectTab(0);
}
