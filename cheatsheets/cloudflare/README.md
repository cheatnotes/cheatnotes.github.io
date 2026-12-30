# Cloudflare Workers Cheat Sheet

Build a serverless JSON endpoint, test HTTP methods and inspect response headers locally.

## Cloudflare Workers commands

Use Wrangler v4 installed in the current Workers project with a committed lockfile. Replace lab-worker and binding names with those in your configuration. Local storage and remote storage are distinct. Explicitly select the target before running migrations or publishing.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://developers.cloudflare.com/workers/wrangler/commands/) · 33 commands

### Identity and local development

**Check** · Confirm the project version before using v4 commands.

```bash
npx wrangler --version
```

**Change** · Authorize a local workstation through the browser flow.

```bash
npx wrangler login
```

**Check** · Verify the account and token permissions available to Wrangler.

```bash
npx wrangler whoami
```

**Change** · Start the local runtime for trusted project code. Check whether any bindings still use remote services.

```bash
npx wrangler dev --local --port 8787
```

**Check** · Inspect the status and headers of the local health route from a second terminal.

```bash
curl -i http://127.0.0.1:8787/health
```

**Change** · Regenerate TypeScript declarations after changing bindings or compatibility settings.

```bash
npx wrangler types
```

**Change** · Build a local upload bundle for size and dependency review without publishing.

```bash
npx wrangler deploy --dry-run --outdir ./preview-bundle
```

### Releases and logs

**Check** · Identify the versions currently receiving traffic.

```bash
npx wrangler deployments list --name lab-worker
```

**Check** · Find uploaded versions, including those without a deployment.

```bash
npx wrangler versions list --name lab-worker
```

**Check** · Review one version's metadata and bindings before rollout.

```bash
npx wrangler versions view "$VERSION_ID" --name lab-worker
```

**Change** · Upload an immutable version for later activation without shifting traffic.

```bash
npx wrangler versions upload --name lab-worker
```

**Change** · Publish to the configured staging environment. Verify its routes and non-inherited bindings first.

```bash
npx wrangler deploy --env staging
```

**Check** · Stream recent requests privately and stop with Ctrl+C.

```bash
npx wrangler tail lab-worker --format pretty
```

**Check** · Limit live diagnostics to requests ending in an error.

```bash
npx wrangler tail lab-worker --status error
```

**Change** · Restore a compatible known-good version. Database schema and external state remain unchanged.

```bash
npx wrangler rollback "$VERSION_ID" --name lab-worker
```

**Check** · Audit secret binding names without printing their contents.

```bash
npx wrangler secret list --name lab-worker
```

**Change** · Provide a secret interactively. This can create an immediately active deployment.

```bash
npx wrangler secret put API_TOKEN --name lab-worker
```

### KV and D1

**Check** · Locate namespace IDs before configuring a binding.

```bash
npx wrangler kv namespace list
```

**Change** · Create a remote namespace and record its ID in project configuration.

```bash
npx wrangler kv namespace create LAB_CACHE
```

**Change** · Write a local test value using an existing binding.

```bash
npx wrangler kv key put --binding LAB_CACHE --local demo hello
```

**Check** · Read that local value as text to verify serialization.

```bash
npx wrangler kv key get --binding LAB_CACHE --local demo --text
```

**Remove** · Delete only the local test key.

```bash
npx wrangler kv key delete --binding LAB_CACHE --local demo
```

**Check** · Map remote database names to IDs.

```bash
npx wrangler d1 list
```

**Check** · Review the database configuration before targeting it.

```bash
npx wrangler d1 info lab-db
```

**Change** · Generate a local migration file for a reviewed schema change.

```bash
npx wrangler d1 migrations create lab-db add_orders
```

**Check** · Find unapplied changes in the development database.

```bash
npx wrangler d1 migrations list lab-db --local
```

**Change** · Rehearse migration order on local data before scheduling any remote change.

```bash
npx wrangler d1 migrations apply lab-db --local
```

**Check** · Verify the local schema without modifying rows.

```bash
npx wrangler d1 execute lab-db --local --command "SELECT name FROM sqlite_master WHERE type='table'"
```

### R2 and queues

**Check** · Check existing object storage buckets in the active account.

```bash
npx wrangler r2 bucket list
```

**Change** · Upload one test object to an existing remote bucket. Check for a key collision first.

```bash
npx wrangler r2 object put lab-assets/test.txt --file ./test.txt --remote
```

**Change** · Download a remote object into a fresh local path.

```bash
npx wrangler r2 object get lab-assets/test.txt --file ./received.txt --remote
```

**Check** · Review existing queues before configuring producers or consumers.

```bash
npx wrangler queues list
```

**Change** · Revoke the local OAuth authorization when leaving a shared machine.

```bash
npx wrangler logout
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Worker` | Edge request handler |
| `Request` | Incoming HTTP message |
| `Response` | Outgoing HTTP message |
| `compatibility_date` | Runtime behavior baseline |

## Before you start

Use Node.js with npm and Wrangler. The development server runs locally. No deployment is required.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `wrangler.jsonc`

```json
{
  "name": "notes-preview",
  "main": "worker.mjs",
  "compatibility_date": "2025-05-01"
}
```

### `worker.mjs`

```javascript
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== "/status") return new Response("Missing", {status: 404});
    if (request.method !== "GET") {
      return new Response("GET required", {status: 405, headers: {Allow: "GET"}});
    }
    return Response.json({ready: true}, {headers: {"Cache-Control": "no-store"}});
  }
};
```

## Start Wrangler

```bash
npx wrangler dev --port 8787
```

Leave Wrangler running and check the local address. A request to the root path returns 404 by design.

## Check three outcomes

```bash
curl -i http://localhost:8787/status
curl -i -X POST http://localhost:8787/status
curl -i http://localhost:8787/missing
```

Expect 200, 405 and 404 in order. The successful response disables caching because it describes a current condition. The 405 response advertises GET.

## Troubleshooting

**Wrong entry point** — Run Wrangler in the directory containing wrangler.jsonc and worker.mjs.

**Stale result** — Check the response headers and whether another local server owns port 8787.

## Further reading

[Cloudflare Workers documentation](https://developers.cloudflare.com/workers/wrangler/commands/)


## Practice lab

### A Worker returns stale data

Compare a direct request with repeated requests to the same route. Inspect the cache headers and cache key, including query parameters. Confirm which environment supplied the binding and verify that an updated deployment receives the request.

## Cloudflare Workers reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Testing · Testing · Best practices · Get started · Guide

### Testing · Testing

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/testing/index.mdx)

#### Testing

The Workers platform provides complementary tools for testing different parts of your application. For most projects, use the Workers Vitest integration for unit tests and the test server for integration tests.

#### Unit tests

Use the Workers Vitest integration for fast feedback while testing individual functions and modules. Tests run inside the Workers runtime, so your test code can access bindings and runtime APIs directly.

Fast feedback while testing individual functions and modules.

Direct assertions against binding state, such as values written to KV, R2, D1, or Durable Objects.

Direct calls to Durable Objects and other runtime APIs.

To set up unit tests, refer to Write your first Vitest test. To check which bindings run offline in Miniflare and how to mock remote-only bindings such as Workers AI and Vectorize in CI, refer to Offline and local binding support.

#### Integration tests

Use the test server to exercise one or more Workers as a whole and test how they interact with each other and with external services.

Confidence from exercising production Worker builds.

Coverage through configured HTTP routes across Workers.

Compatibility with any Node.js test runner and tools such as Playwright or MSW.

To set up integration tests, refer to Get started with the test server.

### Best practices

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/best-practices.mdx)

Best practices for Workers based on production patterns, Cloudflare's own internal usage, and common issues seen across the developer community.

#### Keep your compatibility date current

The `compatibility_date` controls which runtime features and bug fixes are available to your Worker. Setting it to today's date on new projects ensures you get the latest behavior. Periodically updating it on existing projects gives you access to new APIs and fixes without changing your code.

```jsonc
{
	"name": "my-worker",
	"main": "src/index.ts",
	"upload_source_maps": true,
	"compatibility_date": "$today",
	"compatibility_flags": ["nodejs_compat"],
}
```

#### Enable nodejs_compat

The `nodejs_compat` compatibility flag gives your Worker access to Node.js built-in modules like `node:crypto`, `node:buffer`, `node:stream`, and others. Many libraries depend on these modules, and enabling this flag avoids cryptic import errors at runtime.

#### Enable source maps

Enable source maps for every JavaScript or TypeScript Worker. Captured exception stack traces then point to your original files and lines.

```toml
upload_source_maps = true
```

If a framework or custom build tool bundles your Worker, enable external source maps in its server build too. With Vite, configure the Worker environment's `build.sourcemap` setting. Keep server maps out of public assets.

#### Generate binding types with wrangler types

Do not hand-write your `Env` interface. Run `wrangler types` to generate a type definition file that matches your actual Wrangler configuration. This catches mismatches between your config and code at compile time instead of at deploy time.

Re-run `wrangler types` whenever you add or rename a binding.

```ts
// ✅ Good: Env is generated by wrangler types and always matches your config
// Do not manually define Env — it drifts from your actual bindings

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		// env.MY_KV, env.MY_BUCKET, etc. are all correctly typed
		const value = await env.MY_KV.get("key");
		return new Response(value);
	},
} satisfies ExportedHandler<Env>;
```

