# Next.js Cheat Sheet

**Next.js App Router · TypeScript**

Use the App Router, Server Components, client islands, layouts, route handlers and loading states. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Next.js commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. Use npm in a trusted project. Check the package name before accepting an npx installation prompt. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://nextjs.org/docs/app/api-reference/cli/next) · 32 commands

### Start a project

**Change** · Create an App Router project. Enter lab before using the local Next CLI.

```bash
npx create-next-app@16 lab --ts --app --use-npm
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

**Check** · Trace which dependency introduced next before changing an indirect version. Run from the application root after installation.

```bash
npm explain next
```

**Check** · Query the registry for the latest tagged release of next. Compare with the local version before following release-specific advice.

```bash
npm view next version
```

**Check** · Show every resolved copy of next. Multiple versions can explain incompatible type definitions or unexpected runtime behavior.

```bash
npm ls next
```

**Change** · Ask npm to calculate an install plan. Review proposed additions before making changes to the lockfile.

```bash
npm install --dry-run
```

**Check** · Check where package requests go. A private mirror may lag behind public releases or require separate access.

```bash
npm config get registry
```

### Next.js lifecycle

**Check** · Collect platform and package versions to reproduce rendering or build differences.

```bash
npx next info
```

**Check** · Verify the local CLI major before relying on bundler flags.

```bash
npx next --version
```

**Change** · Start the development server. Visit a route to trigger its first compilation.

```bash
npx next dev
```

**Change** · Separate the frontend from a backend already using port 3000.

```bash
npx next dev -p 3100
```

**Change** · Limit the development listener to this machine when testing unpublished pages.

```bash
npx next dev -H 127.0.0.1
```

**Change** · Compare a failure with Webpack to isolate a Turbopack plugin compatibility issue.

```bash
npx next dev --webpack
```

**Change** · Generate route types before running a separate TypeScript check in CI.

```bash
npx next typegen
```

**Change** · Check application types after route generation. A successful check does not guarantee server rendering succeeds.

```bash
npx tsc --noEmit
```

**Change** · Build the production server and inspect the static and dynamic route summary.

```bash
npx next build
```

**Change** · Print more build information when a redirect or rewrite fails to match.

```bash
npx next build --debug
```

**Change** · Build with the alternative bundler when a dependency relies on Webpack-specific configuration.

```bash
npx next build --webpack
```

**Change** · Serve the compiled application after a successful build. Restart after rebuilding to pick up changes.

```bash
npx next start -p 3100
```

**Check** · Inspect anonymous usage reporting on this workstation.

```bash
npx next telemetry status
```

**Change** · Opt this CLI environment out of telemetry. This does not change application analytics.

```bash
npx next telemetry disable
```

**Check** · Confirm React and the DOM renderer agree with the peer requirements of the installed Next version.

```bash
npm ls react react-dom
```

### Run the three examples

**Change** · Install only the dependencies for these exercises in the examples directory. Keep this environment separate from application dependencies.

```bash
npm install next@16 react@19 react-dom@19
```

**Change** · Validate pagination in a route handler. The responses have status 200 and 400. See Working examples for file placement and prerequisites.

```bash
node page.mjs
```

**Change** · Keep query parameters on redirect. The location ends in /docs?ref=mail with status 307. See Working examples for file placement and prerequisites.

```bash
node redirect.mjs
```

**Change** · Attach a preference cookie. Set-Cookie contains theme=dark and a one-hour lifetime. See Working examples for file placement and prerequisites.

```bash
node preference.mjs
```

## Working examples

Extract Starter ZIP, then open its examples directory in a fresh workspace. These are independent Node.js 24 scripts. Install the packages below in that folder once. The scripts exercise individual framework APIs without requiring a full application build.

Install example dependencies

```bash
npm install next@16 react@19 react-dom@19
```

### 1. Validate pagination in a route handler

Use the parsed URL from NextRequest. Bound the integer before handing it to a query so a missing or invalid page cannot silently become an unsafe offset.

Save as page.mjs and run node page.mjs.

```javascript
import { NextRequest, NextResponse } from 'next/server.js'
function GET(req) {
  const page = Number(req.nextUrl.searchParams.get('page') ?? 1)
  if (!Number.isSafeInteger(page) || page < 1 || page > 1000)
    return NextResponse.json({ error: 'Invalid page' }, { status: 400 })
  return NextResponse.json({ page })
}
for (const p of ['3', '-1']) {
  const res = GET(new NextRequest('https://example.org/?page=' + p))
  console.log(res.status, await res.json())
}
```

> **Expected result** · The responses have status 200 and 400.

### 2. Keep query parameters on redirect

Clone the parsed URL before changing its path. This preserves the campaign field and keeps the redirect on the same origin without accepting a user-supplied destination.

Save as redirect.mjs and run node redirect.mjs.

```javascript
import { NextRequest, NextResponse } from 'next/server.js'
const req = new NextRequest('https://example.org/old?ref=mail')
const url = req.nextUrl.clone()
url.pathname = '/docs'
const res = NextResponse.redirect(url)
console.log(res.status, res.headers.get('location'))
```

> **Expected result** · The location ends in /docs?ref=mail with status 307.

### 3. Attach a preference cookie

Set the cookie on the response returned to the client. A path of slash covers all routes and maxAge is measured in seconds. Inspect the header before integration.

Save as preference.mjs and run node preference.mjs.

```javascript
import { NextResponse } from 'next/server.js'
const res = NextResponse.json({ saved: true })
res.cookies.set('theme', 'dark', {
  path: '/', maxAge: 3600, sameSite: 'lax'
})
console.log(res.headers.get('set-cookie'))
```

> **Expected result** · Set-Cookie contains theme=dark and a one-hour lifetime.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `page.tsx` | Route entry |
| `layout.tsx` | Shared shell |
| `loading.tsx` | Pending UI |
| `error.tsx` | Client error boundary |
| `route.ts` | HTTP handlers |
| `use client` | Client module boundary |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files.

```bash
npx create-next-app@latest tasks --ts --app --no-src-dir --use-npm --yes
cd tasks
npm run dev
```

### Starter file

Save the following in `app/page.tsx`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Start with a small client page so the input and checkboxes can change in the browser. The later server example shows how to move initial data loading out of the client bundle.

```tsx
'use client';
import { useState } from 'react';
type Task = { id: string; title: string; done: boolean };
export default function Page() {
  const [rows, setRows] = useState<Task[]>([]);
  return <main>
    <h1>Tasks</h1>
    <form onSubmit={e => {
      e.preventDefault();
      const form = e.currentTarget;
      const title = String(new FormData(form).get('title') ?? '').trim();
      if (!title) return;
      const row = {id: crypto.randomUUID(), title, done: false};
      setRows(old => [...old, row]);
      form.reset();
    }}>
      <label>Task <input name="title" /></label><button>Add</button>
    </form>
    <p>{rows.filter(r => !r.done).length} remaining</p>
    {rows.map(r => <button key={r.id} aria-pressed={r.done}
      onClick={() => setRows(old => old.map(x =>
        x.id === r.id ? {...x, done: !x.done} : x))}>{r.title}</button>)}
  </main>;
}
```

## Read data on the server
Use app/catalog/page.tsx. A server component can await a database call or fetch directly. The example expects an external API base URL in TASKS_URL.
```tsx
export default async function Catalog() {
  const response = await fetch(process.env.TASKS_URL!, {cache: 'no-store'});
  if (!response.ok) throw new Error('Catalog unavailable');
  const rows: {id: number; title: string}[] = await response.json();
  return <ul>{rows.map(t => <li key={t.id}>{t.title}</li>)}</ul>;
}
```

## Dynamic paths
Create app/tasks/[id]/page.tsx. Await the parameter object before using the segment.
```tsx
import Link from 'next/link';
export default async function Detail(
  {params}: {params: Promise<{id: string}>}
) {
  const {id} = await params;
  return <main>Task {id} <Link href="/">Back</Link></main>;
}
```

## Publish JSON
In app/api/tasks/route.ts, export a handler for each HTTP method. This example validates and echoes a draft without storing it.
```ts
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  if (!title) return Response.json({error:'title required'}, {status:400});
  return Response.json({title, done:false});
}
```

## Loading and recovery
Place the first component in app/catalog/loading.tsx and the second in app/catalog/error.tsx.
```tsx
export default function Loading() { return <p role="status">Loading tasks…</p>; }
```
```tsx
'use client';
export default function Failure({reset}: {reset: () => void}) {
  return <button onClick={reset}>Retry catalog</button>;
}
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
| Hooks fail in a server component | Put the client directive before imports in the interactive module. |
| Hydration mismatch | Avoid reading local time or random IDs during the first render. Generate IDs in event handlers. |

## Further reading

- [Next.js documentation](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Compare with React](../react/)
- [Compare with Nuxt](../nuxt/)


## Practice lab

### An edit appears only after a refresh

Trace a title from a server read to a client form and back through a mutation. Compare the immediate view, a client navigation and a hard reload. Check the relevant cache and invalidation boundary before switching the whole route to dynamic rendering.

## Next.js reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Forms · Jest · Authentication

### Forms

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/forms.mdx)

React Server Actions are Server Functions that execute on the server. They can be called in Server and Client Components to handle form submissions. This guide will walk you through how to create forms in Next.js with Server Actions. For Server Action behaviors beyond forms (single-roundtrip response, sequential dispatch, security, deployment), see Server Actions and Mutations.

Always verify authentication and authorization inside each Server Action, even if the form is only rendered on an authenticated page. See the Data Security guide for more details.

#### How it works

