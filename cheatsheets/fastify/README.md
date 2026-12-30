# Fastify Cheat Sheet

**Fastify 5 · Node.js 20+ · 3000**

Design Node.js routes with JSON Schema, hooks, plugins, response serialization and injection tests. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Fastify commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. Use npm in a trusted project. Check the package name before accepting an npx installation prompt. For HTTP checks, start your local server in another terminal. Adjust the port and path to your application. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://fastify.dev/docs/latest/Guides/Getting-Started/) · 33 commands

### Start a project

**Change** · Create the npm project and copy the supplied server.cjs into it. Run subsequent commands from this directory.

```bash
mkdir lab && cd lab && npm init -y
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

**Check** · Trace which dependency introduced fastify before changing an indirect version. Run from the application root after installation.

```bash
npm explain fastify
```

**Check** · Query the registry for the latest tagged release of fastify. Compare with the local version before following release-specific advice.

```bash
npm view fastify version
```

**Check** · Show every resolved copy of fastify. Multiple versions can explain incompatible type definitions or unexpected runtime behavior.

```bash
npm ls fastify
```

**Change** · Ask npm to calculate an install plan. Review proposed additions before making changes to the lockfile.

```bash
npm install --dry-run
```

**Check** · Check where package requests go. A private mirror may lag behind public releases or require separate access.

```bash
npm config get registry
```

### Fastify runtime

**Change** · Install Fastify 5 in the current package. Use a Node release supported by its engine constraints.

```bash
npm install fastify@5
```

**Check** · Parse the server before starting it. Schema errors only become visible during application initialization.

```bash
node --check server.cjs
```

**Change** · Run the supplied server. Stop it before starting another process on the same port.

```bash
node server.cjs
```

**Change** · Reload the application on source changes. Check that plugin initialization can run repeatedly.

```bash
node --watch server.cjs
```

**Change** · Include stack traces for deprecations caused by plugins or outdated options.

```bash
node --trace-warnings server.cjs
```

**Change** · Run project tests. Prefer app.inject for request coverage without allocating real network ports.

```bash
node --test
```

**Check** · Inspect the JSON schema validator dependency when request coercion differs between environments.

```bash
npm ls ajv
```

**Check** · Identify the output serializer version when a response schema drops an unexpected field.

```bash
npm ls fast-json-stringify
```

**Check** · Inspect the router dependency when investigating wildcard and parameter matching.

```bash
npm ls find-my-way
```

**Check** · Create a fresh instance and print its actual runtime version without starting a server.

```bash
node -e "const app=require('fastify')();console.log(app.version);app.close()"
```

### Local HTTP checks

**Check** · Check response status and headers on a running local app. A 404 still confirms that the listener is responding.

```bash
curl -i http://127.0.0.1:3000/
```

**Check** · Print only the status for a lightweight smoke check. Add an explicit comparison before making it a release gate.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3000/
```

**Check** · Request the task collection as JSON. Adjust the path if a global prefix or blueprint mounts it elsewhere.

```bash
curl -i -H 'Accept: application/json' http://127.0.0.1:3000/tasks
```

**Check** · Check how the handler processes pagination. Quoting the URL keeps the shell from treating the ampersand as a background operator.

```bash
curl -i 'http://127.0.0.1:3000/tasks?page=2&limit=5'
```

**Check** · Inspect the fallback response. An API should return a useful status without exposing a development stack trace.

```bash
curl -i http://127.0.0.1:3000/no-such-route
```

**Check** · Send HEAD to inspect caching and content headers without downloading a body. A 405 indicates the method is unavailable.

```bash
curl -I http://127.0.0.1:3000/
```

### Run the three examples

**Change** · Install only the dependencies for these exercises in the examples directory. Keep this environment separate from application dependencies.

```bash
npm install --ignore-scripts
```

**Change** · Validate an integer query. Page zero returns 400 and page two returns 200. See Working examples for file placement and prerequisites.

```bash
node schema.mjs
```

**Change** · Limit the serialized response. Only the name field is present. See Working examples for file placement and prerequisites.

```bash
node response.mjs
```

**Change** · Group routes in a plugin. The results are 404 and 200. See Working examples for file placement and prerequisites.

```bash
node prefix.mjs
```

## Working examples

Extract Starter ZIP, then open its examples directory in a fresh workspace. These are independent Node.js 24 scripts. Install the packages below in that folder once. The scripts exercise individual framework APIs without requiring a full application build.

Install example dependencies

```bash
npm install --ignore-scripts
```

### 1. Validate an integer query

The query arrives as text. Fastify uses its schema to coerce an integer and reject values below one before the handler runs. Injection avoids opening a port.

Save as schema.mjs and run node schema.mjs.

```javascript
import Fastify from 'fastify'
const app = Fastify()
const querystring = { type: 'object', required: ['page'],
  properties: { page: { type: 'integer', minimum: 1 } } }
app.get('/', { schema: { querystring } }, async req => req.query)
for (const page of [0, 2]) {
  const res = await app.inject('/?page=' + page)
  console.log(res.statusCode)
}
await app.close()
```

> **Expected result** · Page zero returns 400 and page two returns 200.

### 2. Limit the serialized response

Specify an output schema to control the public shape. Compare the returned keys to the internal object. A response schema complements authorization checks.

Save as response.mjs and run node response.mjs.

```javascript
import Fastify from 'fastify'
const app = Fastify()
const response = { 200: { type: 'object',
  properties: { name: { type: 'string' } } } }
app.get('/', { schema: { response } },
  async () => ({ name: 'Ada', internalNote: 'review' }))
console.log((await app.inject('/')).json())
await app.close()
```

> **Expected result** · Only the name field is present.

### 3. Group routes in a plugin

Register a version prefix once instead of hardcoding it into each handler. Inject both paths to verify that the route is unavailable outside the plugin prefix.

Save as prefix.mjs and run node prefix.mjs.

```javascript
import Fastify from 'fastify'
const app = Fastify()
app.register(async api => {
  api.get('/health', async () => ({ ok: true }))
}, { prefix: '/v1' })
for (const path of ['/health', '/v1/health'])
  console.log((await app.inject(path)).statusCode)
await app.close()
```

> **Expected result** · The results are 404 and 200.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `register` | Create a plugin scope |
| `schema.body` | Validate JSON input |
| `reply.code` | Set the response status |
| `addHook` | Join a lifecycle phase |
| `decorate` | Attach a shared capability |
| `inject` | Test without a listening port |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files.

```bash
mkdir tasks && cd tasks
npm init -y
npm install fastify@5
node server.cjs
```

### Starter file

Save the following in `server.cjs`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Build a fresh instance for each test. A schema checks the shape before the handler runs. The whitespace check handles strings that pass minLength but contain no visible content.

```js
const Fastify = require('fastify');
function build() {
  const app = Fastify();
  const rows = [];
  const body = {
    type: 'object', required: ['title'],
    properties: {title: {type: 'string', minLength: 1, maxLength: 120}}
  };
  app.get('/tasks', async () => rows);
  app.post('/tasks', {schema: {body}}, async (request, reply) => {
    const title = request.body.title.trim();
    if (!title) return reply.code(400).send({error:'title required'});
    const task = {id: rows.length + 1, title, done: false};
    rows.push(task);
    return reply.code(201).send(task);
  });
  return app;
}
module.exports = build;
if (require.main === module) {
  build().listen({port: 3000}).catch(err => {
    console.error(err);
    process.exitCode = 1;
  });
}
```

## Limit serialized fields
Register inside build before returning app. Define a response schema so an extra internal field added later does not appear in the public JSON.
```js
app.get('/summary', {
  schema: {response: {200: {
    type: 'object', properties: {count: {type: 'integer'}}
  }}}
}, async () => ({count: rows.length, internal: 'omitted'}));
```

## Scope a hook to a plugin
Only the prefixed route receives the header. Parent and sibling routes keep their original behavior.
```js
app.register(async function reports(instance) {
  instance.addHook('onRequest', async (request, reply) => {
    reply.header('Cache-Control', 'no-store');
  });
  instance.get('/open', async () => rows.filter(t => !t.done));
}, {prefix: '/reports'});
```

## Validate path parameters
Use a JSON Schema object for params. With the default validator a suitable numeric string can be coerced into an integer.
```js
app.get('/tasks/:id', {schema: {params: {
  type: 'object', required: ['id'],
  properties: {id: {type: 'integer', minimum: 1}}
}}}, async (req, reply) => {
  const task = rows.find(t => t.id === req.params.id);
  return task ?? reply.code(404).send({error:'missing'});
});
```

## Test with inject
Save as server.test.cjs and run node --test. Closing the instance releases plugin resources.
```js
const test = require('node:test');
const assert = require('node:assert/strict');
const build = require('./server.cjs');
test('creates a task', async t => {
  const app = build();
  t.after(() => app.close());
  const r = await app.inject({method:'POST', url:'/tasks', payload:{title:'Read'}});
  assert.equal(r.statusCode, 201);
  assert.equal(r.json().title, 'Read');
});
```

## Exercise the HTTP contract

Start the server, then use a second POSIX shell. These requests target the starter before the extensions. Check both an empty string and a whitespace-only title. The schema and the handler reject different inputs.

### Create and read

```bash
url=http://localhost:3000/tasks
curl -i "$url"
curl -i "$url" -H "Accept: application/json" -H "Content-Type: application/json" -d '{"title":"Read"}'
curl -i "$url"
```

Expect status 201 for creation and 200 for the list. With empty storage the created object contains these fields. Compare the returned ID before using it in another request.

```json
{"id":1,"title":"Read","done":false}
```