#### Store secrets with wrangler secret, not in source

Secrets (API keys, tokens, database credentials) must never appear in your Wrangler configuration or source code. Use `wrangler secret put` to store them securely, and access them through `env` at runtime. For local development, use a `.env` file (and make sure it is in your `.gitignore`). For more information, refer to Environment variables.

For providers that support OpenID Connect (OIDC) workload identity federation — such as AWS, Google Cloud, Anthropic, and OpenAI — prefer Federated credentials (OIDC) so you do not store static API keys at all.

#### Configure environments deliberately

Each environment is treated separately. Bindings and vars need to be declared per environment and are not inherited. Refer to non-inheritable keys. The root Worker (without an environment suffix) is a separate deployment. If you do not intend to use it, do not deploy without specifying an environment using `--env`.

#### Set up custom domains or routes correctly

Custom domains: The Worker is the origin. Cloudflare creates DNS records and SSL certificates automatically. Use this when your Worker handles all traffic for a hostname.

Routes: The Worker runs in front of an existing origin server. You must have a Cloudflare proxied (orange-clouded) DNS record for the hostname before adding a route.

The most common mistake with routes is missing the DNS record. Without a proxied DNS record, requests to the hostname return `ERR_NAME_NOT_RESOLVED` and never reach your Worker. If you do not have a real origin, add a proxied `AAAA` record pointing to `100::` as a placeholder.

```jsonc
{
	"name": "my-worker",
	"main": "src/index.ts",
	"upload_source_maps": true,
	"compatibility_date": "$today",
	"compatibility_flags": ["nodejs_compat"],

	// Option 1: Custom domain — Worker is the origin, DNS is managed automatically
	"routes": [{ "pattern": "api.example.com", "custom_domain": true }],

	// Option 2: Route — Worker runs in front of an existing origin
	// Requires a proxied DNS record for shop.example.com
	// "routes": [
	// 	{ "pattern": "shop.example.com/*", "zone_name": "example.com" }
	// ]
}
```

#### Stream request and response bodies

Regardless of memory limits, streaming large requests and responses is a best practice in any language. It reduces peak memory usage and improves time-to-first-byte. Workers have a 128 MB memory limit, so buffering an entire body with `await response.text()` or `await request.arrayBuffer()` will crash your Worker on large payloads.

For request bodies you do consume entirely (JSON payloads, file uploads), enforce a maximum size before reading. This prevents clients from sending data you do not want to process.

Stream data through your Worker using `TransformStream` to pipe from a source to a destination without holding it all in memory.

```ts
// 🔴 Bad: buffers the entire response body in memory
const badHandler = {
	async fetch(request: Request, env: Env): Promise<Response> {
		const response = await fetch("https://api.example.com/large-dataset");
		const text = await response.text();
		return new Response(text);
	},
} satisfies ExportedHandler<Env>;

// ✅ Good: stream the response body through without buffering
export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const response = await fetch("https://api.example.com/large-dataset");
		return new Response(response.body, response);
	},
} satisfies ExportedHandler<Env>;
```

When you need to concatenate multiple responses (for example, fetching data from several upstream APIs), pipe each body sequentially into a single writable stream. This avoids buffering any of the responses in memory.

#### Use waitUntil for work after the response

`ctx.waitUntil()` lets you perform work after the response is sent to the client, such as analytics, cache writes, logging, or webhook notifications. This keeps your response fast while still completing background tasks.

Use `ctx.waitUntil()` only for work that does not affect the response. If the response depends on the work, `await` it before returning the response or stream the response as the work completes. A Worker that is still streaming a response body remains active without `ctx.waitUntil()`.

There are two common pitfalls: destructuring `ctx` (which loses the `this` binding and throws "Illegal invocation"), and exceeding the 30-second `waitUntil()` time limit after the response is sent or the client disconnects.

#### Use bindings for Cloudflare services, not REST APIs

Some Cloudflare services like R2, KV, D1, Queues, and Workflows are available as bindings. Bindings are direct, in-process references that require no network hop, no authentication, and no extra latency. Using the REST API from within a Worker wastes time and adds unnecessary complexity.

#### Use Queues and Workflows for async and background work

Use Queues when you need to decouple a producer from a consumer. Queues are a message broker: one Worker sends a message, another Worker processes it later. They are the right choice for fan-out (one event triggers many consumers), buffering and batching (aggregate messages before writing to a downstream service), and simple single-step background jobs (send an email, fire a webhook, write a log). Queues provide at-least-once delivery with configurable retries per message.

### Get started · Guide

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/get-started/guide.mdx)

#### Guide

Set up and deploy your first Worker with Wrangler, the Cloudflare Developer Platform CLI.

This guide will instruct you through setting up and deploying your first Worker.

#### 1. Create a new Worker project

Open a terminal window and run C3 to create your Worker project. C3 (`create-cloudflare-cli`) is a command-line tool designed to help you set up and deploy new applications to Cloudflare.

Now, you have a new project set up. Move into that project folder.

```sh
cd my-first-worker
```

`wrangler.jsonc`: Your Wrangler configuration file. C3 enables source map uploads for JavaScript and TypeScript projects so captured exception stacks point to your original code.

`index.js` (in `/src`): A minimal `'Hello World!'` Worker written in ES module syntax.

`package.json`: A minimal Node dependencies configuration file.

`package-lock.json`: Refer to `npm` documentation on `package-lock.json`.

In addition to creating new projects from C3 templates, C3 also supports creating new projects from existing Git repositories. To create a new project from an existing Git repository, open your terminal and run:

```sh
npm create cloudflare@latest -- --template <SOURCE>
```

`wrangler.jsonc` See sample Wrangler configuration

`src/` containing a worker script referenced from `wrangler.jsonc`

#### 2. Develop with Wrangler CLI

C3 installs Wrangler, the Workers command-line interface, in Workers projects by default. Wrangler lets you to create, test, and deploy your Workers projects.

After you have created your first Worker, run the `wrangler dev` command in the project directory to start a local server for developing your Worker. This will allow you to preview your Worker locally during development.

```sh
npx wrangler dev
```

If you have never used Wrangler before, it will open your web browser so you can login to your Cloudflare account.

Go to to view your Worker.

If you have issues with this step or you do not have access to a browser interface, refer to the `wrangler login` documentation.

#### 3. Write code

With your new project generated and running, you can begin to write and edit your code.

Find the `src/index.js` file. `index.js` will be populated with the code below:

```js
export default {
	async fetch(request, env, ctx) {
		return new Response("Hello World!");
	},
};
```

This code block consists of a few different parts.

This `fetch()` handler will be called when your Worker receives an HTTP request. You can define additional event handlers in the exported object to respond to different types of events. For example, add a `scheduled()` handler to respond to Worker invocations via a Cron Trigger.

Additionally, the `fetch` handler will always be passed three parameters: `request`, `env` and `context`.

The Workers runtime expects `fetch` handlers to return a `Response` object or a Promise which resolves with a `Response` object. In this example, you will return a new `Response` with the string `"Hello World!"`.

Replace the content in your current `index.js` file with the content below, which changes the text output.

```js
export default {
	async fetch(request, env, ctx) {
		return new Response("Hello Worker!");
	},
};
```

Then, save the file and reload the page. Your Worker's output will have changed to the new text.

You saved the changes to `index.js`.

You reloaded your browser.

#### 4. Deploy your project

Deploy your Worker via Wrangler to a `*.workers.dev` subdomain or a Custom Domain.

```sh
npx wrangler deploy
```

If you have not configured any subdomain or domain, Wrangler will prompt you during the publish process to set one up.

Preview your Worker at `..workers.dev`.

If you see `523` errors when pushing your `*.workers.dev` subdomain for the first time, wait a minute or so and the errors will resolve themselves.

Push your project to an Artifacts, GitHub, or GitLab repository, then connect to builds to enable automatic builds and deployments.

Visit the Cloudflare dashboard for simpler editing.

Review our Examples and Tutorials for inspiration.

Set up bindings to allow your Worker to interact with other resources and unlock new functionality.

Learn how to test and debug your Workers.

Read about Workers limits and pricing.

Set a spending limit or email alert to help control Workers usage costs across your account.

## Cache · Context · Request

### Cache

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/runtime-apis/cache.mdx)

#### Background

The Cache API allows fine grained control of reading and writing from the Cloudflare global network cache.

The Cache API is a programmatic interface for reading from and writing to Cloudflare's cache from inside a Worker. To cache responses from your Worker so that Cloudflare returns them without executing your Worker, use Workers Caching instead. The two mechanisms are independent.

The Cache API is available globally but the contents of the cache do not replicate outside of the originating data center. A `GET /users` response can be cached in the originating data center, but will not exist in another data center unless it has been explicitly created.

The `cache.put` method is not compatible with tiered caching. Refer to Cache API for more information. To perform tiered caching, use the fetch API.

Workers deployed to custom domains have access to functional `cache` operations. So do Pages functions, whether attached to custom domains or `*.pages.dev` domains.

However, any Cache API operations in the Cloudflare Workers dashboard editor and Playground previews will have no impact.

This individualized zone cache object differs from Cloudflare’s Global CDN. For details, refer to How the cache works.

#### Accessing Cache

The `caches.default` API is strongly influenced by the web browsers’ Cache API, but there are some important differences. For instance, Cloudflare Workers runtime exposes a single global cache object.

