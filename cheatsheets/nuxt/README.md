# Nuxt Cheat Sheet

**Nuxt 4 · Vue and Nitro**

Build a Nuxt 4 application with file routes, server APIs, shared state and server-side data fetching. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Nuxt commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. Use npm in a trusted project. Check the package name before accepting an npx installation prompt. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://nuxt.com/docs/4.x/api/commands) · 32 commands

### Start a project

**Change** · Create a Nuxt application and select npm. Enter lab to run local commands.

```bash
npm create nuxt@latest lab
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

**Check** · Trace which dependency introduced nuxt before changing an indirect version. Run from the application root after installation.

```bash
npm explain nuxt
```

**Check** · Query the registry for the latest tagged release of nuxt. Compare with the local version before following release-specific advice.

```bash
npm view nuxt version
```

**Check** · Show every resolved copy of nuxt. Multiple versions can explain incompatible type definitions or unexpected runtime behavior.

```bash
npm ls nuxt
```

**Change** · Ask npm to calculate an install plan. Review proposed additions before making changes to the lockfile.

```bash
npm install --dry-run
```

**Check** · Check where package requests go. A private mirror may lag behind public releases or require separate access.

```bash
npm config get registry
```

### Nuxt and Nitro

**Check** · Capture the framework, Nitro and builder versions for a reproducible issue report.

```bash
npx nuxt info
```

**Change** · Generate type declarations and the hidden build directory before editor checks.

```bash
npx nuxt prepare
```

**Change** · Start the development server with file-based route discovery and hot updates.

```bash
npx nuxt dev
```

**Change** · Run a second application alongside an existing server without a port collision.

```bash
npx nuxt dev --port 3100
```

**Change** · Keep experimental routes accessible only through the local loopback interface.

```bash
npx nuxt dev --host 127.0.0.1
```

**Change** · Validate Vue templates and server code with vue-tsc and TypeScript installed.

```bash
npx nuxt typecheck
```

**Change** · Compile the application into .output. Inspect the selected Nitro preset before deployment.

```bash
npx nuxt build
```

**Change** · Create an explicit Node server build for a long-running process.

```bash
npx nuxt build --preset node-server
```

**Change** · Start the compiled Node server. Supply runtime secrets through environment variables outside the browser bundle.

```bash
node .output/server/index.mjs
```

**Change** · Preview the built application locally and compare initial HTML with hydrated content.

```bash
npx nuxt preview
```

**Change** · Prerender discoverable pages for static hosting. Provide additional dynamic URLs explicitly when needed.

```bash
npx nuxt generate
```

**Change** · Generate a bundle analysis to identify oversized dependencies. This may launch a local viewer.

```bash
npx nuxt analyze
```

**Check** · Find the server engine version when adapting route code or selecting deployment presets.

```bash
npm ls nitropack
```

**Check** · Inspect the request helper version used by the server. The isolated examples target H3 version 1.

```bash
npm ls h3
```

**Check** · Compare rendering versions when server output differs from hydrated markup.

```bash
npm ls vue @vue/server-renderer
```

### Run the three examples

**Change** · Install only the dependencies for these exercises in the examples directory. Keep this environment separate from application dependencies.

```bash
npm install h3@1 vue@3
```

**Change** · Test a Nitro server handler. A JSON object greets Ada. See Working examples for file placement and prerequisites.

```bash
node endpoint.mjs
```

**Change** · Create a public H3 error. The output shows 422 and email. See Working examples for file placement and prerequisites.

```bash
node error.mjs
```

**Change** · Isolate composable state for SSR. The two counters print 1 and 0. See Working examples for file placement and prerequisites.

```bash
node scope.mjs
```

## Working examples

Extract Starter ZIP, then open its examples directory in a fresh workspace. These are independent Node.js 24 scripts. Install the packages below in that folder once. The scripts exercise individual framework APIs without requiring a full application build.

Install example dependencies

```bash
npm install h3@1 vue@3
```

### 1. Test a Nitro server handler

Nuxt server routes use H3 handlers. Mount the handler on a temporary loopback server and let the OS allocate the port. Close the listener even when parsing fails.

Save as endpoint.mjs and run node endpoint.mjs.

```javascript
import { createApp, defineEventHandler, getQuery, toNodeListener } from 'h3'
import { createServer } from 'node:http'
import { once } from 'node:events'
const app = createApp()
app.use('/api/hello', defineEventHandler(event => ({
  hello: String(getQuery(event).name ?? 'guest')
})))
const server = createServer(toNodeListener(app)).listen(0, '127.0.0.1')
await once(server, 'listening')
try {
  const base = 'http://127.0.0.1:' + server.address().port
  console.log(await (await fetch(base + '/api/hello?name=Ada')).json())
} finally { server.close() }
```

> **Expected result** · A JSON object greets Ada.

### 2. Create a public H3 error

Use a short status message and a machine-readable field name. This lets the client highlight the invalid field without exposing a server stack trace.

Save as error.mjs and run node error.mjs.

```javascript
import { createError } from 'h3'
const problem = createError({
  statusCode: 422, statusMessage: 'Invalid field',
  data: { field: 'email' }
})
console.log(problem.statusCode, problem.data.field)
```

> **Expected result** · The output shows 422 and email.

### 3. Isolate composable state for SSR

Create each ref inside the composable. This plain Vue pattern works in a Nuxt component when the state should remain local. Module-level mutable state could leak across requests.

Save as scope.mjs and run node scope.mjs.

```javascript
import { ref } from 'vue'
function useVisits() {
  const visits = ref(0)
  return { visits, add: () => visits.value++ }
}
const a = useVisits(), b = useVisits()
a.add()
console.log(a.visits.value, b.visits.value)
```

> **Expected result** · The two counters print 1 and 0.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `NuxtPage` | Render a matched page |
| `useState` | Share SSR-compatible state |
| `useFetch` | Load and serialize a response |
| `$fetch` | Run an imperative request |
| `useRoute` | Read URL parameters |
| `defineEventHandler` | Declare a server endpoint |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files. Choose the minimal starter.

```bash
npm create nuxt@latest tasks
cd tasks
npm run dev
```

### Starter file

Save the following in `app/app.vue`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Start in the application root. The keyed state is shared across components in one app instance. Keep this data serializable so that server rendering and hydration agree.

```html
<script setup lang="ts">
type Task = { id: number; title: string; done: boolean }
const tasks = useState<Task[]>('tasks', () => [])
const title = ref('')
const remaining = computed(() => tasks.value.filter(t => !t.done).length)
function add() {
  if (!title.value.trim()) return
  tasks.value.push({id: tasks.value.length + 1, title: title.value.trim(), done: false})
  title.value = ''
}
</script>
<template>
  <main>
    <form @submit.prevent="add">
      <label>Task <input v-model="title"></label><button>Add</button>
    </form>
    <p>{{ remaining }} remaining</p>
    <label v-for="task in tasks" :key="task.id">
      <input type="checkbox" v-model="task.done">{{ task.title }}
    </label>
  </main>
</template>
```

## Move to file routing
Move the starter to app/pages/index.vue. Replace the original app/app.vue with the shell below. A file at app/pages/tasks/[id].vue matches the second link.
```html
<template>
  <nav><NuxtLink to="/">Home</NuxtLink> <NuxtLink to="/tasks/1">First task</NuxtLink></nav>
  <NuxtPage />
</template>
```

## Serve a read endpoint
Create server/api/tasks.get.ts. The method suffix limits the route to GET.
```ts
export default defineEventHandler(event => {
  const q = String(getQuery(event).q ?? '').toLowerCase()
  return [{id: 1, title: 'Read Nuxt'}].filter(t => t.title.toLowerCase().includes(q))
})
```

## Server-aware fetching
Add a catalog page. A reactive query updates the request, and the initial payload can be reused during hydration.
```html
<script setup lang="ts">
const q = ref('')
const {data, status, error, refresh} = await useFetch('/api/tasks', {query: {q}})
</script>
<template>
  <input v-model="q" aria-label="Search">
  <button v-if="error" @click="refresh()">Retry</button>
  <p v-else-if="status === 'pending'">Loading…</p>
  <p v-else v-for="t in data" :key="t.id">{{ t.title }}</p>
</template>
```

## Route metadata
Use this inside the detail page. A computed title updates when the same component displays another ID.
```ts
const route = useRoute()
useHead({title: computed(() => 'Task ' + route.params.id)})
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
| The page directory is ignored | Render NuxtPage in app/app.vue. |
| The first request runs twice | Use useFetch or useAsyncData for initial data. Reserve $fetch for event-driven requests. |

## Further reading

- [Nuxt documentation](https://nuxt.com/docs/4.x/getting-started/data-fetching)
- [Compare with Vue.js](../vue/)
- [Compare with Next.js](../nextjs/)


## Practice lab

### The first page loads twice

Count server and browser requests for a page rendered with useFetch. Give the data a stable key and inspect the hydration payload. Change one route parameter and confirm the request now refreshes exactly when the selected record changes.

## Nuxt reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Views · Server · Routing

### Views

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/04.views.md)

#### app.vue

By default, Nuxt will treat this file as the entrypoint and render its content for every route of the application.

```vue
<template>
  <div>
    <h1>Welcome to the homepage</h1>
  </div>
</template>
```

If you are familiar with Vue, you might wonder where `main.js` is (the file that normally creates a Vue app). Nuxt does this behind the scene.

#### Components