React extends the HTML  element to allow Server Actions to be invoked with the action attribute.

Good to know: When working with forms that have multiple fields, use JavaScript's `Object.fromEntries()`. For example: `const rawFormData = Object.fromEntries(formData)`. Note that this object will contain extra properties prefixed with `$ACTION_`.

#### Passing additional arguments

Outside of form fields, you can pass additional arguments to a Server Function using the JavaScript `bind` method. For example, to pass the `userId` argument to the `updateUser` Server Function:

```tsx
'use client'

import { updateUser } from './actions'

export function UserProfile({ userId }: { userId: string }) {
  const updateUserWithId = updateUser.bind(null, userId)

  return (
    <form action={updateUserWithId}>
      <input type="text" name="name" />
      <button type="submit">Update User Name</button>
    </form>
  )
}
```

The Server Function will receive the `userId` as an additional argument:

```ts
'use server'

export async function updateUser(userId: string, formData: FormData) {}
```

Good to know: &gt; &gt; - An alternative is to pass arguments as hidden input fields in the form (e.g. ). However, the value will be part of the rendered HTML and will not be encoded. &gt; - bind works in both Server and Client Components and supports progressive enhancement.

#### Form validation

Forms can be validated on the client or server.

For client-side validation, you can use the HTML attributes like `required` and `type="email"` for basic validation.

#### Validation errors

To display validation errors or messages, turn the component that defines the  into a Client Component and use React useActionState.

When using `useActionState`, the Server function signature will change to receive a new `prevState` or `initialState` parameter as its first argument.

You can then conditionally render the error message based on the `state` object.

React resets uncontrolled fields after the action completes. To keep the submitted values, return them in state and pass them to each field's defaultValue, as shown in the React docs for useActionState and . For a larger example, see Manage form lifecycle in the Building interactive apps guide.

#### Pending states

The `useActionState` hook exposes a `pending` boolean that can be used to show a loading indicator or disable the submit button while the action is being executed.

```tsx
'use client'

import { useActionState } from 'react'
import { createUser } from '@/app/actions'

export function Signup() {
  const [state, formAction, pending] = useActionState(createUser, initialState)

  return (
    <form action={formAction}>
      {/* Other form elements */}
      <button disabled={pending}>Sign up</button>
    </form>
  )
}
```

Alternatively, you can use the `useFormStatus` hook to show a loading indicator while the action is being executed. When using this hook, you'll need to create a separate component to render the loading indicator. For example, to disable the button when the action is pending:

```tsx
'use client'

import { useFormStatus } from 'react-dom'

export function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button disabled={pending} type="submit">
      Sign Up
    </button>
  )
}
```

You can then nest the `SubmitButton` component inside the form:

```tsx
import { SubmitButton } from './button'
import { createUser } from '@/app/actions'

export function Signup() {
  return (
    <form action={createUser}>
      {/* Other form elements */}
      <SubmitButton />
    </form>
  )
}
```

Good to know: In React 19, `useFormStatus` includes additional keys on the returned object, like data, method, and action. If you are not using React 19, only the `pending` key is available.

Good to know: With the experimental `useOffline` config enabled, a Server Action interrupted by a connectivity drop stays pending and completes when the network returns, so a user does not lose their submission.

#### Nested form elements

You can call Server Actions in elements nested inside ` such as `, `, and `. These elements accept the `formAction` prop or event handlers.

This is useful in cases where you want to call multiple Server Actions within a form. For example, you can create a specific ` element for saving a post draft in addition to publishing it. See the React ` docs for more information.

#### Programmatic form submission

You can trigger a form submission programmatically using the `requestSubmit()` method. For example, when the user submits a form using the `⌘` + `Enter` keyboard shortcut, you can listen for the `onKeyDown` event:

```tsx
'use client'

export function Entry() {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      (e.key === 'Enter' || e.key === 'NumpadEnter')
    ) {
      e.preventDefault()
      e.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <div>
      <textarea name="entry" rows={20} required onKeyDown={handleKeyDown} />
    </div>
  )
}
```

### Jest

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/testing/jest.mdx)

Jest and React Testing Library are frequently used together for Unit Testing and Snapshot Testing. This guide will show you how to set up Jest with Next.js and write your first tests.

Good to know: Since `async` Server Components are new to the React ecosystem, Jest currently does not support them. While you can still run unit tests for synchronous Server and Client Components, we recommend using an E2E tests for `async` components.

#### Quickstart

You can use `create-next-app` with the Next.js with-jest example to quickly get started:

```bash
pnpm create next-app --example with-jest with-jest-app
```

#### Manual setup

Since the release of Next.js 12, Next.js now has built-in configuration for Jest.

To set up Jest, install `jest` and the following packages as dev dependencies:

```bash
pnpm add -D jest jest-environment-jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom ts-node @types/jest
```

Generate a basic Jest configuration file by running the following command:

```bash
pnpm create jest@latest
```

This will take you through a series of prompts to set up Jest for your project, including automatically creating a `jest.config.ts|js` file.

Update your config file to use `next/jest`. This transformer has all the necessary configuration options for Jest to work with Next.js:

```ts
import type { Config } from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './',
})

// Add any custom config to be passed to Jest
const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  // Add more setup options before each test is run
  // setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
export default createJestConfig(config)
```

Setting up `transform` using the Next.js Compiler.

Auto mocking stylesheets (`.css`, `.module.css`, and their scss variants), image imports and `next/font`.

Loading `.env` (and all variants) into `process.env`.

Ignoring `node_modules` from test resolving and transforms.

Ignoring `.next` from test resolving.

Loading `next.config.js` for flags that enable SWC transforms.

Good to know: To test environment variables directly, load them manually in a separate setup script or in your `jest.config.ts` file. For more information, please see Test Environment Variables.

#### Setting up Jest (with Babel)

If you opt out of the Next.js Compiler and use Babel instead, you will need to manually configure Jest and install `babel-jest` and `identity-obj-proxy` in addition to the packages above.

You can learn more about each configuration option in the Jest docs. We also recommend reviewing `next/jest` configuration to see how Next.js configures Jest.

#### Handling stylesheets and image imports

Stylesheets and images aren't used in the tests but importing them may cause errors, so they will need to be mocked.

Create the mock files referenced in the configuration above - `fileMock.js` and `styleMock.js` - inside a `mocks` directory:

```js
module.exports = 'test-file-stub'
```

#### Handling Fonts

To handle fonts, create the `nextFontMock.js` file inside the `mocks` directory, and add the following configuration:

```js
module.exports = new Proxy(
  {},
  {
    get: function getter() {
      return () => ({
        className: 'className',
        variable: 'variable',
        style: { fontFamily: 'fontFamily' },
      })
    },
  }
)
```

If your project is using Module Path Aliases, you will need to configure Jest to resolve the imports by matching the paths option in the `jsconfig.json` file with the `moduleNameMapper` option in the `jest.config.js` file. For example:

```json
{
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler",
    "paths": {
      "@/components/*": ["./components/*"]
    }
  }
}
```

`@testing-library/jest-dom` includes a set of convenient custom matchers such as `.toBeInTheDocument()` making it easier to write tests. You can import the custom matchers for every test by adding the following option to the Jest configuration file:

```ts
setupFilesAfterEnv: ['<rootDir>/jest.setup.ts']
```

Good to know: `extend-expect` was removed in `v6.0`, so if you are using `@testing-library/jest-dom` before version 6, you will need to import `@testing-library/jest-dom/extend-expect` instead.

#### Add a test script to package.json

`jest --watch` will re-run tests when a file is changed. For more Jest CLI options, please refer to the Jest Docs.

#### Creating your first test

Your project is now ready to run tests. Create a folder called `tests` in your project's root directory.

Good to know: Test files should not be included inside the Pages Router because any files inside the Pages Router are considered routes.

#### Additional Resources

Next.js with Jest example

React Testing Library Docs

Testing Playground - use good testing practices to match elements.

### Authentication

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/authentication.mdx)

Understanding authentication is crucial for protecting your application's data. This page will guide you through what React and Next.js features to use to implement auth.

Authentication: Verifies if the user is who they say they are. It requires the user to prove their identity with something they have, such as a username and password.

Session Management: Tracks the user's auth state across requests.

Authorization: Decides what routes and data the user can access.

Good to know: With Cache Components enabled, reading the session and caching per-user data follow specific rules. See Authentication with Cache Components.

#### Sign-up and login functionality

You can use the  element with React's Server Actions and useActionState to capture user credentials, validate form fields, and call your Authentication Provider's API or database.

Since Server Actions always execute on the server, they provide a secure environment for handling authentication logic.

#### 2. Validate form fields on the server

Use the Server Action to validate the form fields on the server. If your authentication provider doesn't provide form validation, you can use a schema validation library like Zod, Valibot or Yup.

To prevent unnecessary calls to your authentication provider's API or database, you can `return` early in the Server Action if any form fields do not match the defined schema.

Good to know: &gt; &gt; - In React 19, `useFormStatus` includes additional keys on the returned object, like data, method, and action. If you are not using React 19, only the `pending` key is available. &gt; - Before mutating data, you should always ensure a user is also authorized to perform the action. See Authentication and Authorization.

#### 3. Create a user or check user credentials

After validating form fields, you can create a new user account or check if the user exists by calling your authentication provider's API or database.

After successfully creating the user account or verifying the user credentials, you can create a session to manage the user's auth state. Depending on your session management strategy, the session can be stored in a cookie or database, or both. Continue to the Session Management section to learn more.