```js
let cache = caches.default;
await cache.match(request);
```

You may create and manage additional Cache instances via the `caches.open` method.

```js
let myCache = await caches.open('custom:cache');
await myCache.match(request);
```

#### Headers

Controls caching directives. This is consistent with Cloudflare Cache-Control Directives. Refer to Edge TTL for a list of HTTP response codes and their TTL when `Cache-Control` directives are not present.

Allows resource purging by tag(s) later. `cache.match()` does not include this header in the response it returns.

Allows `cache.match()` to evaluate conditional requests with `If-None-Match`.

A string that specifies when the resource becomes invalid.

Allows `cache.match()` to evaluate conditional requests with `If-Modified-Since`.

This differs from the web browser Cache API as they do not honor any headers on the request or response.

Responses with `Set-Cookie` headers are never cached, because this sometimes indicates that the response contains unique data. To store a response with a `Set-Cookie` header, either delete that header or set `Cache-Control: private=Set-Cookie` on the response before calling `cache.put()`.

Use the `Cache-Control` method to store the response without the `Set-Cookie` header.

#### Put

put(request, response) : Promise

Attempts to add a response to the cache, using the given request as the key. Returns a promise that resolves to `undefined` regardless of whether the cache successfully stored the response.

The `stale-while-revalidate` and `stale-if-error` directives are not supported when using the `cache.put` or `cache.match` methods.

Responses returned by `cache.match()` do not include the `Cache-Tag` header. If you pass a matched response back to `cache.put()`, for example after revalidating it with your origin, set `Cache-Tag` on the response first.

Otherwise, a purge by tag that runs between your `match()` and `put()` calls leaves the new entry without tags. Later purges by tag do not remove that entry. A purge by URL does.

To keep tags on every write, copy them into a custom header when you first store the response. Then restore `Cache-Tag` from that header before each `put()`.

#### Parameters

Either a string or a `Request` object to serve as the key. If a string is passed, it is interpreted as the URL for a new Request object.

A `Response` object to store under the given key.

#### Invalid parameters

The `request` passed is a method other than `GET`.

The `response` passed has a `status` of `206 Partial Content`.

The `response` passed contains the header `Vary: *`. The value of the `Vary` header is an asterisk (`*`). Refer to the Cache API specification for more information.

#### Errors

`cache.put` returns a `413` error if `Cache-Control` instructs not to cache or if the response is too large.

The cache key does not include the query string (for example, a custom cache key set via Workers or Page Rules that strips the query string).

The `Location` header in the redirect response contains the request's query string.

This is a cache-poisoning mitigation. To cache redirect responses with query strings, either include the query string in your cache key, or remove the query string from the `Location` header before calling `cache.put()`. This restriction does not apply on `.workers.dev` domains, which include the query string in the cache key by default.

#### Match

match(request, options) : Promise

Returns a promise wrapping the response object keyed to that request.

#### Parameters

The string or `Request` object used as the lookup key. Strings are interpreted as the URL for a new `Request` object.

Can contain one possible property: `ignoreMethod` (Boolean). When `true`, the request is considered to be a `GET` request regardless of its actual value.

Unlike the browser Cache API, Cloudflare Workers do not support the `ignoreSearch` or `ignoreVary` options on `match()`. You can accomplish this behavior by removing query strings or HTTP headers at `put()` time.

Results in a `206` response if a matching response with a Content-Length header is found. Your Cloudflare cache always respects range requests, even if an `Accept-Ranges` header is on the response.

### Context

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/runtime-apis/context.mdx)

The Context API provides methods to manage the lifecycle of your Worker or Durable Object.

As the third parameter in all handlers, including the `fetch()` handler. (`fetch(request, env, ctx)`)

As a class property of the `WorkerEntrypoint` class (`this.ctx`)

Note that the Context API is available strictly in stateless contexts, that is, not Durable Objects. However, Durable Objects have a different object, the Durable Object State, which is available as `this.ctx` inside a Durable Object class, and provides some of the same functionality as the Context API.

#### props

`ctx.props` provides a way to pass additional configuration to a worker based on the context in which it was invoked. For example, when your Worker is called by another Worker, `ctx.props` can provide information about the calling worker.

For example, imagine that you are configuring a Worker called "frontend-worker", which must talk to another Worker called "doc-worker" in order to manipulate documents. You might configure "frontend-worker" with a Service Binding like:

```jsonc
{
	"services": [
		{
			"binding": "DOC_SERVICE",
			"service": "doc-worker",
			"entrypoint": "DocServiceApi",
			"props": {
				"clientId": "frontend-worker",
				"permissions": [
					"read",
					"write"
				]
			}
		}
	]
}
```

Now frontend-worker can make calls to doc-worker with code like `env.DOC_SERVICE.getDoc(id)`. This will make a Remote Procedure Call invoking the method `getDoc()` of the class `DocServiceApi`, a `WorkerEntrypoint` class exported by doc-worker.

The configuration contains a `props` value. This in an arbitrary JSON value. When the `DOC_SERVICE` binding is used, the `DocServiceApi` instance receiving the call will be able to access this `props` value as `this.ctx.props`. Here, we've configured `props` to specify that the call comes from frontend-worker, and that it should be allowed to read and write documents. However, the contents of `props` can be anything you want.

The Workers platform is designed to ensure that `ctx.props` can only be set by someone who has permission to edit and deploy the worker to which it is being delivered. This means that you can trust that the content of `ctx.props` is authentic. There is no need to use secret keys or cryptographic signatures in a `ctx.props` value.

If the Worker receiving the call uses placement, `ctx.props` can be missing. Placement does not pass on `props` when it forwards a `fetch()` call to the Worker's default entrypoint. RPC calls and calls to named entrypoints are not affected. For more information, refer to Placement Behavior.

`ctx.props` can also be used to configure an RPC interface to represent a _specific_ resource, thus creating a "custom binding". For example, we could configure a Service Binding to our "doc-worker" which grants access only to a specific document:

```jsonc
{
	"services": [
		{
			"binding": "FOO_DOCUMENT",
			"service": "doc-worker",
			"entrypoint": "DocumentApi",
			"props": {
				"docId": "e366592caec1d88dff724f74136b58b5",
				"permissions": [
					"read",
					"write"
				]
			}
		}
	]
}
```

Here, we've placed a `docId` property in `ctx.props`. The `DocumentApi` class could be designed to provide an API to the specific document identified by `ctx.props.docId`, and enforcing the given permissions.

#### exports

`ctx.exports` is on by default for Workers with a `compatibility_date` of `2025-11-17` or later. You only need the `enable_ctx_exports` compatibility flag for earlier dates. Omit `enable_ctx_exports` on `2025-11-17` or later to avoid a redundant-flag warning.

`ctx.exports` provides automatically-configured "loopback" bindings for all of your top-level exports.

For each top-level export that `extends WorkerEntrypoint` (or simply implements a fetch handler), `ctx.exports` automatically contains a Service Binding.

For each top-level export that `extends DurableObject` (and which has been configured with storage via a migration), `ctx.exports` automatically contains a Durable Object namespace binding.

For each top-level export that `extends WorkflowEntrypoint` (and which has been declared as a Workflow in the `exports` field of your Wrangler configuration), `ctx.exports` automatically contains a Workflow binding. Refer to Call a Workflow through `ctx.exports`.

```js
import { WorkerEntrypoint } from "cloudflare:workers";

export class Greeter extends WorkerEntrypoint {
	greet(name) {
		return `Hello, ${name}!`;
	}
}

export default {
	async fetch(request, env, ctx) {
		let greeting = await ctx.exports.Greeter.greet("World");
		return new Response(greeting);
	},
};
```

In this example, the default fetch handler calls the `Greeter` class over RPC, like how you'd use a Service Binding. However, there is no external configuration required. `ctx.exports` is populated _automatically_ from your top-level imports.

#### Specifying ctx.props when using ctx.exports

Loopback Service Bindings in `ctx.exports` have an extra capability that regular Service Bindings do not: the caller can specify the value of `ctx.props` that should be delivered to the callee.

```js
import { WorkerEntrypoint } from "cloudflare:workers";

export class Greeter extends WorkerEntrypoint {
	greet(name) {
		return `${this.ctx.props.greeting}, ${name}!`;
	}
}

export default {
	async fetch(request, env, ctx) {
		// Make a custom greeter that uses the greeting "Welcome".
		let greeter = ctx.exports.Greeter({ props: { greeting: "Welcome" } });

		// Greet the world. Returns "Welcome, World!"
		let greeting = await greeter.greet("World");

		return new Response(greeting);
	},
};
```

Specifying props dynamically is permitted in this case because the caller is the same Worker, and thus can be presumed to be trusted to specify any props. The ability to customize props is particularly useful when the resulting binding is to be passed to another Worker over RPC or used in the `env` of a dynamically-loaded worker.

Note that `props` values specified in this way are allowed to contain any "persistently" serializable type. This includes all basic structured cloneable data types. It also includes Service Bindings themselves: you can place a Service Binding into the `props` of another Service Binding.

#### TypeScript types for ctx.exports and ctx.props

If using TypeScript, you should use the `wrangler types` command to auto-generate types for your project. The generated types will ensure `ctx.exports` is typed correctly.

#### tracing

Tracing must be enabled on your Worker for spans to be recorded.