Most components are reusable pieces of the user interface, like buttons and menus. In Nuxt, you can create these components in the `app/components/` directory, and they will be automatically available across your application without having to explicitly import them.

```vue
<template>
  <div>
    <h1>Welcome to the homepage</h1>
    <AppAlert>
      This is an auto-imported component.
    </AppAlert>
  </div>
</template>
```

#### Pages

Pages represent views for each specific route pattern. Every file in the `app/pages/` directory represents a different route displaying its content.

To use pages, create an app/pages/index.vue file and add  component to the app/app.vue (or remove app/app.vue for default entry). You can now create more pages and their corresponding routes by adding new files in the app/pages/ directory.

#### Layouts

Layouts are wrappers around pages that contain a common User Interface for several pages, such as header and footer displays. Layouts are Vue files using  components to display the page content. The app/layouts/default.vue file will be used by default. Custom layouts can be set as part of your page metadata.

If you only have a single layout in your application, we recommend using app/app.vue with  instead.

```vue
<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
```

If you want to create more layouts and learn how to use them in your pages, find more information in the Layouts section.

If you only need to modify the , you can refer to the SEO and meta section.

You can have full control over the HTML template with a renderer plugin that registers a hook. The callback function of the `render:html` hook allows you to mutate the HTML before it is sent to the client.

Register the renderer plugin from a local module. It runs under any server builder.

```ts
import { addRendererPlugin, createResolver, defineNuxtModule } from 'nuxt/kit'

export default defineNuxtModule({
  meta: { name: 'extend-html' },
  setup () {
    const { resolve } = createResolver(import.meta.url)

    addRendererPlugin(resolve('./runtime/server/renderer'))
  },
})
```

Response headers only reach the browser for pages rendered at request time. A prerendered page or a static SPA (such as `@nuxt/vite-server` with `ssr: false`) is written to disk, so set its headers in your hosting configuration instead.

When Nuxt runs on Nitro, a server plugin can register the same hook. Server plugins do not run under other server builders.

```ts
import { definePlugin } from 'nitro'

export default definePlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (html, { event }) => {
    // This will be an object representation of the html template.
    console.log(html)
    html.head.push(`<meta name="description" content="My custom description" />`)
    // Response headers set here are sent with the page.
    event.res.headers.set('x-extended', 'true')
  })
})
```

### Server

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/15.server.md)

#### Server Routes and Middleware

Alongside the Vue app, a Nuxt application can include a server. With a Nitro server builder (the default), files in the `server/` directory become API routes, server routes and server middleware, with hot module replacement in development. The experimental `@nuxt/vite-server` doesn't serve this directory.

Define a handler with `defineHandler` from `nuxt/server`:

```ts
import { defineHandler } from 'nuxt/server'

export default defineHandler((event) => {
  return { hello: 'world', path: event.url.pathname }
})
```

A handler receives the request as a web-standard `Request` on `event.req`, and can return a JSON-serializable value, a `Response` or a `ReadableStream`.

`nuxt/server` provides the utilities for reading the request and shaping the response, such as `getQuery`, `readBody`, `getCookie` and `setResponseStatus`. They work under every server builder, so your server code isn't tied to a particular h3 or Nitro version.

#### Server Builders

Nuxt builds the server with a server builder. The default, `@nuxt/nitro-server`, is powered by Nitro v3. Nitro was originally created for Nuxt, and is now an independent project that other frameworks use, and that can be used on its own.

Projects on Nitro v2 use `@nuxt/nitropack-server`, which is installed alongside `nitropack` rather than shipped with Nuxt. There is also an experimental `@nuxt/vite-server` built on the Vite Environment API.

Nitro can deploy your Nuxt app anywhere, from a bare metal server to the edge network, with a start time of just a few milliseconds.

With `@nuxt/vite-server`, the deployment target comes from a platform's Vite plugin added to `vite.plugins` instead, and defaults to Node.js.

#### Hybrid Rendering

Nuxt has a powerful feature called `routeRules` which allows you to define a set of rules to customize how each route of your Nuxt app is rendered (and more). Nuxt compiles the rules, and the default server builder (Nitro) applies the server-side ones.

```ts
export default defineNuxtConfig({
  routeRules: {
    // Generated at build time for SEO purpose
    '/': { prerender: true },
    // Cached for 1 hour
    '/api/*': { cache: { maxAge: 60 * 60 } },
    // Redirection to avoid 404
    '/old-page': {
      redirect: { to: '/new-page', status: 302 },
    },
  },
})
```

Learn about all the route rules available to customize the rendering mode of your routes.

In addition, there are some route rules (for example, `ssr`, `appMiddleware`, and `noScripts`) that are Nuxt specific to change the behavior when rendering your pages to HTML.

Some route rules (`appMiddleware`, `redirect` and `prerender`) also affect client-side behavior.

### Routing

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/09.routing.md)

One core feature of Nuxt is the file system router. Every Vue file inside the `app/pages/` directory creates a corresponding URL (or route) that displays the contents of the file. By using dynamic imports for each page, Nuxt leverages code-splitting to ship the minimum amount of JavaScript for the requested route.

Code-splitting is enabled by default and is recommended for most apps. If you have a specific reason to ship a single bundle instead, you can disable it in your `nuxt.config`:

```ts
export default defineNuxtConfig({
  vite: {
    $client: {
      build: {
        rolldownOptions: {
          output: {
            codeSplitting: false,
          },
        },
      },
    },
  },
})
```

This ships all JavaScript in a single file. It is rarely beneficial — it usually increases the initial download, even on slow connections — so only disable code-splitting if you have measured that it helps your case.

#### Pages

Nuxt routing is based on vue-router and generates the routes from every component created in the `app/pages/` directory, based on their filename.

This file system routing uses naming conventions to create dynamic and nested routes:

```bash
-| pages/
---| about.vue
---| index.vue
---| posts/
-----| [id].vue
```

#### Navigation

The ` component links pages between them. It renders an ` tag with the `href` attribute set to the route of the page. Once the application is hydrated, page transitions are performed in JavaScript by updating the browser URL. This prevents full-page refreshes and allows for animated transitions.

When a  enters the viewport on the client side, Nuxt will automatically prefetch components and payload (generated pages) of the linked pages ahead of time, resulting in faster navigation.

```vue
<template>
  <header>
    <nav>
      <ul>
        <li><NuxtLink to="/about">About</NuxtLink></li>
        <li><NuxtLink to="/posts/1">Post 1</NuxtLink></li>
        <li><NuxtLink to="/posts/2">Post 2</NuxtLink></li>
      </ul>
    </nav>
  </header>
</template>
```

#### Route Parameters

The useRoute() composable can be used in a  block or a setup() method of a Vue component to access the current route details.

```vue
<script setup lang="ts">
const route = useRoute()

// When accessing /posts/1, route.params.id will be 1
console.log(route.params.id)
</script>
```

#### Route Middleware

Nuxt provides a customizable route middleware framework you can use throughout your application, ideal for extracting code that you want to run before navigating to a particular route.

Route middleware runs within the Vue app. Despite the similar name, they are completely different from server middleware, which run on the server. Use server middleware to apply middleware to server requests.

Anonymous (or inline) route middleware, which are defined directly in the pages where they are used.

Named route middleware, which are placed in the `app/middleware/` directory and will be automatically loaded via asynchronous import when used on a page. (Note: The route middleware name is normalized to kebab-case, so `someMiddleware` becomes `some-middleware`.)

Global route middleware, which are placed in the `app/middleware/` directory (with a `.global` suffix) and will be automatically run on every route change.

Example of an `auth` middleware protecting the `/dashboard` page:

```ts
function isAuthenticated (): boolean { return false }
// ---cut---
export default defineNuxtRouteMiddleware((to, from) => {
  // isAuthenticated() is an example method verifying if a user is authenticated
  if (isAuthenticated() === false) {
    return navigateTo('/login')
  }
})
```

#### Route Validation

Nuxt offers route validation via the `validate` property in `definePageMeta()` in each page you wish to validate.

The `validate` property accepts the `route` as an argument. You can return a boolean value to determine whether or not this is a valid route to be rendered with this page. If you return `false`, this will cause a 404 error. You can also directly return an object with `status`/`statusText` to customize the error returned.

If you have a more complex use case, then you can use anonymous route middleware instead.

```vue
<script setup lang="ts">
definePageMeta({
  validate (route) {
    // Check if the id is made up of digits
    return typeof route.params.id === 'string' && /^\d+$/.test(route.params.id)
  },
})
</script>
```

## · Testing · Seo meta · Rendering

### · Testing

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/19.testing.md)

#### Testing

If you are a module author, you can find more specific information in the Module Author's guide.

Nuxt offers first-class support for end-to-end and unit testing of your Nuxt application via `@nuxt/test-utils`, a library of test utilities and configuration that currently powers the tests we use on Nuxt itself and tests throughout the module ecosystem.

#### Installation

you can choose between `happy-dom` and `jsdom` for a runtime Nuxt environment

you can choose between `vitest`, `cucumber`, `jest` and `playwright` for end-to-end test runners

`playwright-core` is only required if you wish to use the built-in browser testing utilities (and are not using `@playwright/test` as your test runner)

```bash
npm i --save-dev @nuxt/test-utils vitest @vue/test-utils happy-dom playwright-core
```

#### Test Environments

Nuxt environment: tests run inside a Nuxt app in a `happy-dom` or `jsdom` environment, with access to auto-imports, plugins and injections. Helpers from `@nuxt/test-utils/runtime` (such as `mountSuspended` and `mockNuxtImport`) require this environment, which is currently only available with Vitest.

