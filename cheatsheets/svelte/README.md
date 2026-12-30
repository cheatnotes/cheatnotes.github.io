# Svelte Cheat Sheet

**Svelte 5 · Runes**

Write Svelte 5 components with runes, bindings, keyed lists, snippets and transitions. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Svelte commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. Use npm in a trusted project. Check the package name before accepting an npx installation prompt. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://svelte.dev/docs/svelte/overview) · 32 commands

### Start a project

**Change** · Generate a standalone Svelte TypeScript project. Enter lab and install dependencies. Use the SvelteKit guide for filesystem routing.

```bash
npm create vite@latest lab -- --template svelte-ts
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

**Check** · Trace which dependency introduced svelte before changing an indirect version. Run from the application root after installation.

```bash
npm explain svelte
```

**Check** · Query the registry for the latest tagged release of svelte. Compare with the local version before following release-specific advice.

```bash
npm view svelte version
```

**Check** · Show every resolved copy of svelte. Multiple versions can explain incompatible type definitions or unexpected runtime behavior.

```bash
npm ls svelte
```

**Change** · Ask npm to calculate an install plan. Review proposed additions before making changes to the lockfile.

```bash
npm install --dry-run
```

**Check** · Check where package requests go. A private mirror may lag behind public releases or require separate access.

```bash
npm config get registry
```

### Svelte components

**Check** · Check the installed compiler version before adopting runes syntax.

```bash
node -p "require('svelte/package.json').version"
```

**Change** · Check component markup and TypeScript together. Read accessibility diagnostics alongside type errors.

```bash
npx svelte-check --tsconfig ./tsconfig.json
```

**Change** · Keep the checker active while editing component props. Stop it when the initial error is resolved.

```bash
npx svelte-check --watch
```

### Vite development

**Change** · Start the local development server. Use the printed URL since Vite may choose another port if the default is occupied.

```bash
npx vite
```

**Change** · Reserve a predictable port for browser tests. A conflict exits immediately so tests cannot connect to the wrong app.

```bash
npx vite --port 5174 --strictPort
```

**Change** · Bind the server to IPv4 loopback when a local proxy has trouble resolving localhost.

```bash
npx vite --host 127.0.0.1
```

**Change** · Rebuild the dependency optimization cache after linking a library or changing package versions.

```bash
npx vite --force
```

**Change** · Load staging environment files during development. Treat values exposed to the client as public information.

```bash
npx vite --mode staging
```

**Change** · Print resolved configuration and plugin activity to diagnose missing imports. Review output for local paths before sharing it.

```bash
npx vite --debug
```

### Build and inspect

**Change** · Produce a production bundle. Inspect emitted sizes to spot a large dependency added to the initial route.

```bash
npx vite build
```

**Change** · Rewrite asset URLs for a subdirectory deployment. Configure the client router to use the same prefix.

```bash
npx vite build --base=/docs/
```

**Change** · Map production errors to source lines. Keep source maps private when the original code should remain internal.

```bash
npx vite build --sourcemap
```

**Change** · Write review artifacts into a dedicated folder. Use an empty directory because the build may clear its contents.

```bash
npx vite build --outDir dist-review
```

**Change** · Emit a manifest that maps entry files to hashed assets for a separate backend template.

```bash
npx vite build --manifest
```

**Change** · Serve the last production build locally. Check page reloads and asset URLs before deploying the static files.

```bash
npx vite preview --port 4174
```

### Run the three examples

**Change** · Install only the dependencies for these exercises in the examples directory. Keep this environment separate from application dependencies.

```bash
npm install svelte@5
```

**Change** · Subscribe to a derived store. The subscriber prints 6 and 9 only. See Working examples for file placement and prerequisites.

```bash
node cart.mjs
```

**Change** · Catch accessibility warnings. The first array includes a11y_missing_attribute and the second is empty. See Working examples for file placement and prerequisites.

```bash
node diagnose.mjs
```

**Change** · Compile a runes component. The result is true and the warning count is zero. See Working examples for file placement and prerequisites.

```bash
node compile.mjs
```

## Working examples

Extract Starter ZIP, then open its examples directory in a fresh workspace. These are independent Node.js 24 scripts. Install the packages below in that folder once. The scripts exercise individual framework APIs without requiring a full application build.

Install example dependencies

```bash
npm install svelte@5
```

### 1. Subscribe to a derived store

A derived store turns item count into cost without keeping a second mutable total. The first subscription emits immediately. Unsubscribe before the last write to test cleanup.

Save as cart.mjs and run node cart.mjs.

```javascript
import { writable, derived } from 'svelte/store'
const quantity = writable(2)
const cost = derived(quantity, n => n * 3)
const stop = cost.subscribe(n => console.log(n))
quantity.update(n => n + 1)
stop()
quantity.set(10)
```

> **Expected result** · The subscriber prints 6 and 9 only.

### 2. Catch accessibility warnings

Run the compiler on a component string without generating output. Collect stable warning codes so a test can identify missing alternative text without matching a translated message.

Save as diagnose.mjs and run node diagnose.mjs.

```javascript
import { compile } from 'svelte/compiler'
for (const source of ['<img src="a.png">', '<img src="a.png" alt="Map">']) {
  const result = compile(source, { generate: false })
  console.log(result.warnings.map(w => w.code))
}
```

> **Expected result** · The first array includes a11y_missing_attribute and the second is empty.

### 3. Compile a runes component

Pass a component containing a state rune and event handler to the client compiler. The generated module is intended for a bundler. Checking its length confirms the compiler emitted code.

Save as compile.mjs and run node compile.mjs.

```javascript
import { compile } from 'svelte/compiler'
const source = `<script>let n = $state(0)</script>
<button onclick={() => n++}>{n}</button>`
const result = compile(source, { generate: 'client' })
console.log(result.js.code.length > 0, result.warnings.length)
```

> **Expected result** · The result is true and the warning count is zero.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `$state` | Reactive data |
| `$derived` | Computed expression |
| `$effect` | Browser side effect with optional cleanup |
| `$props` | Read inputs |
| `bind:value` | Synchronize an input |
| `#each` | Render repeated content |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files.

```bash
npm create vite@latest tasks -- --template svelte
cd tasks
npm install
npm run dev
```

### Starter file

Save the following in `src/App.svelte`. The starter ZIP in the page header includes the source, the setup commands and this guide.

A state array is deeply reactive. Changing a checkbox updates the corresponding object and invalidates the derived count. Use a keyed each block so DOM identity follows the task.

```html
<script>
  let tasks = $state([])
  let title = $state('')
  let open = $state(false)
  let pending = $derived(tasks.filter(t => !t.done))
  let next = 1
  function add(event) {
    event.preventDefault()
    if (!title.trim()) return
    tasks.push({id: next++, title: title.trim(), done: false})
    title = ''
  }
</script>
<form onsubmit={add}>
  <label>Task <input bind:value={title} /></label>
  <button>Add</button>
</form>
<label><input type="checkbox" bind:checked={open} /> Open only</label>
<p>{pending.length} remaining</p>
{#each (open ? pending : tasks) as task (task.id)}
  <label><input type="checkbox" bind:checked={task.done} /> {task.title}</label>
{:else}
  <p>No matching tasks</p>
{/each}
```

## Pass a callback
Put this in TaskRow.svelte. A callback prop lets the parent own the state transition.
```html
<script>
  let { task, onToggle } = $props()
</script>
<button onclick={() => onToggle(task.id)}>{task.title}</button>
```

## Compute a summary
Use a derived block when the calculation needs local variables. Avoid writing to its input state.
```js
let percent = $derived.by(() => {
  if (!tasks.length) return 0
  const done = tasks.length - pending.length
  return Math.round(done * 100 / tasks.length)
})
```

## Reuse local markup
Snippets are useful for formatting the same small piece of UI at multiple call sites.
```html
{#snippet badge(count)}
  <strong class:empty={count === 0}>{count}</strong>
{/snippet}
{@render badge(pending.length)}
{@render badge(tasks.length)}
```

## Timers and cleanup
Return the cleanup from the effect. When the component is removed, the timer stops.
```js
let now = $state(Date.now())
$effect(() => {
  const timer = setInterval(() => now = Date.now(), 1000)
  return () => clearInterval(timer)
})
```

## Check the running application

The first render has an empty list. Test the controls in this order before adding persistence.

| Action | Expected result |
| --- | --- |
| Enter three spaces and try to submit | No new row |
| Enter Read and submit | 1 remaining |
| Mark Read complete | 0 remaining |
| Add another task named Read | A separate row with its own completion state |
| Restart the app | Local changes disappear |

