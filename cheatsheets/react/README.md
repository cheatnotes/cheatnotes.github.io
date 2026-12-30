# React Cheat Sheet

**React 19 · Vite · JSX**

Compose React components with hooks, controlled inputs, immutable updates, effects and reducers. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## React commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. Use npm in a trusted project. Check the package name before accepting an npx installation prompt. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://react.dev/learn/build-a-react-app-from-scratch) · 32 commands

### Start a project

**Change** · Scaffold a React client with JSX and Fast Refresh. Enter lab and run npm install before starting Vite.

```bash
npm create vite@latest lab -- --template react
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

**Check** · Trace which dependency introduced react before changing an indirect version. Run from the application root after installation.

```bash
npm explain react
```

**Check** · Query the registry for the latest tagged release of react. Compare with the local version before following release-specific advice.

```bash
npm view react version
```

**Check** · Show every resolved copy of react. Multiple versions can explain incompatible type definitions or unexpected runtime behavior.

```bash
npm ls react
```

**Change** · Ask npm to calculate an install plan. Review proposed additions before making changes to the lockfile.

```bash
npm install --dry-run
```

**Check** · Check where package requests go. A private mirror may lag behind public releases or require separate access.

```bash
npm config get registry
```

### React rendering

**Check** · Check the renderer-facing React release before adopting APIs introduced in React 19.

```bash
node -p "require('react').version"
```

**Check** · Compare the DOM renderer with React core. A mismatched pair can cause hooks or hydration errors.

```bash
npm ls react-dom
```

**Check** · Verify automatic JSX runtime resolution from this workspace when the compiler reports a missing module.

```bash
node -e "console.log(require.resolve('react/jsx-runtime'))"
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
npm install react@19 react-dom@19
```

**Change** · Render user text safely. A paragraph contains escaped angle brackets. See Working examples for file placement and prerequisites.

```bash
node label.mjs
```

**Change** · Filter a queue before rendering. The list contains Ship only. See Working examples for file placement and prerequisites.

```bash
node queue.mjs
```

**Change** · Supply context across components. Two price labels show USD and EUR respectively. See Working examples for file placement and prerequisites.

```bash
node currency.mjs
```

## Working examples

Extract Starter ZIP, then open its examples directory in a fresh workspace. These are independent Node.js 24 scripts. Install the packages below in that folder once. The scripts exercise individual framework APIs without requiring a full application build.

Install example dependencies

```bash
npm install react@19 react-dom@19
```

### 1. Render user text safely

Pass untrusted strings as children. React escapes the markup during rendering so the browser displays the submitted text. Static output suits a report that needs no interactive hydration.

Save as label.mjs and run node label.mjs.

```javascript
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
function Note({ text }) {
  return h('p', null, text)
}
console.log(renderToStaticMarkup(h(Note, { text: '<draft>' })))
```

> **Expected result** · A paragraph contains escaped angle brackets.

### 2. Filter a queue before rendering

Use stable record IDs as keys. The filter builds a new list and leaves the original records available for the next render. Keys guide reconciliation and do not appear in HTML.

Save as queue.mjs and run node queue.mjs.

```javascript
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
const rows = [{ id: 2, title: 'Ship', done: false },
              { id: 5, title: 'Plan', done: true }]
const items = rows.filter(r => !r.done)
  .map(r => h('li', { key: r.id }, r.title))