### Reject invalid input

In the same shell, send a title made entirely of spaces.

```bash
curl -i "$url" -H "Accept: application/json" -H "Content-Type: application/json" -d '{"title":"   "}'
```

Expect HTTP 400. Fetch the list again and verify that the number of records is unchanged.

### State and persistence

The starter stores data in process memory. Restarting the application clears the list and multiple workers can return different results. For a shared deployment, use a database-generated key and enforce validation on every write.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| A route is missing | Wait for app.ready() before printing app.printRoutes() to inspect plugin prefixes. |
| A hook runs twice | Use either an async function or a done callback for that hook. |

## Further reading

- [Fastify documentation](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/)
- [Compare with Express.js](../express/)
- [Compare with NestJS](../nestjs/)


## Practice lab

### Two plugins need different defaults

Register two route groups with different hooks. Send requests with inject and compare the returned headers. If the hooks affect both groups, inspect which instance registered them. Keep validation schemas close to the routes that own their input shape.

## Fastify reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Guides · Testing

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Guides/Testing.md)

### Testing

Testing is one of the most important parts of developing an application. Fastify is very flexible when it comes to testing and is compatible with most testing frameworks (such as Node Test Runner, which is used in the examples below).

### Application

Let's `cd` into a fresh directory called 'testing-example' and type `npm init -y` in our terminal.

### Separating concerns makes testing easy

First, we are going to separate our application code from our server code:

```js
'use strict'

const fastify = require('fastify')

function build(opts={}) {
  const app = fastify(opts)
  app.get('/', async function (request, reply) {
    return { hello: 'world' }
  })

  return app
}

module.exports = build
```

### Benefits of using fastify.inject()

Fastify comes with built-in support for fake HTTP injection thanks to `light-my-request`.

First, our code will run inside an asynchronous function, giving us access to async/await.

`.inject` ensures all registered plugins have booted up and our application is ready to test. Finally, we pass the request method we want to use and a route. Using await we can store the response without a callback.

Run the test file in your terminal `node app.test.js`

```sh
status code:  200
body:  {"hello":"world"}
```

### Testing with HTTP injection

Finally, run `npm test` in the terminal and see your test results!

or in the promisified version

Async await is supported as well!

### Testing with a running server

Fastify can also be tested after starting the server with `fastify.listen()` or after initializing routes and plugins with `fastify.ready()`.

### Example

Uses app.js from the previous example.

test-listen.js (testing with `undici`)

test-ready.js (testing with `SuperTest`)

```js
const { test } = require('node:test')
const supertest = require('supertest')
const buildFastify = require('./app')

test('GET `/` route', async (t) => {
  const fastify = buildFastify()

  t.after(() => fastify.close())

  await fastify.ready()

  const response = await supertest(fastify.server)
    .get('/')
    .expect(200)
    .expect('Content-Type', 'application/json; charset=utf-8')
  t.assert.deepStrictEqual(response.body, { hello: 'world' })
})
```

### How to inspect node tests

Isolate your test by passing the `{only: true}` option

```javascript
test('should ...', {only: true}, t => ...)
```

`--test-only` specifies to run tests with the `only` option enabled

`--inspect-brk` will launch the node debugger

In VS Code, create and launch a `Node.js: Attach` debug configuration. No modification should be necessary.

Now you should be able to step through your test file (and the rest of `Fastify`) in your code editor.

### Plugins

Let's `cd` into a fresh directory called 'testing-plugin-example' and type `npm init -y` in our terminal.

```js
const fP = require("fastify-plugin")

async function myPlugin(fastify, options) {
    fastify.decorateRequest("helloRequest", "Hello World")
    fastify.decorate("helloInstance", "Hello Fastify Instance")
}

module.exports = fP(myPlugin)
```

A basic example of a Plugin. See Plugin Guide

Create the test for the endpoint.

Test the ``.decorate()`` and ``.decorateRequest()``.

## Hooks

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Reference/Hooks.md)

Hooks are registered with the `fastify.addHook` method and allow you to listen to specific events in the application or request/response lifecycle. You have to register a hook before the event is triggered, otherwise, the event is lost.

Manage Errors from a hook

Respond to a request from a hook

Using Hooks to Inject Custom Properties

ℹ️ Note: &gt; The `done` callback is not available when using `async`/`await` or &gt; returning a `Promise`. If you do invoke a `done` callback in this situation &gt; unexpected behavior may occur, e.g. duplicate invocation of handlers.

### Request/Reply Hooks

Request and Reply are the core Fastify objects.

`done` is the function to continue with the lifecycle.

It is easy to understand where each hook is executed by looking at the lifecycle page.

Hooks are affected by Fastify's encapsulation, and can thus be applied to selected routes. See the Scopes section for more information.

### onRequest

ℹ️ Note: &gt; In the onRequest hook, `request.body` will always be &gt; `undefined`, because the body parsing happens before the &gt; preValidation hook.

### preParsing

If you are using the `preParsing` hook, you can transform the request payload stream before it is parsed. It receives the request and reply objects as other hooks, and a stream with the current request payload.

If it returns a value (via `return` or via the callback function), it must return a stream.

For instance, you can decompress the request body:

```js
fastify.addHook('preParsing', (request, reply, payload, done) => {
  // Some code
  done(null, newPayload)
})
```

ℹ️ Note: &gt; In the preParsing hook, `request.body` will always be &gt; `undefined`, because the body parsing happens before the &gt; preValidation hook.

ℹ️ Note: &gt; You should also add a `receivedEncodedLength` property to the &gt; returned stream. This property is used to correctly match the request payload &gt; with the `Content-Length` header value. Ideally, this property should be updated &gt; on each received chunk.

ℹ️ Note: &gt; The size of the returned stream is checked to not exceed the limit &gt; set in `bodyLimit` option.

### preValidation

If you are using the `preValidation` hook, you can change the payload before it is validated. For example:

```js
fastify.addHook('preValidation', (request, reply, done) => {
  request.body = { ...request.body, importantKey: 'randomString' }
  done()
})
```

### preHandler

The `preHandler` hook allows you to specify a function that is executed before a route's handler.

```js
fastify.addHook('preHandler', (request, reply, done) => {
  // some code
  done()
})
```

### preSerialization

If you are using the `preSerialization` hook, you can change (or replace) the payload before it is serialized. For example:

```js
fastify.addHook('preSerialization', (request, reply, payload, done) => {
  const err = null
  const newPayload = { wrapped: payload }
  done(err, newPayload)
})
```

ℹ️ Note: &gt; The hook is NOT called if the payload is a `string`, a `Buffer`, a &gt; `stream`, or `null`.

### onError

This hook is useful if you need to do some custom error logging or add some specific header in case of error.

It is not intended for changing the error, and calling `reply.send` will throw an exception.

This hook will be executed before the Custom Error Handler set by `setErrorHandler`.

ℹ️ Note: &gt; Unlike the other hooks, passing an error to the `done` function is not &gt; supported.

### onSend

If you are using the `onSend` hook, you can change the payload. For example:

```js
fastify.addHook('onSend', (request, reply, payload, done) => {
  const err = null;
  const newPayload = payload.replace('some-text', 'some-new-text')
  done(err, newPayload)
})
```

You can also clear the payload to send a response with an empty body by replacing the payload with `null`:

```js
fastify.addHook('onSend', (request, reply, payload, done) => {
  reply.code(304)
  const newPayload = null
  done(null, newPayload)
})
```

You can also send an empty body by replacing the payload with the empty string &gt; `''`, but be aware that this will cause the `Content-Length` header to be set &gt; to `0`, whereas the `Content-Length` header will not be set if the payload is &gt; `null`.

ℹ️ Note: &gt; If you change the payload, you may only change it to a `string`, a &gt; `Buffer`, a `stream`, a `ReadableStream`, a `Response`, or `null`.

### onResponse

The `onResponse` hook is executed when a response has been sent, so you will not be able to send more data to the client. It can however be useful for sending data to external services, for example, to gather statistics.

### onTimeout

`onTimeout` is useful if you need to monitor the request timed out in your service (if the `connectionTimeout` property is set on the Fastify instance). The `onTimeout` hook is executed when a request is timed out and the HTTP socket has been hung up. Therefore, you will not be able to send data to the client.

ℹ️ Note: &gt; The `onTimeout` hook is triggered by socket-level timeouts set via &gt; `connectionTimeout`. For application-level per-route timeouts, see the &gt; `handlerTimeout` option which uses &gt; `request.signal` for cooperative cancellation.

### onRequestAbort

The `onRequestAbort` hook is executed when a client closes the connection before the entire request has been processed. Therefore, you will not be able to send data to the client.

ℹ️ Note: &gt; Client abort detection is not completely reliable. &gt; See: `Detecting-When-Clients-Abort.md`

### Manage Errors from a hook

If you get an error during the execution of your hook, just pass it to `done()` and Fastify will automatically close the request and send the appropriate error code to the user.

```js
fastify.addHook('onRequest', (request, reply, done) => {
  done(new Error('Some error'))
})
```

If you want to pass a custom error code to the user, just use `reply.code()`:

```js
fastify.addHook('preHandler', (request, reply, done) => {
  reply.code(400)
  done(new Error('Some error'))
})
```

The error will be handled by `Reply`.*

### Respond to a request from a hook

Calling `reply.send()` and letting the `async` function return on its own is not sufficient. `Reply` is a thenable that settles when the response has finished being written, so returning or awaiting it is what makes the hook wait for that; a bare `reply.send()` lets the hook settle on the next microtask tick instead, while the `onSend` chain is still running. The hook chain then sees a response that has not ended yet and continues into the route handler. Whether this happens depends on how many other `async` hooks are registered, so the bare form can appear to work and then stop working when an unrelated hook is added elsewhere.