Tips: &gt; &gt; - The example above is verbose since it breaks down the authentication steps for the purpose of education. This highlights that implementing your own secure solution can quickly become complex. Consider using an Auth Library to simplify the process. &gt; - To improve the user experience, you may want to check for duplicate emails or usernames earlier in the registration flow. For example, as the user types in a username or the input field loses focus. This can help prevent unnecessary form submissions and provide immediate feedback to the user. You can debounce requests with libraries such as use-debounce to manage the frequency of these checks.

The user submits their credentials through a form.

The form sends a request that is handled by an API route.

Upon successful verification, the process is completed, indicating the user's successful authentication.

If verification is unsuccessful, an error message is shown.

The form above has two input fields for capturing the user's email and password. On submission, it triggers a function that sends a POST request to an API route (`/api/auth/login`).

## Vitest · CSS · Playwright

### Vitest

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/testing/vitest.mdx)

Vitest and React Testing Library are frequently used together for Unit Testing. This guide will show you how to set up Vitest with Next.js and write your first tests.

Good to know: Since `async` Server Components are new to the React ecosystem, Vitest currently does not support them. While you can still run unit tests for synchronous Server and Client Components, we recommend using E2E tests for `async` components.

#### Quickstart

You can use `create-next-app` with the Next.js with-vitest example to quickly get started:

```bash
pnpm create next-app --example with-vitest with-vitest-app
```

#### Manual Setup

Vitest 5 and jsdom 31 require a newer Node.js version than the Next.js minimum. Use Node.js 24.15 or later in the Node.js 24 release line for the setup below. If you use another Node.js version, choose compatible dependency versions using the Vitest installation requirements and jsdom requirements.

For TypeScript projects, the commands below also install `@types/node@24` to match this runtime and satisfy Vitest 5's peer dependency. This replaces the `@types/node@20` dependency in projects generated by `create-next-app`. Upgrading Node.js alone does not update these type definitions.

To manually set up Vitest, install `vitest` and the following packages as dev dependencies:

```bash
# Using TypeScript
pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom @types/node@24
# Using JavaScript
pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom
```

Create a `vitest.config.mts|js` file in the root of your project, and add the following options:

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
  },
  resolve: {
    tsconfigPaths: true,
  },
})
```

Good to know: `resolve.tsconfigPaths` enables Vite's built-in support for the `paths` aliases in your `tsconfig.json`, and is available from Vite 8. If your project uses an earlier version of Vite, keep using the `vite-tsconfig-paths` plugin compatible with your setup instead. See the Vite `resolve.tsconfigPaths` docs for details.

Next, create the `vitest.setup.ts|js` file referenced by `setupFiles` to unmount rendered components after each test. React Testing Library only does this automatically when Vitest's globals are enabled. Without it, components rendered in earlier tests stay in the DOM, and queries in later tests can find duplicate elements.

```ts
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(cleanup)
```

Good to know: Alternatively, you can set `globals: true` in the `test` options, which lets React Testing Library clean up automatically after each test.

Then, add a `test` script to your `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest"
  }
}
```

When you run `npm run test`, Vitest will watch for changes in your project by default.

#### Creating your first Vitest Unit Test

Check that everything is working by creating a test to check if the  component successfully renders a heading:

```tsx
import Link from 'next/link'

export default function Page() {
  return (
    <div>
      <h1>Home</h1>
      <Link href="/about">About</Link>
    </div>
  )
}
```

Good to know: The example above uses the common `tests` convention, but test files can also be colocated inside the `app` router.

Vitest's jsdom setup runs outside the Next.js bundler and server runtime, and does not run the App Router navigation runtime. Use explicit mocks for Next.js-managed imports (such as `server-only`, as shown in the `with-vitest` example), server APIs, `onNavigate` logic, or UI that uses `useLinkStatus`. To verify Server Components, navigation, and pending state against a running Next.js application, prefer End-to-End testing such as Playwright E2E tests.

#### Additional Resources

Next.js with Vitest example

### CSS

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/11-css.mdx)

#### Tailwind CSS

Tailwind CSS is a utility-first CSS framework that provides low-level utility classes to build custom designs.

Install Tailwind CSS and its Turbopack loader:

```bash
pnpm add -D tailwindcss @tailwindcss/turbopack
```

Add the loader to `turbopack.rules` in your `next.config` file:

```ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
}

export default nextConfig
```

If you build with webpack (`--webpack`) or Rspack, install `@tailwindcss/postcss` instead of `@tailwindcss/turbopack`, skip the `turbopack.rules` entry, and add the PostCSS plugin to a `postcss.config.mjs` file:

```js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
```

Good to know: `create-next-app` generates the Turbopack setup by default, and the PostCSS setup when you choose Rspack.

```css
@import 'tailwindcss';
```

Now you can start using Tailwind's utility classes in your application:

```tsx
export default function Page() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-4xl font-bold">Welcome to Next.js!</h1>
    </main>
  )
}
```

Good to know: If you need broader browser support for very old browsers, see the Tailwind CSS v3 setup instructions.

#### CSS Modules

CSS Modules locally scope CSS by generating unique class names. This allows you to use the same class in different files without worrying about naming collisions.

To start using CSS Modules, create a new file with the extension `.module.css` and import it into any component inside the `app` directory:

```css
.blog {
  padding: 24px;
}
```

#### Global CSS

You can use global CSS to apply styles across your application.

Create a `app/global.css` file and import it in the root layout to apply the styles to every route in your application:

```css
body {
  padding: 20px 20px 60px;
  max-width: 680px;
  margin: 0 auto;
}
```

Good to know: Global styles can be imported into any layout, page, or component inside the `app` directory. However, since Next.js uses React's built-in support for stylesheets to integrate with Suspense, this currently does not remove stylesheets as you navigate between routes which can lead to conflicts. We recommend using global styles for _truly_ global CSS (like Tailwind's base styles), Tailwind CSS for component styling, and CSS Modules for custom scoped CSS when needed.

```jsx
import '@/styles/global.css'

export default function MyApp({ Component, pageProps }) {
  return <Component {...pageProps} />
}
```

Due to the global nature of stylesheets, and to avoid conflicts, you should import them inside `pages/_app.js`.

#### External stylesheets

Good to know: In React 19,  can also be used. See the React link documentation for more information.

#### Import styles from node_modules

Since Next.js 9.5.4, importing a CSS file from `node_modules` is permitted anywhere in your application.

#### Ordering and Merging

Next.js optimizes CSS during production builds by automatically chunking (merging) stylesheets. The order of your CSS depends on the order you import styles in your code.

#### Recommendations

Try to contain CSS imports to a single JavaScript or TypeScript entry file

Use Tailwind CSS for most styling needs as it covers common design patterns with utility classes.

Use CSS Modules for component-specific styles when Tailwind utilities aren't sufficient.

Use a consistent naming convention for your CSS modules. For example, using `.module.css` over `.tsx`.

Extract shared styles into shared components to avoid duplicate imports.

Turn off linters or formatters that auto-sort imports like ESLint’s `sort-imports`.

You can use the `cssChunking` option in `next.config.js` to control how CSS is chunked.

#### Development vs Production

In development (`next dev`), CSS updates apply instantly with Fast Refresh.

In production (`next build`), all CSS files are automatically concatenated into many minified and code-split `.css` files, ensuring the minimal amount of CSS is loaded for a route.

CSS still loads with JavaScript disabled in production, but JavaScript is required in development for Fast Refresh.

CSS ordering can behave differently in development, always ensure to check the build (`next build`) to verify the final CSS order.

Imported stylesheets are linked in the  of the server-rendered HTML, so the browser applies them before the first paint. See Preventing flash before hydration for how Next.js avoids a flash of unstyled content (FOUC).

### Playwright

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/testing/playwright.mdx)

Playwright is a testing framework that lets you automate Chromium, Firefox, and WebKit with a single API. You can use it to write End-to-End (E2E) testing. This guide will show you how to set up Playwright with Next.js and write your first tests.

#### Quickstart

The fastest way to get started is to use `create-next-app` with the with-playwright example. This will create a Next.js project complete with Playwright configured.

```bash
pnpm create next-app --example with-playwright with-playwright-app
```

#### Manual setup

To install Playwright, run the following command:

```bash
pnpm create playwright
```

This will take you through a series of prompts to set up and configure Playwright for your project, including adding a `playwright.config.ts` file. Please refer to the Playwright installation guide for the step-by-step guide.

#### Creating your first Playwright E2E test

Then, add a test to verify that your navigation is working correctly:

```ts
import { test, expect } from '@playwright/test'

test('should navigate to the about page', async ({ page }) => {
  // Start from the index page (the baseURL is set via the webServer in the playwright.config.ts)
  await page.goto('http://localhost:3000/')
  // Find an element with the text 'About' and click on it
  await page.getByRole('link', { name: 'About' }).click()
  // The new URL should be "/about" (baseURL is used there)
  await expect(page).toHaveURL('http://localhost:3000/about')
  // The new page should contain an h1 with "About"
  await expect(page.getByRole('heading', { level: 1 })).toContainText('About')
})
```

#### Testing alerts

Next.js includes a route announcer that tells screen readers when the page changes. It has `role="alert"`, so `getByRole('alert')` matches it on every page, even when your application shows no alert. Filter by the text you expect:

```ts
await expect(
  page.getByRole('alert').filter({ hasText: 'Could not save' })
).toBeVisible()
```

After a client-side navigation, the route announcer contains the new page's title, so `getByText` can match it too. To find a heading with the same text, use `getByRole('heading')`.

#### Running your Playwright tests

Playwright will simulate a user navigating your application using three browsers: Chromium, Firefox and WebKit, this requires your Next.js server to be running. We recommend running your tests against your production code to more closely resemble how your application will behave.

Run `npm run build` and `npm run start`, then run `npx playwright test` in another terminal window to run the Playwright tests.

Good to know: Alternatively, you can use the `webServer` feature to let Playwright start the development server and wait until it's fully available.

#### Testing standalone output

With `output: 'standalone'`, run `npm run build` and copy the static assets into the standalone folder. Then run `npx playwright test` with this configuration to test the generated server:

```ts
import { defineConfig } from '@playwright/test'