console.log(renderToStaticMarkup(h('ul', null, items)))
```

> **Expected result** · The list contains Ship only.

### 3. Supply context across components

Put formatting preferences in a provider above the component that needs them. Render twice to confirm each root gets its own value without changing a global setting.

Save as currency.mjs and run node currency.mjs.

```javascript
import { createElement as h, createContext, useContext } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
const Currency = createContext('USD')
function Price() {
  return h('b', null, useContext(Currency) + ' 12')
}
for (const value of ['USD', 'EUR']) {
  console.log(renderToStaticMarkup(h(Currency, { value }, h(Price))))
}
```

> **Expected result** · Two price labels show USD and EUR respectively.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `useState` | Own local state |
| `useReducer` | Centralize related transitions |
| `useEffect` | Synchronize an external resource |
| `useRef` | Hold a DOM node or mutable handle |
| `useId` | Associate accessible labels with controls |
| `key` | Preserve identity across list changes |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files.

```bash
npm create vite@latest tasks -- --template react
cd tasks
npm install
npm run dev
```

### Starter file

Save the following in `src/App.jsx`. The starter ZIP in the page header includes the source, the setup commands and this guide.

React renders a snapshot of state. A functional setter receives the latest pending value, which matters when several events queue updates. Derive the count from the array instead of maintaining a separate counter.

```jsx
import { useId, useRef, useState } from 'react';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [open, setOpen] = useState(false);
  const next = useRef(1);
  const id = useId();
  function submit(event) {
    event.preventDefault();
    if (!title.trim()) return;
    const task = { id: next.current++, title: title.trim(), done: false };
    setTasks(old => [...old, task]);
    setTitle('');
  }
  const pending = tasks.filter(t => !t.done);
  return <main>
    <form onSubmit={submit}>
      <label htmlFor={id}>Task</label>
      <input id={id} value={title} onChange={e => setTitle(e.target.value)} />
      <button>Add</button>
    </form>
    <button onClick={() => setOpen(v => !v)}>{open ? 'All' : 'Open only'}</button>
    <p>{pending.length} remaining</p>
    {(open ? pending : tasks).map(t =>
      <label key={t.id}>
        <input type="checkbox" checked={t.done}
          onChange={() => setTasks(old => old.map(x =>
            x.id === t.id ? {...x, done: !x.done} : x))} />
        {t.title}
      </label>)}
  </main>;
}
```

## Extract a row
A controlled row gets its value from the parent. Calling onToggle requests a change without copying the task into another state variable.
```jsx
function Row({ task, onToggle }) {
  return <button aria-pressed={task.done} onClick={() => onToggle(task.id)}>
    {task.title}
  </button>;
}
```

## Reducers for grouped changes
Move transitions outside the component when several handlers need the same rule. A reducer is a pure function, so you can test it without a DOM.
```js
function reduce(tasks, action) {
  switch (action.type) {
    case 'add': return [...tasks, action.task];
    case 'clearDone': return tasks.filter(t => !t.done);
    default: throw new Error('Unknown action');
  }
}
const before = [{id: 1, done: true}];
console.assert(reduce(before, {type: 'clearDone'}).length === 0);
console.assert(before.length === 1);
```
```jsx
// Inside a component after importing useReducer
const [tasks, dispatch] = useReducer(reduce, []);
const clear = () => dispatch({type: 'clearDone'});
```

## Fetch with cancellation
Clear the previous result when the URL changes. The cleanup aborts the old request on unmount or dependency change.
```jsx
import { useEffect, useState } from 'react';
function useTasks(url) {
  const [result, setResult] = useState({ loading: true });
  useEffect(() => {
    const controller = new AbortController();
    setResult({ loading: true });
    fetch(url, {signal: controller.signal})
      .then(r => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then(data => setResult({data}))
      .catch(error => {
        if (!controller.signal.aborted) setResult({error});
      });
    return () => controller.abort();
  }, [url]);
  return result;
}
```

## Focus after submission
Use a ref when changing a browser property that is outside React's render output.
```jsx
const input = useRef(null);
// Attach ref={input} to the input and call this from the submit handler.
const focusInput = () => input.current?.focus();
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
| Typing loses focus | Use stable task IDs and declare child components outside the parent function. |
| Effects repeat continually | Check for a freshly created object in the dependency array. Prefer a primitive URL. |
| Updates disappear | Avoid mutating state or assigning to task.done directly. |

## Further reading

- [React documentation](https://react.dev/learn)
- [Compare with Next.js](../nextjs/)
- [Compare with SolidJS](../solidjs/)


## Practice lab

### An editor loses focus

Add a filter above a list of editable rows. Type into the second row and reorder the list. Keep a stable data ID as the key and compare what happens with an array index. The typed value should follow its record through the move.

## React reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Rendering lists

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/rendering-lists.md)

How to render components from an array using JavaScript's `map()`

How to render only specific components using JavaScript's `filter()`

When and why to use React keys

### Rendering data from arrays

Say that you have a list of content.

```js
<ul>
  <li>Creola Katherine Johnson: mathematician</li>
  <li>Mario José Molina-Pasquel Henríquez: chemist</li>
  <li>Mohammad Abdus Salam: physicist</li>
  <li>Percy Lavon Julian: chemist</li>
  <li>Subrahmanyan Chandrasekhar: astrophysicist</li>
</ul>
```

The only difference among those list items is their contents, their data. You will often need to show several instances of the same component using different data when building interfaces: from lists of comments to galleries of profile images. In these situations, you can store that data in JavaScript objects and arrays and use methods like `map()` and `filter()` to render lists of components from them.

Move the data into an array:

```js
const people = [
  'Creola Katherine Johnson: mathematician',
  'Mario José Molina-Pasquel Henríquez: chemist',
  'Mohammad Abdus Salam: physicist',
  'Percy Lavon Julian: chemist',
  'Subrahmanyan Chandrasekhar: astrophysicist'
];
```

Map the `people` members into a new array of JSX nodes, `listItems`:

```js
const listItems = people.map(person => <li>{person}</li>);
```

Return listItems from your component wrapped in a :

```js
return <ul>{listItems}</ul>;
```

Here is the result:

```js
const people = [
  'Creola Katherine Johnson: mathematician',
  'Mario José Molina-Pasquel Henríquez: chemist',
  'Mohammad Abdus Salam: physicist',
  'Percy Lavon Julian: chemist',
  'Subrahmanyan Chandrasekhar: astrophysicist'
];

export default function List() {
  const listItems = people.map(person =>
    <li>{person}</li>
  );
  return <ul>{listItems}</ul>;
}
```

Each child in a list should have a unique "key" prop.

### Filtering arrays of items

This data can be structured even more.

```js
const people = [{
  id: 0,
  name: 'Creola Katherine Johnson',
  profession: 'mathematician',
}, {
  id: 1,
  name: 'Mario José Molina-Pasquel Henríquez',
  profession: 'chemist',
}, {
  id: 2,
  name: 'Mohammad Abdus Salam',
  profession: 'physicist',
}, {
  id: 3,
  name: 'Percy Lavon Julian',
  profession: 'chemist',
}, {
  id: 4,
  name: 'Subrahmanyan Chandrasekhar',
  profession: 'astrophysicist',
}];
```

Let's say you want a way to only show people whose profession is `'chemist'`. You can use JavaScript's `filter()` method to return just those people. This method takes an array of items, passes them through a “test” (a function that returns `true` or `false`), and returns a new array of only those items that passed the test (returned `true`).

Create a new array of just “chemist” people, `chemists`, by calling `filter()` on the `people` filtering by `person.profession === 'chemist'`:

```js
const chemists = people.filter(person =>
  person.profession === 'chemist'
);
```

Arrow functions implicitly return the expression right after `=&gt;`, so you didn't need a `return` statement:

```js
const listItems = chemists.map(person =>
  <li>...</li> // Implicit return!
);
```

### Keeping list items in order with key

JSX elements directly inside a `map()` call always need keys!

Keys tell React which array item each component corresponds to, so that it can match them up later. This becomes important if your array items can move (e.g. due to sorting), get inserted, or get deleted. A well-chosen `key` helps React infer what exactly has happened, and make the correct updates to the DOM tree.

### Displaying several DOM nodes for each list item

What do you do when each item needs to render not one, but several DOM nodes?

Fragments disappear from the DOM, so this will produce a flat list of `, `, `, `, and so on.

### Where to get your key

Data from a database: If your data is coming from a database, you can use the database keys/IDs, which are unique by nature.

Locally generated data: If your data is generated and persisted locally (e.g. notes in a note-taking app), use an incrementing counter, `crypto.randomUUID()` or a package like `uuid` when creating items.

### Rules of keys

Keys must be unique among siblings. However, it’s okay to use the same keys for JSX nodes in _different_ arrays.

Keys must not change or that defeats their purpose! Don't generate them while rendering.

Imagine that files on your desktop didn't have names. Instead, you'd refer to them by their order -- the first file, the second file, and so on. You could get used to it, but once you delete a file, it would get confusing. The second file would become the first file, the third file would be the second file, and so on.

File names in a folder and JSX keys in an array serve a similar purpose. They let us uniquely identify an item between its siblings. A well-chosen key provides more information than the position within the array. Even if the _position_ changes due to reordering, the `key` lets React identify the item throughout its lifetime.

You might be tempted to use an item's index in the array as its key. In fact, that's what React will use if you don't specify a `key` at all. But the order in which you render items will change over time if an item is inserted, deleted, or if the array gets reordered. Index as a key often leads to subtle and confusing bugs.

Similarly, do not generate keys on the fly, e.g. with `key={Math.random()}`. This will cause keys to never match up between renders, leading to all your components and DOM being recreated every time. Not only is this slow, but it will also lose any user input inside the list items. Instead, use a stable ID based on the data.

## Describing the UI

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/describing-the-ui.md)

How to write your first React component

When and how to create multi-component files

How to add markup to JavaScript with JSX

How to use curly braces with JSX to access JavaScript functionality from your components

How to configure components with props

How to conditionally render components

How to render multiple components at a time

How to avoid confusing bugs by keeping components pure

Why understanding your UI as trees is useful

### Your first component

Read Your First Component to learn how to declare and use React components.

### Importing and exporting components

You can declare many components in one file, but large files can get difficult to navigate. To solve this, you can *export* a component into its own file, and then *import* that component from another file:

```js
import Gallery from './Gallery.js';

export default function App() {
  return (
    <Gallery />
  );
}
```

Read Importing and Exporting Components to learn how to split components into their own files.

### Writing markup with JSX

Each React component is a JavaScript function that may contain some markup that React renders into the browser. React components use a syntax extension called JSX to represent that markup. JSX looks a lot like HTML, but it is a bit stricter and can display dynamic information.

Read Writing Markup with JSX to learn how to write valid JSX.

### JavaScript in JSX with curly braces

Read JavaScript in JSX with Curly Braces to learn how to access JavaScript data from JSX.

### Passing props to a component

React components use *props* to communicate with each other. Every parent component can pass some information to its child components by giving them props. Props might remind you of HTML attributes, but you can pass any JavaScript value through them, including objects, arrays, functions, and even JSX!

```js
export function getImageUrl(person, size = 's') {
  return (
    'https://react.dev/images/docs/scientists/' +
    person.imageId +
    size +
    '.jpg'
  );
}
```

Read Passing Props to a Component to learn how to pass and read props.

### Conditional rendering

Your components will often need to display different things depending on different conditions. In React, you can conditionally render JSX using JavaScript syntax like `if` statements, `&&`, and `? :` operators.

Read Conditional Rendering to learn the different ways to render content conditionally.