```js
export default {
	async fetch(request, env, ctx) {
		return ctx.tracing.enterSpan("handleRequest", async (span) => {
			span.setAttribute("url.path", new URL(request.url).pathname);
			const data = await env.MY_KV.get("key");
			return new Response(data);
		});
	},
};
```

For full API details, refer to Custom spans.

#### waitUntil

`ctx.waitUntil()` extends the lifetime of your Worker, allowing you to perform work without blocking returning a response, and that may continue after a response is returned. It accepts a `Promise`, which the Workers runtime will continue executing, even after a response has been returned by the Worker's handler.

An async call that is neither awaited nor passed to `ctx.waitUntil()` can be canceled when the invocation ends — dropping logs, leaving writes unfinished, or failing silently.

Use `ctx.waitUntil()` for work that can run after the response is sent, such as logging, analytics, or cache writes, as long as the work can finish within the `waitUntil()` time limit. If the client is still receiving the response, including a streamed response body, the Worker invocation remains active without `ctx.waitUntil()`. If your response depends on the work, `await` the work before returning the response or stream the response as the work completes.

### Request

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/runtime-apis/request.mdx)

The `Request` interface represents an HTTP request and is part of the Fetch API.

#### Background

You may also want to construct a `Request` yourself when you need to modify a request object, because the incoming `request` parameter that you receive from the `fetch()` handler is immutable.

The `fetch() handler` invokes the `Request` constructor. The `RequestInit` and `RequestInitCfProperties` types defined below also describe the valid parameters that can be passed to the `fetch() handler`.

#### Parameters

Either a string that contains a URL, or an existing `Request` object.

Optional options object that contains settings to apply to the `Request`.

#### options

An object containing properties that you want to apply to the request.

Standard HTTP `cache` header. Only `cache: 'no-store'` and `cache: 'no-cache'` are supported. Any other cache header will result in a `TypeError` with the message `Unsupported cache mode: `.

Cloudflare-specific properties that can be set on the `Request` that control how Cloudflare’s global network handles the request.

The HTTP request method. The default is `GET`. In Workers, all HTTP request methods are supported, except for `CONNECT`.

The request body, if any.

Note that a request using the GET or HEAD method cannot have a body.

How `fetch()` handles redirect responses: `follow`, `manual`, or `error`. If you pass a URL, the default is `follow`. If you pass an existing `Request`, the new request keeps its redirect mode unless you override it.

If provided, the request can be canceled by triggering an abort on the corresponding `AbortController`.

#### The cf property (RequestInitCfProperties)

An object containing Cloudflare-specific properties that can be set on the `Request` object. For example:

```js
// Disable ScrapeShield for this request.
fetch(event.request, { cf: { scrapeShield: false } })
```

Invalid or incorrectly-named keys in the `cf` object will be silently ignored. Consider using TypeScript and generating types by running `wrangler types` to ensure proper use of the `cf` object.

Whether Cloudflare Apps should be enabled for this request. Defaults to `true`.

Treats all content as static and caches all file types beyond the Cloudflare default cached content. Respects cache headers from the origin web server. This is equivalent to setting the Page Rule Cache Level (to Cache Everything). Defaults to `false`. This option applies to `GET` and `HEAD` request methods only.

A request’s cache key is what determines if two requests are the same for caching purposes. If a request has the same cache key as some previous request, then Cloudflare can serve the same cached response for both.

On outgoing `fetch()` subrequests, custom `cacheKey` overrides require an Enterprise plan (refer to Cache Keys). On Workers Cache subrequests through `ctx.exports`, `cf.cacheKey` is available on all plans.

Adds cache tags to the response that `fetch()` caches. Cloudflare combines the origin tags with the Worker tags and ignores tag changes from Cache Response Rules. Cloudflare ignores `cacheTags` when you fetch a hostname on another Cloudflare zone.

The default limit for Worker tags is 1,024 bytes in total. Each comma between tags counts as one byte. Cloudflare processes the array in order. If a tag does not fit, Cloudflare skips that tag and continues with the next one. For example, two 512-byte tags need 1,025 bytes with the comma, so only the first tag fits.

This option forces Cloudflare to cache the response for this request, regardless of what headers are seen on the response. This is equivalent to setting two Page Rules: Edge Cache TTL and Cache Level (to Cache Everything). The value must be zero or a positive number. A value of `0` indicates that the cache asset expires immediately. This option applies to `GET` and `HEAD` request methods only.

This option is a version of the `cacheTtl` feature which chooses a TTL based on the response’s status code. If the response to this request has a status code that matches, Cloudflare will cache for the instructed time and override cache instructives sent by the origin. For example: `{ "200-299": 86400, "404": 1, "500-599": 0 }`. The value can be any integer, including zero and negative integers. A value of `0` indicates that the cache asset expires immediately. Any negative value instructs Cloudflare not to cache at all. This option applies to `GET` and `HEAD` request methods only.

Turns Origin Range Requests on or off for a single `fetch()` request. The possible values are `on` and `off`. If both `cf.originRangeRequests` and a Cache Rule set Origin Range Requests, `cf.originRangeRequests` takes precedence for this subrequest. On Enterprise plans, requests that use Origin Range Requests have a default cacheable size limit of 200 GB. Cloudflare ignores `originRangeRequests` when you fetch a hostname on another Cloudflare zone.

Controls how Cloudflare caches origin responses with a `Vary` header for a single `fetch()` request. If both `cf.vary` and Cache Rules Vary apply, `cf.vary` takes precedence for this subrequest.

Controls whether Cloudflare converts an outbound gRPC-Web request to native gRPC. Refer to The `cf.grpcWeb` property.

Enables Image Resizing for this request. The possible values are described in Transform images via Workers documentation.

Sets Polish mode. The possible values are `lossy`, `lossless` or `off`.

Directs the request to an alternate origin server by overriding the DNS lookup. The value of `resolveOverride` specifies an alternate hostname which will be used when determining the origin IP address, instead of using the hostname specified in the URL. The `Host` header of the request will still match what is in the URL. Thus, `resolveOverride` allows a request to be sent to a different server than the URL / `Host` header specifies. However, `resolveOverride` will only take effect if both the URL host and the host specified by `resolveOverride` are within your zone. If either specifies a host from a different zone / domain, then the option will be ignored for security reasons. If you need to direct a request to a host outside your zone (while keeping the `Host` header pointing within your zone), first create a CNAME record within your zone pointing to the outside host, and then set `resolveOverride` to point at the CNAME record. Note that, for security reasons, it is not possible to set the `Host` header to specify a host outside of your zone unless the request is actually being sent to that host.

## Response · Wrangler · Configuration · Miniflare

### Response

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/runtime-apis/response.mdx)

The `Response` interface represents an HTTP response and is part of the Fetch API.

#### Parameters

An `options` object that contains custom settings to apply to the response.

An object that contains Cloudflare-specific information. This object is not part of the Fetch API standard and is only available in Cloudflare Workers. This field is only used by consumers of the Response for informational purposes and does not have any impact on Workers behavior.

Workers have to compress data according to the `content-encoding` header when transmitting, to serve data that is already compressed, this property has to be set to `"manual"`, otherwise the default is `"automatic"`.

Any headers to add to your response that are contained within a `Headers` object or object literal of `ByteString` key-value pairs.

The status code for the response, such as `200`.

The status message associated with the status code, such as, `OK`.

This is present in successful WebSocket handshake responses. For example, if a client sends a WebSocket upgrade request to an origin and a Worker intercepts the request and then forwards it to the origin and the origin replies with a successful WebSocket upgrade response, the Worker sees `response.webSocket`. This establishes a WebSocket connection proxied through a Worker. Note that you cannot intercept data flowing over a WebSocket connection.

#### Properties

A getter to get the body contents.

A boolean indicating if the body was used in the response.

The headers for the response.

A boolean indicating if the response was successful (status in the range `200`-`299`).

A boolean indicating if the response is the result of a redirect. If so, its URL list has more than one entry.

The status code of the response (for example, `200` to indicate success).

The status message corresponding to the status code (for example, `OK` for `200`).

The URL of the response. The value is the final URL obtained after any redirects.

#### Instance methods

Creates a clone of a `Response` object.

Creates a new response with a JSON-serialized payload.

Creates a new response with a different URL.

#### Additional instance methods

Takes a `Response` stream, reads it to completion, and returns a promise that resolves with an `ArrayBuffer`.

Takes a `Response` stream, reads it to completion, and returns a promise that resolves with a `FormData` object.

Takes a `Response` stream, reads it to completion, and returns a promise that resolves with the result of parsing the body text as `JSON`.

Takes a `Response` stream, reads it to completion, and returns a promise that resolves with a `USVString` (text).

#### Set the Content-Length header

The `Content-Length` header will be automatically set by the runtime based on whatever the data source for the `Response` is. Any value manually set by user code in the `Headers` will be ignored. To have a `Content-Length` header with a specific value specified, the `body` of the `Response` must be either a `FixedLengthStream` or a fixed-length value just as a string or `TypedArray`.

```js
  const { writable, readable } = new FixedLengthStream(11);

  const enc = new TextEncoder();
  const writer = writable.getWriter();
  writer.write(enc.encode("hello world"));
  writer.end();

  return new Response(readable);
```

Using any other type of `ReadableStream` as the body of a response will result in chunked encoding being used.

#### Immutable headers