### Follow one change

Select Add once. The input is trimmed, a new incomplete record is created, and the field clears. Marking the row complete changes its flag. The count is derived from the remaining incomplete rows. If two rows change together, inspect how row identity is assigned.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| A variable changes silently | Use $state for values displayed by the template. |
| A derived calculation loops | Keep writes in an event handler and make the derived expression read-only. |

## Further reading

- [Svelte documentation](https://svelte.dev/docs/svelte/overview)
- [Compare with SvelteKit](../sveltekit/)
- [Compare with SolidJS](../solidjs/)


## Practice lab

### An earlier request wins a race

Filter a list with a derived value and simulate two searches that return out of order. Track the current query when each request starts. Ignore stale completions and verify that clearing the input also clears any pending error message.

## Svelte reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## $state · $props · Misc · Testing

### $state

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/02-runes/02-%24state.md)

The `$state` rune allows you to create _reactive state_, which means that your UI _reacts_ when it changes.

```svelte
<script>
	let count = $state(0);
</script>

<button onclick={() => count++}>
	clicks: {count}
</button>
```

Unlike other frameworks you may have encountered, there is no API for interacting with state — `count` is just a number, rather than an object or a function, and you can update it like you would update any other variable.

#### Deep state

If `$state` is used with an array or a simple object, the result is a deeply reactive _state proxy_. Proxies allow Svelte to run code when you read or write properties, including via methods like `array.push(...)`, triggering granular updates.

If you push a new object to the array, it will also be proxified:

```js
let todos = [{ done: false, text: 'add more todos' }];
// ---cut---
todos.push({
	done: false,
	text: 'eat lunch'
});
```

When you update properties of proxies, the original object is _not_ mutated. If you need to use your own proxy handlers in a state proxy, you should wrap the object _after_ wrapping it in `$state`.

Note that if you destructure a reactive value, the references are not reactive — as in normal JavaScript, they are evaluated at the point of destructuring:

```js
let todos = [{ done: false, text: 'add more todos' }];
// ---cut---
let { done, text } = todos[0];

// this will not affect the value of `done`
todos[0].done = !todos[0].done;
```

#### Classes

Class instances are not proxied. Instead, you can use `$state` in class fields (whether public or private), or as the first assignment to a property immediately inside the `constructor`:

The compiler transforms `done` and `text` into `get`/`set` methods on the class prototype referencing private fields. This means the properties are not enumerable.

#### Built-in classes

Svelte provides reactive implementations of built-in classes like `Set`, `Map`, `Date` and `URL` that can be imported from `svelte/reactivity`.

#### $state.deep

`$state.deep` is available since Svelte 5.63.

In a declaration, `$state.deep` behaves exactly like `$state`. You can also use it anywhere an expression is allowed, for example to return a deeply reactive proxy from a function:

```js
function createTodo() {
	return $state.deep({ done: false, text: '' });
}
```

#### $state.raw

In cases where you don't want objects and arrays to be deeply reactive you can use `$state.raw`.

State declared with `$state.raw` cannot be mutated; it can only be _reassigned_. In other words, rather than assigning to a property of an object, or using an array method like `push`, replace the object or array altogether if you'd like to update it:

```js
let person = $state.raw({
	name: 'Heraclitus',
	age: 49
});

// this will have no effect
person.age += 1;

// this will work, because we're creating a new person
person = {
	name: 'Heraclitus',
	age: 50
};
```

This can improve performance with large arrays and objects that you weren't planning to mutate anyway, since it avoids the cost of making them reactive. Note that raw state can _contain_ reactive state (for example, a raw array of reactive objects).

As with `$state`, you can declare class fields using `$state.raw`.

#### $state.snapshot

This is handy when you want to pass some state to an external library or API that doesn't expect a proxy, such as `structuredClone`.

If a value has a `toJSON` method, the snapshot will clone the value returned from `toJSON` instead of the original object.

#### $state.eager

When state changes, it may not be reflected in the UI immediately if it is used by an `await` expression, because updates are synchronized.

In some cases, you may want to update the UI as soon as the state changes. For example, you might want to update a navigation bar when the user clicks on a link, so that they get visual feedback while waiting for the new page to load. To do this, use `$state.eager(value)`:

```svelte
<nav>
	<a href="/" aria-current={$state.eager(pathname) === '/' ? 'page' : null}>home</a>
	<a href="/about" aria-current={$state.eager(pathname) === '/about' ? 'page' : null}>about</a>
</nav>
```

Use this feature sparingly, and only to provide feedback in response to user action — in general, allowing Svelte to coordinate updates will provide a better user experience.

#### Passing state across modules

You can see the code Svelte generates by clicking the 'JS Output' tab in the playground.

### $props

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/02-runes/05-%24props.md)

The inputs to a component are referred to as _props_, which is short for _properties_. You pass props to components just like you pass attributes to elements:

```svelte
<!--- file: App.svelte --->
<script>
	import MyComponent from './MyComponent.svelte';
</script>

<MyComponent adjective="cool" />
```

#### Fallback values

Destructuring allows us to declare fallback values, which are used if the parent component does not set a given prop (or the value is `undefined`):

```js
let { adjective = 'happy' } = $props();
```

Fallback values are not turned into reactive state proxies (see Updating props for more info)

#### Renaming props

We can also use the destructuring assignment to rename props, which is necessary if they're invalid identifiers, or a JavaScript keyword like `super`:

```js
let { super: trouper = 'lights are gonna find me' } = $props();
```

#### Rest props

Finally, we can use a _rest property_ to get, well, the rest of the props:

```js
let { a, b, c, ...others } = $props();
```

#### Updating props

References to a prop inside a component update when the prop itself updates — when `count` changes in `App.svelte`, it will also change inside `Child.svelte`. But the child component is able to temporarily override the prop value, which can be useful for unsaved ephemeral state:

```svelte
<!--- file: App.svelte --->
<script>
	import Child from './Child.svelte';

	let count = $state(0);
</script>

<button onclick={() => (count += 1)}>
	clicks (parent): {count}
</button>

<Child {count} />
```

While you can temporarily _reassign_ props, you should not _mutate_ props unless they are bindable.

If the prop is a regular object, the mutation will have no effect:

```svelte
<!--- file: Child.svelte --->
<script>
	let { object } = $props();
</script>

<button onclick={() => {
	// has no effect
	object.count += 1
}}>
	clicks: {object.count}
</button>
```

If the prop is a reactive state proxy, however, then mutations _will_ have an effect but you will see an `ownership_invalid_mutation` warning, because the component is mutating state that does not 'belong' to it:

```svelte
<!--- file: App.svelte --->
<script>
	import Child from './Child.svelte';

	let object = $state({count: 0});
</script>

<Child {object} />
```

The fallback value of a prop not declared with `$bindable` is left untouched — it is not turned into a reactive state proxy — meaning mutations will not cause updates:

```svelte
<!--- file: App.svelte --->
<script>
	import Child from './Child.svelte';
</script>

<Child />
```

In summary: don't mutate props. Either use callback props to communicate changes, or — if parent and child should share the same object — use the `$bindable` rune.

#### Type safety

Interfaces for native DOM elements are provided in the `svelte/elements` module (see Typing wrapper components)

If your component exposes snippet props like `children`, these should be typed using the `Snippet` interface imported from `'svelte'` — see Typing snippets for examples.

Adding types is recommended, as it ensures that people using your component can easily discover which props they should provide.

#### $props.id()

This rune, added in version 5.20.0, generates an ID that is unique to the current component instance. When hydrating a server-rendered component, the value will be consistent between server and client.

This is useful for linking elements via attributes like `for` and `aria-labelledby`.

### Misc · Testing

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/07-misc/02-testing.md)

#### Testing

Testing helps you write and maintain your code and guard against regressions. Testing frameworks help you with that, allowing you to describe assertions or expectations about how your code should behave. Svelte is unopinionated about which testing framework you use — you can write unit tests, integration tests, and end-to-end tests using solutions like Vitest, Jasmine, Cypress and Playwright.

#### Unit and component tests with Vitest

Unit tests allow you to test small isolated parts of your code. Integration tests allow you to test parts of your application to see if they work together. If you're using Vite (including via SvelteKit), we recommend using Vitest. You can use the Svelte CLI to setup Vitest either during project creation or later on.

To setup Vitest manually, first install it:

```sh
npm install -D vitest
```