### Rendering lists

You will often want to display multiple similar components from a collection of data. You can use JavaScript's `filter()` and `map()` with React to filter and transform your array of data into an array of components.

For each array item, you will need to specify a `key`. Usually, you will want to use an ID from the database as a `key`. Keys let React keep track of each item's place in the list even if the list changes.

Read Rendering Lists to learn how to render a list of components, and how to choose a key.

### Keeping components pure

Minds its own business. It does not change any objects or variables that existed before it was called.

Same inputs, same output. Given the same inputs, a pure function should always return the same result.

By strictly only writing your components as pure functions, you can avoid an entire class of baffling bugs and unpredictable behavior as your codebase grows. Here is an example of an impure component:

```js
let guest = 0;

function Cup() {
  // Bad: changing a preexisting variable!
  guest = guest + 1;
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaSet() {
  return (
    <>
      <Cup />
      <Cup />
      <Cup />
    </>
  );
}
```

You can make this component pure by passing a prop instead of modifying a preexisting variable:

```js
function Cup({ guest }) {
  return <h2>Tea cup for guest #{guest}</h2>;
}

export default function TeaSet() {
  return (
    <>
      <Cup guest={1} />
      <Cup guest={2} />
      <Cup guest={3} />
    </>
  );
}
```

Read Keeping Components Pure to learn how to write components as pure, predictable functions.

### Your UI as a tree

React uses trees to model the relationships between components and modules.

A React render tree is a representation of the parent and child relationship between components.

An example React render tree.

Components near the top of the tree, near the root component, are considered top-level components. Components with no child components are leaf components. This categorization of components is useful for understanding data flow and rendering performance.

## State as a snapshot

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/state-as-a-snapshot.md)

State variables might look like regular JavaScript variables that you can read and write to. However, state behaves more like a snapshot. Setting it does not change the state variable you already have, but instead triggers a re-render.

How setting state triggers re-renders

When and how state updates

Why state does not update immediately after you set it

How event handlers access a "snapshot" of the state

### Setting state triggers renders

The `onSubmit` event handler executes.

`setIsSent(true)` sets `isSent` to `true` and queues a new render.

React re-renders the component according to the new `isSent` value.

Let's take a closer look at the relationship between state and rendering.

### Rendering takes a snapshot in time

"Rendering" means that React is calling your component, which is a function. The JSX you return from that function is like a snapshot of the UI in time. Its props, event handlers, and local variables were all calculated using its state at the time of the render.

Unlike a photograph or a movie frame, the UI "snapshot" you return is interactive. It includes logic like event handlers that specify what happens in response to inputs. React updates the screen to match this snapshot and connects the event handlers. As a result, pressing a button will trigger the click handler from your JSX.

React calls your function again.

Your function returns a new JSX snapshot.

React then updates the screen to match the snapshot your function returned.

As a component's memory, state is not like a regular variable that disappears after your function returns. State actually "lives" in React itself--as if on a shelf!--outside of your function. When React calls your component, it gives you a snapshot of the state for that particular render. Your component returns a snapshot of the UI with a fresh set of props and event handlers in its JSX, all calculated using the state values from that render!

Here's a little experiment to show you how this works. In this example, you might expect that clicking the "+3" button would increment the counter three times because it calls `setNumber(number + 1)` three times.

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 1);
        setNumber(number + 1);
        setNumber(number + 1);
      }}>+3</button>
    </>
  )
}
```

Notice that `number` only increments once per click!

Setting state only changes it for the *next* render. During the first render, `number` was `0`. This is why, in *that render's* `onClick` handler, the value of `number` is still `0` even after `setNumber(number + 1)` was called:

```js
<button onClick={() => {
  setNumber(number + 1);
  setNumber(number + 1);
  setNumber(number + 1);
}}>+3</button>
```

React prepares to change `number` to `1` on the next render.

Even though you called `setNumber(number + 1)` three times, in *this render's* event handler `number` is always `0`, so you set the state to `1` three times. This is why, after your event handler finishes, React re-renders the component with `number` equal to `1` rather than `3`.

You can also visualize this by mentally substituting state variables with their values in your code. Since the `number` state variable is `0` for *this render*, its event handler looks like this:

```js
<button onClick={() => {
  setNumber(0 + 1);
  setNumber(0 + 1);
  setNumber(0 + 1);
}}>+3</button>
```

For the next render, `number` is `1`, so *that render's* click handler looks like this:

```js
<button onClick={() => {
  setNumber(1 + 1);
  setNumber(1 + 1);
  setNumber(1 + 1);
}}>+3</button>
```

This is why clicking the button again will set the counter to `2`, then to `3` on the next click, and so on.

### State over time

Well, that was fun. Try to guess what clicking this button will alert:

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 5);
        alert(number);
      }}>+5</button>
    </>
  )
}
```

If you use the substitution method from before, you can guess that the alert shows "0":

```js
setNumber(0 + 5);
alert(0);
```

But what if you put a timer on the alert, so it only fires _after_ the component re-rendered? Would it say "0" or "5"? Have a guess!

```js
import { useState } from 'react';

export default function Counter() {
  const [number, setNumber] = useState(0);

  return (
    <>
      <h1>{number}</h1>
      <button onClick={() => {
        setNumber(number + 5);
        setTimeout(() => {
          alert(number);
        }, 3000);
      }}>+5</button>
    </>
  )
}
```

Surprised? If you use the substitution method, you can see the "snapshot" of the state passed to the alert.

```js
setNumber(0 + 5);
setTimeout(() => {
  alert(0);
}, 3000);
```

The state stored in React may have changed by the time the alert runs, but it was scheduled using a snapshot of the state at the time the user interacted with it!

A state variable's value never changes within a render, even if its event handler's code is asynchronous. Inside *that render's* `onClick`, the value of `number` continues to be `0` even after `setNumber(number + 5)` was called. Its value was "fixed" when React "took the snapshot" of the UI by calling your component.

You press the "Send" button, sending "Hello" to Alice.

## Responding to events

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/responding-to-events.md)

React lets you add *event handlers* to your JSX. Event handlers are your own functions that will be triggered in response to interactions like clicking, hovering, focusing form inputs, and so on.

Different ways to write an event handler

How to pass event handling logic from a parent component

How events propagate and how to stop them

### Adding event handlers

To add an event handler, you will first define a function and then pass it as a prop to the appropriate JSX tag. For example, here is a button that doesn't do anything yet:

```js
export default function Button() {
  return (
    <button>
      I don't do anything
    </button>
  );
}
```

Declare a function called `handleClick` *inside* your `Button` component.

Implement the logic inside that function (use `alert` to show the message).

Add onClick={handleClick} to the  JSX.

```js
export default function Button() {
  function handleClick() {
    alert('You clicked me!');
  }

  return (
    <button onClick={handleClick}>
      Click me
    </button>
  );
}
```

Are usually defined *inside* your components.

Have names that start with `handle`, followed by the name of the event.

Alternatively, you can define an event handler inline in the JSX:

```jsx
<button onClick={function handleClick() {
  alert('You clicked me!');
}}>
```

Or, more concisely, using an arrow function:

```jsx
<button onClick={() => {
  alert('You clicked me!');
}}>
```

All of these styles are equivalent. Inline event handlers are convenient for short functions.

The difference is subtle. In the first example, the `handleClick` function is passed as an `onClick` event handler. This tells React to remember it and only call your function when the user clicks the button.

In the second example, the `()` at the end of `handleClick()` fires the function *immediately* during rendering, without any clicks. This is because JavaScript inside the JSX `{` and `}` executes right away.