HTTP responses from `fetch()`, including `fetch()` calls on service bindings and Durable Object stubs, have immutable headers. Calling `response.headers.set()`, `response.headers.append()`, or `response.headers.delete()` on them throws a `TypeError`.

To edit the headers, create a new response with `new Response(response.body, response)` before you consume the body. The constructor reuses the body stream and copies the status, status text, and headers. Passing the original response as the initializer also preserves its `cf` properties, body encoding setting, and any attached `webSocket`. A plain `ResponseInit` object such as `{ status, headers }` does not inherit options you omit.

#### WebSocket upgrades (101 Switching Protocols)

If an upstream response has an attached `webSocket` and you do not need to change its headers, return it directly. If you need to change the headers, use `new Response(response.body, response)` to keep the socket. Constructing a response with status `101` without a `webSocket` throws a `RangeError`. Calling `response.clone()` on a WebSocket upgrade response throws a `TypeError`.

This example adds a header to HTTP responses and passes WebSocket upgrades through unchanged:

```ts
export default {
	async fetch(request): Promise<Response> {
		const response = await fetch(request);

		if (response.webSocket) {
			return response;
		}

		const mutableResponse = new Response(response.body, response);
		mutableResponse.headers.set("X-Frame-Options", "DENY");

		return mutableResponse;
	},
} satisfies ExportedHandler;
```

#### Differences

The Workers implementation of the `Response` interface includes several extensions to the web standard `Response` API. These differences are intentional and provide additional functionality specific to the Workers runtime.

Workers type definitions (from `@cloudflare/workers-types` or generated via `wrangler types`) define a `Response` type that includes Workers-specific properties like `cf` and `webSocket`. This type is not directly compatible with the standard `Response` type from `lib.dom.d.ts`. If you are working with code that uses both Workers types and standard web types, you may need to use type assertions.

#### The cf property

Workers adds an optional `cf` property to the `Response` object. This property can be set in the `ResponseInit` options and is used for informational purposes by consumers of the Response. It does not affect Workers behavior.

#### The webSocket property

Workers adds a `webSocket` property to the `Response` object to support WebSocket connections. This property is present in successful WebSocket handshake responses. Refer to WebSockets for more information.

#### The encodeBody option

Workers adds an `encodeBody` option in `ResponseInit` that controls how the response body is compressed. Set this to `"manual"` when serving pre-compressed data to prevent automatic compression.

### Wrangler · Configuration

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/wrangler/configuration.mdx)

#### Configuration

Wrangler optionally uses a configuration file to customize the development and deployment setup for a Worker.

As of Wrangler v3.91.0 Wrangler supports both JSON (`wrangler.json` or `wrangler.jsonc`) and TOML (`wrangler.toml`) for its configuration file. Prior to that version, only `wrangler.toml` was supported.

Cloudflare recommends using `wrangler.jsonc` for new projects, and some newer Wrangler features will only be available to projects using a JSON config file.

The format of Wrangler's configuration file is exactly the same across both languages, only the syntax differs.

You can use one of the many available online converters to easily switch between the two.

Throughout this page and the rest of Cloudflare's documentation, configuration snippets are provided as both JSON and TOML.

It is best practice to treat Wrangler's configuration file as the source of truth for configuring a Worker.

#### Environments

You can define different configurations for a Worker using Wrangler environments. There is a default (top-level) environment and you can create named environments that provide environment-specific configuration.

These are defined under `[env.]` keys, such as `[env.staging]` which you can then preview or deploy with the `-e` / `--env` flag in the `wrangler` commands like `npx wrangler deploy --env staging`.

The majority of keys are inheritable, meaning that top-level configuration can be used in environments. Bindings, such as `vars` or `kv_namespaces`, are not inheritable and need to be defined explicitly.

Further, there are a few keys that can _only_ appear at the top-level.

#### Automatic provisioning

Wrangler can automatically provision resources for you when you deploy your Worker without you having to create them ahead of time.

This currently works for the following resources: KV, R2, D1, Flagship, AI Search, Agent Memory, Dispatch Namespaces and Queues.

To use this feature, add bindings to your configuration file _without_ adding resource IDs, or in the case of R2, a bucket name. Resources will be created with the name of your worker as the prefix.

```jsonc
{
	"kv_namespaces": [
		{
			"binding": "<MY_KV_NAMESPACE>",
		},
	],
}
```

When you run `wrangler dev`, local resources will automatically be created which persist between runs. When you run `wrangler deploy`, resources will be created for you, and their IDs will be written back to your configuration file.

If you deploy a worker with resources and no resource IDs from the dashboard (for example, via GitHub), resources will be created, but their IDs will only be accessible via the dashboard. Currently, these resource IDs will not be written back to your repository.

#### Top-level only keys

Top-level keys apply to the Worker as a whole (and therefore all environments). They cannot be defined within named environments.

Whether Wrangler should keep variables configured in the dashboard on deploy. Refer to source of truth.

A list of inbound email addresses that Email Routing routes to this Worker. Each entry is either a literal recipient address (for example, `support@example.com`) or a `*@domain` catch-all (for example, `*@example.com`). Catch-all entries support apex domains only. When you deploy the Worker or its triggers, Wrangler reconciles the Worker's managed Email Routing rules with this list.

Whether Wrangler should send usage data to Cloudflare for this project. Defaults to `true`. You can learn more about this in our data policy.

Configures npm package dependency instrumentation when deploying or uploading a Worker version. Defaults to enabled.

`enabled` — Whether Wrangler should collect and send npm package dependency metadata (package names and versions). Defaults to `true`.

Refer to the Workers Sites section below for more information. Use Workers Static Assets instead.

This is not supported by the Cloudflare Vite plugin.

#### Inheritable keys

Inheritable keys are configurable at the top-level, and can be inherited (or overridden) by environment-specific configuration.

At a minimum, the `name`, `main` and `compatibility_date` keys are required to deploy a Worker.

The `main` key is optional for assets-only Workers.

The name of your Worker. Alphanumeric characters (`a`,`b`,`c`, etc.) and dashes (`-`) only. Do not use underscores (`_`). Worker names can be up to 255 characters. If you plan to use a `workers.dev` subdomain, the name must be 63 characters or less and cannot start or end with a dash.

The path to the entrypoint of your Worker that will be executed. For example: `./src/index.ts`.

A date in the form `yyyy-mm-dd`, which will be used to determine which version of the Workers runtime is used. Refer to Compatibility dates.

This is the ID of the account associated with your zone. You might have more than one account, so make sure to use the ID of the account associated with the zone/route you provide, if you provide one. It can also be specified through the `CLOUDFLARE_ACCOUNT_ID` environment variable.

A list of flags that enable features from upcoming features of the Workers runtime, usually used together with `compatibility_date`. Refer to compatibility dates.

Enables use of `*.workers.dev` subdomain to deploy your Worker. If you have a Worker that is only for `scheduled` events, you can set this to `false`. Defaults to `true` when the configuration has no `route` or `routes`, and `false` otherwise. Refer to types of routes.

Enables Version URLs and `workers.dev` Preview URLs. If omitted, Wrangler does not change an existing setting. If no setting exists, its initial value depends on `workers_dev`. Refer to Version URLs and Previews.

A route that your Worker should be deployed to. Only one of `routes` or `route` is required. Refer to types of routes.

### Miniflare

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/testing/miniflare/index.mdx)

This documentation describes the Miniflare API, which is only relevant for advanced use cases. Most users should use Wrangler to build, run, and deploy their Workers.

Miniflare is a simulator for developing and testing Cloudflare Workers. It is written in TypeScript and uses a local `workerd` process to implement Workers runtime APIs.

🎉 Fun: develop Workers easily with detailed logging, file watching and pretty error pages supporting source maps.

🔋 Full-featured: supports most Workers features, including KV, Durable Objects, WebSockets, modules and more.

⚡ Fully-local: test and develop Workers without an Internet connection. Reload code on change quickly.

These docs primarily cover Miniflare specific things.

If you find something that doesn't behave as it does in the production Workers environment (and this difference isn't documented), or something's wrong in these docs, please open a GitHub issue.

## Logs · Test server · General

### Logs

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/observability/logs/index.mdx)

Logs are an important component of a developer's toolkit to troubleshoot and diagnose application issues and maintaining system health. The Cloudflare Developer Platform offers many tools to help developers manage their application's logs.

#### Workers Logs

Automatically ingest, filter, and analyze logs emitted from Cloudflare Workers in the Cloudflare dashboard.

To receive notifications for failures or custom log queries, refer to Alert on application events.

#### Real-time logs

Access log events in near real-time. Real-time logs provide immediate feedback and visibility into the health of your Cloudflare Worker.

#### Tail Workers

Tail Workers allow developers to apply custom filtering, sampling, and transformation logic to telemetry data.

### Test server

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/testing/test-server/index.mdx)

`createTestHarness()` is a Wrangler API for integration testing from any Node.js test runner. It runs one or more Workers from Wrangler projects or Vite projects that use the Cloudflare Vite plugin.

Use `@cloudflare/test-server` to write integration tests for your Workers in any Node.js test runner. It runs each project's Build Output, which `cf build` writes, so your tests exercise what you deploy.

`@cloudflare/test-server` is experimental, and its API may change in minor versions.

#### Features

Runs your project's production build

Dispatches requests and events to one or more Workers

Provides access to bindings and local storage from tests

Captures logs and diagnostic output from the Workers runtime

### General

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/wrangler/commands/general.mdx)

