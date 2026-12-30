# Angular Cheat Sheet

**Angular standalone APIs · TypeScript**

Build standalone components with signals, reactive forms, routing, dependency injection and HTTP. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Angular commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. Use npm in a trusted project. Check the package name before accepting an npx installation prompt. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://angular.dev/cli) · 32 commands

### Start a project

**Change** · Generate a standalone Angular 20 application with a router. Enter lab before running the workspace commands.

```bash
npx @angular/cli@20 new lab --standalone --routing --style=css
```

### Runtime and packages

**Check** · Use Node 22.14+ or 24 for these samples. Compare this version with the engines field before installing project tools.

```bash
node --version
```

**Check** · Record the package manager version alongside the lockfile when reproducing dependency resolution errors.

```bash
npm --version
```

**Check** · Read the available package scripts before assuming the project defines dev, test or build.

```bash
npm pkg get scripts
```

**Check** · Check the runtime range declared by the application. An empty result means the project has not specified one.

```bash
npm pkg get engines
```

**Check** · Inspect the packages installed directly in this workspace. Look for invalid peer versions or missing dependencies after switching branches.

```bash
npm ls --depth=0
```

**Change** · Restore the exact dependency tree in a trusted project with package-lock.json. This replaces node_modules and can run package lifecycle scripts.

```bash
npm ci
```

**Check** · Compare installed and wanted versions. A nonzero exit may simply indicate available upgrades.

```bash
npm outdated
```

**Check** · Trace which dependency introduced @angular/core before changing an indirect version. Run from the application root after installation.

```bash
npm explain @angular/core
```

**Check** · Query the registry for the latest tagged release of @angular/core. Compare with the local version before following release-specific advice.

```bash
npm view @angular/core version
```

**Check** · Show every resolved copy of @angular/core. Multiple versions can explain incompatible type definitions or unexpected runtime behavior.

```bash
npm ls @angular/core
```

**Change** · Ask npm to calculate an install plan. Review proposed additions before making changes to the lockfile.

```bash
npm install --dry-run
```

**Check** · Check where package requests go. A private mirror may lag behind public releases or require separate access.

```bash
npm config get registry
```

### Angular workspace

**Check** · Check the CLI, compiler and TypeScript versions together. Keep Angular packages on compatible major releases.

```bash
npx ng version
```

**Check** · Find project names and available builder targets in angular.json before selecting a build configuration.

```bash
npx ng config projects
```

**Change** · Start live compilation on a dedicated local port. Keep the terminal open for template diagnostics.

```bash
npx ng serve --port 4201
```

**Change** · Preview the generated component files before choosing their final location.

```bash
npx ng generate component profile --dry-run
```

**Change** · Create a reusable profile view and its associated template. Import the standalone component in its consumer.

```bash
npx ng generate component profile
```

**Change** · Place shared data access in an injectable service so components can replace it with a test double.

```bash
npx ng generate service data/catalog
```

**Change** · Scaffold a display transformation. Keep pure pipes deterministic so Angular can reuse results.

```bash
npx ng generate pipe initials
```

**Change** · Create a directive to attach reusable behavior to an existing DOM element.

```bash
npx ng generate directive highlight
```

**Change** · Generate a TypeScript shape for order data. Add runtime checks separately for external JSON.

```bash
npx ng generate interface models/order
```

**Change** · Run the production builder and review budget warnings before publishing the browser output.

```bash
npx ng build --configuration production
```

**Change** · Recompile on file changes without opening a development server. Use this when another service serves the output.

```bash
npx ng build --configuration development --watch
```

**Change** · Write build statistics to investigate unexpectedly large chunks and duplicate dependencies.

```bash
npx ng build --stats-json
```

**Change** · Run the workspace test target once. Ensure a supported browser is available if the runner requires one.

```bash
npx ng test --watch=false
```

**Check** · Inspect the build cache path and size before blaming stale cache entries for build failures.

```bash
npx ng cache info
```

**Change** · List recommended migrations in an existing workspace. Commit current work before applying any specific upgrade.

```bash
npx ng update
```

### Run the three examples

**Change** · Install only the dependencies for these exercises in the examples directory. Keep this environment separate from application dependencies.

```bash
npm install @angular/core@20 @angular/compiler@20 @angular/forms@20 @angular/router@20 rxjs@7
```

**Change** · Calculate a reactive subtotal. The total changes from 500 to 750 cents. See Working examples for file placement and prerequisites.

```bash
node basket.mjs
```

**Change** · Validate a reactive form. The console reports INVALID twice and then VALID. See Working examples for file placement and prerequisites.

```bash
node field.mjs
```

**Change** · Read repeated query parameters. The tags array contains red and blue. The fragment is details. See Working examples for file placement and prerequisites.

```bash
node route.mjs
```

## Working examples

Extract Starter ZIP, then open its examples directory in a fresh workspace. These are independent Node.js 24 scripts. Install the packages below in that folder once. The scripts exercise individual framework APIs without requiring a full application build.

Install example dependencies

```bash
npm install @angular/core@20 @angular/compiler@20 @angular/forms@20 @angular/router@20 rxjs@7
```

### 1. Calculate a reactive subtotal

Keep prices in cents so addition is exact. Reading the computed value after an immutable update forces Angular to recalculate only the dependent total.

Save as basket.mjs and run node basket.mjs.

```javascript
import { signal, computed } from '@angular/core'
const units = signal(2)
const cents = computed(() => units() * 250)
console.log(cents())
units.update(n => n + 1)
console.log(cents())
```

> **Expected result** · The total changes from 500 to 750 cents.

### 2. Validate a reactive form

A required validator rejects empty input. A length rule catches short nonempty input, so test both failure modes before checking the valid case. Import the compiler for this standalone Node process.

Save as field.mjs and run node field.mjs.

```javascript
import '@angular/compiler'
import { FormControl, Validators } from '@angular/forms'
const name = new FormControl('', [
  Validators.required, Validators.minLength(3)
])
for (const value of ['', 'Al', 'Ada']) {
  name.setValue(value)
  console.log(name.status, name.errors)
}
```

> **Expected result** · The console reports INVALID twice and then VALID.

### 3. Read repeated query parameters

The URL serializer exposes repeated keys through getAll. Keeping both values prevents a multi-select filter from losing the first choice when the user reloads.

Save as route.mjs and run node route.mjs.

```javascript
import '@angular/compiler'
import { DefaultUrlSerializer } from '@angular/router'
const parser = new DefaultUrlSerializer()
const tree = parser.parse('/items?tag=red&tag=blue#details')
console.log(tree.queryParamMap.getAll('tag'), tree.fragment)
```

> **Expected result** · The tags array contains red and blue. The fragment is details.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `Component` | Declares a template and its backing class |
| `signal` | Stores a writable value |
| `computed` | Derives cached state from signal reads |
| `inject` | Resolves a registered provider |
| `FormControl` | Tracks a value and its validation state |
| `@for` | Repeats markup with an explicit identity |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files. Keep the generated index.html with its app-root element.

```bash
npx @angular/cli@20 new tasks --standalone --routing --style=css --defaults
cd tasks
npm start
```

### Starter file

Save the following in `src/main.ts`. The starter ZIP in the page header includes the source, the setup commands and this guide.

A standalone component declares the directives its template uses. Bootstrap the root directly. Read a signal by calling it and write through set or update. The computed list refreshes only when one of its dependencies changes.