Node environment: tests run in plain Node. End-to-end tests using `@nuxt/test-utils/e2e` require this environment, as they test your Nuxt app from the outside, over HTTP or through a browser. Unit tests that do not need Nuxt can also run here.

A test file can only run in one of these environments, so `@nuxt/test-utils/runtime` and `@nuxt/test-utils/e2e` cannot be used in the same file. With Vitest, you can use projects to make sure that each test file runs in the right environment, as shown in the setup below.

#### Unit Testing

We currently ship an environment for unit testing code that needs a Nuxt runtime environment. It currently _only has support for `vitest`_ (although contribution to add other runtimes would be welcome).

#### Setup

Add `@nuxt/test-utils/module` to your `nuxt.config` file (optional). It adds a Vitest integration to your Nuxt DevTools which supports running your unit tests in development.

```ts
   export default defineNuxtConfig({
     modules: [
       '@nuxt/test-utils/module',
     ],
   })
```

`defineVitestProject` is only for Nuxt-environment tests. End-to-end tests should be configured as a regular `test.environment: 'node'` project.

If your Nuxt-environment tests live outside `test/nuxt/`, see TypeScript Support in Tests to add them to the TypeScript context.

When importing `@nuxt/test-utils` in your vitest config, it is necessary to have `"type": "module"` specified in your `package.json` or rename your vitest config file appropriately. &gt; i.e., `vitest.config.m{ts,js}`.

It is possible to set environment variables for testing by using the `.env.test` file.

#### Organizing Your Tests

Unit tests in `test/unit/` run in the Node environment.

Nuxt tests in `test/nuxt/` run in the Nuxt environment.

End-to-end tests in `test/e2e/` run in the Node environment.

```bash
test/
├── e2e/
│   └── ssr.test.ts
├── nuxt/
│   ├── components.test.ts
│   └── composables.test.ts
├── unit/
│   └── utils.test.ts
```

If you prefer to keep tests next to your source files, you can use file suffixes such as `*.unit.spec.ts`, `*.nuxt.spec.ts` and `*.e2e.spec.ts` instead, with matching `include` globs (for example, `include: ['/*.nuxt.{test,spec}.ts']`). See the co-location example for a full configuration.

You can of course opt for any test structure, but each test file should match exactly one project. In particular, keeping Nuxt-environment tests separate from end-to-end tests is important for test stability.

Use your projects' `include` globs to choose the environment for a test file, rather than a `// @vitest-environment` comment. The comment changes the environment without adding or removing the Nuxt Vite plugins configured by `defineVitestProject`.

#### TypeScript Support in Tests

By default, test files in `test/nuxt/` and `tests/nuxt/` directories are included in the Nuxt app TypeScript context. That means they will recognize Nuxt aliases (like `/`, `@/`, `#imports`) and TypeScript will be aware of auto-imports that work in your Nuxt app.

This matches the recommended structure where only tests that need the Nuxt runtime environment are placed in these directories. Unit tests in other directories like `test/unit/` can be added manually if needed.

#### Adding other test directories

If you have tests in other directories that you will be running in the Nuxt Vitest environment, you can include them in the Nuxt app TypeScript context by adding them to your configuration:

### Seo meta

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/10.seo-meta.md)

Nuxt head tag management is powered by Unhead. It provides sensible defaults, several powerful composables and numerous configuration options to manage your app's head and SEO meta tags.

#### Nuxt Config

Providing an `app.head` property in your `nuxt.config.ts` allows you to statically customize the head for your entire app.

This method does not allow you to provide reactive data. We recommend using `useHead()` in `app.vue`.

It's good practice to set tags here that won't change such as your site title default, language and favicon.

```ts
export default defineNuxtConfig({
  app: {
    head: {
      title: 'Nuxt', // default fallback title
      htmlAttrs: {
        lang: 'en',
      },
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
    },
  },
})
```

When you set `app.cdnURL`, assets in your `public/` directory (including `favicon.ico`) are served from that CDN. Nuxt resolves public assets against `cdnURL`, falling back to `app.baseURL`. However, a static `app.head` link such as `href: '/favicon.ico'` above is a literal path and is not resolved against `cdnURL`. To point the favicon at the resolved location, build the `href` from runtime config with `useHead()` in `app.vue`:

```vue
<script setup lang="ts">
const { cdnURL, baseURL } = useRuntimeConfig().app
useHead({
  link: [
    { rel: 'icon', type: 'image/x-icon', href: `${cdnURL || baseURL}favicon.ico` },
  ],
})
</script>
```

You can also provide any of the keys listed below in Types.

#### Default Tags

Some tags are provided by Nuxt by default to ensure your website works well out of the box.

While most sites won't need to override these defaults, you can update them using the keyed shortcuts.

```ts
export default defineNuxtConfig({
  app: {
    head: {
      // update Nuxt defaults
      charset: 'utf-16',
      viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
    },
  },
})
```

#### useHead

The `useHead` composable function supports reactive input, allowing you to manage your head tags programmatically.

```vue
<script setup lang="ts">
useHead({
  title: 'My App',
  meta: [
    { name: 'description', content: 'My amazing site.' },
  ],
  bodyAttrs: {
    class: 'test',
  },
  script: [{ innerHTML: 'console.log(\'Hello world\')' }],
})
</script>
```

We recommend taking a look at the `useHead` and `useHeadSafe` composables.

#### useSeoMeta

The `useSeoMeta` composable lets you define your site's SEO meta tags as an object with full type safety.

This helps you avoid typos and common mistakes, such as using `name` instead of `property`.

```vue
<script setup lang="ts">
useSeoMeta({
  title: 'My Amazing Site',
  ogTitle: 'My Amazing Site',
  description: 'This is my amazing site, let me tell you all about it.',
  ogDescription: 'This is my amazing site, let me tell you all about it.',
  ogImage: 'https://example.com/image.png',
  twitterCard: 'summary_large_image',
})
</script>
```

#### Components

While using `useHead` is recommended in all cases, you may have a personal preference for defining your head tags in your template using components.

Nuxt provides the following components for this purpose: , , , , , , ,  and . Note the capitalization of these components ensuring we don't use invalid native HTML tags.

` and ` can accept nested meta tags (for aesthetic reasons) but this does not affect _where_ the nested meta tags are rendered in the final HTML.

It's suggested to wrap your components in either a ` or ` component as tags will be deduped more intuitively.

If you need to duplicate tags across client-server boundaries, apply a key attribute on the  component.

#### Types

Below are the non-reactive types used for `useHead`, `app.head` and components.

```ts
interface MetaObject {
  title?: string
  titleTemplate?: string | ((title?: string) => string)
  templateParams?: Record<string, string | Record<string, string>>
  base?: Base
  link?: Link[]
  meta?: Meta[]
  style?: Style[]
  script?: Script[]
  noscript?: Noscript[]
  htmlAttrs?: HtmlAttributes
  bodyAttrs?: BodyAttributes
}
```

#### Reactivity

Reactivity is supported on all properties, by providing a computed value, a getter, or a reactive object.

```vue
  <script setup lang="ts">
  const description = ref('My amazing site.')

  useHead({
    meta: [
      { name: 'description', content: description },
    ],
  })
  </script>
```

#### Title Template

You can use the `titleTemplate` option to provide a dynamic template for customizing the title of your site. For example, you could add the name of your site to the title of every page.

The `titleTemplate` can either be a string, where `%s` is replaced with the title, or a function.

If you want to use a function (for full control), then this cannot be set in your `nuxt.config`. It is recommended instead to set it within your `app.vue` file where it will apply to all pages on your site:

```vue
  <script setup lang="ts">
  useHead({
    titleTemplate: (titleChunk) => {
      return titleChunk ? `${titleChunk} - Site Title` : 'Site Title'
    },
  })
  </script>
```

Now, if you set the title to `My Page` with `useHead` on another page of your site, the title would appear as 'My Page - Site Title' in the browser tab. You could also pass `null` to default to 'Site Title'.

#### Template Parameters

You can use `templateParams` to provide additional placeholders in your `titleTemplate` besides the default `%s`. This allows for more dynamic title generation.

#### Body Tags

You can use the tagPosition: 'bodyClose' option on applicable tags to append them to the end of the  tag.

#### With definePageMeta

Within your `app/pages/` directory, you can use `definePageMeta` along with `useHead` to set metadata based on the current route.

#### Dynamic Title

`nuxt.config` is also used as an alternative way of setting the page title. However, `nuxt.config` does not allow the page title to be dynamic. Therefore, it is recommended to use `titleTemplate` in the `app.vue` file to add a dynamic title, which is then applied to all routes of your Nuxt app.

### Rendering

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/3.guide/1.concepts/1.rendering.md)

Nuxt supports different rendering modes, universal rendering, client-side rendering but also offers hybrid-rendering and the possibility to render your application on CDN Edge Servers.

Both the browser and server can interpret JavaScript code to turn Vue.js components into HTML elements. This step is called rendering. Nuxt supports both universal and client-side rendering. The two approaches have benefits and downsides that we will cover.

By default, Nuxt uses universal rendering to provide better user experience, performance and to optimize search engine indexing, but you can switch rendering modes in one line of configuration.

#### Universal Rendering

This step is similar to traditional server-side rendering performed by PHP or Ruby applications. When the browser requests a URL with universal rendering enabled, Nuxt runs the JavaScript (Vue.js) code in a server environment and returns a fully rendered HTML page to the browser. Nuxt may also return a fully rendered HTML page from a cache if the page was generated in advance. Users immediately get the entirety of the initial content of the application, contrary to client-side rendering.