const baseURL = 'http://localhost:3000'

export default defineConfig({
  webServer: {
    command: 'node .next/standalone/server.js',
    env: { HOSTNAME: 'localhost', PORT: '3000' },
    url: baseURL,
  },
  use: { baseURL },
})
```

#### Running Playwright on Continuous Integration (CI)

Playwright will by default run your tests in the headless mode. To install all the Playwright dependencies, run `npx playwright install-deps`.

Next.js with Playwright example

Playwright on your CI provider

#### Testing instant navigations

If you're using Cache Components, the `instant()` helper from `@next/playwright` lets you assert what is visible immediately after a navigation, before any dynamic content streams in. The helper is experimental.

Good to know: The callback tests the same UI you can inspect with Pause on navigations in the Navigation Inspector. When the callback finishes, `instant()` releases the pause, like clicking Resume.

#### Installing the helper

Add the helper to the package that runs your Playwright checks:

```bash
pnpm add -D @next/playwright
```

With Cache Components enabled, you can use the helper in `next dev` without additional configuration. For `next build` and `next start`, enable the testing API as shown in Production builds.

You can also pass a `Page` from `playwright` or `playwright-core` to `instant()` in a standalone script. The `@playwright/test` runner is optional.

#### Initial page loads

On an initial page load or reload, `instant()` lets you test the route's static shell while dynamic server content remains paused:

```ts
import { expect, test } from '@playwright/test'
import { instant } from '@next/playwright'

test('shows the initial shell', async ({ page, baseURL }) => {
  await instant(
    page,
    async () => {
      await page.goto('/dashboard')
      await expect(
        page.getByRole('heading', { name: 'Dashboard' })
      ).toBeVisible()
    },
    { baseURL }
  )
})
```

Pass Playwright's configured `baseURL` so the helper can set up the pause before `page.goto()`. Inside the callback, assert on the static content and loading states. After `instant()` returns, dynamic content can stream in and you can assert on the completed page.

#### Client navigations

On a client navigation, `instant()` lets you test the destination's prefetched UI. Click a link inside the callback:

```ts
import { expect, test } from '@playwright/test'
import { instant } from '@next/playwright'

test('shows the dashboard shell', async ({ page }) => {
  await page.goto('/')

  await instant(page, async () => {
    await page.getByRole('link', { name: 'Dashboard' }).click()
    await page.waitForURL((url) => url.pathname === '/dashboard')
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
  })
})
```

The prefetched UI can contain more than the initial static shell, depending on the link's prefetch configuration. If all the page's content is cached or prefetched, you can assert on the whole page inside the callback. Check any remaining dynamic content after `instant()` returns.

Wait for the destination URL before asserting on its UI. Otherwise, a shared selector could match the source page before the navigation completes. If the destination cannot appear while dynamic content is paused, the URL wait times out and the test fails.

## Caching · Deploying · Installation

### Caching

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/08-caching.mdx)

Caching is a technique for storing the result of data fetching and other computations so that future requests for the same data can be served faster, without doing the work again.

#### Enabling Cache Components

New App Router apps created with the recommended `create-next-app` defaults already have Cache Components and Partial Prefetching enabled.

To enable it in an existing or manually created app, add the `cacheComponents` and `partialPrefetching` options to your Next config file:

```ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

Set `partialPrefetching` explicitly. Leaving it unset logs a warning, because the first release of Cache Components did not include Partial Prefetching. Set it to `false` only while migrating an app that adopted Cache Components before Partial Prefetching. Both features will be enabled everywhere in the next major release, and the options will be removed.

Good to know: When Cache Components is enabled, `GET` Route Handlers follow the same prerendering model as pages. See Route Handlers with Cache Components for details.

#### Usage

Data-level: Cache a function that fetches or computes data (e.g., `getProducts()`, `getUser(id)`)

UI-level: Cache an entire component or page (e.g., `async function BlogPosts()`)

A cache directive gives a result a lifetime, which Next.js uses for time-based revalidation and rendering optimizations. For on-demand revalidation after a mutation, see Revalidating. See Prerendering for how cached results become part of the static shell and may be included in a prefetch.

Good to know: We recommend pairing every cache directive with a `cacheLife`. Without one, the implicit `default` profile applies.

Arguments and any values captured from parent scopes automatically become part of the cache key, which means different inputs will produce separate cache entries. See cache output for what an entry holds, and serialization requirements and constraints for details on what can be cached and how arguments work.

#### Data-level caching

To cache an asynchronous function that fetches data, add the `use cache` directive at the top of the function body:

```tsx
import { cacheLife } from 'next/cache'

export async function getUsers() {
  'use cache'
  cacheLife('hours')
  return db.query('SELECT * FROM users')
}
```

Data-level caching is useful when the same data is used across multiple components, or when you want to cache the data independently from the UI.

#### UI-level caching

To cache an entire component, page, or layout, add the `use cache` directive at the top of the component or page body:

```tsx
import { cacheLife } from 'next/cache'

export default async function Page() {
  'use cache'
  cacheLife('hours')

  const users = await db.query('SELECT * FROM users')

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  )
}
```

If you add "`use cache`" at the top of a file, all exported functions in the file will be cached.

#### Streaming uncached data

For components that fetch data from an asynchronous source such as an API, a database, or any other async operation, and require fresh data on every request, do not use `"use cache"`.

Instead, wrap the component in  and provide a fallback UI. The fallback ships with the prerendered shell while the async work runs at request time.

For example, `Loading posts...` is included in the static shell, and the posts stream in at request time.

#### Working with runtime APIs

`params` - Dynamic route parameters. Use `generateStaticParams` to prerender specific values at build time, or ISR with Cache Components to serve an App Shell while unknown params resolve in the background.

Components that access runtime APIs should be wrapped in :

```tsx
import { cookies } from 'next/headers'
import { Suspense } from 'react'

async function UserGreeting() {
  const cookieStore = await cookies()
  const theme = cookieStore.get('theme')?.value || 'light'
  return <p>Your theme: {theme}</p>
}

export default function Page() {
  return (
    <>
      <h1>Dashboard</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <UserGreeting />
      </Suspense>
    </>
  )
}
```

Runtime-dependent data can still be given a cache lifetime with `"use cache: private"`, another variant that ships with Cache Components. It gives a lifetime to a function that reads cookies, headers, or `searchParams` directly, so it can be included in a prefetch.

The following section shows an alternative to `use cache: private`: extracting a runtime value and passing it to a shared cached function.

### Deploying

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/17-deploying.mdx)

Next.js can be deployed as a Node.js server, Docker container, static export, or adapted to run on different platforms.

#### Node.js server

Next.js can be deployed to any provider that supports Node.js. Ensure your `package.json` has the `"build"` and `"start"` scripts:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

Then, run `npm run build` to build your application and `npm run start` to start the Node.js server. This server supports all Next.js features. If needed, you can also eject to a custom server.

Node.js deployments support all Next.js features. Learn how to configure them for your infrastructure.

#### Docker

Next.js can be deployed to any provider that supports Docker containers. This includes container orchestrators like Kubernetes or a cloud provider that runs Docker.

Docker deployments support all Next.js features. Learn how to configure them for your infrastructure.

Note for development: While Docker is excellent for production deployments, consider using local development (`npm run dev`) instead of Docker during development on Mac and Windows for better performance. Learn more about optimizing local development.

#### Templates

Docker Standalone Output - Deploy a Next.js application using `output: "standalone"` to generate a minimal, production-ready Docker image with only the required runtime files and dependencies.

Docker Export Output - Deploy a fully static Next.js application using `output: "export"` to generate optimized HTML files that can be served from a lightweight container or any static hosting environment.

Docker Multi-Environment - Manage separate Docker configurations for development, staging, and production environments with different environment variables.

#### Static export

Next.js enables starting as a static site or Single-Page Application (SPA), then later optionally upgrading to use features that require a server.

Since Next.js supports static exports, it can be deployed and hosted on any web server that can serve HTML/CSS/JS static assets. This includes tools like AWS S3, Nginx, or Apache.

Running as a static export does not support Next.js features that require a server. Learn more.

#### Adapters

Next.js can be adapted to run on different platforms to support their infrastructure capabilities. The Deployment Adapter API lets platforms customize how Next.js applications are built and deployed.

#### Verified Adapters

Verified adapters are open source, run the full Next.js compatibility test suite, and are hosted under the Next.js GitHub organization. The Next.js team coordinates testing with these platforms before major releases. Publicly visible test results for each adapter are coming soon. Learn more about verified adapters.

### Installation

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/01-installation.mdx)

Create a new Next.js app and run it locally.

#### Quick start

Create a new Next.js app named `my-app`

`cd my-app` and start the dev server.

```bash
pnpm create next-app@latest my-app --yes
cd my-app
pnpm dev
```

`--yes` skips prompts using saved preferences or defaults. The default setup enables TypeScript, Tailwind CSS, ESLint, App Router, and Turbopack, with import alias `@/*`, and includes `AGENTS.md` to guide coding agents to write up-to-date Next.js code.

#### System requirements

Minimum Node.js version: 20.9

Operating systems: macOS, Windows (including WSL), and Linux.