```ts
import { Component, computed, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    <label>Task <input [formControl]="title" (keyup.enter)="add()"></label>
    <button (click)="add()" [disabled]="title.invalid">Add</button>
    <label><input type="checkbox" (change)="openOnly.set(!openOnly())"> Open only</label>
    <p>{{ remaining() }} remaining</p>
    @for (task of visible(); track task.id) {
      <button (click)="toggle(task.id)">
        {{ task.done ? '✓' : '○' }} {{ task.title }}
      </button>
    } @empty { <p>No matching tasks</p> }
  `
})
class App {
  title = new FormControl('', { nonNullable: true,
    validators: [Validators.required, Validators.pattern(/\S/)] });
  tasks = signal([{ id: 1, title: 'Read signals', done: false }]);
  openOnly = signal(false);
  remaining = computed(() => this.tasks().filter(t => !t.done).length);
  visible = computed(() => this.tasks().filter(t => !this.openOnly() || !t.done));
  next = 2;
  add() {
    if (this.title.invalid) return;
    const title = this.title.value.trim();
    this.tasks.update(items => [...items, { id: this.next++, title, done: false }]);
    this.title.reset();
  }
  toggle(id: number) {
    this.tasks.update(items => items.map(t =>
      t.id === id ? { ...t, done: !t.done } : t));
  }
}
bootstrapApplication(App);
```

## Component inputs and outputs
Keep the collection in the parent. Pass a title down and emit a decision up. Add TaskRow to the parent's imports and replace the loop's button with the usage shown below.
```ts
import { Component, input, output } from '@angular/core';
@Component({
  selector: 'task-row',
  template: '<button (click)="changed.emit()">{{ title() }}</button>'
})
export class TaskRow {
  title = input.required<string>();
  changed = output<void>();
}
```
```html
<task-row [title]="task.title" (changed)="toggle(task.id)" />
```

## Routes and URL parameters
Register routes in the bootstrap providers. The root template needs a router-outlet and its imports need RouterOutlet. Put the fallback last because matching stops at the first match.
```ts
import { Routes, provideRouter } from '@angular/router';
const routes: Routes = [
  { path: '', component: TaskList },
  { path: 'tasks/:id', component: TaskDetail },
  { path: '**', redirectTo: '' }
];
bootstrapApplication(Shell, { providers: [provideRouter(routes)] });
```

### React to changes without rebuilding the page
```ts
import { inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
// Inside TaskDetail
readonly id$ = inject(ActivatedRoute).paramMap.pipe(
  map(params => params.get('id'))
);
```

## HTTP and dependency injection
Register provideHttpClient() alongside the router. Subscribe with AsyncPipe in the template so Angular cleans up the subscription when the component disappears.
```ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
type Task = { id: number; title: string; done: boolean };

@Injectable({ providedIn: 'root' })
export class TaskApi {
  private http = inject(HttpClient);
  list() { return this.http.get<Task[]>('/api/tasks'); }
  create(title: string) {
    return this.http.post<Task>('/api/tasks', { title });
  }
}
```

### Cancel an obsolete search
Debounce input before requesting data. A new switchMap subscription replaces the previous request. Catch inside the inner observable so the next query still works after a failure.
```ts
import { debounceTime, distinctUntilChanged, switchMap, catchError, of } from 'rxjs';
// Component fields, with http injected and query a non-nullable FormControl
results$ = this.query.valueChanges.pipe(
  debounceTime(250), distinctUntilChanged(),
  switchMap(q => this.http.get<Task[]>('/api/tasks', { params: { q } })
    .pipe(catchError(() => of([]))))
);
```

## Component test
Export App and move it into app.ts before importing it in a test. Keep bootstrap in main.ts.
```ts
import { TestBed } from '@angular/core/testing';
import { App } from './app';
it('ignores whitespace and updates the count', () => {
  const app = TestBed.createComponent(App).componentInstance;
  app.title.setValue('   ');
  app.add();
  expect(app.remaining()).toBe(1);
  app.toggle(1);
  expect(app.remaining()).toBe(0);
});
```

## Check the running application

The first render has one pending task. Test the controls in this order before adding persistence.

| Action | Expected result |
| --- | --- |
| Enter three spaces and try to submit | No new row |
| Enter Read and submit | 2 remaining |
| Mark Read complete | 1 remaining |
| Add another task named Read | A separate row with its own completion state |
| Restart the app | Local changes disappear |

### Follow one change

Select Add once. The input is trimmed, a new incomplete record is created, and the field clears. Marking the row complete changes its flag. The count is derived from the remaining incomplete rows. If two rows change together, inspect how row identity is assigned.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| Unknown formControl binding | Import ReactiveFormsModule in the component containing the input. |
| No provider for HttpClient | Ensure the active bootstrap configuration includes provideHttpClient(). |
| Count stays stale | Return a new array from update. Mutating the old reference does not notify signal consumers. |

## Further reading

- [Angular documentation](https://angular.dev/guide/signals)
- [Compare with React](../react/)
- [Compare with Vue.js](../vue/)


## Practice lab

### A filtered task stays visible

Make an open-only view from a signal and a computed value. Mark an item complete while the filter is active. If the row stays visible, check whether the update returned a new array. Test both the total and the visible titles after the click.

## Angular reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Signals

[Source · angular/angular](https://github.com/angular/angular/blob/main/adev/src/content/guide/signals/overview.md)

Angular Signals is a system that granularly tracks how and where your state is used throughout an application, allowing the framework to optimize rendering updates.

A signal is a wrapper around a value that notifies interested consumers when that value changes. Signals can contain any value, from primitives to complex data structures.

You read a signal's value by calling its getter function, which allows Angular to track where the signal is used.

Signals may be either _writable_ or _read-only_.

### Writable signals

Writable signals provide an API for updating their values directly. You create writable signals by calling the `signal` function with the signal's initial value:

```ts
const count = signal(0);

// Signals are getter functions - calling them reads their value.
console.log('The count is: ' + count());
```

To change the value of a writable signal, either `.set()` it directly:

```ts
count.set(3);
```

or use the `.update()` operation to compute a new value from the previous one:

```ts
// Increment the count by 1.
count.update((value) => value + 1);
```

Writable signals have the type `WritableSignal`.

### Converting writable signals to readonly

The readonly signal reflects any changes made to the original writable signal, but cannot be modified using `set()` or `update()` methods.

The readonly signals do not have any built-in mechanism that would prevent deep-mutation of their value.

### Computed signals

Computed signals are read-only signals that derive their value from other signals. You define computed signals using the `computed` function and specifying a derivation:

```typescript
const count: WritableSignal<number> = signal(0);
const doubleCount: Signal<number> = computed(() => count() * 2);
```

The `doubleCount` signal depends on the `count` signal. Whenever `count` updates, Angular knows that `doubleCount` needs to update as well.

### Computed signals are both lazily evaluated and memoized

`doubleCount`'s derivation function does not run to calculate its value until the first time you read `doubleCount`. The calculated value is then cached, and if you read `doubleCount` again, it will return the cached value without recalculating.

If you then change `count`, Angular knows that `doubleCount`'s cached value is no longer valid, and the next time you read `doubleCount` its new value will be calculated.

As a result, you can safely perform computationally expensive derivations in computed signals, such as filtering arrays.

### Computed signals are not writable signals

produces a compilation error, because `doubleCount` is not a `WritableSignal`.

### Computed signal dependencies are dynamic

Only the signals actually read during the derivation are tracked. For example, in this `computed` the `count` signal is only read if the `showCount` signal is true:

```ts
const showCount = signal(false);
const count = signal(0);
const conditionalCount = computed(() => {
  if (showCount()) {
    return `The count is ${count()}.`;
  } else {
    return 'Nothing to see here!';
  }
});
```

When you read `conditionalCount`, if `showCount` is `false` the "Nothing to see here!" message is returned _without_ reading the `count` signal. This means that if you later update `count` it will _not_ result in a recomputation of `conditionalCount`.

If you set `showCount` to `true` and then read `conditionalCount` again, the derivation will re-execute and take the branch where `showCount` is `true`, returning the message which shows the value of `count`. Changing `count` will then invalidate `conditionalCount`'s cached value.

Note that dependencies can be removed during a derivation as well as added. If you later set `showCount` back to `false`, then `count` will no longer be considered a dependency of `conditionalCount`.

### Reactive contexts

A reactive context is a runtime state where Angular monitors signal reads to establish a dependency. The code reading the signal is the _consumer_, and the signal being read is the _producer_.

Evaluating a `resource`'s params function.

Rendering a component template (including bindings in the host property).

During these operations, Angular creates a _live_ connection. If a tracked signal changes, Angular will _eventually_ re-run the consumer.

### Asserts the reactive context

Angular provides the `assertNotInReactiveContext` helper function to assert that code is not executing within a reactive context. Pass a reference to the calling function so the error message points to the correct API entry point if the assertion fails. This produces a clearer, more actionable error message than a generic reactive context error.

```ts
import {assertNotInReactiveContext} from '@angular/core';

function subscribeToEvents() {
  assertNotInReactiveContext(subscribeToEvents);
  // Safe to proceed - subscription logic here
}
```

### Reading without tracking dependencies

Rarely, you may want to execute code which may read signals within a reactive function such as `computed` or `effect` _without_ creating a dependency.

For example, suppose that when `currentUser` changes, the value of a `counter` should be logged. You could create an `effect` which reads both signals:

```ts
effect(() => {
  console.log(`User set to ${currentUser()} and the counter is ${counter()}`);
});
```

This example will log a message when _either_ `currentUser` or `counter` changes. However, if the effect should only run when `currentUser` changes, then the read of `counter` is only incidental and changes to `counter` shouldn't log a new message.

You can prevent a signal read from being tracked by calling its getter with `untracked`:

```ts
effect(() => {
  console.log(`User set to ${currentUser()} and the counter is ${untracked(counter)}`);
});
```

### Reactive context and async operations

The reactive context is only active for synchronous code. Any signal reads that occur after an asynchronous boundary will not be tracked as dependencies.

### Advanced derivations

While `computed` handles simple readonly derivations, you might find yourself needing a writable state that is dependent on other signals.

All signal APIs are synchronous— `signal`, `computed`, `input`, etc. However, applications often need to deal with data that is available asynchronously. A `Resource` gives you a way to incorporate async data into your application's signal-based code and still allow you to access its data synchronously.

### Executing side effects on non-reactive APIs

Synchronous or asynchronous derivations are recommended when we want to react to state changes. However, this doesn't cover all the possible use cases, and you'll sometimes find yourself in a situation where you need to react to signal changes on non-reactive APIs. Use `effect` or `afterRenderEffect` for those specific use cases.

### Reading signals in OnPush components

When you read a signal within an `OnPush` component's template, Angular tracks the signal as a dependency of that component. When the value of that signal changes, Angular automatically marks the component to ensure it gets updated the next time change detection runs. Refer to the Skipping component subtrees guide

### Signal equality functions

When creating a signal, you can optionally provide an equality function, which will be used to check whether the new value is actually different than the previous one.

Equality functions can be provided to both writable and computed signals.

HELPFUL: By default, signals use referential equality (`Object.is()` comparison).

### Debugging signals

Angular DevTools can visualize the signal graph of a component or directive, showing how its signals, computeds, effects, and other reactive nodes depend on each other. See Debug the signal graph to learn how to open, read, and inspect the graph.

## Binding

[Source · angular/angular](https://github.com/angular/angular/blob/main/adev/src/content/guide/templates/binding.md)

### Binding dynamic text, properties and attributes

In Angular, a binding creates a dynamic connection between a component's template and its data. This connection ensures that changes to the component's data automatically update the rendered template.

### Render dynamic text with text interpolation

You can bind dynamic text in templates with double curly braces, which tells Angular that it is responsible for the expression inside and ensuring it is updated correctly. This is called text interpolation.

In this example, when the snippet is rendered to the page, Angular will replace ` ` with `dark`.

```angular-html
<!-- Rendered Output -->
<p>Your color preference is dark.</p>
```

Bindings that change over time should read values from signals. Angular tracks the signals read in the template, and updates the rendered page when those signal values change.

Continuing the theme example, if a user clicks on a button that updates the `theme` signal to `'light'` after the page loads, the page updates accordingly to:

```angular-html
<!-- Rendered Output -->
<p>Your color preference is light.</p>
```

You can use text interpolation anywhere you would normally write text in HTML.

Expression values are converted to a string. `null` and `undefined` render as an empty string. Objects and arrays are converted using the value’s `toString` method.

### Binding dynamic properties and attributes

Angular supports binding dynamic values into object properties and HTML attributes with square brackets.

You can bind to properties on an HTML element's DOM instance, a component instance, or a directive instance.

### Native element properties

Every HTML element has a corresponding DOM representation. For example, each  HTML element corresponds to an instance of HTMLButtonElement in the DOM. In Angular, you use property bindings to set values directly to the DOM representation of the element.

```angular-html
<!-- Bind the `disabled` property on the button element's DOM object -->
<button [disabled]="isFormValid()">Save</button>
```

In this example, every time `isFormValid` changes, Angular automatically sets the `disabled` property of the `HTMLButtonElement` instance.

### Component and directive properties

When an element is an Angular component, you can use property bindings to set component input properties using the same square bracket syntax.

```angular-html
<!-- Bind the `value` property on the `MyListbox` component instance. -->
<my-listbox [value]="mySelection()" />
```

In this example, every time `mySelection` changes, Angular automatically sets the `value` property of the `MyListbox` instance.

You can bind to directive properties as well.

```angular-html
<!-- Bind to the `ngSrc` property of the `NgOptimizedImage` directive  -->
<img [ngSrc]="profilePhotoUrl()" alt="The current user's profile photo" />
```

### Attributes

When you need to set HTML attributes that do not have corresponding DOM properties, such as SVG attributes, you can bind attributes to elements in your template with the `attr.` prefix.

```angular-html
<!-- Bind the `role` attribute on the `<ul>` element to the component's `listRole` property. -->
<ul [attr.role]="listRole()">
```

In this example, every time listRole changes, Angular automatically sets the role attribute of the  element by calling setAttribute.

If the value of an attribute binding is `null` or `undefined`, Angular removes the attribute by calling `removeAttribute`.

### Text interpolation in properties and attributes

You can also use text interpolation syntax in properties and attributes by using the double curly brace syntax instead of square braces around the property or attribute name. When using this syntax, Angular treats the assignment as a property binding.

### CSS class and style property bindings

Angular supports additional features for binding CSS classes and CSS style properties to elements.

### CSS classes

You can create a CSS class binding to conditionally add or remove a CSS class on an element based on whether the bound value is truthy or falsy.

```angular-html
<!-- When `isExpanded` is truthy, add the `expanded` CSS class. -->
<ul [class.expanded]="isExpanded()">
```

Angular splits a string value on whitespace and ignores empty strings.

When using static CSS classes, directly binding `class`, and binding specific classes, Angular intelligently combines all of the classes in the rendered result.

Angular does not guarantee any specific order of CSS classes on rendered elements.

When binding `class` to an array or an object, Angular compares the previous value to the current value with the triple-equals operator (`===`). You must create a new object or array instance when you modify these values in order for Angular to apply any updates.

If an element has multiple bindings for the same CSS class, Angular resolves collisions by following its style precedence order.

### CSS style properties

You can also bind to CSS style properties directly on an element.

```angular-html
<!-- Set the CSS `display` property based on the `isExpanded` property. -->
<section [style.display]="isExpanded() ? 'block' : 'none'">
```

You can further specify units for CSS properties that accept units.

When binding `style` to an object, Angular compares the previous value to the current value with the triple-equals operator (`===`). You must create a new object instance when you modify these values in order for Angular to apply any updates.

If an element has multiple bindings for the same style property, Angular resolves collisions by following its style precedence order.

### ARIA attributes

Angular supports binding string values to ARIA attributes.

Angular writes the string value to the element’s `aria-label` attribute and removes it when the bound value is `null` or `undefined`.

Some ARIA features expose DOM properties or directive inputs that accept structured values (such as element references). Use standard property bindings for those cases. See the accessibility guide for examples and additional guidance.

## Reactive forms

[Source · angular/angular](https://github.com/angular/angular/blob/main/adev/src/content/guide/forms/reactive-forms.md)

Reactive forms provide a model-driven approach to handling form inputs whose values change over time. This guide shows you how to create and update a basic form control, use multiple controls in a group, validate form values, and create dynamic forms where you can add or remove controls at runtime.

### Overview of reactive forms

Reactive forms use an explicit and immutable approach to managing the state of a form at a given point in time. Each change to the form state returns a new state, which maintains the integrity of the model between changes. Reactive forms are built around observable streams, where form inputs and values are provided as streams that can be accessed synchronously.

Reactive forms also provide a straightforward path to testing because you are assured that your data is consistent and predictable when requested. Any consumers of these streams can safely manipulate the data.

Reactive forms differ from template-driven forms in distinct ways. Reactive forms provide synchronous access to the data model, immutability with observable operators, and change tracking through observable streams.

Template-driven forms allow direct access to modify data in your template, but are less explicit than reactive forms because they rely on directives embedded in the template, along with mutable data to track changes asynchronously. See the Forms Overview for detailed comparisons between the two paradigms.

### Adding a basic form control

There are three steps to using form controls.

Generate a new component and register the reactive forms module. This module declares the reactive-form directives required to use reactive forms.

Register the `FormControl` in the template.

You can then display the form by adding the component to the template.

Use the constructor of `FormControl` to set its initial value, which in this case is an empty string. By creating these controls in your component class, you get immediate access to listen for, update, and validate the state of the form input.

After you create the control in the component class, you must associate it with a form control element in the template. Update the template with the form control using the `formControl` binding provided by `FormControlDirective`, which is also included in the `ReactiveFormsModule`.

Using the template binding syntax, the form control is now registered to the `name` input element in the template. The form control and DOM element communicate with each other: the view reflects changes in the model, and the model reflects changes in the view.

The FormControl assigned to the name property is displayed when the  component is added to a template.

### Displaying a form control value

Through the `valueChanges` observable where you can listen for changes in the form's value in the template using `AsyncPipe` or in the component class using the `subscribe()` method

With the `value` property, which gives you a snapshot of the current value

The displayed value changes as you update the form control element.

Reactive forms provide access to information about a given control through properties and methods provided with each instance. These properties and methods of the underlying AbstractControl class are used to control form state and determine when to display messages when handling input validation.

Read about other `FormControl` properties and methods in the API Reference.

### Replacing a form control value

Reactive forms have methods to change a control's value programmatically, which gives you the flexibility to update the value without user interaction. A form control instance provides a `setValue()` method that updates the value of the form control and validates the structure of the value provided against the control's structure. For example, when retrieving form data from a backend API or service, use the `setValue()` method to update the control to its new value, replacing the old value entirely.

Update the template with a button to simulate a name update. When you click the Update Name button, the value entered in the form control element is reflected as its current value.

The form model is the source of truth for the control, so when you click the button, the value of the input is changed within the component class, overriding its current value.

HELPFUL: In this example, you're using a single control. When using the `setValue()` method with a form group or form array instance, the value needs to match the structure of the group or array.

### Grouping form controls

Forms typically contain several related controls. Reactive forms provide two ways of grouping multiple related controls into a single input form.

Just as a form control instance gives you control over a single input field, a form group instance tracks the form state of a group of form control instances (for example, a form). Each control in a form group instance is tracked by name when creating the form group. The following example shows how to manage multiple form control instances in a single group.

```shell
ng generate component ProfileEditor
```

To add a form group to this component, take the following steps.

Associate the `FormGroup` model and view.

Save the form data.

Create a property in the component class named `profileForm` and set the property to a new form group instance. To initialize the form group, provide the constructor with an object of named keys mapped to their control.

For the profile form, add two form control instances with the names `firstName` and `lastName`

The individual form controls are now collected within a group. A `FormGroup` instance provides its model value as an object reduced from the values of each control in the group. A form group instance has the same properties (such as `value` and `untouched`) and methods (such as `setValue()`) as a form control instance.

A form group tracks the status and changes for each of its controls, so if one of the controls changes, the parent control also emits a new status or value change. The model for the group is maintained from its members. After you define the model, you must update the template to reflect the model in the view.

Just as a form group contains a group of controls, the _profileForm_ `FormGroup` is bound to the `form` element with the `FormGroup` directive, creating a communication layer between the model and the form containing the inputs. The `formControlName` input provided by the `FormControlName` directive binds each individual input to the form control defined in `FormGroup`. The form controls communicate with their respective elements. They also communicate changes to the form group instance, which provides the source of truth for the model value.

The `ProfileEditor` component accepts input from the user, but in a real scenario you want to capture the form value and make it available for further processing outside the component. The `FormGroup` directive listens for the `submit` event emitted by the `form` element and emits an `ngSubmit` event that you can bind to a callback function. Add an `ngSubmit` event listener to the `form` tag with the `onSubmit()` callback method.

The `onSubmit()` method in the `ProfileEditor` component captures the current value of `profileForm`. Use `output()` to keep the form encapsulated and to provide the form value outside the component. The following example uses `console.warn` to log a message to the browser console.

The `submit` event is emitted by the `form` tag using the built-in DOM event. You trigger the event by clicking a button with `submit` type. This lets the user press the Enter key to submit the completed form.

Use a `button` element to add a button to the bottom of the form to trigger the form submission.

The button in the preceding snippet also has a `disabled` binding attached to it to disable the button when `profileForm` is invalid. You aren't performing any validation yet, so the button is always enabled. Basic form validation is covered in the Validating form input section.

To display the `ProfileEditor` component that contains the form, add it to a component template.

`ProfileEditor` lets you manage the form control instances for the `firstName` and `lastName` controls within the form group instance.

### Creating nested form groups

Form groups can accept both individual form control instances and other form group instances as children. This makes composing complex form models easier to maintain and logically group together.

When building complex forms, managing the different areas of information is easier in smaller sections. Using a nested form group instance lets you break large forms groups into smaller, more manageable ones.

To make more complex forms, use the following steps.

Create a nested group.

Group the nested form in the template.

Some types of information naturally fall into the same group. A name and address are typical examples of such nested groups, and are used in the following examples.

To create a nested group in `profileForm`, add a nested `address` element to the form group instance.

In this example, `address group` combines the current `firstName` and `lastName` controls with the new `street`, `city`, `state`, and `zip` controls. Even though the `address` element in the form group is a child of the overall `profileForm` element in the form group, the same rules apply with value and status changes. Changes in status and value from the nested form group propagate to the parent form group, maintaining consistency with the overall model.

After you update the model in the component class, update the template to connect the form group instance and its input elements. Add the `address` form group containing the `street`, `city`, `state`, and `zip` fields to the `ProfileEditor` template.

The `ProfileEditor` form is displayed as one group, but the model is broken down further to represent the logical grouping areas.

Display the value for the form group instance in the component template using the `value` property and `JsonPipe`.

### Updating parts of the data model

When updating the value for a form group instance that contains multiple controls, you might only want to update parts of the model. This section covers how to update specific parts of a form control data model.

The strict checks of the `setValue()` method help catch nesting errors in complex forms, while `patchValue()` fails silently on those errors.

In `ProfileEditorComponent`, use the `updateProfile` method with the following example to update the first name and street address for the user.

Simulate an update by adding a button to the template to update the user profile on demand.

## Making requests

[Source · angular/angular](https://github.com/angular/angular/blob/main/adev/src/content/guide/http/making-requests.md)

### Making HTTP requests

`HttpClient` has methods corresponding to the different HTTP verbs used to make requests, both to load data and to apply mutations on the server. Each method returns an RxJS `Observable` which, when subscribed, sends the request and then emits the results when the server responds.

`Observable`s created by `HttpClient` may be subscribed any number of times and will make a new backend request for each subscription.

Through an options object passed to the request method, various properties of the request and the returned response type can be adjusted.

### Fetching JSON data

Fetching data from a backend often requires making a GET request using the `HttpClient.get()` method. This method takes two arguments: the string endpoint URL from which to fetch, and an _optional options_ object to configure the request.

For example, to fetch configuration data from a hypothetical API using the `HttpClient.get()` method:

```ts
http.get<Config>('/api/config').subscribe((config) => {
  // process the configuration.
});
```

Note the generic type argument which specifies that the data returned by the server will be of type `Config`. This argument is optional, and if you omit it, the returned data will have type `Object`.

When dealing with data of uncertain structure and potential `undefined` or `null` values, consider using the `unknown` type instead of `Object` as the response type.

CRITICAL: The generic type of request methods is a type assertion about the data returned by the server. `HttpClient` does not verify that the actual return data matches this type.

### Fetching other types of data

By default, `HttpClient` assumes that servers will return JSON data. When interacting with a non-JSON API, you can tell `HttpClient` what response type to expect when making the request. This is done with the `responseType` option.

For example, you can ask `HttpClient` to download the raw bytes of a `.jpeg` image into an `ArrayBuffer`:

```ts
http.get('/images/dog.jpg', {responseType: 'arraybuffer'}).subscribe((buffer) => {
  console.log('The image is ' + buffer.byteLength + ' bytes large');
});
```

Because the value of `responseType` affects the type returned by `HttpClient`, it must have a literal type and not a `string` type.

This happens automatically if the options object passed to the request method is a literal object, but if you're extracting the request options out into a variable or helper method you might need to explicitly specify it as a literal, such as `responseType: 'text' as const`.

### Mutating server state

Server APIs that perform mutations often require making POST requests with a request body specifying the new state or the change to be made.

The `HttpClient.post()` method behaves similarly to `get()`, and accepts an additional `body` argument before its options:

```ts
http.post<Config>('/api/config', newConfig).subscribe((config) => {
  console.log('Updated config:', config);
});
```

Remember to `.subscribe()` to mutation request `Observable`s in order to actually fire the request.

### Setting URL parameters

Specify request parameters that should be included in the request URL using the `params` option.

Alternatively, pass an instance of `HttpParams` if you need more control over the construction or serialization of the parameters.

Instances of `HttpParams` are _immutable_ and cannot be directly changed. Instead, mutation methods such as `append()` return a new instance of `HttpParams` with the mutation applied.

You can instantiate `HttpParams` with a custom `HttpParameterCodec` that determines how `HttpClient` will encode the parameters into the URL.

### Custom parameter encoding

By default, `HttpParams` uses the built-in `HttpUrlEncodingCodec` to encode and decode parameter keys and values.

You can provide your own implementation of `HttpParameterCodec` to customize how encoding and decoding are applied.

### Setting request headers

Specify request headers that should be included in the request using the `headers` option.

Alternatively, pass an instance of `HttpHeaders` if you need more control over the construction of headers.

Instances of `HttpHeaders` are _immutable_ and cannot be directly changed. Instead, mutation methods such as `append()` return a new instance of `HttpHeaders` with the mutation applied.

### Interacting with the server response events

For convenience, `HttpClient` by default returns an `Observable` of the data returned by the server (the response body). Occasionally it's desirable to examine the actual response, for example to retrieve specific response headers.

To access the entire response, set the `observe` option to `'response'`:

```ts
http.get<Config>('/api/config', {observe: 'response'}).subscribe((res) => {
  console.log('Response status:', res.status);
  console.log('Body:', res.body);
});
```

Because the value of `observe` affects the type returned by `HttpClient`, it must have a literal type and not a `string` type.

This happens automatically if the options object passed to the request method is a literal object, but if you're extracting the request options out into a variable or helper method you might need to explicitly specify it as a literal, such as `observe: 'response' as const`.

### Receiving raw progress events

In addition to the response body or response object, `HttpClient` can also return a stream of raw _events_ corresponding to specific moments in the request lifecycle. These events include when the request is sent, when the response header is returned, and when the body is complete. These events can also include _progress events_ that report upload and download status for large request or response bodies.

Progress events are disabled by default (as they have a performance cost) but can be enabled with the `reportUploadProgress` and `reportDownloadProgress` options.

The default fetch backend of `HttpClient` does not support _upload_ progress events and throws an error if you set `reportUploadProgress`. If your app needs upload progress events, configure `HttpClient` with `withXhr()` in `provideHttpClient(...)`.

To observe the event stream, set the `observe` option to `'events'`:

```ts
http
  .get('/api/download', {
    reportDownloadProgress: true,
    observe: 'events',
  })
  .subscribe((event) => {
    switch (event.type) {
      case HttpEventType.DownloadProgress:
        if (event.total !== undefined) {
          console.log('Downloaded ' + event.loaded + ' out of ' + event.total + ' bytes');
        } else {
          console.log('Downloaded ' + event.loaded + ' bytes');
        }
        break;
      case HttpEventType.Response:
        console.log('Finished downloading!');
        break;
    }
  });
```

`event.total` can be `undefined` when the size of the response body is not known in advance, for example for a compressed response or a response without a `Content-Length` header.

This happens automatically if the options object passed to the request method is a literal object, but if you're extracting the request options out into a variable or helper method you might need to explicitly specify it as a literal, such as `observe: 'events' as const`.

### Handling request failure

A network or connection error can prevent the request from reaching the backend server.

A request didn't respond in time when the timeout option was set.

The backend can receive the request but fail to process it, and return an error response.

`HttpClient` captures all of the above kinds of errors in an `HttpErrorResponse` which it returns through the `Observable`'s error channel. Network and timeout errors have a `status` code of `0`. For timeouts, the `error` is a `DOMException` named `TimeoutError`; for network errors, it is the error thrown by `fetch` (or a `ProgressEvent` when using `withXhr()`). Backend errors have the failing `status` code returned by the backend, and the error response as the `error`. Inspect the response to identify the error's cause and the appropriate action to handle the error.

The RxJS library offers several operators which can be useful for error handling.

You can use the `catchError` operator to transform an error response into a value for the UI. This value can tell the UI to display an error page or value, and capture the error's cause if necessary.

Sometimes transient errors such as network interruptions can cause a request to fail unexpectedly, and simply retrying the request will allow it to succeed. RxJS provides several _retry_ operators which automatically re-subscribe to a failed `Observable` under certain conditions. For example, the `retry()` operator will automatically attempt to re-subscribe a specified number of times.

### Timeouts

To set a timeout for a request, you can set the `timeout` option to a number of milliseconds along with other request options. If the backend request does not complete within the specified time, the request will be aborted and an error will be emitted.

The timeout will only apply to the backend HTTP request itself. It is not a timeout for the entire request handling chain. Therefore, this option is not affected by any delay introduced by interceptors.

```ts
http
  .get('/api/config', {
    timeout: 3000,
  })
  .subscribe({
    next: (config) => {
      console.log('Config fetched successfully:', config);
    },
    error: (err) => {
      // If the request times out, an error will have been emitted.
    },
  });
```

### Advanced fetch options

Angular's `HttpClient` supports advanced fetch API options that can improve performance and user experience. These options are available when using the fetch backend, which is the default.

### Fetch options

The following options provide fine-grained control over request behavior when using the fetch backend.

### Keep-alive connections

The `keepalive` option allows a request to outlive the page that initiated it. This is particularly useful for analytics or logging requests that need to complete even if the user navigates away from the page.

```ts
http
  .post('/api/analytics', analyticsData, {
    keepalive: true,
  })
  .subscribe();
```

### HTTP caching control

The `cache` option controls how the request interacts with the browser's HTTP cache, which can significantly improve performance for repeated requests.

### Request priority for Core Web Vitals

The `priority` option allows you to indicate the relative importance of a request, helping browsers optimize resource loading for better Core Web Vitals scores.

`'high'`: High priority, loaded early (e.g., critical user data, above-the-fold content)

`'low'`: Low priority, loaded when resources are available (e.g., analytics, prefetch data)

`'auto'`: Browser determines priority based on request context (default)

Use `priority: 'high'` for requests that affect Largest Contentful Paint (LCP) and `priority: 'low'` for requests that don't impact initial user experience.

### Request mode

The `mode` option controls how the request handles cross-origin requests and determines the response type.

`'same-origin'`: Only allow same-origin requests, fail for cross-origin requests

`'cors'`: Allow cross-origin requests with CORS (default)

`'no-cors'`: Allow simple cross-origin requests without CORS, response is opaque

In the browser, use `mode: 'same-origin'` for sensitive requests that should never go cross-origin.

During SSR on Node.js, `HttpClient` uses Node.js's Undici-based Fetch implementation. Undici does not enforce browser CORS checks, so `mode: 'same-origin'` does not restrict server-side requests. Validate user-influenced URLs against an allowlist.

### Redirect handling

The `redirect` option specifies how to handle redirect responses from the server.

`'follow'`: Automatically follow redirects (default)

`'error'`: Treat redirects as errors

`'manual'`: Don't follow redirects automatically, return redirect response

Use `redirect: 'manual'` when you need to handle redirects with custom logic.

### Credentials handling

The `credentials` option controls whether cookies, authorization headers, and other credentials are sent with cross-origin requests. This is particularly important for authentication scenarios.

The `withCredentials` option takes precedence over the `credentials` option. If both are specified, `withCredentials: true` will always result in `credentials: 'include'`, regardless of the explicit `credentials` value.

`'same-origin'`: Send credentials only for same-origin requests (default)

`'include'`: Always send credentials, even for cross-origin requests

Use `credentials: 'include'` when you need to send authentication cookies or headers to a different domain that supports CORS. Avoid mixing `credentials` and `withCredentials` options to prevent confusion.

During SSR on Node.js, `credentials: 'include'` does not automatically forward cookies from the incoming browser request. The `credentials` option does not remove `Cookie` or `Authorization` headers that you add explicitly. Undici permits some headers that browsers forbid, so only forward credential headers to trusted origins.

### Referrer

The `referrer` option allows you to control what referrer information is sent with the request. This is important for privacy and security considerations.

A valid URL string: Sets the specific referrer URL to send

## Define routes

[Source · angular/angular](https://github.com/angular/angular/blob/main/adev/src/content/guide/routing/define-routes.md)

Routes serve as the fundamental building blocks for navigation within an Angular app.

In Angular, a route is an object that defines which component should render for a specific URL path or pattern, as well as additional configuration options about what happens when a user navigates to that URL.

Here is a basic example of a route:

```ts
import {AdminPage} from './app-admin';

const adminPage = {
  path: 'admin',
  component: AdminPage,
};
```

For this route, when a user visits the `/admin` path, the app will display the `AdminPage` component.

### Managing routes in your application

Most projects define routes in a separate file that contains `routes` in the filename.

A collection of routes looks like this:

```ts
import {Routes} from '@angular/router';
import {HomePage} from './home-page';
import {AdminPage} from './admin-page';

export const routes: Routes = [
  {
    path: '',
    component: HomePage,
  },
  {
    path: 'admin',
    component: AdminPage,
  },
];
```

If you generated a project with Angular CLI, your routes are defined in `src/app/app.routes.ts`.

### Adding the router to your application

When bootstrapping an Angular application without the Angular CLI, you can pass a configuration object that includes a `providers` array.

Inside of the `providers` array, you can add the Angular router to your application by adding a `provideRouter` function call with your routes.

### Static URL Paths

Static URL Paths refer to routes with predefined paths that don't change based on dynamic parameters. These are routes that match a `path` string exactly and have a fixed outcome.

### Define URL Paths with Route Parameters

Parameterized URLs allow you to define dynamic paths that allow multiple URLs to the same component while dynamically displaying data based on parameters in the URL.

You can define this type of pattern by adding parameters to your route’s `path` string and prefixing each parameter with the colon (`:`) character.

Parameters are distinct from information in the URL's query string. Learn more about query parameters in Angular in this guide.

In this example, URLs such as `/user/leeroy` and `/user/jenkins` render the `UserProfile` component. This component can then read the `id` parameter and use it to perform additional work, such as fetching data. See reading route state guide for details on reading route parameters.

You can also define paths with multiple parameters:

```ts
import {Routes} from '@angular/router';
import {UserProfile} from './user-profile';
import {SocialMediaFeed} from './social-media-feed';

const routes: Routes = [
  {path: 'user/:id/:social-media', component: SocialMediaFeed},
  {path: 'user/:id', component: UserProfile},
];
```

With this new path, users can visit `/user/leeroy/youtube` and `/user/leeroy/bluesky` and see respective social media feeds based on the parameter for the user leeroy.

### Wildcards

When you need to catch all routes for a specific path, the solution is a wildcard route which is defined with the double asterisk ().

A common example is defining a Page Not Found component.

```ts
import {Routes} from '@angular/router';
import {Home} from './home/home';
import {UserProfile} from './user-profile';
import {NotFound} from './not-found';

const routes: Routes = [
  {path: 'home', component: Home},
  {path: 'user/:id', component: UserProfile},
  {path: '**', component: NotFound},
];
```

In this routes array, the app displays the `NotFound` component when the user visits any path outside of `home` and `user/:id`.

Wildcard routes are typically placed at the end of a routes array.

### How Angular matches URLs

When you define routes, the order is important because Angular uses a first-match wins strategy. This means that once Angular matches a URL with a route `path`, it stops checking any further routes. As a result, always put more specific routes before less specific routes.

Checks `users/new` - matches! Stops here

Never reaches `users/:id` even though it could match

### Redirects

You can define a route that redirects to another route instead of rendering a component:

```ts
import {Routes} from '@angular/router';
import {Blog} from './home/blog';

const routes: Routes = [
  {
    path: 'articles',
    redirectTo: '/blog',
  },
  {
    path: 'blog',
    component: Blog,
  },
];
```

If you modify or remove a route, some users may still click on out-of-date links or bookmarks to that route. You can add a redirect to direct those users to an appropriate alternative route instead of a "not found" page.

### Page titles

You can associate a title with each route. Angular automatically updates the page title when a route activates. Always define appropriate page titles for your application, as these titles are necessary to create an accessible experience.

```ts
import {Routes} from '@angular/router';
import {Home} from './home';
import {About} from './about';
import {Products} from './products';

const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Home Page',
  },
  {
    path: 'about',
    component: About,
    title: 'About Us',
  },
];
```

The page `title` property can be set dynamically to a resolver function using `ResolveFn`.

Route titles can also be set via a service extending the `TitleStrategy` abstract class. By default, Angular uses the `DefaultTitleStrategy`.

### Using TitleStrategy for page titles

For advanced scenarios where you need centralized control over how the document title is composed, implement a `TitleStrategy`.

`TitleStrategy` is a token you can provide to override the default title strategy used by Angular. You can supply a custom `TitleStrategy` to implement conventions such as adding an application suffix, formatting titles from breadcrumbs, or generating titles dynamically from route data.

To use the custom strategy, provide it with the `TitleStrategy` token at the application level:

```ts
import {provideRouter, TitleStrategy} from '@angular/router';
import {AppTitleStrategy} from './app-title.strategy';