If loading the browser version of all your packages is undesirable, because (for example) you also test backend libraries, you may need to resort to an alias configuration

#### Component testing

It is possible to test your components in isolation, which allows you to render them in a browser (real or simulated), simulate behavior, and make assertions, without spinning up your whole app.

Before writing component tests, think about whether you actually need to test the component, or if it's more about the logic _inside_ the component. If so, consider extracting out that logic to test it in isolation, without the overhead of a component.

To get started, install jsdom (a library that shims DOM APIs):

```sh
npm install -D jsdom
```

While the process is very straightforward, it is also low level and somewhat brittle, as the precise structure of your component may change frequently. Tools like @testing-library/svelte can help streamline your tests. The above test could be rewritten like this:

```js
// @errors: 2339
/// file: component.test.js
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import Component from './Component.svelte';

test('Component', async () => {
	const user = userEvent.setup();
	render(Component);

	const button = screen.getByRole('button');
	expect(button).toHaveTextContent(0);

	await user.click(button);
	expect(button).toHaveTextContent(1);
});
```

When writing component tests that involve two-way bindings, context or snippet props, it's best to create a wrapper component for your specific test and interact with that. `@testing-library/svelte` contains some examples.

#### Component tests with Storybook

Storybook is a tool for developing and documenting UI components, and it can also be used to test your components. They're run with Vitest's browser mode, which renders your components in a real browser for the most realistic testing environment.

#### End-to-end tests with Playwright

E2E (short for 'end to end') tests allow you to test your full application through the eyes of the user. This section uses Playwright as an example, but you can also use other solutions like Cypress or NightwatchJS.

You can use the Svelte CLI to setup Playwright either during project creation or later on. You can also set it up with `npm init playwright`. Additionally, you may also want to install an IDE plugin such as the VS Code extension to be able to execute tests from inside your IDE.

If you've run `npm init playwright` or are not using Vite, you may need to adjust the Playwright config to tell Playwright what to do before running the tests — mainly starting your application at a certain port. For example:

```js
/// file: playwright.config.js
const config = {
	webServer: {
		command: 'npm run build && npm run preview',
		port: 4173
	},
	testDir: 'tests',
	testMatch: /(.+\.)?(test|spec)\.[jt]s/
};

export default config;
```

You can now start writing tests. These are totally unaware of Svelte as a framework, so you mainly interact with the DOM and write assertions.

```js
// @errors: 2307 7031
/// file: tests/hello-world.spec.js
import { expect, test } from '@playwright/test';

test('home page has expected h1', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('h1')).toBeVisible();
});
```

## $effect · $derived · Stores

### $effect

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/02-runes/04-%24effect.md)

Effects are functions that run when state updates, and can be used for things like calling third-party libraries, drawing on  elements, or making network requests. They only run in the browser, not during server-side rendering.

Generally speaking, you should _not_ update state inside effects, as it will make code more convoluted and will often lead to never-ending update cycles. If you find yourself doing so, see when not to use `$effect` to learn about alternative approaches.

You can create an effect with the `$effect` rune (demo):

```svelte
<script>
	let size = $state(50);
	let color = $state('#ff3e00');

	let canvas;

	$effect(() => {
		const context = canvas.getContext('2d');
		context.clearRect(0, 0, canvas.width, canvas.height);

		// this will re-run whenever `color` or `size` change
		context.fillStyle = color;
		context.fillRect(0, 0, size, size);
	});
</script>

<canvas bind:this={canvas} width="100" height="100"></canvas>
```

When Svelte runs an effect function, it tracks which pieces of state (and derived state) are accessed (unless accessed inside `untrack`), and re-runs the function when that state later changes.

If you're having difficulty understanding why your `$effect` is rerunning or is not running see understanding dependencies. Effects are triggered differently than the `$:` blocks you may be used to if coming from Svelte 4.

#### Understanding lifecycle

Your effects run after the component has been mounted to the DOM, and in a microtask after state changes. Re-runs are batched (i.e. changing `color` and `size` in the same moment won't cause two separate runs), and happen after any DOM updates have been applied.

You can use `$effect` anywhere, not just at the top level of a component, as long as it is called while a parent effect is running.

Svelte uses effects internally to represent logic and expressions in your template — this is how `hello {name}!` updates when `name` changes.

When the teardown function runs, the state change that _caused_ the effect to re-run is momentarily reverted, so that the value is consistent between the effect and the teardown. To see the latest value regardless, use `$state.eager`:

```svelte
<!--- file: App.svelte --->
<script>
	let count = $state(1);

	$effect(() => {
		console.log('value in effect:', count);

		return () => {
			// changing `count` from 1 to 2 causes the effect
			// to re-run, but inside here `count` is still `1`
			console.log('value in teardown:', count);
			// to see the latest value, wrap it in $state.eager
			console.log('latest value:', $state.eager(count));
		};
	});
</script>

<button onclick={() => count += 1}>{count}</button>
```

Teardown functions also run when the effect is destroyed, which happens when its parent is destroyed (for example, a component is unmounted) or the parent effect re-runs.

#### Understanding dependencies

`$effect` automatically picks up any reactive values (`$state`, `$derived`, `$props`) that are _synchronously_ read inside its function body (including indirectly, via function calls) and registers them as dependencies. When those dependencies change, the `$effect` schedules a re-run.

If `$state` and `$derived` are used directly inside the `$effect` (for example, during creation of a reactive class), those values will _not_ be treated as dependencies.

Values that are read _asynchronously_ — after an `await` or inside a `setTimeout`, for example — will not be tracked. Here, the canvas will be repainted when `color` changes, but not when `size` changes (demo):

```ts
// @filename: index.ts
declare let canvas: {
	width: number;
	height: number;
	getContext(type: '2d', options?: CanvasRenderingContext2DSettings): CanvasRenderingContext2D;
};
declare let color: string;
declare let size: number;

// ---cut---
$effect(() => {
	const context = canvas.getContext('2d');
	context.clearRect(0, 0, canvas.width, canvas.height);

	// this will re-run whenever `color` changes...
	context.fillStyle = color;

	setTimeout(() => {
		// ...but not when `size` changes
		context.fillRect(0, 0, size, size);
	}, 0);
});
```

An effect only reruns when the object it reads changes, not when a property inside it changes. (If you want to observe changes _inside_ an object at dev time, you can use `$inspect`.)

An effect only depends on the values that it read the last time it ran. This has interesting implications for effects that have conditional code.

For instance, if `condition` is `true` in the code snippet below, the code inside the `if` block will run and `color` will be evaluated. This means that changes to either `condition` or `color` will cause the effect to re-run.

Conversely, if `condition` is `false`, `color` will not be evaluated, and the effect will _only_ re-run again when `condition` changes.

#### $effect.pre

`$effect.pre` runs before DOM updates that are scheduled after it, not before every DOM mutation in the flush - DOM of parent components may already be updated. When using await expressions, block updates like ` ` and ` ` in the same component also run before `$effect.pre`.

Apart from the timing, `$effect.pre` works exactly like `$effect`.

#### $effect.tracking

The `$effect.tracking` rune is an advanced feature that tells you whether or not the code is running inside a tracking context, such as an effect or inside your template:

```svelte
<!--- file: App.svelte --->
<script>
	console.log('in component setup:', $effect.tracking()); // false

	$effect(() => {
		console.log('in effect:', $effect.tracking()); // true
	});
</script>

<p>in template: {$effect.tracking()}</p> <!-- true -->
```

It is used to implement abstractions like `createSubscriber`, which will create listeners to update reactive values but _only_ if those values are being tracked (rather than, for example, read inside an event handler).

#### $effect.root

The `$effect.root` rune is an advanced feature that creates a non-tracked scope that doesn't auto-cleanup. This is useful for nested effects that you want to manually control. This rune also allows for the creation of effects outside of the component initialisation phase.

#### When not to use $effect

For things that are more complicated than a simple expression like `count * 2`, you can also use `$derived.by`.

If you're using an effect because you want to be able to reassign the derived value (to build an optimistic UI, for example) note that deriveds can be directly overridden as of Svelte 5.25.

If you absolutely have to update `$state` within an effect and run into an infinite loop because you read and write to the same `$state`, use untrack.

### $derived

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/02-runes/03-%24derived.md)

Derived state is declared with the `$derived` rune:

```svelte
<script>
	let count = $state(0);
	let doubled = $derived(count * 2);
</script>

<button onclick={() => count++}>
	{doubled}
</button>

<p>{count} doubled is {doubled}</p>
```