Passing inline code like this won't fire on click—it fires every time the component renders:

```jsx
// This alert fires when the component renders, not when clicked!
<button onClick={alert('You clicked me!')}>
```

Rather than executing the code inside with every render, this creates a function to be called later.

passes the handleClick function.

### Reading props in event handlers

Because event handlers are declared inside of a component, they have access to the component's props. Here is a button that, when clicked, shows an alert with its `message` prop:

```js
function AlertButton({ message, children }) {
  return (
    <button onClick={() => alert(message)}>
      {children}
    </button>
  );
}

export default function Toolbar() {
  return (
    <div>
      <AlertButton message="Playing!">
        Play Movie
      </AlertButton>
      <AlertButton message="Uploading!">
        Upload Image
      </AlertButton>
    </div>
  );
}
```

This lets these two buttons show different messages. Try changing the messages passed to them.

### Passing event handlers as props

Often you'll want the parent component to specify a child's event handler. Consider buttons: depending on where you're using a `Button` component, you might want to execute a different function—perhaps one plays a movie and another uploads an image.

To do this, pass a prop the component receives from its parent as the event handler like so:

```css
button { margin-right: 10px; }
```

`PlayButton` passes `handlePlayClick` as the `onClick` prop to the `Button` inside.

`UploadButton` passes `() =&gt; alert('Uploading!')` as the `onClick` prop to the `Button` inside.

Finally, your Button component accepts a prop called onClick. It passes that prop directly to the built-in browser  with onClick={onClick}. This tells React to call the passed function on click.

If you use a design system, it's common for components like buttons to contain styling but not specify behavior. Instead, components like `PlayButton` and `UploadButton` will pass event handlers down.

### Naming event handler props

Built-in components like ` and ` only support browser event names like `onClick`. However, when you're building your own components, you can name their event handler props any way that you like.

By convention, event handler props should start with `on`, followed by a capital letter.

For example, the `Button` component's `onClick` prop could have been called `onSmash`:

```js
function Button({ onSmash, children }) {
  return (
    <button onClick={onSmash}>
      {children}
    </button>
  );
}

export default function App() {
  return (
    <div>
      <Button onSmash={() => alert('Playing!')}>
        Play Movie
      </Button>
      <Button onSmash={() => alert('Uploading!')}>
        Upload Image
      </Button>
    </div>
  );
}
```

In this example, ` shows that the browser ` (lowercase) still needs a prop called `onClick`, but the prop name received by your custom `Button` component is up to you!

Notice how the `App` component does not need to know *what* `Toolbar` will do with `onPlayMovie` or `onUploadImage`. That's an implementation detail of the `Toolbar`. Here, `Toolbar` passes them down as `onClick` handlers to its `Button`s, but it could later also trigger them on a keyboard shortcut. Naming props after app-specific interactions like `onPlayMovie` gives you the flexibility to change how they're used later.

Make sure that you use the appropriate HTML tags for your event handlers. For example, to handle clicks, use  instead of . Using a real browser  enables built-in browser behaviors like keyboard navigation. If you don't like the default browser styling of a button and want to make it look more like a link or a different UI element, you can achieve it with CSS. Learn more about writing accessible markup.

## Conditional rendering

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/conditional-rendering.md)

How to return different JSX depending on a condition

How to conditionally include or exclude a piece of JSX

Common conditional syntax shortcuts you’ll encounter in React codebases

### Conditionally returning JSX

Notice that some of the `Item` components have their `isPacked` prop set to `true` instead of `false`. You want to add a checkmark (✅) to packed items if `isPacked={true}`.

You can write this as an `if`/`else` statement like so:

```js
if (isPacked) {
  return <li className="item">{name} ✅</li>;
}
return <li className="item">{name}</li>;
```

Try editing what gets returned in either case, and see how the result changes!

Notice how you're creating branching logic with JavaScript's `if` and `return` statements. In React, control flow (like conditions) is handled by JavaScript.

### Conditionally returning nothing with null

In some situations, you won't want to render anything at all. For example, say you don't want to show packed items at all. A component must return something. In this case, you can return `null`:

```js
if (isPacked) {
  return null;
}
return <li className="item">{name}</li>;
```

If `isPacked` is true, the component will return nothing, `null`. Otherwise, it will return JSX to render.

In practice, returning `null` from a component isn't common because it might surprise a developer trying to render it. More often, you would conditionally include or exclude the component in the parent component's JSX. Here's how to do that!

### Conditionally including JSX

In the previous example, you controlled which (if any!) JSX tree would be returned by the component. You may already have noticed some duplication in the render output:

```js
<li className="item">{name} ✅</li>
```

While this duplication isn't harmful, it could make your code harder to maintain. What if you want to change the `className`? You'd have to do it in two places in your code! In such a situation, you could conditionally include a little JSX to make your code more DRY.

JavaScript has a compact syntax for writing a conditional expression -- the conditional operator or "ternary operator".

You can write this:

```js
return (
  <li className="item">
    {isPacked ? name + ' ✅' : name}
  </li>
);
```

You can read it as *"if `isPacked` is true, then (`?`) render `name + ' ✅'`, otherwise (`:`) render `name`"*.

If you're coming from an object-oriented programming background, you might assume that the two examples above are subtly different because one of them may create two different "instances" of . But JSX elements aren't "instances" because they don't hold any internal state and aren't real DOM nodes. They're lightweight descriptions, like blueprints. So these two examples, in fact, *are* completely equivalent. Preserving and Resetting State goes into detail about how this works.

This style works well for simple conditions, but use it in moderation. If your components get messy with too much nested conditional markup, consider extracting child components to clean things up. In React, markup is a part of your code, so you can use tools like variables and functions to tidy up complex expressions.

You can read this as *"if `isPacked`, then (`&&`) render the checkmark, otherwise, render nothing"*.

A JavaScript && expression returns the value of its right side (in our case, the checkmark) if the left side (our condition) is `true`. But if the condition is `false`, the whole expression becomes `false`. React considers `false` as a "hole" in the JSX tree, just like `null` or `undefined`, and doesn't render anything in its place.

Don't put numbers on the left side of `&&`.

To test the condition, JavaScript converts the left side to a boolean automatically. However, if the left side is `0`, then the whole expression gets that value (`0`), and React will happily render `0` rather than nothing.

For example, a common mistake is to write code like `messageCount && New messages`. It's easy to assume that it renders nothing when `messageCount` is `0`, but it really renders the `0` itself!

To fix it, make the left side a boolean: `messageCount &gt; 0 && New messages`.

### Conditionally assigning JSX to a variable

When the shortcuts get in the way of writing plain code, try using an `if` statement and a variable. You can reassign variables defined with `let`, so start by providing the default content you want to display, the name:

```js
let itemContent = name;
```

Use an `if` statement to reassign a JSX expression to `itemContent` if `isPacked` is `true`:

```js
if (isPacked) {
  itemContent = name + " ✅";
}
```

Curly braces open the "window into JavaScript". Embed the variable with curly braces in the returned JSX tree, nesting the previously calculated expression inside of JSX:

```js
<li className="item">
  {itemContent}
</li>
```

## Writing markup with JSX

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/writing-markup-with-jsx.md)

JSX* is a syntax extension for JavaScript that lets you write HTML-like markup inside a JavaScript file. Although there are other ways to write components, most React developers prefer the conciseness of JSX, and most codebases use it.

Why React mixes markup with rendering logic

How JSX is different from HTML

How to display information with JSX

