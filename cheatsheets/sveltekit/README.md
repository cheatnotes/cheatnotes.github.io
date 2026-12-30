# SvelteKit Cheat Sheet

**SvelteKit 2 · Svelte 5**

Connect page loads to form actions, validation, progressive enhancement and JSON endpoints. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## SvelteKit commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. Use npm in a trusted project. Check the package name before accepting an npx installation prompt. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://svelte.dev/docs/kit/cli) · 32 commands

### Start a project

**Change** · Create a SvelteKit project and choose npm. Enter lab before running the build tools.

```bash
npx sv create lab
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

**Check** · Trace which dependency introduced @sveltejs/kit before changing an indirect version. Run from the application root after installation.

```bash
npm explain @sveltejs/kit
```

**Check** · Query the registry for the latest tagged release of @sveltejs/kit. Compare with the local version before following release-specific advice.

```bash
npm view @sveltejs/kit version
```

**Check** · Show every resolved copy of @sveltejs/kit. Multiple versions can explain incompatible type definitions or unexpected runtime behavior.

```bash
npm ls @sveltejs/kit
```

**Change** · Ask npm to calculate an install plan. Review proposed additions before making changes to the lockfile.

```bash
npm install --dry-run
```

**Check** · Check where package requests go. A private mirror may lag behind public releases or require separate access.

```bash
npm config get registry
```

### Kit routes

**Change** · Generate route types after adding a dynamic parameter. Restart the editor if generated imports remain unresolved.

```bash
npx svelte-kit sync
```

**Change** · Check page data and component types after synchronizing routes.

```bash
npx svelte-check --tsconfig ./tsconfig.json
```

**Check** · Find the active automatic adapter dependency before selecting a platform-specific adapter.

```bash
npm ls @sveltejs/adapter-auto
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

**Change** · Map production errors to source lines. Keep source maps private when the original code should remain internal.

```bash
npx vite build --sourcemap
```

**Change** · Serve the last production build locally. Check page reloads and asset URLs before deploying the static files.

```bash
npx vite preview --port 4174
```

**Change** · Run the Svelte project checker through the official CLI and review file-level diagnostics.

```bash
npx sv check
```

**Change** · Keep diagnostics active while editing route data and page components.

```bash
npx svelte-check --watch
```

**Change** · Preview the built application locally before testing it on the target adapter.

```bash
npx vite preview --host 127.0.0.1
```

### Run the three examples

**Change** · Install only the dependencies for these exercises in the examples directory. Keep this environment separate from application dependencies.

```bash
npm install @sveltejs/kit@2 svelte@5
```

**Change** · Return a cacheable response. The response includes public, max-age=60 and the tag css. See Working examples for file placement and prerequisites.

```bash
node api.mjs
```

**Change** · Return form validation errors. The blank title yields 422. A valid title returns saved=true. See Working examples for file placement and prerequisites.

```bash
node action.mjs
```

**Change** · Recognize an expected HTTP error. The message reads Item missing. See Working examples for file placement and prerequisites.

```bash
node missing.mjs
```

## Working examples

Extract Starter ZIP, then open its examples directory in a fresh workspace. These are independent Node.js 24 scripts. Install the packages below in that folder once. The scripts exercise individual framework APIs without requiring a full application build.

Install example dependencies

```bash
npm install @sveltejs/kit@2 svelte@5
```

### 1. Return a cacheable response

Call a GET handler directly with a URL fixture. The json helper encodes the body and sets the media type. Use a short public lifetime only for shared data.

Save as api.mjs and run node api.mjs.

```javascript
import { json } from '@sveltejs/kit'
function GET({ url }) {
  return json({ tag: url.searchParams.get('tag') },
    { headers: { 'cache-control': 'public, max-age=60' } })
}
const res = GET({ url: new URL('https://example.org/?tag=css') })
console.log(res.headers.get('cache-control'), await res.json())
```

> **Expected result** · The response includes public, max-age=60 and the tag css.

### 2. Return form validation errors

Use fail for expected user errors so the form can redisplay the invalid field. The guard trims whitespace before testing whether a title is present.

Save as action.mjs and run node action.mjs.

```javascript
import { fail, isActionFailure } from '@sveltejs/kit'
function save(form) {
  const title = String(form.get('title') ?? '').trim()
  return title ? { saved: true } : fail(422, { field: 'title' })
}
const form = new FormData()
for (const title of [' ', 'Ship']) {
  form.set('title', title)
  const result = save(form)
  console.log(isActionFailure(result) ? result.status : result)
}
```

> **Expected result** · The blank title yields 422. A valid title returns saved=true.

### 3. Recognize an expected HTTP error

Kit throws an HTTP error for a missing record. In a test, check its type and status together. Rethrow unexpected failures so broken code cannot masquerade as a missing item.

Save as missing.mjs and run node missing.mjs.

```javascript
import { error, isHttpError } from '@sveltejs/kit'
try {
  error(404, 'Item missing')
} catch (err) {
  if (!isHttpError(err, 404)) throw err
  console.log(err.body.message)
}
```

> **Expected result** · The message reads Item missing.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `+page.svelte` | Page component |
| `+page.server.ts` | Server loads and actions |
| `+layout.svelte` | Shared UI |
| `+server.ts` | HTTP endpoint |
| `fail` | Return form errors |
| `enhance` | Submit without a full reload |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files. Select the minimal template with TypeScript.

```bash
npx sv create tasks
cd tasks
npm install
npm run dev
```

### Starter file

Save the following in `src/routes/+page.svelte`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Choose a minimal TypeScript project. Begin with a local list, then move writes into a server action. Local state here belongs to a single browser tab.

```html
<script lang="ts">
  type Task = {id: number; title: string; done: boolean}
  let tasks = $state<Task[]>([])
  let title = $state('')
  const remaining = $derived(tasks.filter(t => !t.done).length)
  function add(event: SubmitEvent) {
    event.preventDefault()
    if (!title.trim()) return
    tasks.push({id: tasks.length + 1, title: title.trim(), done: false})
    title = ''
  }
</script>
<form onsubmit={add}>
  <label>Task <input bind:value={title}></label><button>Add</button>
</form>
<p>{remaining} remaining</p>
{#each tasks as t (t.id)}
  <label><input type="checkbox" bind:checked={t.done}>{t.title}</label>
{/each}
```

## Validate an action
Create src/routes/new/+page.server.ts. Validate on the server even if the form has a required attribute. The example returns a draft for confirmation.
```ts
import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
export const actions = {
  default: async ({ request }) => {
    const form = await request.formData();
    const value = form.get('title');
    if (typeof value !== 'string' || !value.trim())
      return fail(400, {error: 'Title required'});
    return {title: value.trim()};
  }
} satisfies Actions;
```

## Display the action result
Put this in src/routes/new/+page.svelte. Remove use:enhance to check the ordinary browser submission path.
```html
<script lang="ts">
  import { enhance } from '$app/forms';
  import type { PageProps } from './$types';
  let { form }: PageProps = $props();
</script>
<form method="POST" use:enhance>
  <label>Title <input name="title"></label><button>Preview</button>
</form>
{#if form?.error}<p role="alert">{form.error}</p>{/if}
{#if form?.title}<p>{form.title}</p>{/if}
```

## Load a dynamic route
In src/routes/tasks/[id]/+page.server.ts the path parameter arrives as text. Reject malformed IDs before consulting storage.
```ts
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = ({params}) => {
  if (!/^[1-9]\d*$/.test(params.id)) error(404, 'Unknown task');
  return {id: params.id};
};
```