General Wrangler commands for authentication, telemetry, and shell completions.

#### login

Authorize Wrangler with your Cloudflare account using OAuth. Wrangler will attempt to automatically open your web browser to login with your Cloudflare account.

If you prefer to use API tokens for authentication, such as in headless or continuous integration environments, refer to Running Wrangler in CI/CD.

```txt
wrangler login [OPTIONS]
```

List all the available OAuth scopes with descriptions.

Allows to choose your set of OAuth scopes. The set of scopes must be entered in a whitespace-separated list, for example, `npx wrangler login --scopes account:read user:read`.

Defaults to `true`. Automatically opens the OAuth link in your default browser. Use `--browser=false` to print the link instead of opening it.

Defaults to `localhost`. Sets the IP or hostname where Wrangler should listen for the OAuth callback. Cannot be combined with `--device`.

Defaults to `8976`. Sets the port where Wrangler should listen for the OAuth callback. Cannot be combined with `--device`.

Stores the OAuth credentials in your operating system keychain instead of the default plaintext TOML file. Refer to Storing OAuth credentials in the OS keychain for details. Use `--no-use-keyring` to opt back out. The choice is persisted across Wrangler invocations.

Defaults to `false`. Uses the OAuth 2.0 Device Authorization Grant (RFC 8628) instead of the default `localhost` callback flow. Refer to Use `wrangler login` without a local callback server.

`wrangler login` uses all the available scopes by default if no flags are provided.

#### Use wrangler login on a remote machine

If you are using Wrangler from a remote machine, but run the login flow from your local browser, you will receive the following error message after logging in:`This site can't be reached`.

To finish the login flow, run `wrangler login` and go through the login flow in the browser:

```sh
npx wrangler login
```

The browser login flow will redirect you to a `localhost` URL on your machine.

Leave the login flow active. Open a second terminal session. In that second terminal session, use `curl` or an equivalent request library on the remote machine to fetch this `localhost` URL. Copy and paste the `localhost` URL that was generated during the `wrangler login` flow and run:

```sh
curl <LOCALHOST_URL>
```

To avoid this second terminal session entirely, use `wrangler login --device`, which does not rely on a `localhost` callback URL.

#### Use wrangler login in a container

The Cloudflare OAuth provider will always redirect to a callback server at `localhost:8976`. If you are running Wrangler inside a container, this server might not be accessible from your host machine's browser - even after authorizing the connection, your login command will hang.

You must configure your container to map port `8976` on your host machine to the Wrangler OAuth callback server's port (`8976` by default).

For example, if you are running Wrangler in a Docker container:

```sh
docker run -p 8976:8976 <your-image>
```

And when you run `npx wrangler login` inside your container, set the callback host to listen on all network interfaces:

```sh
npx wrangler login --callback-host=0.0.0.0
```

Now when the browser redirects to `localhost:8976`, the request will be forwarded to Wrangler running inside the container on `0.0.0.0:8976`.

If you need to use a different port inside the container, use `--callback-port` as well and adjust your port mapping accordingly, for example:

```sh
# When starting your container
docker run -p 8976:9000 <your-image>

# Inside the container
npx wrangler login --callback-host=0.0.0.0 --callback-port=9000
```

If you would rather not map ports at all, use `wrangler login --device`, which does not start a callback server.

#### Use wrangler login without a local callback server

The default `wrangler login` flow needs your browser to be able to reach a temporary local server on `localhost:8976`. In some environments — remote SSH sessions, containers without forwarded ports, GitHub Codespaces, or otherwise restricted networks — that callback URL is unreachable from the browser, and setting up the workarounds for remote machines and containers may be difficult.

For those cases, pass `--device` to use the OAuth 2.0 Device Authorization Grant instead. This flow does not start a local callback server. Instead, Wrangler prints a verification URL and a short user code to the terminal, opens the verification URL in your default browser, and polls Cloudflare for an access token while you approve the request.

```sh
npx wrangler login --device
```

The URL Wrangler opens in your browser has the user code already filled in, so you only need to confirm the code and approve the request. Wrangler always prints the plain verification URL and the user code as well, so you can approve on a phone or another machine, or enter the code by hand if the browser cannot open.

Wrangler stops polling after 5 minutes, or sooner if Cloudflare sets a shorter expiry on the user code. If the code expires before you approve it, run `wrangler login --device` again to get a new one.

Pass `--browser=false` to stop Wrangler from opening the browser for you and copy the verification URL yourself:

```sh
npx wrangler login --device --browser=false
```

#### Storing OAuth credentials in the OS keychain

macOS uses the built-in Keychain via `/usr/bin/security`.

Linux uses libsecret via the `secret-tool` CLI from the `libsecret-tools` package. Wrangler will print a per-distro install hint if `secret-tool` is not available.

## Workers · Logpush · Flagship

### Workers

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/wrangler/commands/workers.mdx)

Wrangler commands for creating, developing, deploying, and managing Workers.

#### init

Create a new project via the create-cloudflare-cli (C3) tool. A variety of web frameworks are available to choose from as well as templates. Dependencies are installed by default, with the option to deploy your project immediately.

```txt
wrangler init [<NAME>] [OPTIONS]
```

The name of the Workers project. This is both the directory name and `name` property in the generated Wrangler configuration.

Answer yes to any prompts for new projects.

Fetch a Worker initialized from the dashboard. This is done by passing the flag and the Worker name. `wrangler init --from-dash `.

The `--from-dash` command will not automatically sync changes made to the dashboard after the command is used. Therefore, it is recommended that you continue using the CLI.

#### dev

Start a local server for developing your Worker.

```txt
wrangler dev [<SCRIPT>] [OPTIONS]
```

By default, `wrangler dev` executes your Worker in a local `workerd` process, which is not a hardened sandbox. Only run code you trust. For more information, refer to Local development security considerations.

None of the options for this command are required. Many of these options can be set in your Wrangler file. Refer to the Wrangler configuration documentation for more information.

The path to an entry point for your Worker. Only required if your Wrangler configuration file does not include a `main` key (for example, `main = "index.js"`).

Name of the Worker.

Path(s) to Wrangler configuration file. If not provided, Wrangler will use the nearest config file based on your current working directory.

Skip Wrangler's build steps. Particularly useful when using custom builds. Refer to Bundling for more information.

Perform on a specific environment.

A date in the form yyyy-mm-dd, which will be used to determine which version of the Workers runtime is used.

Flags to use for compatibility checks.

Use the latest version of the Workers runtime.

IP address to listen on, defaults to `localhost`.

Port to listen on.

Host to forward requests to, defaults to the zone of project.

Protocol to listen to requests on.

Path to a custom certificate key.

Path to a custom certificate.

Host to act as origin in local mode, defaults to `dev.host` or route.

Use the first configured route to infer the origin (`request.url` and the `Host` header) seen by the Worker in local mode. Set to `false` to preserve the real local origin, for example `localhost:8787`, so that Host- or Origin-sensitive logic behaves the same as the actual local request. An explicit `--host`, `--local-upstream`, or `dev.host` takes precedence either way.

Folder of static assets to be served. Replaces Workers Sites. Visit assets for more information.

Folder of static assets for Workers Sites.

Workers Sites is deprecated. Use Workers Static Assets instead.

Array of `.gitignore`-style patterns that match file or directory names from the sites directory. Only matched items will be uploaded.

Array of `.gitignore`-style patterns that match file or directory names from the sites directory. Matched items will not be uploaded.

Protocol to forward requests to host on.

Array of `key:value` pairs to inject as variables into your code. The value will always be passed as a string to your Worker.

For example, `--var "git_hash:'$(git rev-parse HEAD)'" "test:123"` makes the `git_hash` and `test` variables available in your Worker's `env`.

This flag is an alternative to defining `vars` in your Wrangler configuration file. If defined in both places, this flag's values will be used.

Array of `key:value` pairs to replace global identifiers in your code.

For example, `--define "GIT_HASH:'$(git rev-parse HEAD)'"` will replace all uses of `GIT_HASH` with the actual value at build time.

This flag is an alternative to defining `define` in your Wrangler configuration file. If defined in both places, this flag's values will be used.

Path to a custom `tsconfig.json` file.

Specify directory to use for local persistence.

Execute your Worker in a preview environment on Cloudflare. All bindings connect to remote resources.

Expose your local dev server over a Cloudflare Tunnel. For more information, refer to Share a local dev server.

Use an existing named Cloudflare Tunnel. Combine with `--tunnel` to open it automatically at startup.

Exposes a `/cdn-cgi/local/scheduled` fetch route which will trigger a scheduled event (Cron Trigger) for testing during development. To simulate different cron patterns, a `cron` query parameter can be passed in: `/cdn-cgi/local/scheduled?cron=*+*+*+*+*`.

Specify Wrangler's logging level.

Show the interactive dev session.

Specify modules to alias using module aliasing.

Generate types from your Worker configuration.

the Worker code is running locally on your machine

all remote bindings are disabled, which behaves exactly as if they were configured with `remote: false`.

`wrangler dev` runs the local `workerd` runtime with `TZ=UTC` to match the production Cloudflare runtime. `Date` and `Intl` APIs inside your Worker observe UTC during local development, regardless of your machine's timezone.

#### deploy

Deploy your Worker to Cloudflare.