The expression inside `$derived(...)` should be free of side-effects. Svelte will disallow state changes (e.g. `count++`) inside derived expressions.

As with `$state`, you can mark class fields as `$derived`.

Code in Svelte components is only executed once at creation. Without the `$derived` rune, `doubled` would maintain its original value even when `count` changes.

#### $derived.by

Sometimes you need to create complex derivations that don't fit inside a short expression. In these cases, you can use `$derived.by` which accepts a function as its argument.

```svelte
<script>
	let numbers = $state([1, 2, 3]);
	let total = $derived.by(() => {
		let total = 0;
		for (const n of numbers) {
			total += n;
		}
		return total;
	});
</script>

<button onclick={() => numbers.push(numbers.length + 1)}>
	{numbers.join(' + ')} = {total}
</button>
```

In essence, `$derived(expression)` is equivalent to `$derived.by(() =&gt; expression)`.

#### Understanding dependencies

Anything read synchronously inside the `$derived` expression (or `$derived.by` function body) is considered a _dependency_ of the derived state. When the state changes, the derived will be marked as _dirty_ and recalculated when it is next read.

To exempt a piece of state from being treated as a dependency, use `untrack`.

#### Overriding derived values

Derived expressions are recalculated when their dependencies change, but you can temporarily override their values by reassigning them (unless they are declared with `const`). This can be useful for things like _optimistic UI_, where a value is derived from the 'source of truth' (such as data from your server) but you'd like to show immediate feedback to the user:

```svelte
<script>
	let { post, like } = $props();

	let likes = $derived(post.likes);

	async function onclick() {
		// increment the `likes` count immediately...
		likes += 1;

		// and tell the server, which will eventually update `post`
		try {
			await like();
		} catch {
			// failed! roll back the change
			likes -= 1;
		}
	}
</script>

<button {onclick}>🧡 {likes}</button>
```

Prior to Svelte 5.25, deriveds were read-only.

#### $derived.deep

`$derived.deep` is available since Svelte 5.63.

Like `$derived`, `$derived.deep` can only be used in a declaration. It turns arrays and simple objects into deeply reactive proxies, both when the expression is evaluated and when you override the derived value:

```js
let user = $state('Ada');
let draft = $derived.deep({ name: user });

draft = { name: 'Grace' };
draft.name = 'Grace Hopper'; // still reactive
```

#### Update propagation

Svelte uses something called _push-pull reactivity_ — when state is updated, everything that depends on the state (whether directly or indirectly) is immediately notified of the change (the 'push'), but derived values are not re-evaluated until they are actually read (the 'pull').

If the new value of a derived is referentially identical to its previous value, downstream updates will be skipped. In other words, Svelte will only update the text inside the button when `large` changes, not when `count` changes, even though `large` depends on `count`:

```svelte
<script>
	let count = $state(0);
	let large = $derived(count > 10);
</script>

<button onclick={() => count++}>
	{large}
</button>
```

### Stores

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/06-runtime/01-stores.md)

A _store_ is an object that allows reactive access to a value via a simple _store contract_. The `svelte/store` module contains minimal store implementations which fulfil this contract.

Any time you have a reference to a store, you can access its value inside a component by prefixing it with the `$` character. This causes Svelte to declare the prefixed variable, subscribe to the store at component initialisation and unsubscribe when appropriate.

Assignments to `$`-prefixed variables require that the variable be a writable store, and will result in a call to the store's `.set` method.

Note that the store must be declared at the top level of the component — not inside an `if` block or a function, for example.

Local variables (that do not represent store values) must _not_ have a `$` prefix.

```svelte
<script>
	import { writable } from 'svelte/store';

	const count = writable(0);
	console.log($count); // logs 0

	count.set(1);
	console.log($count); // logs 1

	$count = 2;
	console.log($count); // logs 2
</script>
```

#### When to use stores

Prior to Svelte 5, stores were the go-to solution for creating cross-component reactive states or extracting logic. With runes, these use cases have greatly diminished.

when extracting logic, it's better to take advantage of runes' universal reactivity: You can use runes outside the top level of components and even place them into JavaScript or TypeScript files (using a `.svelte.js` or `.svelte.ts` file ending)

when creating shared state, you can create a `$state` object containing the values you need and then manipulate said state

when running a side effect in response to state changes, you can use `$effect` instead of subscribing to a store, as long as it's called while a parent effect is running (for example, during component initialisation)

Stores are still a good solution when you have complex asynchronous data streams or it's important to have more manual control over updating values or listening to changes. If you're familiar with RxJs and want to reuse that knowledge, the `$` also comes in handy for you.

#### Granularity of stores

Stores notify subscribers about their entire value. Unlike a deeply reactive `$state` proxy, a plain object held in a store does not track individual property reads. An `$effect` that reads `$user.name` therefore also re-runs when the store is updated because another property, such as `age`, changed.

If an effect should only react to a particular value, select that value with `$derived`:

```svelte
<!--- file: App.svelte --->
<script>
	import { writable } from 'svelte/store';

	const user = writable({ name: 'Ada', age: 36 });
	let name = $derived($user.name);

	$effect(() => {
		// Re-runs when either name or age changes
		console.log('Store updated:', $user.name);
	});

	$effect(() => {
		// Re-runs only when name changes
		console.log('Name changed:', name);
	});
</script>

<button onclick={() => ($user.age += 1)}>Increase age</button>
<button onclick={() => ($user.name += '!')}>Change name</button>
```

#### svelte/store

The `svelte/store` module contains a minimal store implementation which fulfil the store contract. It provides methods for creating stores that you can update from the outside, stores you can only update from the inside, and for combining and deriving stores.

#### writable

Function that creates a store which has values that can be set from 'outside' components. It gets created as an object with additional `set` and `update` methods.

`set` is a method that takes one argument which is the value to be set. The store value gets set to the value of the argument if the store value is not already equal to it.

`update` is a method that takes one argument which is a callback. The callback takes the existing store value as its argument and returns the new value to be set to the store.

```js
/// file: store.js
import { writable } from 'svelte/store';

const count = writable(0);

count.subscribe((value) => {
	console.log(value);
}); // logs '0'

count.set(1); // logs '1'

count.update((n) => n + 1); // logs '2'
```

The optional second argument is a `start` function. It runs when the first subscriber subscribes, so you can use it to start a timer or attach a shared listener only while the store is in use. It receives the store's `set` and `update` functions. If it returns a cleanup function, that function runs when the last subscriber unsubscribes. A later subscriber starts the cycle again.

```js
/// file: store.js
import { writable } from 'svelte/store';

const count = writable(0, () => {
	console.log('got a subscriber');
	return () => console.log('no more subscribers');
});

count.set(1); // updates the value without notifying any subscribers

const unsubscribe = count.subscribe((value) => {
	console.log(value);
}); // logs 'got a subscriber', then '1'

unsubscribe(); // logs 'no more subscribers'
```

Note that the value of a `writable` is lost when it is destroyed, for example when the page is refreshed. However, you can write your own logic to sync the value to for example the `localStorage`.

#### readable

Creates a store whose value cannot be set from 'outside', the first argument is the store's initial value, and the second argument to `readable` is the same as the second argument to `writable`.

```ts
import { readable } from 'svelte/store';

const time = readable(new Date(), (set) => {
	set(new Date());

	const interval = setInterval(() => {
		set(new Date());
	}, 1000);

	return () => clearInterval(interval);
});

const ticktock = readable('tick', (set, update) => {
	const interval = setInterval(() => {
		update((sound) => (sound === 'tick' ? 'tock' : 'tick'));
	}, 1000);

	return () => clearInterval(interval);
});
```

#### derived

Derives a store from one or more other stores. The callback runs initially when the first subscriber subscribes and then whenever the store dependencies change.

In the simplest version, `derived` takes a single store, and the callback returns a derived value.

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const a: Writable<number>;
}

export {};

// @filename: index.ts
// ---cut---
import { derived } from 'svelte/store';

const doubled = derived(a, ($a) => $a * 2);
```

The callback can set a value asynchronously by accepting a second argument, `set`, and an optional third argument, `update`, calling either or both of them when appropriate.

In this case, you can also pass a third argument to `derived` — the initial value of the derived store before `set` or `update` is first called. If no initial value is specified, the store's initial value will be `undefined`.

In both cases, an array of arguments can be passed as the first argument instead of a single store.

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const a: Writable<number>;
	const b: Writable<number>;
}

export {};

// @filename: index.ts

// ---cut---
import { derived } from 'svelte/store';

const summed = derived([a, b], ([$a, $b]) => $a + $b);

const delayed = derived([a, b], ([$a, $b], set) => {
	setTimeout(() => set($a + $b), 1000);
});
```