## Reply

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Reference/Reply.md)

Type of the final payload

### Introduction

`.code(statusCode)` - Sets the status code.

`.statusCode` - Read and set the HTTP status code.

`.elapsedTime` - Returns the amount of time passed since the request was received by Fastify.

`.mediaType` - The media type extracted from `Content-Type` header.

`.server` - A reference to the fastify instance object.

`.header(name, value)` - Sets a response header.

`.headers(object)` - Sets all the keys of the object as response headers.

`.getHeader(name)` - Retrieve value of already set header.

`.getHeaders()` - Gets a shallow copy of all current response headers.

`.removeHeader(key)` - Remove the value of a previously set header.

`.hasHeader(name)` - Determine if a header has been set.

`.writeEarlyHints(hints, callback)` - Sends early hints to the user while the response is being prepared.

`.trailer(key, function)` - Sets a response trailer.

`.hasTrailer(key)` - Determine if a trailer has been set.

`.removeTrailer(key)` - Remove the value of a previously set trailer.

`.redirect(dest, [code])` - Redirect to the specified URL, the status code is optional (defaults to `302`).

`.callNotFound()` - Invokes the custom not found handler.

`.serialize(payload)` - Serializes the specified payload using the default JSON serializer or using the custom serializer (if one is set) and returns the serialized payload.

`.getSerializationFunction(schema | httpStatus, [contentType])` - Returns the serialization function for the specified schema or http status, if any of either are set.

`.compileSerializationSchema(schema, [httpStatus], [contentType])` - Compiles the specified schema and returns a serialization function using the default (or customized) `SerializerCompiler`. The optional `httpStatus` is forwarded to the `SerializerCompiler` if provided, default to `undefined`.

`.serializeInput(data, schema, [,httpStatus], [contentType])` - Serializes the specified data using the specified schema and returns the serialized payload. If the optional `httpStatus`, and `contentType` are provided, the function will use the serializer function given for that specific content type and HTTP Status Code. Default to `undefined`.

`.serializer(function)` - Sets a custom serializer for the payload.

`.send(payload)` - Sends the payload to the user, could be a plain text, a buffer, JSON, stream, or an Error object.

`.sent` - A boolean value that you can use if you need to know if `send` has already been called.

`.hijack()` - interrupt the normal request lifecycle.

`.raw` - The `http.ServerResponse` from Node core.

`.log` - The logger instance of the incoming request.

`.getDecorator(name)` - Returns the value of a reply decorator.

```js
fastify.get('/', options, function (request, reply) {
  // Your code
  reply
    .code(200)
    .header('Content-Type', 'application/json; charset=utf-8')
    .send({ hello: 'world' })
})
```

### .statusCode

This property reads and sets the HTTP status code. It is an alias for `reply.code()` when used as a setter.

```js
if (reply.statusCode >= 299) {
  reply.statusCode = 500
}
```

### .sent

As the name suggests, `.sent` is a property to indicate if a response has been sent via `reply.send()`. It will also be `true` in case `reply.hijack()` was used.

In case a route handler is defined as an async function or it returns a promise, it is possible to call `reply.hijack()` to indicate that the automatic invocation of `reply.send()` once the handler promise resolve should be skipped. By calling `reply.hijack()`, an application claims full responsibility for the low-level request and response. Moreover, hooks will not be invoked.

### .log

The logger instance of the incoming request. It is the same instance as `request.log`, so every log line includes the request id. See Logging for more information.

```js
fastify.get('/', function (request, reply) {
  reply.log.info('sending the response')
  reply.send({ hello: 'world' })
})
```

### .raw

This is the `http.ServerResponse` from Node core. Whilst you are using the Fastify `Reply` object, the use of `Reply.raw` functions is at your own risk as you are skipping all the Fastify logic of handling the HTTP response. e.g.:

```js
app.get('/cookie-2', (req, reply) => {
  reply.setCookie('session', 'value', { secure: false }) // this will not be used

  // in this case we are using only the nodejs http server response object
  reply.raw.writeHead(200, { 'Content-Type': 'text/plain' })
  reply.raw.write('ok')
  reply.raw.end()
})
```

Another example of the misuse of `Reply.raw` is explained in Reply.

### .server

The Fastify server instance, scoped to the current encapsulation context.

```js
fastify.decorate('util', function util () {
  return 'foo'
})

fastify.get('/', async function (req, rep) {
  return rep.server.util() // foo
})
```

### .routeOptions

A read-only reference to the route options of the incoming request. It is the same object as `request.routeOptions`.

```js
fastify.get('/', { config: { foo: 'bar' } }, function (request, reply) {
  reply.send(reply.routeOptions.config.foo) // bar
})
```

### .mediaType

Returns the media type extracted from `Content-Type` header. When `Content-Type` header is missing, it will return `undefined`.

```js
if (reply.mediaType === 'image/gif') {
  const versionBuffer = new Uint8Array(reply.payload, 3, 3)
  reply.header('x-gif-version', new TextDecoder().decode(versionBuffer))
}
```

### .elapsedTime

Invokes the custom response time getter to calculate the amount of time passed since the request was received by Fastify.

```js
const milliseconds = reply.elapsedTime
```

### .send(data)

As the name suggests, `.send()` is the function that sends the payload to the end user.

### Objects

As noted above, if you are sending JSON objects, `send` will serialize the object with fast-json-stringify if you set an output schema, otherwise, `JSON.stringify()` will be used.

### Strings

If you pass a string to `send` without a `Content-Type`, it will be sent as `text/plain; charset=utf-8`. If you set the `Content-Type` header and pass a string to `send`, it will be serialized with the custom serializer if one is set, otherwise, it will be sent unmodified.

### Buffers

If you are sending a buffer and you have not set a `'Content-Type'` header, *send* will set it to `'application/octet-stream'`.

As noted above, Buffers are considered to be pre-serialized, so they will be sent unmodified without response validation.

### TypedArrays

`send` manages TypedArray like a Buffer, and sets the `'Content-Type'` header to `'application/octet-stream'` if not already set.

As noted above, TypedArray/Buffers are considered to be pre-serialized, so they will be sent unmodified without response validation.

### Streams

If you are sending a stream and you have not set a `'Content-Type'` header, *send* will set it to `'application/octet-stream'`.

As noted above, streams are considered to be pre-serialized, so they will be sent unmodified without response validation.

When sending streams over HTTP/2, Fastify does not change the chunks emitted by the stream. If a stream can emit very large chunks, split them in your application code, for example by using `fs.createReadStream()` or a transform stream that emits smaller chunks.

### ReadableStream

`ReadableStream` will be treated as a node stream mentioned above, the content is considered to be pre-serialized, so they will be sent unmodified without response validation.

### Response

`Response` allows to manage the reply payload, status code and headers in one place. The payload provided inside `Response` is considered to be pre-serialized, so they will be sent unmodified without response validation.

Please be aware when using `Response`, the status code and headers will not directly reflect to `reply.statusCode` and `reply.getHeaders()`. Such behavior is based on `Response` only allow `readonly` status code and headers. The data is not allow to be bi-direction editing, and may confuse when checking the `payload` in `onSend` hooks.

## Reference · Errors

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Reference/Errors.md)

### Errors

Error Handling In Node.js

Catching Errors In Promises

Errors In Input Data

Catching Uncaught Errors In Fastify

What The Default Error Handler Sends

Errors In Fastify Lifecycle Hooks And A Custom Error Handler

### Uncaught Errors

In Node.js, uncaught errors can cause memory leaks, file descriptor leaks, and other major production issues. Domains were a failed attempt to fix this.

Given that it is not possible to process all uncaught errors sensibly, the best way to deal with them is to crash.

### Catching Errors In Promises

When using promises, attach a `.catch()` handler synchronously.

### Errors In Fastify

Fastify follows an all-or-nothing approach and aims to be lean and optimal. The developer is responsible for ensuring errors are handled properly.

### Errors In Input Data

Most errors result from unexpected input data, so it is recommended to validate input data against a JSON schema.

Errors that Fastify creates when it rejects an invalid request, such as a failed schema validation or a malformed body, do not have a stack trace, as it would only point at Fastify internals. These are `FST_ERR_VALIDATION`, `FST_ERR_CTP_BODY_TOO_LARGE`, `FST_ERR_CTP_INVALID_MEDIA_TYPE`, `FST_ERR_CTP_INVALID_CONTENT_LENGTH`, `FST_ERR_CTP_EMPTY_JSON_BODY`, `FST_ERR_CTP_INVALID_JSON_BODY`, `FST_ERR_BAD_URL`, `FST_ERR_MAX_PARAM_LENGTH` and `FST_ERR_ROUTE_MISSING_CONTENT_TYPE`.

### Catching Uncaught Errors In Fastify

synchronous routes, e.g. `app.get('/', () =&gt; { throw new Error('kaboom') })`

In both cases, the error will be caught safely and routed to Fastify's default error handler, resulting in a `500 Internal Server Error` response.

### What The Default Error Handler Sends

The default error handler serializes the error into a JSON body with the `statusCode`, `error`, and `message` properties, plus `code` when the error carries one:

```js
app.get('/', async () => { throw new Error('kaboom') })
```

The `error` property is the generic HTTP status text, but `message` is `error.message` verbatim. This applies to every status code, including `500`. Fastify's built-in error serializer emits only these four properties, so the stack trace is not part of the default payload — but a route-level response schema replaces that serializer, and one that declares a `stack` property will serialize it.