Once the HTML document has been downloaded, the browser interprets this and Vue.js takes control of the document. The same JavaScript code that once ran on the server runs on the client (browser) again in the background now enabling interactivity (hence Universal rendering) by binding its listeners to the HTML. This is called Hydration. When hydration is complete, the page can enjoy benefits such as dynamic interfaces and page transitions.

Universal rendering allows a Nuxt application to provide quick page load times while preserving the benefits of client-side rendering. Furthermore, as the content is already present in the HTML document, crawlers can index it without overhead.

What's server-rendered and what's client-rendered?

It is normal to ask which parts of a Vue file runs on the server and/or the client in universal rendering mode.

On the initial request, the counter ref is initialized in the server since it is rendered inside the  tag. The contents of handleClick is never executed here. During hydration in the browser, the counter ref is re-initialized. The handleClick finally binds itself to the button; Therefore it is reasonable to deduce that the body of handleClick will always run in a browser environment.

Middlewares and pages run in the server and on the client during hydration. Plugins can be rendered on the server or client or both. Components can be forced to run on the client only as well. Composables and utilities are rendered based on the context of their usage.

Performance: Users can get immediate access to the page's content because browsers can display static content much faster than JavaScript-generated content. At the same time, Nuxt preserves the interactivity of a web application during the hydration process.

Search Engine Optimization: Universal rendering delivers the entire HTML content of the page to the browser as a classic server application. Web crawlers can directly index the page's content, which makes Universal rendering a great choice for any content that you want to index quickly.

Development constraints: Server and browser environments don't provide the same APIs, and it can be tricky to write code that can run on both sides seamlessly. Fortunately, Nuxt provides guidelines and specific variables to help you determine where a piece of code is executed.

Cost: A server needs to be running in order to render pages on the fly. This adds a monthly cost like any traditional server. However, the server calls are highly reduced thanks to universal rendering with the browser taking over on client-side navigation. A cost reduction is possible by leveraging edge-side-rendering.

## Deployment · Typescript · Transitions

### Deployment

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/18.deployment.md)

A Nuxt application can be deployed on a Node.js server, pre-rendered for static hosting, or deployed to serverless or edge (CDN) environments.

If you are looking for a list of cloud providers that support Nuxt, see the Hosting providers section.

#### Node.js Server

Discover the Node.js server preset with Nitro to deploy on any Node hosting.

Default output format if none is specified or auto-detected

Loads only the required chunks to render the request for optimal cold start timing

Useful for deploying Nuxt apps to any Node.js hosting

#### Entry Point

When running `nuxt build` with the Node server preset, the result will be an entry point that launches a ready-to-run Node server.

```bash
NODE_ENV=production node .output/server/index.mjs
```

This will launch your production Nuxt server that listens on port 3000 by default.

Set `NODE_ENV=production` when running the server. Some dependencies (notably Vue Router) only strip development-only warnings when this is set, so leaving it unset can flood your logs with messages like `[Vue Router warn]: No match found for location with path …` on unmatched routes.

`NITRO_SSL_CERT` and `NITRO_SSL_KEY` - if both are present, this will launch the server in HTTPS mode. In the vast majority of cases, this should not be used other than for testing, and the Nitro server should be run behind a reverse proxy like nginx or Cloudflare which terminates SSL.

#### Serving the Same Build at Multiple Paths

For a normal subpath deployment, set `app.baseURL` in `nuxt.config`, or build with the `NUXT_APP_BASE_URL` environment variable. To serve one build under a base URL chosen when the server starts, enable `experimental.runtimeBaseURL` first.

Use this only when the proxy already handles assets and routing for every public path. Without the rendered path, Nuxt cannot correct a genuine mismatch between the requested URL and the server-rendered route.

#### PM2

PM2 (Process Manager 2) is a fast and easy solution for hosting your Nuxt application on your server or VM.

To use `pm2`, use an `ecosystem.config.cjs`:

```ts
module.exports = {
  apps: [
    {
      name: 'NuxtAppName',
      port: '3000',
      exec_mode: 'cluster',
      instances: 'max',
      script: './.output/server/index.mjs',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
}
```

#### Cluster Mode

You can use `NITRO_PRESET=node_cluster` in order to leverage multi-process performance using Node.js cluster module.

By default, the workload gets distributed to the workers with the round robin strategy.

#### Bun

To run your production server with Bun, build with the `bun` preset:

```bash
NITRO_PRESET=bun nuxt build
```

Then start the server with Bun:

```bash
NODE_ENV=production bun run .output/server/index.mjs
```

The server respects the same `NITRO_PORT`/`PORT` and `NITRO_HOST`/`HOST` environment variables as the Node.js server.

#### Static Hosting

Static site generation (SSG) with `ssr: true` pre-renders routes of your application at build time. (This is the default behavior when running `nuxt generate`.) It will also generate `/200.html` and `/404.html` single-page app fallback pages, which can render dynamic routes or 404 errors on the client (though you may need to configure this on your static host). See What are 200.html and 404.html?.

Alternatively, you can prerender your site with `ssr: false` (static single-page app). This will produce HTML pages with an empty ` where your Vue app would normally be rendered. You will lose many SEO benefits of prerendering your site, so it is suggested instead to use ` to wrap the portions of your site that cannot be server rendered (if any).

Prerendered routes also emit `_payload.json` files with the data captured at build time, which Nuxt reuses during client-side navigation.

#### Static Fallback Pages

`200.html` is the single-page app fallback. Configure your host to serve it for unmatched routes when you want client-side routing to handle the URL.

`404.html` is the not-found fallback. Configure your host to serve it for routes that should keep a 404 status.

`nuxt generate` and `nuxt build --prerender` generate these files automatically. If you use `nuxt build` with route rules to prerender selected routes, add the fallback page explicitly:

```ts
export default defineNuxtConfig({
  routeRules: {
    '/200.html': { prerender: true },
  },
})
```

By default both fallbacks are empty shells. Set `experimental.prerenderErrorPages` to server-render your `error.vue` into `404.html` at build time.

Some providers use `200.html`, some use `404.html`, and some let you configure both. Check your hosting provider's static fallback or rewrite settings after deployment.

### Typescript

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/3.guide/1.concepts/8.typescript.md)

#### Type-checking

By default, Nuxt doesn't check types when you run `nuxt dev` or `nuxt build`, for performance reasons.

To enable type-checking at build or development time, install `vue-tsc` and `typescript` as development dependency:

```bash
  npm install --save-dev vue-tsc typescript@6
```

`vue-tsc` is not yet compatible with TypeScript 7, so make sure you install TypeScript 6 for now.

Then, run `nuxt typecheck` command to check your types:

```bash
npx nuxt typecheck
```

To enable type-checking at build or development time, you can also use the `typescript.typeCheck` option in your `nuxt.config` file:

```ts
export default defineNuxtConfig({
  typescript: {
    typeCheck: true,
  },
})
```

Set `typeCheck` to `'build'` to type-check only when building, or `'dev'` to type-check only in the dev server (for example, so CI can run `nuxt typecheck` separately from `nuxt build`).

#### Auto-generated Types

Nuxt projects rely on auto-generated types to work properly. These types are stored in the `.nuxt` directory and are generated when you run the dev server or build your application. You can also generate these files manually by running `nuxt prepare`.

The generated `tsconfig.json` files inside the `.nuxt` directory include recommended basic TypeScript configuration for your project, references to auto-imports, API route types, path aliases like `#imports`, `/file`, or `#build/file`, and more.

Nuxt relies on this configuration, and Nuxt modules can extend it as well. For this reason, it is not recommended to modify your `tsconfig.json` file directly, as doing so could overwrite important settings. Instead, extend it via `nuxt.config.ts`. Learn more about extending the configuration here.

Watch a video from Daniel Roe explaining built-in Nuxt aliases.

#### Project References

Nuxt uses TypeScript project references to improve type-checking performance and provide better IDE support. This feature allows TypeScript to break up your codebase into smaller, more manageable pieces.

#### How Nuxt Uses Project References

When you run `nuxt dev`, `nuxt build` or `nuxt prepare`, Nuxt will generate multiple `tsconfig.json` files for different parts of your application.

`.nuxt/tsconfig.app.json` - Configuration for your application code within the `app/` directory

`.nuxt/tsconfig.node.json` - Configuration for your `nuxt.config.ts` and files outside the other contexts

`.nuxt/tsconfig.server.json` - Configuration for server-side code (when applicable)

`.nuxt/tsconfig.shared.json` - For code shared between app and server contexts (like types and non-environment specific utilities)

Each of these files is configured to reference the appropriate dependencies and provide optimal type-checking for their specific context.

For backward compatibility, Nuxt still generates `.nuxt/tsconfig.json`. However, we recommend using TypeScript project references with the new configuration files (`.nuxt/tsconfig.app.json`, `.nuxt/tsconfig.server.json`, etc.) for better type safety and performance. This legacy file will be removed in a future version of Nuxt.

#### Benefits of Project References

Faster builds: TypeScript can skip rebuilding unchanged projects

Better IDE performance: Your IDE can provide faster IntelliSense and error checking

Isolated compilation: Errors in one part of your application don't prevent compilation of other parts

Clearer dependency management: Each project explicitly declares its dependencies

#### Augmenting Types with Project References