#### Supported browsers

Next.js supports modern browsers with zero configuration.

#### Create with the CLI

The quickest way to create a new Next.js app is using `create-next-app`, which sets up everything automatically for you. To create a project, run:

```bash
pnpm create next-app
```

Add `--no-app` to the command above to create a Pages Router project. See the Pages Router example in the CLI reference.

After the prompts, `create-next-app` will create a folder with your project name and install the required dependencies.

#### Manual installation

To manually create a new Next.js app, install the required packages:

```bash
pnpm i next@latest react@latest react-dom@latest
```

Good to know: &gt; &gt; - The `App Router` uses React canary releases built-in, which include all the stable React 19 changes, as well as newer features being validated in frameworks, but you should still declare react and react-dom in package.json for tooling and ecosystem compatibility. &gt; - The `Pages Router` uses the React version from your `package.json`.

Then, add the following scripts to your `package.json` file:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "lint:fix": "eslint --fix"
  }
}
```

`next dev`: Starts the development server using Turbopack (default bundler).

`next build`: Builds the application for production.

`next start`: Starts the production server.

Turbopack is now the default bundler. To use Webpack run `next dev --webpack` or `next build --webpack`. See the Turbopack docs for configuration details.

#### Create the app directory

Next.js uses file-system routing, which means the routes in your application are determined by how you structure your files.

Create an `app` folder. Then, inside `app`, create a `layout.tsx` file. This file is the root layout. It's required and must contain the ` and ` tags.

```tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

Create a home page `app/page.tsx` with some initial content:

```tsx
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}
```

Both `layout.tsx` and `page.tsx` will be rendered when the user visits the root of your application (`/`).

Good to know: &gt; &gt; - If you forget to create the root layout, Next.js will automatically create this file when running the development server with `next dev`. &gt; - You can optionally use a `src` folder in the root of your project to separate your application's code from configuration files.

#### Create the pages directory

Next, add an `_app.tsx` file inside `pages/` to define the global layout. Learn more about the custom App file.

```tsx
import type { AppProps } from 'next/app'

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />
}
```

Finally, add a `_document.tsx` file inside `pages/` to control the initial response from the server. Learn more about the custom Document file.

```tsx
import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html>
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
```

#### Create the public folder (optional)

Create a `public` folder at the root of your project to store static assets such as images, fonts, etc. Files inside `public` can then be referenced by your code starting from the base URL (`/`).

#### Run the development server

Run `npm run dev` to start the development server.

Visit  to view your application.

Edit the app/page.tsxpages/index.tsx file and save it to see the updated result in your browser.

#### Set up TypeScript

Next.js comes with built-in TypeScript support. To add TypeScript to your project, rename a file to `.ts` / `.tsx` and run `next dev`. Next.js will automatically install the necessary dependencies and add a `tsconfig.json` file with the recommended config options.

#### IDE Plugin

Next.js includes a custom TypeScript plugin and type checker, which VSCode and other code editors can use for advanced type-checking and auto-completion.

Opening the command palette (`Ctrl/⌘` + `Shift` + `P`)

Searching for "TypeScript: Select TypeScript Version"

Selecting "Use Workspace Version"

#### Set up your editor

The App Router names files by convention, like `page.tsx`, `layout.tsx`, and `route.ts`, so your editor quickly fills with same-named tabs. Label each tab with its enclosing folders, like `blog/[id]`, so you can tell them apart.

## Revalidating · Fetching data · Mutating data

### Revalidating

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/09-revalidating.mdx)

Time-based revalidation: Automatically refresh cached data after a set duration using `cacheLife`.

On-demand revalidation: Manually invalidate cached data after a mutation using `revalidateTag`, `updateTag`, or `revalidatePath`.

#### cacheLife

`cacheLife` controls how long cached data remains valid. Use it inside a `use cache` scope to set the cache lifetime.

```tsx
import { cacheLife } from 'next/cache'

export async function getProducts() {
  'use cache'
  cacheLife('hours')
  return db.query('SELECT * FROM products')
}
```

For fine-grained control, pass an object:

```tsx
'use cache'
cacheLife({
  stale: 3600, // 1 hour until considered stale
  revalidate: 7200, // 2 hours until revalidated
  expire: 86400, // 1 day until expired
})
```

Good to know: A cache is considered "short-lived" when it uses the `seconds` profile, `revalidate: 0`, or `expire` under 5 minutes. Short-lived caches are automatically excluded from prerenders and become dynamic holes instead. See Prerendering behavior for details.

#### cacheTag

`cacheTag` lets you tag cached data so it can be invalidated on-demand. Use it inside a `use cache` scope:

```tsx
import { cacheTag } from 'next/cache'

export async function getProducts() {
  'use cache'
  cacheTag('products')
  return db.query('SELECT * FROM products')
}
```

Once tagged, invalidate the cache using `revalidateTag` or `updateTag`.

#### revalidateTag

`revalidateTag` with the recommended `'max'` profile invalidates cache entries by tag using stale-while-revalidate semantics. Stale content is served immediately while fresh content loads in the background. This is ideal for content where a slight delay in updates is acceptable, like blog posts or product catalogs.

```tsx
import { revalidateTag } from 'next/cache'

export async function updateUser(id: string) {
  // Mutate data
  revalidateTag('user', 'max') // Recommended: stale-while-revalidate
}
```

You can reuse the same tag in multiple functions to revalidate them all at once. Call `revalidateTag` in a Server Action or Route Handler.

Good to know: The second argument sets how long stale content can be served while fresh content generates in the background. Once it expires, subsequent requests block until fresh content is ready. Using `'max'` gives the longest stale window.

#### updateTag

`updateTag` immediately expires cached data for read-your-own-writes scenarios — the user sees their change right away instead of stale content. Unlike `revalidateTag`, it can only be used in Server Actions.

Good to know: `updateTag` also refreshes the calling route and invalidates client cache entries. See client cache behavior for the scope and comparison with `revalidateTag`.

```tsx
import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPost(formData: FormData) {
  const post = await db.post.create({
    data: {
      title: formData.get('title'),
      content: formData.get('content'),
    },
  })

  updateTag('posts')
  redirect(`/posts/${post.id}`)
}
```

#### revalidatePath

`revalidatePath` invalidates all cached data for a specific route path. Use it when you want to revalidate a route without knowing which tags are associated with it.

```tsx
import { revalidatePath } from 'next/cache'

export async function updateUser(id: string) {
  // Mutate data
  revalidatePath('/profile')
}
```

Good to know: Prefer tag-based revalidation (`revalidateTag`/`updateTag`) over path-based when possible. Tags target server-side cached data more precisely and avoid over-invalidating it. Client cache invalidation has a broader scope.

Cache data that doesn't depend on runtime data and that you're OK serving from cache for a period of time. Use `use cache` with `cacheLife` to describe that behavior.

When content doesn't need time-based revalidation, for example data from a CMS, use `cacheTag` and a long `cacheLife` like `max` to keep it in the static shell. Configure the content source to trigger a webhook, or other notification, that calls `revalidateTag` when the content changes. This reduces unnecessary time-based revalidation for content that hasn't changed.

Good to know: In serverless environments, in-memory cache entries may not persist across revalidations. See runtime caching considerations for details.

### Fetching data

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/06-fetching-data.mdx)

#### Server Components

An ORM or database

#### With the fetch API

To fetch data with the `fetch` API, turn your component into an asynchronous function, and await the `fetch` call. For example:

```tsx
export default async function Page() {
  const data = await fetch('https://api.vercel.app/blog')
  const posts = await data.json()
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

Good to know: &gt; &gt; - Identical fetch requests in a React component tree are memoized by default, so you can fetch data in the component that needs it instead of drilling props. &gt; - fetch requests are not cached by default and will block the page from rendering until the request is complete. Use the use cache directive to cache results, or wrap the fetching component in  to stream fresh data at request time. See caching for details. &gt; - During development, you can log fetch calls for better visibility and debugging. See the logging API reference.

#### With an ORM or database

Since Server Components are rendered on the server, credentials and query logic will not be included in the client bundle so you can safely make database queries using an ORM or database client.

```tsx
import { db, posts } from '@/lib/db'