Security: &gt; Because `message` and `code` are forwarded as-is, errors thrown by libraries &gt; deeper in your application are exposed to the client. A database driver &gt; error, for example, can leak schema details and query text: &gt; &gt; ``json &gt; { &gt; "statusCode": 500, &gt; "code": "ER_BAD_FIELD_ERROR", &gt; "error": "Internal Server Error", &gt; "message": "Unknown column 'username' in 'field list'" &gt; } &gt; `` &gt; &gt; Fastify does not distinguish between development and production here. If &gt; unexpected errors must not reach the client, handle this explicitly.

Register a `setErrorHandler` to replace the message for errors you did not raise deliberately, while letting the ones you did pass through:

```js
app.setErrorHandler(function (error, request, reply) {
  // Errors with a statusCode below 500 were raised deliberately by this
  // application, as were validation errors. A status code below 500 is not on
  // its own a guarantee that the message is safe to expose — narrow this
  // condition if any of yours are not.
  if (error.validation || (error.statusCode && error.statusCode < 500)) {
    return reply.send(error)
  }

  // Anything else is unexpected: log it, but do not describe it to the client.
  this.log.error({ err: error }, 'unhandled error')
  reply.status(500).send({
    statusCode: 500,
    error: 'Internal Server Error',
    message: 'Internal Server Error'
  })
})
```

The handler above is registered on the root instance, so it applies to every route. Error handlers are encapsulated; for how they resolve across plugin contexts, see the next section.

Note that a route-level response schema is still applied to whatever the error handler sends, and will reshape the payload accordingly — including properties the built-in error serializer would have omitted, such as `stack`. See Serialization.

### Errors In Fastify Lifecycle Hooks And A Custom Error Handler

From the Hooks documentation: &gt; If you get an error during the execution of your hook, just pass it to &gt; `done()` and Fastify will automatically close the request and send the &gt; appropriate error code to the user.

When a custom error handler is defined through `setErrorHandler`, it will receive the error passed to the `done()` callback or through other supported automatic error handling mechanisms. If `setErrorHandler` is used multiple times, the error will be routed to the most precedent handler within the error encapsulation context. Error handlers are fully encapsulated, so a `setErrorHandler` call within a plugin will limit the error handler to that plugin's context.

The root error handler is Fastify's generic error handler. This error handler will use the headers and status code in the `Error` object, if they exist. The headers and status code will not be automatically set if a custom error handler is provided.

`reply.send(data)` behaves as in regular route handlers

objects are serialized, triggering the `preSerialization` lifecycle hook if defined

strings, buffers, and streams are sent to the client with appropriate headers (no serialization)

Throwing a new error in a custom error handler will call the parent `errorHandler`.

The `onError` hook will be triggered once for the first error thrown

An error will not be triggered twice from a lifecycle hook. Fastify internally monitors error invocation to avoid infinite loops for errors thrown in the reply phases of the lifecycle (those after the route handler)

When using Fastify's custom error handling through `setErrorHandler`, be aware of how errors are propagated between custom and default error handlers.

To ensure consistent error handling, throw instances of `Error`. For example, replace `throw 'foo'` with `throw new Error('foo')` in the `/bad` route to ensure errors propagate through the custom error handling chain as intended. This practice helps avoid potential pitfalls when working with custom error handling in Fastify.

### Fastify Error Codes

You can access `errorCodes` for mapping:

```js
// ESM
import { errorCodes } from 'fastify'

// CommonJS
const errorCodes = require('fastify').errorCodes
```

Below is a table with all the error codes used by Fastify.

## Routes

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Reference/Routes.md)

The route methods configure the endpoints of the application. Routes can be declared using the shorthand method or the full declaration.

Handling of / route inside prefixed plugins

### Routes options

`method`: currently it supports `GET`, `HEAD`, `TRACE`, `DELETE`, `OPTIONS`, `PATCH`, `PUT`, `POST` and `QUERY`. To accept more methods, the `addHttpMethod` must be used. It could also be an array of methods.

`url`: the path of the URL to match this route (alias: `path`).

`schema`: an object containing the schemas for the request and response. They need to be in JSON Schema format, check here for more info.

`body`: validates the body of the request if it is a POST, PUT, PATCH, TRACE, SEARCH, PROPFIND, PROPPATCH, LOCK or QUERY method.

`response`: filter and generate a schema for the response, setting a schema allows us to have 10-20% more throughput.

`exposeHeadRoute`: creates a sibling `HEAD` route for any `GET` routes. Defaults to the value of `exposeHeadRoutes` instance option. If you want a custom `HEAD` handler without disabling this option, make sure to define it before the `GET` route.

`attachValidation`: attach `validationError` to request, if there is a schema validation error, instead of sending the error to the error handler. The default error format is the Ajv one. Requests whose content type is not listed in `schema.body.content` are rejected with a `415` response before validation and never reach the handler.

`onRequest(request, reply, done)`: a function called as soon as a request is received, it could also be an array of functions.

`preParsing(request, reply, payload, done)`: a function called before parsing the request, it could also be an array of functions.

`preValidation(request, reply, done)`: a function called after the shared `preValidation` hooks, useful if you need to perform authentication at route level for example, it could also be an array of functions.

`preHandler(request, reply, done)`: a function called just before the request handler, it could also be an array of functions.

`preSerialization(request, reply, payload, done)`: a function called just before the serialization, it could also be an array of functions.

`onSend(request, reply, payload, done)`: a function called right before a response is sent, it could also be an array of functions.

`onResponse(request, reply, done)`: a function called when a response has been sent, so you will not be able to send more data to the client. It could also be an array of functions.

`onTimeout(request, reply, done)`: a function called when a request is timed out and the HTTP socket has been hung up.

`onError(request, reply, error, done)`: a function called when an Error is thrown or sent to the client by the route handler.

`handler(request, reply)`: the function that will handle this request. The Fastify server will be bound to `this` when the handler is called. Note: using an arrow function will break the binding of `this`.

`errorHandler(error, request, reply)`: a custom error handler for the scope of the request. Overrides the default error global handler, and anything set by `setErrorHandler`, for requests to the route. To access the default handler, you can access `instance.errorHandler`. Note that this will point to fastify's default `errorHandler` only if a plugin hasn't overridden it already.

`childLoggerFactory(logger, binding, opts, rawReq)`: a custom factory function that will be called to produce a child logger instance for every request. See `childLoggerFactory` for more info. Overrides the default logger factory, and anything set by `setChildLoggerFactory`, for requests to the route. To access the default factory, you can access `instance.childLoggerFactory`. Note that this will point to Fastify's default `childLoggerFactory` only if a plugin hasn't overridden it already.

`validatorCompiler({ schema, method, url, httpPart })`: function that builds schemas for request validations. See the Validation and Serialization documentation.

`serializerCompiler({ schema, method, url, httpStatus, contentType })`: function that builds schemas for response serialization. See the Validation and Serialization documentation.

`schemaErrorFormatter(errors, dataVar)`: function that formats the errors from the validation compiler. See the Validation and Serialization documentation. Overrides the global schema error formatter handler, and anything set by `setSchemaErrorFormatter`, for requests to the route.

`bodyLimit`: prevents the default JSON body parser from parsing request bodies larger than this number of bytes. Must be an integer. You may also set this option globally when first creating the Fastify instance with `fastify(options)`. Defaults to `1048576` (1 MiB).

`handlerTimeout`: maximum number of milliseconds for the route's full lifecycle. Overrides the server-level `handlerTimeout`. Must be an integer between `1` and `2147483647`, the longest delay a Node.js timer supports. When the timeout fires, `request.signal` is aborted and a 503 error is sent through the error handler (which can be customized per-route).

`logSerializers`: set serializers to log for this route.

`config`: object used to store custom configuration.

`version`: a semver compatible string that defines the version of the endpoint. Example.

`constraints`: defines route restrictions based on request properties or values, enabling customized matching using find-my-way constraints. Includes built-in `version` and `host` constraints, with support for custom constraint strategies.

`prefixTrailingSlash`: string used to determine how to handle passing `/` as a route with a prefix.

`both` (default): Will register both `/prefix` and `/prefix/`.

this option does not override `ignoreTrailingSlash` in Server configuration.

`request` is defined in Request.

`reply` is defined in Reply.

ℹ️ Note: &gt; The documentation for `onRequest`, `preParsing`, `preValidation`, &gt; `preHandler`, `preSerialization`, `onSend`, and `onResponse` is detailed in &gt; Hooks. To send a response before the request is handled by the &gt; `handler`, see Respond to a request from &gt; a hook.

### Shorthand declaration

The `QUERY` method (RFC 10008) requires a `Content-Type` header.

```js
const opts = {
  schema: {
    response: {
      200: {
        type: 'object',
        properties: {
          hello: { type: 'string' }
        }
      }
    }
  }
}
fastify.get('/', opts, (request, reply) => {
  reply.send({ hello: 'world' })
})
```

`fastify.all(path, [options], handler)` will add the same handler to all the supported methods.

The handler may also be supplied via the `options` object:

```js
const opts = {
  schema: {
    response: {
      200: {
        type: 'object',
        properties: {
          hello: { type: 'string' }
        }
      }
    }
  },
  handler: function (request, reply) {
    reply.send({ hello: 'world' })
  }
}
fastify.get('/', opts)
```

ℹ️ Note: &gt; Specifying the handler in both `options` and as the third parameter to &gt; the shortcut method throws a duplicate `handler` error.

### Url building

Fastify supports both static and dynamic URLs.

To register a parametric path, use a *colon* before the parameter name. For wildcard, use a *star*. Static routes are always checked before parametric and wildcard routes.