When you run `wrangler deploy` in a project directory without a Wrangler configuration file, Wrangler will automatically detect your framework and configure your project for Cloudflare Workers. This command will prompt you to confirm the detected settings before applying changes. Confirm that you would like to proceed, and your project will be configured and deployed.

To deploy from an AI agent or another environment before Cloudflare authentication is available, use `wrangler deploy --temporary`. This flow requires Wrangler 4.102.0 or later. Wrangler creates or reuses a temporary preview account, deploys to that account, and prints a claim URL. For more information, refer to Claim deployments.

### Logpush

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/observability/logs/logpush.mdx)

For new integrations, consider using OpenTelemetry export instead. OpenTelemetry export supports both traces and logs, can be configured with `persist: false` to avoid storing logs and traces in Cloudflare, and works with any OTLP-compatible destination.

Workers Trace Events Logpush is not available for zones on the Cloudflare China Network.

#### Verify your Logpush access

Minimum required Wrangler version: 2.2.0. Check your version by running `wrangler --version`. To update Wrangler, refer to Install/Update Wrangler.

In the Cloudflare dashboard, go to the Members page.

Check your account permissions. Roles with Logpush configuration access are different than Workers permissions. Super Administrators, Administrators, and the Log Share roles have full access to Logpush.

Alternatively, create a new API token scoped at the Account level with Logs Edit permissions.

#### Via the Cloudflare dashboard

In the Cloudflare dashboard, go to the Logpush page.

Select Create a Logpush job.

Select a destination and configure it, if needed.

Select Workers trace events as the data set &gt; Next.

If needed, customize your data fields. Otherwise, select Next.

Follow the instructions on the dashboard to verify ownership of your data's destination and complete job creation.

#### Local development

Enable logging on your Worker by adding a new property, `logpush = true`, to your Wrangler file. This can be added either in the top-level configuration or under an environment. Any new Workers with this property will automatically get picked up by the Logpush job.

```jsonc
{
	"$schema": "./node_modules/wrangler/config-schema.json",
	// Top-level configuration
	"name": "my-worker",
	"main": "src/index.js",
	"upload_source_maps": true,
	"compatibility_date": "$today",
	"workers_dev": false,
	"logpush": true,
	"route": {
		"pattern": "example.org/*",
		"zone_name": "example.org"
	}
}
```

Configure via multipart script upload API:

```bash
curl --request PUT \
"https://api.cloudflare.com/client/v4/accounts/{account_id}/workers/scripts/{script_name}" \
--header "Authorization: Bearer <API_TOKEN>" \
--form 'metadata={"main_module": "my-worker.js", "logpush": true}' \
--form '"my-worker.js"=@./my-worker.js;type=application/javascript+module'
```

#### Dashboard

In the Cloudflare dashboard, go to the Workers & Pages page.

Go to Settings &gt; Observability.

For Logpush, select Enable (this is only available if you have already created a logpush job).

#### Limits

The `logs` and `exceptions` fields have a combined limit of 16,384 characters before fields will start being truncated. Characters are counted in the order of all `exception.name`s, `exception.message`s, and then `log.message`s.

Once that character limit is reached all fields will be truncated with `" &gt;"` for one message before dropping logs or exceptions.

#### Example

`"something went wrong"` counted as 20 characters leaving 10 characters remaining.

The first 10 characters of `"unable to process request authentication from client"` will be taken and counted before being truncated to `"unable to &gt;"`.

We've already begun truncation, so `"Hello "` will be replaced with `" &gt;"` and `"World!"` will be dropped.

### Flagship

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/wrangler/commands/flagship.mdx)

Use `wrangler flagship` to manage Flagship apps and feature flags from the command line.

`wrangler flagship` is available in Wrangler v4.107.0 and later.

Most `wrangler flagship flags` commands accept `--local` to read and write the local flag store used by `wrangler dev`, the Cloudflare Vite plugin, and `cf dev`. They still default to the remote app. Bindings with `remote: true` do not use the local store, so `--local` changes do not affect them.

`wrangler flagship flags pull ` copies remote flags into that store.

#### Authentication

Run `wrangler login`, or set `CLOUDFLARE_API_TOKEN` to an API token with Flagship permissions.

Most write workflows also read the current flag before writing the updated definition, so grant both permissions for operational use.

#### App IDs

`wrangler flagship flags` commands always take the app ID as the first argument. Most subcommands then take a flag key; list-style commands, such as `flags list`, take only the app ID:

```sh
wrangler flagship flags get <APP_ID> new-checkout
wrangler flagship flags disable <APP_ID> new-checkout
wrangler flagship flags list <APP_ID>
```

Create an app first if you do not already have one:

```sh
wrangler flagship apps create checkout-service
```

Pass `--binding ` when creating an app to add it to your `wrangler.json` or `wrangler.jsonc` file as a Worker binding.

#### Common workflows

Create a boolean flag. With no variations, Wrangler creates `on=true`, `off=false`, and serves `off` by default:

```sh
wrangler flagship flags create <APP_ID> new-checkout
```

Add targeting rules with the compact rule syntax:

```sh
wrangler flagship flags create <APP_ID> premium-banner \
	-V on=true \
	-V off=false \
	--default off \
	--rule "serve=on; when=plan equals enterprise AND country in [US,CA]; rollout=25%@user_id"
```

Use uppercase `AND` and `OR` outside quoted values to combine conditions. Quote values that contain reserved words or separators:

```sh
wrangler flagship flags create <APP_ID> banner-copy \
	-V shown=true \
	-V hidden=false \
	--default hidden \
	--rule 'serve=shown; when=title equals "WAR AND PEACE" OR country in ["US","CA"]'
```

For deeply nested condition groups, use `--rule-json`. Wrangler validates both compact rules and JSON rules before sending requests.

Change one existing rule without rewriting the full rule set:

```sh
wrangler flagship flags rules update <APP_ID> premium-banner \
	--priority 1 \
	--rollout 50%@user_id
```

Evaluate a flag for a user:

```sh
wrangler flagship flags evaluate <APP_ID> premium-banner \
	--context plan=enterprise \
	--context country=US \
	--targeting-key user-42
```

Use `disable` as an immediate kill switch:

```sh
wrangler flagship flags disable <APP_ID> premium-banner
```

Delete commands require `--force` when used with `--json` so prompts cannot corrupt JSON output. `rollout` and `split` require the same when they would replace existing targeting rules that have conditions.

Refer to the Flagship CLI commands reference for a complete workflow guide covering targeting rules, rollouts, traffic splits, changelogs, and scripting with JSON output.

## Cron triggers · Bindings · Fetch

### Cron triggers

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/configuration/cron-triggers.mdx)

#### Background

Cron Triggers allow users to map a cron expression to a Worker using a `scheduled()` handler that enables Workers to be executed on a schedule.

Cron Triggers are ideal for running periodic jobs, such as for maintenance or calling third-party APIs to collect up-to-date data. Workers scheduled by Cron Triggers will run on underutilized machines to make the best use of Cloudflare's capacity and route traffic efficiently.

Worker Placement does not apply directly to `scheduled()` handlers. To run scheduled work near a database or API, configure an explicit Placement Hint on a Worker with a `fetch()` handler. Then call that handler from `scheduled()` through a Service Binding. For an example, refer to Scheduled handlers (Cron Triggers).

Cron Triggers are also available directly in Workflows via `schedules` on the Workflow binding instead. Refer to Trigger Workflows for details, and use a Wrangler release that supports Workflow schedules.

Cron Triggers execute on UTC time.

#### 1. Define a scheduled event listener

To respond to a Cron Trigger, you must add a `"scheduled"` handler to your Worker.

```js
export default {
	async scheduled(controller, env, ctx) {
		console.log("cron processed");
	},
};
```

#### 2. Update configuration

Changes such as adding a new Cron Trigger, updating an old Cron Trigger, or deleting a Cron Trigger may take several minutes (up to 15 minutes) to propagate to the Cloudflare global network.

Scheduled invocations can be missed until propagation completes. The trigger starts running at the next scheduled time after propagation.

After you have updated your Worker code to include a `"scheduled"` event, you must update your Worker project configuration.

#### Via cloudflare.config.ts

Run `cf dev` to test the handler locally. Run `cf deploy` to deploy the configured schedule.

#### Via the Wrangler configuration file

If a Worker is managed with Wrangler, Cron Triggers should be exclusively managed through the Wrangler configuration file.

Refer to the example below for a Cron Triggers configuration:

```jsonc
{
	"triggers": {
		// Schedule cron triggers:
		// - At every 3rd minute
		// - At 15:00 (UTC) on first day of the month
		// - At 23:59 (UTC) on the last weekday of the month
		"crons": [
			"*/3 * * * *",
			"0 15 1 * *",
			"59 23 LW * *"
		]
	}
}
```

You also can set a different Cron Trigger for each environment in your Wrangler configuration file. You need to put the `triggers` array under your chosen environment. For example:

```jsonc
{
	"env": {
		"dev": {
			"triggers": {
				"crons": [
					"0 * * * *"
				]
			}
		}
	}
}
```

#### Via the dashboard

In Overview, select your Worker &gt; Settings &gt; Triggers &gt; Cron Triggers.

#### Examples

At minutes 0 and 45 of every hour (not every 45 minutes)

On the 45th minute of every hour

15:00 (UTC) on first day of the month

18:00 (UTC) on the last Friday of the month

23:59 (UTC) on the last weekday of the month