export const appConfig = {
  providers: [provideRouter(routes), {provide: TitleStrategy, useClass: AppTitleStrategy}],
};
```

### Route-level providers for dependency injection

Each route has a `providers` property that lets you provide dependencies to that route's content via dependency injection.

Common scenarios where this can be helpful include applications that have different services based on whether the user is an admin or not.

In this code sample, the `admin` path contains a protected data property of `ADMIN_API_KEY` that is only available to children within its section. As a result, no other paths will be able to access the data provided via `ADMIN_API_KEY`.

### Associating data with routes

Route data enables you to attach additional information to routes. You are able to configure how components behave based on this data.

There are two ways to work with route data: static data that remains constant, and dynamic data that can change based on runtime conditions.

### Static data

You can associate arbitrary static data with a route via the `data` property in order to centralize things like route-specific metadata (e.g., analytics tracking, permissions, etc.):

```ts
import {Routes} from '@angular/router';
import {Home} from './home';
import {About} from './about';
import {Products} from './products';

const routes: Routes = [
  {
    path: 'about',
    component: About,
    data: {analyticsId: '456'},
  },
  {
    path: '',
    component: Home,
    data: {analyticsId: '123'},
  },
];
```

In this code sample, the home and about page are configured with specific `analyticsId` which would then be used in their respective components for page tracking analytics.

You can read this static data by injecting the `ActivatedRoute`. See Reading route state for details.

### Dynamic data with resources and resolvers

Data fetching with resources: Fetch data reactively using Angular Signals `Resource` APIs.

Route data resolvers: Fetch data before route activation using resolver functions.

### Error fallback components

`errorComponent` only takes effect after you add `withErrorBoundaries()` to `provideRouter`. To learn more about configuring error fallbacks, see the Error boundaries guide.

### Nested Routes

Nested routes, also known as child routes, are a common technique for managing more complex navigation routes where a component has a sub-view that changes based on the URL.

The `children` property accepts an array of `Route` objects.

To display child routes, the parent component (Product in the example above) includes its own .

After adding child routes to the configuration and adding a  to the component, navigation between URLs that match the child routes updates only the nested outlet.

## Signals · Forms

[Source · angular/angular](https://github.com/angular/angular/blob/main/adev/src/content/guide/forms/signals/overview.md)

### Signals

Signal Forms is a library that allows you to manage form state in Angular applications by building on the reactive foundation of signals. With automatic two-way binding, type-safe field access, and schema-based validation, Signal Forms help you create robust forms.

For a quick introduction to Signal Forms, see the Signal Forms essentials guide.

Building forms in web applications involves managing several interconnected concerns: tracking field values, validating user input, handling error states, and keeping the UI synchronized with your data model. Managing these concerns separately creates boilerplate code and complexity.

Synchronizing state automatically - Automatically syncs the form data model with bound form fields

Providing type safety - Supports fully type safe schemas & bindings between your UI controls and data model

Centralizing validation logic - Define all validation rules in one place using a validation schema

Signal Forms work best in new applications built with signals. If you're working with an existing application that uses reactive forms, reactive forms remain a solid choice.

If you're coming from template or reactive forms, you may be interested in the comparison guide.

## Control flow

[Source · angular/angular](https://github.com/angular/angular/blob/main/adev/src/content/guide/templates/control-flow.md)

Angular templates support control flow blocks that let you conditionally show, hide, and repeat elements.

### Conditionally display content with @if, @else if and @else

If you want to display alternative content, you can do so by providing any number of `@else if` blocks and a singular `@else` block.

The `@if` conditional supports saving the result of the conditional expression into a variable for reuse inside of the block.

This can be useful for referencing longer expressions that would be easier to read and maintain within the template.

### Repeat content with the @for block

The `@for` block loops through a collection and repeatedly renders the content of a block. The collection can be any JavaScript iterable, but Angular has additional performance optimizations for `Array` values.

Angular's `@for` block does not support flow-modifying statements like JavaScript's `continue` or `break`.

The `track` expression allows Angular to maintain a relationship between your data and the DOM nodes on the page. This allows Angular to optimize performance by executing the minimum necessary DOM operations when the data changes.

Using track effectively can significantly improve your application's rendering performance when looping over data collections.

Select a property that uniquely identifies each item in the `track` expression. If your data model includes a uniquely identifying property, commonly `id` or `uuid`, use this value. If your data does not include a field like this, strongly consider adding one.

For static collections that never change, you can use `$index` to tell Angular to track each item by its index in the collection.

If no other option is available, you can use the item itself as a tracking key. This tells Angular to track the item by its reference identity using the triple-equals operator (`===`). Avoid this option whenever possible as it can lead to significantly slower rendering updates, as Angular has no way to map which data item corresponds to which DOM nodes.

Unlike `*ngFor`, the `@for` block prioritizes view reuse. If a tracked property changes but the object reference remains the same, Angular updates the view's bindings (including component inputs) rather than destroying and recreating the entire element.

### Contextual variables in @for blocks

The aliasing is useful when nesting `@for` blocks, letting you read variables from the outer `@for` block from an inner `@for` block.

### Conditionally display content with the @switch block

While the `@if` block is great for most scenarios, the `@switch` block provides an alternate syntax to conditionally render data. Its syntax closely resembles JavaScript's `switch` statement.

```angular-html
@switch (userPermissions) {
  @case ('admin') {
    <app-admin-dashboard />
  }
  @case ('reviewer')
  @case ('editor') {
    <app-editor-dashboard />
  }
  @default {
    <app-viewer-dashboard />
  }
}
```

The value of the conditional expression is compared to the case expression using the triple-equals (`===`) operator.

`@switch` does not have a fallthrough, so you do not need an equivalent to a `break` or `return` statement in the block.

You can specify multiple conditions for a single block by having consecutive `@case` statements.

You can optionally include a `@default` block. The content of the `@default` block displays if none of the preceding case expressions match the switch value.

If no `@case` matches the expression and there is no `@default` block, nothing is shown.

### Exhaustive type checking

`@switch` supports exhaustive type checking, allowing Angular to verify at compile time that all possible values of a union type are handled.

By using `@default never;`, you explicitly declare that no remaining cases should exist. If the union type is later extended and a new case is not covered by an @case, Angular’s template type checker will report an error, helping you catch missing branches early.

Exhaustiveness checking relies on TypeScript's type narrowing, which only works on variables. It will not work if the switch condition is a function call or a signal (for example, `@switch (state())`). To work around this, assign the signal to a `@let` variable, e.g.: `@let mySignal = this.mySignal()`.

When the switched expression is nested within a union, you must explicitly specify the expression to check for exhaustiveness.

## Read route state

[Source · angular/angular](https://github.com/angular/angular/blob/main/adev/src/content/guide/routing/read-route-state.md)

Angular Router allows you to read and use information associated with a route to create responsive and context-aware components.

### Get information about the current route with ActivatedRoute

`ActivatedRoute` is a service from `@angular/router` that provides all the information associated with the current route.

Check out the `ActivatedRoute` API docs for a complete list of what you can access with in the route.

### Understanding route snapshots

Page navigations are events over time, and you can access the router state at a given time by retrieving a route snapshot.

Route snapshots contain essential information about the route, including its parameters, data, and child routes. In addition, snapshots are static and will not reflect future changes.

Check out the `ActivatedRoute` API docs and `ActivatedRouteSnapshot` API docs for a complete list of all properties you can access.

### Reading parameters on a route

There are two types of parameters that developers can utilize from a route: route and query parameters.

### Route Parameters

Route parameters allow you to pass data to a component through the URL. This is useful when you want to display specific content based on an identifier in the URL, like a user ID or a product ID.

You can define route parameters by prefixing the parameter name with a colon (`:`).

```angular-ts
import {Routes} from '@angular/router';
import {Product} from './product';

