# SolidJS Cheat Sheet

**SolidJS · Vite**

Explore fine-grained reactivity with signals, memos, control flow, resources and cleanup. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## SolidJS commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. Use npm in a trusted project. Check the package name before accepting an npx installation prompt. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://docs.solidjs.com/quick-start) · 32 commands

### Start a project

**Change** · Choose the Solid TypeScript template. Enter lab and install packages. These examples use Solid 1 APIs in a separate folder.

```bash
npm create vite@latest lab -- --template solid-ts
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

**Check** · Trace which dependency introduced solid-js before changing an indirect version. Run from the application root after installation.

```bash
npm explain solid-js
```

**Check** · Query the registry for the latest tagged release of solid-js. Compare with the local version before following release-specific advice.

```bash
npm view solid-js version
```

**Check** · Show every resolved copy of solid-js. Multiple versions can explain incompatible type definitions or unexpected runtime behavior.

```bash
npm ls solid-js
```

**Change** · Ask npm to calculate an install plan. Review proposed additions before making changes to the lockfile.

```bash
npm install --dry-run
```

**Check** · Check where package requests go. A private mirror may lag behind public releases or require separate access.

```bash
npm config get registry
```

### Solid tooling

**Check** · Check that Vite loads the Solid compiler plugin for JSX transforms.

```bash
npm ls vite-plugin-solid
```

**Check** · Confirm the renderer entry is available. Node selects server exports by default.

```bash
node -p "require.resolve('solid-js/web')"
```

**Change** · Run the TypeScript checker using the project JSX settings. Verify jsxImportSource points to solid-js.

```bash
npx tsc --noEmit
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
npm install solid-js@1.9.9
```

**Change** · Read and update a signal. The final count is 3. See Working examples for file placement and prerequisites.

```bash
node signal.mjs
```

**Change** · Apply prop defaults. The size is small and the theme is dark. See Working examples for file placement and prerequisites.

```bash
node options.mjs
```

**Change** · Escape output during server rendering. The ampersand is encoded as &amp; in the resulting string. See Working examples for file placement and prerequisites.

```bash
node render.mjs
```

## Working examples

Extract Starter ZIP, then open its examples directory in a fresh workspace. These are independent Node.js 24 scripts. Install the packages below in that folder once. The scripts exercise individual framework APIs without requiring a full application build.

Install example dependencies

```bash
npm install solid-js@1.9.9
```

### 1. Read and update a signal

Keep the getter and setter separate. Passing a function to the setter bases each increment on the current value so consecutive operations accumulate correctly.

Save as signal.mjs and run node signal.mjs.

```javascript
import { createSignal } from 'solid-js'
const [count, setCount] = createSignal(0)
setCount(n => n + 1)
setCount(n => n + 2)
console.log(count())
```

> **Expected result** · The final count is 3.

### 2. Apply prop defaults

Merge defaults first so explicitly supplied options win. Reading the merged object avoids taking a snapshot of each prop too early in a component.

Save as options.mjs and run node options.mjs.

```javascript
import { mergeProps } from 'solid-js'
const defaults = { size: 'small', theme: 'light' }
const props = mergeProps(defaults, { theme: 'dark' })
console.log(props.size, props.theme)
```

> **Expected result** · The size is small and the theme is dark.

### 3. Escape output during server rendering

A component function can return text directly. Render it through Solid’s server renderer so special characters in a customer name become safe HTML text.

Save as render.mjs and run node render.mjs.

```javascript
import { createComponent } from 'solid-js'
import { renderToString } from 'solid-js/web'
function Label(props) { return props.name }
console.log(renderToString(() => createComponent(Label, { name: 'A & B' })))
```

> **Expected result** · The ampersand is encoded as &amp; in the resulting string.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `createSignal` | Read and update a value |
| `createMemo` | Cache a tracked calculation |
| `createEffect` | Respond to reactive dependencies |
| `For` | Render a list by identity |
| `Show` | Render conditionally |
| `onCleanup` | Release resources |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files.

```bash
npm create vite@latest tasks -- --template solid
cd tasks
npm install
npm run dev
```

### Starter file

Save the following in `src/App.jsx`. The starter ZIP in the page header includes the source, the setup commands and this guide.

A component function sets up reactive expressions. A signal getter must run inside a tracking scope to subscribe. Use a memo for the pending list and read it in JSX.

```jsx
import { createMemo, createSignal, For } from 'solid-js';
export default function App() {
  const [title, setTitle] = createSignal('');
  const [rows, setRows] = createSignal([]);
  const pending = createMemo(() => rows().filter(t => !t.done));
  function add(e) {
    e.preventDefault();
    if (!title().trim()) return;
    setRows(old => [...old, {title: title().trim(), done: false}]);
    setTitle('');
  }
  return <>
    <form onSubmit={add}>
      <label>Task <input value={title()} onInput={e => setTitle(e.currentTarget.value)} /></label>
      <button>Add</button>
    </form>
    <p>{pending().length} remaining</p>
    <For each={rows()} fallback={<p>No tasks</p>}>{task =>
      <button aria-pressed={task.done} onClick={() =>
        setRows(items => items.map(t => t === task ? {...t, done: !t.done} : t))}>
        {task.title}
      </button>
    }</For>
  </>;
}
```

## Conditional rendering
Read the pending count inside Show so the fallback switches when the list becomes empty.
```jsx
import { Show } from 'solid-js';
function Summary(props) {
  return <Show when={props.count > 0} fallback="All done">
    {props.count} open
  </Show>;
}
```

## Load a resource
Pass a signal getter as the source. Changing the ID starts another request.
```js
import { createSignal, createResource } from 'solid-js';
const [id, select] = createSignal(1);
const [task, {refetch}] = createResource(id, async value => {
  const response = await fetch('/api/tasks/' + value);
  if (!response.ok) throw new Error('Task unavailable');
  return response.json();
});
// In the component, read task.loading and task.error before task().
```

## Update one nested field
A store updates a path without rebuilding the whole array. Keep updates in the setter.
```js
import { createStore } from 'solid-js/store';
const [state, update] = createStore({rows: [{id: 1, done: false}]});
update('rows', 0, 'done', value => !value);
```

## Clean up listeners
Mount once and remove the same callback when the owner is disposed.
```js
import { onMount, onCleanup } from 'solid-js';
onMount(() => {
  const resize = () => console.log(window.innerWidth);
  window.addEventListener('resize', resize);
  onCleanup(() => window.removeEventListener('resize', resize));
});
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
| The count stays frozen | Avoid saving pending().length into an ordinary variable at setup time. |
| Props stop updating | Read props.count where it is used or split props with splitProps. |

## Further reading

- [SolidJS documentation](https://docs.solidjs.com/reference/solid-js/reactivity/create-signal/)
- [Compare with React](../react/)
- [Compare with Svelte](../svelte/)


## Practice lab

### An effect reruns too often

Separate a derived subtotal from the effect that saves the cart. Count executions as quantity, theme and selected tab change. A subtotal update should depend on item values. Read unrelated settings outside the tracked calculation and inspect the count again.

## Solid Primitives

These add-on packages extend Solid. Import a primitive from its package when you choose to use it. The starter project uses the core framework.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Async · Context · Controlled signal

### Async

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/async/README.md)

#### @solid-primitives/async

`fromStream` - wraps a fetch request to support web streams in memos or optimistic signals

`fromJSONStream` - wraps a fetch request returning a web stream containing (incomplete) JSON for the use in memos or optimistic signals

`makeAbortable` - sets up an AbortSignal with auto-abort on re-fetch or timeout

`createAbortable` - like `makeAbortable`, but with automatic abort on cleanup

`makeRetrying` - wraps the fetcher to retry requests after a delay

`createAggregated` - aggregates the values of an accessor

#### fromStream

Turns a function returning a Web Stream API `ReadableStream` (optionally wrapped in a `Promise`), or a streaming `Response`, into an async generator that buffers the stream and yields the accumulated text after every chunk. Node's `stream/web` `ReadableStream` is also accepted — useful during streaming SSR, since a plain (non-streaming) SSR pass only ever reads the final value anyway.

If the packets were very small and contained only a few words from lorem ipsum, the result would be (one line per update):

```
Lorem ipsum
Lorem ipsum dolor sit amet,
Lorem ipsum dolor sit amet, consetetur sadipscing
```

and so on. Usual HTTP packets can transmit 1.4kb including headers, so expect multiple updates for larger data.

#### fromJSONStream

The same as `fromStream`, but it auto-closes a partial JSON string on every chunk so it parses successfully even mid-object, instead of buffering plain text.

```ts
// definition (ReadableStream includes Node's `stream/web` variant)
fromJSONStream<Args extends any[]>(
  fetcher: (...args: Args) => Promise<Response | ReadableStream> | Response | ReadableStream
): (...args: Args) => AsyncGenerator<any, void, unknown>;

// usage — cast the result to the shape you expect, since the parsed JSON is untyped
const answer = createMemo(fromJSONStream(() => fetch(url()))) as Accessor<MyResponseShape>;
```

The result looks like this:

```js
// current data
// parsed JSON

'[{"id":8429,"name":"fromStrea'
[{ id: 8429, name: "fromStrea" }]

'[{"id":8429,"name":"fromStream","description":"tu'
[{ id: 8429, name: "fromStream", description: "tu" }]

'[{"id":8429,"name":"fromStream","description":"turns web streams into'
[{ id: 8429, name: "fromStream", description: "turns web streams into" }]

'[{"id":8429,"name":"fromStream","description":"turns web streams into async iterator"},{"id":294'
[{ id: 8429, name: "fromStream", description: "turns web streams into async iterator" }, { id: 294 }]

'[{"id":8429,"name":"fromStream","description":"turns web streams into async iterator"},{"id":2947,"name":"fromJSONStream",'
[{ id: 8429, name: "fromStream", description: "turns web streams into async iterator" }, { id: 2947, name: "fromJSONStream }]

// and so on
```

#### makeAbortable

Orchestrates `AbortController` creation and aborting of abortable fetchers, either on refetch, after a timeout, or when a parent signal aborts — depending on configuration:

```ts
// definition
function makeAbortable(options?: {
  autoAbort?: boolean; // default true
  timeout?: number;
  chainTo?: () => AbortSignal;
}): [
  signal: () => AbortSignal,
  abort: (reason?: string) => void,
  filterAbortError: (err: any) => void,
];

// usage
const [signal, abort, filterAbortError] = makeAbortable();
const data = createMemo(
  fromStream(() => fetch(url(), { signal: signal() }).catch(filterAbortError)),
);
// use `createAbortable` if you do not want manual cleanup:
onCleanup(abort);
```

`signal()` always returns a _fresh_, not-yet-aborted `AbortSignal`; unless `options.autoAbort` is set to `false`, calling it also aborts the previously returned signal, if any

`abort(reason?)` aborts the current signal, regardless of `autoAbort`

if `timeout` is set, the signal aborts itself automatically after that many milliseconds

