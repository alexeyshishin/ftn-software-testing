import type { Locator, Page } from '@playwright/test';
import type { WidgetName } from '../support/playground';
import { AccordionWidget } from './accordion-widget';
import { AxeScanner } from './axe-scanner';
import { CheckboxWidget } from './checkbox-widget';
import { CounterWidget } from './counter-widget';
import { FormWidget } from './form-widget';
import { ModalWidget } from './modal-widget';
import { RadioWidget } from './radio-widget';
import { SelectWidget } from './select-widget';
import { SliderWidget } from './slider-widget';
import { TabsWidget } from './tabs-widget';
import { TextWidget } from './text-widget';
import { TodoWidget } from './todo-widget';
import { ToggleWidget } from './toggle-widget';
import { TooltipWidget } from './tooltip-widget';
import { widgetSectionTestId } from './widget-section';

const INTERACTIVE_SELECTOR = [
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'summary',
  '[role="switch"]',
  '[role="tab"]',
  '[tabindex]',
].join(', ');

export class PlaygroundPage {
  readonly html: Locator;
  readonly title: Locator;
  readonly mainHeading: Locator;
  readonly widgetSections: Locator;
  readonly elementsWithTestId: Locator;
  readonly interactiveElements: Locator;
  readonly counter: CounterWidget;
  readonly toggle: ToggleWidget;
  readonly checkbox: CheckboxWidget;
  readonly radio: RadioWidget;
  readonly text: TextWidget;
  readonly form: FormWidget;
  readonly select: SelectWidget;
  readonly accordion: AccordionWidget;
  readonly tabs: TabsWidget;
  readonly modal: ModalWidget;
  readonly todo: TodoWidget;
  readonly slider: SliderWidget;
  readonly tooltip: TooltipWidget;
  readonly axe: AxeScanner;
  private readonly page: Page;
  private readonly readyHtml: Locator;

  constructor(page: Page) {
    this.page = page;
    this.html = page.locator('html');
    this.readyHtml = page.locator('html[data-ready="true"]');
    this.title = page.getByTestId('page-title');
    this.mainHeading = page.getByRole('heading', { level: 1 });
    this.widgetSections = page.locator('section[data-testid^="widget-"]');
    this.elementsWithTestId = page.locator('[data-testid]');
    this.interactiveElements = page.locator(INTERACTIVE_SELECTOR);
    this.counter = new CounterWidget(page);
    this.toggle = new ToggleWidget(page);
    this.checkbox = new CheckboxWidget(page);
    this.radio = new RadioWidget(page);
    this.text = new TextWidget(page);
    this.form = new FormWidget(page);
    this.select = new SelectWidget(page);
    this.accordion = new AccordionWidget(page);
    this.tabs = new TabsWidget(page);
    this.modal = new ModalWidget(page);
    this.todo = new TodoWidget(page);
    this.slider = new SliderWidget(page);
    this.tooltip = new TooltipWidget(page);
    this.axe = new AxeScanner(page);
  }

  async open(): Promise<void> {
    await this.page.goto('./');
    await this.readyHtml.waitFor({ state: 'attached' });
  }

  section(name: WidgetName): Locator {
    return this.page.getByTestId(widgetSectionTestId(name));
  }
}