Because non-static requests fall through to dynamic routes when no static route matches, root-level parametric routes (such as `/:param`) or wildcard routes (such as `/*`) will match automatic browser requests like `/favicon.ico`. When unhandled, this can trigger route validation or application handlers unexpectedly. To prevent this, register an explicit static route (such as returning a `204` status code), or use a plugin such as `fastify-no-icon`.

## Logging

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Reference/Logging.md)

### Enable Logging

As Fastify is focused on performance, it uses pino as its logger, with the default log level set to `'info'` when enabled.

The log level can be set per-route. See the routes documentation.

### Basic Logging Setup

The following enables the production JSON logger:

```js
const fastify = require('fastify')({
  logger: true
})
```

### Environment-Specific Configuration

Enabling the logger for local development, production, and test environments requires additional configuration:

```js
const envToLogger = {
  development: {
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    },
  },
  production: true,
  test: false,
}
const fastify = require('fastify')({
  logger: envToLogger[environment] ?? true // defaults to true if no matching environment is found
})
```

⚠ Warning: &gt; `pino-pretty` needs to be installed as a dev dependency. It is not included &gt; by default for performance reasons.

### Usage

The logger can be used in route handlers as follows:

```js
fastify.get('/', options, function (request, reply) {
  request.log.info('Some info about the current request')
  reply.send({ hello: 'world' })
})
```

To log outside route handlers, use the logger available on the Fastify instance:

```js
fastify.log.info('Something important happened!')
```

### Passing Logger Options

To pass options to the logger, provide them to Fastify. See the Pino documentation for the full list of available options. To specify a file destination, use:

```js
const fastify = require('fastify')({
  logger: {
    level: 'info',
    file: '/path/to/file' // Uses pino.destination()
  }
})

fastify.get('/', options, function (request, reply) {
  request.log.info('Some info about the current request')
  reply.send({ hello: 'world' })
})
```

To pass a custom stream to the Pino instance, add a `stream` field to the logger object:

```js
const split = require('split2')
const stream = split(JSON.parse)

const fastify = require('fastify')({
  logger: {
    level: 'info',
    stream: stream
  }
})
```

### Request ID Tracking

By default, Fastify adds an ID to every request for easier tracking. If the `requestIdHeader` option is set and the corresponding header is present, its value is used; otherwise, a new incremental ID is generated. See the Fastify factory options `requestIdHeader` and `genReqId` for customization options.

⚠ Warning: &gt; Enabling `requestIdHeader` allows callers to set `reqId` to an arbitrary &gt; value. No validation is performed on the header value.

### Serializers

The default logger uses standard serializers for objects with `req`, `res`, and `err` properties. The `req` object is the Fastify `Request` object, and the `res` object is the Fastify `Reply` object. This behavior can be overridden with custom serializers.

```js
const fastify = require('fastify')({
  logger: {
    serializers: {
      req (request) {
        return { url: request.url }
      }
    }
  }
})
```

ℹ️ Note: &gt; In some cases, the `Reply` object passed to the `res` &gt; serializer cannot be fully constructed. When writing a custom `res` &gt; serializer, verify that any properties other than `statusCode` exist on &gt; `reply` before accessing them. For example, verify the existence of &gt; `getHeaders` before calling it:

```js
const fastify = require('fastify')({
  logger: {
    transport: {
      target: 'pino-pretty'
    },
    serializers: {
      res (reply) {
        // The default
        return {
          statusCode: reply.statusCode,
          headers: typeof reply.getHeaders === 'function'
            ? reply.getHeaders()
            : {}
        }
      },
    }
  }
})
```

ℹ️ Note: &gt; The body cannot be serialized inside the `req` serializer because the &gt; request is serialized when the child logger is created. At that time, the body &gt; is not yet parsed.

ℹ️ Note: &gt; Ensure serializers never throw errors, as this can cause the Node.js &gt; process to exit. See the &gt; Pino documentation for &gt; more information.

Any logger other than Pino will ignore the `serializers` option.*

### Using Custom Loggers

The logger instance for the current request is available in every part of the lifecycle.*

## Request

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Reference/Request.md)

### Introduction

The first parameter of the handler function is `Request`.

`params` - The params matching the URL.

`headers` - The headers getter and setter.

`raw` - The incoming HTTP request from Node core.

`server` - The Fastify server instance.

`ip` - The IP address of the incoming request.

`ips` - An array of IP addresses from `X-Forwarded-For`.

`host` - The host of the incoming request.

`hostname` - The hostname parsed from `request.host`.

`port` - The port parsed from `request.host`.

`protocol` - The protocol of the incoming request (`https` or `http`).

`method` - The method of the incoming request.

`url` - The raw request target of the incoming request.

`originalUrl` - The original URL of the incoming request.

`is404` - `true` if request is being handled by 404 handler, `false` otherwise.

`socket` - The underlying connection of the incoming request.

`signal` - An `AbortSignal` that aborts on handler timeout or client disconnect.

`validationError` - The validation error, when `attachValidation` is set.

`getDecorator(name)` - Returns the value of a request decorator.

`setDecorator(name, value)` - Sets the value of a request decorator.

.getValidationFunction(schema | httpPart) - Returns a validation function for the specified schema or HTTP part, if set or cached.

### .body

The request payload. See Content-Type Parser for details on what request payloads Fastify natively parses and how to support other content types.

### .query

The parsed querystring. Its format is specified by `querystringParser`.

### .params

The params matching the URL. Values are percent-decoded (for example `%20` becomes a space, and `%2f` becomes `/`). Decoded values may contain `.`, `..`, `/`, or other characters; treat them as untrusted input. See the security note and Routes - Url building.

### .headers

The `request.headers` is a getter that returns an object with the headers of the incoming request. Set custom headers as follows:

```js
request.headers = {
  'foo': 'bar',
  'baz': 'qux'
}
```

This operation adds new values to the request headers, accessible via `request.headers.foo`. Standard request headers remain accessible via `request.raw.headers`.

For performance reasons, `Symbol('fastify.RequestAcceptVersion')` may be added to the raw request (`request.raw`) on `not found` routes.

ℹ️ Note: &gt; Schema validation may mutate the `request.headers` and &gt; `request.raw.headers` objects, causing the headers to become empty.

ℹ️ Note: &gt; The setter is additive, so it cannot be used to *remove* a header, and a &gt; `headers` schema validator's synchronous `{ value }` result is applied through &gt; this same setter. `request.headers` is therefore the incoming request's &gt; headers (plus any additive values), not a sanitized or authoritative view. If &gt; your application needs an allow-listed header subset, build and consume it &gt; explicitly from the validated data or from `request.raw.headers`.

### .id

The request ID. It is generated by `genReqId`, or read from the header configured with `requestIdHeader` when the incoming request includes it.

### .log

The logger instance of the incoming request. By default, it is a child logger of the server logger that adds the request ID (`reqId`) to every log line. See `childLoggerFactory` to customize it.

### .method

The method of the incoming request.

### .url

The raw request target of the incoming request. It is not percent-decoded or normalized, so it can differ from the matched route (for example /%61dmin is routed to /admin, and an absolute-form target such as  is kept whole). Use request.routeOptions.url, available from onRequest onward, for the matched route path. See the security note.

### .routeOptions

`bodyLimit` - Either server limit or route limit.

`handlerTimeout` - The handler timeout configured for this route.

`config` - The `config` object for this route.

`method` - The HTTP method for the route.

`url` - The path of the URL to match this route.

`handler` - The handler for this route.

`attachValidation` - Attach `validationError` to request (if there is a schema defined).

`logLevel` - Log level defined for this route.

`schema` - The JSON schemas definition for this route.

`version` - A semver compatible string that defines the version of the endpoint.

`exposeHeadRoute` - Creates a sibling HEAD route for any GET routes.

### .raw

The incoming HTTP request from Node core.

### .ip

The IP address of the incoming request. This value is taken from `socket.remoteAddress` (or from `X-Forwarded-For` when `trustProxy` is enabled). It is `undefined` when the underlying socket is not available.

### .ips

An array of IP addresses, ordered from closest to furthest, from `X-Forwarded-For` (only when `trustProxy` is enabled). It is `undefined` when `trustProxy` is not enabled.

### .host

The host of the incoming request (derived from `X-Forwarded-Host` when `trustProxy` is enabled). For HTTP/2 compatibility, it returns `:authority` if no host header exists. The host header may return an empty string if `requireHostHeader` is `false`, not provided with HTTP/1.0, or removed by schema validation.

### .hostname

The hostname parsed from `request.host`. For IPv6 hosts, the brackets are kept (for example, `[::1]`).

### .port

The port parsed from `request.host`, which may refer to the port the server is listening on. It is `null` when the host does not include a port.

### .protocol

The protocol of the incoming request (`https` or `http`). This value comes from `socket.encrypted` (or `X-Forwarded-Proto` when `trustProxy` is enabled). It is `undefined` when the underlying socket is not available.

### .originalUrl

Similar to `url`, allows access to the original `url` in case of internal re-routing.

### .mediaType

The media type extracted from `Content-Type` header. When `Content-Type` header is missing, it will return `undefined`.

### .signal

An `AbortSignal` that aborts when the handler timeout fires or the client disconnects. Created lazily on first access, so there is zero overhead when not used. When `handlerTimeout` is configured, the signal is pre-created and also aborts on timeout. Pass it to `fetch()`, database queries, or any API accepting a `signal` option for cooperative cancellation. On timeout, `signal.reason` is the `FST_ERR_HANDLER_TIMEOUT` error; on client disconnect it is a generic `AbortError`. Check `signal.reason.code` to distinguish the two cases.