Since the project is divided into multiple type contexts, it's important to augment types within the correct context to ensure they're properly recognized. TypeScript will not recognize augmentations placed outside these directories unless they are explicitly included in the appropriate context.

For example, if you want to augment types for the `app` context, the augmentation file should be placed in the `app/` directory.

For the `server` context, place the augmentation file in the `server/` directory.

For types that are shared between the app and server, place the file in the `shared/` directory.

#### Strict Checks

TypeScript comes with certain checks to give you more safety and analysis of your program.

Strict checks are enabled by default in Nuxt when the `typescript.typeCheck` option is enabled to give you greater type safety.

If you are currently converting your codebase to TypeScript, you may want to temporarily disable strict checks by setting `strict` to `false` in your `nuxt.config`:

```ts
export default defineNuxtConfig({
  typescript: {
    strict: false,
  },
})
```

### Transitions

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/11.transitions.md)

Nuxt leverages Vue's  component to apply transitions between pages and layouts.

Because Nuxt uses Vue's ` component, a page or layout you want to animate must have a single root element. A page or layout with multiple root elements (a fragment) cannot be animated, so the transition will not run and navigating between routes may error. Nuxt warns about this in development. Wrap the template in a single root element (for example a `).

#### Page Transitions

You can enable page transitions to apply an automatic transition for all your pages.

```ts
export default defineNuxtConfig({
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
  },
})
```

If you are changing layouts as well as pages, the page transition you set here will not run. Instead, you should set a layout transition.

To start adding transition between your pages, add the following CSS to your `app.vue`:

```vue
<template>
  <NuxtPage />
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition: all 0.4s;
}
.page-enter-from,
.page-leave-to {
  opacity: 0;
  filter: blur(1rem);
}
</style>
```

To set a different transition for a page, set the `pageTransition` key in `definePageMeta` of the page:

```vue
<script setup lang="ts">
definePageMeta({
  pageTransition: {
    name: 'rotate',
  },
})
</script>
```

#### Layout Transitions

You can enable layout transitions to apply an automatic transition for all your layouts.

```ts
export default defineNuxtConfig({
  app: {
    layoutTransition: { name: 'layout', mode: 'out-in' },
  },
})
```

To start adding transition between your pages and layouts, add the following CSS to your `app.vue`:

```vue
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<style>
.layout-enter-active,
.layout-leave-active {
  transition: all 0.4s;
}
.layout-enter-from,
.layout-leave-to {
  filter: grayscale(1);
}
</style>
```

Similar to `pageTransition`, you can apply a custom `layoutTransition` to the page component using `definePageMeta`:

```vue
<script setup lang="ts">
definePageMeta({
  layout: 'orange',
  layoutTransition: {
    name: 'slide-in',
  },
})
</script>
```

#### Global Settings

You can customize these default transition names globally using `nuxt.config`.

Both `pageTransition` and `layoutTransition` keys accept `TransitionProps` as JSON serializable values where you can pass the `name`, `mode` and other valid transition-props of the custom CSS transition.

```ts
export default defineNuxtConfig({
  app: {
    pageTransition: {
      name: 'fade',
      mode: 'out-in', // default
    },
    layoutTransition: {
      name: 'slide',
      mode: 'out-in', // default
    },
  },
})
```

If you change the `name` property, you also have to rename the CSS classes accordingly.

To override the global transition property, use the `definePageMeta` to define page or layout transitions for a single Nuxt page and override any page or layout transitions that are defined globally in `nuxt.config` file.

```vue
<script setup lang="ts">
definePageMeta({
  pageTransition: {
    name: 'bounce',
    mode: 'out-in', // default
  },
})
</script>
```

#### JavaScript Hooks

For advanced use-cases, you can use JavaScript hooks to create highly dynamic and custom transitions for your Nuxt pages.

This way presents perfect use-cases for JavaScript animation libraries such as GSAP.

#### Dynamic Transitions

To apply dynamic transitions using conditional logic, you can leverage inline middleware to assign a different transition name to `to.meta.pageTransition`.

#### Transition with NuxtPage

When  is used in app.vue, transitions can be configured with the transition prop to activate transitions globally.

Remember, this page transition cannot be overridden with `definePageMeta` on individual pages.

#### View Transitions API (Experimental)

Nuxt ships with an experimental implementation of the View Transitions API (see MDN). This is an exciting new way to implement native browser transitions which (among other things) have the ability to transition between unrelated elements on different pages.

You can check a demo on StackBlitz.

The Nuxt integration can be enabled with the `experimental.viewTransition` option in your configuration file. This is the master switch: Nuxt only registers the View Transitions router plugin when this option is enabled.

The possible values are: `false`, `true`, or `'always'`.

If set to true, Nuxt will not apply transitions if the user's browser matches `prefers-reduced-motion: reduce` (recommended). If set to `always`, Nuxt will always apply the transition and it is up to you to respect the user's preference.

After you enable `experimental.viewTransition`, view transitions are on for all pages by default. Use `app.viewTransition` or `definePageMeta` only to change those defaults or overrides.

Setting `app.viewTransition` (or `definePageMeta({ viewTransition })`) without `experimental.viewTransition` does not load Nuxt's View Transitions plugin, so the integration will not run (including shared-element transitions that use `view-transition-name`).

View transition types allow you to apply different CSS animations depending on the type of navigation. This is useful for creating asymmetric transitions (e.g., a different animation when navigating forward vs. backward).

Types are set on the `ViewTransition` and can be targeted in CSS using the `:active-view-transition-type()` pseudo-class selector.

## Installation · Prerendering · Auto imports

### Installation

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/02.installation.md)

#### Play Online

Online playground with code editor and terminal access.

#### Prerequisites

Node.js - `22.x` or newer (but we recommend the active LTS release)

Text editor - There is no IDE requirement, but we recommend Visual Studio Code with the official Vue extension (previously known as Volar) or WebStorm, which, along with other JetBrains IDEs, offers great Nuxt support right out-of-the-box. If you use another editor, such as Neovim, you can configure Vue Language Server support by following the Vue Language Tools setup guides.

Terminal - In order to run Nuxt commands

Node.js: Make sure to use an even numbered version (22, 24, etc.)

Neovim: When configuring the Vue TypeScript plugin, make sure `location` points to the `@vue/language-server` package directory, not its binary. See the Neovim setup guide for a working configuration.

WSL: If you are using Windows and experience slow HMR, you may want to try using WSL (Windows Subsystem for Linux) which may solve some performance issues.

Windows slow DNS resolution: Instead of using `localhost:3000` for local dev server on Windows, use `127.0.0.1` for much faster loading experience on browsers.

#### Create a New Project

Open a terminal (if you're using Visual Studio Code, you can open an integrated terminal) and use the following command to create a new starter project:

```bash
npm create nuxt@latest <project-name>
```

Open your project folder in Visual Studio Code:

```bash
code <project-name>
```

Or change directory into your new project from your terminal:

```bash
cd <project-name>
```

#### Development Server

Now you'll be able to start your Nuxt app in development mode:

```bash
npm run dev -- -o
```

Well done! A browser window should automatically open for &lt;

If you're using Docker or want a consistent development environment across machines, consider using a dev container. Learn more about dev containers.

Now that you've created your Nuxt project, you are ready to start building your application.

### Prerendering

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/17.prerendering.md)

Nuxt allows for select pages from your application to be rendered at build time. Nuxt will serve the prebuilt pages when requested instead of generating them on the fly.

#### Crawl-based Pre-rendering

Use the `nuxt generate` command to build your application and pre-render it by crawling its links. This command is similar to `nuxt build` with the `nitro.static` option set to `true`, or running `nuxt build --prerender`.

This will build your site, stand up a nuxt instance, and, by default, prerender the root page `/` along with any of your site's pages it links to, any of your site's pages they link to, and so on.

```bash
npx nuxt generate
```

You can now deploy the `.output/public` directory to any static hosting service or preview it locally with `npx serve.output/public`.

Static and prerender builds also emit `200.html` and `404.html` SPA fallbacks. See What are 200.html and 404.html?.

With `@nuxt/vite-server` and `ssr: false`, `nuxt generate` does not crawl or render `prerender.routes`. It writes only `index.html`, `200.html` and `404.html`, so your static host needs to serve `200.html` for other routes.

Load the HTML of your application's root route (`/`), any non-dynamic pages in your `/pages` directory, and any other routes in the `prerender.routes` array.

Save the HTML and `_payload.json` to the `/.output/public/` directory to be served statically.

Find all anchor tags () in the HTML to navigate to other routes.

Repeat steps 1-3 for each anchor tag found until there are no more anchor tags to crawl.

This is important to understand since pages that are not linked to a discoverable page can't be pre-rendered automatically.

#### Selective Pre-rendering

You can manually specify routes that Nuxt will fetch and pre-render during the build or ignore routes that you don't want to pre-render like `/dynamic` in the `nuxt.config` file:

```ts
export default defineNuxtConfig({
  prerender: {
    routes: ['/user/1', '/user/2'],
    ignore: ['/dynamic'],
  },
})
```

You can combine this with the `crawlLinks` option to pre-render a set of routes that the crawler can't discover like your `/sitemap.xml` or `/robots.txt`:

```ts
export default defineNuxtConfig({
  prerender: {
    crawlLinks: true,
    routes: ['/sitemap.xml', '/robots.txt'],
  },
})
```

The top-level `prerender` option applies whichever `server.builder` you use. Other options, such as `concurrency` or `failOnError`, can be set in `nitro.prerender`. `nitro.prerender.routes` and `nitro.prerender.ignore` are added to the top-level lists.