But as the Web became more interactive, logic increasingly determined content. JavaScript was in charge of the HTML! This is why in React, rendering logic and markup live together in the same place—components.

Keeping a button's rendering logic and markup together ensures that they stay in sync with each other on every edit. Conversely, details that are unrelated, such as the button's markup and a sidebar's markup, are isolated from each other, making it safer to change either of them on their own.

Each React component is a JavaScript function that may contain some markup that React renders into the browser. React components use a syntax extension called JSX to represent that markup. JSX looks a lot like HTML, but it is a bit stricter and can display dynamic information. The best way to understand this is to convert some HTML markup to JSX markup.

JSX and React are two separate things. They're often used together, but you *can* use them independently of each other. JSX is a syntax extension, while React is a JavaScript library.

### Converting HTML to JSX

And you want to put it into your component:

```js
export default function TodoList() {
  return (
    // ???
  )
}
```

This is because JSX is stricter and has a few more rules than HTML! If you read the error messages above, they'll guide you to fix the markup, or you can follow the guide below.

Most of the time, React's on-screen error messages will help you find where the problem is. Give them a read if you get stuck!

### 1. Return a single root element

To return multiple elements from a component, wrap them with a single parent tag.

This empty tag is called a *Fragment.* Fragments let you group things without leaving any trace in the browser HTML tree.

JSX looks like HTML, but under the hood it is transformed into plain JavaScript objects. You can't return two objects from a function without wrapping them into an array. This explains why you also can't return two JSX tags without wrapping them into another tag or a Fragment.

### 2. Close all the tags

JSX requires tags to be explicitly closed: self-closing tags like ` must become `, and wrapping tags like `oranges` must be written as `oranges`.

JSX turns into JavaScript and attributes written in JSX become keys of JavaScript objects. In your own components, you will often want to read those attributes into variables. But JavaScript has limitations on variable names. For example, their names can't contain dashes or be reserved words like `class`.

You can find all these attributes in the list of DOM component props. If you get one wrong, don't worry—React will print a message with a possible correction to the browser console.

For historical reasons, `aria-*` and `data-*` attributes are written as in HTML with dashes.

Converting all these attributes in existing markup can be tedious! We recommend using a converter to translate your existing HTML and SVG to JSX. Converters are very useful in practice, but it's still worth understanding what is going on so that you can comfortably write JSX on your own.

React components group rendering logic together with markup because they are related.

## Updating arrays in state

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/updating-arrays-in-state.md)

Arrays are mutable in JavaScript, but you should treat them as immutable when you store them in state. Just like with objects, when you want to update an array stored in state, you need to create a new one (or make a copy of an existing one), and then set state to use the new array.

How to add, remove, or change items in an array in React state

How to update an object inside of an array

How to make array copying less repetitive with Immer

### Updating arrays without mutation

In JavaScript, arrays are just another kind of object. Like with objects, you should treat arrays in React state as read-only. This means that you shouldn't reassign items inside an array like `arr[0] = 'bird'`, and you also shouldn't use methods that mutate the array, such as `push()` and `pop()`.

Instead, every time you want to update an array, you'll want to pass a *new* array to your state setting function. To do that, you can create a new array from the original array in your state by calling its non-mutating methods like `filter()` and `map()`. Then you can set your state to the resulting new array.

Alternatively, you can use Immer which lets you use methods from both columns.

`slice` lets you copy an array or a part of it.

`splice` mutates the array (to insert or delete items).

In React, you will be using `slice` (no `p`!) a lot more often because you don't want to mutate objects or arrays in state. Updating Objects explains what mutation is and why it's not recommended for state.

### Adding to an array

Instead, create a *new* array which contains the existing items *and* a new item at the end. There are multiple ways to do this, but the easiest one is to use the `...` array spread syntax:

```js
setArtists( // Replace the state
  [ // with a new array
    ...artists, // that contains all the old items
    { id: nextId++, name: name } // and one new item at the end
  ]
);
```

The array spread syntax also lets you prepend an item by placing it *before* the original `...artists`:

```js
setArtists([
  { id: nextId++, name: name },
  ...artists // Put old items at the end
]);
```

In this way, spread can do the job of both `push()` by adding to the end of an array and `unshift()` by adding to the beginning of an array. Try it in the sandbox above!

### Removing from an array

Click the "Delete" button a few times, and look at its click handler.

```js
setArtists(
  artists.filter(a => a.id !== artist.id)
);
```

Here, `artists.filter(a =&gt; a.id !== artist.id)` means "create an array that consists of those `artists` whose IDs are different from `artist.id`". In other words, each artist's "Delete" button will filter _that_ artist out of the array, and then request a re-render with the resulting array. Note that `filter` does not modify the original array.

### Transforming an array

If you want to change some or all items of the array, you can use `map()` to create a new array. The function you will pass to `map` can decide what to do with each item, based on its data or its index (or both).

In this example, an array holds coordinates of two circles and a square. When you press the button, it moves only the circles down by 50 pixels. It does this by producing a new array of data using `map()`:

```css
body { height: 300px; }
```

### Replacing items in an array

It is particularly common to want to replace one or more items in an array. Assignments like `arr[0] = 'bird'` are mutating the original array, so instead you'll want to use `map` for this as well.

To replace an item, create a new array with `map`. Inside your `map` call, you will receive the item index as the second argument. Use it to decide whether to return the original item (the first argument) or something else:

```css
button { margin: 5px; }
```

### Inserting into an array

Sometimes, you may want to insert an item at a particular position that's neither at the beginning nor at the end. To do this, you can use the `...` array spread syntax together with the `slice()` method. The `slice()` method lets you cut a "slice" of the array. To insert an item, you will create an array that spreads the slice _before_ the insertion point, then the new item, and then the rest of the original array.

## Synchronizing with effects

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/synchronizing-with-effects.md)

Some components need to synchronize with external systems. For example, you might want to control a non-React component based on the React state, set up a server connection, or send an analytics log when a component appears on the screen. *Effects* let you run some code after rendering so that you can synchronize your component with some system outside of React.

How Effects are different from events

How to declare an Effect in your component

How to skip re-running an Effect unnecessarily

Why Effects run twice in development and how to fix them

Rendering code (introduced in Describing the UI) lives at the top level of your component. This is where you take the props and state, transform them, and return the JSX you want to see on the screen. Rendering code must be pure. Like a math formula, it should only _calculate_ the result, but not do anything else.