export default async function Page() {
  const allPosts = await db.select().from(posts)
  return (
    <ul>
      {allPosts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

You should still ensure requests are properly authenticated and authorized. For best practices on securing server-side data access, see the data security guide.

#### Streaming

When you fetch data in Server Components, the data is fetched and rendered on the server for each request. If you have any slow data requests, the whole route will be blocked from rendering until all the data is fetched.

To improve the initial load time and user experience, you can break the page into smaller _chunks_ and progressively send those chunks from the server to the client. This is called streaming. See the Streaming guide for a deeper look at how streaming works, including the HTTP contract, infrastructure considerations, and performance trade-offs.

Wrapping a page with a `loading.js` file

Wrapping a component with

Good to know: Bots and crawlers are served differently from browsers. Next.js waits for data fetching to finish and sends the fully rendered page instead of streaming it progressively. See Bots and crawlers.

#### With loading.js

You can create a `loading.js` file in the same folder as your page to stream the entire page while the data is being fetched. For example, to stream `app/blog/page.js`, add the file inside the `app/blog` folder.

```tsx
export default function Loading() {
  // Define the Loading UI here
  return <div>Loading...</div>
}
```

On navigation, the user will immediately see the layout and a loading state while the page is being rendered. The new content will then be automatically swapped in once rendering is complete.

Behind the scenes, loading.js will be nested inside layout.js, and will automatically wrap the page.js file and any children below in a  boundary.

Because of this, a layout that accesses uncached or runtime data (e.g. `cookies()`, `headers()`, or uncached fetches) does not fall back to a same route segment `loading.js`. Instead, it blocks navigation until the layout finishes rendering. Cache Components prevents this by guiding you with a build-time error.

To fix this, wrap the uncached access in its own  boundary with a fallback, or move the data fetching into page.js where loading.js can cover it. See loading.js for more details.

This is why, while loading.js works well for streaming route segments, using  closer to the runtime or uncached data access is recommended.

#### With

` allows you to be more granular about what parts of the page to stream. For example, you can immediately show any page content that falls outside of the ` boundary, and stream in the list of blog posts inside the boundary.

```tsx
import { Suspense } from 'react'
import BlogList from '@/components/BlogList'
import BlogListSkeleton from '@/components/BlogListSkeleton'

export default function BlogPage() {
  return (
    <div>
      {/* This content will be sent to the client immediately */}
      <header>
        <h1>Welcome to the Blog</h1>
        <p>Read the latest posts below.</p>
      </header>
      <main>
        {/* If there's any dynamic content inside this boundary, it will be streamed in */}
        <Suspense fallback={<BlogListSkeleton />}>
          <BlogList />
        </Suspense>
      </main>
    </div>
  )
}
```

#### Creating meaningful loading states

An instant loading state is fallback UI that is shown immediately to the user after navigation. For the best user experience, we recommend designing loading states that are meaningful and help users understand the app is responding. For example, you can use skeletons and spinners, or a small but meaningful part of future screens such as a cover photo, title, etc.

### Mutating data

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/07-mutating-data.mdx)

You can mutate data in Next.js using React Server Functions. This page will go through how you can create and invoke Server Functions. For Next.js-specific behaviors (single-roundtrip response, sequential dispatch, security, deployment), see Server Actions and Mutations.

A Server Function is an asynchronous function that runs on the server. You can call them from the client through a network request, which is why they must be asynchronous.

In an `action` or mutation context, they are also called Server Actions.

Passed to a  using the action prop.

Passed to a  using the formAction prop.

When an action is invoked, Next.js can return both the updated UI and new data in a single server roundtrip.

Behind the scenes, actions use the `POST` method, and only this HTTP method can invoke them.

Server Functions are reachable via direct POST requests, not just through your application's UI. Always verify authentication and authorization inside every Server Function. See the Data Security guide for recommended patterns.

Good to know: A Server Action is a Server Function used in a specific way (for handling form submissions and mutations). Server Function is the broader term.

#### Creating Server Functions

A Server Function can be defined by using the `use server` directive. You can place the directive at the top of an asynchronous function to mark the function as a Server Function, or at the top of a separate file to mark all exports of that file.

#### Server Components

Good to know: Server Components support progressive enhancement by default, meaning forms that call Server Actions will be submitted even if JavaScript hasn't loaded yet or is disabled.

#### Client Components

It's not possible to define Server Functions in Client Components. However, you can invoke them in Client Components by importing them from a file that has the `"use server"` directive at the top of it:

```ts
'use server'

export async function createPost() {}
```

Good to know: In Client Components, forms invoking Server Actions will queue submissions if JavaScript isn't loaded yet, and will be prioritized for hydration. After hydration, the browser does not refresh on form submission.

#### Passing actions as props

You can also pass an action to a Client Component as a prop:

```jsx
<ClientComponent updateItemAction={updateItem} />
```

#### Invoking Server Functions

Forms in Server and Client Components

Event Handlers and useEffect in Client Components

Good to know: Server Functions are designed for server-side mutations. The client dispatches and awaits them one at a time. See Sequential dispatch on the client. If you need parallel data fetching, use data fetching in Server Components, or perform parallel work inside a single Server Function or Route Handler.

#### Forms

React extends the HTML  element to allow a Server Function to be invoked with the HTML action prop.

When invoked in a form, the function automatically receives the `FormData` object. You can extract the data using the native `FormData` methods:

```tsx
import { createPost } from '@/app/actions'

export function Form() {
  return (
    <form action={createPost}>
      <input type="text" name="title" />
      <input type="text" name="content" />
      <button type="submit">Create</button>
    </form>
  )
}
```

#### Event Handlers

You can invoke a Server Function in a Client Component by using event handlers such as `onClick`.

```tsx
'use client'

import { incrementLike } from './actions'
import { useState } from 'react'

export default function LikeButton({ initialLikes }: { initialLikes: number }) {
  const [likes, setLikes] = useState(initialLikes)

  return (
    <>
      <p>Total Likes: {likes}</p>
      <button
        onClick={async () => {
          const updatedLikes = await incrementLike()
          setLikes(updatedLikes)
        }}
      >
        Like
      </button>
    </>
  )
}
```

#### Showing a pending state

While executing a Server Function, you can show a loading indicator with React's `useActionState` hook. This hook returns a `pending` boolean:

```tsx
'use client'

import { useActionState, startTransition } from 'react'
import { createPost } from '@/app/actions'
import { LoadingSpinner } from '@/app/ui/loading-spinner'

export function Button() {
  const [state, action, pending] = useActionState(createPost, false)

  return (
    <button onClick={() => startTransition(action)}>
      {pending ? <LoadingSpinner /> : 'Create Post'}
    </button>
  )
}
```

Good to know: With the experimental `useOffline` config enabled, a Server Action interrupted by a connectivity drop stays pending and completes when the network returns.

#### Refresh data

This refreshes the client router, ensuring the UI reflects the latest state. The `refresh()` function does not revalidate tagged data. To revalidate tagged data, use `updateTag` or `revalidateTag` instead.

## Error handling · Route handlers · Project structure

### Error handling

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/10-error-handling.mdx)

Errors can be divided into two categories: expected errors and uncaught exceptions. This page will walk you through how you can handle these errors in your Next.js application.

#### Handling expected errors

Expected errors are those that can occur during the normal operation of the application, such as those from server-side form validation or failed requests. These errors should be handled explicitly and returned to the client.

#### Server Functions

You can use the `useActionState` hook to handle expected errors in Server Functions.

For these errors, avoid using `try`/`catch` blocks and throw errors. Instead, model expected errors as return values.

```ts
'use server'

export async function createPost(prevState: any, formData: FormData) {
  const title = formData.get('title')
  const content = formData.get('content')

  const res = await fetch('https://api.vercel.app/posts', {
    method: 'POST',
    body: { title, content },
  })
  const json = await res.json()

  if (!res.ok) {
    return { message: 'Failed to create post' }
  }
}
```

You can pass your action to the `useActionState` hook and use the returned `state` to display an error message.

#### Server Components

When fetching data inside of a Server Component, you can use the response to conditionally render an error message or `redirect`.

```tsx
export default async function Page() {
  const res = await fetch(`https://...`)
  const data = await res.json()

  if (!res.ok) {
    return 'There was an error.'
  }

  return '...'
}
```

#### Not found

You can call the `notFound` function within a route segment and use the `not-found.js` file to show a 404 UI.

```tsx
import { notFound } from 'next/navigation'
import { getPostBySlug } from '@/lib/posts'

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  return <div>{post.title}</div>
}
```

#### Handling uncaught exceptions

Uncaught exceptions are unexpected errors that indicate bugs or issues that should not occur during the normal flow of your application. These should be handled by throwing errors, which will then be caught by error boundaries.

#### Nested error boundaries

Next.js uses error boundaries to handle uncaught exceptions. Error boundaries catch errors in their child components and display a fallback UI instead of the component tree that crashed.

Errors will bubble up to the nearest parent error boundary. This allows for granular error handling by placing `error.tsx` files at different levels in the route hierarchy.

For component-level error recovery, the `catchError` function lets you create error boundaries that can wrap any part of your component tree:

```tsx
'use client'

import { catchError, type ErrorInfo } from 'next/error'

function ErrorFallback(props: { title: string }, { error, retry }: ErrorInfo) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div>
      <h2>{props.title}</h2>
      <p>{message}</p>
      <button onClick={() => retry()}>Try again</button>
    </div>
  )
}

export default catchError(ErrorFallback)
```

Then use the returned component as a wrapper in any layout or page:

```tsx
import ErrorBoundary from './custom-error-boundary'

export default function Component({ children }: { children: React.ReactNode }) {
  return <ErrorBoundary title="Dashboard Error">{children}</ErrorBoundary>
}
```

Error boundaries don't catch errors inside event handlers. They're designed to catch errors during rendering to show a fallback UI instead of crashing the whole app.

In general, errors in event handlers or async code aren’t handled by error boundaries because they run after rendering.

To handle these cases, catch the error manually and store it using `useState` or `useReducer`, then update the UI to inform the user.

Note that unhandled errors inside `startTransition` from `useTransition`, will bubble up to the nearest error boundary.

```tsx
'use client'

import { useTransition } from 'react'