## Return JSON
Use src/routes/api/tasks/+server.ts for a machine-readable response.
```ts
import { json } from '@sveltejs/kit';
export function GET() { return json([{id: 1, title: 'Plan'}]); }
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
| The POST returns 405 | Put actions in +page.server.ts in the same route as the page. |
| State leaks between users | Keep per-user data out of module-level server variables. |

## Further reading

- [SvelteKit documentation](https://svelte.dev/docs/kit/form-actions)
- [Compare with Svelte](../svelte/)
- [Compare with Astro](../astro/)


## Practice lab

### A form works only with JavaScript

Submit an invalid title with client JavaScript disabled. Return the attempted value and a field error from the action, then enhance the same form. Compare both responses and verify that successful submission updates the list without adding a duplicate.

## SvelteKit reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Hooks

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/30-advanced/20-hooks.md)

'Hooks' are app-wide functions you declare that SvelteKit will call in response to specific events, giving you fine-grained control over the framework's behaviour.

`src/hooks.server.js` — your app's server hooks

`src/hooks.client.js` — your app's client hooks

`src/hooks.js` — your app's hooks that run on both the client and server

Code in these modules will run when the application starts up, making them useful for initializing database clients and so on.

### handle

Can be added to `src/hooks.server.js`

This function runs every time the SvelteKit server receives a request — whether that happens while the app is running, or during prerendering — and determines the response. It receives an `event` object representing the request and a function called `resolve`, which renders the route and generates a `Response`. This allows you to modify response headers or bodies, or implement a middleware (for rejecting rate-limited requests, for example).

Requests for static assets — which includes pages that were already prerendered — are _not_ handled by SvelteKit.

If the `handle` hook runs as part of a remote function request initiated by the client, `route`, `params` and `url` relate to the page the remote function was called from, _not_ the URL of the endpoint SvelteKit creates for the remote function. Never use them to determine whether or not a user is authorized to access certain data, as these values are part of the request which could be manipulated. Queries are also not re-run when the user navigates (unless the argument to the query changes as a result of navigation), and so you should be mindful of how you use these values.

If unimplemented, defaults to `({ event, resolve }) =&gt; resolve(event)`.

During prerendering, SvelteKit crawls your pages for links and renders each route it finds. Rendering the route invokes the `handle` function (and all other route dependencies, like `load`). If you need to exclude some code from running during this phase, check that the app is not `building` beforehand.

You can define multiple `handle` functions and execute them with the `sequence` helper function.

`transformPageChunk(opts: { html: string, done: boolean }): MaybePromise` — applies custom transforms to HTML. If `done` is true, it's the final chunk. Chunks are not guaranteed to be well-formed HTML (they could include an element's opening tag but not its closing tag, for example) but they will always be split at sensible boundaries such as `%sveltekit.head%` or layout/page components.

`filterSerializedResponseHeaders(name: string, value: string): boolean` — determines which headers should be included in serialized responses when a `load` function loads a resource with `fetch`. By default, none will be included.

```js
/// file: src/hooks.server.js
/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('old', 'new'),
		filterSerializedResponseHeaders: (name) => name.startsWith('x-'),
		preload: ({ type, path }) => type === 'js' || path.includes('/important/')
	});

	return response;
}
```

Note that `resolve(...)` will never throw an error, it will always return a `Promise` with the appropriate status code. If an error is thrown elsewhere during `handle`, it is treated as fatal, and SvelteKit will respond with a JSON representation of the error or a fallback error page — which can be customised via `src/error.html` — depending on the `Accept` header. You can

### handleFetch

This function allows you to modify (or replace) the result of an `event.fetch` call that runs on the server (or during prerendering) inside an endpoint, `load`, `action`, `handle`, `handleError` or `reroute`.

For example, your load function might make a request to a public URL like  when the user performs a client-side navigation to the respective page, but during SSR it might make sense to hit the API directly (bypassing whatever proxies and load balancers sit between it and the public internet).

```js
/// file: src/hooks.server.js
/** @type {import('@sveltejs/kit/hooks').HandleFetch} */
export async function handleFetch({ request, fetch }) {
	if (request.url.startsWith('https://api.yourapp.com/')) {
		// clone the original request, but change the URL
		request = new Request(
			request.url.replace('https://api.yourapp.com/', 'http://localhost:9999/'),
			request
		);
	}

	return fetch(request);
}
```

Requests made with `event.fetch` follow the browser's credentials model — for same-origin requests, `cookie` and `authorization` headers are forwarded unless the `credentials` option is set to `"omit"`. For cross-origin requests, `cookie` will be included if the request URL belongs to a subdomain of the app — for example if your app is on `my-domain.com`, and your API is on `api.my-domain.com`, cookies will be included in the request.

There is one caveat: if your app and your API are on sibling subdomains — `www.my-domain.com` and `api.my-domain.com` for example — then a cookie belonging to a common parent domain like `my-domain.com` will _not_ be included, because SvelteKit has no way to know which domain the cookie belongs to. In these cases you will need to manually include the cookie using `handleFetch`:

```js
/// file: src/hooks.server.js
// @errors: 2345
/** @type {import('@sveltejs/kit/hooks').HandleFetch} */
export async function handleFetch({ event, request, fetch }) {
	if (request.url.startsWith('https://api.my-domain.com/')) {
		request.headers.set('cookie', event.request.headers.get('cookie'));
	}

	return fetch(request);
}
```

### handleError

Can be added to `src/hooks.server.js` and `src/hooks.client.js`

you can log the error

you can generate a custom representation of the error that is safe to show to users, omitting sensitive details like messages and stack traces

`'app'` — the error came from your app via `error(...)`

`error` is the error body, which matches `App.Error`

defaults to the error body itself

`'framework'` — the error came from SvelteKit, such as a 404, 405 or 413

`error` is `{ status, message }`, where `message` is safe text like `Not Found`

defaults to that same `{ status, message }`

`'validation'` (server only) — the error came from validating a remote function argument against its Standard Schema

`error` is `{ status: 400, message: 'Bad Request' }`, and `issues` contains the validation issues

defaults to the `error` object; the issues are not exposed unless you explicitly return them

## Advanced · Errors

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/30-advanced/25-errors.md)

### Errors

Errors are an inevitable fact of software development. SvelteKit handles errors differently depending on where they occur, what kind of errors they are, and the nature of the incoming request.

### Error objects

Every error passes through the `handleError` hook — which can log it and customise it — before it is rendered. The hook's `kind` property identifies where the error came from: your app (`'app'`), SvelteKit (`'framework'`), validation of a remote function argument (`'validation'`) or an unknown source (`'unknown'`). By default, all are represented as simple `{ status: number, message: string }` objects.

You can add additional properties, like a `code` or a tracking `id`, as shown in the examples below. (When using TypeScript this requires you to redefine the `Error` type as described in Type safety below).

### App errors

An app error is one thrown from your app code using the `error` function imported from `@sveltejs/kit`:

```js
/// file: src/routes/blog/[slug]/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function getPost(slug: string): Promise<{ title: string, content: string } | undefined>
}

// @filename: index.js
// ---cut---
import { error } from '@sveltejs/kit';
import * as db from '#lib/server/database.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const post = await db.getPost(params.slug);

	if (!post) {
		error(404, 'Not found');
	}

	return { post };
}
```

This throws an exception that SvelteKit catches, causing it to set the response status code to 404 and render an `+error.svelte` component, where the `error` is an `App.Error` object with the provided `status` and `message`.

On its way there, the error passes through the `handleError` hook with `kind: 'app'`. Since the shape of the error is determined by your app, it is considered safe to expose, and the hook can pass it through unchanged.

```svelte
<!--- file: src/routes/+error.svelte --->
<script>
	let { error } = $props();
</script>

<h1>{error.message}</h1>
```

You can add extra properties to the error object if needed:

```js
// @filename: ambient.d.ts
declare global {
	namespace App {
		interface Error {
			message: string;
			code: string;
		}
	}
}
export {}

// @filename: index.js
import { error } from '@sveltejs/kit';
// ---cut---
error(404, 'Not found', {
	+++code: 'NOT_FOUND'+++
});
```

In SvelteKit 1.x you had to `throw` the `error` yourself

### Framework errors

Some errors are generated by SvelteKit itself rather than by your code — a request that doesn't match any route (404), a `POST` request to a page without actions (405), a request body that exceeds the size limit (413), and so on.

These also go through `handleError`, with `kind: 'framework'`. The `error` you receive is a `{ status, message }` object whose `message` is a terse but safe description of what went wrong, such as `'Not Found'`, so it can be exposed to users as-is.

If you log errors inside `handleError`, remember that framework errors such as 404s are routine — you will generally want to avoid logging them.

### Validation errors

Validation errors occur when a remote function is called with invalid data. When these are passed to `handleError`, they are accompanied by an array of `issues`. See Handling validation errors for more details.

### Unknown errors

An _unknown_ error is any other exception that occurs while handling a request. Since these can contain sensitive information, unknown error messages and stack traces are not exposed to users.

By default, unknown errors are printed to the console (or, in production, your server logs), while the error that is exposed to the user has a generic shape:

```json
{ "status": 500, "message": "Internal Error" }
```

Unknown errors go through the `handleError` hook with `kind: 'unknown'`, because SvelteKit does not know what went wrong. There you can add your own error handling, for example sending errors to a reporting service, or returning a custom error object which becomes the `error` prop passed to `+error.svelte`. The value you receive is the raw thrown value, and nothing about it is exposed unless you choose to expose it.

### Responses

If an error occurs inside `handle` or inside a `+server.js` request handler, SvelteKit will respond with either a fallback error page or a JSON representation of the error object, depending on the request's `Accept` headers.

You can customise the fallback error page by adding a `src/error.html` file:

```html
<!DOCTYPE html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<title>%sveltekit.error.message%</title>
	</head>
	<body>
		<h1>My custom error page</h1>
		<p>Status: %sveltekit.status%</p>
		<p>Message: %sveltekit.error.message%</p>
	</body>