Sometimes this isn't enough. Consider a `ChatRoom` component that must connect to the chat server whenever it's visible on the screen. Connecting to a server is not a pure calculation (it's a side effect) so it can't happen during rendering. However, there is no single particular event like a click that causes `ChatRoom` to be displayed.

Effects* let you specify side effects that are caused by rendering itself, rather than by a particular event. Sending a message in the chat is an *event* because it is directly caused by the user clicking a specific button. However, setting up a server connection is an *Effect* because it should happen no matter which interaction caused the component to appear. Effects run at the end of a commit after the screen updates. This is a good time to synchronize the React components with some external system (like network or a third-party library).

Here and later in this text, capitalized "Effect" refers to the React-specific definition above, i.e. a side effect caused by rendering. To refer to the broader programming concept, we'll say "side effect".

### You might not need an Effect

Don't rush to add Effects to your components. Keep in mind that Effects are typically used to "step out" of your React code and synchronize with some *external* system. This includes browser APIs, third-party widgets, network, and so on. If your Effect only adjusts some state based on other state, you might not need an Effect.

### How to write an Effect

Declare an Effect. By default, your Effect will run after every commit.

Specify the Effect dependencies. Most Effects should only re-run *when needed* rather than after every render. For example, a fade-in animation should only trigger when a component appears. Connecting and disconnecting to a chat room should only happen when the component appears and disappears, or when the chat room changes. You will learn how to control this by specifying *dependencies.*

Add cleanup if needed. Some Effects need to specify how to stop, undo, or clean up whatever they were doing. For example, "connect" needs "disconnect", "subscribe" needs "unsubscribe", and "fetch" needs either "cancel" or "ignore". You will learn how to do this by returning a *cleanup function*.

Let's look at each of these steps in detail.

Then, call it at the top level of your component and put some code inside your Effect:

```js
function MyComponent() {
  useEffect(() => {
    // Code here will run after *every* render
  });
  return <div />;
}
```

Every time your component renders, React will update the screen *and then* run the code inside `useEffect`. In other words, `useEffect` "delays" a piece of code from running until that render is reflected on the screen.

Let's see how you can use an Effect to synchronize with an external system. Consider a  React component. It would be nice to control whether it's playing or paused by passing an isPlaying prop to it:

```js
<VideoPlayer isPlaying={isPlaying} />;
```

However, the browser  tag does not have an isPlaying prop. The only way to control it is to manually call the play() and pause() methods on the DOM element. You need to synchronize the value of isPlaying prop, which tells whether the video _should_ currently be playing, with calls like play() and pause().

We'll need to first get a ref to the  DOM node.

## Choosing the state structure

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/choosing-the-state-structure.md)

Structuring state well can make a difference between a component that is pleasant to modify and debug, and one that is a constant source of bugs. Here are some tips you should consider when structuring state.

When to use a single vs multiple state variables

What to avoid when organizing state

How to fix common issues with the state structure

### Principles for structuring state

Group related state. If you always update two or more state variables at the same time, consider merging them into a single state variable.

Avoid contradictions in state. When the state is structured in a way that several pieces of state may contradict and "disagree" with each other, you leave room for mistakes. Try to avoid this.

Avoid redundant state. If you can calculate some information from the component's props or its existing state variables during rendering, you should not put that information into that component's state.

Avoid duplication in state. When the same data is duplicated between multiple state variables, or within nested objects, it is difficult to keep them in sync. Reduce duplication when you can.

Avoid deeply nested state. Deeply hierarchical state is not very convenient to update. When possible, prefer to structure state in a flat way.

The goal behind these principles is to *make state easy to update without introducing mistakes*. Removing redundant and duplicate data from state helps ensure that all its pieces stay in sync. This is similar to how a database engineer might want to "normalize" the database structure to reduce the chance of bugs. To paraphrase Albert Einstein, "Make your state as simple as it can be--but no simpler."

Now let's see how these principles apply in action.

### Group related state

You might sometimes be unsure between using a single or multiple state variables.

Should you do this?

```js
const [x, setX] = useState(0);
const [y, setY] = useState(0);
```

Technically, you can use either of these approaches. But if some two state variables always change together, it might be a good idea to unify them into a single state variable. Then you won't forget to always keep them in sync, like in this example where moving the cursor updates both coordinates of the red dot:

```css
body { margin: 0; padding: 0; height: 250px; }
```

Another case where you'll group data into an object or an array is when you don't know how many pieces of state you'll need. For example, it's helpful when you have a form where the user can add custom fields.

### Avoid contradictions in state

While this code works, it leaves the door open for "impossible" states. For example, if you forget to call `setIsSent` and `setIsSending` together, you may end up in a situation where both `isSending` and `isSent` are `true` at the same time. The more complex your component is, the harder it is to understand what happened.

You can still declare some constants for readability:

```js
const isSending = status === 'sending';
const isSent = status === 'sent';
```

But they're not state variables, so you don't need to worry about them getting out of sync with each other.

### Avoid redundant state

If you can calculate some information from the component's props or its existing state variables during rendering, you should not put that information into that component's state.

For example, take this form. It works, but can you find any redundant state in it?

```css
label { display: block; margin-bottom: 5px; }
```

This form has three state variables: `firstName`, `lastName`, and `fullName`. However, `fullName` is redundant. You can always calculate `fullName` from `firstName` and `lastName` during render, so remove it from state.

Here, `fullName` is *not* a state variable. Instead, it's calculated during render:

```js
const fullName = firstName + ' ' + lastName;
```

As a result, the change handlers don't need to do anything special to update it. When you call `setFirstName` or `setLastName`, you trigger a re-render, and then the next `fullName` will be calculated from the fresh data.

A common example of redundant state is code like this:

```js
function Message({ messageColor }) {
  const [color, setColor] = useState(messageColor);
```

Here, a `color` state variable is initialized to the `messageColor` prop. The problem is that if the parent component passes a different value of `messageColor` later (for example, `'red'` instead of `'blue'`), the `color` *state variable* would not be updated! The state is only initialized during the first render.

## Passing props to a component

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/passing-props-to-a-component.md)

React components use *props* to communicate with each other. Every parent component can pass some information to its child components by giving them props. Props might remind you of HTML attributes, but you can pass any JavaScript value through them, including objects, arrays, and functions.

How to pass props to a component

How to read props from a component

How to specify default values for props

How to pass some JSX to a component

How props change over time

### Familiar props

The props you can pass to an ` tag are predefined (ReactDOM conforms to the HTML standard). But you can pass any props to *your own* components, such as `, to customize them. Here's how!

### Passing props to a component

In this code, the `Profile` component isn't passing any props to its child component, `Avatar`:

```js
export default function Profile() {
  return (
    <Avatar />
  );
}
```

You can give `Avatar` some props in two steps.

If double curly braces after `person=` confuse you, recall they're merely an object inside the JSX curlies.

Now you can read these props inside the `Avatar` component.

You can read these props by listing their names `person, size` separated by the commas inside `({` and `})` directly after `function Avatar`. This lets you use them inside the `Avatar` code, like you would with a variable.

```js
function Avatar({ person, size }) {
  // person and size are available here
}
```

Add some logic to `Avatar` that uses the `person` and `size` props for rendering, and you're done.

Now you can configure `Avatar` to render in many different ways with different props. Try tweaking the values!

Props let you think about parent and child components independently. For example, you can change the `person` or the `size` props inside `Profile` without having to think about how `Avatar` uses them. Similarly, you can change how the `Avatar` uses these props, without looking at the `Profile`.

Usually you don't need the whole `props` object itself, so you destructure it into individual props.

### Specifying a default value for a prop

Now, if  is rendered with no size prop, the size will be set to 100.

### Forwarding props with the JSX spread syntax

Sometimes, passing props gets very repetitive:

```js
function Profile({ person, size, isSepia, thickBorder }) {
  return (
    <div className="card">
      <Avatar
        person={person}
        size={size}
        isSepia={isSepia}
        thickBorder={thickBorder}
      />
    </div>
  );
}
```

There's nothing wrong with repetitive code—it can be more legible. But at times you may value conciseness. Some components forward all of their props to their children, like how this `Profile` does with `Avatar`. Because they don't use any of their props directly, it can make sense to use a more concise "spread" syntax:

```js
function Profile(props) {
  return (
    <div className="card">
      <Avatar {...props} />
    </div>
  );
}
```

This forwards all of `Profile`'s props to the `Avatar` without listing each of their names.

Use spread syntax with restraint. If you're using it in every other component, something is wrong. Often, it indicates that you should split your components and pass children as JSX. More on that next!

### Passing JSX as children