#### readonly

This simple helper function makes a store readonly. You can still subscribe to the changes from the original one using this new readable store.

```js
import { readonly, writable } from 'svelte/store';

const writableStore = writable(1);
const readableStore = readonly(writableStore);

readableStore.subscribe(console.log);

writableStore.set(2); // console: 2
// @errors: 2339
readableStore.set(2); // ERROR
```

#### get

Generally, you should read the value of a store by subscribing to it and using the value as it changes over time. Occasionally, you may need to retrieve the value of a store to which you're not subscribed. `get` allows you to do so.

This works by creating a subscription, reading the value, then unsubscribing. It's therefore not recommended in hot code paths.

#### Store contract

A store must contain a `.subscribe` method, which must accept as its argument a subscription function. This subscription function must be immediately and synchronously called with the store's current value upon calling `.subscribe`. All of a store's active subscription functions must later be synchronously called whenever the store's value changes.

The `.subscribe` method must return an unsubscribe function. Calling an unsubscribe function must stop its subscription, and its corresponding subscription function must not be called again by the store.

A store may _optionally_ contain a `.set` method, which must accept as its argument a new value for the store, and which synchronously calls all of the store's active subscription functions. Such a store is called a _writable store_.

For interoperability with RxJS Observables, the `.subscribe` method is also allowed to return an object with an `.unsubscribe` method, rather than return the unsubscription function directly. Note however that unless `.subscribe` synchronously calls the subscription (which is not required by the Observable spec), Svelte will see the value of the store as `undefined` until it does.

## $bindable · Context · Typescript

### $bindable

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/02-runes/06-%24bindable.md)

Ordinarily, props go one way, from parent to child. This makes it easy to understand how data flows around your app.

In Svelte, component props can be _bound_, which means that data can also flow _up_ from child to parent. This isn't something you should do often — overuse can make your data flow unpredictable and your components harder to maintain — but it can simplify your code if used sparingly and carefully.

It also means that a state proxy can be _mutated_ in the child.

Mutation is also possible with normal props, but is strongly discouraged — Svelte will warn you if it detects that a component is mutating state it does not 'own'.

To mark a prop as bindable, we use the `$bindable` rune:

```svelte
/// file: FancyInput.svelte
<script>
	let { value = $bindable(), ...props } = $props();
</script>

<input bind:value={value} {...props} />

<style>
	input {
		font-family: 'Comic Sans MS';
		color: deeppink;
	}
</style>
```

Now, a component that uses  can add the bind: directive (demo):

```svelte
/// file: App.svelte
<script>
	import FancyInput from './FancyInput.svelte';

	let message = $state('hello');
</script>

<FancyInput bind:value={message} />
<p>{message}</p>
```

The parent component doesn't _have_ to use `bind:` — it can just pass a normal prop. Some parents don't want to listen to what their children have to say.

In this case, you can specify a fallback value for when no prop is passed at all:

```js
/// file: FancyInput.svelte
let { value = $bindable('fallback'), ...props } = $props();
```

When a bindable prop has a fallback value, the parent must pass a value other than `undefined` if it uses `bind:`. This avoids ambiguity about which value should apply, since the parent and child should share the same value for a binding.

### Context

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/06-runtime/02-context.md)

Context allows components to access values owned by parent components without passing them down as props (potentially through many layers of intermediate components, known as 'prop-drilling').

By creating a `[get, set, has]` triplet of functions with `createContext`, you can set the context in a parent component and get it in a child component:

```svelte
<!--- file: App.svelte --->
<script>
	import Parent from './Parent.svelte';
	import Child from './Child.svelte';
</script>

<Parent>
	<Child />
</Parent>
```

`createContext` was added in version 5.40. If you are using an earlier version of Svelte, you must use `setContext` and `getContext` instead.

This is particularly useful when `Parent.svelte` is not directly aware of `Child.svelte`, but instead renders it as part of a `children` snippet as shown above.

#### setContext and getContext

The key (`'my-context'`, in the example above) and the context itself can be any JavaScript value.

`createContext` is preferred since it provides better type safety and makes it unnecessary to use keys.

In addition to `setContext` and `getContext`, Svelte exposes `hasContext` and `getAllContexts` functions.

#### Using context with state

Svelte will warn you if you get it wrong.

Similarly, to pass primitive values through context, use functions as described in Passing state into functions.

#### Mounting components with context

To mount a component with specific context, create a wrapper component that sets the context before rendering the component. This is useful for component tests, or any other scenario that needs to provide context through `mount`. As of version 5.49, you can do this sort of thing:

```js
import { mount, unmount } from 'svelte';
import { expect, test } from 'vitest';
import { setUserContext } from './context';
import MyComponent from './MyComponent.svelte';

test('MyComponent', () => {
	function Wrapper(...args) {
		setUserContext({ name: 'Bob' });
		return MyComponent(...args);
	}

	const component = mount(Wrapper, {
		target: document.body
	});

	expect(document.body.innerHTML).toBe('<h1>Hello Bob!</h1>');

	unmount(component);
});
```

This approach also works with `hydrate` and `render`.

The context set by the wrapper only applies to that mounted component tree. Each call to `mount`, `hydrate` or `render` creates a separate wrapper instance, so the context does not leak into other mounted components.

### Typescript

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/07-misc/03-typescript.md)

You can use TypeScript within Svelte components. IDE extensions like the Svelte VS Code extension will help you catch errors right in your editor, and `svelte-check` does the same on the command line, which you can integrate into your CI.

To use TypeScript inside your Svelte components, add `lang="ts"` to your `script` tags:

```svelte
<script lang="ts">
	let name: string = 'world';

	function greet(name: string) {
		alert(`Hello, ${name}!`);
	}
</script>

<button onclick={(e: Event) => greet(e.target.innerText)}>
	{name as string}
</button>
```

using `private`, `protected` or `public` modifiers in constructor functions together with initializers

using features that are not yet part of the ECMAScript standard (i.e. not level 4 in the TC39 process) and therefore not implemented yet within Acorn, the parser we use for parsing JavaScript

If you want to use one of these features, you need to setup up a `script` preprocessor.

#### Preprocessor setup

To use non-type-only TypeScript features within Svelte components, you need to add a preprocessor that will turn TypeScript into JavaScript.

#### Using Vite

If you're using SvelteKit, or Vite _without_ SvelteKit, you can use `vitePreprocess` from `@sveltejs/vite-plugin-svelte` in your config file:

```ts
/// file: svelte.config.js
// @noErrors
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const config = {
	// Note the additional `{ script: true }`
	preprocess: vitePreprocess({ script: true })
};

export default config;
```

#### Using other build tools

If you're using tools like Rollup (via rollup-plugin-svelte) or Webpack (via svelte-loader) instead, install `typescript` and `svelte-preprocess` and add the preprocessor to the plugin config. See the respective plugin READMEs for more info.

If you're starting a new project, we recommend using SvelteKit or Vite instead

#### tsconfig.json settings

When using TypeScript, make sure your `tsconfig.json` is setup correctly.

Use a `target` of at least `ES2015` so classes are not compiled to functions

Set `verbatimModuleSyntax` to `true` so that imports are left as-is

Set `isolatedModules` to `true` so that each file is looked at in isolation. TypeScript has a few features which require cross-file analysis and compilation, which the Svelte compiler and tooling like Vite don't do.

#### Typing $props

Type `$props` just like a regular object with certain properties.

#### Generic $props

The content of `generics` is what you would put between the `&lt;...&gt;` tags of a generic function. In other words, you can use multiple generics, `extends` and fallback types.

#### Typing wrapper components

In case you're writing a component that wraps a native element, you may want to expose all the attributes of the underlying element to the user. In that case, use (or extend from) one of the interfaces provided by `svelte/elements`. Here's an example for a `Button` component:

```svelte
<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';

	let { children, ...rest }: HTMLButtonAttributes = $props();
</script>

<button {...rest}>
	{@render children?.()}
</button>
```

Not all elements have a dedicated type definition. For those without one, use `SvelteHTMLElements`:

```svelte
<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	let { children, ...rest }: SvelteHTMLElements['div'] = $props();
</script>

<div {...rest}>
	{@render children?.()}
</div>
```

#### Typing $state

You can type `$state` like any other variable.