Lastly, you can manually configure this using routeRules.

```ts
export default defineNuxtConfig({
  routeRules: {
    // Set prerender to true to configure it to be prerendered
    '/rss.xml': { prerender: true },
    // Set it to false to configure it to be skipped for prerendering
    '/this-DOES-NOT-get-prerendered': { prerender: false },
    // Everything under /blog gets prerendered as long as it
    // is linked to from another page
    '/blog/**': { prerender: true },
  },
})
```

As a shorthand, you can also configure this in a page file using `defineRouteRules`.

This feature is experimental and in order to use it you must enable the `experimental.inlineRouteRules` option in your `nuxt.config`.

```vue
<script setup>
// Or set at the page level
defineRouteRules({
  prerender: true,
})
</script>

<template>
  <div>
    <h1>Homepage</h1>
    <p>Pre-rendered at build time</p>
  </div>
</template>
```

This will be translated to:

```ts
export default defineNuxtConfig({
  routeRules: {
    '/': { prerender: true },
  },
})
```

#### Payload Extraction

Prerendered routes generate their payload file at build time.

Routes using ISR or SWR caching generate their payload file when the route is first rendered, even on a hybrid (non-static) site.

During client-side navigation, Nuxt fetches the `_payload.json` file for the destination route and reuses the extracted data instead of running the data fetching again in the browser.

`'client'` - The payload is inlined in the HTML for the initial render and extracted to `_payload.json` files for client-side navigation. There is no extra network request on first load.

`true` - The payload is extracted to a separate `_payload.json` file for both the initial render and client-side navigation. The HTML is smaller and the payload file can be cached by a CDN, at the cost of one extra request on first load.

`false` - Payload extraction is disabled. The payload is always inlined in the HTML and no `_payload.json` files are generated.

The default is `'client'`. It is forced to `false` when `ssr: false` is set.

```ts
export default defineNuxtConfig({
  experimental: {
    payloadExtraction: 'client',
  },
})
```

On a fully static site, client-side navigation reuses the data captured at build time, so data can be stale until the next rebuild.

Payloads are serialized with devalue, so custom types (such as class instances) need payload plugins with custom reducers and revivers to survive the round trip.

### Auto imports

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/3.guide/1.concepts/3.auto-imports.md)

Nuxt auto-imports components, composables and Vue.js APIs to use across your application without explicitly importing them.

```vue
<script setup lang="ts">
const count = ref(1) // ref is auto-imported
</script>
```

Thanks to its opinionated directory structure, Nuxt can auto-import your `app/components/`, `app/composables/` and `app/utils/`.

Contrary to a classic global declaration, Nuxt preserves typings, IDEs completions and hints, and only includes what is used in your production code.

In the docs, every function that is not explicitly imported is auto-imported by Nuxt and can be used as-is in your code. You can find a reference for auto-imported components, composables and utilities in the API section.

In the `server` directory, Nuxt auto-imports exported functions and variables from `server/utils/`.

#### Built-in Auto-imports

Nuxt auto-imports functions and composables to perform data fetching, get access to the app context and runtime config, manage state or define components and plugins.

```vue
<script setup lang="ts">
/* useFetch() is auto-imported */
const { data, refresh, status } = await useFetch('/api/hello')
</script>
```

Vue exposes Reactivity APIs like `ref` or `computed`, as well as lifecycle hooks and helpers that are auto-imported by Nuxt.

```vue
<script setup lang="ts">
/* ref() and computed() are auto-imported */
const count = ref(1)
const double = computed(() => count.value * 2)
</script>
```

#### Vue and Nuxt Composables

When you are using the built-in Composition API composables provided by Vue and Nuxt, be aware that many of them rely on being called in the right _context_.

During a component lifecycle, Vue tracks the temporary instance of the current component (and similarly, Nuxt tracks a temporary instance of `nuxtApp`) via a global variable, and then unsets it in the same tick. This is essential when server rendering, both to avoid cross-request state pollution (leaking a shared reference between two users) and to avoid leakage between different components.

That means that (with very few exceptions) you cannot use them outside a Nuxt plugin, Nuxt route middleware or Vue setup function. On top of that, you must use them synchronously - that is, you cannot use await before calling a composable, except within  blocks, within the setup function of a component declared with defineNuxtComponent, in defineNuxtPlugin or in defineNuxtRouteMiddleware, where we perform a transform to keep the synchronous context even after the await.

If you get an error message like `Nuxt instance is unavailable` then it probably means you are calling a Nuxt composable in the wrong place in the Vue or Nuxt lifecycle.

When using a composable that requires the Nuxt context inside a non-SFC component, you need to wrap your component with `defineNuxtComponent` instead of `defineComponent`

Check out the `asyncContext` feature to use Nuxt composables in async functions on the server.

Example of breaking code:

```ts
// trying to access runtime config outside a composable
const config = useRuntimeConfig()

export const useMyComposable = () => {
  // accessing runtime config here
}
```

#### Directory-based Auto-imports

`app/utils/` for helper functions and other utilities.

Auto-imported ref and computed won't be unwrapped in a component . :br This is due to how Vue works with refs that aren't top-level to the template. You can

#### Explicit Imports

Nuxt exposes every auto-import with the `#imports` alias that can be used to make the import explicit if needed:

```vue
<script setup lang="ts">
import { computed, ref } from '#imports'

const count = ref(1)
const double = computed(() => count.value * 2)
</script>
```

#### Disabling Auto-imports

If you want to disable auto-importing composables and utilities, you can set `imports.autoImport` to `false` in the `nuxt.config` file.

```ts
export default defineNuxtConfig({
  imports: {
    autoImport: false,
  },
})
```

This will disable auto-imports completely but it's still possible to use explicit imports from `#imports`.

#### Partially Disabling Auto-imports

If you want framework-specific functions like `ref` to remain auto-imported but wish to disable auto-imports for your own code (e.g., custom composables), you can set the `imports.scan` option to `false` in your `nuxt.config.ts` file:

```ts
export default defineNuxtConfig({
  imports: {
    scan: false,
  },
})
```

Framework functions like `ref`, `computed`, or `watch` will still work without needing manual imports.

Custom code, such as composables, will need to be manually imported in your files.

This breaks the layer system’s override feature. If you use `imports.scan: false`, ensure you understand this side-effect and adjust your architecture accordingly.

#### Auto-imported Components

Nuxt also automatically imports components from your `/components` directory, although this is configured separately from auto-importing composables and utility functions.

To disable auto-importing components from your own `/components` directory, you can set `components.dirs` to an empty array (though note that this will not affect components added by modules).

```ts
export default defineNuxtConfig({
  components: {
    dirs: [],
  },
})
```

#### Auto-Import from Third-Party Packages

Nuxt also allows auto-importing from third-party packages.

If you are using the Nuxt module for that package, it is likely that the module has already configured auto-imports for that package.

## · Configuration · Data fetching · Server engine

### · Configuration

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/03.configuration.md)

#### Configuration

By default, Nuxt is configured to cover most use cases. The `nuxt.config.ts` file can override or extend this default configuration.

#### Nuxt Configuration

The `nuxt.config.ts` file is located at the root of a Nuxt project and can override or extend the application's behavior.

A minimal configuration file exports the `defineNuxtConfig` function containing an object with your configuration. The `defineNuxtConfig` helper is globally available without import.

```ts
export default defineNuxtConfig({
  // My Nuxt config
})
```

This file will often be mentioned in the documentation, for example to add custom scripts, register modules or change rendering modes.

Every option is described in the Configuration Reference.

You don't have to use TypeScript to build an application with Nuxt. However, it is strongly recommended to use the `.ts` extension for the `nuxt.config` file. This way you can benefit from hints in your IDE to avoid typos and mistakes while editing your configuration.

#### Environment Overrides

You can configure fully typed, per-environment overrides in your nuxt.config

```ts
export default defineNuxtConfig({
  $production: {
    routeRules: {
      '/**': { isr: true },
    },
  },
  $development: {
    devtools: { enabled: true },
  },
  $test: {
    ssr: false,
  },
  $env: {
    staging: {
      runtimeConfig: {
        public: { apiBase: 'https://staging.example.com/api' },
      },
    },
  },
})
```

`$production`, `$development` and `$test` apply when the environment name is `production`, `development` or `test`.

`$env` takes an object keyed by environment name, so you can define overrides for any environment, such as `staging`.

The environment name comes from the `--envName` flag of the Nuxt CLI, such as `nuxt build --envName staging`. Without the flag, it is the value of `NODE_ENV`, which `nuxt dev` sets to `development` and `nuxt build` sets to `production`. Only one environment is active at a time, so `nuxt build --envName staging` applies `$env.staging` but not `$production`.

The matching override is merged over the rest of the config file it appears in: objects are merged key by key, a value in the override replaces the base value, and arrays in the override are added after the base entries. Each layer can define its own overrides, which are applied before the layers are merged.

Your app can read `import.meta.envName`. It holds the `--envName` value (or an `envName` set in `nuxt.config`), or else `development` in development mode and `production` otherwise, so it can differ from the environment used for overrides. For example, with `NODE_ENV=test` and no flag, `$test` applies while `import.meta.envName` is `development` or `production`.

If you're authoring layers, you can also use the `$meta` key to provide metadata that you or the consumers of your layer might use. Its `name` creates a named layer alias. `$meta` is removed from the config before it is merged.

#### Environment Variables and Private Tokens