It is common to nest built-in browser tags:

```js
<div>
  <img />
</div>
```

Sometimes you'll want to nest your own components the same way:

```js
<Card>
  <Avatar />
</Card>
```

Try replacing the ` inside ` with some text to see how the `Card` component can wrap any nested content. It doesn't need to "know" what's being rendered inside of it. You will see this flexible pattern in many places.

You can think of a component with a `children` prop as having a "hole" that can be "filled in" by its parent components with arbitrary JSX. You will often use the `children` prop for visual wrappers: panels, grids, etc.

### How props change over time

The `Clock` component below receives two props from its parent component: `color` and `time`. (The parent component's code is omitted because it uses state, which we won't dive into just yet.)

This example illustrates that a component may receive different props over time. Props are not always static! Here, the `time` prop changes every second, and the `color` prop changes when you select another color. Props reflect a component's data at any point in time, rather than only in the beginning.

## You might not need an effect

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/you-might-not-need-an-effect.md)

Effects are an escape hatch from the React paradigm. They let you "step outside" of React and synchronize your components with some external system like a non-React widget, network, or the browser DOM. If there is no external system involved (for example, if you want to update a component's state when some props or state change), you shouldn't need an Effect. Removing unnecessary Effects will make your code easier to follow, faster to run, and less error-prone.

Why and how to remove unnecessary Effects from your components

How to cache expensive computations without Effects

How to reset and adjust component state without Effects

How to share logic between event handlers

Which logic should be moved to event handlers

How to notify parent components about changes

### How to remove unnecessary Effects

You don't need Effects to transform data for rendering. For example, let's say you want to filter a list before displaying it. You might feel tempted to write an Effect that updates a state variable when the list changes. However, this is inefficient. When you update the state, React will first call your component functions to calculate what should be on the screen. Then React will "commit" these changes to the DOM, updating the screen. Then React will run your Effects. If your Effect *also* immediately updates the state, this restarts the whole process from scratch! To avoid the unnecessary render passes, transform all the data at the top level of your components. That code will automatically re-run whenever your props or state change.

You don't need Effects to handle user events. For example, let's say you want to send an `/api/buy` POST request and show a notification when the user buys a product. In the Buy button click event handler, you know exactly what happened. By the time an Effect runs, you don't know *what* the user did (for example, which button was clicked). This is why you'll usually handle user events in the corresponding event handlers.

You *do* need Effects to synchronize with external systems. For example, you can write an Effect that keeps a jQuery widget synchronized with the React state. You can also fetch data with Effects: for example, you can synchronize the search results with the current search query. Keep in mind that modern frameworks provide more efficient built-in data fetching mechanisms than writing Effects directly in your components.

To help you gain the right intuition, let's look at some common concrete examples!

### Updating state based on props or state

When something can be calculated from the existing props or state, don't put it in state. Instead, calculate it during rendering. This makes your code faster (you avoid the extra "cascading" updates), simpler (you remove some code), and less error-prone (you avoid bugs caused by different state variables getting out of sync with each other). If this approach feels new to you, Thinking in React explains what should go into state.

### Caching expensive calculations

Usually, this code is fine! But maybe `getFilteredTodos()` is slow or you have a lot of `todos`. In that case you don't want to recalculate `getFilteredTodos()` if some unrelated state variable like `newTodo` has changed.

React Compiler can automatically memoize expensive calculations for you, eliminating the need for manual `useMemo` in many cases.

This tells React that you don't want the inner function to re-run unless either `todos` or `filter` have changed. React will remember the return value of `getFilteredTodos()` during the initial render. During the next renders, it will check if `todos` or `filter` are different. If they're the same as last time, `useMemo` will return the last result it has stored. But if they are different, React will call the inner function again (and store its result).

## Reusing logic with custom hooks

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/reusing-logic-with-custom-hooks.md)

React comes with several built-in Hooks like `useState`, `useContext`, and `useEffect`. Sometimes, you'll wish that there was a Hook for some more specific purpose: for example, to fetch data, to keep track of whether the user is online, or to connect to a chat room. You might not find these Hooks in React, but you can create your own Hooks for your application's needs.

What custom Hooks are, and how to write your own

How to reuse logic between components

How to name and structure your custom Hooks

When and why to extract custom Hooks

A piece of state that tracks whether the network is online.

An Effect that subscribes to the global `online` and `offline` events, and updates that state.

This will keep your component synchronized with the network status. You might start with something like this:

```js
import { useState, useEffect } from 'react';

export default function StatusBar() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}
```

Try turning your network on and off, and notice how this `StatusBar` updates in response to your actions.

Now imagine you *also* want to use the same logic in a different component. You want to implement a Save button that will become disabled and show "Reconnecting..." instead of "Save" while the network is off.

Verify that, if you turn off the network, the button will change its appearance.

These two components work fine, but the duplication in logic between them is unfortunate. It seems like even though they have different *visual appearance,* you want to reuse the logic between them.

### Extracting your own custom Hook from a component

Imagine for a moment that, similar to `useState` and `useEffect`, there was a built-in `useOnlineStatus` Hook. Then both of these components could be simplified and you could remove the duplication between them:

```js
function StatusBar() {
  const isOnline = useOnlineStatus();
  return <h1>{isOnline ? '✅ Online' : '❌ Disconnected'}</h1>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();

  function handleSaveClick() {
    console.log('✅ Progress saved');
  }

  return (
    <button disabled={!isOnline} onClick={handleSaveClick}>
      {isOnline ? 'Save progress' : 'Reconnecting...'}
    </button>
  );
}
```

Although there is no such built-in Hook, you can write it yourself. Declare a function called `useOnlineStatus` and move all the duplicated code into it from the components you wrote earlier:

```js
function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  return isOnline;
}
```

Verify that switching the network on and off updates both components.

Now your components don't have as much repetitive logic. More importantly, the code inside them describes *what they want to do* (use the online status!) rather than *how to do it* (by subscribing to the browser events).

When you extract logic into custom Hooks, you can hide the gnarly details of how you deal with some external system or a browser API. The code of your components expresses your intent, not the implementation.

### Hook names always start with use

React applications are built from components. Components are built from Hooks, whether built-in or custom. You'll likely often use custom Hooks created by others, but occasionally you might write one yourself!

React component names must start with a capital letter, like `StatusBar` and `SaveButton`. React components also need to return something that React knows how to display, like a piece of JSX.

Hook names must start with `use` followed by a capital letter, like `useState` (built-in) or `useOnlineStatus` (custom, like earlier on the page). Hooks may return arbitrary values.

This convention guarantees that you can always look at a component and know where its state, Effects, and other React features might "hide". For example, if you see a `getColor()` function call inside your component, you can be sure that it can't possibly contain React state inside because its name doesn't start with `use`. However, a function call like `useOnlineStatus()` will most likely contain calls to other Hooks inside!

If your linter is configured for React, it will enforce this naming convention. Scroll up to the sandbox above and rename `useOnlineStatus` to `getOnlineStatus`. Notice that the linter won't allow you to call `useState` or `useEffect` inside of it anymore. Only Hooks and components can call other Hooks!

No. Functions that don't *call* Hooks don't need to *be* Hooks.

If your function doesn't call any Hooks, avoid the `use` prefix. Instead, write it as a regular function *without* the `use` prefix. For example, `useSorted` below doesn't call Hooks, so call it `getSorted` instead:

```js
// 🔴 Avoid: A Hook that doesn't use Hooks
function useSorted(items) {
  return items.slice().sort();
}

// ✅ Good: A regular function that doesn't use Hooks
function getSorted(items) {
  return items.slice().sort();
}
```