if `chainTo` is set to another `makeAbortable`/`createAbortable` signal accessor, this signal aborts whenever that parent signal does (for any reason — manual `abort()`, `timeout`, or an `autoAbort`'d retry) — handy for cascading an abort down a chain of dependent requests

`filterAbortError(err)` returns `undefined` for errors whose `.name` is `"AbortError"` and for the reasons its own signals were aborted with (`fetch` rejects with the reason when its signal aborts), and re-throws everything else, so you can `.catch(filterAbortError)` without swallowing real failures

#### createAbortable

Takes the same options and returns the same tuple as `makeAbortable`, but also aborts the current signal automatically `onCleanup` — so it must be called within a reactive (owned) scope.

#### makeRetrying

Wraps a fetcher and can catch errors and retry after a delay:

```ts
// definition
const fetcher: () => AsyncGenerator<any, void, unknown> = makeRetrying(
  () => fetch(url()).then(r => r.body),
  {
    delay: 1000, // number of Milliseconds to wait before retrying; default is 5s
    retries: 1, // number of times the request should be retried before throwing the last error; default is 3 times
  },
);
```

If you want to retry for an infinite number of times, you can set `options.retries` to `Infinity`.

#### createAggregated

Aggregates every value emitted by an accessor into a growing memo, instead of replacing the previous value with each update:

```tsx
import { render } from "@solidjs/web";
import { createSignal, For } from "solid-js";
import { createAggregated } from "@solid-primitives/async";

function Demo() {
  const [page, setPage] = createSignal(1);
  // every new page number is appended instead of replacing the previous one
  const pages = createAggregated(page, [] as number[]);
  return (
    <>
      <button onClick={() => setPage(p => p + 1)}>Load next page</button>
      <ul>
        <For each={pages() as number[]}>{p => <li>Page {p}</li>}</For>
      </ul>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

if the aggregate so far is an Array, incoming values are appended to it

if the aggregate so far is an Object, the incoming value is shallow-merged into it

if the aggregate so far is a string, incoming string data is concatenated onto it

otherwise the aggregate becomes an Array containing the previous and incoming values

`null`/`undefined` values from the accessor are ignored and never overwrite an existing aggregate — so a still-pending accessor won't reset an already-started aggregation

objects and arrays are re-created (shallow-copied) on every update, but the individual values are left untouched, so  works as expected

### Context

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/context/README.md)

#### @solid-primitives/context

Primitives simplifying the creation and use of SolidJS Context API.

`createContextProvider` - Create the Context Provider component and useContext function with types inferred from the factory function.

`createOptionalContextProvider` - Like `createContextProvider`, but returns `undefined` instead of throwing if the context is missing.

`createLayeredContext` - Like `createContextProvider`, but each provider extends the parent context value rather than replacing it.

`MultiProvider` - A component that allows you to provide multiple contexts at once.

`ContextConsumer` - A component that allows you to consume contexts directly within JSX.

#### createContextProvider

Create the Context Provider component and useContext function with types inferred from the factory function.

#### How to use it

Given a factory function, `createContextProvider` creates a SolidJS Context and returns both a Provider component for setting the context, and a useContext helper for getting the context. The factory function gets called when the provider component gets executed; all `props` of the provider component get passed into the factory function, and what it returns will be available in the contexts for all the underlying components. The types of the provider props and context are inferred from the factory function.

```tsx
import { createContextProvider } from "@solid-primitives/context";

const [CounterProvider, useCounter] = createContextProvider((props: { initial: number }) => {
  const [count, setCount] = createSignal(props.initial);
  const increment = () => setCount(count() + 1);
  return { count, increment };
});

// Provide the context
<CounterProvider initial={1}>
  <App />
</CounterProvider>;

// Use the context in a child component
const ctx = useCounter();
ctx; // T: { count: () => number; increment: () => void; }
```

#### Providing context fallback

The `createContextProvider` primitive takes a second, optional argument for providing context defaults for when the context wouldn't be provided higher in the component tree. If no fallback is provided, the `useContext` function will throw when the context is not provided.

```ts
const [CounterProvider, useCounter] = createContextProvider(
  () => {
    const [count, setCount] = createSignal(0);
    const increment = () => setCount(count() + 1);
    return { count, increment };
  },
  {
    count: () => 0,
    increment: () => {},
  },
);

// then when using the context:
const { count } = useCounter();
```

The `useContext` function always returns `Exclude&lt;T, undefined&gt;`. If the factory or fallback value is `undefined`, Solid treats the value as missing and `useContext` will throw instead of returning it.

#### Debug name

An optional `name` can be passed as part of the third argument. It labels the context's Symbol for Solid DevTools and improves `ContextNotFoundError` stack traces (dev mode only).

```ts
const [ThemeProvider, useTheme] = createContextProvider(() => createTheme(), defaultTheme, {
  name: "Theme",
});
```

#### createOptionalContextProvider

Like `createContextProvider`, but the `useContext` function returns `undefined` when the context is missing or when the provider value is `undefined`.

The fallback is returned when no provider is present. If a provider is present and its factory returns `undefined`, the `useContext` function returns `undefined`.

An optional `name` can be passed as the third argument.

#### createLayeredContext

Like `createContextProvider`, but each provider in the tree _extends_ the parent context value rather than replacing it entirely. The factory function receives the nearest parent's context value as its second argument.

This is useful for incremental overrides such as themes, permissions layers, or i18n patches where a child provider should inherit what it does not explicitly change.

```tsx
import { createLayeredContext } from "@solid-primitives/context";

const [ThemeProvider, useTheme] = createLayeredContext(
  (props: { primary?: string; secondary?: string }, parent) => ({
    ...parent,
    primary: props.primary ?? parent.primary,
    secondary: props.secondary ?? parent.secondary,
  }),
  { primary: "blue", secondary: "gray" }, // base defaults
);

// Root: { primary: "red", secondary: "gray" }
<ThemeProvider primary="red">
  {/* Nested: { primary: "green", secondary: "gray" } — secondary inherited */}
  <ThemeProvider primary="green">
    <App />
  </ThemeProvider>
</ThemeProvider>;
```

`createLayeredContext` always requires a `defaults` value (the base used when no parent provider wraps the component). The hook return type is always `T` (never `undefined`).

#### MultiProvider

A component that allows you to provide multiple contexts at once.

It will work exactly like nesting multiple providers as separate components, but it will save you from the nesting.

#### How to use it

`MultiProvider` takes a single `values` array. Contexts and custom provider components are paired with the value to provide. Providers created by `createContextProvider`, `createOptionalContextProvider` or `createLayeredContext` are paired with their props instead, exactly as if you nested them directly, so providers with any prop shape compose without a wrapper component.

Note &gt; Values list is evaluated in order, so the context values will be provided in the same way as if you were nesting the providers.

Warning &gt; Components and values passed to `MultiProvider` will be evaluated only once, so make sure that the structure is static. If it isn't, please use nested provider components instead.

Note &gt; Before 2.0, a `[Provider, value]` pair for a provider created by `createContextProvider` reached its factory as `props.value`. Those providers now receive props, so wrap the value to keep that shape: `[Provider, { value }]`. Getters in the props object stay reactive.

#### ContextConsumer

Inspired by React's `Context.Consumer` component, `ContextConsumer` allows using contexts directly within JSX without the needing to extract the content JSX into a separate function.

This is particularly useful when you want to use the context in the same JSX block where you're providing it and directly bind the context value to the frontend.

Note that this component solely serves as syntactic sugar and doesn't provide any additional functionality over using `untrack` together with `useContext` in JSX.

### Controlled signal

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/controlled-signal/README.md)

#### @solid-primitives/controlled-signal

Reactive signals that support both controlled (externally managed) and uncontrolled (internally managed) state — a pattern commonly used in headless UI components such as dialogs, dropdowns, and toggles.

#### How it works

Uncontrolled — when no `value` prop is provided (or it is `undefined`). The signal manages its own internal state, initialized from `defaultValue`.

Controlled — when a `value` prop is provided. The signal defers entirely to the external value; `setValue` calls `onChange` but does not update internal state.

This mirrors the controlled/uncontrolled pattern from React, adapted for SolidJS reactivity.

#### createControllableBooleanSignal

Variant of `createControllableSignal` for `boolean` values. Returns `false` instead of `undefined` when unset.

```tsx
import { render } from "@solidjs/web";
import { createControllableBooleanSignal } from "@solid-primitives/controlled-signal";

function Demo() {
  const [open, setOpen] = createControllableBooleanSignal({});
  return (
    <>
      <button onClick={() => setOpen(o => !o)}>{open() ? "Close" : "Open"}</button>
      <p>open: {String(open())}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### createControllableArraySignal

Variant for `Array` values. Returns `[]` instead of `undefined` when unset.

```tsx
import { render } from "@solidjs/web";
import { For } from "solid-js";
import { createControllableArraySignal } from "@solid-primitives/controlled-signal";

function Demo() {
  const [items, setItems] = createControllableArraySignal<string>({
    defaultValue: () => ["a", "b"],
  });
  return (
    <>
      <button onClick={() => setItems(prev => [...prev, `item ${prev.length + 1}`])}>Add</button>
      <button onClick={() => setItems([])}>Clear</button>
      <ul>
        <For each={items()}>{item => <li>{item}</li>}</For>
      </ul>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### createControllableSetSignal

Variant for `Set` values. Returns `new Set()` instead of `undefined` when unset.

#### createToggleState

Controllable state for toggle components — checkboxes, switches, toggle buttons — built on top of `createControllableBooleanSignal`. Adapted from Kobalte's `createToggleState`.

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { createToggleState } from "@solid-primitives/controlled-signal";

function Demo() {
  const [disabled, setDisabled] = createSignal(false);
  const state = createToggleState({ defaultIsSelected: () => false, isDisabled: disabled });
  return (
    <>
      <button onClick={() => state.toggle()}>{state.isSelected() ? "ON" : "OFF"}</button>
      <button onClick={() => setDisabled(d => !d)}>{disabled() ? "Enable" : "Disable"}</button>
      <p>disabled: {String(disabled())} (toggle clicks are ignored while disabled)</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

Just like `createControllableSignal`, `isSelected` can be omitted for uncontrolled usage, or provided (alongside `onSelectedChange`) to let a parent component drive the state.

#### Credits

This primitive is adapted from the `create-controllable-signal` and `create-toggle-state` implementations in Kobalte by the Kobalte Contributors, used under the MIT License.

## Deep · Event listener · Fetch

### Deep

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/deep/README.md)

#### @solid-primitives/deep

Primitives for tracking and observing nested reactive objects in Solid.

`trackDeep` - Tracks all properties of a store by iterating over them recursively.

`trackStore` - A more performant alternative to `trackDeep` utilizing specific store implementations.

`captureStoreUpdates` - A utility function that captures all updates to a store and returns them as an array.

Solid 2.0 ships a `deep` helper in `solid-js` that tracks all nested properties of a store and returns a plain snapshot — a non-reactive copy suitable for serialization:

```ts
import { deep } from "solid-js";

createEffect(
  () => deep(store),
  snapshot => localStorage.setItem("state", JSON.stringify(snapshot)),
);
```

Use Solid's `deep` when you want to observe all changes and immediately consume a serializable value (e.g. persist to localStorage, send over the wire).

Use `trackDeep` or `trackStore` when you need the live reactive proxy back — for example, to pass it reactively to another primitive, or when you want to decide what to do with the store rather than serialize it immediately. `trackStore` is preferred for large or frequently updated stores due to its use of memoized structural subscriptions; `trackDeep` additionally accepts plain objects that contain stores.

Use `captureStoreUpdates` when you need to know _what_ changed and _where_ — it returns an array of `{ path, value }` deltas since the last call. Solid's `deep` has no equivalent for this.

#### trackDeep

Tracks all properties of a store by iterating over them recursively.

It's a slightly more performant alternative to tracing a store with `JSON.stringify`, that won't throw when encountering circular references or `BigInt` values.

Since it iterates over all properties of a store, it's not recommended to use this on large stores under rapid updates.

#### How to use it

You can call this function with any store under a tracking scope and it will iterate over all properties of the store and track them.

```ts
import { trackDeep } from "@solid-primitives/deep";

const [state, setState] = createStore({ name: "John", age: 42 });

createEffect(
  () => trackDeep(state),
  () => {
    /* execute some logic whenever the state changes */
  },
);
```

Or since this has a composable design, you can create _derivative_ functions and use them similar to derivative signals.

```ts
const deeplyTrackedStore = () => trackDeep(sign);
createEffect(
  () => deeplyTrackedStore(),
  //    ^ this causes a re-execution of the effect on deep changes of properties
  value => console.log("Store is:", value),
);
```

`trackDeep` will traverse any "wrappable" object _(objects that solid stores will wrap with proxies)_, even if it's not a solid store.

```ts
createEffect(() => {
  // will also work:
  trackDeep({ myStore: state });
});
```

Warning If you `snapshot` a store, it will no longer be tracked by `trackDeep` nor `trackStore`!

```ts
import { snapshot } from "solid-js";

const plain = snapshot(state);

createEffect(
  () => trackDeep(plain), // This will NOT work — plain objects are not reactive
  () => {},
);
```

#### trackStore

A much more performant alternative to `trackDeep` that is utilizing memoization and specific store implementations of solid stores.

You should consider using this instead of other tracking methods, for large stores, stores that are updated rapidly or tracked in many effects.

#### How to use it

It can be used in almost the same way as `trackDeep`, the only difference is that it requires a store to be directly passed in. So it won't work with objects that contain stores.

```ts
import { trackStore } from "@solid-primitives/deep";

const [state, setState] = createStore({ name: "John", age: 42 });

createEffect(
  () => trackStore(state),
  () => {
    /* execute some logic whenever the state changes */
  },
);
```

#### captureStoreUpdates

Creates a function for tracking and capturing updates to a store.

It could be useful for implementing undo/redo functionality or for turning a store into a immutable stream of updates.

#### How to use it

Each execution of the returned function will return an array of updates to the store since the last execution.

```ts
const [state, setState] = createStore({ todos: [] });

const getDelta = captureStoreUpdates(state);

getDelta(); // [{ path: [], value: { todos: [] } }]

setState(s => {
  s.todos = ["foo"];
});

getDelta(); // [{ path: ["todos"], value: ["foo"] }]
```

The returned function will track all updates to a store (just like `trackStore`), so it can be used inside a tracking scope.

```ts
const [state, setState] = createStore({ todos: [] });

const getDelta = captureStoreUpdates(state);

createEffect(
  () => getDelta(),
  delta => {
    /* execute some logic whenever the state changes */
    console.log(delta);
  },
);
```

The returned function is not a signal - it won't get updated by itself, it has to be called manually, or under a tracking scope to capture new updates.

### Event listener

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/event-listener/README.md)

#### @solid-primitives/event-listener

A set of primitives that help with listening to DOM and Custom Events.

#### Non-reactive primitives

`makeEventListener` — Non-reactive primitive for adding event listeners that gets removed onCleanup.

`makeEventListenerStack` — Creates a stack of event listeners, that will be automatically disposed on cleanup.

#### Reactive primitives

`createEventListener` — Reactive version of `makeEventListener`, that takes signal arguments to apply new listeners once changed.

`createEventSignal` — Like `createEventListener`, but captured events are stored in a returned signal.

`createEventListenerMap` — A helpful primitive that listens to a map of events. Handle them by individual callbacks.

#### Component global listeners

`WindowEventListener` — Listen to the `window` DOM Events, using a component.

`DocumentEventListener` — Listen to the `document` DOM Events, using a component.

#### Callback Wrappers

`preventDefault` — Wraps event handler with `e.preventDefault()` call.

`stopPropagation` — Wraps event handler with `e.stopPropagation()` call.

`stopImmediatePropagation` — Wraps event handler with `e.stopImmediatePropagation()` call.

#### Added id @2.0.0

Can be used to listen to DOM or Custom Events on window, document, or any EventTarget.

Event listener is automatically removed on root cleanup. The clear() function is also returned for calling it early.

Creates a stack of event listeners, that will be automatically disposed on cleanup.

#### createEventListener

Reactive version of `makeEventListener`, that can take signal `target` and `type` arguments to apply new listeners once changed.

#### Removing event listeners manually

Since version `@2.0.0` `createEventListener` and other reactive primitives aren't returning a `clear()` function, because of it's flawed behavior described in this issue.

Changing reactive `target` or `type` arguments to an empty array.

```ts
const [type, setType] = createSignal<"click" | []>("click");
createEventListener(window, type, e => {...});
// remove listener:
setType([]);
```

Wrapping usage of `createEventListener` primitive in Solid's `createRoot` or `createBranch` | `createDisposable` from "@solid-primitives/rootless".

```ts
import { createDisposable } from "@solid-primitives/rootless";

const clear = createDisposable(() => createEventListener(element, "click", e => {...}));
// remove listener:
clear();
```

#### Added in @1.4.3

You can listen to multiple events with single `createEventListener` primitive.

```ts
createEventListener(el, ["mousemove", "mouseenter", "mouseleave"], e => {});
```

#### Ref factory (directive) usage

`eventListener` returns a ref callback. Pass the props as a tuple, or as an accessor to swap handlers on the fly.

```tsx
import { eventListener } from "@solid-primitives/event-listener";

<button ref={eventListener(["click", () => console.log("Click")])}>Click!</button>;

// reactive props — the listener is re-attached when they change
<button ref={eventListener(() => ["click", handler()])}>Click!</button>;
```

#### createEventSignal

Like `createEventListener`, but events are handled with the returned signal, instead of with a callback.

#### createEventListenerMap

A helpful primitive that listens to a map of events. Handle them by individual callbacks.

#### WindowEventListener

Listen to the `window` DOM Events, using a component.

```tsx
import { render } from "@solidjs/web";
import { createSignal, Show } from "solid-js";
import { WindowEventListener } from "@solid-primitives/event-listener";

function Demo() {
  const [enabled, setEnabled] = createSignal(true);
  const [pos, setPos] = createSignal({ x: 0, y: 0 });
  return (
    <>
      {/* listeners are removed when the component unmounts */}
      <Show when={enabled()}>
        <WindowEventListener onmousemove={e => setPos({ x: e.clientX, y: e.clientY })} />
      </Show>
      <button onClick={() => setEnabled(v => !v)}>{enabled() ? "Detach" : "Attach"}</button>
      <p>
        mouse: {pos().x}, {pos().y}
      </p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

You can use it with any Solid's Control-Flow components, e.g. ` or `.

The event handler prop is reactive, so you can use it with signals.

#### DocumentEventListener

The same as `WindowEventListener`, but listens to `document` events.

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { DocumentEventListener } from "@solid-primitives/event-listener";

function Demo() {
  const [clicks, setClicks] = createSignal(0);
  const [key, setKey] = createSignal("—");
  return (
    <>
      <DocumentEventListener onclick={() => setClicks(n => n + 1)} onkeydown={e => setKey(e.key)} />
      <p>Click anywhere or press a key</p>
      <p>document clicks: {clicks()}</p>
      <p>last key: {key()}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### preventDefault

Wraps event handler with `e.preventDefault()` call.

```tsx
import { preventDefault, makeEventListener } from "@solid-primitives/event-listener";

const handleClick = e => {
  concole.log("Click!", e);
};

makeEventListener(window, "click", preventDefault(handleClick), true);
// or in jsx:
<div onClick={preventDefault(handleClick)} />;
```

#### stopPropagation

Wraps event handler with `e.stopPropagation()` call.

#### stopImmediatePropagation

Wraps event handler with `e.stopImmediatePropagation()` call.

### Fetch

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/fetch/README.md)

#### @solid-primitives/fetch

Creates a composable primitive to support requests.

#### Additional requirements

Since nodejs 17.5.0, the fetch API is available in node via the `--experimental-fetch` command line option. From version 18.0.0 upwards, it is supposed to become available out of the box. If you want to use `createFetch` on your server, but your nodejs version does not support the fetch API, you need to install node-fetch alongside this primitive:

```bash
npm install node-fetch
# or
yarn add node-fetch
```

If you fail to install it, but still run it on the server, you should see a nice error message that asks you to install it in the logs and your requests are all rejected.

#### How to use it

Remember, just like with createResource, you will need an  to catch the errors, even if they are accessible inside the resource. Otherwise, uncaught errors might disrupt your application - except if you use the withCatchAll() modifier.

If you want to initialize a fetch request without directly starting it, you can use an Accessor that returns undefined before being set to the actual request info or url. Even if you add a RequestInit, the request will not be started without a defined RequestInfo.

#### Modifiers

The main advantage of using modifiers like this is that you only import what you need and the rest will be eliminated in tree shaking.

There's also a helper for the cache to serialize the cache key from the request.

```ts
serializeRequest([info: RequestInfo, init?: RequestInit]): string
```

in case you want to debug or manipulate the cache.

## Form · Intersection observer · Keyed

### Form

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/form/README.md)

#### @solid-primitives/form

Reactive form primitive for Solid.js. Tracks field values, validation errors, touched state, and submission status — all as fine-grained signals that compose naturally with the rest of the Solid reactive graph.

Bring your own validation: validators are plain functions `(value) =&gt; string | null | Promise`, so any schema library (Zod, Valibot, Arktype, …) wires in with a one-line adapter. Async validators (uniqueness checks, server-side rules) are first-class.

#### createForm

Creates a reactive form with per-field signals, derived validity state, and helpers for binding fields to DOM inputs.

#### Configuration

A `ValidatorFn` is any function with the signature `(value: V) =&gt; string | null | Promise` — returning an error message string on failure, `null` when valid, or a Promise that resolves to either.

#### validateOn

Controls when field errors become visible to the user. Can be set at the form level (applies to all fields) or overridden per field.

`errors()` and `valid()` always reflect the true validation state, regardless of `validateOn`. The mode only controls when `field.error()` becomes non-null in the UI. This means `form.valid()` is a reliable gate for enabling the submit button even when errors aren't shown yet.

#### form.bind(name)

`bind` follows the Solid 2.0 two-phase ref directive pattern. Call it during JSX rendering to wire a field to an input element:

```tsx
<input ref={form.bind("email")} type="email" />
<input ref={form.bind("agreed")} type="checkbox" />
<select ref={form.bind("country")}>...</select>
```

Signal → DOM: the input's value (or `checked` state for checkboxes/radios) stays in sync with the field signal

DOM → signal: `input` events update the field value; `blur` events mark the field as touched

For checkboxes and radios, `bind` reads and writes `el.checked` (a boolean) and listens on `change` rather than `input`.

`bind` must be called during component rendering (inside a reactive owner). Calling it at module level or outside a reactive context will warn.

#### Async validators

A validator can return a `Promise`. While the promise is pending, `field.pending()` and `form.pending()` are `true`, and `form.valid()` returns `false`.

Sync and async validators can coexist in a single `validate` array. Sync validators run first and short-circuit immediately — the async validator is only awaited if all preceding sync validators pass.

Stale async results are automatically discarded: if the field value changes while a validator is in flight, the in-flight result is ignored.

Debounce noisy async validators yourself before passing them to `validate`, so network requests don't fire on every keystroke.

#### form.validate(fn)

Registers a cross-field validation rule and returns a reactive accessor for its error. Call it during component rendering — the same phase as `bind`.

`form.validate(fn)` returns an `Accessor` — reactive over `form.values()`, so it re-runs whenever any field changes.

The result is included in `form.valid()` — submission is blocked when the rule fails.

Call it multiple times to register independent rules; all are checked by `form.valid()`.

`validate` must be called inside a reactive owner (i.e. during component rendering), because it calls `createMemo` internally.

#### form.ref

Attach to a  element to intercept the native submit event:

```tsx
<form ref={form.ref}>...</form>
```

This calls `e.preventDefault()` and runs the submit flow: touches all fields, sets `submitted` to `true`, validates, then calls `onSubmit` if the form is valid.

#### toFormData(values)

A standalone helper that converts a plain values object into a `FormData` instance. Useful when passing form data to Solid Router actions or server functions that expect `FormData`:

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { toFormData } from "@solid-primitives/form";

function Demo() {
  const [name, setName] = createSignal("Ada");
  const [subscribed, setSubscribed] = createSignal(false);
  const entries = () => [...toFormData({ name: name(), subscribed: subscribed(), age: 36 })];
  return (
    <>
      <input value={name()} onInput={e => setName(e.currentTarget.value)} />
      <label>
        <input type="checkbox" onChange={e => setSubscribed(e.currentTarget.checked)} /> subscribed
      </label>
      <pre>{JSON.stringify(entries())}</pre>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

`null`, `undefined`, and `false` are omitted — matching HTML's native checkbox behaviour where unchecked inputs are absent from the form payload. All other values are coerced to strings via `String(value)`.

```ts
function toFormData(values: Record<string, unknown>): FormData;
```

#### Server-side validation errors

Use `form.setError(name, message)` (or `field.setError(message)`) to surface errors returned by the server after submission. The injected error is treated like any other field error: it blocks `form.valid()`, appears in `form.errors()`, and is visible via `field.error()`.

The external error is cleared automatically the moment the user edits the field (`setValue` is called), so there is no manual cleanup needed.

```tsx
const form = createForm({
  fields: {
    email: { initial: "" },
    username: { initial: "" },
  },
  onSubmit: async values => {
    const result = await api.signup(values);
    if (!result.ok) {
      // Surface each field-level error from the server response
      for (const [field, message] of Object.entries(result.errors)) {
        form.setError(field as "email" | "username", message);
      }
    }
  },
});
```

Client-side validator errors take priority over external errors — if a field fails its own validators, the client error is shown first. The external error becomes visible once the client error is resolved.

### Intersection observer

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/intersection-observer/README.md)

#### @solid-primitives/intersection-observer

`makeIntersectionObserver` - A non-reactive, imperative wrapper around the IntersectionObserver API.

`createIntersectionObserver` - A reactive observer primitive.

`createViewportObserver` - More advanced tracker that creates a store of element signals.

`createVisibilityObserver` - Basic visibility observer using a signal.

#### makeIntersectionObserver

A non-reactive, imperative wrapper around the native IntersectionObserver API. Useful when you need full manual control over observation lifecycle without integrating into a Solid reactive scope.

```ts
import { makeIntersectionObserver } from "@solid-primitives/intersection-observer";

const { add, remove, start, stop, reset, instance } = makeIntersectionObserver(
  [el1, el2],
  entries => {
    entries.forEach(e => console.log(e.isIntersecting));
  },
  { threshold: 0.5 },
);

add(el3);
remove(el1);
stop(); // disconnects the observer
```

#### createIntersectionObserver

A store array of `IntersectionObserverEntry` objects — one slot per element, updated in place when that element's intersection state changes. Reading `entries[i].isIntersecting` only re-runs the computation that reads slot `i`.

isVisible(el) — a pending-aware helper that throws NotReadyError until the first observation fires for that element, then returns entry.isIntersecting reactively. Integrates with  for a natural loading fallback.

```tsx
import { createIntersectionObserver } from "@solid-primitives/intersection-observer";

const [targets, setTargets] = createSignal<Element[]>([]);

const [entries, isVisible] = createIntersectionObserver(targets, { threshold: 0.5 });

// entries — reactive store, fine-grained per-element tracking:
createEffect(() => {
  entries.forEach(e => console.log(e.isIntersecting));
});

// isVisible — integrates with <Loading> for pending state:
<Loading fallback={<p>Checking…</p>}>
  <Show when={isVisible(el)}><p>Visible!</p></Show>
</Loading>

<div ref={el => setTargets(p => [...p, el])} />;
```

`options` may be a reactive accessor — if the options object changes, the observer is disconnected and recreated with the new options, and all currently tracked elements are re-observed.

#### createViewportObserver

This primitive comes with a number of flexible options. You can specify a callback at the root with an array of elements or individual callbacks for individual elements.

`add(el, callback)` — imperative: register an element with its callback directly.

`add(callback)` — curried ref form: returns a `(el) =&gt; void` ref callback for use as `ref={add(e =&gt;...)}` in JSX.

```tsx
import { createViewportObserver } from '@solid-primitives/intersection-observer';

// Basic usage:
const [add, { remove, start, stop, instance }] = createViewportObserver(els, e => {...});
add(el, e => console.log(e.isIntersecting));

// Ref usage (replaces old use: directive):
const [add] = createViewportObserver();
<div ref={add(e => console.log(e.isIntersecting))}></div>
```

#### createVisibilityObserver

Creates a reactive signal that changes when a single element's visibility changes. Takes the element to observe directly — the previous curried factory pattern has been removed.

The element may be a reactive accessor (`() =&gt; el`) or a plain DOM element. Passing a falsy accessor value removes the element from the observer.

When initialValue is omitted, visible() throws NotReadyError until the first IntersectionObserver callback fires — integrating naturally with  for a loading fallback:

```tsx
import { createVisibilityObserver } from "@solid-primitives/intersection-observer";

let el: HTMLDivElement | undefined;

const visible = createVisibilityObserver(() => el, { threshold: 0.8 });

// Pending until first IO fires — shows fallback in the meantime:
<Loading fallback={<p>Checking…</p>}>
  <Show when={visible()} fallback={<p>Hidden</p>}>
    <p>Visible!</p>
  </Show>
</Loading>;
```

Provide `initialValue` to opt out of the pending state and start with a known value:

```tsx
const visible = createVisibilityObserver(() => el, { initialValue: false });
// visible() === false immediately, no pending state
<div>{visible() ? "Visible" : "Hidden"}</div>;
```

`initialValue` — Opt-in initial value; when omitted, `visible()` throws `NotReadyError` until the first observation.

#### Setter callback

`createVisibilityObserver` accepts an optional setter callback as the third argument. It is called when the element's intersection changes and should return a boolean indicating whether the element is visible.

```ts
let el: HTMLDivElement | undefined;

const visible = createVisibilityObserver(
  () => el,
  { threshold: 0.8 },
  entry => {
    // do some calculations on the intersection entry
    return entry.isIntersecting;
  },
);
```

#### withOccurrence

Provides information about element occurrence in the viewport — `"Entering"`, `"Leaving"`, `"Inside"` or `"Outside"`.

```tsx
import { createVisibilityObserver, withOccurrence } from "@solid-primitives/intersection-observer";

let el: HTMLDivElement | undefined;

const visible = createVisibilityObserver(
  () => el,
  { threshold: 0.8 },
  withOccurrence((entry, { occurrence }) => {
    console.log(occurrence); // => "Entering" | "Leaving" | "Inside" | "Outside"
    return entry.isIntersecting;
  }),
);
```

#### withDirection

Provides information about element direction on the screen — `"Left"`, `"Right"`, `"Top"`, `"Bottom"` or `"None"`.

```ts
import { createVisibilityObserver, withDirection } from "@solid-primitives/intersection-observer";

let el: HTMLDivElement | undefined;

const visible = createVisibilityObserver(
  () => el,
  { threshold: 0.8 },
  withDirection((entry, { directionY, directionX, visible }) => {
    if (!entry.isIntersecting && directionY === "Top" && visible) {
      return true;
    }
    return entry.isIntersecting;
  }),
);
```

### Keyed

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/keyed/README.md)

#### @solid-primitives/keyed

Control Flow primitives and components that require specifying explicit keys to identify or rerender elements.

keyArray - Reactively maps an array by specified key with a callback function - underlying helper for the  control flow.

`Key` - Creates a list of elements by mapping items by provided key.

`Entries` - Creates a list of elements by mapping object entries.

`MapEntries` - Creates a list of elements by mapping Map entries.

`SetValues` - Creates a list of elements by mapping Set values.

`Rerun` - Causes the children to rerender when the `on` changes.

#### keyArray

Reactively maps an array by specified key with a callback function - underlying helper for the  control flow.

#### Basic usage

`list` - input list of values to map

`keyFn` - key getter, items will be identified by it's value. changing the value is changing the item.

`mapFn` - reactive function used to create mapped output item. Similar to `Array.prototype.map` but both item and index are signals, that could change over time.

`options` - a fallback for when the input list is empty or missing _(Optional)_

Notice that both the value and index arguments are signals. Items are identified only by keys, it means that the items could be copied, replaced, changed, but as long as the key is the same, `keyArray` will treat it as the same item.

Creates a list of elements by mapping items by provided key. Similar to Solid's ` and `, but here, both value and index arguments are signals.

But changing the value does not rerender the element, only where the value is being used.

#### Typical usage

Both `each` and `by` have to be provided. The `fallback` prop is optional, it will be displayed when the list in `each` is missing or empty.

```tsx
<Key each={items()} by={item => item.id} fallback={<div>No items</div>}>
  {item => <div>{item()}</div>}
</Key>
```

#### Key shortcut

prop `by` can also be an object key

```tsx
<Key each={items()} by="id">
```

#### Index argument

Second argument of the map function is an index signal.

```tsx
<Key each={items()} by="id">
  {(item, index) => <div data-index={index()}>{item()}</div>}
</Key>
```

Creates a list of elements by mapping object entries. Similar to Solid's ` and `, but here, render function takes three arguments, and both value and index arguments are signals.

Third argument of the map function is an index signal.

```tsx
<Entries of={object()} fallback={<div>No items</div>}>
  {(key, value, index) => (
    <div data-index={index()}>
      {key}: {value()}
    </div>
  )}
</Entries>
```

Creates a list of elements by mapping Map entries. Similar to Solid's ` and `, but here, render function takes three arguments, and both value and index arguments are signals.

`MapEntries` is using `Map#keys()` so the index and resulting JSX will follow the insertion order.

```tsx
<MapEntries of={map()} fallback={<div>No items</div>}>
  {(key, value, index) => (
    <div data-index={index()}>
      {key}: {value()}
    </div>
  )}
</MapEntries>
```

Creates a list of elements by mapping Set values. Similar to Solid's ` and `, but here, render function takes two arguments, the value and the index argument as a signal.

`SetValues` is using `Set#values()` so the index and resulting JSX will follow the insertion order.

```tsx
<SetValues of={set()} fallback={<div>No items</div>}>
  {(value, index) => <div data-index={index()}>{value}</div>}
</SetValues>
```

Causes the children to rerender when the `on` key changes. Equivalent of `v-key` in vue, and ` ` in svelte.

Since Solid 1.5.0 the ` component has a `keyed` prop that works very similarly to `.

#### How to use it

You have to provide a `on` prop. Changing it, will cause the children to rerender.

```tsx
const [count, setCount] = createSignal(0);

// will rerender whole <button>, instead of just text
<Rerun on={count()}>
  <button onClick={() => setCount(p => ++p)}>{count()}</button>
</Rerun>;

// or pass a function
<Rerun on={() => count()}/>

// or an array of dependencies
<Rerun on={[count, name, length]}/>
```

#### Passing a function as children

You can treat `on` prop like sources argument of the Solid's `on` helper, and the children as the second, callback argument.

```tsx
<Rerun on={[count, className]}>
  {([count, className]) => (
    <button class={className} onClick={() => setCount(p => ++p)}>
      {count}
    </button>
  )}
</Rerun>
```

#### Using with Transition

can be used together with solid-transition-group to animate single component's transition, on state change.

## Lifecycle · List · Map

### Lifecycle

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/lifecycle/README.md)

#### @solid-primitives/lifecycle

Package providing extra layer of lifecycle primitives for Solid.

`createIsMounted` - Returns a boolean signal indicating whether the component is mounted or not.

`isHydrated` - A signal with the same behavior as `isHydrating` but this one focused only on client-side updates.

`onElementConnect` - Calls the given callback when the target element is connected to the DOM.

`createConnectRef` - `ref` factory that calls the callback when each element is connected to the DOM.

#### createIsMounted

Returns a boolean signal indicating whether the component is mounted or not.

It's a simple wrapper around `createSignal` and `onSettled`, but it can make your code feel more declarative - especially when used with `createMemo`.

#### isHydrated

A signal accessor indicating if the owner is done hydrating.

```tsx
import { render } from "@solidjs/web";
import { createMemo } from "solid-js";
import { isHydrated } from "@solid-primitives/lifecycle";

function Demo() {
  // always true in client-only rendering; false during SSR / while hydrating
  const clientOnly = createMemo(() => isHydrated() && <p>window width: {window.innerWidth}px</p>);
  return (
    <>
      <p>isHydrated: {String(isHydrated())}</p>
      {clientOnly()}
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

`false` on the client if the component evaluation is during a hydration process.

`true` on the client if the component evaluates after hydration or during clinet-side rendering.

If it returns `true` it means that you can safely change the initial values of signals that are used in the JSX, without causing a mismatch between the server and client.

It can be used in computations as a signal, and it will trigger a re-evaluation when the hydration state changes.

But it can also be used as a simple check of the hydration state.

```tsx
import { isHydrated } from "@solid-primitives/lifecycle";

const serverFallback = 0;

const [vw, setVw] = createSignal(
  // if the component is hydrated, we can safely use the window width immediately
  isHydrated() ? window.innerWidth / 100 : serverFallback,
);

<p>Window width: {vw()}vw</p>;
```

#### Implementing ClientOnly component

`isHydrated` can be used to easily implement a `ClientOnly` component that will only render its children on the client.

```tsx
import { createMemo, FlowComponent, JSX } from "solid-js";
import { isHydrated } from "@solid-primitives/lifecycle";

// This component will only render its children on the client
export const ClientOnly: FlowComponent = props => {
  const children = createMemo(() => isHydrated() && props.children);
  return <>{children()}</>;
};

// Usage
<ClientOnly>
  <ComponentThatBreaksOnServer />
</ClientOnly>;
```

#### onElementConnect

`onSettled` is a common lifecycle hook that is used to perform side-effects when the component is mounted. However, it is not certain that the elements are actually connected to the DOM when the mount callback is called.

Note If that's the case, it might be a sign that you are executing components that are not visible to the users my mistake. &gt; &gt; And if this is something intentional, you probably already have a way to hook into the actual DOM rendering. &gt; &gt; If you are not sure, you can use `onElementConnect` instead of `onSettled` to make sure that you are caling your callback when the elements are connected to the DOM.

Solid does not allow `onCleanup` (or creating primitives) inside a `ref` callback, so `onElementConnect` never calls it. The observer disconnects itself once the element connects, and the function returns a disposer to stop waiting earlier. In a `ref`, use `createConnectRef`, which also stops waiting when the owner is disposed.

```tsx
<div
  ref={el => {
    // often false, but will be true during hydration
    el.isConnected;

    onElementConnect(el, () => {
      // always true
      el.isConnected;
    });
  }}
/>
```

In an owned scope (component body, effect), tie the wait to the owner yourself:

```tsx
onCleanup(onElementConnect(el, () => {}));
```

#### createConnectRef

Creates a `ref` callback that calls the given function with each element once it is connected to the DOM. Call it in the component body: the pending observers are disconnected when the component is disposed.

```tsx
<div ref={createConnectRef(el => el.isConnected /* always true */)} />
```

### List

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/list/README.md)

#### @solid-primitives/list

A control-flow component and underlying helper for iterating over arrays. Provides additional recycle option. If enabled, the mapped elements are reused.  is based on  and has all of it's functionalities, but it can also recycle elements. The examples are interchangeable with , wherever recycle is not used.

`List` — Component that provides additional `recycle` option besides standard `For` functionality.

listArray — The underlying reactive array mapper that powers , usable outside JSX.

#### Keyed vs Unkeyed vs Recycled

is the middleground between keyed and unkeyed. It's keyed for elements that are reordered and it's unkeyed for elements that are replaced. Recycling can also reorder and replace an element simultaneously, to maximize reusability.

#### Keyed

Creates one element per unique value and tracks it by identity. If `"alice"` moves from index 0 to index 2, the element is reused and its `index()` updates. If the value at a position changes from `"alice"` to `"bob"`, the `"alice"` element is destroyed and a new `"bob"` element is created.

```tsx
// The render function re-runs whenever an item is new to the array.
// index() is reactive; item value is fixed per element.
<List each={items()}>{(item, index) => <Row label={item} position={index()} />}</List>
```

#### When to use

Reorderable read-only - If the items don't change, but might reorder. However if the elements change often and destroying / creating element is slower than updating value, then it's better to avoid it.

Animations - If the animations rely on element persistence. When you replace an item, it is destroyed (leaving) and recreated (entering), it also can be reordered (moving).

#### Unkeyed

Creates one element per slot (index) and keeps elements fixed to their position. If a value moves from index 0 to index 2, the element at position 0 is updated with the new value and the element at position 2 is also updated — no element moves, but two `item()` signals fire.

```tsx
// The render function re-runs whenever a new slot is created (array grows).
// item() is reactive; position is fixed per element.
<List keyed={false} each={items()}>
  {(item, index) => <Row label={item()} position={index} />}
</List>
```

#### When to use

Static editable - If the items change often, but stay in place (don't reorder). However if the elements do reorder or are for example prepended, then every value in the list has to be updated - in this case it's better to avoid it.

#### Recycle

combines both reactive accessors. The render function runs only when the array grows. When a value moves to a new position only its index() fires. When a value changes at a position only its item() fires. In both cases the element is reused, not recreated.

```tsx
// The render function runs only when a truly new element is needed.
// Both item() and index() are reactive.
<List recycle each={items()}>
  {(item, index) => <Row label={item()} position={index()} />}
</List>
```

#### When to reach for

Reorderable editable — If the items change and might reorder. It handles both of these cases, but if there are persistance reliant animations, leaving and entering wouldn't be triggered on item replace. Also if there are multiple of the same values and some of them change, this might trigger unexpected reordering which usually is slower than just updating the values - in this case unkeyed could be more efficient.

#### Types

Note that when keyed: false there won't be any reordering, so index doesn't need to be reactive. Ultimately  would be just unkeyed.

#### Reactivity guarantees of recycling

The `children` render function is called only when a new element is created (i.e. the array has grown beyond its previous maximum length).

When an item moves to a new position, only its `index()` signal fires — no re-render.

When a value changes at a position, only its `item()` signal fires — no re-render.

Elements are disposed only when the array shrinks below the number of live elements.

#### listArray

listArray is the reactive array mapper that backs . Use it directly when you need the same reconciliation behaviour outside of JSX — inside a store derivation, a custom hook, or alongside other reactive primitives.

The mapFn receives the same stable reactive accessors as 's render function. It is called only when a new element needs to be created; subsequent value or index changes are pushed through the existing accessors.

### Map

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/map/README.md)

#### @solid-primitives/map

The reactive versions of `Map` & `WeakMap` built-in data structures.

For computed, async, and optimistic collections, see `@solid-primitives/collections`.

#### ReactiveMap

A reactive `Map`. Read methods subscribe to reactive updates when called inside a tracking scope (JSX, `createMemo`, `createEffect` compute). Write methods notify only the subscribers affected by the change.

#### Constructor

Takes one optional argument — an iterable of `[key, value]` pairs:

```ts
const map = new ReactiveMap([
  ["foo", [1, 2, 3]],
  ["bar", [3, 4, 5]],
]);
```

#### Tracking semantics

Iteration methods subscribe when called, not when the returned iterator is advanced — an iterator created inside a tracking scope keeps the dependency even if it is consumed later.

Setting the same value is a no-op. `map.set(k, map.get(k))` does not notify any subscribers.

`clear()` only notifies subscribers of keys that were in the map. Observers of non-existent keys are not triggered.

#### Values are shallowly tracked

Values are compared by reference. Mutating an object stored in the map will not trigger updates — call `.set()` with a new reference to notify subscribers:

```ts
const map = new ReactiveMap<string, { age: number }>();
map.set("John", { age: 34 });

// won't trigger any updates:
map.get("John").age = 35;

// will trigger:
map.set("John", { age: 35 });
```

#### ReactiveWeakMap

A reactive `WeakMap`. Same per-key tracking as `ReactiveMap` for `has(key)` and `get(key)`, but keys must be object references.

```tsx
import { render } from "@solidjs/web";
import { For } from "solid-js";
import { ReactiveWeakMap } from "@solid-primitives/map";

const items = [{ label: "Apples" }, { label: "Bananas" }, { label: "Cherries" }];

function Demo() {
  const checked = new ReactiveWeakMap<(typeof items)[number], boolean>();
  return (
    <For each={items}>
      {item => (
        <button onClick={() => checked.set(item, !checked.get(item))}>
          {checked.get(item) ? "✓" : "○"} {item.label}
        </button>
      )}
    </For>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

Does not support `size`, `clear()`, or any iteration method — these are absent on the native `WeakMap` to allow keys to be garbage-collected when no other reference exists.

## Media · Memo · Pagination

### Media

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/media/README.md)

#### @solid-primitives/media

Collection of reactive primitives to deal with media queries.

`makeMediaQueryListener` - Listen for changes to provided Media Query.

`createMediaQuery` - Creates a very simple and straightforward media query monitor.

`createBreakpoints` - Creates a multi-breakpoint monitor to make responsive components easily.

`createPrefersDark` - Provides a signal indicating if the user has requested dark color theme.

#### Installation

Requires Solid.js v2.0 (beta.7+)

#### makeMediaQueryListener

Attaches a MediaQuery listener to window, listeneing to changes to provided query

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { makeMediaQueryListener } from "@solid-primitives/media";

function Demo() {
  const mql = window.matchMedia("(max-width: 767px)");
  const [small, setSmall] = createSignal(mql.matches);
  makeMediaQueryListener(mql, e => setSmall(e.matches));
  return (
    <>
      <p>Resize the preview to cross 767px.</p>
      <p>
        {mql.media}: {small() ? "matches" : "no match"}
      </p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### createMediaQuery

Creates a very simple and straightforward media query monitor.

```tsx
import { render } from "@solidjs/web";
import { createMediaQuery } from "@solid-primitives/media";

function Demo() {
  const isSmall = createMediaQuery("(max-width: 767px)");
  const isLandscape = createMediaQuery("(orientation: landscape)");
  return (
    <>
      <p>Resize the preview to see the values update.</p>
      <p>max-width 767px: {isSmall() ? "yes" : "no"}</p>
      <p>landscape: {isLandscape() ? "yes" : "no"}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### Server fallback

`createMediaQuery` accepts a `serverFallback` argument — value that should be returned on the server — defaults to `false`.

```ts
const isSmall = createMediaQuery("(max-width: 767px)", true);

// will return true on the server and during hydration on the client
console.log(isSmall());
```

#### createBreakpoints

Creates a multi-breakpoint monitor to make responsive components easily.

```tsx
import { render } from "@solidjs/web";
import { createBreakpoints } from "@solid-primitives/media";

function Demo() {
  const matches = createBreakpoints({ sm: "640px", lg: "1024px", xl: "1280px" });
  return (
    <>
      <p>Resize the preview to see the breakpoints change.</p>
      <p>
        sm: {String(matches.sm)} | lg: {String(matches.lg)} | xl: {String(matches.xl)}
      </p>
      <p>largest match: {matches.key ?? "none"}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### .toString method

As a convenience feature, the return value of `createBreakpoints` also contains a non-enumerable `.key` property that will return the last matching breakpoint id to allow using it as an object key:

```ts
import { createBreakpoints } from "@solid-primitives/media";

const breakpoints = {
  sm: "640px",
  lg: "1024px",
  xl: "1280px",
};

const matches = createBreakpoints(breakpoints);

const moduleSize = () =>
  ({
    sm: 2,
    lg: 4,
    xl: 6,
  })[matches.key];
```

`key` is `undefined` when no breakpoint matches.

This can be very helpful for things like the `mapHeight` option in `createMasonry`.

Warning for this feature to work, the breakpoints needs to be ordered from small to large. If you cannot ensure this, use the `sortBreakpoints` helper.

#### sortBreakpoints helper

If you cannot rely on the order of the breakpoints from smallest to largest, this small helper fixes it for you:

```ts
// unfortunately in the wrong order:
const breakpoints = {
  xl: "1280px",
  lg: "1024px",
  sm: "640px",
};

const matches = createBreakpoints(sortBreakpoints(breakpoints));

const moduleSize = () =>
  ({
    sm: 2,
    lg: 4,
    xl: 6,
  })[matches.key];
```

#### createPrefersDark

Provides a signal indicating if the user has requested dark color theme. The setting is being watched with a Media Query.

#### Server fallback

`createPrefersDark` accepts a `serverFallback` argument — value that should be returned on the server — defaults to `false`.

```ts
const prefersDark = createPrefersDark(true);
// will return true on the server and during hydration on the client
prefersDark();
```

#### usePrefersDark

This primitive provides a singleton root variant that will reuse the same signal and media query across the whole application.

```tsx
import { render } from "@solidjs/web";
import { usePrefersDark } from "@solid-primitives/media";

function Badge() {
  const prefersDark = usePrefersDark(); // shared signal, single media query
  return <span>{prefersDark() ? "dark" : "light"}</span>;
}

function Demo() {
  return (
    <>
      <p>Toggle your OS color scheme to see both badges update.</p>
      <p>
        Header: <Badge /> / Footer: <Badge />
      </p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

`usePrefersDark` will deopt to `createPrefersDark` if used during hydration. (see issue #310)

#### Contributors

Thanks to Aditya Agarwal for contributing createBreakpoints.

### Memo

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/memo/README.md)

#### @solid-primitives/memo

Collection of custom `createMemo` primitives. They extend it's functionality while keeping the usage similar.

`createLatest` - A combined memo of a list of sources, returns the value of last updated one.

`createLatestMany` - A combined memo of a list of sources, returns the value of all last updated ones.

`createWritableMemo` - Solid's `createMemo` which value can be overwritten by a setter.

`createPureReaction` - A `createReaction` that runs before render _(non-batching)_.

`createMemoCache` - Custom, lazily-evaluated, memo, with caching based on keys.

`createReducer` - Primitive for updating signal in a predictable way.

#### createLatest

A combined memo of multiple sources, last updated source will be the value of the returned signal.

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { createLatest } from "@solid-primitives/memo";

function Demo() {
  const [count, setCount] = createSignal(1);
  const [text, setText] = createSignal("hello");
  const latest = createLatest([count, text]);
  return (
    <>
      <button onClick={() => setCount(n => n + 1)}>count: {count()}</button>
      <input value={text()} onInput={e => setText(e.currentTarget.value)} />
      <p>last updated: {latest()}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### How to use it

`sources` - list of reactive calculations/signals/memos

And returns a signal with value of the last change

```ts
import { createLatest } from "@solid-primitives/memo";

const [count, setCount] = createSignal(1);
const [text, setText] = createSignal("hello");

const lastUpdated = createLatest([count, text]);

lastUpdated(); // => "hello"
setCount(4);
lastUpdated(); // => 4
```

#### createLatestMany

A combined memo of multiple sources, returns the values of sources updated in the last tick.

```tsx
import { render } from "@solidjs/web";
import { createMemo, createSignal } from "solid-js";
import { createLatestMany } from "@solid-primitives/memo";

function Demo() {
  const [a, setA] = createSignal(0);
  const [b, setB] = createSignal(0);
  const sum = createMemo(() => a() + b());
  const updated = createLatestMany([a, b, sum]);
  return (
    <>
      <button onClick={() => setA(n => n + 1)}>a++</button>
      <button onClick={() => setB(n => n + 1)}>b++</button>
      <p>
        a: {a()}, b: {b()}, sum: {sum()}
      </p>
      <p>updated in last tick: {JSON.stringify(updated())}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### How to use it

And returns a signal with value of the last updated sources

```ts
import { createLatestMany } from "@solid-primitives/memo";

const [count, setCount] = createSignal(1);
const [text, setText] = createSignal("hello");

const lastUpdated = createLatestMany([count, text]);

lastUpdated(); // => [1, "hello"]
setCount(4);
lastUpdated(); // => [4]
```

#### createWritableMemo

Solid's `createMemo` which value can be overwritten by a setter.

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { createWritableMemo } from "@solid-primitives/memo";

function Demo() {
  const [count, setCount] = createSignal(1);
  const [result, setResult] = createWritableMemo(() => count() * 2);
  return (
    <>
      <button onClick={() => setCount(n => n + 1)}>count: {count()}</button>
      <button onClick={() => setResult(99)}>override to 99</button>
      <p>result (count × 2, or override): {result()}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### How to use it

`calc` - callback that calculates the value

`value` - initial value (for calcultion)

`options` - give a name to the reactive computation, or change `equals` method.

And returns a signal with value of the last change, set by a setter or a memo calculation.

```ts
import { createWritableMemo } from "@solid-primitives/memo";

const [count, setCount] = createSignal(1);
const [result, setResult] = createWritableMemo(() => count() * 2);
result(); // => 2
setResult(5); // overwrites calculation result
result(); // => 5
```

#### Props derived signals

Using `createWritableMemo` will let you create a signal from a prop, that can be overwritten by a setter. This is useful for creating a signal from a prop, that can be used in a child component, but also be overwritten by a parent.

```tsx
const Child: Component<{ selectedId: string }> = props => {
  const [selectedId, setSelectedId] = createWritableMemo(() => props.selectedId);

  return (
    <div>
      <div>Selected id: {selectedId()}</div>
      <button onClick={() => setSelectedId("1")}>Select 1</button>
      <button onClick={() => setSelectedId("2")}>Select 2</button>
    </div>
  );
};
```

#### createLazyMemo

It may be useful for memos that aren't being listened to all the time, to reduce performance cost of wastefull computations.

#### How to use it

It's usage is almost the same as Solid's `createMemo`. Similarly it should be placed inside a reactive root — component or createRoot.

```ts
import { createLazyMemo } from "@solid-primitives/memo";

// use like a createMemo
const double = createLazyMemo(() => count() * 2);
double(); // T: number
```

Set the initial value, or type of the previous value in calculation function will be `T | undefined`.

#### No equals

`createLazyMemo` always uses `equals: false` internally. A lazy memo cannot eagerly evaluate to check equality — it needs to always notify its observers so they can pull and evaluate the new value.

#### Auto-disposal and recomputation

In Solid 2.0, `createLazyMemo` is backed by a native `createMemo({ lazy: true })`. When all observers disconnect the memo auto-disposes, and the next observer that reads it triggers a fresh computation from scratch. This means the previous value is not retained across idle periods — `prev` will be `undefined` again after a full unsubscribe/resubscribe cycle.

#### You may not need a lazy memo

There are very few actual good applications of a lazy memo, that couldn't be solved with other means — like improving the data architecture. For example, you can always only create memos in places that you intend to use it in, instead of declaring it prematurely.

#### createDebouncedMemo

Removed in v2. `createDebouncedMemo` was deprecated in v1 and has been removed. Use `createScheduled` from `@solid-primitives/scheduled`.

#### createThrottledMemo

Removed in v2. `createThrottledMemo` was deprecated in v1 and has been removed. Use `createScheduled` from `@solid-primitives/scheduled`.

#### createAsyncMemo

Removed in v2. createAsyncMemo was deprecated in v1 (pointing to createResource) and has been removed. createResource does not exist in Solid 2.0 either: any computation can be async — createMemo(() =&gt; fetchThing(id())) — and readers wrap it in . Use createProjection for store-shaped async state.

#### createPureReaction

Solid's `createReaction` that is based on pure computation _(runs before render, and is non-batching)_

#### How to use it

It's usage exactly matches the original. The only difference is in when the callback is being executed, the normal createReaction runs it after render, similar to how effects work, while the createPureReaction is more like createComputed.

#### createMemoCache

Custom, lazily-evaluated, cached memo. The caching is based on a `key`, it has to be declared up-front as a reactive source, or passed to the signal access function.

#### how to use it

`key` a reactive source, that will serve as cache key (later value access for the same key will be taken from cache instead of recalculated)

`calc` calculation function returning value to cache. the function is tracking - will recalculate when the accessed signals change.

`options` set maximum size of the cache, or memo options.

Returns a signal access function.

#### Provide the key by passing it to the access function

let's accessing different keys in different places

### Pagination

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/pagination/README.md)

#### @solid-primitives/pagination

`createPagination` - Provides an array with the properties to fill your pagination with and a page setter/getter.

`createSegment` - Provides a reactive segment of an array (e.g. a page of a number of items).

`createInfiniteScroll` - Provides an easy way to implement infinite scrolling.

#### createPagination

Provides an array with the properties to fill your pagination with and a page setter/getter.

#### How to use it

While the preferred structure is links or buttons (if only client-side) inside a nav element, you can use arbitrary components, e.g. using your favorite UI component library (as long as it supports the same handlers and properties as DOM nodes, which it probably should). The props objects for each page will be reused in order to grant maximum performance using the  flow component to iterate over the props:

```tsx
const [paginationProps, page, setPage] = createPagination({ pages: 100 });

createEffect(() => {
  /* do something with */ page();
});

return (
  <nav class="pagination">
    <For each={paginationProps()}>{props => <button {...props} />}</For>
  </nav>
);
```

In order to allow linking the pages manually, there is a non-enumerable page property in the props object:

```tsx
const [paginationProps, page, setPage] = createPagination({ pages: 100 });

createEffect(() => {
  /* do something with */ page();
});

return (
  <nav class="pagination">
    <ul>
      <For each={paginationProps()}>
        {props => (
          <li>
            <A href={`?page=${props.page}`} {...props} />
          </li>
        )}
      </For>
    </ul>
  </nav>
);
```

#### Ellipsis

This does away with the duplication of `[First]` and `[1]` and `[Last]` and its respective page. You merely need to set the `showEllipsis` option and handle the `inert` attribute for the ellipsis if not already supported.

In this mode, the first and last page are always present, and while the `maxPages` option will still reflect the number of page items that are displayed, each visible ellipsis will take the place of a page item. Also, the `[First]` and `[Last]` buttons are always disabled, regardless of settings.

The first and last page, both ellipses and the current page need at least 5 page items. With a `maxPages` below 5, some of them will be missing, e.g. page 7 of 10 with `maxPages: 4` shows `[1]...... [10]`. If you set the `hideEllipsisWithoutRoom` option, a `maxPages` below 5 will show no ellipsis, as if `showEllipsis` was false:

```ts
createPagination({ pages: 10, maxPages: 4, showEllipsis: true, hideEllipsisWithoutRoom: true });
// page 7: [First] [Previous] [5] [6] |7| [8] [Next] [Last]
```

#### TODO

Jump over multiple pages (e.g. +10/-10)

#### createSegment

`items` can be any array of items or an accessor with an array of items; even if the array increases in size, the segment will only change if the growth brings an actual change

`limit` is the limit for the number of items within a segment; this can be a number or an accessor containing a number

`page` is an accessor with the number or the segment page, starting with 1

#### createInfiniteScroll

Combines `IntersectionObserver` with a page-based fetcher to provide an easy way to implement infinite scrolling. The sentinel-based auto-loading is browser-only, but fetching itself isn't: pass `initialPageCount` to request pages during SSR too, so the first page(s) are present in the server-rendered HTML for SEO and perceived speed.

Each page is its own independent async unit, so it can be rendered with `/` for idiomatic suspense and retry, or read via plain `fetching`/`error` signals if you'd rather not use boundaries.

#### How to use it

Prefer plain signals over boundaries? Skip `/` and use `fetching()`/`error()`/`retry()` directly:

```tsx
<For each={pages()}>
  {page => (
    <Show
      when={!page.error()}
      fallback={<button onClick={page.retry}>Retry: {String(page.error())}</button>}
    >
      <Show when={!page.fetching()} fallback={<h4>Loading…</h4>}>
        <For each={page.content()}>{item => <h4>{item}</h4>}</For>
      </Show>
    </Show>
  )}
</For>
```

#### Definition

pages() is the { content, fetching, error, retry } bundle for every page requested so far, in order — feed it directly to . retry() re-runs that page's fetcher and clears its error.

`options.initialPageCount` sets how many pages are requested up front — same fetch/retry/error mechanics as any other page. Defaults to `0` on the server and `1` in the browser; raise it on the server to render initial content into the SSR'd HTML.

`end` is `true` once a page fetch returns zero items. A failed page does not set `end` — the sentinel just pauses auto-loading until that page is retried.

`reset()` disposes every page's reactive state and starts over from `initialPageCount` pages. It does not abort an in-flight fetch — if one resolves or rejects after disposal, its result is ignored by the same stale-request check `retry()` relies on.

## Refs · Resize observer · Resource

### Refs

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/refs/README.md)

#### @solid-primitives/refs

Collection of primitives, components and directives that help managing references to JSX elements, keeping track of mounted/unmounted elements.

#### Primitives

`mergeRefs` - Utility for chaining multiple `ref` assignments with `props.ref` forwarding.

`resolveElements` - Utility for resolving recursively nested JSX children to a single element or an array of elements.

`resolveFirst` - Utility for resolving recursively nested JSX children in search of the first element that matches a predicate.

\- Get up-to-date references of the multiple children elements.

\- Get up-to-date reference to a single child element.

#### mergeRefs

Utility for chaining multiple `ref` assignments with `props.ref` forwarding.

#### resolveElements

Utility for resolving recursively nested JSX children to a single element or an array of elements using a predicate.

#### How to use it

`resolveElements`'s API is similar to Solid's `children` helper. It accepts a function that returns JSX children and a predicate function that filters the elements.

```tsx
function Button(props: ParentProps) {
  const children = resolveElements(() => props.children);
  //      ^?: Accessor<Element | Element[] | null>

  return (
    // Similarly to `children` helper, a `toArray` method is available
    <For each={children.toArray()}>
      {child => (
        <div>
          {child.localName}: {child}
        </div>
      )}
    </For>
  );
}
```

#### Using a custom predicate

The default predicate is `el =&gt; el instanceof Element`. You can provide a custom predicate to `resolveElements` to filter the elements.

```tsx
const els = resolveElements(
  () => props.children,
  (el): el is HTMLDivElement => el instanceof HTMLDivElement,
);

els(); // => HTMLDivElement | HTMLDivElement[] | null
```

On the server side the custom predicate will be ignored, but can be overridden by passing it as a third argument.

The default predicate can be imported from `@solid-primitives/refs`:

```tsx
import { defaultElementPredicate } from "@solid-primitives/refs";
```

On the client it uses `instanceof Element` check, on the server it checks for the object with `t` property. (generated by compiling JSX)

#### resolveFirst

Utility for resolving recursively nested JSX children in search of the first element that matches a predicate.

#### How to use it

`resolveFirst` matches the API of `resolveElements` but returns only the first element that matches the predicate.

```tsx
function Button(props: ParentProps) {
  const child = resolveFirst(() => props.children);
  //     ^?: Accessor<Element | null>

  return (
    <div>
      {child()?.localName}: {child()}
    </div>
  );
}
```

`resolveFirst` also accepts a custom predicate as a second argument. See `Using a custom predicate` section for more details.

```tsx
import { render } from "@solidjs/web";
import { createSignal, Show } from "solid-js";
import { Ref } from "@solid-primitives/refs";

function Demo() {
  const [bold, setBold] = createSignal(true);
  const [el, setEl] = createSignal<Element | undefined>();
  return (
    <>
      <button onClick={() => setBold(v => !v)}>Toggle</button>
      <p>current ref: &lt;{el()?.localName ?? "undefined"}&gt;</p>
      <Ref ref={setEl}>
        <Show when={bold()} fallback={<i>italic</i>}>
          <b>bold</b>
        </Show>
      </Ref>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### Ref

Type for the `ref` prop

```ts
export type Ref<T> = T | ((el: T) => void) | undefined | Ref<T>[];
```

#### RefProps

Component properties with types for `ref` prop

```ts
interface RefProps<T> {
  ref?: Ref<T>;
}
```

### Resize observer

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/resize-observer/README.md)

#### @solid-primitives/resize-observer

Reactive primitives for observing resizing of HTML elements.

`makeResizeObserver` — Instantiate a new ResizeObserver that automatically get's disposed on cleanup.

`createResizeObserver` — Create resize observer instance, listening for changes to size of reactive element targets array.

`createVisualViewport` — Reactive visual viewport size, offsets and pinch-zoom scale.

`createWindowSize` — Creates a reactive store-like object of current width and height dimensions of the browser window.

`createElementSize` — Creates a reactive store-like object of current width and height dimensions of html element.

#### makeResizeObserver

Instantiate a new ResizeObserver that automatically get's disposed on cleanup.

#### How to use it

`makeResizeObserver` returns `observe` and `unobserve` functions for managing targets.

```ts
import { makeResizeObserver } from "@solid-primitives/resize-observer";

const { observe, unobserve } = makeResizeObserver(handleObserverCallback, { box: "content-box" });
observe(document.body);
observe(ref);

function handleObserverCallback(entries: ResizeObserverEntry[]) {
  for (const entry of entries) {
    console.log(entry.contentRect.width);
  }
}
```

#### Disposing

`makeResizeObserver` will dispose itself with it's parent reactive owner.

To dispose early, wrap the primitive with a `createRoot`.

```ts
const { dispose } = createRoot(dispose => {
  const { observe, unobserve } = makeResizeObserver(handleObserverCallback);
  return { dispose, observe, unobserve };
});
// dispose early
dispose();
```

#### createResizeObserver

Create resize observer instance, listening for changes to size of reactive element targets array.

Disposes automatically itself with it's parent reactive owner.

#### Reactive targets

The `targets` argument can be a reactive signal or top-level store array.

```ts
const [targets, setTargets] = createSignal([document.body]);
createResizeObserver(targets, ({ width, height }, el) => {});
// updating the signal will unobserve removed elements and observe added ones
setTargets(p => [...p, element]);

// createResizeObserver supports top-level store arrays too
const [targets, setTargets] = createStore([document.body]);
createResizeObserver(targets, ({ width, height }, el) => {});
setTargets(prev => [...prev, element]);
```

#### createVisualViewport

Tracks `window.visualViewport`: size, offsets and pinch-zoom scale. Useful for on-screen keyboard avoidance and pinch-zoom aware overlays. Falls back to `window.innerWidth`/`innerHeight` (scale `1`, zero offsets) when the Visual Viewport API is unsupported.

On the server (and during hydration) the values are `0` with `scale: 1`. They are read in the next animation frame, not inside `hydrate()`.

#### createWindowSize

Creates a reactive store-like object of current width and height dimensions of the browser window.

```tsx
import { render } from "@solidjs/web";
import { createWindowSize } from "@solid-primitives/resize-observer";

function Demo() {
  const size = createWindowSize();
  return (
    <p>
      window: {size.width} x {size.height} (resize the window)
    </p>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### How to use it

On the server and during hydration the values are `0`. They are read in the next animation frame, not inside `hydrate()`, so the read doesn't force a layout flush partway through hydration.

#### useWindowSize

`useWindowSize` is a singleton root primitive. It is providing the same reactive object as `createWindowSize`, but the object instance, signals and event-listeners are shared between dependents, making it more optimized to use in multiple places at once.

```ts
import { useWindowSize } from "@solid-primitives/resize-observer";

const size = useWindowSize();

createEffect(() => {
  size.width; // => number
  size.height; // => number
});
```

#### Media Queries

The `createWindowSize` isn't meant to be used for creating media queries.

If you want a reactive interface for media-queries, please checkout the media package.

#### createElementSize

Creates a reactive store-like object of current width/height and clientWidth/clientHeight dimensions of html element.

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { createElementSize } from "@solid-primitives/resize-observer";

function Demo() {
  const [el, setEl] = createSignal<HTMLTextAreaElement>();
  const size = createElementSize(el);
  return (
    <>
      <textarea ref={setEl}>Resize me</textarea>
      <p>
        width: {Math.round(size.width ?? 0)}, height: {Math.round(size.height ?? 0)}
      </p>
      <p>
        clientWidth: {size.clientWidth}, clientHeight: {size.clientHeight}
      </p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

It uses `ResizeObserver` under the hood—to observe when the element size changes. `width`/`height` come from `getBoundingClientRect` (border-box, affected by CSS transforms); `clientWidth`/`clientHeight` come from the element's `clientWidth`/`clientHeight` properties (padding-box, excludes border/scrollbar, unaffected by CSS transforms).

#### How to use it

`createElementSize` needs to be provided a target. It can be an HTML element, or a reactive signal returning one. Target also takes falsy values to disable tracking.

On the server and during hydration the values are `null`. After hydration, the first size comes from the ResizeObserver's first delivery, which runs after layout, so measuring doesn't force a layout flush partway through hydration. In a client-only render, and whenever the target changes later, the element is measured immediately.

#### Contributors

Thanks to Moshe Udimar for this contribution!

### Resource

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/resource/README.md)

#### @solid-primitives/resource

`solid-js@&gt;=2.0.0` no longer uses resources. You can find most of these helpers for the new version in the `@solid-primitives/async` package.

A collection of composable primitives to augment `createResource`

`createAggregated` - wraps the resource to aggregate data instead of overwriting it

`createDeepSignal` - provides a fine-grained signal for the resource storage option

`makeCache` - wraps the fetcher to cache the responses for a certain amount of time

#### How to use it

Here's an example of all of them combined:

```ts
// abort signal will abort the resource in-flight if it takes more then 10000ms
const [signal, abort] = makeAbortable({ timeout: 10000 });

const fetcher = (url: string) => fetch(url, { signal: signal() }).then(r => r.json());

// cached fetcher will not be called if something for the same URL is still in cache
const [cachedFetcher, invalidate] = makeCache(fetcher, { storage: localStorage });

// works with createResource, or any wrapping API with the same interface
const [data, { refetch }] = createResource(address, fetcher);
const aggregatedData = createAggregated(data);
```

Obviously, you're not limited to resources using fetch. You can use them on any resource you want.

#### createAggregated

Aggregates the output of a resource:

```ts
const aggregated: Accessor<T> = createAggregated(
  resource: Resource<T>, initialValue?: T | U
);
const pages = createAggregated(currentPage, []);
```

null will not overwrite undefined

if the previous value is an Array, incoming values will be appended

if any of the values are Objects, the current one will be shallow-merged into the previous one

if the previous value is a string, more string data will be appended

otherwise the incoming data will be put into an array

Objects and Arrays are re-created on each operation, but the values will be left untouched, so  should work fine.

#### createDeepSignal

Usually resources in Solid.js are immutable. Every time the resource updates, every subscriber of it is updated. Starting with Solid.js 1.5, `createResource` allows to receive a function returning something akin to a signal in `options.storage`. This allows to provide the underlying storage for the resource in order to change its reactivity. This allows to add fine-grained reactivity to resources so that you can subscribe to nested properties and only trigger updates as they actually occur:

```ts
// this adds fine-grained reactivity to the contents of data():
const [data, { refetch }] = createResource(fetcher, { storage: createDeepSignal });
```

Warning &gt; if your resource is a deep signal, you can no longer rely on reactive changes to the base signal. If you want to combine this with `createAggregated`, you will need to wrap the resource to either call `deepTrack` or read one of the reactive parts that you know for certain will change every time:

```ts
import { deepTrack } from "@solid-primitives/deep";

const [data] = createResource(source, fetcher, { storage: createDeepSignal });
const aggregated = makeAggregated(() => deepTrack(data()));
```

#### makeAbortable

Orchestrates AbortController creation and aborting of abortable fetchers, either on refetch or after a timeout, depending on configuration:

```ts
// definition
const [
  signal: AbortSignal,
  abort: () => void,
  filterErrors: <E>(err: E) => E instanceof AbortError ? void : E
] = makeAbortable({
  timeout?: 10000,
  noAutoAbort?: true,
});

// usage
const fetcher = (url: string) => fetch(
  url, { signal: signal() }
).then(r => r.json(), filterErrors);
```

The `signal` function always returns a signal that is not yet aborted; if `noAutoAbort` is not set to true, calling it will also abort a previous signal, if present

The `abort` callback will always abort the current signal

If `timeout` is set, the signal will be aborted after that many Milliseconds

The `filterErrors` function can be used to filter out abort errors

#### createAbortable

This function does exactly the same as `makeAbortable`, but also automatically aborts on cleanup. Only use within a reactive scope.

#### makeCache

Creates a caching fetcher, with the ability to persist the cache, to invalidate entries and manage expired entries:

```ts
const [
  fetcher: ResouceFetcher<S, T>,
  invalidate: ((source?: S) => void) & { all: () => void },
  expired: Accessor<{ source: S, data: T }>
] =
  makeCache(
    fetcher: ResourceFetcher<S, T>,
    options?: {
      cache?: Record<string, { source: S, data: T }>,
      expires?: number | (entry: { source: S, data: T }) => number,
      storage?: Storage,
      storageKey?: string,
    }
  );
```

Wraps the fetcher to use a cache. Returns the wrapped fetcher, an invalidate callback that requires the source to invalidate the request and a signal accessor with the last automatically invalidated request.

`cache` - allows to use a local cache instead of the global one

`expires` - allows to define a custom timeout; either accepts a number or a function that receives an object with source and data of the request and returns a number in Milliseconds

`serialize` - a tuple [serialize, deserialize] used for persistence, default is `[JSON.stringify, JSON.parse]`

`sourceHash` - a function receiving the source (true if none is used) and returns a hash string

`storage` - a storage like localStorage to persist the cache over reloads

`storageKey` - the key which is used to store the cache in the storage

⚠ the default sourceHash function works with simple types as well as Headers and Maps, but will fail on recursive objects and will throw on Symbols. It should work for simple `RequestInit` type objects and is pretty small.

#### makeRetrying

Creates a fetcher that retries multiple times in case of errors.

```ts
const fetcher = makeRetrying(url => fetch(url).then(r => r.json()), { retries: 5, delay: 500 });
```

Receives the fetcher and an optional options object and returns a wrapped fetcher that retries on error after a delay multiple times.

## Scheduled · Signal builders · Storage

### Scheduled

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/scheduled/README.md)

#### @solid-primitives/scheduled

Primitives for creating scheduled — throttled or debounced — callbacks and derived values.

`debounce` - Creates a callback that is debounced and cancellable.

`throttle` - Creates a callback that is throttled and cancellable.

`scheduleIdle` - Creates a callback throttled using `window.requestIdleCallback()`.

`leading` - Creates a scheduled and cancellable callback that will be called on leading edge.

`leadingAndTrailing` - Calls on the leading edge once, then on the trailing edge.

`createDebounced` - Creates a derived accessor with a debounced value.

`createThrottled` - Creates a derived accessor with a throttled value.

`createScheduled` - Creates a signal used for scheduling execution of solid computations by tracking.

#### debounce

Creates a callback that is debounced and cancellable. The debounced callback is called on trailing edge.

The timeout will be automatically cleared on root dispose.

#### throttle

Creates a callback that is throttled and cancellable. The throttled callback is called on trailing edge.

#### scheduleIdle

Creates a callback throttled using `window.requestIdleCallback()`. (MDN reference)

The throttled callback is called on trailing edge.

`requestIdleCallback` is not available in Safari. If it's not available, `scheduleIdle` will fallback to `throttle` with default timeout. (callbacks will be batched using setTimeout instead)

#### leading

Creates a scheduled and cancellable callback that will be called on leading edge.

#### leadingAndTrailing

Creates a scheduled and cancellable callback that will be called on leading edge for the first call, and trailing edge thereafter.

#### createDebounced

Creates a derived accessor whose value is debounced on the trailing edge.

The initial value is available synchronously. While a change is held back, the accessor keeps returning the previous value and `isPending(debouncedQuery)` is `true`. When the source has been quiet for `wait` milliseconds, the latest value lands through the reactive graph. If the source is itself async, its first answer follows Solid's normal `Loading` path; subsequent changes use the normal pending machinery.

#### Options

The default is trailing-only (`leading: false`, `trailing: true`).

`leading: false, trailing: false` is a type error.

#### createThrottled

Creates a derived accessor whose value is throttled on the trailing edge.

```tsx
import { render } from "@solidjs/web";
import { createSignal, isPending } from "solid-js";
import { createThrottled } from "@solid-primitives/scheduled";

function Demo() {
  const [clicks, setClicks] = createSignal(0);
  const throttledClicks = createThrottled(clicks, 1_000);
  return (
    <>
      <button onClick={() => setClicks(n => n + 1)}>Click rapidly</button>
      <p>
        clicks: {clicks()} / throttled: {throttledClicks()} / pending:{" "}
        {String(isPending(throttledClicks))}
      </p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

The first change opens a fixed window of `wait` milliseconds. Changes made during that window are coalesced into its trailing value and do not reset the timer. While the value is held back, the accessor keeps returning the previous value and `isPending(throttledClicks)` is `true`.

#### createScheduled

Creates a signal used for scheduling execution of solid computations by tracking.

```tsx
import { render } from "@solidjs/web";
import { createMemo, createSignal } from "solid-js";
import { createScheduled, debounce } from "@solid-primitives/scheduled";

function Demo() {
  const [count, setCount] = createSignal(0);
  const scheduled = createScheduled(fn => debounce(fn, 800));
  const debouncedCount = createMemo((prev?: number) => {
    const value = count();
    return scheduled() ? value : (prev ?? 0);
  });
  return (
    <>
      <button onClick={() => setCount(n => n + 1)}>Increment</button>
      <p>count: {count()}</p>
      <p>debounced count: {debouncedCount()}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### How to use it

`createScheduled` takes only one parameter - a `schedule` function. This function is called with a callback that should be scheduled. It should return a function for triggering the timeout.

```ts
// e.g. with debounce
createScheduled(fn => debounce(fn, 1000));
// e.g. with throttle
createScheduled(fn => throttle(fn, 1000));
// e.g. with leading debounce
createScheduled(fn => leading(debounce, fn, 1000));
// e.g. with leading throttle
createScheduled(fn => leading(throttle, fn, 1000));
```

It returns a signal that can be used to schedule execution of a solid computation. The signal returns `true` if it's dirty _(callback should be called)_ and `false` otherwise.

#### Scheduling explanation

This package provides 4 different methods for scheduling a callback. Pick one that suits your application.

```
TOP: scheduled function triggered
BOTTOM: called user callback

1. debounce
2. throttle
3. leading debounce
4. leading throttle
5. leadingAndTrailing debounce
6. leadingAndTrailing throttle

   █   █     █
------------------------>
1.                  █
2.        █         █
3. █
4. █         █
5. █                █
6. █      █         █
```

### Signal builders

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/signal-builders/README.md)

#### @solid-primitives/signal-builders

A collection of chainable, composable reactive computations — Signal Builders — for common array, object, number, string, and type-conversion operations.

#### Usage

Each builder wraps its computation in `createMemo`, so results only update when the computed value actually changes. Builders must be called inside a reactive owner (a component body or `createRoot`), and computations should be kept pure — avoid side effects inside them.

#### Boolean

`toggle` — wraps a boolean setter with a function that flips the current value

#### Array

`push` — append items to an array

`drop` — remove n items from the start

`dropRight` — remove n items from the end

`filterOut` — remove all occurrences of a specific item

`remove` — remove the first occurrence of a specific item

`removeItems` — remove multiple specific items

`flatten` — flatten one level of nesting

`filterInstance` — keep only items that are instances of the specified classes

`filterOutInstance` — remove items that are instances of the specified classes

#### push

Reactively appends items (signals or plain values) to an array, returning a new array.

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { push } from "@solid-primitives/signal-builders";

function Demo() {
  const [fruits, setFruits] = createSignal(["apples", "bananas"]);
  const [extra, setExtra] = createSignal("kiwis");
  const list = push(fruits, extra, "avocados");
  return (
    <>
      <input value={extra()} onInput={e => setExtra(e.currentTarget.value)} />
      <button onClick={() => setFruits(f => [...f, "pears"])}>Add pears to source</button>
      <p>{list().join(", ")}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### filter

Reactive `Array.prototype.filter()` — the predicate may read signals.

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { filter } from "@solid-primitives/signal-builders";

function Demo() {
  const [min, setMin] = createSignal(3);
  const kept = filter([7, 3, 9, 1, 5, 8], n => n >= min());
  return (
    <>
      <button onClick={() => setMin(m => (m + 2) % 10)}>Next threshold</button>
      <p>
        ≥ {min()}: {kept().join(", ")}
      </p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### sort

Reactive `Array.prototype.sort()` returning a sorted copy; the source array is not mutated.

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { sort } from "@solid-primitives/signal-builders";

function Demo() {
  const [list, setList] = createSignal([7, 3, 9, 1]);
  const [desc, setDesc] = createSignal(false);
  const sorted = sort(list, (a, b) => (desc() ? b - a : a - b));
  const addRandom = () => setList(l => [...l, Math.round(Math.random() * 20)]);
  return (
    <>
      <button onClick={() => setDesc(d => !d)}>{desc() ? "Descending" : "Ascending"}</button>
      <button onClick={addRandom}>Add random</button>
      <p>source: {list().join(", ")}</p>
      <p>sorted: {sorted().join(", ")}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### map

Reactive `Array.prototype.map()` — the mapping function may read signals.

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { map } from "@solid-primitives/signal-builders";

function Demo() {
  const [factor, setFactor] = createSignal(2);
  const scaled = map([1, 2, 3, 4], n => n * factor());
  return (
    <>
      <button onClick={() => setFactor(f => f + 1)}>× {factor()}</button>
      <p>{scaled().join(", ")}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### Object

`omit` — copy an object without the specified keys

`pick` — copy an object with only the specified keys

`get` — read a value at a key path (up to 6 levels deep)

`merge` — shallow merge of multiple objects

`update` — immutably set a value at a key path; the last argument can be a new value or a setter function `(prev) =&gt; next`

#### get

Reactively reads a value at a key path (up to 6 levels deep).

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { get } from "@solid-primitives/signal-builders";

function Demo() {
  const [user, setUser] = createSignal({ name: "Ada", address: { city: "London" } });
  const city = get(user, "address", "city");
  const move = () =>
    setUser(u => ({ ...u, address: { city: u.address.city === "London" ? "Paris" : "London" } }));
  return (
    <>
      <button onClick={move}>Move</button>
      <p>city: {city()}</p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### merge

Reactively shallow-merges objects; later arguments override earlier ones.

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { merge } from "@solid-primitives/signal-builders";

function Demo() {
  const [size, setSize] = createSignal(16);
  const options = merge({ color: "blue", size: 12 }, () => ({ size: size() }));
  return (
    <>
      <button onClick={() => setSize(s => s + 2)}>Bigger</button>
      <pre>{JSON.stringify(options())}</pre>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### update

Reactively and immutably sets a value at a key path; the last argument is a value, signal or `(prev) =&gt; next` setter.

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { update } from "@solid-primitives/signal-builders";

function Demo() {
  const [last, setLast] = createSignal("Solid");
  const user = update({ name: { first: "John", last: "Doe" } }, "name", "last", last);
  return (
    <>
      <input value={last()} onInput={e => setLast(e.currentTarget.value)} />
      <pre>{JSON.stringify(user())}</pre>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### Convert

`string` — convert a value to a string

`float` — parse a string as a float (`Number.parseFloat`)

`int` — parse a string as an integer (`Number.parseInt`)

`join` — join an array into a string with a separator

#### Number

`clamp` — constrain a value between min and max

#### add

Reactive `a + b + c +...` for numbers (or string concatenation).

```tsx
import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { add } from "@solid-primitives/signal-builders";

function Demo() {
  const [a, setA] = createSignal(2);
  const [b, setB] = createSignal(3);
  const sum = add(a, b, 10);
  return (
    <>
      <button onClick={() => setA(n => n + 1)}>a + 1</button>
      <button onClick={() => setB(n => n + 1)}>b + 1</button>
      <p>
        {a()} + {b()} + 10 = {sum()}
      </p>
    </>
  );
}

render(() => <Demo />, document.getElementById("app")!);
```

#### clamp

Reactively constrains a value between `min` and `max` (inclusive).

#### String

`capitalize` — capitalize the first character and lowercase the rest

`template` — reactive tagged template literal

#### template

Reactive tagged template literal; interpolations can be signals or plain values.

### Storage

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/storage/README.md)

#### @solid-primitives/storage

Creates a primitive to reactively access both synchronous and asynchronous persistent storage APIs similar to `localStorage`.

#### makePersisted

Persists a signal or store to a storage API and restores it on the next load.

`makePersisted` allows you to persist a signal or store in any synchronous or asynchronous Storage API:

```ts
const [signal, setSignal, init] = makePersisted(createSignal("initial"), {storage: sessionStorage});
const [store, setStore, init] = makePersisted(createStore({test: true}), {name: "testing"});
type PersistedOptions<Type, StorageOptions> = {
  // localStorage is default
  storage?: Storage | StorageWithOptions | AsyncStorage | AsyncStorageWithOptions | LocalForage,
  // only required for storage APIs with options
  storageOptions?: StorageOptions,
  // key in the storage API
  name?: "...",
  // defer initialization in order to avoid hydration mismatches in SSR settings
  hydrated?: true,
  // JSON.stringify is the default
  serialize?: (value: Type) => value.toString(),
  // JSON.parse is the default
  deserialize?: (value: string) => Type(value),
  // sync API (see below)
  sync?: PersistenceSyncAPI,
  // merge stored data onto the initial value instead of replacing it (see below)
  merge?: boolean | ((stored: Type, initial: Type) => Type),
};
```

if no storage is given in options, `localStorage` is used

if no name is given in options, a unique identifier from `solid-js` will be the default

initial values of signals or stores are not persisted, so they can be safely changed

values persisted in asynchronous storage APIs will not overwrite already changed signals or stores

setting a persisted signal to undefined or null will remove the item from the storage

to use `makePersisted` with other state management APIs, you need some adapter that will project your API to either the output of `createSignal` or `createStore`

using `makePersisted` in an SSR scenario where you have different values on the server and the client might lead to hydration mismatches; use the `hydrated` option to defer the initialization so both values are the same

`makePersisted` can be called anywhere, including inside a component body: restoring a stored value is an external write, so the signal does not have to be created with the `ownedWrite` option

The fourth returned value is a `dispose` function. Call it to unsubscribe from sync events and cancel pending initialization. Cleanup is explicit; to tie it to a Solid owner, register it with `onCleanup`:

```ts
const [value, setValue, init, dispose] = makePersisted(createSignal("initial"));
onCleanup(dispose);
```

Custom sync subscriptions can return an unsubscribe function, which `dispose` will call.

#### Keeping defaults for new keys with merge

By default, a stored value replaces the initial value completely. If you later add keys to the initial value of a store (or an object in a signal), users with older persisted data would not get them. Use the `merge` option to apply the stored value on top of the initial value instead:

`merge: true` deep-merges plain objects; arrays and all other stored values replace the default as a whole, and keys only present in the storage are kept

the merge is always done onto the initial value (captured when `makePersisted` is called), both for the initial load and for values received from the `sync` API, so keys removed elsewhere are not resurrected from the current state

the merged defaults are not written to the storage until the next write, just like initial values

it works together with `hydrated` and asynchronous storages

if the initial value is still pending when `makePersisted` is called (an async `createSignal`, `createOptimistic` or store), there are no defaults to merge onto: `merge: true` uses the stored data as is, and a merge function receives `undefined` as `initial`

#### Using makePersisted with Loading

In case you are using an asynchronous storage and want the initialisation mesh into Suspense instead of mixing it with Show, we provide the output of the initialisation as third part of the returned tuple:

```ts
const [state, setState, init] = makePersisted(createStore({}), {
  name: "state",
  storage: localForage,
});
// run the memo so it hits the Loading boundary
createMemo(() => init)();
```

Now Loading should be blocked until the initialisation is resolved.

#### LocalStorage, SessionStorage

In the browser, we already have `localStorage`, which persists values for the same hostname indefinitely, and `sessionStorage`, which does the same for the duration of the browser session, but loses persistence after closing the browser.

#### CookieStorage

As another storage, `cookieStorage` from this package can be used, which is a `localStorage`-like API to set cookies. It will work in the browser and on solid-start, by parsing the `Cookie` and `Set-Cookie` header and altering the `Set-Cookie` header. Using it in the server without solid-start will not cause errors, but reading and setting cookies will not work, unless you supply `getRequestHeaders() =&gt; Headers` and `getResponseHeaders =&gt; Headers` to the options.

```ts
// for example, in express.js request and response headers can usually be accessed like this:
const cs = cookieStorage.withOptions({
  getRequestHeaders: () => req.headers,
  getResponseHeaders: () => res.headers,
});
```

Please mind that `cookieStorage` doesn't care about the path and domain when reading cookies. This might cause issues &gt; when using multiple cookies with the same key, but different path or domain.

`cookieStorage` has been augmented with the `.withOptions` method that binds options to the other methods. This allows you to use predefined options for your persisted state:

```ts
const [state, setState] = makePersisted(createSignal(), {
  storage: cookieStorage.withOptions({ expires: new Date(+new Date() + 3e10) }),
});
```

## Transition group

### Transition group

[Source · solidjs-community/solid-primitives](https://github.com/solidjs-community/solid-primitives/blob/main/packages/transition-group/README.md)

#### @solid-primitives/transition-group

Provides reactive primitives for implementing transition effects on a group of elements, or your own ` and ` components.

`createSwitchTransition` - Create an element transition interface for switching between single elements.

`createListTransition` - Create an element list transition interface for changes to the list of elements.

#### createSwitchTransition

Create an element transition interface for switching between single elements. It can be used to implement own transition effect, or a custom -like component.

#### How to use it

It will observe the source and return a signal with array of elements to be rendered (current one and exiting ones).

`source` a signal with the current element. Any nullish value will mean there is no element. Any object can used as the source, but most likely you will want to use a `HTMLElement` or `SVGElement`.

`onEnter` - a function to be called when a new element is entering. It receives the element and a callback to be called when the transition is done.

`onExit` - a function to be called when an exiting element is leaving. It receives the element and a callback to be called when the transition is done.

`mode` - transition mode. Defaults to `"parallel"`. Other options are `"out-in"` and `"in-out"`.

`appear` - whether to run the transition on the initial element. Defaults to `false`.

If enabled, the initial element will still be included in the initial render (for SSR), but the transition fill happen when the first client-side effect is run. So to avoid the initial element to be visible, you can set the initial element's style to `display: none` and set it to `display: block` in the `onEnter` callback.

Returns a signal with an array of the current element and exiting previous elements.

```ts
import { createSwitchTransition } from "@solid-primitives/transition-group";

const [el, setEl] = createSignal<HTMLDivElement>();

const rendered = createSwitchTransition(el, {
  onEnter(el, done) {
    // the enter callback is called before the element is inserted into the DOM
    // so run the animation in the next animation frame / microtask
    queueMicrotask(() => {
      /*...*/
    });
  },
  onExit(el, done) {
    // the exitting element is kept in the DOM until the done() callback is called
  },
});

// change the source to trigger the transition
setEl(refToHtmlElement);
```

#### Resolving JSX

Usually the source will be a JSX element, and you will want to resolve it to a DOM element before passing it to `createSwitchTransition`. It leaves the resolving to you, so you can do it in any way you want.

For example, you can `children` helper from `solid-js`, to get the first found HTML element.

```ts
import { children } from "solid-js";
import { createSwitchTransition } from "@solid-primitives/transition-group";

const resolved = children(() => props.children);
const filtered = createMemo(() => resolved.toArray().find(el => el instanceof HTMLElement));
return createSwitchTransition(filtered, {/*...*/});
```

Or use a `resolveFirst` helper from `@solid-primitives/refs`

```ts
import { resolveFirst } from "@solid-primitives/refs";
import { createSwitchTransition } from "@solid-primitives/transition-group";

const resolved = resolveFirst(() => props.children);
return createSwitchTransition(resolved, {/*...*/});
```

#### createListTransition

Create an element list transition interface for changes to the list of elements. It can be used to implement own transition effect, or a custom -like component.

#### How to use it

It will observe the source and return a signal with array of elements to be rendered (current ones and exiting ones).

`source` a signal with the current list of elements. Any object can used as the element, but most likely you will want to use a `HTMLElement` or `SVGElement`.

`onChange` - a function to be called when the list changes. It receives the list of added elements, removed elements, and moved elements. It also receives a callback to be called when the removed elements are finished animating (they can be removed from the DOM).

`appear` - whether to run the transition on the initial elements. Defaults to `false`.

If enabled, the initial elements will still be included in the initial render (for SSR), but the transition fill happen when the first client-side effect is run. So to avoid the initial elements to be visible, you can set the initial element's style to `display: none` and set it to `display: block` in the `onChange` callback.

`exitMethod` - This controls how the elements exit.

`"remove"` removes the element immediately.

`"move-to-end"` (default) will move elements which have exited to the end of the array.

`"keep-index"` will splice them in at their previous index.

Returns a signal with an array of the current elements and exiting previous elements.

```ts
import { createListTransition } from "@solid-primitives/transition-group";

const [els, setEls] = createSignal<HTMLElement[]>([]);

const rendered = createListTransition(els, {
  onChange({ list, added, removed, unchanged, finishRemoved }) {
    // the callback is called before the added elements are inserted into the DOM
    // so run the animation in the next animation frame / microtask
    queueMicrotask(() => {
      /*...*/
    });

    // the removed elements are kept in the DOM until the finishRemoved() callback is called
    finishRemoved(removed);
  },
});

// change the source to trigger the transition
setEls([...refsToHTMLElements]);
```

#### Resolving JSX

Usually the source will be a JSX Element, and you will want to resolve it to a list of DOM elements before passing it to `createListTransition`. It leaves the resolving to you, so you can do it in any way you want.

For example, you can `children` helper from `solid-js`, and filter out non-HTML elements:

```ts
import { children } from "solid-js";
import { createListTransition } from "@solid-primitives/transition-group";

const resolved = children(() => props.children);
const filtered = createMemo(() => resolved.toArray().filter(el => el instanceof HTMLElement));
return createListTransition(filtered, {/*...*/});
```

Or use a `resolveElements` helper from `@solid-primitives/refs`

```ts
import { resolveElements } from "@solid-primitives/refs";
import { createSwitchTransition } from "@solid-primitives/transition-group";

const resolved = resolveElements(() => props.children);
return createListTransition(resolved.toArray, {/*...*/});
```

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- solidjs-community/solid-primitives contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