The `runtimeConfig` API exposes values like environment variables to the rest of your application. By default, these keys are only available server-side. The keys within `runtimeConfig.public` and `runtimeConfig.app` (which is used by Nuxt internally) are also available client-side.

Those values should be defined in `nuxt.config` and can be overridden using environment variables.

```ts
export default defineNuxtConfig({
  runtimeConfig: {
    // The private keys which are only available server-side
    apiSecret: '123',
    // Keys within public are also exposed client-side
    public: {
      apiBase: '/api',
    },
  },
})
```

These variables are exposed to the rest of your application using the `useRuntimeConfig()` composable.

```vue
<script setup lang="ts">
const runtimeConfig = useRuntimeConfig()
</script>
```

#### App Configuration

The `app.config.ts` file, located in the source directory (by default `app/`), is used to expose public variables that can be determined at build time. Contrary to the `runtimeConfig` option, these cannot be overridden using environment variables.

A minimal configuration file exports the `defineAppConfig` function containing an object with your configuration. The `defineAppConfig` helper is globally available without import.

```ts
export default defineAppConfig({
  title: 'Hello Nuxt',
  theme: {
    dark: true,
    colors: {
      primary: '#ff0000',
    },
  },
})
```

These variables are exposed to the rest of your application using the `useAppConfig` composable.

```vue
<script setup lang="ts">
const appConfig = useAppConfig()
</script>
```

#### runtimeConfig vs. app.config

`runtimeConfig`: Private or public tokens that need to be specified after build using environment variables.

`app.config`: Public tokens that are determined at build time, website configuration such as theme variant, title and any project config that are not sensitive.

#### External Configuration Files

Nuxt uses `nuxt.config.ts` file as the single source of truth for configurations and skips reading external configuration files. During the course of building your project, you may have a need to configure those. The following table highlights common configurations and, where applicable, how they can be configured with Nuxt.

If you use Vite+, its `vite.config.ts` configures Vite+ commands such as `vp lint`, `vp fmt`, and `vp test`. Nuxt doesn't read Vite options from this file, so configure Vite for your app with the `vite` key in `nuxt.config`.

### Data fetching

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/12.data-fetching.md)

Nuxt comes with two composables and a built-in library to perform data-fetching in browser or server environments: `useFetch`, `useAsyncData` and `$fetch`.

`$fetch` is the simplest way to make a network request.

`useFetch` is a wrapper around `$fetch` that fetches data only once in universal rendering.

`useAsyncData` is similar to `useFetch` but offers more fine-grained control.

Both `useFetch` and `useAsyncData` share a common set of options and patterns that we will detail in the last sections.

#### The Need for useFetch and useAsyncData

Nuxt is a framework which can run isomorphic (or universal) code in both server and client environments. If the `$fetch` function is used to perform data fetching in the setup function of a Vue component, this may cause data to be fetched twice, once on the server (to render the HTML) and once again on the client (when the HTML is hydrated). This can cause hydration issues, increase the time to interactivity and cause unpredictable behavior.

The `useFetch` and `useAsyncData` composables solve this problem by ensuring that if an API call is made on the server, the data is forwarded to the client in the payload.

The payload is a JavaScript object accessible through `useNuxtApp().payload`. It is used on the client to avoid refetching the same data when the code is executed in the browser during hydration.

Use the Nuxt DevTools to inspect this data in the Payload tab.

#### Suspense

Nuxt uses Vue's  component under the hood to prevent navigation before every async data is available to the view. The data fetching composables can help you leverage this feature and use what suits best on a per-call basis.

You can add the  to add a progress bar between page navigations.

#### A note on await

Examples in this documentation usually `await` calls to `useFetch` and `useAsyncData`, but this is not always required.

The await does not change the server-rendered HTML. During server rendering, Nuxt waits for the request to resolve before serializing the page either way (, and onServerPrefetch under the hood), so the fully populated result is always sent to the browser.

With await, execution pauses until the data is ready, so any code after the call can rely on data already being populated. On client-side navigation, this blocks navigation until the data resolves: the user stays on the current page (optionally with a ) and then lands on a fully populated page. This is the default behavior.

Without `await`, execution continues immediately while the request runs in the background, so `data` starts as its default value and fills in once the request resolves. On client-side navigation, this means navigation happens immediately and you are responsible for handling the loading and error states, typically via the returned `status` and `error` refs.

Neither approach is universally better; the right choice depends on the experience you want for that route.

Not awaiting has a similar user-visible effect to the `lazy` option (navigation is not blocked and you handle loading state yourself), but the two are not identical: `lazy` is an explicit flag that defers the request until the component mounts, whereas simply not awaiting starts the request during setup. Prefer `lazy` (or `useLazyFetch` / `useLazyAsyncData`) when you want non-blocking behavior, since it makes the intent explicit.

The `await` and `lazy` are independent, and on the client awaiting a `lazy` function won't have the effect you expect. If you `await` a `lazy` call (for example `await useLazyFetch(...)` or `await useFetch(..., { lazy: true })`), it still blocks server rendering as usual, but on client-side navigation the `await` resolves immediately without waiting for the request. `data` will still be at its default value right after the `await`, and you must handle the loading state via `status`. If you actually want the navigation to wait for the data, drop the `lazy` option rather than relying on `await`.

#### $fetch

Nuxt includes the ofetch library, and is auto-imported as the `$fetch` alias globally across your application.

### Server engine

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/3.guide/1.concepts/4.server-engine.md)

A Nuxt application has two sides: the Vue app, which renders on the server and hydrates in the browser, and the server, which is the code in your `server/` directory: API routes, server middleware and the utilities they share. Nuxt builds and deploys both together.

Server code is written against web standards and the `nuxt/server` utilities rather than against a particular HTTP framework, so the same code runs under each server builder that serves it. `@nuxt/vite-server` doesn't serve the `server/` directory, so handlers there need a Nitro server builder.

#### The Request and Response Contract

A handler defined with `defineHandler` from `nuxt/server` receives a `RequestEvent`:

```ts
interface RequestEvent {
  readonly req: Request
  url: URL
  readonly res: {
    status?: number
    statusText?: string
    readonly headers: Headers
  }
  readonly context: RequestEventContext
}
```

`event.req` is the incoming web-standard `Request`. Read its method, headers and body with the standard APIs, such as `event.req.headers.get('accept')` or `await event.req.json()`.

`event.url` is the parsed request `URL`.

`event.res` holds the status, status text and headers of the response that the handler's return value is sent with. `event.res.headers` is a standard `Headers` object.

`event.context` carries per-request state, such as the route parameters matched for the request. Middleware can store values on it for the handlers that run after it.

A bare function, or one wrapped by h3's own `defineEventHandler`, receives the server runtime's event instead, which on Nitro v2 is not a `RequestEvent`.

A string, sent as the response body as it is.

`null`, sent as an empty body.

A web-standard `Response`, sent with its own status, with the headers set on `event.res.headers` added to it. Under `@nuxt/nitro-server`, they are only added when its status is below `400`.

A `ReadableStream`, streamed as the response body.

Binary data, such as a `Uint8Array` or a `Blob`, sent as the raw response body.

Any other JSON-serializable value, sent as JSON with the status and headers set on `event.res`.

```ts
import { defineHandler } from 'nuxt/server'

export default defineHandler((event) => {
  const name = event.url.searchParams.get('name') ?? 'world'
  event.res.headers.set('cache-control', 'no-store')
  return { message: `Hello, ${name}!` }
})
```

To respond with an error, throw one created with `createError()` from `nuxt/server`.

#### nuxt/server Utilities

`nuxt/server` provides the utilities that server code needs beyond the request itself: reading the query, body and cookies, validating input, sessions, runtime config, route rules, error handling, in-process fetch and server hooks. The ones that depend on the request take a `RequestEvent`, others such as `useRuntimeConfig()` take none, and each server builder supplies its own implementation of them.

Code that imports only from `nuxt/server` therefore runs under every server builder, and is not tied to a particular h3 or Nitro major. Import the utilities explicitly:

`nuxt/server` is for server code only. Code in the Vue app imports from `nuxt/app` instead.

Features that exist only on Nitro, such as KV storage, caching, tasks and WebSockets, come from `nitro/*` imports on Nitro v3, and from imports such as `nitropack/runtime` or `h3` on Nitro v2 (each feature's page, starting from the Nitro guide, lists its imports). Code that uses them runs only under a Nitro server builder.

Learn how `nuxt/server` works, what it covers and how to reach past it.

#### Server Builders

A server builder turns the app build into a deployable server: it sets up the SSR renderer, serves your server routes, and writes the production output. You select one with the `server.builder` option.

With Nitro v3 and the default app builder (`@nuxt/vite-builder`), Nitro builds as an environment of the Vite build. With other app builders, and always with Nitro v2, it runs a build of its own after the app build.

With SSR enabled, `@nuxt/vite-server` builds the SSR renderer, and the server handlers that modules register with a `nuxt` variant, without a separate server runtime. A module handler registered without a `nuxt` variant doesn't run. It doesn't support server middleware, server plugins or the `server/` directory.

```ts
export default defineNuxtConfig({
  server: {
    builder: '@nuxt/vite-server',
  },
})
```

Learn how app builders and server builders fit together, and how to author one.

Learn what Nitro adds on top of the server contract.

#### Direct Calls

With the official server builders, during server-side rendering, `$fetch` and `useFetch` calls to a path on your own server, such as `/api/greeting`, run the matching handler in-process rather than making an HTTP request. In the browser, the same call makes a regular HTTP request.

## Error handling · State management · Server components

### Error handling

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/14.error-handling.md)