```ts
let count: number = $state(0);
```

If you don't give `$state` an initial value, part of its types will be `undefined`.

```ts
// @noErrors
// Error: Type 'number | undefined' is not assignable to type 'number'
let count: number = $state();
```

You can pass the type directly as a generic parameter to safely handle this. TypeScript will infer the variable as `number | undefined`.

```ts
let count = $state<number>();
```

If you know that the variable _will_ be defined before you first use it, use an `as` casting. This is especially useful in the context of classes:

```ts
class Counter {
	count = $state() as number;
	constructor(initial: number) {
		this.count = initial;
	}
}
```

#### The Component type

Svelte components are of type `Component`. You can use it and its related types to express a variety of constraints.

In Svelte 4, components were of type `SvelteComponent`

To extract the properties from a component, use `ComponentProps`.

Use `typeof MyComponent` for the type of a Svelte 5 component. To type the exports available through `bind:this`, use `ReturnType`. This works for dynamic components passed as props.

The example initializes the binding to `null`. Svelte assigns the instance when the component mounts and clears the binding to `null` when it unmounts.

In Svelte 4, an imported component was a class, so `MyComponent` itself was its instance type.

#### Enhancing built-in DOM types

Svelte provides a best effort of all the HTML DOM types that exist. Sometimes you may want to use experimental attributes or custom events coming from an action. In these cases, TypeScript will throw a type error, saying that it does not know these types. If it's a non-experimental standard attribute/event, this may very well be a missing typing from our HTML typings. In that case, you are welcome to open an issue and/or a PR fixing it.

Then make sure that the `d.ts` file is referenced in your `tsconfig.json`. If it reads something like `"include": ["src//*"]` and your `d.ts` file is inside `src`, it should work. You may need to reload for the changes to take effect.

## If · Key · Use

### If

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/03-template-syntax/02-if.md)

Content that is conditionally rendered can be wrapped in an if block.

Additional conditions can be added with ` `, optionally ending in an ` ` clause.

(Blocks don't have to wrap elements, they can also wrap text within elements.)

### Key

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/03-template-syntax/04-key.md)

### Use

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/03-template-syntax/13-use.md)

Actions are deprecated in favour of attachments, available since Svelte 5.29. You can convert existing actions to attachments with `fromAction`.

Actions are functions that are called when an element is mounted. They are added with the `use:` directive, and will typically use an `$effect` so that they can reset any state when the element is unmounted:

```svelte
<!--- file: App.svelte --->
<script>
	/** @type {import('svelte/action').Action} */
	function myaction(node) {
		// the node has been mounted in the DOM

		$effect(() => {
			// setup goes here

			return () => {
				// teardown goes here
			};
		});
	}
</script>

<div use:myaction>...</div>
```

The action is only called once (but not during server-side rendering) — it will _not_ run again if the argument changes.

Prior to the `$effect` rune, actions could return an object with `update` and `destroy` methods, where `update` would be called with the latest value of the argument if it changed. Using effects is preferred.

## Each · Bind · Introduction · Overview

### Each

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/03-template-syntax/03-each.md)

Iterating over values can be done with an each block. The values in question can be arrays, array-like objects (i.e. anything with a `length` property), or iterables like `Map` and `Set`. (Internally, they are converted to arrays with `Array.from`.)

If the value is `null` or `undefined`, it is treated the same as an empty array (which will cause else blocks to be rendered, where applicable).

#### Keyed each blocks

If a _key_ expression is provided — which must uniquely identify each list item — Svelte will use it to intelligently update the list when data changes by inserting, moving and deleting items, rather than adding or removing items at the end and updating the state in the middle.

The key can be any object, but strings and numbers are recommended since they allow identity to persist when the objects themselves change.

You can freely use destructuring and rest patterns in each blocks.

#### Else blocks

An each block can also have an ` ` clause, which is rendered if the list is empty.

### Bind

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/03-template-syntax/12-bind.md)

Data ordinarily flows down, from parent to child. The `bind:` directive allows data to flow the other way, from child to parent.

The general syntax is `bind:property={expression}`, where `expression` is an _lvalue_ (i.e. a variable or an object property). When the expression is an identifier with the same name as the property, we can omit the expression — in other words these are equivalent:

```svelte
<input bind:value={value} />
<input bind:value />
```

Svelte creates an event listener that updates the bound value. If an element already has a listener for the same event, that listener will be fired before the bound value is updated.

Most bindings are _two-way_, meaning that changes to the value will affect the element and vice versa. A few bindings are _readonly_, meaning that changing their value will have no effect on the element.

#### Function bindings

You can also use `bind:property={get, set}`, where `get` and `set` are functions, allowing you to perform validation and transformation:

```svelte
<input bind:value={
	() => value,
	(v) => value = v.toLowerCase()}
/>
```

`bind:group` doesn’t support function bindings. Svelte uses the binding expression to determine which inputs belong to the same group. Bind to a variable or an object property instead. If you need custom logic, use a property with a getter and setter, as in `bind:group={selection.value}`.

In the case of readonly bindings like dimension bindings, the `get` value should be `null`:

```svelte
<div
	bind:clientWidth={null, redraw}
	bind:clientHeight={null, redraw}
>...</div>
```

Function bindings are available in Svelte 5.9.0 and newer.

A bind:value directive on an  element binds the input's value property:

```svelte
<script>
	let message = $state('hello');
</script>

<input bind:value={message} />
<p>{message}</p>
```

In the case of a numeric input (`type="number"` or `type="range"`), the value will be coerced to a number:

```svelte
<!--- file: App.svelte --->
<script>
	let a = $state(1);
	let b = $state(2);
</script>

<label>
	<input type="number" bind:value={a} min="0" max="10" />
	<input type="range" bind:value={a} min="0" max="10" />
</label>

<label>
	<input type="number" bind:value={b} min="0" max="10" />
	<input type="range" bind:value={b} min="0" max="10" />
</label>

<p>{a} + {b} = {a + b}</p>
```

Clearing a `type="number"` input sets the bound value to `null`, as does entering an incomplete number that the browser reports as an empty value. An initially `undefined` binding remains `undefined` on mount if the input has no initial value.

Since 5.6.0, if an  has a defaultValue and is part of a form, it will revert to that value instead of the empty string when the form is reset. Note that for the initial render the value of the binding takes precedence unless it is null or undefined.

```svelte
<script>
	let value = $state('');
</script>

<form>
	<input bind:value defaultValue="not the empty string">
	<input type="reset" value="Reset">
</form>
```

Use reset buttons sparingly, and ensure that users won't accidentally click them while trying to submit the form.

Checkbox inputs can be bound with `bind:checked`:

```svelte
<label>
	<input type="checkbox" bind:checked={accepted} />
	Accept terms and conditions
</label>
```

Since 5.6.0, if an  has a defaultChecked attribute and is part of a form, it will revert to that value instead of false when the form is reset. Note that for the initial render the value of the binding takes precedence unless it is null or undefined.

```svelte
<script>
	let checked = $state(true);
</script>

<form>
	<input type="checkbox" bind:checked defaultChecked={true}>
	<input type="reset" value="Reset">
</form>
```

Use `bind:group` for radio inputs instead of `bind:checked`.

The array for a checkbox group is built from the checked checkboxes in a single component instance. If each checkbox is in its own component, checking one replaces the array rather than adding to it. Radio groups work across components, as long as the value is bound through a `$bindable` prop.

On  elements with type="file", you can use bind:files to get the FileList of selected files. When you want to update the files programmatically, you always need to use a FileList object. Currently FileList objects cannot be constructed directly, so you need to create a new DataTransfer object and get files from there.

`FileList` objects also cannot be modified, so if you want to e.g. delete a single file from the list, you need to create a new `DataTransfer` object and add the files you want to keep.

`DataTransfer` may not be available in server-side JS runtimes. Leaving the state that is bound to `files` uninitialized prevents potential errors if components are server-side rendered.

A ` value binding corresponds to the `value` property on the selected `, which can be any value (not just strings, as is normally the case in the DOM).

When the value of an  matches its text content, the attribute can be omitted.