</html>
```

SvelteKit will replace `%sveltekit.status%` and `%sveltekit.error.message%` with their corresponding values.

If the error instead occurs inside a `load` function while rendering a page, SvelteKit will render the `+error.svelte` component nearest to where the error occurred. If the error occurs inside a `load` function in `+layout(.server).js`, the closest error boundary in the tree is an `+error.svelte` file _above_ that layout (not next to it).

The exception is when the error occurs inside the root `+layout.js` or `+layout.server.js`, since the root layout would ordinarily _contain_ the `+error.svelte` component. In this case, SvelteKit uses the fallback error page.

### Type safety

If you're using TypeScript and need to customize the shape of errors, you can do so by declaring an `App.Error` interface in your app (by convention, in `src/app.d.ts`, though it can live anywhere that TypeScript can 'see'):

```ts
/// file: src/app.d.ts
declare global {
	namespace App {
		interface Error {
+++			code: string;
			id: string;+++
		}
	}
}

export {};
```

This interface always includes `status: number` and `message: string` properties.

Tutorial: Errors and redirects

## Reference · Types

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/98-reference/54-types.md)

### Generated types

Needless to say, this is cumbersome to write out, and less portable (if you were to rename the `[foo]` directory to `[qux]`, the type would no longer reflect reality).

To solve this problem, SvelteKit generates `.d.ts` files for each of your endpoints and pages:

```ts
/// file: .svelte-kit/types/src/routes/[foo]/[bar]/[baz]/$types.d.ts
import type * as Kit from '@sveltejs/kit';

type RouteParams = {
	foo: string;
	bar: string;
	baz: string;
};

export type RequestHandler = Kit.RequestHandler<RouteParams>;
export type PageLoad = Kit.Load<RouteParams>;
```

The return types of the load functions are then available through the `$types` module as `PageData` and `LayoutData` respectively, while the union of the return values of all `Actions` is available as `ActionData`.

Starting with version 2.16.0, two additional helper types are provided: `PageProps` defines `data: PageData`, as well as `form: ActionData`, when there are actions defined, while `LayoutProps` defines `data: LayoutData`, as well as `children: Snippet`.

```svelte
<!--- file: src/routes/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data, form } = $props();
</script>
```

Before 2.16.0: &gt; ``svelte &gt; &gt; &gt; `` &gt; &gt; Using Svelte 4: &gt; ``svelte &gt; &gt; &gt; ``

For this to work, your own `tsconfig.json` or `jsconfig.json` should extend from the generated `$app/types`: &gt; &gt; `{ "extends": "$app/tsconfig" }`

### app.d.ts

The `app.d.ts` file is home to the ambient types of your apps, i.e. types that are available without explicitly importing them.

Always part of this file is the `App` namespace. This namespace contains several types that influence the shape of certain SvelteKit features you interact with.

## Load

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/20-core-concepts/20-load.md)

Before a `+page.svelte` component (and its containing `+layout.svelte` components) can be rendered, we often need to get some data. This is done by defining `load` functions.

### Page data

A `+page.svelte` file can have a sibling `+page.js` that exports a `load` function, the return value of which is available to the page via the `data` prop:

```js
/// file: src/routes/blog/[slug]/+page.js
/** @type {import('./$types').PageLoad} */
export function load({ params }) {
	return {
		post: {
			title: `Title for ${params.slug} goes here`,
			content: `Content for ${params.slug} goes here`
		}
	};
}
```

Before version 2.16.0, the props of a page and layout had to be typed individually: &gt; ``js &gt; /// file: +page.svelte &gt; / @type */ &gt; let { data } = $props(); &gt; `` &gt; &gt; In Svelte 4, you'd use `export let data` instead.

Thanks to the generated `$types` module, we get full type safety.

A more realistic version of your blog post's `load` function, that only runs on the server and pulls data from a database, might look like this:

```js
/// file: src/routes/blog/[slug]/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function getPost(slug: string): Promise<{ title: string, content: string }>
}

// @filename: index.js
// ---cut---
import * as db from '#lib/server/database.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	return {
		post: await db.getPost(params.slug)
	};
}
```

Notice that the type changed from `PageLoad` to `PageServerLoad`, because server `load` functions can access additional arguments. To understand when to use `+page.js` and when to use `+page.server.js`, see Universal vs server.

### Layout data

Your `+layout.svelte` files can also load data, via `+layout.js` or `+layout.server.js`.

```js
/// file: src/routes/blog/[slug]/+layout.server.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function getPostSummaries(): Promise<Array<{ title: string, slug: string }>>
}

// @filename: index.js
// ---cut---
import * as db from '#lib/server/database.js';

/** @type {import('./$types').LayoutServerLoad} */
export async function load() {
	return {
		posts: await db.getPostSummaries()
	};
}
```

`LayoutProps` was added in 2.16.0. In earlier versions, properties had to be typed individually: &gt; ``js &gt; /// file: +layout.svelte &gt; / @type */ &gt; let { data, children } = $props(); &gt; ``

### page.data

The `+page.svelte` component, and each `+layout.svelte` component above it, has access to its own data plus all the data from its parents.

In some cases, we might need the opposite — a parent layout might need to access page data or data from a child layout. For example, the root layout might want to access a `title` property returned from a `load` function in `+page.js` or `+page.server.js`. This can be done with `page.data`:

```svelte
<!--- file: src/routes/+layout.svelte --->
<script>
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.data.title}</title>
</svelte:head>
```

Type information for `page.data` is provided by `App.PageData`.

### Universal vs server

`+page.js` and `+layout.js` files export _universal_ `load` functions that run both on the server and in the browser

`+page.server.js` and `+layout.server.js` files export _server_ `load` functions that only run server-side

Server `load` functions _always_ run on the server.

By default, universal `load` functions run on the server during SSR when the user first visits your page. They will then run again during hydration, reusing any responses from fetch requests. All subsequent invocations of universal `load` functions happen in the browser. You can customize the behavior through page options. If you disable server-side rendering, you'll get an SPA and universal `load` functions _always_ run on the client.

If a route contains both universal and server `load` functions, the server `load` runs first.

A `load` function is invoked at runtime, unless you prerender the page — in that case, it's invoked at build time.

### Input

Server `load` functions are called with a `ServerLoadEvent`, which inherits `cookies`, `getClientAddress`, `locals`, `platform` and `request` from `RequestEvent`.

Universal `load` functions are called with a `LoadEvent`, which has a `data` property. If you have `load` functions in both `+page.js` and `+page.server.js` (or `+layout.js` and `+layout.server.js`), the return value of the server `load` function is the `data` property of the universal `load` function's argument.

### Output

A universal `load` function can return an object containing any values, including things like custom classes and component constructors.

A server `load` function must return data that can be serialized with devalue — anything that can be represented as JSON plus things like `BigInt`, `Date`, `Map`, `Set` and `RegExp`, or repeated/cyclical references — so that it can be transported over the network. Your data can include promises, in which case it will be streamed to browsers. If you need to serialize/deserialize custom types, use transport hooks.

### When to use which

Server `load` functions are convenient when you need to access data directly from a database or filesystem, or need to use private environment variables.

Universal `load` functions are useful when you need to `fetch` data from an external API and don't need private credentials, since SvelteKit can get the data directly from the API rather than going via your server. They are also useful when you need to return something that can't be serialized, such as a Svelte component constructor.

In rare cases, you might need to use both together — for example, you might need to return an instance of a custom class that was initialised with data from your server. When using both, the server `load` return value is _not_ passed directly to the page, but to the universal `load` function (as the `data` property):

```js
/// file: src/routes/+page.server.js
/** @type {import('./$types').PageServerLoad} */
export async function load() {
	return {
		serverMessage: 'hello from server load function'
	};
}
```

### Using URL data

Often the `load` function depends on the URL in one way or another. For this, the `load` function provides you with `url`, `route` and `params`.

### url

An instance of `URL`, containing properties like the `origin`, `hostname`, `pathname` and `searchParams` (which contains the parsed query string as a `URLSearchParams` object). `url.hash` cannot be accessed during `load`, since it is unavailable on the server.

In some environments this is derived from request headers during server-side rendering. If you're using adapter-node, for example, you may need to configure the adapter in order for the URL to be correct.

### route

Contains the name of the current route directory, relative to `src/routes`:

```js
/// file: src/routes/a/[b]/[...c]/+page.js
/** @type {import('./$types').PageLoad} */
export function load({ route }) {
	console.log(route.id); // '/a/[b]/[...c]'
}
```

### params

`params` is derived from `url.pathname` and `route.id`.

```json
{
	"b": "x",
	"c": "y/z"
}
```

### Making fetch requests

It can be used to make credentialed requests on the server, as it inherits the `cookie` and `authorization` headers for the page request.

It can make relative requests on the server (ordinarily, `fetch` requires a URL with an origin when used in a server context).

Internal requests (e.g. for `+server.js` routes) go directly to the handler function when running on the server, without the overhead of an HTTP call.

## $app types

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/98-reference/22-%24app-types.md)

This module contains generated types for the routes in your app.

```js
// @noErrors
import type { RouteId, PageRouteId, EndpointRouteId, RouteParams, LayoutParams } from '$app/types';
```

### AssetPath

A union of all the filenames of assets contained in your `static` directory, relative to the `base` path.

```dts
type AssetPath = 'favicon.png' | 'robots.txt' | (string & {});
```

### RouteId

A union of all the route IDs in your app — the union of `PageRouteId` and `EndpointRouteId`. Used for `page.route.id` and `event.route.id`.

```dts
type RouteId = '/' | '/my-route' | '/my-other-route/[param]' | '/(my-group)/my-grouped-route' | '/my-endpoint';
```

### PageRouteId

A union of the route IDs in your app that have a `+page`.

A route ID can be in both `PageRouteId` and `EndpointRouteId`, if its directory contains both a `+page` and a `+server`. In the example below, `/my-route` has both.

```dts
type PageRouteId = '/' | '/my-route' | '/my-other-route/[param]' | '/(my-group)/my-grouped-route';
```

### EndpointRouteId

A union of the route IDs in your app that have a `+server`.

```dts
type EndpointRouteId = '/my-route' | '/my-endpoint';
```

### Path

A union of all valid paths in your app, relative to the `base` path.

```dts
type Path = '' | 'my-route' | 'my-grouped-route' | `my-other-route/${string}` & {};
```

### ResolvedPathname

Similar to `Path`, but prefixed with a base path. Used for `page.url.pathname`.

```dts
type ResolvedPathname = `${'' | `/${string}`}/` | `${'' | `/${string}`}/my-route` | `${'' | `/${string}`}/my-other-route/${string}` | {};
```

### RouteParams

A utility for getting the parameters associated with a given route.

```ts
// @errors: 2552
type BlogParams = RouteParams<'/blog/[slug]'>; // { slug: string }
```

### LayoutParams

A utility for getting the parameters associated with a given layout, which is similar to `RouteParams` but also includes optional parameters for any child route. It accepts the route ID of any directory containing a layout, including layout-only directories that are not part of `RouteId`.

## Routing

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/20-core-concepts/10-routing.md)

`src/routes` is the root route

`src/routes/blog/[slug]` creates a route with a _parameter_, `slug`, that can be used to load data dynamically when a user requests a page like `/blog/hello-world`

You can change `src/routes` to a different directory by editing the project config.

Each route directory contains one or more _route files_, which can be identified by their `+` prefix.

All files can run on the server

All files run on the client except `+server` files

When navigating from page A to B, SvelteKit preserves the components that are common to both of them — see here for more detail.

### +page.svelte

A `+page.svelte` component defines a page of your app. By default, pages are rendered both on the server (SSR) for the initial request and in the browser (CSR) for subsequent navigation.

```svelte
<!--- file: src/routes/+page.svelte --->
<h1>Hello and welcome to my site!</h1>
<a href="/about">About my site</a>
```

Pages can receive data from `load` functions via the `data` prop.

```svelte
<!--- file: src/routes/blog/[slug]/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data } = $props();
</script>