Errors during the Vue rendering lifecycle (SSR & CSR)

Server and client startup errors (SSR + CSR)

Errors in server routes and server middleware (`server/` directory)

Errors downloading JS chunks

SSR stands for Server-Side Rendering and CSR for Client-Side Rendering.

#### Vue Errors

You can hook into Vue errors using `onErrorCaptured`.

In addition, Nuxt provides a `vue:error` hook that will be called if any errors propagate up to the top level.

If you are using an error reporting framework, you can provide a global handler through `vueApp.config.errorHandler`. It will receive all Vue errors, even if they are handled.

```ts
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.config.errorHandler = (error, instance, info) => {
    // handle error, e.g. report to a service
  }

  // Also possible
  nuxtApp.hook('vue:error', (error, instance, info) => {
    // handle error, e.g. report to a service
  })
})
```

Note that the `vue:error` hook is based on `onErrorCaptured` lifecycle hook.

#### Startup Errors

Nuxt will call the `app:error` hook if there are any errors in starting your Nuxt application.

rendering your Vue app to HTML (during SSR)

mounting the app (on client-side), though you should handle this case with `onErrorCaptured` or with `vue:error`

#### Server Errors

An error thrown in a server route or server middleware returns a JSON error response with the error's status code, while an error thrown while a page renders returns the error page.

When Nuxt runs on Nitro, a server plugin can register a handler for the `error` runtime hook, which is called for errors in server routes, server middleware and page rendering. A custom Nitro error handler can change the response sent for an error. `@nuxt/vite-server` doesn't serve the `server/` directory, so neither is available there.

This example uses Nitro v3. On `@nuxt/nitropack-server` (Nitro v2), see the Nitro v2 names.

```ts
import { definePlugin } from 'nitro'
import { useNitroHooks } from 'nitro/app'

export default definePlugin(() => {
  useNitroHooks().hook('error', (error, { event }) => {
    // report the error to a monitoring service
  })
})
```

#### Errors with JS Chunks

You might encounter chunk loading errors due to a network connectivity failure or a new deployment (which invalidates your old, hashed JS chunk URLs). Nuxt provides built-in support for handling chunk loading errors by performing a hard reload when a chunk fails to load during route navigation.

You can change this behavior by setting `experimental.emitRouteChunkError` to `false` (to disable hooking into these errors at all) or to `manual` if you want to handle them yourself. If you want to handle chunk loading errors manually, you can check out the automatic implementation for ideas.

#### Error Page

When Nuxt encounters a fatal error (any unhandled error on the server, or an error created with `fatal: true` on the client) it triggers a full-screen error page. An error thrown in a server route or server middleware returns a JSON response instead.

processing your Nuxt plugins

rendering your Vue app into HTML

a server API route throws an error

before mounting the application (`app:beforeMount` hook)

mounting your app if the error was not handled with `onErrorCaptured` or `vue:error` hook

the Vue app is initialized and mounted in browser (`app:mounted`).

Discover all the Nuxt lifecycle hooks.

Customize the default error page by adding `/error.vue` in the source directory of your application, alongside `app.vue`.

For custom errors we highly recommend using `onErrorCaptured` composable that can be called in a page/component setup function or `vue:error` runtime nuxt hook that can be configured in a nuxt plugin.

```ts
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('vue:error', (err) => {
    //
  })
})
```

When you are ready to remove the error page, you can call the `clearError` helper function, which takes an optional path to redirect to (for example, if you want to navigate to a 'safe' page).

Make sure to check before using anything dependent on Nuxt plugins, such as `$route` or `useRouter`, as if a plugin threw an error, then it won't be re-run until you clear the error.

Rendering an error page is an entirely separate page load, meaning any registered middleware will run again. You can use `useError` in middleware to check if an error is being handled.

If you are running on Node 16 and you set any cookies when rendering your error page, they will overwrite cookies previously set. We recommend using a newer version of Node as Node 16 reached end-of-life in September 2023.

### State management

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/1.getting-started/13.state-management.md)

Nuxt provides the `useState` composable to create a reactive and SSR-friendly shared state across components.

`useState` is an SSR-friendly `ref` replacement. Its value will be preserved after server-side rendering (during client-side hydration) and shared across all components using a unique key.

Because the data inside `useState` will be serialized to JSON, it is important that it does not contain anything that cannot be serialized, such as classes, functions or symbols.

#### Basic Usage

In this example, we use a component-local counter state. Any other component that uses `useState('counter')` shares the same reactive state.

To globally invalidate cached state, see `clearNuxtState` util.

#### Initializing State

Most of the time, you will want to initialize your state with data that resolves asynchronously. You can use the `app.vue` component with the `callOnce` util to do so.

```vue
<script setup lang="ts">
const websiteConfig = useState('config')

await callOnce(async () => {
  websiteConfig.value = await $fetch('https://my-cms.com/api/website-config')
})
</script>
```

This is similar to the `nuxtServerInit` action in Nuxt 2, which allows filling the initial state of your store server-side before rendering the page.

#### Usage with Pinia

In this example, we leverage the Pinia module to create a global store and use it across the app.

Make sure to install the Pinia module with `npx nuxt add pinia` or follow the module's installation steps.

```ts
export const useWebsiteStore = defineStore('websiteStore', {
  state: () => ({
    name: '',
    description: '',
  }),
  actions: {
    async fetch () {
      const infos = await $fetch('https://api.nuxt.com/modules/pinia')

      this.name = infos.name
      this.description = infos.description
    },
  },
})
```

#### Shared State

By using auto-imported composables we can define global type-safe states and import them across the app.

```ts
export const useColor = () => useState<string>('color', () => 'pink')
```

#### Using Third-Party Libraries

Nuxt used to rely on the Vuex library to provide global state management. If you are migrating from Nuxt 2, please head to the migration guide.

Pinia - the official Vue recommendation

Harlem - immutable global state management

XState - state machine approach with tools for visualizing and testing your state logic

### Server components

[Source · nuxt/nuxt](https://github.com/nuxt/nuxt/blob/main/docs/3.guide/1.concepts/6.server-components.md)

Nuxt renders your app on the server by default, but then it ships the JavaScript for every component to the browser and hydrates the whole page. For content-heavy components (markdown rendering, syntax highlighting, CMS output) that never change on the client, this is wasted work: the user downloads, parses and executes code whose only job is to reproduce HTML that is already on the page.

Server components (also called island components) invert this. A server component is rendered on the server, its HTML is embedded in the page, and none of its JavaScript is sent to the client. Its dependencies (a markdown parser, a highlighting library) stay on the server too.

Read Daniel Roe's guide to Nuxt Server Components.

#### Enabling Server Components

Component islands are controlled by `experimental.componentIslands`. The default value is `'auto'`, which enables the feature automatically as soon as your app contains a server component or island, so in most cases you do not need any configuration.

Set the option explicitly if you want remote islands:

```ts
export default defineNuxtConfig({
  experimental: {
    componentIslands: {
      remoteIsland: true, // allow rendering islands from a remote source
    },
  },
})
```

Server components are still marked experimental. You can follow the roadmap on GitHub.

#### .server.vue Components

Add the `.server` suffix to a component to make it a standalone server component:

```bash
-| app/
---| components/
-----| HighlightedMarkdown.server.vue
```

Use it like any other component:

```vue
<template>
  <div>
    <!--
      rendered on the server; the markdown parsing and highlighting
      libraries are not included in your client bundle
     -->
    <HighlightedMarkdown markdown="# Headline" />
  </div>
</template>
```

Components inside `/components/islands/` are also registered as islands and can be rendered with ` directly, for example ` for `/components/islands/MyIsland.vue`.

You can also pair a `.server.vue` component with a `.client.vue` component of the same name for separate server and client implementations. In that case the component is not an island: the client half hydrates normally.

When component islands are enabled, the file of a server component (a `.server.vue` or `.island.vue` file, or a component inside `/components/islands/`) or of a server page cannot be imported from client code: such an import fails the build, and the dev server refuses the request. Render the component by its name instead, which loads only the island wrapper on the client. A component a module registers with `island: true` but without `mode: 'server'` still loads on the client like any other component, so its file can be imported.

Server components (and islands) must have a single root element. (HTML comments are considered elements as well.)

#### How Islands Are Rendered

creates a new, isolated Vue app on the server to render just that component

creates an 'island context' that you can access via `nuxtApp.ssrContext.islandContext` inside the island

runs your plugins again, unless they set `env: { islands: false }` (object-syntax plugins)

you cannot share state (provide/inject, Pinia, `useState`) between the page and the island; pass data via props instead

useRoute() inside an island reflects the island's own request, not the page the user is on. If an island needs route information, pass it in explicitly, either as props or via the context prop on  (read inside the island from nuxtApp.ssrContext.islandContext)

route middleware does not run when rendering islands

props must be JSON-serializable

props are limited by URL length, so avoid passing large amounts of data

props may be visible in server access logs, CDN caches and `Referer` headers

Because props come from the request (URL query or body), treat them as untrusted input. Nuxt rejects the props most likely to leak through unintentionally: a top-level as or hasOwnProperty that the island does not declare, and, with vue.runtimeCompiler enabled, a template anywhere in the props. Beyond that, avoid feeding props you have not validated into dynamic component resolution ({lang=vue}, h(), resolveDynamicComponent(), or a polymorphic as / asChild prop), since a string can resolve to any registered component or HTML element.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- nuxt/nuxt contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