const routes: Routes = [{path: 'product/:id', component: Product}];
```

You can access parameters by subscribing to `route.params`.

### Query Parameters

Query parameters provide a flexible way to pass optional data through URLs without affecting the route structure. Unlike route parameters, query parameters can persist across navigation events and are perfect for handling filtering, sorting, pagination, and other stateful UI elements.

```angular-ts
// Single parameter structure
// /products?category=electronics
router.navigate(['/products'], {
  queryParams: {category: 'electronics'},
});

// Multiple parameters
// /products?category=electronics&sort=price&page=1
router.navigate(['/products'], {
  queryParams: {
    category: 'electronics',
    sort: 'price',
    page: 1,
  },
});
```

You can access query parameters with `route.queryParams`.

In this example, users can use a select element to sort the product list by name or price. The associated change handler updates the URL’s query parameters, which in turn triggers a change event that can read the updated query parameters and update the product list.

### Matrix Parameters

Matrix parameters are optional parameters that belong to a specific URL segment, rather than applying to the entire route. Unlike query parameters which appear after a `?` and apply globally, matrix parameters use semicolons (`;`) and are scoped to individual path segments.

Matrix parameters are useful when you need to pass auxiliary data to a specific route segment without affecting the route definition or matching behavior. Like query parameters, they don't need to be defined in your route configuration.

```ts
// URL format: /path;key=value
// Multiple parameters: /path;key1=value1;key2=value2