<h1>{data.title}</h1>
<div>{@html data.content}</div>
```

As of 2.24, pages also receive a `params` prop which is typed based on the route parameters. This is particularly useful alongside remote functions:

```svelte
<!--- file: src/routes/blog/[slug]/+page.svelte --->
<script>
	import { getPost } from '../blog.remote';

	/** @type {import('./$types').PageProps} */
	let { params } = $props();

	const post = $derived(await getPost(params.slug));
</script>

<h1>{post.title}</h1>
<div>{@html post.content}</div>
```

`PageProps` was added in 2.16.0. In earlier versions, you had to type the `data` property manually with `PageData` instead, see $types. &gt; &gt; In Svelte 4, you'd use `export let data` instead.

### +page.js

Often, a page will need to load some data before it can be rendered. For this, we add a `+page.js` module that exports a `load` function:

```js
/// file: src/routes/blog/[slug]/+page.js
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
	if (params.slug === 'hello-world') {
		return {
			title: 'Hello world!',
			content: 'Welcome to our blog. Lorem ipsum dolor sit amet...'
		};
	}

	error(404, 'Not found');
}
```

This function runs alongside `+page.svelte`, which means it runs on the server during server-side rendering and in the browser during client-side navigation. See `load` for full details of the API.

You can find more information about these in page options.

### +page.server.js

If your `load` function can only run on the server — for example, if it needs to fetch data from a database or you need to access private environment variables like API keys — then you can rename `+page.js` to `+page.server.js` and change the `PageLoad` type to `PageServerLoad`.

During client-side navigation, SvelteKit will load this data from the server, which means that the returned value must be serializable using devalue. See `load` for full details of the API.

Like `+page.js`, `+page.server.js` can export page options — `prerender`, `ssr` and `csr`.

A +page.server.js file can also export _actions_. If load lets you read data from the server, actions let you write data _to_ the server using the  element. To learn how to use them, see the form actions section.

### +error

If an error occurs during `load`, SvelteKit will render a default error page. You can customise this error page on a per-route basis by adding an `+error.svelte` file:

```svelte
<!--- file: src/routes/blog/[slug]/+error.svelte --->
<script>
	import { page } from '$app/state';
</script>

<h1>{page.status}: {page.error.message}</h1>
```

If the error occurs inside a `load` function in `+layout(.server).js`, the closest error boundary in the tree is an `+error.svelte` file _above_ that layout (not next to it).

If no route can be found (404), `src/routes/+error.svelte` (or the default error page, if that file does not exist) will be used.

`+error.svelte` is _not_ used when an error occurs inside `handle` or a +server.js request handler.

You can

### +layout

So far, we've treated pages as entirely standalone components — upon navigation, the existing `+page.svelte` component will be destroyed, and a new one will take its place.

But in many apps, there are elements that should be visible on _every_ page, such as top-level navigation or a footer. Instead of repeating them in every `+page.svelte`, we can put them in _layouts_.

### +layout.svelte

Layouts can be _nested_. Suppose we don't just have a single `/settings` page, but instead have nested pages like `/settings/profile` and `/settings/notifications` with a shared submenu (for a real-life example, see github.com/settings).

`LayoutProps` was added in 2.16.0. In earlier versions, you had to type the properties manually instead.

You can see how `data` is populated by looking at the `+layout.js` example in the next section just below.

By default, each layout inherits the layout above it. Sometimes that isn't what you want - in this case, advanced layouts can help you.

### +layout.js

Just like `+page.svelte` loading data from `+page.js`, your `+layout.svelte` component can get data from a `load` function in `+layout.js`.

```js
/// file: src/routes/settings/+layout.js
/** @type {import('./$types').LayoutLoad} */
export function load() {
	return {
		sections: [
			{ slug: 'profile', title: 'Profile' },
			{ slug: 'notifications', title: 'Notifications' }
		]
	};
}
```

If a `+layout.js` exports page options — `prerender`, `ssr` and `csr` — they will be used as defaults for child pages.

Data returned from a layout's `load` function is also available to all its child pages:

```svelte
<!--- file: src/routes/settings/profile/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data } = $props();

	console.log(data.sections); // [{ slug: 'profile', title: 'Profile' }, ...]
