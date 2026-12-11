# Test design

Requirements, test techniques, traceability and the fault catalog for the `ui-playground` page in `docs/` and its Playwright tests in `tests/`.

## Method

The page has no written specification. Every requirement below is derived from the widget code in `docs/widgets/*.js` and the markup in `docs/index.html`, then cross-checked against the specs that already existed. A requirement states the current behaviour of the page. Where that behaviour is questionable (an email with a trailing dot is accepted), the test pins it and the section that lists it says so.

Techniques:

- equivalence partitioning (EP) and boundary value analysis (BVA) for numeric ranges, text length and email format;
- a decision table for the form;
- state transition tables for the todo list and the modal dialog;
- axe-core scans and keyboard tests for accessibility;
- fault injection to check that the tests detect real defects.

Every boundary and partition in the tables below was run in Chromium (Playwright 1.65.2) on 2026-12-09: first with a throwaway probe script against a local copy of `docs/`, then as the listed test. The "Observed" columns show what that run returned. A cell without its own test got a new test, written through the page objects in `tests/pages/`.

## Tags and the traceability gate

Every test in `tests/*.spec.ts` and `tests/a11y/*.spec.ts` declares its requirements in one form:

```ts
test('two-character name is the shortest valid name', { tag: ['@REQ-FORM-02', '@REQ-FORM-05'] }, async ({ playground }) => {
```

The tags always sit in the options object as an array of single-quoted strings, even for one tag. The tag scope follows the spec file:

| Spec | Tag prefix |
|---|---|
| `tests/<widget>.spec.ts` | `@REQ-<WIDGET>-` |
| `tests/smoke.spec.ts` | `@REQ-PAGE-` |
| `tests/a11y/*.spec.ts` | `@REQ-A11Y-` |

So `--grep @REQ-FORM-` selects exactly the tests in `tests/form.spec.ts`. Keyboard behaviour that lives in a widget spec (Space on the toggle, arrow keys on the slider, Escape in the dialog) carries the widget's tag; keyboard tests in `tests/a11y/` carry `@REQ-A11Y-` tags.

Infrastructure specs carry no tags: `tests/report/*.spec.ts` (Markdown reporter units), `tests/faults/catalog.spec.ts` (fault catalog checks) and `tests/design/traceability.spec.ts` (the gate itself). They test the tooling, not the page.

`tests/design/traceability.spec.ts` runs under `npm test` without the `page` fixture. It reads this file and the spec sources and fails when:

- a test in a page spec does not use the tag form above;
- a tag is not a requirement id of its spec's scope;
- a requirement id is defined twice in [Requirements](#requirements);
- a requirement has no tagged test, or a tag names a requirement that is not defined here;
- a row of the [Traceability matrix](#traceability-matrix) has no matching tagged test, or a tagged test is missing from the matrix;
- an infrastructure spec has a tagged test;
- a fault's `killedBy` in `tests/faults/catalog.ts` does not match a test of that widget's spec with exactly its tags (see [Fault injection](#fault-injection)).

## Requirements

### Page (`tests/smoke.spec.ts`)

| ID | Requirement |
|---|---|
| REQ-PAGE-01 | The document title is "UI Playground", `lang` is `en`, and the page has one `h1` "UI Playground". |
| REQ-PAGE-02 | All 13 widget sections render and are visible. |
| REQ-PAGE-03 | Loading the page logs no console errors and throws no page errors. |
| REQ-PAGE-04 | The page requests only same-origin resources; `styles.css` and `app.js` load with status 200 and take effect. |
| REQ-PAGE-05 | Static `data-testid` values are unique, and every focusable interactive element has a non-empty `data-testid`. |

### Counter (`docs/widgets/counter.js`)

| ID | Requirement |
|---|---|
| REQ-COUNTER-01 | The counter starts at 0 with Decrement disabled and Increment and Reset enabled. |
| REQ-COUNTER-02 | Increment adds 1 and Decrement subtracts 1; the value is shown as text. |
| REQ-COUNTER-03 | The value stays within 0..10: Decrement is disabled at 0, Increment is disabled at 10, and a click on a disabled button changes nothing. |
| REQ-COUNTER-04 | Reset sets the value to 0 from any value and recomputes both button states. |

### Toggle (`docs/widgets/toggle.js`)

| ID | Requirement |
|---|---|
| REQ-TOGGLE-01 | The switch starts Off: `aria-checked="false"`, status "Off". |
| REQ-TOGGLE-02 | Each activation (click or Space) flips the state; `aria-checked` and the status text ("On" / "Off") follow. |

### Checkbox (`docs/widgets/checkbox.js`)

| ID | Requirement |
|---|---|
| REQ-CHECKBOX-01 | The group starts with nothing selected: "0 of 3 selected", Select all unchecked and not indeterminate. |
| REQ-CHECKBOX-02 | The count text shows "N of 3 selected" for the number of checked items. |
| REQ-CHECKBOX-03 | Select all follows the items: unchecked at 0, indeterminate at 1 or 2, checked at 3. |
| REQ-CHECKBOX-04 | Checking or unchecking Select all sets every item to the same state; clicking it while indeterminate selects all. |

### Radio (`docs/widgets/radio.js`)

| ID | Requirement |
|---|---|
| REQ-RADIO-01 | No size is selected at first; the result reads "Size: none"; there are three radios. |
| REQ-RADIO-02 | Choosing a size checks it and shows "Size: <value>". |
| REQ-RADIO-03 | At most one size is checked: the radios share one non-empty `name`, and choosing another size unchecks the previous one. |

### Text input (`docs/widgets/text.js`)

| ID | Requirement |
|---|---|
| REQ-TEXT-01 | The field starts empty: echo "(empty)", count "0 / 20", Clear disabled. |
| REQ-TEXT-02 | Typing echoes the text and shows "<length> / 20"; Clear is enabled while the field has text; deleting all text restores the empty state. |
| REQ-TEXT-03 | The field accepts at most 20 characters (`maxlength="20"`). |
| REQ-TEXT-04 | Clear empties the field, restores the empty state, disables itself and returns focus to the field. |

### Form (`docs/widgets/form.js`)

| ID | Requirement |
|---|---|
| REQ-FORM-01 | The form starts clean: no error, no success message, no accessible description on the fields; native validation is off (`novalidate`). |
| REQ-FORM-02 | The name is valid when its length after trimming whitespace is at least 2. |
| REQ-FORM-03 | The email is valid when it matches `^[^\s@]+@[^\s@]+\.[^\s@]+$`. The script reads the value after the browser's `type="email"` sanitization, which strips leading and trailing whitespace. |
| REQ-FORM-04 | On submit each invalid field shows its error, gets `aria-invalid="true"` and an `aria-describedby` that points to the error; a valid field has neither. |
| REQ-FORM-05 | A submit with both fields valid shows "Thanks, <trimmed name>!"; a submit with any invalid field hides the success message. |
| REQ-FORM-06 | Reset clears the values, the errors, `aria-invalid`, `aria-describedby` and the success message. |

### Select (`docs/widgets/select.js`)

| ID | Requirement |
|---|---|
| REQ-SELECT-01 | The select starts on the placeholder (value ""), the result reads "Selected: none", and the options are "", apple, banana, cherry. |
| REQ-SELECT-02 | Choosing a fruit shows "Selected: <value>"; returning to the placeholder shows "Selected: none". |

### Accordion (`docs/widgets/accordion.js`)

| ID | Requirement |
|---|---|
| REQ-ACCORDION-01 | The accordion starts fully collapsed: every trigger has `aria-expanded="false"`, every panel is hidden. |
| REQ-ACCORDION-02 | Clicking a closed trigger opens its panel and closes any other: at most one panel is open. |
| REQ-ACCORDION-03 | Clicking the open trigger closes its panel. |

### Tabs (`docs/widgets/tabs.js`)

| ID | Requirement |
|---|---|
| REQ-TABS-01 | The tabs start on Overview: exactly one tab is selected and one panel is visible. |
| REQ-TABS-02 | Clicking a tab selects it and shows only its panel. |

### Modal (`docs/widgets/modal.js`)

| ID | Requirement |
|---|---|
| REQ-MODAL-01 | The dialog starts closed and the result reads "No decision". |
| REQ-MODAL-02 | Open dialog shows a modal dialog with Cancel and Confirm; the result does not change while it is open. |
| REQ-MODAL-03 | Confirm closes the dialog with "Confirmed"; Cancel and Escape close it with "Cancelled". |
| REQ-MODAL-04 | The result shows the latest decision: every open resets the dialog's return value, and keys pressed while the dialog is closed change nothing. |

### Todo list (`docs/widgets/todo.js`)

| ID | Requirement |
|---|---|
| REQ-TODO-01 | The list starts empty: "No tasks yet" is shown, "0 items left", Add disabled. |
| REQ-TODO-02 | Add (button or Enter) appends a task with the trimmed text and clears the input; Add is disabled while the input is blank, so blank tasks are never added; duplicates are allowed. |
| REQ-TODO-03 | The remaining label counts tasks that are not done: "1 item left" for one, "<n> items left" for any other number, 0 included. |
| REQ-TODO-04 | A task's checkbox marks it done; unchecking marks it active again. |
| REQ-TODO-05 | Remove deletes only that task; removing the last task shows the empty state again. |

### Slider (`docs/widgets/slider.js`)

| ID | Requirement |
|---|---|
| REQ-SLIDER-01 | The range is 0..100 with step 1 and starts at 0; the browser clamps values outside the range to the nearest bound. |
| REQ-SLIDER-02 | The value label shows "<value>%" and the progress bar's `aria-valuenow` equals the value. |
| REQ-SLIDER-03 | The level is Low for 0–33, Medium for 34–66 and High for 67–100. |
| REQ-SLIDER-04 | ArrowRight and ArrowLeft move the value by one step and update the value, level and progress. |

### Tooltip (`docs/widgets/tooltip.js`)

| ID | Requirement |
|---|---|
| REQ-TOOLTIP-01 | The tooltip is hidden by default, has `role="tooltip"`, and the trigger's `aria-describedby` points to it. |
| REQ-TOOLTIP-02 | The tooltip shows on hover and on focus, hides on mouse leave and on blur, and can be shown again. |

### Accessibility (`tests/a11y/`)

| ID | Requirement |
|---|---|
| REQ-A11Y-01 | The whole page has no axe violations for the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`. |
| REQ-A11Y-02 | Each of the 13 widget sections has no axe violations in its initial state. |
| REQ-A11Y-03 | Dynamic states have no axe violations: open dialog, invalid form, submitted form, todo list with active and done tasks, expanded accordion, shown tooltip. |
| REQ-A11Y-04 | Tab and Shift+Tab move through a widget's controls in visual order and skip disabled controls. |
| REQ-A11Y-05 | Tabs follow the ARIA tabs pattern: ArrowLeft / ArrowRight with wrap-around, Home / End, automatic activation, roving `tabindex` (0 on the selected tab, -1 on the others); ArrowUp / ArrowDown do nothing. |
| REQ-A11Y-06 | In the radio group ArrowDown / ArrowUp check the next / previous size with wrap-around and update the result. |
| REQ-A11Y-07 | Opening the dialog moves focus into it (Cancel first); closing it with Confirm, Cancel or Escape returns focus to the Open dialog button. |
| REQ-A11Y-08 | The toggle switch and the accordion triggers can be activated with Enter and Space. |

No axe rule is disabled and no element is excluded from a scan.

## Equivalence partitions and boundary values

### Counter: domain 0..10

| Value | Partition | Observed | Test |
|---|---|---|---|
| -1 | invalid, below min | Decrement is disabled at 0; a forced click leaves "0" | `forced click on the disabled decrement keeps the value at 0` |
| 0 | valid, min | "0", Decrement disabled | `counter starts at 0 with decrement disabled`, `decrement lowers value and stops at 0` |
| 1 | valid, min + 1 | "1", Decrement enabled | `increment raises value and enables decrement` |
| 9 | valid, max - 1 | "9", Increment enabled | `counter stops at 10 and increment recovers after decrement` |
| 10 | valid, max | "10", Increment disabled | `counter stops at 10 and increment recovers after decrement`, `reset works at the upper bound and re-enables increment` |
| 11 | invalid, above max | Increment is disabled at 10; a forced click leaves "10" | `forced click on the disabled increment keeps the value at 10` |

The invalid values cannot be typed: the only way to reach them is a click on a disabled button. The forced click (`click({ force: true })`) skips Playwright's enabled check, so the test shows that the disabled state, not only the test runner, blocks the value.

### Text input: `maxlength="20"`

| Typed length | Partition | Observed | Test |
|---|---|---|---|
| 0 | empty | "(empty)", "0 / 20", Clear disabled | `text field starts empty with clear disabled`, `deleting all typed characters restores the empty state` |
| 5 | valid | echo "hello", "5 / 20" | `typing echoes the value and updates the counter` |
| 19 | valid, max - 1 | all 19 kept, "19 / 20" | `typing 19 characters keeps all 19` |
| 20 | valid, max | all 20 kept, "20 / 20" | `typing 20 characters fills the field to the limit` |
| 21 | invalid, max + 1 | 21st character dropped, "20 / 20" | `typing 21 characters drops the 21st` |
| 25 | invalid | first 20 kept, "20 / 20" | `input is limited to 20 characters` |

The tests type key by key (`pressSequentially`). The probe showed the same limit for `fill()` with 21 characters.

### Slider: range 0..100, levels Low / Medium / High

| Value | Partition | Observed | Test |
|---|---|---|---|
| -1 | below range | clamped to 0, "0%", Low | `values outside 0..100 are clamped to the nearest bound` |
| 0 | Low, min | "0%", Low, `aria-valuenow="0"` | `slider starts at 0 and Low`, `slider at <value> reports <level>` |
| 33 | Low, max | "33%", Low | `slider at <value> reports <level>`, `ArrowRight crosses the Low to Medium boundary` |
| 34 | Medium, min | "34%", Medium | `slider at <value> reports <level>`, `ArrowRight crosses the Low to Medium boundary` |
| 66 | Medium, max | "66%", Medium | `slider at <value> reports <level>`, `ArrowLeft crosses the High to Medium boundary` |
| 67 | High, min | "67%", High | `slider at <value> reports <level>`, `ArrowLeft crosses the High to Medium boundary` |
| 100 | High, max | "100%", High | `slider at <value> reports <level>` |
| 101 | above range | clamped to 100, "100%", High | `values outside 0..100 are clamped to the nearest bound` |

`slider at <value> reports <level>` is one loop over the six in-range boundaries.

### Form name: length after trim, minimum 2

| Input | Length after trim | Partition | Observed | Test |
|---|---|---|---|---|
| `""` | 0 | invalid, empty | name error | `empty submit shows both errors and marks fields invalid` |
| `"  "` | 0 | invalid, blank (raw length 2) | name error | `whitespace-only name is rejected` |
| `"a"` | 1 | invalid, min - 1 | name error | `one-character name alone shows only the name error` |
| `"   a   "` | 1 | invalid, min - 1 with padding | name error | `whitespace around a one-character name does not make it valid` |
| `"Al"` | 2 | valid, min | "Thanks, Al!" | `two-character name is the shortest valid name` |
| `"Ann"` | 3 | valid | "Thanks, Ann!" | `valid submit shows the thank-you message and no errors` |
| `"  Ann  "` | 3 | valid with padding | "Thanks, Ann!" | `surrounding whitespace is trimmed in the thank-you message` |

The blank name of raw length 2 is the case that catches a missing `trim()` at the exact boundary.

### Form email: `^[^\s@]+@[^\s@]+\.[^\s@]+$`

| Input | Class | Value the script reads | Observed | Test |
|---|---|---|---|---|
| `""` | empty | `""` | rejected | `empty submit shows both errors and marks fields invalid` |
| `annexample.com` | no `@` | same | rejected | `email without @ is rejected` |
| `a@b` | no dot in the domain | same | rejected | `invalid email alone shows only the email error` |
| `ann @example.com` | space inside | same | rejected | `email with a space inside is rejected` |
| `ann@@example.com` | two `@` | same | rejected | `email with two @ signs is rejected` |
| `ann@example.com` | valid | same | accepted | `valid submit shows the thank-you message and no errors` |
| `ann@mail.example.com` | valid, subdomain | same | accepted | `email with a subdomain is accepted` |
| `  ann@example.com  ` | surrounding spaces | `ann@example.com` | accepted | `surrounding spaces in the email are stripped by the browser` |
| `a@b.c.` | trailing dot | same | accepted | `email with a trailing dot is accepted by the current pattern` |

Two results differ from what the pattern suggests on paper:

- Chromium sanitizes the value of `type="email"` and strips leading and trailing whitespace before the script reads it. A space only makes the email invalid when it is inside the value.
- The pattern accepts `a@b.c.`: the last `[^\s@]+` matches `c.`. The test pins this weakness of the page. If the pattern is tightened, that test must change to expect a rejection.

### Todo input and remaining label

| Input or count | Class | Observed | Test |
|---|---|---|---|
| `""` | empty | Add disabled | `todo list starts empty with the empty state shown`, `add button becomes enabled once the input has text` |
| `"     "` | blank | Add disabled, Enter adds nothing | `whitespace-only input cannot be added` |
| `"x"` | non-blank | Add enabled | `add button becomes enabled once the input has text` |
| `"Buy milk"` | non-blank | added, input cleared | `adding a task lists it and clears the input`, `Enter in the input adds a task` |
| `"   Buy milk   "` | non-blank with padding | added as "Buy milk" | `surrounding whitespace is trimmed from a new task` |
| same text twice | duplicate | both added | `duplicate tasks are allowed` |
| 0 left | plural | "0 items left" | `todo list starts empty with the empty state shown` |
| 1 left | singular | "1 item left" | `adding a task lists it and clears the input` |
| 2 left | plural | "2 items left" | `a second task uses the plural remaining label` |

### Checkbox: number of selected items

| Selected | Select all | Count | Test |
|---|---|---|---|
| 0 | unchecked | "0 of 3 selected" | `checkbox group starts with nothing selected`, `unchecking the master checkbox clears all items` |
| 1 | indeterminate | "1 of 3 selected" | `selecting one item makes the master checkbox indeterminate` |
| 2 | indeterminate | "2 of 3 selected" | `clearing one item from a full selection returns to indeterminate` |
| 3 | checked | "3 of 3 selected" | `selecting all three items one by one checks the master checkbox`, `checking the master checkbox selects all items` |

## Decision table: form

Conditions: the action, whether the name is valid (REQ-FORM-02) and whether the email is valid (REQ-FORM-03). "-" means the condition does not matter.

| | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Action | Submit | Submit | Submit | Submit | Reset |
| Name valid | N | N | Y | Y | - |
| Email valid | N | Y | N | Y | - |
| Name error, name `aria-invalid` and `aria-describedby` | yes | yes | no | no | no |
| Email error, email `aria-invalid` and `aria-describedby` | yes | no | yes | no | no |
| Success "Thanks, <name>!" | no | no | no | yes | no |
| Values cleared | no | no | no | no | yes |

| Rule | Test |
|---|---|
| R1 | `empty submit shows both errors and marks fields invalid`, `invalid fields expose their error text as the accessible description` |
| R2 | `one-character name alone shows only the name error`, `whitespace-only name is rejected` |
| R3 | `invalid email alone shows only the email error`, `email without @ is rejected` |
| R4 | `valid submit shows the thank-you message and no errors`, `email with a subdomain is accepted` |
| R5 | `reset clears the values, errors and success message`, `reset removes the accessible description of invalid fields` |

A rule must not leak the result of the previous submit:

| From | Then | Expected | Test |
|---|---|---|---|
| R4 | submit as R2 | success hidden, name error shown | `invalid resubmit hides the previous thank-you message` |
| R1 | submit as R4 | errors, `aria-invalid` and descriptions removed, success shown | `correcting the fields clears errors and aria-invalid`, `invalid fields expose their error text as the accessible description` |
| R1 | reset | errors and descriptions removed | `reset removes the accessible description of invalid fields`, `reset clears the values, errors and success message` |
| R4 | reset | success hidden, values cleared | `reset clears the values, errors and success message` |

## State transitions

### Todo list

States:

| State | Meaning | Remaining label | Empty state |
|---|---|---|---|
| Empty | no tasks | "0 items left" | shown |
| Active(n) | n ≥ 1 tasks, none done | "n item(s) left" | hidden |
| Mixed | at least one done and one active task | number of active tasks | hidden |
| AllDone(n) | n ≥ 1 tasks, all done | "0 items left" | hidden |

Events: add (non-blank text, button or Enter), complete, uncomplete, remove an active task, remove a done task. Blank input is not an event: Add stays disabled and Enter adds nothing (see the todo input partitions). "—" marks an event that cannot happen in that state because there is no such task.

| State | add | complete | uncomplete | remove active | remove done |
|---|---|---|---|---|---|
| Empty | Active(1) T1 | — | — | — | — |
| Active(n) | Active(n+1) T2 | n = 1: AllDone T3; n ≥ 2: Mixed T4 | — | n ≥ 2: Active(n-1) T5; n = 1: Empty T6 | — |
| Mixed | Mixed T7 | other active left: Mixed T8; last active: AllDone T9 | other done left: Mixed T10; last done: Active T11 | other active left: Mixed T14; last active: AllDone T15 | other done left: Mixed T12; last done: Active T13 |
| AllDone(n) | Mixed T16 | — | n = 1: Active(1) T17; n ≥ 2: Mixed T18 | — | n ≥ 2: AllDone(n-1) T19; n = 1: Empty T20 |

| Transition | Test |
|---|---|
| T1 | `adding a task lists it and clears the input`, `Enter in the input adds a task` |
| T2 | `a second task uses the plural remaining label` |
| T3, T17 | `completing the only task leaves 0 items left and undoing it restores 1` |
| T4 | `completing a task lowers the remaining count and can be undone`, `completing tasks one by one counts down to all done` |
| T5, T6 | `removing a task deletes only that task and restores the empty state` |
| T7, T16 | `adding a task to an all-done list counts only the new tasks` |
| T8, T9 | `completing tasks one by one counts down to all done` |
| T10, T18 | `unchecking tasks of an all-done list counts back up` |
| T11 | `completing a task lowers the remaining count and can be undone`, `unchecking tasks of an all-done list counts back up` |
| T12, T13 | `removing done tasks from a mixed list keeps the remaining count` |
| T14, T15 | `removing active tasks from a mixed list counts down to all done` |
| T19, T20 | `removing done tasks from an all-done list ends in the empty state` |

### Modal dialog

States:

| State | Dialog | Result text |
|---|---|---|
| Closed-NoDecision | closed | "No decision" |
| Open | open, modal | unchanged from the previous state |
| Closed-Confirmed | closed | "Confirmed" |
| Closed-Cancelled | closed | "Cancelled" |

Events: open (click or Enter on Open dialog), confirm, cancel, Escape. Confirm and Cancel cannot be pressed while the dialog is closed, and Open dialog cannot be pressed while the modal dialog makes the page behind it inert; those cells are "—".

| State | open | confirm | cancel | Escape |
|---|---|---|---|---|
| Closed-NoDecision | Open M1 | — | — | Closed-NoDecision M2 |
| Open | — | Closed-Confirmed M3 | Closed-Cancelled M4 | Closed-Cancelled M5 |
| Closed-Confirmed | Open M6 | — | — | Closed-Confirmed M7 |
| Closed-Cancelled | Open M8 | — | — | Closed-Cancelled M9 |

| Transition | Test |
|---|---|
| M1 | `open button shows the dialog with its buttons` |
| M2, M7, M9 | `Escape while the dialog is closed keeps the current result` |
| M3 | `confirm closes the dialog and reports Confirmed` |
| M4 | `cancel closes the dialog and reports Cancelled` |
| M5 | `Escape closes the dialog and reports Cancelled`, `Escape after a confirmed decision reports Cancelled, not the stale Confirmed` |
| M6 | `reopening the dialog clears the previous decision value`, `the latest decision replaces the previous one` |
| M8 | `the latest decision replaces the previous one` |

Focus during these transitions is covered by REQ-A11Y-07 in `tests/a11y/keyboard.spec.ts`.

## Traceability matrix

One row per requirement and test. Titles with `<…>` are template titles inside a loop: `slider at <value> reports <level>` runs for 6 values, `<name> section has no WCAG 2.1 A/AA violations` for 13 sections, `<name> returns focus to the open button` for Confirm, Cancel and Escape. Spec paths are relative to `tests/`.

| Requirement | Spec | Test |
|---|---|---|
| REQ-PAGE-01 | `smoke.spec.ts` | `page has expected title, language and heading` |
| REQ-PAGE-02 | `smoke.spec.ts` | `page renders all 13 widget sections` |
| REQ-PAGE-03 | `smoke.spec.ts` | `page emits no console errors and no page errors` |
| REQ-PAGE-04 | `smoke.spec.ts` | `page requests only same-origin resources` |
| REQ-PAGE-04 | `smoke.spec.ts` | `stylesheet and script load with status 200 and take effect` |
| REQ-PAGE-05 | `smoke.spec.ts` | `static data-testid values are unique` |
| REQ-PAGE-05 | `smoke.spec.ts` | `every interactive element has a non-empty data-testid` |
| REQ-COUNTER-01 | `counter.spec.ts` | `counter starts at 0 with decrement disabled` |
| REQ-COUNTER-02 | `counter.spec.ts` | `increment raises value and enables decrement` |
| REQ-COUNTER-02 | `counter.spec.ts` | `decrement lowers value and stops at 0` |
| REQ-COUNTER-03 | `counter.spec.ts` | `decrement lowers value and stops at 0` |
| REQ-COUNTER-03 | `counter.spec.ts` | `counter stops at 10 and increment recovers after decrement` |
| REQ-COUNTER-03 | `counter.spec.ts` | `forced click on the disabled decrement keeps the value at 0` |
| REQ-COUNTER-03 | `counter.spec.ts` | `forced click on the disabled increment keeps the value at 10` |
| REQ-COUNTER-04 | `counter.spec.ts` | `reset returns counter to 0 from any value` |
| REQ-COUNTER-04 | `counter.spec.ts` | `reset works at the upper bound and re-enables increment` |
| REQ-TOGGLE-01 | `toggle.spec.ts` | `toggle starts off` |
| REQ-TOGGLE-02 | `toggle.spec.ts` | `click turns toggle on` |
| REQ-TOGGLE-02 | `toggle.spec.ts` | `second click turns toggle off again` |
| REQ-TOGGLE-02 | `toggle.spec.ts` | `Space key toggles the switch when focused` |
| REQ-CHECKBOX-01 | `checkbox.spec.ts` | `checkbox group starts with nothing selected` |
| REQ-CHECKBOX-02 | `checkbox.spec.ts` | `selecting one item makes the master checkbox indeterminate` |
| REQ-CHECKBOX-02 | `checkbox.spec.ts` | `clearing one item from a full selection returns to indeterminate` |
| REQ-CHECKBOX-02 | `checkbox.spec.ts` | `selecting all three items one by one checks the master checkbox` |
| REQ-CHECKBOX-03 | `checkbox.spec.ts` | `selecting one item makes the master checkbox indeterminate` |
| REQ-CHECKBOX-03 | `checkbox.spec.ts` | `clearing one item from a full selection returns to indeterminate` |
| REQ-CHECKBOX-03 | `checkbox.spec.ts` | `selecting all three items one by one checks the master checkbox` |
| REQ-CHECKBOX-04 | `checkbox.spec.ts` | `checking the master checkbox selects all items` |
| REQ-CHECKBOX-04 | `checkbox.spec.ts` | `clicking the indeterminate master checkbox selects all items` |
| REQ-CHECKBOX-04 | `checkbox.spec.ts` | `unchecking the master checkbox clears all items` |
| REQ-RADIO-01 | `radio.spec.ts` | `radio group starts with no selection` |
| REQ-RADIO-02 | `radio.spec.ts` | `choosing medium updates the result` |
| REQ-RADIO-02 | `radio.spec.ts` | `choosing another size unchecks the previous one` |
| REQ-RADIO-03 | `radio.spec.ts` | `choosing another size unchecks the previous one` |
| REQ-RADIO-03 | `radio.spec.ts` | `all radios share one name so only one can be selected` |
| REQ-TEXT-01 | `text.spec.ts` | `text field starts empty with clear disabled` |
| REQ-TEXT-02 | `text.spec.ts` | `typing echoes the value and updates the counter` |
| REQ-TEXT-02 | `text.spec.ts` | `deleting all typed characters restores the empty state` |
| REQ-TEXT-02 | `text.spec.ts` | `typing 19 characters keeps all 19` |
| REQ-TEXT-02 | `text.spec.ts` | `typing 20 characters fills the field to the limit` |
| REQ-TEXT-03 | `text.spec.ts` | `input is limited to 20 characters` |
| REQ-TEXT-03 | `text.spec.ts` | `typing 19 characters keeps all 19` |
| REQ-TEXT-03 | `text.spec.ts` | `typing 20 characters fills the field to the limit` |
| REQ-TEXT-03 | `text.spec.ts` | `typing 21 characters drops the 21st` |
| REQ-TEXT-04 | `text.spec.ts` | `clear empties the field and disables itself` |
| REQ-TEXT-04 | `text.spec.ts` | `clear moves focus back to the text field` |
| REQ-FORM-01 | `form.spec.ts` | `form starts clean with native validation disabled` |
| REQ-FORM-02 | `form.spec.ts` | `surrounding whitespace is trimmed in the thank-you message` |
| REQ-FORM-02 | `form.spec.ts` | `empty submit shows both errors and marks fields invalid` |
| REQ-FORM-02 | `form.spec.ts` | `one-character name alone shows only the name error` |
| REQ-FORM-02 | `form.spec.ts` | `whitespace around a one-character name does not make it valid` |
| REQ-FORM-02 | `form.spec.ts` | `two-character name is the shortest valid name` |
| REQ-FORM-02 | `form.spec.ts` | `whitespace-only name is rejected` |
| REQ-FORM-03 | `form.spec.ts` | `empty submit shows both errors and marks fields invalid` |
| REQ-FORM-03 | `form.spec.ts` | `invalid email alone shows only the email error` |
| REQ-FORM-03 | `form.spec.ts` | `email without @ is rejected` |
| REQ-FORM-03 | `form.spec.ts` | `email with a space inside is rejected` |
| REQ-FORM-03 | `form.spec.ts` | `email with two @ signs is rejected` |
| REQ-FORM-03 | `form.spec.ts` | `email with a subdomain is accepted` |
| REQ-FORM-03 | `form.spec.ts` | `surrounding spaces in the email are stripped by the browser` |
| REQ-FORM-03 | `form.spec.ts` | `email with a trailing dot is accepted by the current pattern` |
| REQ-FORM-04 | `form.spec.ts` | `invalid fields expose their error text as the accessible description` |
| REQ-FORM-04 | `form.spec.ts` | `empty submit shows both errors and marks fields invalid` |
| REQ-FORM-04 | `form.spec.ts` | `invalid email alone shows only the email error` |
| REQ-FORM-04 | `form.spec.ts` | `one-character name alone shows only the name error` |
| REQ-FORM-04 | `form.spec.ts` | `valid submit shows the thank-you message and no errors` |
| REQ-FORM-04 | `form.spec.ts` | `correcting the fields clears errors and aria-invalid` |
| REQ-FORM-04 | `form.spec.ts` | `whitespace-only name is rejected` |
| REQ-FORM-05 | `form.spec.ts` | `surrounding whitespace is trimmed in the thank-you message` |
| REQ-FORM-05 | `form.spec.ts` | `two-character name is the shortest valid name` |
| REQ-FORM-05 | `form.spec.ts` | `valid submit shows the thank-you message and no errors` |
| REQ-FORM-05 | `form.spec.ts` | `invalid resubmit hides the previous thank-you message` |
| REQ-FORM-05 | `form.spec.ts` | `correcting the fields clears errors and aria-invalid` |
| REQ-FORM-05 | `form.spec.ts` | `email with a subdomain is accepted` |
| REQ-FORM-05 | `form.spec.ts` | `surrounding spaces in the email are stripped by the browser` |
| REQ-FORM-05 | `form.spec.ts` | `email with a trailing dot is accepted by the current pattern` |
| REQ-FORM-06 | `form.spec.ts` | `reset removes the accessible description of invalid fields` |
| REQ-FORM-06 | `form.spec.ts` | `reset clears the values, errors and success message` |
| REQ-SELECT-01 | `select.spec.ts` | `select starts on the placeholder` |
| REQ-SELECT-02 | `select.spec.ts` | `choosing a fruit updates the result` |
| REQ-SELECT-02 | `select.spec.ts` | `returning to the placeholder resets the result` |
| REQ-ACCORDION-01 | `accordion.spec.ts` | `accordion starts fully collapsed` |
| REQ-ACCORDION-02 | `accordion.spec.ts` | `clicking a trigger opens its panel` |
| REQ-ACCORDION-02 | `accordion.spec.ts` | `opening another panel closes the previous one` |
| REQ-ACCORDION-03 | `accordion.spec.ts` | `clicking the open trigger again closes its panel` |
| REQ-TABS-01 | `tabs.spec.ts` | `tabs start on overview` |
| REQ-TABS-02 | `tabs.spec.ts` | `clicking details shows the details panel` |
| REQ-TABS-02 | `tabs.spec.ts` | `clicking settings shows the settings panel` |
| REQ-TABS-02 | `tabs.spec.ts` | `returning to overview restores the first panel` |
| REQ-MODAL-01 | `modal.spec.ts` | `dialog starts closed with no decision` |
| REQ-MODAL-02 | `modal.spec.ts` | `open button shows the dialog with its buttons` |
| REQ-MODAL-03 | `modal.spec.ts` | `confirm closes the dialog and reports Confirmed` |
| REQ-MODAL-03 | `modal.spec.ts` | `cancel closes the dialog and reports Cancelled` |
| REQ-MODAL-03 | `modal.spec.ts` | `Escape closes the dialog and reports Cancelled` |
| REQ-MODAL-03 | `modal.spec.ts` | `Escape after a confirmed decision reports Cancelled, not the stale Confirmed` |
| REQ-MODAL-04 | `modal.spec.ts` | `Escape after a confirmed decision reports Cancelled, not the stale Confirmed` |
| REQ-MODAL-04 | `modal.spec.ts` | `reopening the dialog clears the previous decision value` |
| REQ-MODAL-04 | `modal.spec.ts` | `the latest decision replaces the previous one` |
| REQ-MODAL-04 | `modal.spec.ts` | `Escape while the dialog is closed keeps the current result` |
| REQ-TODO-01 | `todo.spec.ts` | `todo list starts empty with the empty state shown` |
| REQ-TODO-02 | `todo.spec.ts` | `adding a task lists it and clears the input` |
| REQ-TODO-02 | `todo.spec.ts` | `Enter in the input adds a task` |
| REQ-TODO-02 | `todo.spec.ts` | `whitespace-only input cannot be added` |
| REQ-TODO-02 | `todo.spec.ts` | `add button becomes enabled once the input has text` |
| REQ-TODO-02 | `todo.spec.ts` | `duplicate tasks are allowed` |
| REQ-TODO-02 | `todo.spec.ts` | `surrounding whitespace is trimmed from a new task` |
| REQ-TODO-02 | `todo.spec.ts` | `adding a task to an all-done list counts only the new tasks` |
| REQ-TODO-03 | `todo.spec.ts` | `todo list starts empty with the empty state shown` |
| REQ-TODO-03 | `todo.spec.ts` | `adding a task lists it and clears the input` |
| REQ-TODO-03 | `todo.spec.ts` | `a second task uses the plural remaining label` |
| REQ-TODO-03 | `todo.spec.ts` | `completing a task lowers the remaining count and can be undone` |
| REQ-TODO-03 | `todo.spec.ts` | `completing the only task leaves 0 items left and undoing it restores 1` |
| REQ-TODO-03 | `todo.spec.ts` | `completing tasks one by one counts down to all done` |
| REQ-TODO-03 | `todo.spec.ts` | `unchecking tasks of an all-done list counts back up` |
| REQ-TODO-03 | `todo.spec.ts` | `adding a task to an all-done list counts only the new tasks` |
| REQ-TODO-03 | `todo.spec.ts` | `removing done tasks from an all-done list ends in the empty state` |
| REQ-TODO-03 | `todo.spec.ts` | `removing done tasks from a mixed list keeps the remaining count` |
| REQ-TODO-03 | `todo.spec.ts` | `removing active tasks from a mixed list counts down to all done` |
| REQ-TODO-04 | `todo.spec.ts` | `completing a task lowers the remaining count and can be undone` |
| REQ-TODO-04 | `todo.spec.ts` | `completing the only task leaves 0 items left and undoing it restores 1` |
| REQ-TODO-04 | `todo.spec.ts` | `completing tasks one by one counts down to all done` |
| REQ-TODO-04 | `todo.spec.ts` | `unchecking tasks of an all-done list counts back up` |
| REQ-TODO-05 | `todo.spec.ts` | `removing a task deletes only that task and restores the empty state` |
| REQ-TODO-05 | `todo.spec.ts` | `removing done tasks from an all-done list ends in the empty state` |
| REQ-TODO-05 | `todo.spec.ts` | `removing done tasks from a mixed list keeps the remaining count` |
| REQ-TODO-05 | `todo.spec.ts` | `removing active tasks from a mixed list counts down to all done` |
| REQ-SLIDER-01 | `slider.spec.ts` | `slider starts at 0 and Low` |
| REQ-SLIDER-01 | `slider.spec.ts` | `values outside 0..100 are clamped to the nearest bound` |
| REQ-SLIDER-02 | `slider.spec.ts` | `slider starts at 0 and Low` |
| REQ-SLIDER-02 | `slider.spec.ts` | `slider at <value> reports <level>` |
| REQ-SLIDER-03 | `slider.spec.ts` | `slider at <value> reports <level>` |
| REQ-SLIDER-03 | `slider.spec.ts` | `ArrowRight crosses the Low to Medium boundary` |
| REQ-SLIDER-03 | `slider.spec.ts` | `ArrowLeft crosses the High to Medium boundary` |
| REQ-SLIDER-04 | `slider.spec.ts` | `ArrowRight raises the value by one step` |
| REQ-SLIDER-04 | `slider.spec.ts` | `ArrowRight crosses the Low to Medium boundary` |
| REQ-SLIDER-04 | `slider.spec.ts` | `ArrowLeft crosses the High to Medium boundary` |
| REQ-TOOLTIP-01 | `tooltip.spec.ts` | `tooltip is hidden by default and linked to its trigger` |
| REQ-TOOLTIP-02 | `tooltip.spec.ts` | `hovering the trigger shows the tooltip and leaving hides it` |
| REQ-TOOLTIP-02 | `tooltip.spec.ts` | `focusing the trigger shows the tooltip and blur hides it` |
| REQ-TOOLTIP-02 | `tooltip.spec.ts` | `tooltip can be shown again after being hidden` |
| REQ-A11Y-01 | `a11y/axe.spec.ts` | `whole page has no WCAG 2.1 A/AA violations` |
| REQ-A11Y-02 | `a11y/axe.spec.ts` | `<name> section has no WCAG 2.1 A/AA violations` |
| REQ-A11Y-03 | `a11y/axe.spec.ts` | `open modal dialog has no WCAG 2.1 A/AA violations` |
| REQ-A11Y-03 | `a11y/axe.spec.ts` | `invalid form with visible errors has no WCAG 2.1 A/AA violations` |
| REQ-A11Y-03 | `a11y/axe.spec.ts` | `submitted form with success message has no WCAG 2.1 A/AA violations` |
| REQ-A11Y-03 | `a11y/axe.spec.ts` | `todo list with active and done tasks has no WCAG 2.1 A/AA violations` |
| REQ-A11Y-03 | `a11y/axe.spec.ts` | `expanded accordion has no WCAG 2.1 A/AA violations` |
| REQ-A11Y-03 | `a11y/axe.spec.ts` | `shown tooltip has no WCAG 2.1 A/AA violations` |
| REQ-A11Y-04 | `a11y/keyboard.spec.ts` | `Tab moves from counter increment to reset` |
| REQ-A11Y-04 | `a11y/keyboard.spec.ts` | `Shift+Tab reaches counter decrement only once it is enabled` |
| REQ-A11Y-04 | `a11y/keyboard.spec.ts` | `Tab walks the checkbox group from Select all to the last item` |
| REQ-A11Y-04 | `a11y/keyboard.spec.ts` | `Tab walks the form from name to the reset button` |
| REQ-A11Y-04 | `a11y/keyboard.spec.ts` | `Tab reaches the text clear button only when the field has text` |
| REQ-A11Y-04 | `a11y/keyboard.spec.ts` | `Tab reaches the todo add button only when a task is typed` |
| REQ-A11Y-04 | `a11y/keyboard.spec.ts` | `Tab walks the accordion triggers in order` |
| REQ-A11Y-05 | `a11y/keyboard.spec.ts` | `tabs start with roving tabindex on the selected tab` |
| REQ-A11Y-05 | `a11y/keyboard.spec.ts` | `ArrowRight selects and focuses the next tab` |
| REQ-A11Y-05 | `a11y/keyboard.spec.ts` | `ArrowRight on the last tab wraps to the first` |
| REQ-A11Y-05 | `a11y/keyboard.spec.ts` | `ArrowLeft selects and focuses the previous tab` |
| REQ-A11Y-05 | `a11y/keyboard.spec.ts` | `ArrowLeft on the first tab wraps to the last` |
| REQ-A11Y-05 | `a11y/keyboard.spec.ts` | `End selects the last tab and Home selects the first` |
| REQ-A11Y-05 | `a11y/keyboard.spec.ts` | `ArrowUp and ArrowDown leave the tab selection unchanged` |
| REQ-A11Y-05 | `a11y/keyboard.spec.ts` | `Tab skips unselected tabs and Shift+Tab returns to the selected one` |
| REQ-A11Y-06 | `a11y/keyboard.spec.ts` | `ArrowDown checks the next size and updates the result` |
| REQ-A11Y-06 | `a11y/keyboard.spec.ts` | `ArrowUp checks the previous size and updates the result` |
| REQ-A11Y-06 | `a11y/keyboard.spec.ts` | `ArrowDown on the last size wraps to the first` |
| REQ-A11Y-07 | `a11y/keyboard.spec.ts` | `opening the dialog focuses cancel and Tab moves to confirm` |
| REQ-A11Y-07 | `a11y/keyboard.spec.ts` | `<name> returns focus to the open button` |
| REQ-A11Y-08 | `a11y/keyboard.spec.ts` | `Enter toggles the switch when focused` |
| REQ-A11Y-08 | `a11y/keyboard.spec.ts` | `Enter on a focused accordion trigger opens and closes its panel` |
| REQ-A11Y-08 | `a11y/keyboard.spec.ts` | `Space on a focused accordion trigger opens its panel and closes the open one` |

## Fault injection

Mutation testing in this project is fault injection only. The test fixture in `tests/support/fixtures.ts` reads `BUG=<fault id>`, intercepts `widgets/<widget>.js` with `page.route` and replaces one code fragment, so `docs/` and the deployed page never contain a defect. `npm run test:faults` runs the whole suite once without `BUG` as a control, then each fault against `tests/<widget>.spec.ts`. A fault counts as killed only when the run fails and the test named in `killedBy` is among the failures. The script writes `test-report/fault-injection.md`.

| Fault | Widget | Injected change | Killed by | Requirement |
|---|---|---|---|---|
| `counter-max-eleven` | counter | `COUNTER_MAX = 10` becomes `11` | `counter stops at 10 and increment recovers after decrement` | REQ-COUNTER-03 |
| `toggle-sticks-on` | toggle | `isOn = !isOn` becomes `isOn = true` | `second click turns toggle off again` | REQ-TOGGLE-02 |
| `checkbox-no-indeterminate` | checkbox | `indeterminate` is always `false` | `selecting one item makes the master checkbox indeterminate` | REQ-CHECKBOX-02, REQ-CHECKBOX-03 |
| `radio-inverted-checked` | radio | `if (radio.checked)` becomes `if (!radio.checked)` | `choosing medium updates the result` | REQ-RADIO-02 |
| `text-clear-skips-render` | text | Clear empties the input without `render()` | `clear empties the field and disables itself` | REQ-TEXT-04 |
| `form-name-untrimmed` | form | name length measured without `trim()` | `whitespace around a one-character name does not make it valid` | REQ-FORM-02 |
| `select-placeholder-blank` | select | placeholder label `'none'` becomes `''` | `returning to the placeholder resets the result` | REQ-SELECT-02 |
| `accordion-no-collapse` | accordion | a click always opens the clicked panel | `clicking the open trigger again closes its panel` | REQ-ACCORDION-03 |
| `tabs-panel-not-toggled` | tabs | panels keep their initial `hidden` state | `clicking details shows the details panel` | REQ-TABS-02 |
| `modal-stale-return-value` | modal | `returnValue` is not reset on open | `reopening the dialog clears the previous decision value` | REQ-MODAL-04 |
| `todo-singular-for-zero` | todo | `count === 1` becomes `count <= 1` | `todo list starts empty with the empty state shown` | REQ-TODO-01, REQ-TODO-03 |
| `slider-low-exclusive` | slider | `value <= SLIDER_LOW_MAX` becomes `<` | `slider at 33 reports Low` | REQ-SLIDER-02, REQ-SLIDER-03 |
| `tooltip-blur-keeps-open` | tooltip | the `blur` listener is removed | `focusing the trigger shows the tooltip and blur hides it` | REQ-TOOLTIP-02 |

Last run: `Fault injection: 13/13 killed` against a local copy of `docs/`.

The list reporter prints a test's tags after its title, and the runner matches `killedBy` against that printed line. So `killedBy` in `tests/faults/catalog.ts` holds the title followed by the test's tags, for example `slider at 33 reports Low @REQ-SLIDER-02 @REQ-SLIDER-03`. The traceability gate checks that every `killedBy` still matches a test of that widget with exactly those tags, so a changed tag fails `npm test` before it can turn a killed fault into `killed-by-other-test`.

Deviation from the plan: the plan expected the modal fault to be killed by `Escape after a confirmed decision reports Cancelled, not the stale Confirmed`. That test survives the fault, because Chromium resets `returnValue` itself when Escape closes the dialog. The fault is killed by `reopening the dialog clears the previous decision value`, which reads `returnValue` right after the dialog opens.

Limitations:

- The faults were written by the author of the tests, one per widget. A test author tends to inject defects their tests already catch, so 13/13 is circular evidence: it shows the runner works and each listed test detects its fault, not that the suite would catch defects nobody thought of.
- No automated mutation tool (Stryker) is used, by the owner's decision. Generated mutants would remove the author bias above, at the cost of a slower run and a test-side bridge for a page without a build step.

## Out of scope and known gaps

- Escape to dismiss the tooltip (WCAG 2.1 SC 1.4.13 Content on Hover or Focus, "Dismissible"). The page has no handler for it, so it is a known gap of the page; no test covers it.
- A custom focus trap in the modal. The native `<dialog>` opened with `showModal()` makes the rest of the page inert; the tests check only the initial focus and the focus return (REQ-A11Y-07).
- `tabindex` on the tab panels. The page does not set it and axe reports no violation; not tested.
- Tab order across the whole page. Tab order is tested only inside one widget (REQ-A11Y-04).
- Firefox and WebKit. The config has one Chromium project; the email sanitization and dialog `returnValue` results above are Chromium observations.
- Visual regression. No screenshot comparison; the slider's progress fill width and the CSS are not asserted.
- Performance, load and security testing.

## How to run

Serve the local copy in one terminal:

```bash
python3 -m http.server 8080 --directory docs
```

Then, in another terminal:

```bash
BASE_URL=http://localhost:8080/ npm test
BASE_URL=http://localhost:8080/ npx playwright test --grep @REQ-FORM-
BASE_URL=http://localhost:8080/ npx playwright test tests/design/traceability.spec.ts
BASE_URL=http://localhost:8080/ npm run test:faults
```

`sh scripts/test-local.sh` starts a server on a free port and runs `npm test` in one step. `--grep` matches tags as well as titles, so `--grep @REQ-FORM-` runs every form test and `--grep @REQ-TODO-03` runs the tests of one requirement. `npm run typecheck` checks the TypeScript of the tests.