// Navigate with matrix parameters
this.router.navigate(['/awesome-products', {view: 'grid', filter: 'new'}]);
// Results in URL: /awesome-products;view=grid;filter=new
```

As an alternative to using `ActivatedRoute`, matrix parameters are also bound to component inputs when using the `withComponentInputBinding`.

### Detect active current route with RouterLinkActive

You can use the `RouterLinkActive` directive to dynamically style navigation elements based on the current active route. This is common in navigation elements to inform users what the active route is.

```angular-html
<nav>
  <a
    class="button"
    routerLink="/about"
    routerLinkActive="active-button"
    ariaCurrentWhenActive="page"
  >
    About
  </a>
  |
  <a
    class="button"
    routerLink="/settings"
    routerLinkActive="active-button"
    ariaCurrentWhenActive="page"
  >
    Settings
  </a>
</nav>
```

In this example, Angular Router will apply the `active-button` class to the correct anchor link and `ariaCurrentWhenActive` to `page` when the URL matches the corresponding `routerLink`.

If you need to add multiple classes onto the element, you can use either a space-separated string or an array:

```angular-html
<!-- Space-separated string syntax -->
<a routerLink="/user/bob" routerLinkActive="class1 class2">Bob</a>

<!-- Array syntax -->
<a routerLink="/user/bob" [routerLinkActive]="['class1', 'class2']">Bob</a>
```

Setting `routerLinkActive` alone does not set `aria-current`. Set the `ariaCurrentWhenActive` input, as in the example above, so that visually impaired users (which may not perceive the different styling being applied) can also identify the active link.

### Route matching strategy

By default, `RouterLinkActive` considers any ancestors in the route a match.

```angular-html
<a [routerLink]="['/user/jane']" routerLinkActive="active-link"> User </a>
<a [routerLink]="['/user/jane/role/admin']" routerLinkActive="active-link"> Role </a>
```

When the user visits `/user/jane/role/admin`, both links would have the `active-link` class.

### Only apply RouterLinkActive on exact route matches

If you only want to apply the class on an exact match, you need to provide the `routerLinkActiveOptions` directive with a configuration object that contains the value `exact: true`.

```angular-html
<a
  [routerLink]="['/user/jane']"
  routerLinkActive="active-link"
  [routerLinkActiveOptions]="{exact: true}"