### .socket

The underlying connection of the incoming request.

### .is404

`true` if request is being handled by 404 handler, `false` otherwise.

### .validationError

The validation error of the request. It is set only when the route has the `attachValidation` option enabled and the validation fails; otherwise it is `undefined`. In that case, Fastify calls the handler instead of replying with a `400` error. See Validation and Serialization for the properties of the error object.

```js
fastify.post('/', { schema, attachValidation: true }, function (request, reply) {
  if (request.validationError) {
    // `request.validationError.validationContext` is the failed part,
    // for example `body`
    reply.code(422).send(request.validationError)
    return
  }
  reply.send({ hello: 'world' })
})
```

### .getDecorator(name)

Returns the value of a request decorator declared with `decorateRequest`. If the decorator is a function, it is returned bound to the request. It throws an `FST_ERR_DEC_UNDECLARED` error if the decorator has not been declared. See `getDecorator` for more details.

```js
fastify.decorateRequest('user', null)

fastify.get('/', function (request, reply) {
  const user = request.getDecorator('user')
  reply.send({ user })
})
```

### .setDecorator(name, value)

Sets the value of a request decorator declared with `decorateRequest`. It throws an `FST_ERR_DEC_UNDECLARED` error if the decorator has not been declared. See `setDecorator` for more details.

```js
fastify.decorateRequest('user', null)

fastify.addHook('preHandler', async (request) => {
  request.setDecorator('user', 'Bob Dylan')
})
```

## Plugins guide

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Guides/Plugins-Guide.md)

Fastify was built from the beginning to be an extremely modular system. We built a powerful API that allows you to add methods and utilities to Fastify by creating a namespace. We built a system that creates an encapsulation model, which allows you to split your application into multiple microservices at any moment, without the need to refactor the entire application.

The hitchhiker's guide to plugins

How to handle encapsulation and distribution

### Register

As with JavaScript, where everything is an object, in Fastify everything is a plugin.

Your routes, your utilities, and so on are all plugins. To add a new plugin, whatever its functionality may be, in Fastify you have a nice and unique API: `register`.

```js
fastify.register(
  require('./my-plugin'),
  { options }
)
```

`register` creates a new Fastify context, which means that if you perform any changes on the Fastify instance, those changes will not be reflected in the context's ancestors. In other words, encapsulation!

Why is encapsulation important?*

Well, let's say you are creating a new disruptive startup, what do you do? You create an API server with all your stuff, everything in the same place, a monolith!

Ok, you are growing very fast and you want to change your architecture and try microservices. Usually, this implies a huge amount of work, because of cross dependencies and a lack of separation of concerns in the codebase.

Fastify helps you in that regard. Thanks to the encapsulation model, it will completely avoid cross dependencies and will help you structure your code into cohesive blocks.

Let's return to how to correctly use `register`.*

As you probably know, the required plugins must expose a single function with the following signature

```js
module.exports = function (fastify, options, done) {}
```

Where `fastify` is the encapsulated Fastify instance, `options` is the options object, and `done` is the function you must call when your plugin is ready.

Fastify's plugin model is fully reentrant and graph-based, it handles asynchronous code without any problems and it enforces both the load and close order of plugins. *How?* Glad you asked, check out `avvio`! Fastify starts loading the plugin after `.listen()`, `.inject()` or `.ready()` are called.

Inside a plugin you can do whatever you want, register routes and utilities (we will see this in a moment), and do nested registers, just remember to call `done` when everything is set up!

```js
module.exports = function (fastify, options, done) {
  fastify.get('/plugin', (request, reply) => {
    reply.send({ hello: 'world' })
  })

  done()
}
```

Well, now you know how to use the `register` API and how it works, but how do we add new functionality to Fastify and even better, share them with other developers?

### Decorators

Okay, let's say that you wrote a utility that is so good that you decided to make it available along with all your code. How would you do it? Probably something like the following:

```js
// your-awesome-utility.js
module.exports = function (a, b) {
  return a + b
}
```

Fastify offers you a more elegant and comfortable way to do this, *decorators*. Creating a decorator is extremely easy, just use the `decorate` API:

```js
fastify.decorate('util', (a, b) => a + b)
```

Now you can access your utility just by calling `fastify.util` whenever you need it - even inside your test.

And here starts the magic; do you remember how just now we were talking about encapsulation? Well, using `register` and `decorate` in conjunction enables exactly that, let me show you an example to clarify this:

```js
fastify.register((instance, opts, done) => {
  instance.decorate('util', (a, b) => a + b)
  console.log(instance.util('that is ', 'awesome'))

  done()
})

fastify.register((instance, opts, done) => {
  console.log(instance.util('that is ', 'awesome')) // This will throw an error

  done()
})
```

Inside the second register call `instance.util` will throw an error because `util` exists only inside the first register context.

Let's step back for a moment and dig deeper into this: every time you use the `register` API, a new context is created that avoids the negative situations mentioned above.

Do note that encapsulation applies to the ancestors and siblings, but not the children.

```js
fastify.register((instance, opts, done) => {
  instance.decorate('util', (a, b) => a + b)
  console.log(instance.util('that is ', 'awesome'))

  instance.register((instance, opts, done) => {
    console.log(instance.util('that is ', 'awesome')) // This will not throw an error
    done()
  })

  done()
})

fastify.register((instance, opts, done) => {
  console.log(instance.util('that is ', 'awesome')) // This will throw an error

  done()
})
```

Take home message: if you need a utility that is available in every part of your application, take care that it is declared in the root scope of your application. If that is not an option, you can use the `fastify-plugin` utility as described here.*

`decorate` is not the only API that you can use to extend the server functionality, you can also use `decorateRequest` and `decorateReply`.

`decorateRequest` and `decorateReply`? Why do we need them if we already have `decorate`?*

Good question, we added them to make Fastify more developer-friendly. Let's see an example:

```js
fastify.decorate('html', payload => {
  return generateHtml(payload)
})

fastify.get('/html', (request, reply) => {
  reply
    .type('text/html')
    .send(fastify.html({ hello: 'world' }))
})
```

It works, but it could be much better!

Reminder that the `this` keyword is not available on *arrow functions*, so when passing functions in *`decorateReply`* and *`decorateRequest`* as a utility that also needs access to the `request` and `reply` instance, a function that is defined using the `function` keyword is needed instead of an *arrow function expression*.

Again, it works, but it can be much better!

We have seen how to extend server functionality and how to handle the encapsulation system, but what if you need to add a function that must be executed whenever the server "emits" an event?

### Hooks

I think we all agree that this is terrible. Repeated code, awful readability and it cannot scale.

So what can you do to avoid this annoying issue? Yes, you are right, use a hook!

Now for every request, you will run your utility. You can register as many hooks as you need.

Sometimes you want a hook that should be executed for just a subset of routes, how can you do that? Yep, encapsulation!

Now your hook will run just for the first route!

This variant becomes extremely useful if you plan to distribute your plugin, as described in the next section.

## Typescript

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Reference/TypeScript.md)

The Fastify framework is written in vanilla JavaScript, and as such type definitions are not as easy to maintain; however, since version 2 and beyond, maintainers and contributors have put in a great effort to improve the types.

The type system was changed in Fastify version 3. The new type system introduces generic constraining and defaulting, plus a new way to define schema types such as a request body, querystring, and more! As the team works on improving framework and type definition synergy, sometimes parts of the API will not be typed or may be typed incorrectly. We encourage you to contribute to help us fill in the gaps. Just make sure to read our `CONTRIBUTING.md` file before getting started to make sure things go smoothly!

The documentation in this section covers Fastify typings

Plugins may or may not include typings. See Plugins for more &gt; information. We encourage users to send pull requests to improve typings &gt; support.

🚨 Don't forget to install `@types/node`

### Learn By Example

The best way to learn the Fastify type system is by example! The following four examples should cover the most common Fastify development cases. After the examples there is further, more detailed documentation for the type system.

### Getting Started

This example will get you up and running with Fastify and TypeScript. It results in a blank http Fastify server.

Create a new npm project, install Fastify, and install typescript & Node.js types as peer dependencies:

```bash
  npm init -y
  npm i fastify
  npm i -D typescript @types/node
```

Initialize a TypeScript configuration file:

```bash
  npx tsc --init
```

or use one of the recommended ones.

ℹ️ Note: &gt; Set `target` property in `tsconfig.json` to `es2017` or greater to avoid &gt; FastifyDeprecation warning.

Create an `index.ts` file - this will contain the server code

Run `npm run build` - this will compile `index.ts` into `index.js` which can be executed using Node.js. If you run into any errors please open an issue in fastify/help

Run `npm run start` to run the Fastify server

You should see Server listening at in your console

Try out your server using `curl localhost:8080/ping`, it should return `pong` 🏓

🎉 You now have a working Typescript Fastify server! This example demonstrates the simplicity of the type system. By default, the type system assumes you are using an `http` server. The later examples will demonstrate how to create more complex servers such as `https` and `http2`, how to specify route schemas, and more!

For more examples on initializing Fastify with TypeScript (such as enabling &gt; HTTP2) check out the detailed API section here

### Using Generics

The type system heavily relies on generic properties to provide the most accurate development experience. While some may find the overhead a bit cumbersome, the tradeoff is worth it! This example will dive into implementing generic types for route schemas and the dynamic properties located on the route-level `request` object.

If you did not complete the previous example, follow steps 1-4 to get set up.