</script>
```

Often, layout data is unchanged when navigating between pages. SvelteKit will intelligently rerun `load` functions when necessary.

### +layout.server.js

To run your layout's `load` function on the server, move it to `+layout.server.js`, and change the `LayoutLoad` type to `LayoutServerLoad`.

Like `+layout.js`, `+layout.server.js` can export page options — `prerender`, `ssr` and `csr`.

### +server

As well as pages, you can define routes with a `+server.js` file (sometimes referred to as an 'API route' or an 'endpoint'), which gives you full control over the response. Your `+server.js` file exports functions corresponding to HTTP verbs like `GET`, `POST`, `PATCH`, `PUT`, `DELETE`, `OPTIONS`, `HEAD`, and `QUERY` that take a `RequestEvent` argument and return a `Response` object.

For example we could create an `/api/random-number` route with a `GET` handler:

```js
/// file: src/routes/api/random-number/+server.js
import { error } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export function GET({ url }) {
	const min = Number(url.searchParams.get('min') ?? '0');
	const max = Number(url.searchParams.get('max') ?? '1');

	const d = max - min;

	if (isNaN(d) || d < 0) {
		error(400, 'min and max must be numbers, and min must be less than max');
	}

	const random = min + Math.random() * d;

	return new Response(String(random));
}
```

The first argument to `Response` can be a `ReadableStream`, making it possible to stream large amounts of data or create server-sent events (unless deploying to platforms that buffer responses, like AWS Lambda).

## Link options

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/30-advanced/30-link-options.md)

In SvelteKit, ` elements (rather than framework-specific ` components) are used to navigate between the routes of your app. If the user clicks on a link whose `href` is 'owned' by the app (as opposed to, say, a link to an external site) then SvelteKit will navigate to the new page by importing its code and then calling any `load` functions it needs to fetch data.

You can customise the behaviour of links with data-sveltekit-* attributes. These can be applied to the  itself, or to a parent element.

These options also apply to  elements with method="GET".

### data-sveltekit-preload-data

Before the browser registers that the user has clicked on a link, we can detect that they've hovered the mouse over it (on desktop) or that a `touchstart` or `mousedown` event was triggered. In both cases, we can make an educated guess that a `click` event is coming.

SvelteKit can use this information to get a head start on importing the code and fetching the page's data, which can give us an extra couple of hundred milliseconds — the difference between a user interface that feels laggy and one that feels snappy.

`"hover"` means that preloading will start if the mouse comes to a rest over a link. On mobile, preloading begins on `touchstart`

`"tap"` means that preloading will start as soon as a `touchstart` or `mousedown` event is registered

The default project template has a data-sveltekit-preload-data="hover" attribute applied to the  element in src/app.html, meaning that every link is preloaded on hover by default:

```html
<body data-sveltekit-preload-data="hover">
	<div style="display: contents">%sveltekit.body%</div>
</body>
```

Sometimes, calling `load` when the user hovers over a link might be undesirable, either because it's likely to result in false positives (a click needn't follow a hover) or because data is updating very quickly and a delay could mean staleness.

In these cases, you can specify the `"tap"` value, which causes SvelteKit to call `load` only when the user taps or clicks on a link:

```html
<a data-sveltekit-preload-data="tap" href="/stonks">
	Get current stonk values
</a>
```

You can also programmatically invoke `preloadData` from `$app/navigation`.

Data will never be preloaded if the user has chosen reduced data usage, meaning `navigator.connection.saveData` is `true`.

### data-sveltekit-preload-code

`"eager"` means that links will be preloaded straight away

`"viewport"` means that links will be preloaded once they enter the viewport

`"hover"` - as above, except that only code is preloaded

`"tap"` - as above, except that only code is preloaded

Note that `viewport` and `eager` only apply to links that are present in the DOM immediately following navigation — if a link is added later (in an ` ` block, for example) it will not be preloaded until triggered by `hover` or `tap`. This is to avoid performance pitfalls resulting from aggressively observing the DOM for changes.

Since preloading code is a prerequisite for preloading data, this attribute will only have an effect if it specifies a more eager value than any `data-sveltekit-preload-data` attribute that is present.

As with `data-sveltekit-preload-data`, this attribute will be ignored if the user has chosen reduced data usage.

### data-sveltekit-reload

Links with a `rel="external"` attribute will receive the same treatment. In addition, they will be ignored during prerendering.

### data-sveltekit-reset

When navigating to internal links, SvelteKit mirrors the browser's default navigation behaviour: it will change the scroll position to 0,0 so that the user is at the very top left of the page (unless the link includes a `#hash`, in which case it will scroll to the element with a matching ID), and reset focus.

The attribute can also be used on a  — for example a search form that submits as the user is typing, where you want to keep focus on the text input:

```html
<form data-sveltekit-reset="false">
	<input type="text" name="query">
</form>
```

In general, avoid preserving focus on links, since the focused element would be the  tag (and not a previously focused element) and screen reader and other assistive technology users often expect focus to be moved after a navigation. You should also only use this attribute on elements that still exist after navigation. If the element no longer exists, the user's focus will be lost, making for a confusing experience for assistive technology users.

### Disabling options

To disable any of these options inside an element where they have been enabled, use the `"false"` value:

```html
<div data-sveltekit-preload-data>
	<!-- these links will be preloaded -->
	<a href="/a">a</a>
	<a href="/b">b</a>
	<a href="/c">c</a>

	<div data-sveltekit-preload-data="false">
		<!-- these links will NOT be preloaded -->
		<a href="/d">d</a>
		<a href="/e">e</a>
		<a href="/f">f</a>
	</div>
</div>
```

To apply an attribute to an element conditionally, do this:

```svelte
<div data-sveltekit-preload-data={condition ? 'hover' : false}>
```

## Shallow routing

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/30-advanced/67-shallow-routing.md)

As you navigate around a SvelteKit app, you create _history entries_. Clicking the back and forward buttons traverses through this list of entries, re-running any `load` functions, replacing page components, and updating the scroll position and focused element as necessary.

Sometimes, it's useful to create history entries _without_ performing a full navigation. We call this _shallow routing_.

For example, you might want to show a modal dialog that the user can dismiss by navigating back. This is particularly valuable on mobile devices, where swipe gestures are often more natural than interacting directly with the UI. In these cases, a modal that is _not_ associated with a history entry can be a source of frustration, as a user may swipe backwards in an attempt to dismiss it and find themselves on the wrong page.

State is globally accessible via the page object as `page.state`. You can make page state type-safe by declaring an `App.PageState` interface (usually in `src/app.d.ts`).

The modal can be dismissed by navigating back (unsetting `page.state.showModal`) or by interacting with it in a way that causes the `close` callback to run, which will navigate back programmatically.

You can also update the contents of the browser's URL bar during a shallow navigation:

```js
import { goto } from '$app/navigation';
const state = { active: true };
// ---cut---
goto('/another/page', {
	state,
	shallow: true
});
```

If the user reloads, they will land on `/another/page`, _not_ the currently rendered page — see Caveats.

Once shallow routing is active, `page.shallow` becomes a `{ url, params, route }` object describing the page that _would_ be rendered if the user were to navigate there (which would happen if, for example, they reloaded the page). `page.url`, `page.params` and `page.route` continue to describe the page that is currently rendered.

```svelte
<!--- file: +page.svelte --->
<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
</script>

<p>The user-visible URL is {page.shallow?.url.href ?? page.url.href}</p>
<p>The actual page you're on is {page.url.href}</p>

<button onclick={() => goto('/shallow', { shallow: true })}>enter shallow route</button>
```

A regular `goto` call without `shallow: true`, or a standard link click, exits shallow routing.

Navigating back or forward to a shallow entry restores its `page.state` and `page.shallow`. The rendered page, and therefore `page.url`, is still the one the user was on when `goto` was called. To navigate to the visible URL, call `goto(page.shallow.url)` without `shallow: true`.

In SvelteKit 2 this functionality was achieved using `pushState` and `replaceState`, which are now deprecated. Use `goto` with `shallow: true` instead, and use the `replace` option when replacing the current history entry.

### Routing options

By default, the above examples create a new navigation entry in the history stack. If you don't want that, you can replace the existing navigation entry instead:

```js
import { goto } from '$app/navigation';
const url = new URL('https://example.com');
const state = { showModal: true };
// ---cut---
goto(url, {
	state,
	replace: true
});
```

By default, state set with `goto` is not restored after a reload. To change that, use `persistState`:

```js
import { goto } from '$app/navigation';
const url = new URL('https://example.com');
const state = { showModal: true };
// ---cut---
goto(url, {
	state,
	persistState: true
});
```

Shallow navigations preserve the current scroll position and focused element by default. You can opt out of this behavior with `reset: true`:

```js
import { goto } from '$app/navigation';
const url = new URL('https://example.com');
// ---cut---
goto(url, {
	shallow: true,
	reset: true
});
```

`page.state` is only populated after JavaScript loads, which can cause flickering UI. Use it carefully.

### Loading data for a route

When shallow routing, you may want to render another `+page.svelte` inside the current page. For example, clicking on a photo thumbnail could pop up the detail view without navigating to the photo page.

For this to work, you need to load the data that the +page.svelte expects. A convenient way to do this is to use preloadData inside the click handler of an  element. If the element (or a parent) uses data-sveltekit-preload-data, the data will have already been requested, and preloadData will reuse that request.

### Caveats

Shallow routing requires JavaScript. Be mindful when using it and try to think of sensible fallback behaviour in case JavaScript isn't available.

The server has no awareness of history state. As such, `page.state` is an empty object during SSR, and a reload will navigate directly to the prior `page.shallow.url` if it exists. In other words, if `page.shallow.url.pathname` is `/photos/123` before the reload, after the reload `page.url.pathname` will be `/photos/123` and `page.shallow` will be `null`, regardless of the `persistState` option. (This only applies to the initial page load, to avoid a flickering UI when the client app starts.)

## Adapters

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/25-build-and-deploy/20-adapters.md)

Before you can deploy your SvelteKit app, you need to _adapt_ it for your deployment target. Adapters are small plugins that take the built app as input and generate output for deployment.

`@sveltejs/adapter-static` for static site generation (SSG)

Additional community-provided adapters exist for other platforms.

### Using adapters

Run `npx sv add sveltekit-adapter` to install an adapter and add it to your config.

Your adapter is specified in `vite.config.js`:

```js
/// file: vite.config.js
// @filename: ambient.d.ts
declare module 'svelte-adapter-foo' {
	const adapter: (opts?: any) => import('@sveltejs/kit').Adapter;
	export default adapter;
}

// @errors: 2554
// @filename: index.js
// ---cut---
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
+++import adapter from 'svelte-adapter-foo';+++

export default defineConfig({
	plugins: [
		sveltekit({
			+++adapter: adapter()+++
		})
	]
});
```

### Platform-specific context