export function Button() {
  const [pending, startTransition] = useTransition()

  const handleClick = () =>
    startTransition(() => {
      throw new Error('Exception')
    })

  return (
    <button type="button" onClick={handleClick}>
      Click me
    </button>
  )
}
```

#### Global errors

While less common, you can handle errors in the root layout using the `global-error.js` file, located in the root app directory, even when leveraging internationalization. Global error UI must define its own ` and ` tags, since it is replacing the root layout or template when active.

### Route handlers

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/15-route-handlers.mdx)

Adding AI to this app? Use the requested model and follow any SDK or provider integration the user specifies. Keep the app's existing provider integration unless the user asks to change it. Otherwise, if on Vercel, route model calls through Vercel AI Gateway, which authenticates with the deployment's OIDC token (no separate provider API key) and supports switching models or configuring fallbacks without changing SDKs. &gt; &gt; For AI Gateway, install `ai@7` and pass the model's `provider/model` ID to `streamText`. See How to call AI models.

Route Handlers allow you to create custom request handlers for a given route using the Web Request and Response APIs.

Good to know: Route Handlers are only available inside the `app` directory. They are the equivalent of API Routes inside the `pages` directory meaning you do not need to use API Routes and Route Handlers together.

#### Convention

Route Handlers are defined in a `route.js|ts` file inside the `app` directory:

```ts
export async function GET(request: Request) {}
```

Route Handlers can be nested anywhere inside the `app` directory, similar to `page.js` and `layout.js`. But there cannot be a `route.js` file at the same route segment level as `page.js`.

#### Supported HTTP Methods

The following HTTP methods are supported: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, and `OPTIONS`. If an unsupported method is called, Next.js will return a `405 Method Not Allowed` response.

#### Extended NextRequest and NextResponse APIs

In addition to supporting the native Request and Response APIs, Next.js extends them with `NextRequest` and `NextResponse` to provide convenient helpers for advanced use cases.

#### Caching

Good to know: The `dynamic` export is not supported when Cache Components is enabled. See caching GET handlers with Cache Components for the supported approach.

Good to know: Other supported HTTP methods are not cached, even if they are placed alongside a `GET` method that is cached, in the same file.

#### With Cache Components

When Cache Components is enabled, `GET` Route Handlers follow the same model as normal UI routes in your application. They run at request time by default, can be prerendered when they don't access uncached or runtime data, and you can use `use cache` to include uncached data in the static response.

Static example - doesn't access uncached or runtime data, so it will be prerendered at build time:

```tsx
export async function GET() {
  return Response.json({
    projectName: 'Next.js',
  })
}
```

Dynamic example - reads a random value. During the build, prerendering stops when `Math.random()` is called, deferring to request-time rendering:

```tsx
export async function GET() {
  return Response.json({
    randomNumber: Math.random(),
  })
}
```

Runtime data example - accesses request-specific data. Prerendering terminates when runtime APIs like `headers()` are called:

```tsx
import { headers } from 'next/headers'

export async function GET() {
  const headersList = await headers()
  const userAgent = headersList.get('user-agent')

  return Response.json({ userAgent })
}
```

Good to know: Prerendering stops if the `GET` handler accesses network requests, database queries, async file system operations, request object properties (like `req.url`, `request.headers`, `request.cookies`, `request.body`), runtime APIs like `cookies()`, `headers()`, `connection()`, or random values and timestamps.

Cached example - accesses uncached data (database query) but caches it with `use cache`, allowing it to be included in the prerendered response:

```tsx
import { cacheLife } from 'next/cache'

export async function GET() {
  const products = await getProducts()
  return Response.json(products)
}

async function getProducts() {
  'use cache'
  cacheLife('hours')

  return await db.query('SELECT * FROM products')
}
```

Good to know: `use cache` cannot be used directly inside a Route Handler body; extract it to a helper function. Cached responses revalidate according to `cacheLife` when a new request arrives.

#### Special Route Handlers

Special Route Handlers like `sitemap.ts`, `opengraph-image.tsx`, and `icon.tsx`, and other metadata files remain static by default unless they use Request-time APIs or dynamic config options.

#### Route Resolution

You can consider a `route` the lowest level routing primitive.

They do not participate in layouts or client-side navigations like `page`. Link to them with a plain ` element instead of `.

There cannot be a `route.js` file at the same route as `page.js`.

Each `route.js` or `page.js` file takes over all HTTP verbs for that route.

```tsx
export default function Page() {
  return <h1>Hello, Next.js!</h1>
}

// Conflict
// `app/route.ts`
export async function POST(request: Request) {}
```

#### Route Context Helper

In TypeScript, you can type the `context` parameter for Route Handlers with the globally available `RouteContext` helper:

```ts
import type { NextRequest } from 'next/server'

export async function GET(_req: NextRequest, ctx: RouteContext<'/users/[id]'>) {
  const { id } = await ctx.params
  return Response.json({ id })
}
```

Good to know &gt; &gt; - Types are generated during `next dev`, `next build` or `next typegen`.

### Project structure

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/02-project-structure.mdx)

#### Top-level folders

Top-level folders are used to organize your application's code and static assets.

#### Top-level files

Top-level files are used to configure your application, manage dependencies, run proxy, integrate monitoring tools, and define environment variables.

#### Routing Files

Add `page` to expose a route, `layout` for shared UI such as header, nav, or footer, `loading` for skeletons, `error` for error boundaries, and `route` for APIs.

#### Nested routes

Folders define URL segments. Nesting folders nests segments. Layouts at any level wrap their child segments. A route becomes public when a `page` or `route` file exists.

#### Route groups and private folders

Organize code without changing URLs with route groups `(group)`, and colocate non-routable files with private folders `_folder`.

#### Parallel and Intercepted Routes

These features fit specific UI patterns, such as slot-based layouts or modal routing.

Use `@slot` for named slots rendered by a parent layout. Use intercept patterns to render another route inside the current layout without changing the URL, for example, to show a details view as a modal over a list.

#### Organizing your project

Next.js is unopinionated about how you organize and colocate your project files. But it does provide several features to help you organize your project.

#### Component hierarchy

`not-found.js` (React error boundary for "not found" UI)

The components are rendered recursively in nested routes, meaning the components of a route segment will be nested inside the components of its parent segment.

#### Colocation

In the `app` directory, nested folders define route structure. Each folder represents a route segment that is mapped to a corresponding segment in a URL path.

However, even though route structure is defined through folders, a route is not publicly accessible until a `page.js` or `route.js` file is added to a route segment.

And, even when a route is made publicly accessible, only the content returned by `page.js` or `route.js` is sent to the client.

This means that project files can be safely colocated inside route segments in the `app` directory without accidentally being routable.

Good to know: While you can colocate your project files in `app` you don't have to. If you prefer, you can keep them outside the `app` directory.

#### Private folders

Private folders can be created by prefixing a folder with an underscore: `_folderName`

This indicates the folder is a private implementation detail and should not be considered by the routing system, thereby opting the folder and all its subfolders out of routing.

Separating UI logic from routing logic.

Consistently organizing internal files across a project and the Next.js ecosystem.

Sorting and grouping files in code editors.

Avoiding potential naming conflicts with future Next.js file conventions.

Good to know: &gt; &gt; - While not a framework convention, you might also consider marking files outside private folders as "private" using the same underscore pattern. &gt; - You can create URL segments that start with an underscore by prefixing the folder name with `%5F` (the URL-encoded form of an underscore): `%5FfolderName`. &gt; - If you don't use private folders, it would be helpful to know Next.js special file conventions to prevent unexpected naming conflicts.

#### Route groups

Route groups can be created by wrapping a folder in parenthesis: `(folderName)`

This indicates the folder is for organizational purposes and should not be included in the route's URL path.

Organizing routes by site section, intent, or team. e.g. marketing pages, admin pages, etc.

Creating multiple nested layouts in the same segment, including multiple root layouts

Adding a layout to a subset of routes in a common segment

## Layouts and pages · Caching without cache components · Linking and navigating

### Layouts and pages

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/03-layouts-and-pages.mdx)

Next.js uses file-system based routing, meaning you can use folders and files to define routes. This page will guide you through how to create layouts and pages, and link between them.

#### Creating a layout

A layout is UI that is shared between multiple pages. On navigation, layouts preserve state, remain interactive, and do not rerender.

You can define a layout by default exporting a React component from a `layout` file. The component should accept a `children` prop which can be a page or another layout.

For example, to create a layout that accepts your index page as child, add a `layout` file inside the `app` directory:

```tsx
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {/* Layout UI */}
        {/* Place children where you want to render a page or nested layout */}
        <main>{children}</main>
      </body>
    </html>
  )
}
```

The layout above is called a root layout because it's defined at the root of the `app` directory. The root layout is required and must contain `html` and `body` tags.

#### Creating a nested route

Folders are used to define the route segments that map to URL segments.

Files (like `page` and `layout`) are used to create UI that is shown for a segment.

To create nested routes, you can nest folders inside each other. For example, to add a route for `/blog`, create a folder called `blog` in the `app` directory. Then, to make `/blog` publicly accessible, add a `page.tsx` file:

```tsx
// Dummy imports
import { getPosts } from '@/lib/posts'
import { Post } from '@/ui/post'

export default async function Page() {
  const posts = await getPosts()

  return (
    <ul>
      {posts.map((post) => (
        <Post key={post.id} post={post} />
      ))}
    </ul>
  )
}
```

You can continue nesting folders to create nested routes. For example, to create a route for a specific blog post, create a new `[slug]` folder inside `blog` and add a `page` file:

```tsx
export function generateStaticParams() {}