>
  User
</a>
<a
  [routerLink]="['/user/jane/role/admin']"
  routerLinkActive="active-link"
  [routerLinkActiveOptions]="{exact: true}"
>
  Role
</a>
```

If you want to be more precise in how a route is matched, it’s worth noting that `exact: true` is actually syntactic sugar for the full set of matching options:

```angular-ts
// `exact: true` is equivalent to
{
  paths: 'exact',
  fragment: 'ignored',
  matrixParams: 'ignored',
  queryParams: 'exact',
}

// `exact: false` is equivalent
{
  paths: 'subset',
  fragment: 'ignored',
  matrixParams: 'ignored',
  queryParams: 'subset',
}
```

### Apply RouterLinkActive to an ancestor

The RouterLinkActive directive can also be applied to an ancestor element in order to allow developers to style the elements as desired.

### Check if a URL is active

The `isActive` function returns a computed signal that tracks whether a given URL is currently active in the router. The signal automatically updates as the router state changes.

## Event listeners

[Source · angular/angular](https://github.com/angular/angular/blob/main/adev/src/content/guide/templates/event-listeners.md)

### Adding event listeners

Angular supports defining event listeners on an element in your template by specifying the event name inside parentheses along with a statement that runs every time the event occurs.

### Listening to native events

When you want to add event listeners to an HTML element, you wrap the event with parentheses, `()`, which allows you to specify a listener statement.

In this example, Angular calls updateField every time the  element emits a keyup event.

You can add listeners for any native events, such as: `click`, `keydown`, `mouseover`, etc. To learn more, check out the all available events on elements on MDN.

### Accessing the event argument

In every template event listener, Angular provides a variable named `$event` that contains a reference to the event object.

### Using key modifiers

You can also add additional key modifiers:

```angular-html
<!-- Matches shift and enter -->
<input type="text" (keyup.shift.enter)="updateField($event)" />
```

Angular supports the modifiers `alt`, `control`, `meta`, and `shift`.

You can specify the key or code that you would like to bind to keyboard events. The key and code fields are a native part of the browser keyboard event object. By default, event binding assumes you want to use the Key values for keyboard events.

Angular also allows you to specify Code values for keyboard events by providing a built-in `code` suffix.

```angular-html
<!-- Matches alt and left shift -->
<input type="text" (keydown.code.alt.shift.shiftleft)="updateField($event)" />
```

This can be useful for handling keyboard events consistently across different operating systems. For example, when using the Alt key on macOS devices, the `key` property reports the key based on the character already modified by the Alt key. This means that a combination like Alt + S reports a `key` value of `'ß'`. The `code` property, however, corresponds to the physical or virtual button pressed rather than the character produced.

### Listening on global targets

Global target names can be used to prefix an event. The 3 supported global targets are `window`, `document` and `body`.

### Preventing event default behavior

If the event handler statement evaluates to `false`, Angular automatically calls `preventDefault()`, similar to native event handler attributes. _Always prefer explicitly calling `preventDefault`_, as this approach makes the code's intent obvious.

### Extend event handling

Angular’s event system is extensible via custom event plugins registered with the `EVENT_MANAGER_PLUGINS` injection token.

### Implementing Event Plugin

To create a custom event plugin, extend the `EventManagerPlugin` class and implement the required methods.

Register your custom plugin using the `EVENT_MANAGER_PLUGINS` token in your application's providers:

```ts
import {bootstrapApplication, EVENT_MANAGER_PLUGINS} from '@angular/platform-browser';
import {App} from './app';
import {DebounceEventPlugin} from './debounce-event-plugin';