Using the three interfaces, define a new API route and pass them as generics. The shorthand route methods (i.e. `.get`) accept a generic object `RouteGenericInterface` containing five named properties: `Body`, `Querystring`, `Params`, `Headers` and `Reply`. The interfaces `Body`, `Querystring`, `Params` and `Headers` will be passed down through the route method into the route method handler `request` instance and the `Reply` interface to the `reply` instance.

Build and run the server code with `npm run build` and `npm run start`

And it should return back `logged in!`

Build and run and query with the `username` query string option set to anything other than `admin`. The API should now return a HTTP 500 error `{"statusCode":500,"error":"Internal Server Error","message":"Must be admin"}`

🎉 Good work, now you can define interfaces for each route and have strictly typed request and reply instances. Other parts of the Fastify type system rely on generic properties. Make sure to reference the detailed type system documentation below to learn more about what is available.

### JSON Schema

To validate your requests and responses you can use JSON Schema files. If you didn't know already, defining schemas for your Fastify routes can increase their throughput! Check out the Validation and Serialization documentation for more info.

Also it has the advantage to use the defined type within your handlers (including pre-validation, etc.).

Here are some options on how to achieve this.

### Fastify Type Providers

And a `zod` wrapper by a third party called `fastify-type-provider-zod`

They simplify schema validation setup and you can

Below is how to setup schema validation using the `typebox`, `json-schema-to-typescript`, and `json-schema-to-ts` packages without type providers.

### TypeBox

A useful library for building types and a schema at once is TypeBox. With TypeBox you define your schema within your code and use them directly as types or schemas as you need them.

Install `typebox` in your project.

```bash
    npm i typebox
```

Define the schema you need with `Type` and create the respective type with `Static`.

```typescript
    import { Static, Type } from 'typebox'

    export const User = Type.Object({
      name: Type.String(),
      mail: Type.Optional(Type.String({ format: 'email' })),
    })

    export type UserType = Static<typeof User>
```

Use the defined type and schema during the definition of your route

### json-schema-to-typescript

In the last example we used Typebox to define the types and schemas for our route. Many users will already be using JSON Schemas to define these properties, and luckily there is a way to transform existing JSON Schemas into TypeScript interfaces!

If you did not complete the 'Getting Started' example, go back and follow steps 1-4 first.

```bash
   npm i -D json-schema-to-typescript
```

Create a new folder called `schemas` and add two files `headers.json` and `querystring.json`. Copy and paste the following schema definitions into the respective files:

```json
   {
     "title": "Headers Schema",
     "type": "object",
     "properties": {
       "h-Custom": { "type": "string" }
     },
     "additionalProperties": false,
     "required": ["h-Custom"]
   }
```

Add a `compile-schemas` script to the package.json:

```json
   {
     "scripts": {
       "compile-schemas": "json2ts -i schemas -o types"
     }
   }
```

`json2ts` is a CLI utility included in `json-schema-to-typescript`. `schemas` is the input path, and `types` is the output path.

Run `npm run compile-schemas`. Two new files should have been created in the `types` directory.

## Getting started

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Guides/Getting-Started.md)

Hello! Thank you for checking out Fastify!

This document aims to be a gentle introduction to the framework and its features. It is an elementary preface with examples and links to other parts of the documentation.

### Your first server

If you are using ECMAScript Modules (ESM) in your project, be sure to &gt; include "type": "module" in your package.json. &gt;``js &gt;{ &gt; "type": "module" &gt;} &gt;``

Do you prefer to use `async/await`? Fastify supports it out-of-the-box.

Awesome, that was easy.

Unfortunately, writing a complex application requires significantly more code than this example. A classic problem when you are building a new application is how to handle multiple files, asynchronous bootstrapping, and the architecture of your code.

Fastify offers an easy platform that helps to solve all of the problems outlined above, and more!

### Your first plugin

As with JavaScript, where everything is an object, with Fastify everything is a plugin.

Before digging into it, let's see how it works!

Let's declare our basic server, but instead of declaring the route inside the entry point, we'll declare it in an external file (check out the route declaration docs).

```js
// ESM
import Fastify from 'fastify'
import routes from './our-first-routes.js'
/**
 * @type {import('fastify').FastifyInstance} Instance of Fastify
 */
const fastify = Fastify({
  logger: true
})

fastify.register(routes)

fastify.listen({ port: 3000 }, function (err, address) {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }
  // Server is now listening on ${address}
})
```

In this example, we used the `register` API, which is the core of the Fastify framework. It is the only way to add routes, plugins, et cetera.

At the beginning of this guide, we noted that Fastify provides a foundation that assists with asynchronous bootstrapping of your application. Why is this important?

Consider the scenario where a database connection is needed to handle data storage. The database connection needs to be available before the server is accepting connections. How do we address this problem?

A typical solution is to use a complex callback, or promises - a system that will mix the framework API with other libraries and the application code.

Fastify handles this internally, with minimum effort!

Wow, that was fast!

Let's recap what we have done here since we've introduced some new concepts.

As you can see, we used `register` for both the database connector and the registration of the routes.

This is one of the best features of Fastify, it will load your plugins in the same order you declare them, and it will load the next plugin only once the current one has been loaded. In this way, we can register the database connector in the first plugin and use it in the second *(read here to understand how to handle the scope of a plugin)*.

Plugin loading starts when you call `fastify.listen()`, `fastify.inject()` or `fastify.ready()`

The MongoDB plugin uses the `decorate` API to add custom objects to the Fastify instance, making them available for use everywhere. Use of this API is encouraged to facilitate easy code reuse and to decrease code or logic duplication.

To dig deeper into how Fastify plugins work, how to develop new plugins, and for details on how to use the whole Fastify API to deal with the complexity of asynchronously bootstrapping an application, read the hitchhiker's guide to plugins.

### Loading order of your plugins

In this way, you will always have access to all of the properties declared in the current scope.

As discussed previously, Fastify offers a solid encapsulation model, to help you build your application as independent services. If you want to register a plugin only for a subset of routes, you just have to replicate the above structure.

```
└── plugins (from the Fastify ecosystem)
└── your plugins (your custom plugins)
└── decorators
└── hooks
└── your services
    │
    └──  service A
    │     └── plugins (from the Fastify ecosystem)
    │     └── your plugins (your custom plugins)
    │     └── decorators
    │     └── hooks
    │     └── your services
    │
    └──  service B
          └── plugins (from the Fastify ecosystem)
          └── your plugins (your custom plugins)
          └── decorators
          └── hooks
          └── your services
```

You can load every plugin in a directory with `@fastify/autoload`. Register that plugin after the plugins it depends on, so the loading order above still applies.

### Validate your data

Data validation is extremely important and a core concept of the framework.

To validate incoming requests, Fastify uses JSON Schema.

Let's look at an example demonstrating validation for routes:

```js
/**
 * @type {import('fastify').RouteShorthandOptions}
 * @const
 */
const opts = {
  schema: {
    body: {
      type: 'object',
      properties: {
        someKey: { type: 'string' },
        someOtherKey: { type: 'number' }
      }
    }
  }
}

fastify.post('/', opts, async (request, reply) => {
  return { hello: 'world' }
})
```

This example shows how to pass an options object to the route, which accepts a `schema` key that contains all of the schemas for route, `body`, `querystring`, `params`, and `headers`.

Read Validation and Serialization to learn more.

### Serialize your data

Fastify has first-class support for JSON. It is extremely optimized to parse JSON bodies and serialize JSON output.

```js
/**
 * @type {import('fastify').RouteShorthandOptions}
 * @const
 */
const opts = {
  schema: {
    response: {
      200: {
        type: 'object',
        properties: {
          hello: { type: 'string' }
        }
      }
    }
  }
}

fastify.get('/', opts, async (request, reply) => {
  return { hello: 'world' }
})
```

By specifying a schema as shown, you can speed up serialization by a factor of 2-3. This also helps to protect against leakage of potentially sensitive data, since Fastify will serialize only the data present in the response schema. Read Validation and Serialization to learn more.

### Parsing request payloads

Fastify parses `'application/json'` and `'text/plain'` request payloads natively, with the result accessible from the Fastify request object at `request.body`.

Read Content-Type Parser to learn more about Fastify's default parsing functionality and how to support other content types.

### Extend your server

Fastify is built to be extremely extensible and minimal, we believe that a bare-bones framework is all that is necessary to make great applications possible.

In other words, Fastify is not a "batteries included" framework, and relies on an amazing ecosystem!

### Test your server

Fastify does not offer a testing framework, but we do recommend a way to write your tests that uses the features and architecture of Fastify.

### Run your server from CLI

Fastify also has CLI integration via fastify-cli, a separate tool for scaffolding and managing Fastify projects.

```sh
npm i fastify-cli
```

You can also install it globally with `-g`.

Then, add the following lines to `package.json`:

```json
{
  "scripts": {
    "start": "fastify start server.js"
  }
}
```

And create your server file(s):

```js
// server.js
'use strict'

module.exports = async function (fastify, opts) {
  fastify.get('/', async (request, reply) => {
    return { hello: 'world' }
  })
}
```

Then run your server with:

```bash
npm start
```

### Slides and Videos

Take your HTTP server to ludicrous speed by @mcollina

What if I told you that HTTP can be fast by @delvedor

## Encapsulation

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Reference/Encapsulation.md)

Every _child context_ and _grandchild context_ has access to the _root plugins_. Within each _child context_, the _grandchild contexts_ have access to the _child plugins_ registered within the containing _child context_, but the containing _child context_ does not have access to the _child plugins_ registered within its _grandchild context_.

Given that everything in Fastify is a plugin except for the _root context_, every "context" and "plugin" in this example is a plugin that can consist of decorators, hooks, plugins, and routes. As plugins, they must still signal completion either by returning a Promise (e.g., using `async` functions) or by calling the `done` function if using the callback style.