export default function Page() {
  return <h1>Hello, Blog Post Page!</h1>
}
```

Wrapping a folder name in square brackets (e.g. `[slug]`) creates a dynamic route segment which is used to generate multiple pages from data. e.g. blog posts, product pages, etc.

#### Nesting layouts

By default, layouts in the folder hierarchy are also nested, which means they wrap child layouts via their `children` prop. You can nest layouts by adding `layout` inside specific route segments (folders).

For example, to create a layout for the `/blog` route, add a new `layout` file inside the `blog` folder.

```tsx
export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <section>{children}</section>
}
```

If you were to combine the two layouts above, the root layout (`app/layout.js`) would wrap the blog layout (`app/blog/layout.js`), which would wrap the blog (`app/blog/page.js`) and blog post page (`app/blog/[slug]/page.js`).

#### Creating a dynamic segment

Dynamic segments allow you to create routes that are generated from data. For example, instead of manually creating a route for each individual blog post, you can create a dynamic segment to generate the routes based on blog post data.

To create a dynamic segment, wrap the segment (folder) name in square brackets: `[segmentName]`. For example, in the `app/blog/[slug]/page.tsx` route, the `[slug]` is the dynamic segment.

```tsx
export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await getPost(slug)

  return (
    <div>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </div>
  )
}
```

Nested layouts within Dynamic Segments can also access the `params` props.

#### Rendering with search params

In a Server Component page, you can access search parameters using the `searchParams` prop:

```tsx
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const filters = (await searchParams).filters
}
```

Using `searchParams` opts your page into dynamic rendering because it requires an incoming request to read the search parameters from.

Client Components can read search params using the `useSearchParams` hook.

#### What to use and when

Use the `searchParams` prop when you need search parameters to load data for the page (e.g. pagination, filtering from a database).

Use `useSearchParams` when search parameters are used only on the client (e.g. filtering a list already loaded via props).

As a small optimization, you can use `new URLSearchParams(window.location.search)` in callbacks or event handlers to read search params without triggering re-renders.

#### Linking between pages

You can use the  component to navigate between routes.  is a built-in Next.js component that extends the HTML  tag to provide prefetching and client-side navigation.

For example, to generate a list of blog posts, import  from next/link and pass a href prop to the component:

```tsx
import Link from 'next/link'
import { getPosts } from '@/lib/posts'

export default async function Posts() {
  const posts = await getPosts()

  return (
    <ul>
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </li>
      ))}
    </ul>
  )
}
```

Good to know:  is the primary way to navigate between routes in Next.js. You can also use the useRouter hook for more advanced navigation.

### Caching without cache components

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/caching-without-cache-components.mdx)

This guide assumes you are not using Cache Components which was introduced in version 16 under the `cacheComponents` flag.

#### Caching fetch requests

By default, `fetch` requests are not cached. You can cache individual requests by setting the `cache` option to `'force-cache'`.

```tsx
export default async function Page() {
  const data = await fetch('https://...', { cache: 'force-cache' })
}
```

#### unstable_cache for non-fetch functions

`unstable_cache` allows you to cache the result of database queries and other async functions that don't use `fetch`. Wrap `unstable_cache` around the function:

```ts
import { unstable_cache } from 'next/cache'
import { db } from '@/lib/db'

export const getCachedUser = unstable_cache(
  async (id: string) => {
    return db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .then((res) => res[0])
  },
  ['user'], // cache key prefix
  {
    tags: ['user'],
    revalidate: 3600,
  }
)
```

`tags`: an array of tags for on-demand revalidation with `revalidateTag`.

`revalidate`: the number of seconds before the cache is revalidated.

#### Route segment config

You can configure caching behavior at the route level by exporting config options from a Page, Layout, or Route Handler.

#### dynamic

Change the dynamic behavior of a layout or page to fully static or fully dynamic.

```tsx
export const dynamic = 'auto'
// 'auto' | 'force-dynamic' | 'error' | 'force-static'
```

`'auto'` (default): The default option to cache as much as possible without preventing any components from opting into dynamic behavior.

Setting the option of every `fetch()` request in a layout or page to `{ cache: 'force-cache' }`.

Setting the segment config to `fetchCache = 'only-cache'`.

`'force-static'`: Force prerendering and cache the data of a layout or page by forcing `cookies`, `headers()` and `useSearchParams()` to return empty values. It is possible to `revalidate`, `revalidatePath`, or `revalidateTag`, in pages or layouts rendered with `force-static`.

#### fetchCache

This is an advanced option that should only be used if you specifically need to override the default behavior.

A `fetch` request that sets no `cache` option is fetched once during `next build` if it is reachable before any Request-time APIs are used, because the route is prerendered up to that point. Requests discovered after a Request-time API run on every request.

`fetchCache` allows you to override the default `cache` option of all `fetch` requests in a layout or page.

```tsx
export const fetchCache = 'auto'
// 'auto' | 'default-cache' | 'only-cache'
// 'force-cache' | 'force-no-store' | 'default-no-store' | 'only-no-store'
```

`'auto'` (default): The default option to cache `fetch` requests before Request-time APIs with the `cache` option they provide and not cache `fetch` requests after Request-time APIs.

`'default-cache'`: Allow any `cache` option to be passed to `fetch` but if no option is provided then set the `cache` option to `'force-cache'`. This means that even `fetch` requests after Request-time APIs are considered static.

`'only-cache'`: Ensure all `fetch` requests opt into caching by changing the default to `cache: 'force-cache'` if no option is provided and causing an error if any `fetch` requests use `cache: 'no-store'`.

`'force-cache'`: Ensure all `fetch` requests opt into caching by setting the `cache` option of all `fetch` requests to `'force-cache'`.

`'default-no-store'`: Allow any `cache` option to be passed to `fetch` but if no option is provided then set the `cache` option to `'no-store'`. This means that even `fetch` requests before Request-time APIs are considered dynamic.

`'only-no-store'`: Ensure all `fetch` requests opt out of caching by changing the default to `cache: 'no-store'` if no option is provided and causing an error if any `fetch` requests use `cache: 'force-cache'`

`'force-no-store'`: Ensure all `fetch` requests opt out of caching by setting the `cache` option of all `fetch` requests to `'no-store'`. This forces all `fetch` requests to be re-fetched every request even if they provide a `'force-cache'` option.

#### Cross-route segment behavior

Any options set across each layout and page of a single route need to be compatible with each other.

If both the `'only-cache'` and `'force-cache'` are provided, then `'force-cache'` wins. If both `'only-no-store'` and `'force-no-store'` are provided, then `'force-no-store'` wins. The force option changes the behavior across the route so a single segment with `'force-*'` would prevent any errors caused by `'only-*'`.

A combination of `'only-cache'` and `'only-no-store'` in a single route is not allowed.

A combination of `'force-cache'` and `'force-no-store'` in a single route is not allowed.

A parent cannot provide `'default-no-store'` if a child provides `'auto'` or `'*-cache'` since that could make the same fetch have different behavior.

It is generally recommended to leave shared parent layouts as `'auto'` and customize the options where child segments diverge.

### Linking and navigating

[Source · vercel/next.js](https://github.com/vercel/next.js/blob/canary/docs/01-app/01-getting-started/04-linking-and-navigating.mdx)

In Next.js, routes are rendered on the server by default. This often means the client has to wait for a server response before a new route can be shown. Next.js comes with built-in prefetching, streaming, and client-side transitions ensuring navigation stays fast and responsive.

This guide explains how navigation works in Next.js and how you can optimize it for dynamic routes and slow networks.

#### Server Rendering

In Next.js, Layouts and Pages are React Server Components by default. On initial and subsequent navigations, the Server Component Payload is generated on the server before being sent to the client.

Prerendering happens at build time or during revalidation and the result is cached.

Dynamic Rendering happens at request time in response to a client request.

The trade-off of server rendering is that the client must wait for the server to respond before the new route can be shown. Next.js addresses this delay by prefetching routes the user is likely to visit and performing client-side transitions.

Good to know: HTML is also generated for the initial visit.

#### Prefetching

Prefetching is the process of loading a route in the background before the user navigates to it. This makes navigation between routes in your application feel instant, because by the time a user clicks on a link, the data to render the next route is already available client side.

Next.js automatically prefetches routes linked with the  component when they enter the user's viewport.

```tsx
import Link from 'next/link'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <nav>
          {/* Prefetched when the link is hovered or enters the viewport */}
          <Link href="/blog">Blog</Link>
          {/* No prefetching */}
          <a href="/contact">Contact</a>
        </nav>
        {children}
      </body>
    </html>
  )
}
```

Static Route: the full route is prefetched.

Dynamic Route: prefetching is skipped, or the route is partially prefetched if `loading.tsx` is present.

By skipping or partially prefetching dynamic routes, Next.js avoids unnecessary work on the server for routes the users may never visit. However, waiting for a server response before navigation can give the users the impression that the app is not responding.

Good to know: See the Prefetching guide for the full behavior, including how to control prefetching per link and how it changes when you adopt Partial Prefetching. To include URL-dependent content in a link's prefetch, see Optimizing prefetching.

To improve the navigation experience to dynamic routes, you can use streaming.

#### Streaming

Streaming allows the server to send parts of a dynamic route to the client as soon as they're ready, rather than waiting for the entire route to be rendered. This means users see something sooner, even if parts of the page are still loading. See the Streaming guide for a deep dive into how streaming works in Next.js.

For dynamic routes, it means they can be partially prefetched. That is, shared layouts and loading skeletons can be requested ahead of time.

To use streaming, create a `loading.tsx` in your route folder:

```tsx
export default function Loading() {
  // Add fallback UI that will be shown while the route is loading.
  return <LoadingSkeleton />
}
```

Behind the scenes, Next.js will automatically wrap the page.tsx contents in a  boundary. The prefetched fallback UI will be shown while the route is loading, and swapped for the actual content once ready.

Good to know: You can also use  to create loading UI for nested components.

Immediate navigation and visual feedback for the user.

Shared layouts remain interactive and navigation is interruptible.

Improved Core Web Vitals: TTFB, FCP, and TTI.

To further improve the navigation experience, Next.js performs a client-side transition with the  component.

#### Client-side transitions

Traditionally, navigation to a server-rendered page triggers a full page load. This clears state, resets scroll position, and blocks interactivity.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- vercel/next.js contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