bootstrapApplication(App, {
  providers: [
    {
      provide: EVENT_MANAGER_PLUGINS,
      useClass: DebounceEventPlugin,
      multi: true,
    },
  ],
});
```

## Components basics

[Source · angular/angular](https://github.com/angular/angular/blob/main/adev/src/content/guide/testing/components-basics.md)

### Basics of testing components

A component, unlike all other parts of an Angular application, combines an HTML template and a TypeScript class. The component truly is the template and the class _working together_. To adequately test a component, you should test that they work together as intended.

Such tests require creating the component's host element in the browser DOM, as Angular does, and investigating the component class's interaction with the DOM as described by its template.

### Component DOM testing

A component is more than just its class. A component interacts with the DOM and with other components. Classes alone cannot tell you if the component is going to render properly, respond to user input and gestures, or integrate with its parent and child components.

Is `Lightswitch.clicked()` bound to anything such that the user can invoke it?

Can the user actually select the hero displayed by the `DashboardHero` component?

Is the hero name displayed as expected (such as uppercase)?

Is the welcome message displayed by the template of the `Welcome` component?

These might not be troubling questions for the preceding simple components illustrated. But many components have complex interactions with the DOM elements described in their templates, causing HTML to appear and disappear as the component state changes.

To answer these kinds of questions, you have to create the DOM elements associated with the components, you must examine the DOM to confirm that component state displays properly at the appropriate times, and you must simulate user interaction with the screen to determine whether those interactions cause the component to behave as expected.

To write these kinds of test, you'll use additional features of the `TestBed` as well as other testing helpers.

### CLI-generated tests

The CLI creates an initial test file for you by default when you ask it to generate a new component.

It also generates an initial test file for the component, `banner.spec.ts`, that looks like this:

```ts
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {Banner} from './banner';