Some adapters may have access to additional information about the request. For example, Cloudflare Workers can access an `env` object containing KV namespaces etc. This can be passed to the `RequestEvent` used in hooks and server routes as the `platform` property — consult each adapter's documentation to learn more.

## Advanced routing

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/30-advanced/10-advanced-routing.md)

### 404 pages

If you don't handle 404 cases, they will appear in `handleError` as framework errors, with `kind: 'framework'`. Otherwise, they will appear with `kind: 'app'`.

### Optional parameters

A route like `[lang]/home` contains a parameter named `lang` which is required. Sometimes it's beneficial to make these parameters optional, so that in this example both `home` and `en/home` point to the same page. You can do that by wrapping the parameter in another bracket pair: `lang/home`

### Matching

If the pathname doesn't match, SvelteKit will try to match other routes (using the sort order specified below), before eventually returning a 404. If it does match, the returned value is passed as the param value.

You can also use a Standard Schema — for example with Valibot:

```js
/// file: src/params.js
import { defineParams } from '@sveltejs/kit/params';
import * as v from 'valibot';

export const params = defineParams({
	number: v.pipe(v.string(), v.toNumber())
});
```

If validation fails, the route does not match. If it succeeds, the param is typed with the output type of the schema, which must extend `string`, `boolean`, `number` (as in the example above) or `bigint`:

```js
/// file: src/routes/items/[id=number]/+page.js
/** @type {import('./$types').PageLoad} */
export function load({ params }) {
	console.log(typeof params.id); // 'number'
}
```

Transformations should be _symmetrical_ — if converting to a number, then calling `toString()` on that number should return the original string. This allows the `resolve` function to construct a pathname correctly:

```js
import { resolve } from '$app/paths';

resolve('/blog/[id=number]', { id: 1 });
```

Matchers run both on the server and in the browser.

### Sorting

It's possible for multiple routes to match a given path. For example each of these routes would match `/foo-abc`:

```sh
src/routes/[...catchall]/+page.svelte
src/routes/[[a=x]]/+page.svelte
src/routes/[b]/+page.svelte
src/routes/foo-[c]/+page.svelte
src/routes/foo-abc/+page.svelte
```

More specific routes are higher priority (e.g. a route with no parameters is more specific than a route with one dynamic parameter, and so on)

Parameters with matchers (`[name=type]`) are higher priority than those without (`[name]`)

Ties are resolved alphabetically

```sh
src/routes/foo-abc/+page.svelte
src/routes/foo-[c]/+page.svelte
src/routes/[[a=x]]/+page.svelte
src/routes/[b]/+page.svelte
src/routes/[...catchall]/+page.svelte
```

### Encoding

Some characters can't be used on the filesystem — `/` on Linux and Mac, `\ / : * ? " &lt; &gt; |` on Windows. The `#` and `%` characters have special meaning in URLs, and the `[ ] ()` characters have special meaning to SvelteKit, so these also can't be used directly as part of your route.

```js
':'.charCodeAt(0).toString(16); // '3a', hence '[x+3a]'
```

You can also use Unicode escape sequences. Generally you won't need to as you can use the unencoded character directly, but if — for some reason — you can't have a filename with an emoji in it, for example, then you can use the escaped characters. In other words, these are equivalent:

```
src/routes/[u+d83e][u+dd2a]/+page.svelte
src/routes/🤪/+page.svelte
```

The format for a Unicode escape sequence is `[u+nnnn]` where `nnnn` is a valid value between `0000` and `10ffff`. (Unlike JavaScript string escaping, there's no need to use surrogate pairs to represent code points above `ffff`.) To learn more about Unicode encodings, consult Programming with Unicode.

Since TypeScript struggles with directories with a leading `.` character, you may find it useful to encode these characters when creating e.g. `.well-known` routes: `src/routes/[x+2e]well-known/...`

### Advanced layouts

By default, the _layout hierarchy_ mirrors the _route hierarchy_. In some cases, that might not be what you want.

### (group)

Perhaps you have some routes that are 'app' routes that should have one layout (e.g. `/dashboard` or `/item`), and others that are 'marketing' routes that should have a different layout (`/about` or `/testimonials`). We can group these routes with a directory whose name is wrapped in parentheses — unlike normal directories, `(app)` and `(marketing)` do not affect the URL pathname of the routes inside them:

```tree
src/routes/
+++│ (app)/+++
│ ├ dashboard/
│ ├ item/
│ └ +layout.svelte
+++│ (marketing)/+++
│ ├ about/
│ ├ testimonials/
│ └ +layout.svelte
├ admin/
└ +layout.svelte
```

You can also put a `+page` directly inside a `(group)`, for example if `/` should be an `(app)` or a `(marketing)` page.

### Breaking out of layouts

The root layout applies to every page of your app — if omitted, it defaults to `{@render children()}`. If you want some pages to have a different layout hierarchy than the rest, then you can put your entire app inside one or more groups _except_ the routes that should not inherit the common layouts.

### +layout@

Like pages, layouts can _themselves_ break out of their parent layout hierarchy, using the same technique. For example, a `+layout@.svelte` component would reset the hierarchy for all its child routes.

## Form actions

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/20-core-concepts/30-form-actions.md)

A +page.server.js file can export _actions_, which allow you to POST data to the server using the  element.

When using , client-side JavaScript is optional, but you can easily _progressively enhance_ your form interactions with JavaScript to provide the best user experience.

The experimental `form` remote function covers the same use cases as form actions, adding type safety and single-flight mutations. Form actions are feature-complete and will continue to work, but new development is focused on remote functions, which are intended to become the recommended way to communicate with the server. Consider remote functions for new projects, keeping in mind that the API may change while the feature is experimental.

### Default actions

In the simplest case, a page declares a `default` action:

If someone were to click the button, the browser would send the form data via `POST` request to the server, running the default action.

Actions always use `POST` requests, since `GET` requests should never have side-effects.

We can also invoke the action from other pages (for example if there's a login widget in the nav in the root layout) by adding the `action` attribute, pointing to the page:

```html
/// file: src/routes/+layout.svelte
<form method="POST" action="/login">
	<!-- content -->
</form>
```

Submitting this form takes you to `/login`, whether the action succeeds or fails — that's what the browser does, and `enhance` emulates it. If you'd rather stay where you are and handle the result in place, there's a recipe for that in the progressive enhancement section.

### Named actions

Instead of one `default` action, a page can have as many named actions as it needs:

To invoke a named action, add a query parameter with the name prefixed by a `/` character:

```svelte
<!--- file: src/routes/login/+page.svelte --->
<form method="POST" action="?/register">
```

We can't have default actions next to named actions, because if you POST to a named action without a redirect, the query parameter is persisted in the URL, which means the next default POST would go through the named action from before.

### Anatomy of an action

Each action receives a `RequestEvent` object, allowing you to read the data with `request.formData()`. After processing the request (for example, logging the user in by setting a cookie), the action can respond with data that will be available through the `form` property on the corresponding page and through `page.form` app-wide until the next update.

`PageProps` was added in 2.16.0. In earlier versions, you had to type the `data` and `form` properties individually: &gt; ``js &gt; /// file: +page.svelte &gt; / @type */ &gt; let { data, form } = $props(); &gt; `` &gt; &gt; In Svelte 4, you'd use `export let data` and `export let form` instead to declare properties.

### Validation errors

When using `enhance` (or making a `fetch` request with the `accept: application/json` header), the HTTP response status code will match the status code passed to `fail`. When an action returns data, the response will have status 200, and when it returns nothing (i.e. `undefined`), the response will have status 204. This makes it easier to track form submission outcomes using observability tools.

Note that as a precaution, we only return the email back to the page — not the password.

The returned data must be serializable as JSON. Beyond that, the structure is entirely up to you. For example, if you had multiple forms on the page, you could distinguish which  the returned form data referred to with an id property or similar.

### Loading data

After an action runs, the page will be re-rendered (unless a redirect or an unexpected error occurs), with the action's return value available to the page as the `form` prop. This means that your page's `load` functions will run after the action completes.

### Progressive enhancement

In the preceding sections we built a `/login` action that works without client-side JavaScript — not a `fetch` in sight. That's great, but when JavaScript _is_ available we can progressively enhance our form interactions to provide a better user experience.

### enhance

The easiest way to progressively enhance a form is to add the `enhance` attachment:

```svelte
/// file: src/routes/login/+page.svelte
<script>
	+++import { enhance } from '$app/forms';+++

	/** @type {import('./$types').PageProps} */
	let { form } = $props();
</script>

<form method="POST" +++{@attach enhance()}+++>
```

`enhance` can only be used with forms that have `method="POST"` and point to actions defined in a `+page.server.js` file. It will not work with `method="GET"`, which is the default for forms without a specified method. Attempting to use `enhance` on forms without `method="POST"` or posting to a `+server.js` endpoint will result in an error.

Before SvelteKit 3.7.0 enhance could only be used as an action such as .

## Page options

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/20-core-concepts/40-page-options.md)