Each _child context_ (`authenticatedContext`, `publicContext`, and `grandchildContext`) has access to the `answer` request decorator defined in the _root context_.

Only the `authenticatedContext` has access to the `@fastify/bearer-auth` plugin.

Both the `publicContext` and `grandchildContext` have access to the `foo` request decorator.

Only the `grandchildContext` has access to the `bar` request decorator.

To see this, start the server and issue requests:

```sh
curl -H 'authorization: Bearer abc123' http://127.0.0.1:8000/one
# {"answer":42}
curl http://127.0.0.1:8000/two
# {"answer":42,"foo":"foo"}
curl http://127.0.0.1:8000/three
# {"answer":42,"foo":"foo","bar":"bar"}
```

### Sharing Between Contexts

Each context in the previous example inherits _only_ from its parent contexts. Parent contexts cannot access entities within their descendant contexts. If needed, encapsulation can be broken using fastify-plugin, making anything registered in a descendant context available to the parent context.

Restarting the server and re-issuing the requests for `/two` and `/three`:

```sh
curl http://127.0.0.1:8000/two
# {"answer":42,"foo":"foo","bar":"bar"}
curl http://127.0.0.1:8000/three
# {"answer":42,"foo":"foo","bar":"bar"}
```

`fastify-plugin` breaks encapsulation only for the plugin it wraps. Plugins registered inside it without `fastify-plugin` still create new encapsulated contexts:

```js
'use strict'

const fastify = require('fastify')()
const fp = require('fastify-plugin')

fastify.register(fp(async function sharedContext (childServer) {
  childServer.decorate('foo', 'foo')

  childServer.register(async function encapsulatedContext (grandchildServer) {
    grandchildServer.decorate('bar', 'bar')
  })
}))

await fastify.ready()

console.log(fastify.foo) // 'foo'
console.log(fastify.bar) // undefined
```

The `foo` decorator is available in the root context because it is added directly by the plugin wrapped with `fastify-plugin`. The nested `register` call still creates a grandchild context, so the `bar` decorator remains available only in that context and its children.

## Validation and serialization

[Source · fastify/fastify](https://github.com/fastify/fastify/blob/main/docs/Reference/Validation-and-Serialization.md)

Fastify uses a schema-based approach. We recommend using JSON Schema to validate routes and serialize outputs. Fastify compiles the schema into a highly performant function.

A body schema without a `content` property is applied to every successfully parsed request body, regardless of its content type. Use the `content` property to specify different schemas per content type. When the body schema defines a `content` field, it must enumerate all content types the route accepts: a request body with any other content type is rejected with a `415 Unsupported Media Type` response.

All examples use the JSON Schema Draft 7 specification.

⚠ Warning: &gt; Treat schema definitions as application code. Validation and serialization &gt; features use `new Function()`, which is unsafe with user-provided schemas. See &gt; Ajv and &gt; fast-json-stringify for details. &gt; &gt; Whilst Fastify supports the &gt; `$async` Ajv feature, &gt; it should not be used for initial validation. Accessing databases during &gt; validation may lead to Denial of Service attacks. Use &gt; Fastify's hooks like `preHandler` for `async` tasks after validation. &gt; &gt; When using custom validators with async `preValidation` hooks, &gt; validators must return `{error}` objects instead of throwing errors. &gt; Throwing errors from custom validators will cause unhandled promise rejections &gt; that crash the application when combined with async hooks. See the &gt; custom validator examples below for the &gt; correct pattern.

### Core concepts

Ajv v8 for request validation

fast-json-stringify for response body serialization

These dependencies share only the JSON schemas added to Fastify's instance via `.addSchema(schema)`.

### Adding a shared schema

The `addSchema` API allows adding multiple schemas to the Fastify instance for reuse throughout the application. This API is encapsulated.

`myField: { $ref: '#foo' }` searches for `$id: '#foo'` in the current schema

`myField: { $ref: '#/definitions/foo' }` searches for `definitions.foo` in the current schema

myField: { $ref: ' } searches for a shared schema with $id: '

myField: { $ref: ' } searches for a shared schema with $id: ' and uses definitions.foo

myField: { $ref: ' } searches for a shared schema with $id: ' and looks for $id: '#foo' within it

```js
fastify.addSchema({
  $id: 'http://fastify.example/',
  type: 'object',
  properties: {
    hello: { type: 'string' }
  }
})

fastify.post('/', {
  handler () {},
  schema: {
    body: {
      type: 'array',
      items: { $ref: 'http://fastify.example#/properties/hello' }
    }
  }
})
```

### Retrieving the shared schemas

If the validator and serializer are customized, `.addSchema` is not useful since Fastify no longer controls them. To access schemas added to the Fastify instance, use `.getSchemas()`:

```js
fastify.addSchema({
  $id: 'schemaId',
  type: 'object',
  properties: {
    hello: { type: 'string' }
  }
})

const mySchemas = fastify.getSchemas()
const mySchema = fastify.getSchema('schemaId')
```

The `getSchemas` function is encapsulated and returns shared schemas available in the selected scope:

```js
fastify.addSchema({ $id: 'one', my: 'hello' })
// will return only `one` schema
fastify.get('/', (request, reply) => { reply.send(fastify.getSchemas()) })

fastify.register((instance, opts, done) => {
  instance.addSchema({ $id: 'two', my: 'ciao' })
  // will return `one` and `two` schemas
  instance.get('/sub', (request, reply) => { reply.send(instance.getSchemas()) })

  instance.register((subinstance, opts, done) => {
    subinstance.addSchema({ $id: 'three', my: 'hola' })
    // will return `one`, `two` and `three`
    subinstance.get('/deep', (request, reply) => { reply.send(subinstance.getSchemas()) })
    done()
  })
  done()
})
```

### Validation

Route validation relies on Ajv v8, a high-performance JSON Schema validator. To validate input, add the required fields to the route schema.

`body`: validates the request body for POST, PUT, or PATCH methods.

`querystring` or `query`: validates the query string.

`params`: validates the route parameters.

`headers`: validates the request headers.

Validations can be a complete JSON Schema object with a `type` of `'object'` and a `'properties'` object containing parameters, or a simpler variation listing parameters at the top level.

ℹ For using the latest Ajv (v8), refer to the &gt; `schemaController` section.

### Header name case

Node.js exposes request header names in lowercase. Fastify normalizes header names in a `headers` schema to lowercase before compilation, so assertions written in the canonical header-name case still match the request, for example `required: ['X-Api-Key']`, `dependencies`, and a `propertyNames` deny-list that uses `enum` or `const`.

Regular-expression constraints on header names are the exception. A `patternProperties` key and a `propertyNames` `pattern` are regular expressions matched against the already-lowercased header names, and Fastify cannot safely rewrite a regular expression. Author them to match lowercase (for example `^x-debug-.*$`, not `^X-Debug-.*$`) or make them case-insensitive. A pattern written in canonical case will not match, and the assertion it guards will not apply.

Normalization applies to the schema object passed as `headers`, including one that carries the `$id` of a schema registered with `addSchema()`, such as the object returned by `getSchema()`. It does not reach a registered schema that the `headers` schema references through an external `$ref` (for example `{ $ref: 'shared-headers#' }`), because a registered schema can also be used to validate the body, querystring, or params. Fastify emits `FSTSEC002` at startup in that case. Pass the schema object instead (for example `fastify.getSchema('shared-headers')`), or write header names in lowercase.

Normalization also does not apply to schemas compiled at request time with `request.compileValidationSchema()` or `request.validateInput()`, even when `httpPart` is `'headers'`. These methods validate whatever data the caller passes, so Fastify cannot assume it holds lowercased header names. Write header names in lowercase in those schemas.

### Body Content-Type Validation

For `body` schema, it is further possible to differentiate the schema per content type by nesting the schemas inside `content` property. The schema validation will be applied based on the `Content-Type` header in the request.

The keys of the `content` map are the only content types the route accepts:

```js
fastify.post('/the/url', {
  schema: {
    body: {
      content: {
        'application/json': {
          schema: { type: 'object' }
        },
        'text/plain': {
          schema: { type: 'string' }
        }
        // Other content types will be rejected with a 415 response
      }
    }
  }
}, handler)
```

A request whose `Content-Type` is not a key of the map, including one that sends a body without a `Content-Type` header, is rejected with a `415 Unsupported Media Type` response (`FST_ERR_CTP_INVALID_MEDIA_TYPE`) before its body is parsed. The `onRequest` and `preParsing` hooks still run, but the content type parser, the `preValidation` hooks, schema validation, `attachValidation` and the route handler never see it.

A request without a body and without a `Content-Type` header (for example a `DELETE` or an empty `POST`) is not rejected. Its body is not validated and `request.body` is `undefined`.

A `QUERY` request without a `Content-Type` header is always rejected with a `400 Bad Request` response, as required by the `QUERY` method.

has the same essence MIME type as another key of the map.

A content type can also be mapped to the boolean schema `false`, which always fails validation. Unlike an unlisted content type, its body is parsed first and the request is rejected with a `400 Bad Request` validation error:

```js
fastify.post('/the/url', {
  schema: {
    body: {
      content: {
        'application/json': {
          schema: { type: 'object' }
        },
        // text/plain bodies are parsed, then rejected with a 400 error
        'text/plain': {
          schema: false
        }
      }
    }
  }
}, handler)
```

Note that Ajv will try to coerce values to the types specified in the schema `type` keywords, both to pass validation and to use the correctly typed data afterwards.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- fastify/fastify contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