describe('Banner', () => {
  let component: Banner;
  let fixture: ComponentFixture<Banner>;

  beforeEach(async () => {
    TestBed.configureTestingModule({});

    fixture = TestBed.createComponent(Banner);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
```

### Reduce the setup

Only the last three lines of this file actually test the component and all they do is assert that Angular can create the component.

The rest of the file is boilerplate setup code anticipating more advanced tests that _might_ become necessary if the component evolves into something substantial.

Later you'll call `TestBed.configureTestingModule()` with imports, providers, and more declarations to suit your testing needs. Optional `override` methods can further fine-tune aspects of the configuration.

`TestBed.compileComponents` is only required when `@defer` blocks are used in the tested components.

### createComponent()

After configuring `TestBed`, you call its `createComponent()` method.

```ts
const fixture = TestBed.createComponent(Banner);
```

`TestBed.createComponent()` creates an instance of the `Banner` component, adds a corresponding element to the test-runner DOM, and returns a `ComponentFixture`.

Do not re-configure `TestBed` after calling `createComponent`.

The `createComponent` method freezes the current `TestBed` definition, closing it to further configuration.

You cannot call any more `TestBed` configuration methods, not `configureTestingModule()`, nor any of the `override...` methods. If you try, `TestBed` throws an error.

### ComponentFixture

The `ComponentFixture` is a test harness for interacting with the created component and its corresponding element.

Access the component instance through the fixture and confirm it exists with an expectation:

```ts
const component = fixture.componentInstance;
expect(component).toBeDefined();
```

### beforeEach()

You will add more tests as this component evolves. Rather than duplicate the `TestBed` configuration for each test, you refactor to pull the setup into a `beforeEach()` and some supporting variables:

```ts
describe('Banner (with beforeEach)', () => {
  let component: Banner;
  let fixture: ComponentFixture<Banner>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Banner);
    component = fixture.componentInstance;

    await fixture.whenStable(); // necessary to wait for the initial rendering
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });
});
```

HELPFUL: By awaiting the initial rendering in the `beforeEach` with `await fixture.whenStable` the single tests synchronous.

Now add a test that gets the component's element from `fixture.nativeElement` and looks for the expected text.

```ts
it('should contain "banner works!"', () => {
  const bannerElement: HTMLElement = fixture.nativeElement;
  expect(bannerElement.textContent).toContain('banner works!');
});
```

### create a setup function

As an alternative to `beforeEach`, you can also create a setup function that you will call in every test. A setup function has the advantage of being customizable via parameters.

Here is an example of what a setup function could look like:

```ts
function setup(providers?: Provider[]): ComponentFixture<Banner> {
  TestBed.configureTestingModule({providers});
  return TestBed.createComponent(Banner);
}
```

### nativeElement

The value of `ComponentFixture.nativeElement` has the `any` type. Later you'll encounter the `DebugElement.nativeElement` and it too has the `any` type.

Angular can't know at compile time what kind of HTML element the `nativeElement` is or if it even is an HTML element. The application might be running on a _non-browser platform_, such as the server or a node environment, where the element might have a diminished API or not exist at all.

The tests in this guide are designed to run in a browser so a `nativeElement` value will always be an `HTMLElement` or one of its derived classes.

Knowing that it is an `HTMLElement` of some sort, use the standard HTML `querySelector` to dive deeper into the element tree.

Here's another test that calls `HTMLElement.querySelector` to get the paragraph element and look for the banner text:

```ts
it('should have <p> with "banner works!"', () => {
  const bannerElement: HTMLElement = fixture.nativeElement;
  const p = bannerElement.querySelector('p')!;
  expect(p.textContent).toEqual('banner works!');
});
```

### DebugElement

The Angular _fixture_ provides the component's element directly through the `fixture.nativeElement`.

```ts
const bannerElement: HTMLElement = fixture.nativeElement;
```

This is actually a convenience method, implemented as `fixture.debugElement.nativeElement`.

There's a good reason for this circuitous path to the element.

The properties of the `nativeElement` depend upon the runtime environment. You could be running these tests on a _non-browser_ platform that doesn't have a DOM or whose DOM-emulation doesn't support the full `HTMLElement` API.

Angular relies on the `DebugElement` abstraction to work safely across _all supported platforms_. Instead of creating an HTML element tree, Angular creates a `DebugElement` tree that wraps the _native elements_ for the runtime platform. The `nativeElement` property unwraps the `DebugElement` and returns the platform-specific element object.

Because the sample tests for this guide are designed to run only in a browser, a `nativeElement` in these tests is always an `HTMLElement` whose familiar methods and properties you can explore within a test.

The `DebugElement` has other methods and properties that are useful in tests, as you'll see elsewhere in this guide.

### By.css()

Although the tests in this guide all run in the browser, some applications might run on a different platform at least some of the time.

For example, the component might render first on the server as part of a strategy to make the application launch faster on poorly connected devices. The server-side renderer might not support the full HTML element API. If it doesn't support `querySelector`, the previous test could fail.

The `DebugElement` offers query methods that work for all supported platforms. These query methods take a _predicate_ function that returns `true` when a node in the `DebugElement` tree matches the selection criteria.

The `By.css()` static method selects `DebugElement` nodes with a standard CSS selector.

The query returns a `DebugElement` for the paragraph.

You must unwrap that result to get the paragraph element.

When you're filtering by CSS selector and only testing properties of a browser's _native element_, the `By.css` approach might be overkill.

It's often more straightforward and clear to filter with a standard `HTMLElement` method such as `querySelector()` or `querySelectorAll()`.

## Dependency injection context

[Source · angular/angular](https://github.com/angular/angular/blob/main/adev/src/content/guide/di/dependency-injection-context.md)

### Injection context

The dependency injection (DI) system relies on a runtime context where the current injector is available.

This means that injectors only work when you execute code within this context.

During construction (via the `constructor`) of a class instantiated by the DI system, such as an `@Injectable` or `@Component`.

In field initializers of such classes.

In the factory function specified for `useFactory` of a `Provider` or an `@Injectable`.

In the `factory` function specified for an `InjectionToken`.

Within a stack frame that runs in an injection context.

Knowing when you are in an injection context allows you to use the `inject` function to retrieve dependencies.

For basic examples of using `inject()` in class constructors and field initializers, see the overview guide.

### Stack frame in context

Some APIs are designed to run within an injection context. This is the case, for example, with router guards. This allows you to use `inject` within the guard function to access services.

Here is an example for `CanActivateFn`

### Run within an injection context

Note that `inject` returns an instance only if the injector can resolve the requested token.

### Asserts the context

Angular provides the `assertInInjectionContext` helper function to verify that the current context is an injection context and throw a clear error if it is not. Pass a reference to the calling function so the error message points to the correct API entry point. This produces a clearer, more actionable message than the default generic injection error.

### Using DI outside of a context

If you call `inject` or `assertInInjectionContext` outside of an injection context, Angular throws error NG0203.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- angular/angular contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