By default, SvelteKit will render (or prerender) any component first on the server and send it to the client as HTML. It will then render the component again in the browser to make it interactive in a process called _hydration_. For this reason, you need to ensure that components can run in both places. SvelteKit will then initialize a _router_ that takes over subsequent navigations.

You can control each of these on a page-by-page basis by exporting options from `+page.js` or `+page.server.js`, or for groups of pages using a shared `+layout.js` or `+layout.server.js`. To define an option for the whole app, export it from the root layout. Child layouts and pages override values set in parent layouts, so — for example — you can enable prerendering for your entire app then disable it for pages that need to be dynamically rendered.

You can mix and match these options in different areas of your app. For example, you could prerender your marketing page for maximum speed, server-render your dynamic pages for SEO and accessibility and turn your admin section into an SPA by rendering it on the client only. This makes SvelteKit very versatile.

### prerender

It's likely that at least some routes of your app can be represented as a simple HTML file generated at build time. These routes can be _prerendered_.

```js
/// file: +page.js/+page.server.js/+server.js
export const prerender = true;
```

Routes with `prerender = true` will be excluded from manifests used for dynamic SSR, making your server (or serverless/edge functions) smaller. In some cases you might want to prerender a route but also include it in the manifest (for example, with a route like `/blog/[slug]` where you want to prerender your most recent/popular content but server-render the long tail) — for these cases, there's a third option, 'auto':

```js
/// file: +page.js/+page.server.js/+server.js
export const prerender = 'auto';
```

If your entire app is suitable for prerendering, you can use `adapter-static`, which will output files suitable for use with any static webserver.

The prerenderer will start at the root of your app and generate files for any prerenderable pages or +server.js routes it finds. Each page is scanned for  elements that point to other pages that are candidates for prerendering — because of this, you generally don't need to specify which pages should be accessed. If you _do_ need to specify which pages should be accessed by the prerenderer, you can do so with config.prerender.entries, or by exporting an entries function from your dynamic route.

While prerendering, the value of `building` imported from `$app/env` will be `true`.

### When not to prerender

The basic rule is this: for a page to be prerenderable, any two users hitting it directly must get the same content from the server.

Not all pages are suitable for prerendering. Any content that is prerendered will be seen by all users. You can of course fetch personalized data in `onMount` in a prerendered page, but this may result in a poorer user experience since it will involve blank initial content or loading indicators.

Note that you can still prerender pages that load data based on the page's parameters, such as a `src/routes/blog/[slug]/+page.svelte` route.

Accessing `url.searchParams` during prerendering is forbidden. If you need to use it, ensure you are only doing so in the browser (for example in `onMount`).

Pages with actions cannot be prerendered, because a server must be able to handle the action `POST` requests.

### Route conflicts

Because prerendering writes to the filesystem, it isn't possible to have two endpoints that would cause a directory and a file to have the same name. For example, `src/routes/foo/+server.js` and `src/routes/foo/bar/+server.js` would try to create `foo` and `foo/bar`, which is impossible.

For that reason among others, it's recommended that you always include a file extension — `src/routes/foo.json/+server.js` and `src/routes/foo/bar.json/+server.js` would result in `foo.json` and `foo/bar.json` files living harmoniously side-by-side.

For _pages_, we skirt around this problem by writing `foo/index.html` instead of `foo`.

### Troubleshooting

Ensure that SvelteKit can find the route by following links from `config.prerender.entries` or the `entries` page option. Add links to dynamic routes (i.e. pages with `[parameters]` ) to this option if they are not found through crawling the other entry points, else they are not prerendered because SvelteKit doesn't know what value the parameters should have. Pages not marked as prerenderable will be ignored and their links to other pages will not be crawled, even if some of them would be prerenderable.

Ensure that SvelteKit can find the route by discovering a link to it from one of your other prerendered pages that have server-side rendering enabled.

### entries

Most of the time, that's enough. In some situations, links to pages like `/blog/hello-world` might not exist (or might not exist on prerendered pages), in which case we need to tell SvelteKit about their existence.

This can be done with `config.prerender.entries`, or by exporting an `entries` function from a `+page.js`, a `+page.server.js` or a `+server.js` belonging to a dynamic route:

```js
/// file: src/routes/blog/[slug]/+page.server.js
/** @type {import('./$types').EntryGenerator} */
export function entries() {
	return [
		{ slug: 'hello-world' },
		{ slug: 'another-blog-post' }
	];
}

export const prerender = true;
```

`entries` can be an `async` function, allowing you to (for example) retrieve a list of posts from a CMS or database, in the example above.

## Server only modules

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/30-advanced/50-server-only-modules.md)

Like a good friend, SvelteKit keeps your secrets. When writing your backend and frontend in the same repository, it can be easy to accidentally import sensitive data into your front-end code (environment variables containing API keys, for example). SvelteKit provides a way to prevent this entirely: server-only modules.

### Private environment variables

The `$app/env/private` module can only be imported into modules that only run on the server, such as `hooks.server.js` or `+page.server.js`.

### Server-only utilities

The `$app/server` module, which contains a `read` function for reading assets from the filesystem, can likewise only be imported by code that runs on the server.

### Your modules

Add a `server` segment to the filename, e.g. `server.js` or `secrets.server.ts`. This works for any file in the project directory.

Place it in a `server` directory anywhere in your project except inside `src/routes` or the `static` directory, e.g `src/lib/server/config.js` or `src/lib/data/server/user/profile.js`.

In SvelteKit 2, `server` directories were only recognised in the `src/lib` folder.

Modules outside your working directory and those inside `node_modules` (e.g. packages from npm) are _not_ subject to these rules. If you want to publish a package with a server-only module, add `import '$app/server'` to the top of that file.

### How it works

Even though the public-facing code — `src/routes/+page.svelte` — only uses the `add` export and not the secret `atlantisCoordinates` export, the secret code could end up in JavaScript that the browser downloads, and so the import chain is considered unsafe.

This feature also works with dynamic imports, even interpolated ones like `await import(`./${foo}.js`)`.

Unit testing frameworks like Vitest do not distinguish between server-only and public-facing code. For this reason, illegal import detection is disabled when running tests, as determined by `process.env.TEST === 'true'`.

## Accessibility

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/40-best-practices/10-accessibility.md)

SvelteKit strives to provide an accessible platform for your app by default. Svelte's compile-time accessibility checks will also apply to any SvelteKit application you build.

Here's how SvelteKit's built-in accessibility features work and what you need to do to help these features to work as well as possible. Keep in mind that while SvelteKit provides an accessible foundation, you are still responsible for making sure your application code is accessible. If you're new to accessibility, see the "further reading" section of this guide for additional resources.

We recognize that accessibility can be hard to get right. If you want to suggest improvements to how SvelteKit handles accessibility, please open a GitHub issue.

### Route announcements

In traditional server-rendered applications, every navigation (e.g. clicking on an  tag) triggers a full page reload. When this happens, screen readers and other assistive technology will read out the new page's title so that users understand that the page has changed.

Since navigation between pages in SvelteKit happens without reloading the page (known as client-side routing), SvelteKit injects a live region onto the page that will read out the new page name after each navigation. This determines the page name to announce by inspecting the  element.

Because of this behavior, every page in your app should have a unique, descriptive title. In SvelteKit, you can do this by placing a `&lt;svelte:head&gt;` element on each page:

This will allow screen readers and other assistive technology to identify the new page after a navigation occurs. Providing a descriptive title is also important for SEO.

### Focus management

In traditional server-rendered applications, every navigation will reset focus to the top of the page. This ensures that people browsing the web with a keyboard or screen reader will start interacting with the page from the beginning.

To simulate this behavior during client-side routing, SvelteKit focuses the  element after each navigation and enhanced form submission. There is one exception - if an element with the autofocus attribute is present, SvelteKit will focus that element instead. Make sure to consider the implications for assistive technology when using that attribute.

If you want to customize SvelteKit's focus management, you can use the `afterNavigate` hook:

```js
/// <reference types="@sveltejs/kit" />
// ---cut---
import { afterNavigate } from '$app/navigation';

afterNavigate(() => {
	/** @type {HTMLElement | null} */
	const to_focus = document.querySelector('.focus-me');
	to_focus?.focus();
});
```

You can also programmatically navigate to a different page using the `goto` function. By default, this will have the same client-side routing behavior as clicking on a link. However, `goto` also accepts a `reset: false` option that will preserve the current scroll position and the currently-focused element instead of resetting them. If you use this option, make sure the currently-focused element still exists on the page after navigation. If the element no longer exists, the user's focus will be lost, making for a confusing experience for assistive technology users.

By default, SvelteKit's page template sets the default language of the document to English. If your content is not in English, you should update the  element in src/app.html to have the correct lang attribute. This will ensure that any assistive technology reading the document uses the correct pronunciation. For example, if your content is in German, you should update app.html to the following:

```html
/// file: src/app.html
<html lang="de">
```

If your content is available in multiple languages, you should set the `lang` attribute based on the language of the current page. You can do this with SvelteKit's handle hook:

```html
/// file: src/app.html
<html lang="%lang%">
```

MDN Web Docs: Accessibility

How to Meet WCAG (Quick Reference)

## Project types

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/10-getting-started/25-project-types.md)

SvelteKit offers configurable rendering, which allows you to build and deploy your project in several different ways. You can build all of the below types of applications and more with SvelteKit. Rendering settings are not mutually exclusive and you may choose the optimal manner with which to render different parts of your application.

If you don't have a particular way you'd like to build your application in mind, don't worry! The way your application is built, deployed, and rendered is controlled by which adapter you've chosen and a small amount of configuration and these can always be changed later. The project structure and routing will be the same regardless of the project type that you choose.

### Default rendering

By default, when a user visits a site, SvelteKit will render the first page with server-side rendering (SSR) and subsequent pages with client-side rendering (CSR). Using SSR for the initial render improves SEO and perceived performance of the initial page load. Client-side rendering then takes over and updates the page without having to rerender common components, which is typically faster and eliminates a flash when navigating between pages. Apps built with this hybrid rendering approach have also been called transitional apps.

### Static site generation

You can use SvelteKit as a static site generator (SSG) that fully prerenders your site with static rendering using `adapter-static`. You may also use the prerender option to prerender only some pages and then choose a different adapter with which to dynamically server-render other pages.

Tools built solely to do static site generation may scale the prerendering process more efficiently during build when rendering a very large number of pages. When working with very large statically generated sites, you can avoid long build times with Incremental Static Regeneration (ISR) if using `adapter-vercel`. And in contrast to purpose-built SSGs, SvelteKit allows for nicely mixing and matching different rendering types on different pages.

### Single-page app

Single-page apps (SPAs) exclusively use client-side rendering (CSR). You can build single-page apps (SPAs) with SvelteKit. As with all types of SvelteKit applications, you can write your backend in SvelteKit or another language or framework. If you are building an application with no backend or a separate backend, you can simply skip over and ignore the parts of the docs talking about `server` files.

### Multi-page app

SvelteKit isn't typically used to build traditional multi-page apps. However, you can use data-sveltekit-reload to render all links on the server with  or specific links by placing it somewhere more specific. This does not remove the client-side router, but if you don't need JavaScript on a page you can remove all JavaScript on the page with csr = false, which will also render any links on the server when clicked.

### Separate backend

If your backend is written in another language such as Go, Java, PHP, Ruby, Rust, or C#, there are a couple of ways that you can deploy your application. The most recommended way would be to deploy your SvelteKit frontend separately from your backend utilizing `adapter-node` or a serverless adapter. Some users prefer not to have a separate process to manage and decide to deploy their application as a single-page app (SPA) served by their backend server, but note that single-page apps have worse SEO and performance characteristics.

If you are using an external backend, you can simply skip over and ignore the parts of the docs talking about `server` files. You may also want to reference the FAQ about how to make calls to a separate backend.

### Serverless app

SvelteKit apps are simple to run on serverless platforms. The default zero config adapter will automatically run your app on a number of supported platforms or you can use `adapter-vercel`, `adapter-netlify`, or `adapter-cloudflare` to provide platform-specific configuration. And community adapters allow you to deploy your application to almost any serverless environment. Some of these adapters such as `adapter-vercel` and `adapter-netlify` offer an `edge` option, to support edge rendering for improved latency.

### Your own server

You can deploy to your own server or VPS using `adapter-node`.

### Container

You can use `adapter-node` to run a SvelteKit app within a container such as Docker or LXC.

### Library

You can create a library to be used by other Svelte apps with the `@sveltejs/package` add-on to SvelteKit by choosing the library option when running `sv create`.

### Offline app

SvelteKit has full support for service workers allowing you to build many types of applications such as offline apps and progressive web apps.

### Mobile app

You can turn a SvelteKit SPA into a mobile app with Tauri or Capacitor. Mobile features like the camera, geolocation, and push notifications are available via plugins for both platforms.

These mobile development platforms work by starting a local web server and then serving your application like a static host on your phone. You may find `bundleStrategy: 'single'` to be a helpful option to limit the number of requests made. E.g. at the time of writing, the Capacitor local server uses HTTP/1, which limits the number of concurrent connections.

### Desktop app

You can turn a SvelteKit SPA into a desktop app with Tauri, Wails, or Electron.

## State management

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/20-core-concepts/50-state-management.md)

If you're used to building client-only apps, state management in an app that spans server and client might seem intimidating. This section provides tips for avoiding some common gotchas.

### Avoid shared state on the server

Browsers are _stateful_ — state is stored in memory as the user interacts with the application. Servers, on the other hand, are _stateless_ — the content of the response is determined entirely by the content of the request.

The `user` variable is shared by everyone who connects to this server. If Alice submitted an embarrassing secret, and Bob visited the page after her, Bob would know Alice's secret. In addition, when Alice returns to the site later in the day, the server may have restarted, losing her data.

Instead, you should _authenticate_ the user using `cookies` and persist the data to a database.

### No side-effects in load

If you're not using SSR, then there's no risk of accidentally exposing one user's data to another. But you should still avoid side-effects in your `load` functions — your application will be much easier to reason about without them.

### Using state and stores with context

You might wonder how we're able to use `page.data` and other app state if we can't use global state. The answer is that app state and app stores on the server use Svelte's context API — the state (or store) is attached to the component tree with `setContext`, and when you subscribe you retrieve it with `getContext`. We can do the same thing with our own state:

```svelte
<!--- file: src/routes/+layout.svelte --->
<script>
	import { setContext } from 'svelte';

	/** @type {import('./$types').LayoutProps} */
	let { data } = $props();

	// Pass a function referencing our state
	// to the context for child components to access
	setContext('user', () => data.user);
</script>
```

We're passing a function into `setContext` to keep reactivity across boundaries.

You also use stores from `svelte/store` for this, but when using Svelte 5 it is recommended to make use of universal reactivity instead.

Updating the value of context-based state in deeper-level pages or components while the page is being rendered via SSR will not affect the value in the parent component because it has already been rendered by the time the state value is updated. In contrast, on the client (when CSR is enabled, which is the default) the value will be propagated and components, pages, and layouts higher in the hierarchy will react to the new value. Therefore, to avoid values 'flashing' during state updates during hydration, it is generally recommended to pass state down into components rather than up.

If you're not using SSR (and can guarantee that you won't need to use SSR in future) then you can safely keep state in a shared module, without using the context API.

### Component and page state is preserved

Instead, we need to make the value _reactive_:

```svelte
/// file: src/routes/blog/[slug]/+page.svelte
<script>
	/** @type {import('./$types').PageProps} */
	let { data } = $props();

+++	let wordCount = $derived(data.content.split(' ').length);
	let estimatedReadingTime = $derived(wordCount / 250);+++
</script>
```

If your code in `onMount` and `onDestroy` has to run again after navigation you can use afterNavigate and beforeNavigate respectively.

### Storing state in the URL

If you have state that should survive a reload and/or affect SSR, such as filters or sorting rules on a table, URL search parameters (like `?sort=price&order=ascending`) are a good place to put them. You can put them in ` or ` attributes, or set them programmatically via `goto('?key=value')`. They can be accessed inside `load` functions via the `url` parameter, and inside components via `page.url.searchParams`.

### Storing ephemeral state in snapshots

Some UI state, such as 'is the accordion open?', is disposable — if the user navigates away or refreshes the page, it doesn't matter if the state is lost. In some cases, you _do_ want the data to persist if the user navigates to a different page and comes back, but storing the state in the URL or in a database would be overkill. For this, SvelteKit provides snapshots, which let you associate component state with a history entry.

## Writing adapters

[Source · sveltejs/kit](https://github.com/sveltejs/kit/blob/main/documentation/docs/25-build-and-deploy/99-writing-adapters.md)

If an adapter for your preferred environment doesn't yet exist, you can build your own. We recommend looking at the source for an adapter to a platform similar to yours and copying it as a starting point.

Of these, `name` and `adapt` are required. `vite` and `supports` are optional.

Clear out the build directory

Write SvelteKit output with `builder.writeClient`, `builder.writeServer`, and `builder.writePrerendered`

Imports a `server` instance generated by `${builder.generateServerInstance()}`

Listens for requests from the platform, converts them to a standard `Request` if necessary, calls the `server.respond(request, { getClientAddress })` function to generate a `Response` and responds with it

expose any platform-specific information to SvelteKit via the `platform` option passed to `server.respond`

Bundle the output to avoid needing to install dependencies on the target platform, if necessary

Put the user's static files and the generated JS/CSS in the correct location for the target platform

Where possible, we recommend putting the adapter output under the `build/` directory with any intermediate output placed under `.svelte-kit/[adapter-name]`.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- sveltejs/kit contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