## Sharing state between components

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/sharing-state-between-components.md)

Sometimes, you want the state of two components to always change together. To do it, remove state from both of them, move it to their closest common parent, and then pass it down to them via props. This is known as *lifting state up,* and it's one of the most common things you will do writing React code.

How to share state between components by lifting it up

What are controlled and uncontrolled components

### Lifting state up by example

Each `Panel` component has a boolean `isActive` state that determines whether its content is visible.

Notice how pressing one panel's button does not affect the other panel--they are independent.

Initially, each `Panel`'s `isActive` state is `false`, so they both appear collapsed

Clicking either `Panel`'s button will only update that `Panel`'s `isActive` state alone

But now let's say you want to change it so that only one panel is expanded at any given time. With that design, expanding the second panel should collapse the first one. How would you do that?

Remove state from the child components.

Pass hardcoded data from the common parent.

Add state to the common parent and pass it down together with the event handlers.

This will allow the `Accordion` component to coordinate both `Panel`s and only expand one at a time.

You will give control of the `Panel`'s `isActive` to its parent component. This means that the parent component will pass `isActive` to `Panel` as a prop instead. Start by removing this line from the `Panel` component:

```js
const [isActive, setIsActive] = useState(false);
```

And instead, add `isActive` to the `Panel`'s list of props:

```js
function Panel({ title, children, isActive }) {
```

Now the `Panel`'s parent component can *control* `isActive` by passing it down as a prop. Conversely, the `Panel` component now has *no control* over the value of `isActive`--it's now up to the parent component!

Try editing the hardcoded `isActive` values in the `Accordion` component and see the result on the screen.

Lifting state up often changes the nature of what you're storing as state.

In this case, only one panel should be active at a time. This means that the `Accordion` common parent component needs to keep track of *which* panel is the active one. Instead of a `boolean` value, it could use a number as the index of the active `Panel` for the state variable:

```js
const [activeIndex, setActiveIndex] = useState(0);
```

When the `activeIndex` is `0`, the first panel is active, and when it's `1`, it's the second one.

The  inside the Panel will now use the onShow prop as its click event handler:

```css
h3, p { margin: 5px 0px; }
.panel {
  padding: 10px;
  border: 1px solid #aaa;
}
```

This completes lifting state up! Moving state into the common parent component allowed you to coordinate the two panels. Using the active index instead of two "is shown" flags ensured that only one panel is active at a given time. And passing down the event handler to the child allowed the child to change the parent's state.

Initially, `Accordion`'s `activeIndex` is `0`, so the first `Panel` receives `isActive = true`

When `Accordion`'s `activeIndex` state changes to `1`, the second `Panel` receives `isActive = true` instead

### Controlled and uncontrolled components

It is common to call a component with some local state "uncontrolled". For example, the original `Panel` component with an `isActive` state variable is uncontrolled because its parent cannot influence whether the panel is active or not.

In contrast, you might say a component is "controlled" when the important information in it is driven by props rather than its own local state. This lets the parent component fully specify its behavior. The final `Panel` component with the `isActive` prop is controlled by the `Accordion` component.

Uncontrolled components are easier to use within their parents because they require less configuration. But they're less flexible when you want to coordinate them together. Controlled components are maximally flexible, but they require the parent components to fully configure them with props.

## Scaling up with reducer and context

[Source · reactjs/react.dev](https://github.com/reactjs/react.dev/blob/main/src/content/learn/scaling-up-with-reducer-and-context.md)

Reducers let you consolidate a component's state update logic. Context lets you pass information deep down to other components. You can combine reducers and context together to manage state of a complex screen.

How to combine a reducer with context

How to avoid passing state and dispatch through props

How to keep context and state logic in a separate file

### Combining a reducer with context

In this example from the introduction to reducers, the state is managed by a reducer. The reducer function contains all of the state update logic and is declared at the bottom of this file:

A reducer helps keep the event handlers short and concise. However, as your app grows, you might run into another difficulty. Currently, the `tasks` state and the `dispatch` function are only available in the top-level `TaskApp` component. To let other components read the list of tasks or change it, you have to explicitly pass down the current state and the event handlers that change it as props.

For example, `TaskApp` passes a list of tasks and the event handlers to `TaskList`:

```js
<TaskList
  tasks={tasks}
  onChangeTask={handleChangeTask}
  onDeleteTask={handleDeleteTask}
/>
```

And `TaskList` passes the event handlers to `Task`:

```js
<Task
  task={task}
  onChange={onChangeTask}
  onDelete={onDeleteTask}
/>
```

In a small example like this, this works well, but if you have tens or hundreds of components in the middle, passing down all state and functions can be quite frustrating!

This is why, as an alternative to passing them through props, you might want to put both the `tasks` state and the `dispatch` function into context. This way, any component below `TaskApp` in the tree can read the tasks and dispatch actions without the repetitive "prop drilling".

Put state and dispatch into context.

Use context anywhere in the tree.

The `useReducer` Hook returns the current `tasks` and the `dispatch` function that lets you update them:

```js
const [tasks, dispatch] = useReducer(tasksReducer, initialTasks);
```

`TasksContext` provides the current list of tasks.

`TasksDispatchContext` provides the function that lets components dispatch actions.

```js
import { createContext } from 'react';

export const TasksContext = createContext(null);
export const TasksDispatchContext = createContext(null);
```

Here, you're passing `null` as the default value to both contexts. The actual values will be provided by the `TaskApp` component.

In the next step, you will remove prop passing.

Now you don't need to pass the list of tasks or the event handlers down the tree:

```js
<TasksContext value={tasks}>
  <TasksDispatchContext value={dispatch}>
    <h1>Day off in Kyoto</h1>
    <AddTask />
    <TaskList />
  </TasksDispatchContext>
</TasksContext>
```

The state still "lives" in the top-level `TaskApp` component, managed with `useReducer`. But its `tasks` and `dispatch` are now available to every component below in the tree by importing and using these contexts.

### Moving all wiring into a single file

It will manage the state with a reducer.

It will provide both contexts to components below.

It will take `children` as a prop so you can pass JSX to it.

```js
export function TasksProvider({ children }) {
  const [tasks, dispatch] = useReducer(tasksReducer, initialTasks);

  return (
    <TasksContext value={tasks}>
      <TasksDispatchContext value={dispatch}>
        {children}
      </TasksDispatchContext>
    </TasksContext>
  );
}
```

This removes all the complexity and wiring from your `TaskApp` component:

```js
import AddTask from './AddTask.js';
import TaskList from './TaskList.js';
import { TasksProvider } from './TasksContext.js';

export default function TaskApp() {
  return (
    <TasksProvider>
      <h1>Day off in Kyoto</h1>
      <AddTask />
      <TaskList />
    </TasksProvider>
  );
}
```

You can think of `TasksProvider` as a part of the screen that knows how to deal with tasks, `useTasks` as a way to read them, and `useTasksDispatch` as a way to update them from any component below in the tree.

Functions like `useTasks` and `useTasksDispatch` are called *Custom Hooks.* Your function is considered a custom Hook if its name starts with `use`. This lets you use other Hooks, like `useContext`, inside it.

As your app grows, you may have many context-reducer pairs like this. This is a powerful way to scale your app and lift state up without too much work whenever you want to access the data deep in the tree.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- reactjs/react.dev contributors — CC BY 4.0

[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) applies to the indicated text. See the notices for separate code terms.

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