You can give the ` a default value by adding a `selected` attribute to the ` (or options, in the case of `) that should be initially selected. If the ` is part of a form, it will revert to that selection when the form is reset. Note that for the initial render the value of the binding takes precedence if it's not `undefined`.

Since 5.57.0, if a  has a defaultValue and is part of a form, it will revert to that value instead of the empty string when the form is reset. Note that for the initial render the value of the binding takes precedence unless it is null or undefined.

` elements have all the same bindings as ` elements, plus readonly `videoWidth` and `videoHeight` bindings.

elements support binding to the open property.

#### window and document

To bind to properties of `window` and `document`, see `&lt;svelte:window&gt;` and `&lt;svelte:document&gt;`.

#### Contenteditable bindings

There are subtle differences between `innerText` and `textContent`.

#### Dimensions

`contentRect` — a `DOMRectReadOnly` describing the content box, with `width` and `height` in CSS pixels

`contentBoxSize` — the content box size in CSS pixels

`borderBoxSize` — the border box size in CSS pixels, including padding and borders

`devicePixelContentBoxSize` — the content box size in device pixels, rather than CSS pixels

The latter three are arrays of `ResizeObserverSize` objects (arrays, because elements can be split across multiple columns). Each object has `inlineSize` and `blockSize` properties, which follow the element's writing mode: in horizontal writing modes they correspond to width and height, respectively; in vertical writing modes they correspond to height and width. For SVG elements they describe the bounding box in the current coordinate system — content box size and border box size are identical.

`display: inline` elements do not have a width or height (except for elements with 'intrinsic' dimensions, like ` and `), and cannot be observed with a `ResizeObserver`. You will need to change the `display` style of these elements to something else, such as `inline-block`. Note that CSS transformations do not trigger `ResizeObserver` callbacks.

If a `$derived` expression reads the reference before the element mounts, declare the reference with `$state`. In this example, `context` is initially `undefined`. When Svelte assigns the element to `canvas`, `context` updates and the button becomes enabled.

Components also support `bind:this`, allowing you to interact with component instances programmatically.

In case of using the function bindings, the getter is required to ensure that the correct value is nullified on component or element destruction.

You can bind to component props using the same syntax as for elements.

While Svelte props are reactive without binding, that reactivity only flows downward into the component by default. Using `bind:property` allows changes to the property from within the component to flow back up out of the component.

Declaring a property as bindable means it _can_ be used using `bind:`, not that it _must_ be used using `bind:`.

This fallback value _only_ applies when the property is _not_ bound. When the property is bound and a fallback value is present, the parent is expected to provide a value other than `undefined`, else a runtime error is thrown. This prevents hard-to-reason-about situations where it's unclear which value should apply.

### Introduction · Overview

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/01-introduction/01-overview.md)

#### Overview

You can use it to build anything on the web, from standalone components to ambitious full stack apps (using Svelte's companion application framework, SvelteKit) and everything in between.

These pages serve as reference documentation. If you're new to Svelte, we recommend starting with the interactive tutorial and coming back here when you have questions.

You can also try Svelte online in the playground or, if you need a more fully-featured environment, on StackBlitz.

## Await · Style · Class

### Await

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/03-template-syntax/05-await.md)

When `experimental.async` is enabled, ` ` blocks are deprecated. Use `await` expressions instead.

Await blocks allow you to branch on the three possible states of a `Promise` — pending, fulfilled or rejected.

During server-side rendering, only the pending branch will be rendered. &gt; &gt; If the provided expression is not a `Promise`, only the `:then` branch will be rendered, including during server-side rendering.

The `catch` block can be omitted if you don't need to render anything when the promise rejects (or no error is possible).

If you don't care about the pending state, you can also omit the initial block.

Similarly, if you only want to show the error state, you can omit the `then` block.

### Style

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/03-template-syntax/17-style.md)

The `style:` directive provides a shorthand for setting multiple styles on an element.

```svelte
<!-- These are equivalent -->
<div style:color="red">...</div>
<div style="color: red;">...</div>
```

The value can contain arbitrary expressions:

```svelte
<div style:color={myColor}>...</div>
```

The shorthand form is allowed:

```svelte
<div style:color>...</div>
```

Multiple styles can be set on a single element:

```svelte
<div style:color style:width="12rem" style:background-color={darkMode ? 'black' : 'white'}>...</div>
```

To mark a style as important, use the `|important` modifier:

```svelte
<div style:color|important="red">...</div>
```

When `style:` directives are combined with `style` attributes, the directives will take precedence, even over `!important` properties:

```svelte
<div style:color="red" style="color: blue">This will be red</div>
<div style:color="red" style="color: blue !important">This will still be red</div>
```

You can set CSS custom properties:

```svelte
<div style:--columns={columns}>...</div>
```

### Class

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/03-template-syntax/18-class.md)

Use the `class` attribute to set classes on elements.

#### Attributes

Primitive values are treated like any other attribute:

```svelte
<div class={large ? 'large' : 'small'}>...</div>
```

For historical reasons, falsy values (like `false` and `NaN`) are stringified (`class="false"`), though `class={undefined}` (or `null`) cause the attribute to be omitted altogether. In a future version of Svelte, all falsy values will cause `class` to be omitted.

#### Objects and arrays

Since Svelte 5.16, `class` can be an object or array, and is converted to a string similarly to clsx.

If the value is an array, the truthy values are combined:

```svelte
<!-- if `faded` and `large` are both truthy, results in
     `class="saturate-0 opacity-50 scale-200"` -->
<div class={[faded && 'saturate-0 opacity-50', large && 'scale-200']}>...</div>
```

Note that whether we're using the array or object form, we can set multiple classes simultaneously with a single condition, which is particularly useful if you're using things like Tailwind.

Unlike clsx, Svelte lets you remove a class added earlier in the array by setting it to `false`. Setting it to `undefined` leaves it unchanged:

```svelte
<div class={['foo bar', { bar: false }]}>...</div> <!-- class="foo" -->
<div class={['foo bar', { bar: undefined }]}>...</div> <!-- class="foo bar" -->
```

Arrays can contain arrays and objects, and Svelte will flatten them. This is useful for combining local classes with props, for example:

```svelte
<!--- file: Button.svelte --->
<script>
	let props = $props();
</script>

<button {...props} class={['cool-button', props.class]}>
	{@render props.children?.()}
</button>
```

Since Svelte 5.19, Svelte also exposes the `ClassValue` type, which is the type of value that the `class` attribute on elements accept. This is useful if you want to use a type-safe class name in component props:

```svelte
<script lang="ts">
	import type { ClassValue } from 'svelte/elements';

	const props: { class: ClassValue } = $props();
</script>

<div class={['original', props.class]}>...</div>
```

The `class:` directive is deprecated. Use the `class` attribute with objects and arrays instead.

As with other directives, we can use a shorthand when the name of the class coincides with the value:

```svelte
<div class:cool class:lame={!cool}>...</div>
```

## Legacy overview · Snippet · Lifecycle hooks

### Legacy overview

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/99-legacy/00-legacy-overview.md)

Svelte 5 introduced some significant changes to Svelte's API, including runes, snippets and event attributes. As a result, some Svelte 3/4 features are deprecated (though supported for now, unless otherwise specified) and will eventually be removed. We recommend that you incrementally migrate your existing code.

The following pages document these features for

people still using Svelte 3/4

people using Svelte 5, but with components that haven't yet been migrated

Legacy mode is deprecated. If a component relies on legacy reactivity or explicitly disables runes, the compiler issues a `legacy_mode_deprecated` warning once per component. A component that doesn't need any runes, such as one containing only static markup, doesn't need to change.

Once a component is in _runes mode_ (which you can opt into by using runes, or by explicitly setting the `runes: true` compiler option), legacy mode features are no longer available.

```svelte
<svelte:options runes={false} />

<script>
	import { toStore } from 'svelte/store';
	import { counter } from './counter.svelte.js';

	const count = toStore(() => counter.value);
</script>

<button on:click={() => counter.increment()}>{$count}</button>
```

If you're exclusively interested in the Svelte 3/4 syntax, you can browse its documentation at v4.svelte.dev.

### Snippet

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/03-template-syntax/06-snippet.md)

Like function declarations, snippets can have an arbitrary number of parameters, which can have default values, and you can destructure each parameter. You cannot use rest parameters, however.

#### Explicit props

Think about it like passing content instead of data to a component. The concept is similar to slots in web components.

#### Implicit children snippet

Any content inside the component tags that is _not_ a snippet declaration implicitly becomes part of the `children` snippet:

```svelte
<!--- file: App.svelte --->
<script>
	import Button from './Button.svelte';
</script>

<Button>click me</Button>
```

Note that you cannot have a prop called `children` if you also have content inside the component — for this reason, you should avoid having props with that name

#### Typing snippets

Snippets implement the `Snippet` interface imported from `'svelte'`:

```svelte
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		data: any[];
		children: Snippet;
		row: Snippet<[any]>;
	}

	let { data, children, row }: Props = $props();
</script>
```

With this change, red squigglies will appear if you try and use the component without providing a `data` prop and a `row` snippet. Notice that the type argument provided to `Snippet` is a tuple, since snippets can have multiple parameters.

We can tighten things up further by declaring a generic, so that `data` and `row` refer to the same type:

```svelte
<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';

	let {
		data,
		children,
		row
	}: {
		data: T[];
		children: Snippet;
		row: Snippet<[T]>;
	} = $props();
</script>
```

#### Exporting snippets

Snippets declared at the top level of a `.svelte` file can be exported from a ` for use in other components, provided they don't reference any declarations in a non-module ` (whether directly or indirectly, via other snippets):

```svelte
<!--- file: App.svelte --->
<script>
	import { add } from './snippets.svelte';
</script>

{@render add(1, 2)}
```

This requires Svelte 5.5.0 or newer

#### Programmatic snippets

Snippets can be created programmatically with the `createRawSnippet` API. This is intended for advanced use cases.

#### Snippets and slots

In Svelte 4, content can be passed to components using slots. Snippets are more powerful and flexible, and so slots have been deprecated in Svelte 5.

### Lifecycle hooks

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/06-runtime/03-lifecycle-hooks.md)

In Svelte 5, the component lifecycle consists of only two parts: Its creation and its destruction. Everything in-between — when certain state is updated — is not related to the component as a whole; only the parts that need to react to the state change are notified. This is because under the hood the smallest unit of change is actually not a component, it's the (render) effects that the component sets up upon component initialization. Consequently, there's no such thing as a "before update"/"after update" hook.

#### onMount

The `onMount` function schedules a callback to run as soon as the component has been mounted to the DOM. It must be called during the component's initialisation (but doesn't need to live _inside_ the component; it can be called from an external module).

`onMount` does not run inside a component that is rendered on the server.

```svelte
<script>
	import { onMount } from 'svelte';

	onMount(() => {
		console.log('the component has mounted');
	});
</script>
```

If a function is returned from `onMount`, it will be called when the component is unmounted.

```svelte
<script>
	import { onMount } from 'svelte';

	onMount(() => {
		const interval = setInterval(() => {
			console.log('beep');
		}, 1000);

		return () => clearInterval(interval);
	});
</script>
```

This behaviour will only work when the function passed to `onMount` is _synchronous_. `async` functions always return a `Promise`.

#### onDestroy

Schedules a callback to run immediately before the component is unmounted.

Out of `onMount`, `beforeUpdate`, `afterUpdate` and `onDestroy`, this is the only one that runs inside a server-side component.

When one component replaces another, for example inside a ` ` block or when the value of `Thing` in ` changes, the new component is created before the old one is destroyed. The new component's ` therefore runs before the old component's `onDestroy` callbacks. Those callbacks run before the new component's `onMount` callbacks, unless the old component plays an outro transition, in which case they run when the transition ends.

#### tick

While there's no "after update" hook, you can use `tick` to ensure that the UI is updated before continuing. `tick` returns a promise that resolves once any pending state changes have been applied, or in the next microtask if there are none.

```svelte
<script>
	import { tick } from 'svelte';

	$effect.pre(() => {
		console.log('the component is about to update');
		tick().then(() => {
				console.log('the component just updated');
		});
	});
</script>
```

Svelte 4 contained hooks that ran before and after the component as a whole was updated. For backwards compatibility, these hooks were shimmed in Svelte 5 but not available inside components that use runes.

```svelte
<script>
	import { beforeUpdate, afterUpdate } from 'svelte';

	beforeUpdate(() => {
		console.log('the component is about to update');
	});

	afterUpdate(() => {
		console.log('the component just updated');
	});
</script>
```

#### Chat window example

To implement a chat window that autoscrolls to the bottom when new messages appear (but only if you were _already_ scrolled to the bottom), we need to measure the DOM before we update it.

With runes, we can use `$effect.pre`, which behaves the same as `$effect` but runs before DOM updates scheduled after it (see $effect.pre for the exact ordering). As long as we explicitly reference `messages` inside the effect body, it will run whenever `messages` changes, but _not_ when `theme` changes.

`beforeUpdate`, and its equally troublesome counterpart `afterUpdate`, are therefore deprecated in Svelte 5.

## Basic markup

### Basic markup

[Source · sveltejs/svelte](https://github.com/sveltejs/svelte/blob/main/documentation/docs/03-template-syntax/01-basic-markup.md)

Markup inside a Svelte component can be thought of as HTML++.

#### Tags

A lowercase tag, like , denotes a regular HTML element. A capitalised tag or a tag that uses dot notation, such as  or , indicates a _component_.

```svelte
<script>
	import Widget from './Widget.svelte';
</script>

<div>
	<Widget />
</div>
```

#### Element attributes

By default, attributes work exactly like their HTML counterparts.

```svelte
<div class="foo">
	<button disabled>can't touch this</button>
</div>
```

As in HTML, values may be unquoted.

```svelte
<input type=checkbox />
```

Attribute values can contain JavaScript expressions.

```svelte
<a href="page/{p}">page {p}</a>
```

Or they can _be_ JavaScript expressions.

```svelte
<button disabled={!clickable}>...</button>
```

Boolean attributes are included on the element if their value is truthy and excluded if it's falsy.

All other attributes are included unless their value is nullish (`null` or `undefined`).

Quoting a singular expression does not affect how the value is parsed, but in Svelte 6 it will cause the value to be coerced to a string: &gt; &gt; &gt; ``svelte &gt;... &gt; ``

```svelte
<button {disabled}>...</button>
<!-- equivalent to
<button disabled={disabled}>...</button>
-->
```

Form elements (, , and since 5.57.0 ) accept defaultValue and defaultChecked (for checkboxes and radio buttons) attributes — these determine what happens when the form is reset.

#### Component props

By convention, values passed to components are referred to as _properties_ or _props_ rather than _attributes_, which are a feature of the DOM.

```svelte
<Widget foo={bar} answer={42} text="hello" />
```

#### Spread attributes

_Spread attributes_ allow many attributes or properties to be passed to an element or component at once.

#### Events

Event attributes are case sensitive. `onclick` listens to the `click` event, `onClick` listens to the `Click` event, which is different. This ensures you can listen to custom events that have uppercase characters in them.

you can use the shorthand form: `click me`

you can spread them: `click me`

Timing-wise, event attributes always fire after events from bindings (e.g. `oninput` always fires after an update to `bind:value`). Under the hood, some event handlers are attached directly with `addEventListener`, while others are _delegated_.

When using `ontouchstart` and `ontouchmove` event attributes, the handlers are passive for better performance. This greatly improves responsiveness by allowing the browser to scroll the document immediately, rather than waiting to see if the event handler calls `event.preventDefault()`.

In the very rare cases that you need to prevent these event defaults, you should use `on` instead (for example inside an attachment).

#### Event delegation

To reduce memory footprint and increase performance, Svelte uses a technique called event delegation. This means that for certain events — see the list below — a single event listener at the application root takes responsibility for running any handlers on the event's path.

when you manually dispatch an event with a delegated listener, make sure to set the `{ bubbles: true }` option or it won't reach the application root

when using `addEventListener` directly, avoid calling `stopPropagation` or the event won't reach the application root and handlers won't be invoked. Similarly, handlers added manually inside the application root will run _before_ handlers added declaratively deeper in the DOM (with e.g. `onclick={...}`), in both capturing and bubbling phases. For these reasons it's better to use the `on` function imported from `svelte/events` rather than `addEventListener`, as it will ensure that order is preserved and `stopPropagation` is handled correctly.

#### Text expressions

A JavaScript expression can be included as text by surrounding it with curly braces.

Expressions that are `null` or `undefined` will be omitted; all others are coerced to strings.

If you're using a regular expression (`RegExp`) literal notation, you'll need to wrap it in parentheses.

The expression will be stringified and escaped to prevent code injections. If you want to render HTML, use the `{@html}` tag instead.

Make sure that you either escape the passed string or only populate it with values that are under your control in order to prevent XSS attacks

#### Comments

You can use HTML comments inside components.

Comments beginning with `svelte-ignore` disable warnings for the next block of markup. Usually, these are accessibility warnings; make sure that you're disabling them for a good reason.

You can add a special comment starting with `@component` that will show up when hovering over the component name in other files.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- sveltejs/svelte contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