#### Test Cron Triggers locally

Use `cf dev`, `wrangler dev`, or the Cloudflare Vite plugin to test Cron Triggers locally. You can use Local Explorer or send an HTTP request.

Cron Trigger testing in Local Explorer requires Wrangler 4.139.0 or later, or Cloudflare Vite plugin 1.60.0 or later. These requirements also apply to the development server started by `cf dev`.

#### Use Local Explorer

Local Explorer displays the exact Cron Triggers configured for the active environment. It can also test ad hoc expressions without changing your configuration.

To test a configured expression, define at least one Cron Trigger for the active environment. You can test an ad hoc expression without configuring one.

Open Local Explorer and select the Worker you want to test.

Select Cron Triggers &gt; Configured Crons.

Select _Now_ or add a scheduled time preset.

Select Trigger next to the expression you want to test.

Review the handler outcome, `noRetry()` status, dispatched expression, and scheduled time.

Full invocation logs are available in the development session that owns the Worker. That session must have Observability turned on.

Each invocation is a one-off local test. Local development does not run Cron Triggers automatically.

To test an expression that is not configured, select Cron Triggers &gt; Ad-Hoc Triggers. Ad hoc triggers stay in your browser and do not modify deployed Cron Triggers.

#### Use an HTTP request

Your local development server exposes two endpoints for scheduled invocations. The following examples use port `8787`. Use the port printed by your development server, including when you start it with `cf dev`. Vite uses port `5173` by default.

#### Use the scheduled route

Send a request to `/cdn-cgi/local/scheduled` to invoke a scheduled handler.

```sh
curl "http://localhost:8787/cdn-cgi/local/scheduled"
```

By default, the endpoint returns the scheduled handler outcome as text. To return the structured scheduled handler result as JSON, pass `?format=json`.

```sh
curl "http://localhost:8787/cdn-cgi/local/scheduled?format=json"
```

The `noRetry` field is `true` when the scheduled handler calls `controller.noRetry()`.

Optionally, you can also pass a `time` query parameter to override `controller.scheduledTime` in your scheduled event listener.

```sh
curl "http://localhost:8787/cdn-cgi/local/scheduled?cron=*+*+*+*+*&time=1745856238000"
```

#### Use the Local Explorer API

To target an exact Worker available to Local Explorer, send a `POST` request to `/cdn-cgi/local/explorer/api/local/scheduled?worker=`. The `worker` query parameter must match the exact Worker name. To find available Worker names, send a `GET` request to `/cdn-cgi/local/explorer/api/local/workers`.

The JSON body requires a non-empty `cron` field. The optional `scheduled_time` field sets `controller.scheduledTime` using epoch milliseconds. If omitted, it defaults to the current time.

```sh
curl -X POST \
  "http://localhost:8787/cdn-cgi/local/explorer/api/local/scheduled?worker=my-worker" \
  -H "Content-Type: application/json" \
  --data '{"cron":"0 * * * *","scheduled_time":1745856238000}'
```

The response uses the Local Explorer API envelope. Its `result` includes the handler `outcome` and `noRetry` value. A successful API request does not necessarily mean the handler succeeded. Check `result.outcome` for the invocation result.

#### View past events

In Overview, select your Worker.

Under Trigger Events, select View events.

### Bindings

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/runtime-apis/bindings/index.mdx)

Bindings allow your Worker to interact with resources on the Cloudflare Developer Platform as well as external cloud and AI services. For Cloudflare services, bindings provide better performance and fewer restrictions than the REST APIs, which are intended for non-Workers applications. For external providers that support OpenID Connect (OIDC) or mutual TLS, Federated credentials (OIDC) and mTLS certificates bring the same capability-binding model to outbound requests without storing static credentials in your Worker.

During local development, bindings connect to locally simulated resources by default. You can also configure them to connect to real, production resources using remote bindings.

When you declare a binding on your Worker, you grant it a specific capability, such as being able to read and write files to an R2 bucket. For example:

```jsonc
{
	"main": "./src/index.js",
	"upload_source_maps": true,
	"r2_buckets": [
		{
			"binding": "MY_BUCKET",
			"bucket_name": "<MY_BUCKET_NAME>"
		}
	]
}
```

You can think of a binding as a permission and an API in one piece. With bindings, you never have to add secret keys or tokens to your Worker in order to access resources on your Cloudflare account — the permission is embedded within the API itself. The underlying secret is never exposed to your Worker's code, and therefore can't be accidentally leaked. Federated credential bindings extend this same model to external providers such as AWS, Google Cloud, Anthropic, and OpenAI by signing short-lived OIDC tokens and authenticating outbound requests outside your Worker's memory.

#### Making changes to bindings

When you deploy a change to your Worker, and only change its bindings (i.e. you don't change the Worker's code), Cloudflare may reuse existing isolates that are already running your Worker. This improves performance — you can change an environment variable or other binding without unnecessarily reloading your code.

As a result, you must be careful when "polluting" global scope with derivatives of your bindings. Anything you create there might continue to exist despite making changes to any underlying bindings. Consider an external client instance which uses a secret API key accessed from `env`: if you put this client instance in global scope and then make changes to the secret, a client instance using the original value might continue to exist. The correct approach would be to create a new client instance for each request.

If you have more advanced needs, explore the AsyncLocalStorage API, which provides a mechanism for exposing values down to child execution handlers.

#### How to access env

It is an argument to entrypoint handlers such as `fetch`:

```js
  export default {
  	async fetch(request, env) {
  		return new Response(`Hi, ${env.NAME}`);
  	},
  };
```

It is a class property on WorkerEntrypoint, DurableObject, and Workflow:

```js
  export class MyDurableObject extends DurableObject {
  	async sayHello() {
  		return `Hi, ${this.env.NAME}!`;
  	}
  }
```

It can be imported from `cloudflare:workers`:

```js
  import { env } from "cloudflare:workers";
  console.log(`Hi, ${env.NAME}`);
```

#### Importing env as a global

Workers do not allow I/O from outside a request context. This means that even though `env` is accessible from the top-level scope, you will not be able to access every binding's methods.

For instance, environment variables and secrets are accessible, and you are able to call `env.NAMESPACE.get` to get a Durable Object stub in the top-level context. However, calling methods on the Durable Object stub, making calls to a KV store, and calling to other Workers will not work.

```js
import { env } from "cloudflare:workers";

// This would error!
// env.KV.get('my-key')

export default {
	async fetch(req) {
		// This works
		let myVal = await env.KV.get("my-key");
		Response.new(myVal);
	},
};
```

Additionally, importing `env` from `cloudflare:workers` lets you avoid passing `env` as an argument through many function calls if you need to access a binding from a deeply-nested function. This can be helpful in a complex codebase.

```js
import { env } from "cloudflare:workers";

export default {
	fetch(req) {
		Response.new(sayHello());
	},
};

// env is not an argument to sayHello...
function sayHello() {
	let myName = getName();
	return `Hello, ${myName}`;
}

// ...nor is it an argument to getName
function getName() {
	return env.MY_NAME;
}
```

While using `env` from `cloudflare:workers` may be simpler to write than passing it through a series of function calls, passing `env` as an argument is a helpful pattern for dependency injection and testing.

#### Overriding env values

The `withEnv` function provides a mechanism for overriding values of `env`.

Imagine a user has defined the environment variable "NAME" to be "Alice" in their Wrangler configuration file and deployed a Worker. By default, logging `env.NAME` would print "Alice". Using the `withEnv` function, you can override the value of "NAME".

```js
import { env, withEnv } from "cloudflare:workers";

function logName() {
	console.log(env.NAME);
}

export default {
	fetch(req) {
		// this will log "Alice"
		logName();

		withEnv({ NAME: "Bob" }, () => {
			// this will log "Bob"
			logName();
		});

		// ...etc...
	},
};
```

This can be useful when testing code that relies on an imported `env` object.

### Fetch

[Source · cloudflare/cloudflare-docs](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/testing/miniflare/core/fetch.mdx)

#### HTTP Requests

Whenever an HTTP request is made, a `Request` object is dispatched to your worker, then the generated `Response` is returned. The `Request` object will include a `cf` object. Miniflare will log the method, path, status, and the time it took to respond.

If the Worker throws an error whilst generating a response, an error page containing the stack trace is returned instead.

#### Dispatching Events

When dispatching events, you are responsible for adding `CF-*` headers and the `cf` object. This lets you control their values for testing:

```js
const res = await mf.dispatchFetch("http://localhost:8787", {
	headers: {
		"CF-IPCountry": "GB",
	},
	cf: {
		country: "GB",
	},
});
```

#### Upstream

Miniflare will call each `fetch` listener until a response is returned. If no response is returned, or an exception is thrown and `passThroughOnException()` has been called, the response will be fetched from the specified upstream instead:

```js
import { Miniflare } from "miniflare";

const mf = new Miniflare({
	script: `
  addEventListener("fetch", (event) => {
    event.passThroughOnException();
    throw new Error();
  });
  `,
	upstream: "https://miniflare.dev",
});
// If you don't use the same upstream URL when dispatching, Miniflare will
// rewrite it to match the upstream
const res = await mf.dispatchFetch("https://miniflare.dev/core/fetch");
console.log(await res.text()); // Source code of this page
```

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- cloudflare/cloudflare-docs contributors — CC BY 4.0

[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) applies to the indicated text. See the notices for separate code terms.

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
