# Express.js Cheat Sheet

**Express 5 · Node.js · 3000**

Build an Express 5 JSON API with middleware, routes, validation, error handlers and integration tests. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Express.js commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. Use npm in a trusted project. Check the package name before accepting an npx installation prompt. For HTTP checks, start your local server in another terminal. Adjust the port and path to your application. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://expressjs.com/en/starter/installing.html) · 33 commands

### Start a project

**Change** · Initialize an empty npm app in a new directory. Copy server.cjs from the starter into this folder before launching.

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

**Check** · Trace which dependency introduced express before changing an indirect version. Run from the application root after installation.

```bash
npm explain express
```

**Check** · Query the registry for the latest tagged release of express. Compare with the local version before following release-specific advice.

```bash
npm view express version
```

**Check** · Show every resolved copy of express. Multiple versions can explain incompatible type definitions or unexpected runtime behavior.

```bash
npm ls express
```

**Change** · Ask npm to calculate an install plan. Review proposed additions before making changes to the lockfile.

```bash
npm install --dry-run
```

**Check** · Check where package requests go. A private mirror may lag behind public releases or require separate access.

```bash
npm config get registry
```

### Express runtime

**Change** · Install the major release that forwards rejected asynchronous handlers to error middleware.

```bash
npm install express@5
```

**Check** · Check syntax without starting the listener. This cannot detect unresolved dependencies.

```bash
node --check server.cjs
```

**Change** · Run the supplied entry point in the foreground. Read its port before sending requests.

```bash
node server.cjs
```

**Change** · Restart on module changes while developing. In-memory records reset on every restart.

```bash
node --watch server.cjs
```

**Change** · Enable application diagnostics for a local session. Keep logs private when they contain request details.

```bash
DEBUG=express:* node server.cjs
```

**Change** · Locate the origin of deprecation warnings during startup.

```bash
node --trace-warnings server.cjs
```

**Change** · Add a request testing client that can exercise an exported Express application without a fixed port.

```bash
npm install --save-dev supertest
```

**Change** · Discover and execute Node test files in a trusted project. Include error middleware and success cases.

```bash
node --test
```

**Check** · Identify the routing dependency when upgrading wildcard patterns from Express 4.

```bash
npm ls router
```

**Check** · Check which parser version backs JSON handling before diagnosing body limits.

```bash
npm ls body-parser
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
npm install express@5 supertest@7
```

**Change** · Test a parameterized route. The response contains id 42 as a string. See Working examples for file placement and prerequisites.

```bash
node path.mjs
```

**Change** · Check a JSON body. The invalid request returns 422. The valid request echoes Ship. See Working examples for file placement and prerequisites.

```bash
node post.mjs
```

**Change** · Handle rejected route promises. The test receives 503 and a short retry message. See Working examples for file placement and prerequisites.

```bash
node failure.mjs
```

## Working examples

Extract Starter ZIP, then open its examples directory in a fresh workspace. These are independent Node.js 24 scripts. Install the packages below in that folder once. The scripts exercise individual framework APIs without requiring a full application build.

Install example dependencies

```bash
npm install express@5 supertest@7
```

### 1. Test a parameterized route

Supertest runs the app on an ephemeral listener. Compare the captured route parameter as a string before converting it to a database identifier.

Save as path.mjs and run node path.mjs.

```javascript
import express from 'express'
import request from 'supertest'
const app = express()
app.get('/items/:id', (req, res) => res.json({ id: req.params.id }))
const res = await request(app).get('/items/42').expect(200)
console.log(res.body)
```

> **Expected result** · The response contains id 42 as a string.

### 2. Check a JSON body

Register the parser before the route and cap the payload size. Reject non-string or blank titles. Test both branches without writing to a database.

Save as post.mjs and run node post.mjs.

```javascript
import express from 'express'
import request from 'supertest'
const app = express()
app.use(express.json({ limit: '8kb' }))
app.post('/tasks', (req, res) => {
  const title = req.body?.title
  if (typeof title !== 'string' || !title.trim()) return res.sendStatus(422)
  res.status(201).json({ title: title.trim() })
})
await request(app).post('/tasks').send({ title: ' ' }).expect(422)
console.log((await request(app).post('/tasks')
  .send({ title: ' Ship ' }).expect(201)).body)
```

> **Expected result** · The invalid request returns 422. The valid request echoes Ship.

### 3. Handle rejected route promises

Express 5 forwards rejected async handlers to error middleware. Keep the fourth parameter even when unused so Express recognizes the middleware. Return a stable public error.

Save as failure.mjs and run node failure.mjs.

```javascript
import express from 'express'
import request from 'supertest'
const app = express()
app.get('/', async () => { throw new Error('database unavailable') })
app.use((err, req, res, next) => res.status(503).json({ retry: true }))
console.log((await request(app).get('/').expect(503)).body)
```

> **Expected result** · The test receives 503 and a short retry message.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `app.use` | Install middleware in declaration order |
| `req.params` | Read named path segments |
| `req.query` | Read query values |
| `req.body` | Read parsed data |
| `res.status` | Select a status code |
| `next` | Pass control or report an error |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files.

```bash
mkdir tasks && cd tasks
npm init -y
npm install express@5
node server.cjs
```

### Starter file

Save the following in `server.cjs`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Install the JSON parser before the handlers. Export the app separately from the listening socket so tests can call it without binding the normal development port.

```js
const express = require('express');
const app = express();
app.use(express.json({limit: '16kb'}));
const rows = [];

app.get('/tasks', (req, res) => {
  res.json(req.query.open === '1' ? rows.filter(t => !t.done) : rows);
});
app.post('/tasks', (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!title) return res.status(400).json({error: 'title required'});
  const task = {id: rows.length + 1, title, done: false};
  rows.push(task);
  res.status(201).json(task);
});
app.patch('/tasks/:id', (req, res) => {
  const row = rows.find(t => String(t.id) === req.params.id);
  if (!row) return res.sendStatus(404);
  if (typeof req.body?.done !== 'boolean') return res.sendStatus(400);
  row.done = req.body.done;
  res.json(row);
});
if (require.main === module) app.listen(3000);
module.exports = app;
```

## Compose a router
Add this before any catch-all handler. Mount the prefix once to avoid repeating it in each route.
```js
const router = express.Router();
router.get('/stats', (_req, res) => {
  res.json({total: rows.length, open: rows.filter(t => !t.done).length});
});
app.use('/reports', router);
```

## Time a request
Register the timer before the routes. Listen for finish because calling next does not wait for downstream promises to resolve.
```js
app.use((req, res, next) => {
  const start = performance.now();
  res.once('finish', () => console.log(req.method, res.statusCode,
    Math.round(performance.now() - start)));
  next();
});
```

## Handle missing routes and errors
A missing route is ordinary middleware. An error handler takes four arguments. Express 5 passes rejected handler promises to it.
```js
app.use((_req, res) => res.status(404).json({error: 'not found'}));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).json({error: status === 500 ? 'server error' : 'invalid request'});
});
```

## Integration test
Install supertest as a development dependency. Save as server.test.cjs and run node --test.
```js
const test = require('node:test');
const request = require('supertest');
const app = require('./server.cjs');
test('validates a title', async () => {
  await request(app).post('/tasks').send({title: ' '}).expect(400);
  await request(app).post('/tasks').send({title: 'Read'}).expect(201);
});
```

## Exercise the HTTP contract

Start the server, then use a second POSIX shell. These requests target the starter before the extensions. After creating the first record, PATCH /tasks/1 with a boolean done value and check GET /tasks?open=1.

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
| The body is undefined | Check Content-Type and register express.json before the route. |
| Headers were already sent | Return immediately after sending an early response. |

## Further reading

- [Express.js documentation](https://expressjs.com/en/guide/routing.html)
- [Compare with Fastify](../fastify/)
- [Compare with NestJS](../nestjs/)


## Practice lab

### An endpoint never responds

Add a request ID before the router and log completion on the response finish event. Exercise success, validation failure and an unknown route. Each middleware branch must either complete the response or pass control once. Check the error handler placement last.

## Express.js reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Sessions · CORS · Multer

### Sessions

[Source · expressjs/session](https://github.com/expressjs/session/blob/master/README.md)

#### session(options)

Create a session middleware with the given `options`.

Note Session data is _not_ saved in the cookie itself, just the session ID. Session data is stored server-side.

Note Since version 1.5.0, the `cookie-parser` middleware no longer needs to be used for this module to work. This module now directly reads and writes cookies on `req`/`res`. Using `cookie-parser` may result in issues if the `secret` is not the same between this module and `cookie-parser`.

Warning The default server-side session storage, `MemoryStore`, is _purposely_ not designed for a production environment. It will leak memory under most conditions, does not scale past a single process, and is meant for debugging and developing.

For a list of stores, see compatible session stores.

#### Options

`express-session` accepts these properties in the options object.

#### cookie

Settings object for the session ID cookie. The default value is `{ path: '/', httpOnly: true, secure: false, maxAge: null }`.

In addition to providing a static object, you can also pass a callback function to dynamically generate the cookie options for each request. The callback receives the `req` object as its argument and should return an object containing the cookie settings.

The following are options that can be set in this object.

#### cookie.domain

Specifies the value for the `Domain` `Set-Cookie` attribute. By default, no domain is set, and most clients will consider the cookie to apply to only the current domain.

#### cookie.expires

Specifies the `Date` object to be the value for the `Expires` `Set-Cookie` attribute. By default, no expiration is set, and most clients will consider this a "non-persistent cookie" and will delete it on a condition like exiting a web browser application.

Note If both `expires` and `maxAge` are set in the options, then the last one defined in the object is what is used.

Note The `expires` option should not be set directly; instead only use the `maxAge` option.

#### cookie.httpOnly

Specifies the `boolean` value for the `HttpOnly` `Set-Cookie` attribute. When truthy, the `HttpOnly` attribute is set, otherwise it is not. By default, the `HttpOnly` attribute is set.

Note be careful when setting this to `true`, as compliant clients will not allow client-side JavaScript to see the cookie in `document.cookie`.

#### cookie.maxAge

Specifies the `number` (in milliseconds) to use when calculating the `Expires` `Set-Cookie` attribute. This is done by taking the current server time and adding `maxAge` milliseconds to the value to calculate an `Expires` datetime. By default, no maximum age is set.

#### cookie.partitioned

Specifies the `boolean` value for the `Partitioned` `Set-Cookie` attribute. When truthy, the `Partitioned` attribute is set, otherwise it is not. By default, the `Partitioned` attribute is not set.

Note This is an attribute that has not yet been fully standardized, and may change in the future. This also means many clients may ignore this attribute until they understand it.

#### cookie.path

Specifies the value for the `Path` `Set-Cookie`. By default, this is set to `'/'`, which is the root path of the domain.

Since 1.19.1, path matching follows RFC 6265 section 5.1.4. This means the session middleware will only activate when the request path is an exact match or falls under a segment boundary of the cookie path. For example, a cookie path of `/admin` will match `/admin` and `/admin/users` but will not match `/administrator`. Prior versions used a simple prefix check that did not enforce segment boundaries.

#### cookie.priority

Specifies the `string` to be the value for the `Priority` `Set-Cookie` attribute.

`'low'` will set the `Priority` attribute to `Low`.

`'medium'` will set the `Priority` attribute to `Medium`, the default priority when not set.

`'high'` will set the `Priority` attribute to `High`.

#### cookie.sameSite

Specifies the `boolean` or `string` to be the value for the `SameSite` `Set-Cookie` attribute. By default, this is `false`.

`true` will set the `SameSite` attribute to `Strict` for strict same site enforcement.

`false` will not set the `SameSite` attribute.

`'lax'` will set the `SameSite` attribute to `Lax` for lax same site enforcement.

`'none'` will set the `SameSite` attribute to `None` for an explicit cross-site cookie.

`'strict'` will set the `SameSite` attribute to `Strict` for strict same site enforcement.

`'auto'` will set the `SameSite` attribute to `None` for secure connections and `Lax` for non-secure connections.

Note There is a draft spec that requires that the `Secure` attribute be set to `true` when the `SameSite` attribute has been set to `'none'`. Some web browsers or other clients may be adopting this specification.

The `cookie.sameSite` option can also be set to the special value `'auto'` to have this setting automatically match the determined security of the connection. When the connection is secure (HTTPS), the `SameSite` attribute will be set to `None` to enable cross-site usage. When the connection is not secure (HTTP), the `SameSite` attribute will be set to `Lax` for better security while maintaining functionality. This is useful when the Express `"trust proxy"` setting is properly setup to simplify development vs production configuration, particularly for SAML authentication scenarios.

#### cookie.secure

Specifies the `boolean` value for the `Secure` `Set-Cookie` attribute. When truthy, the `Secure` attribute is set, otherwise it is not. By default, the `Secure` attribute is not set.

Note be careful when setting this to `true`, as compliant clients will not send the cookie back to the server in the future if the browser does not have an HTTPS connection.

The `cookie.secure` option can also be set to the special value `'auto'` to have this setting automatically match the determined security of the connection. Be careful when using this setting if the site is available both as HTTP and HTTPS, as once the cookie is set on HTTPS, it will no longer be visible over HTTP. This is useful when the Express `"trust proxy"` setting is properly setup to simplify development vs production configuration.

### CORS

[Source · expressjs/cors](https://github.com/expressjs/cors/blob/master/README.md)

CORS is a Node.js middleware for Express/Connect that sets CORS response headers. These headers tell browsers which origins can read responses from your server.

How CORS Works: This package sets response headers—it doesn't block requests. CORS is enforced by browsers: they check the headers and decide if JavaScript can read the response. Non-browser clients (curl, Postman, other servers) ignore CORS entirely. See the MDN CORS guide for details.

Enable CORS for a Single Route

Configuring CORS w/ Dynamic Origin

Customizing CORS Settings Dynamically per Request

```sh
$ npm install cors
```

#### Configuring CORS w/ Dynamic Origin

This module supports validating the origin dynamically using a function provided to the `origin` option. This function will be passed a string that is the origin (or `undefined` if the request has no origin), and a `callback` with the signature `callback(error, origin)`.

The `origin` argument to the callback can be any value allowed for the `origin` option of the middleware, except a function. See the configuration options section

This function is designed to allow the dynamic loading of allowed origin(s) from a backing datasource, like a database.

```javascript
var express = require('express')
var cors = require('cors')
var app = express()

var corsOptions = {
  origin: function (origin, callback) {
    // db.loadOrigins is an example call to load
    // a list of origins from a backing database
    db.loadOrigins(function (error, origins) {
      callback(error, origins)
    })
  }
}

// Adds headers: Access-Control-Allow-Origin: <matched origin>, Vary: Origin
app.get('/products/:id', cors(corsOptions), function (req, res, next) {
  res.json({msg: 'Hello'})
})

app.listen(80, function () {
  console.log('web server listening on port 80')
})
```

#### Enabling CORS Pre-Flight

Certain CORS requests are considered 'complex' and require an initial `OPTIONS` request (called the "pre-flight request"). An example of a 'complex' CORS request is one that uses an HTTP verb other than GET/HEAD/POST (such as DELETE) or that uses custom headers. To enable pre-flighting, you must add a new OPTIONS handler for the route you want to support:

```javascript
var express = require('express')
var cors = require('cors')
var app = express()

app.options('/products/:id', cors()) // preflight for DELETE
app.delete('/products/:id', cors(), function (req, res, next) {
  res.json({msg: 'Hello'})
})

app.listen(80, function () {
  console.log('web server listening on port 80')
})
```

You can also enable pre-flight across-the-board like so:

When using this middleware as an application level middleware (for example, `app.use(cors())`), pre-flight requests are already handled for all routes.

#### Customizing CORS Settings Dynamically per Request

For APIs that require different CORS configurations for specific routes or requests, you can dynamically generate CORS options based on the incoming request. The `cors` middleware allows you to achieve this by passing a function instead of static options. This function is called for each incoming request and must use the callback pattern to return the appropriate CORS options.

The incoming request object.

A function used to return the computed CORS options.

`error`: Pass `null` if there’s no error, or an error object to indicate a failure.

`corsOptions`: An object specifying the CORS policy for the current request.

#### Configuration Options

`Boolean` - set `origin` to `true` to reflect the request origin, as defined by `req.header('Origin')`, or set it to `false` to disable CORS.

" only requests from " will be allowed.

`"*"` for all domains to be allowed.

`RegExp` - set `origin` to a regular expression pattern which will be used to test the request origin. If it's a match, the request origin will be reflected. For example the pattern `/example.com$/` will reflect any request that is coming from an origin ending with "example.com".

`Array` - set `origin` to an array of valid origins. Each origin can be a `String` or a `RegExp`. For example `[" /.example2.com$/]` will accept any request from " or from a subdomain of "example2.com".

`Function` - set `origin` to a function implementing some custom logic. The function takes the request origin as the first parameter and a callback (called as `callback(err, origin)`, where `origin` is a non-function value of the `origin` option) as the second.

`methods`: Configures the Access-Control-Allow-Methods CORS header. Expects a comma-delimited string (ex: 'GET,PUT,POST') or an array (ex: `['GET', 'PUT', 'POST']`).

`allowedHeaders`: Configures the Access-Control-Allow-Headers CORS header. Expects a comma-delimited string (ex: 'Content-Type,Authorization') or an array (ex: `['Content-Type', 'Authorization']`). If not specified, defaults to reflecting the headers specified in the request's Access-Control-Request-Headers header.

`exposedHeaders`: Configures the Access-Control-Expose-Headers CORS header. Expects a comma-delimited string (ex: 'Content-Range,X-Content-Range') or an array (ex: `['Content-Range', 'X-Content-Range']`). If not specified, no custom headers are exposed.

`credentials`: Configures the Access-Control-Allow-Credentials CORS header. Set to `true` to pass the header, otherwise it is omitted.

`maxAge`: Configures the Access-Control-Max-Age CORS header. Set to an integer to pass the header, otherwise it is omitted.

`preflightContinue`: Pass the CORS preflight response to the next handler.

`optionsSuccessStatus`: Provides a status code to use for successful `OPTIONS` requests, since some legacy browsers (IE11, various SmartTVs) choke on `204`.

The default configuration is the equivalent of:

```json
{
  "origin": "*",
  "methods": "GET,HEAD,PUT,PATCH,POST,DELETE",
  "preflightContinue": false,
  "optionsSuccessStatus": 204
}
```

No. Your server receives and processes every request. CORS headers tell the browser whether JavaScript can read the response—not whether the request is allowed.

No. CORS is not access control. Any HTTP client (curl, Postman, another server) can call your API regardless of CORS settings. Use authentication and authorization to protect your API.

No. It means browsers will only let JavaScript from that origin read responses. The server still responds to all requests.

#### Original Author

Troy Goode (troygoode@gmail.com)

### Multer

[Source · expressjs/multer](https://github.com/expressjs/multer/blob/main/README.md)

Multer is a node.js middleware for handling `multipart/form-data`, which is primarily used for uploading files. It is written on top of busboy for maximum efficiency.

Multer will not process any form which is not multipart (`multipart/form-data`).

#### Usage

Multer adds a `body` object and a `file` or `files` object to the `request` object. The `body` object contains the values of the text fields of the form, the `file` or `files` object contains the files uploaded via the form.

Don't forget the `enctype="multipart/form-data"` in your form.

```html
<form action="/profile" method="post" enctype="multipart/form-data">
  <input type="file" name="avatar" />
</form>
```

In case you need to handle a text-only multipart form, you should use the `.none()` method:

```javascript
const express = require('express')
const app = express()
const multer  = require('multer')
const upload = multer()

app.post('/profile', upload.none(), function (req, res, next) {
  // req.body contains the text fields
})
```

Here's an example on how multer is used in a HTML form. Take special note of the `enctype="multipart/form-data"` and `name="uploaded_file"` fields:

Then in your javascript file you would add these lines to access both the file and the body. It is important that you use the `name` field value from the form in your upload function. This tells multer which field on the request it should look for the files in. If these fields aren't the same in the HTML form and on your server, your upload will fail:

```javascript
const multer  = require('multer')
const upload = multer({ dest: './public/data/uploads/' })
app.post('/stats', upload.single('uploaded_file'), function (req, res) {
  // req.file is the name of your file in the form above, here 'uploaded_file'
  // req.body will hold the text fields, if there were any
  console.log(req.file, req.body)
});
```

Complete client-side and server-side examples (browser `FormData` uploads of a blob and of an image) are in the `examples/` folder.

#### multer(opts)

Multer accepts an options object, the most basic of which is the `dest` property, which tells Multer where to upload the files. In case you omit the options object, the files will be kept in memory and never written to disk.

By default, Multer will rename the files so as to avoid naming conflicts. The renaming function can be customized according to your needs.

The following are the options that can be passed to Multer.

```javascript
const upload = multer({ dest: 'uploads/' })
```

When `preservePath` is enabled, Multer passes the incoming filename through with any path segments provided by the client. This is exposed as `file.originalname`; it does not change the destination folder, create directories, or sanitize the path for you. `file.originalname` is always client-supplied and should be treated as untrusted; with `preservePath` it additionally contains the path segments the client sent. Normalize or validate it before using it in a custom `filename` or storage engine.

If you want more control over your uploads, you'll want to use the `storage` option instead of `dest`. Multer ships with storage engines `DiskStorage` and `MemoryStorage`; More engines are available from third parties.

#### .single(fieldname)

Accept a single file with the name `fieldname`. The single file will be stored in `req.file`.

Accept an array of files, all with the name `fieldname`. Optionally error out if more than `maxCount` files are uploaded. The array of files will be stored in `req.files`.

Files skipped by `fileFilter` do not count towards `maxCount`. Use `limits.files` to bound how many files are read from a request.

#### .fields(fields)

Accept a mix of files, specified by `fields`. An object with arrays of files will be stored in `req.files`.

`fields` should be an array of objects with `name` and optionally a `maxCount`. Example:

```javascript
[
  { name: 'avatar', maxCount: 1 },
  { name: 'gallery', maxCount: 8 }
]
```

#### .none()

Accept only text fields. If any file upload is made, error with code `LIMIT_UNEXPECTED_FILE` will be issued.

#### .any()

Accepts all files that come over the wire. An array of files will be stored in `req.files`.

Make sure that you always handle the files that a user uploads. Never add multer as a global middleware since a malicious user could upload files to a route that you didn't anticipate. Only use this function on routes where you are handling the uploaded files.

#### DiskStorage

The disk storage engine gives you full control on storing files to disk.

```javascript
const crypto = require('crypto')

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, '/tmp/my-uploads')
  },
  filename: function (req, file, cb) {
    crypto.randomBytes(16, function (err, raw) {
      if (err) return cb(err)
      cb(null, file.fieldname + '-' + raw.toString('hex'))
    })
  }
})

const upload = multer({ storage: storage })
```

There are three options available: `destination`, `filename` and `flush`. All of them except `flush` are functions that determine where the file should be stored.

`destination` is used to determine within which folder the uploaded files should be stored. This can also be given as a `string` (e.g. `'/tmp/uploads'`). If no `destination` is given, the operating system's default directory for temporary files is used.

You are responsible for creating the directory when providing `destination` as a function. When passing a string, multer will make sure that the directory is created for you.

`filename` is used to determine what the file should be named inside the folder. If no `filename` is given, each file will be given a random name that doesn't include any file extension.

Multer will not append any file extension for you, your function should return a filename complete with a file extension.

Each function gets passed both the request (`req`) and some information about the file (`file`) to aid with the decision.

Note that `req.body` might not have been fully populated yet. It depends on the order that the client transmits fields and files to the server.

For understanding the calling convention used in the callback (needing to pass null as the first param), refer to Node.js error handling

`flush` is an optional boolean. When set to `true`, the file data is flushed to disk with an `fsync` call before the upload handler runs, which prevents data loss if the process or the system crashes while the data is still sitting in the operating system's page cache. It is disabled by default because forcing a disk flush on every upload has a performance cost. Note that this syncs the file contents only; if the new directory entry must survive a crash as well, fsync the destination directory yourself.

#### MemoryStorage

The memory storage engine stores the files in memory as `Buffer` objects. It doesn't have any options.

```javascript
const storage = multer.memoryStorage()
const upload = multer({ storage: storage })
```

When using memory storage, the file info will contain a field called `buffer` that contains the entire file.

Uploading very large files, or relatively small files in large numbers very quickly, can cause your application to run out of memory when memory storage is used.

#### limits

An object specifying the size limits of the following optional properties. Multer passes this object into busboy directly, and the details of the properties can be found on busboy's page.

## Developing template engines · Behind proxies · Debugging

### Developing template engines

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/advanced/developing-template-engines.mdx)

Use the `app.engine(ext, callback)` method to create your own template engine. `ext` refers to the file extension, and `callback` is the template engine function, which accepts the following items as parameters: the location of the file, the options object, and the callback function.

Your app will now be able to render `.ntl` files. Create a file named `index.ntl` in the `views` directory with the following content.

```pug
#title#
#message#
```

Then, create the following route in your app.

```js
app.get('/', (req, res) => {
  res.render('index', { title: 'Hey', message: 'Hello there!' });
});
```

When you make a request to the home page, `index.ntl` will be rendered as HTML.

### Behind proxies

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/guide/behind-proxies.mdx)

When running an Express app behind a reverse proxy, some of the Express APIs may return different values than expected. In order to adjust for this, the `trust proxy` application setting may be used to expose information provided by the reverse proxy in the Express APIs. The most common issue is express APIs that expose the client's IP address may instead show an internal IP address of the reverse proxy.

When configuring the `trust proxy` setting, it is important to understand the exact setup of the reverse proxy. Since this setting will trust values provided in the request, it is important that the combination of the setting in Express matches how the reverse proxy operates.

The application setting `trust proxy` may be set to one of the values listed in the following table.

If `true`, the client's IP address is understood as the left-most entry in the `X-Forwarded-For` header.

If `false`, the app is understood as directly facing the client and the client's IP address is derived from `req.socket.remoteAddress`. This is the default setting.

When setting to `true`, it is important to ensure that the last reverse proxy trusted is removing/overwriting all of the following HTTP headers: `X-Forwarded-For`, `X-Forwarded-Host`, and `X-Forwarded-Proto`, otherwise it may be possible for the client to provide any value.

You can set IP addresses in any of the following ways:

```js
app.set('trust proxy', 'loopback'); // specify a single subnet
app.set('trust proxy', 'loopback, 123.123.123.123'); // specify a subnet and an address
app.set('trust proxy', 'loopback, linklocal, uniquelocal'); // specify multiple subnets as CSV
app.set('trust proxy', ['loopback', 'linklocal', 'uniquelocal']); // specify multiple subnets as an array
```

When specified, the IP addresses or the subnets are excluded from the address determination process, and the untrusted IP address nearest to the application server is determined as the client's IP address. This works by checking if `req.socket.remoteAddress` is trusted. If so, then each address in `X-Forwarded-For` is checked from right to left until the first non-trusted address.

Use the address that is at most `n` number of hops away from the Express application. `req.socket.remoteAddress` is the first hop, and the rest are looked for in the `X-Forwarded-For` header from right to left. A value of `0` means that the first untrusted address would be `req.socket.remoteAddress`, i.e. there is no reverse proxy.

When using this setting, it is important to ensure there are not multiple, different-length paths to the Express application such that the client can be less than the configured number of hops away, otherwise it may be possible for the client to provide any value.

```js
app.set('trust proxy', (ip) => {
  if (ip === '127.0.0.1' || ip === '123.123.123.123')
    return true; // trusted IPs
  else return false;
});
```

The value of req.hostname is derived from the value set in the `X-Forwarded-Host` header, which can be set by the client or by the proxy.

`X-Forwarded-Proto` can be set by the reverse proxy to tell the app whether it is `https` or `http` or even an invalid name. This value is reflected by req.protocol.

The req.ip and req.ips values are populated based on the socket address and `X-Forwarded-For` header, starting at the first untrusted address.

The `trust proxy` setting is implemented using the proxy-addr package.

### Debugging

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/guide/debugging.mdx)

To see all the internal logs used in Express, set the `DEBUG` environment variable to `express:*,router,router:*` when launching your app. Routing is handled by the separate router package, so its logs live under the `router` namespace and are not included in `express:*`.

```bash
$ DEBUG=express:*,router,router:* node index.js
```

Running this command on a small app with a JSON body parser and a mounted router prints the following output:

```cjs
const express = require('express');

const app = express();

app.use(express.json());

const users = express.Router();
users.get('/', (req, res) => {
  res.json([]);
});

app.use('/users', users);

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(3000);
```

When a request is then made to the app, you will see the logs specified in the Express code:

```bash
  router dispatching GET /users +712ms
  router jsonParser  : /users +1ms
  router trim prefix (/users) from url /users +2ms
  router router /users : /users +0ms
  router dispatching GET / +0ms
```

To see the logs only from the router implementation, set the value of `DEBUG` to `router,router:*`. Likewise, to see logs only from the application implementation, set the value of `DEBUG` to `express:application`, and so on.

#### Using debug in your own code

These statements print nothing by default. Enable them through the same `DEBUG` environment variable, using your own namespace:

```bash
$ DEBUG=myapp:* node index.js
```

You can specify more than one debug namespace by assigning a comma-separated list of names:

```bash
$ DEBUG=myapp:*,router node index.js
```

#### Setting DEBUG in your IDE

The `DEBUG` environment variable can be set by any process launcher that supports environment variables, including the run and debug configurations of your IDE. For example, in VS Code you can set it in the `env` property of a launch configuration:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Launch Express app",
  "program": "${workspaceFolder}/index.js",
  "env": { "DEBUG": "express:*,router,router:*" }
}
```

#### Using the Node.js inspector

Debug logs show what the app did; for stepping through your code with breakpoints, use the built-in Node.js inspector. Start your app with the `--inspect` flag:

```bash
$ node --inspect index.js
```

Then attach a debugging client, such as Chrome DevTools (open `chrome://inspect`), VS Code, or any other inspector-capable tool, to set breakpoints in your route handlers and middleware, step through code, and inspect variables.

If you need to debug something that happens during startup, use `--inspect-brk` instead, which pauses execution on the first line until a debugger attaches. See the Node.js debugging guide for details.

#### Debugging the HTTP layer

Express runs on top of the Node.js `http` module, which has its own debugging facilities that work with any Express app.

Setting the `NODE_DEBUG` environment variable to `http` makes Node.js print internal logs from the HTTP layer, such as connection handling and socket events:

```bash
$ NODE_DEBUG=http node index.js
```

You can combine it with other subsystems, such as `net` or `stream`, in a comma-separated list. Be aware that this output can expose sensitive data such as authentication headers, so use it only in development.

#### Diagnostics channels

Node.js and Express publish events through the diagnostics_channel module. Subscribe to them to see what happens during a request without patching Express or adding middleware. Channels are global, so you can subscribe from any file, as long as it runs before the requests you want to observe.

#### HTTP requests

Other built-in channels cover the rest of the request lifecycle, such as `http.server.response.finish`, and the client side of `http.request` calls. See the diagnostics_channel documentation for the full list.

#### Middleware and route handlers

Middleware added with app.use() without a path, such as express.json(), reports the route /. Handlers without a name, such as inline arrow functions, show as , so name the functions you want to recognize in the output.

This channel requires `router` 2.3.0 or later, which new installs of Express 5 get by default. To check the version in your project, run `npm ls router`. For every event and context property, see Diagnostics in the Router API reference.

#### Advanced options

The environment variables beginning with `DEBUG_` end up being converted into an Options object that gets used with `%o`/`%O` formatters. See the Node.js documentation for `util.inspect()` for the complete list.

## Error handling · Overriding express API · Routing

### Error handling

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/guide/error-handling.mdx)

_Error Handling_ refers to how Express catches and processes errors that occur both synchronously and asynchronously. Express comes with a default error handler so you don't need to write your own to get started.

#### Catching Errors

It's important to ensure that Express catches all errors that occur while running route handlers and middleware.

#### Errors in synchronous code

Errors that occur in synchronous code inside route handlers and middleware require no extra work. If synchronous code throws an error, then Express will catch and process it. For example:

```js
app.get('/', (req, res) => {
  throw new Error('BROKEN'); // Express will catch this on its own.
});
```

#### Errors in asynchronous code

The recommended way to write asynchronous handlers is with `async` functions. Route handlers and middleware that return a Promise call `next(value)` automatically when they reject or throw an error, and `async` functions always return a Promise, so their errors reach Express with no extra work. For example:

```js
app.get('/user/:id', async (req, res) => {
  const user = await getUserById(req.params.id);
  res.send(user);
});
```

If `getUserById` throws an error or rejects, `next` will be called with either the thrown error or the rejected value. If no rejected value is provided, `next` will be called with a default Error object provided by the Express router.

If you pass anything to the `next()` function (except the string `'route'`), Express regards the current request as being an error and will skip any remaining non-error handling routing and middleware functions.

To stop async work when the client disconnects, so that the cancellation does not reach your error handler, see Cancel work when the client disconnects.

#### Working with promise chains

If you build a promise chain instead of using an `async` function, return the promise from the handler and Express will likewise call `next` automatically when it rejects:

```js
app.get('/', (req, res) => {
  return Promise.resolve().then(() => {
    throw new Error('BROKEN'); // Express will catch this and call next.
  });
});
```

If the promise is not returned, Express does not know it exists, and you must route the error yourself by providing `next` as the final catch handler. Without it, the rejection would be unhandled and crash the process:

```js
app.get('/', (req, res, next) => {
  Promise.resolve()
    .then(() => {
      throw new Error('BROKEN');
    })
    .catch(next); // Errors will be passed to Express.
});
```

This works because if a callback in the promise chain throws, the chain turns that exception into a rejection, which travels down to the final `.catch`. There, `.catch` calls its handler with the error as the first argument, which is exactly the argument `next` expects, so the error reaches Express.

#### Working with callback APIs

Errors produced by callback-based APIs, such as those in `node:fs`, are not thrown and are not part of any promise. The callback receives them as its first argument, and you must pass them to the `next()` function yourself, where Express will catch and process them. For example:

```js
app.get('/', (req, res, next) => {
  fs.readFile('/file-does-not-exist', (err, data) => {
    if (err) {
      next(err); // Pass errors to Express.
    } else {
      res.send(data);
    }
  });
});
```

If the callback in a sequence provides no data, only errors, you can simplify this code as follows:

```js
app.get('/', [
  function (req, res, next) {
    fs.writeFile('/inaccessible-path', 'data', next);
  },
  function (req, res) {
    res.send('OK');
  },
]);
```

You could also use a chain of handlers to rely on synchronous error catching, by reducing the asynchronous code to something trivial. For example:

```js
app.get('/', [
  function (req, res, next) {
    fs.readFile('/maybe-valid-file', 'utf-8', (err, data) => {
      res.locals.data = data;
      next(err);
    });
  },
  function (req, res) {
    res.locals.data = res.locals.data.split(',')[1];
    res.send(res.locals.data);
  },
]);
```

Finally, for asynchronous code that provides no error-first callback, such as a timer, catch errors inside the asynchronous code itself and pass them to Express:

```js
app.get('/', (req, res, next) => {
  setTimeout(() => {
    try {
      throw new Error('BROKEN');
    } catch (err) {
      next(err);
    }
  }, 100);
});
```

Whichever method you use, if you want Express error handlers to be called in and the application to survive, you must ensure that Express receives the error.

#### The default error handler

Express comes with a built-in error handler that takes care of any errors that might be encountered in the app. This default error-handling middleware function is added at the end of the middleware function stack.

If you pass an error to `next()` and you do not handle it in a custom error handler, it will be handled by the built-in error handler; the error will be written to the client with the stack trace. The stack trace is not included in the production environment.

Set the environment variable `NODE_ENV` to `production`, to run the app in production mode.

The `res.statusCode` is set from `err.status` (or `err.statusCode`). If this value is outside the 4xx or 5xx range, it will be set to 500.

The `res.statusMessage` is set according to the status code.

The body will be the HTML of the status code message when in production environment, otherwise will be `err.stack`.

Any headers specified in an `err.headers` object.

If you call `next()` with an error after you have started writing the response (for example, if you encounter an error while streaming the response to the client), the Express default error handler closes the connection and fails the request.

Note that the default error handler can get triggered if you call `next()` with an error in your code more than once, even if custom error handling middleware is in place.

Other error handling middleware can be found at Express middleware.

#### Writing error handlers

Responses from within a middleware function can be in any format, such as an HTML error page, a simple message, or a JSON string.

Also in this example, `clientErrorHandler` is defined as follows; in this case, the error is explicitly passed along to the next one.

Notice that when you do not call `next` in an error-handling function, you are responsible for writing (and ending) the response. Otherwise, those requests will "hang" and will not be eligible for garbage collection.

### Overriding express API

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/guide/overriding-express-api.mdx)

The global prototypes at `express.request` and `express.response`.

App-specific prototypes at `app.request` and `app.response`.

Altering the global prototypes will affect all loaded Express apps in the same process. If desired, alterations can be made app-specific by only altering the app-specific prototypes after creating a new app.

#### Methods

You can override the signature and behavior of existing methods with your own, by assigning a custom function.

Following is an example of overriding the behavior of res.sendStatus.

```js
app.response.sendStatus = function (statusCode, type, message) {
  // code is intentionally kept simple for demonstration purpose
  return this.contentType(type).status(statusCode).send(message);
};
```

The above implementation completely changes the original signature of `res.sendStatus`. It now accepts a status code, encoding type, and the message to be sent to the client.

In TypeScript, augmenting `express-serve-static-core` adds the new overload to the `Response` type so call sites such as `res.sendStatus(404, 'application/json', body)` type-check. The assignment is cast with `as Response['sendStatus']` because replacing a method with a different signature cannot be checked against the original declaration.

The overridden method may now be used this way:

```js
res.sendStatus(404, 'application/json', '{"error":"resource not found"}');
```

#### Properties

Defined as getters (ex: `req.secure`, `req.ip`)

Since properties under category 1 are dynamically assigned on the `request` and `response` objects in the context of the current request-response cycle, their behavior cannot be overridden.

Properties under category 2 can be overwritten using the Express API extensions API.

#### Extending the API in TypeScript

The sections above override members that Express already provides. To add your own properties or methods to the request or response, describe them to TypeScript with declaration merging on the `Express` namespace. Put the augmentation in a `.d.ts` file that is part of your project. No `tsconfig.json` change is needed unless a custom `include` does not cover its location.

For example, an authentication middleware may attach a `user` to the request, and you might add a `sendError` helper to the response:

```ts
interface User {
  id: string;
  name: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
    interface Response {
      sendError(status: number, message: string): this;
    }
  }
}

export {};
```

The additions are now known throughout the application:

```ts
import { type Request, type Response, type NextFunction } from 'express';

app.use((req: Request, res: Response, next: NextFunction) => {
  req.user = { id: '1', name: 'Tobi' };
  next();
});

app.response.sendError = function (this: Response, status: number, message: string) {
  return this.status(status).json({ error: message });
};

app.get('/', (req: Request, res: Response) => {
  if (!req.user) {
    res.sendError(401, 'unauthorized');
    return;
  }
  res.send(req.user.name);
});
```

Declare custom request properties as optional (`user?`). The type applies to every request, but TypeScript cannot know which middleware ran before a given handler, so a required property would be a false guarantee. Check for the value (as with `if (!req.user)` above) before relying on it.

Adding a new method needs no cast, unlike overriding an existing method with a different signature, because the method did not previously exist on the type.

#### Prototype

In order to provide the Express API, the request/response objects passed to Express (via `app(req, res)`, for example) need to inherit from the same prototype chain. By default, this is `http.IncomingRequest.prototype` for the request and `http.ServerResponse.prototype` for the response.

Unless necessary, it is recommended that this be done only at the application level, rather than globally. Also, take care that the prototype that is being used matches the functionality as closely as possible to the default prototypes.

```js
// Use FakeRequest and FakeResponse in place of http.IncomingRequest and http.ServerResponse
// for the given app reference
Object.setPrototypeOf(Object.getPrototypeOf(app.request), FakeRequest.prototype);
Object.setPrototypeOf(Object.getPrototypeOf(app.response), FakeResponse.prototype);
```

### Routing

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/guide/routing.mdx)

_Routing_ refers to how an application's endpoints (URIs) respond to client requests. For an introduction to routing, see Basic routing.

You define routing using methods of the Express `app` object that correspond to HTTP methods; for example, `app.get()` to handle GET requests and `app.post` to handle POST requests. For a full list, see app.METHOD. You can also use app.all() to handle all HTTP methods and app.use() to specify middleware as the callback function (See Using middleware for details).

These routing methods specify a callback function (sometimes called a "handler function") that Express automatically runs when the application receives a request matching the specified route (endpoint) and HTTP method. In other words, the application "listens" for requests that match the specified route(s) and method(s), and when it detects a match, it calls the specified callback function.

In fact, the routing methods can have more than one callback function as arguments. With multiple callback functions, it is important to provide `next` as an argument to the callback function and then call `next()` within the body of the function to hand off control to the next callback.

#### Route methods

A route method is derived from one of the HTTP methods, and is attached to an instance of the `express` class.

Express supports methods that correspond to all HTTP request methods: `get`, `post`, and so on. For a full list, see app.METHOD.

There is a special routing method, `app.all()`, used to load middleware functions at a path for _all_ HTTP request methods. For example, the following handler is executed for requests to the route `"/secret"` whether using `GET`, `QUERY`, `POST`, `PUT`, `DELETE`, or any other HTTP request method supported in the http module.

#### Route paths

Route paths, in combination with a request method, define the endpoints at which requests can be made. Route paths can be strings or regular expressions. They can also capture values from the URL, as described in Route parameters below.

Express uses path-to-regexp v8 for matching the route paths; see the path-to-regexp documentation for all the possibilities in defining route paths. Express Playground Router is a handy tool for testing basic Express routes, although it does not support pattern matching.

#### String paths

String paths match requests exactly. The dot (`.`) and hyphen (`-`) are interpreted literally.

Query strings are not part of the route path.

```js
app.get('/', (req, res) => {
  res.send('root');
});

app.get('/about', (req, res) => {
  res.send('about');
});

app.get('/random.text', (req, res) => {
  res.send('random.text');
});
```

The characters `?`, `+`, `*`, `[]`, `()`, and `!` are reserved and cannot be used as literal characters in route paths, and braces are reserved for optional segments. Use `\` to escape them if needed.

#### Regular expressions

You can also use regular expressions as route paths. This is useful when you need more complex matching logic.

```js
// Matches any path containing "a"
app.get(/a/, (req, res) => {
  res.send('/a/');
});

// Matches paths ending with "fly" (butterfly, dragonfly, etc.)
app.get(/.*fly$/, (req, res) => {
  res.send('/.*fly$/');
});
```

#### Route parameters

Route parameters are named URL segments that are used to capture the values specified at their position in the URL. The captured values are populated in the `req.params` object, with the name of the route parameter specified in the path as their respective keys. They come in three forms: named parameters (`:name`), wildcards (`*name`), and optional segments, which wrap either of them in braces.

#### Named parameters

Named parameters capture a single path segment at their position in the URL, or part of one when combined with literal characters, as shown further below.

```
Route path: /users/:userId/books/:bookId
Request URL: http://localhost:3000/users/34/books/8989
req.params: { "userId": "34", "bookId": "8989" }
```

In TypeScript, `@types/express` infers the parameters from the route path, so in the handler above `req.params.userId` and `req.params.bookId` are already typed as `string` with no extra annotation. Reading a name that is not in the route (such as `req.params.other`) is a type error. You only need to annotate the parameters when the handler is defined separately from the route, because the type checker can no longer see the path. In that case, pass them as the first type argument of `Request`:

```ts
import { type Request, type Response } from 'express';

const sendParams = (req: Request<{ userId: string; bookId: string }>, res: Response) => {
  res.send(req.params);
};

app.get('/users/:userId/books/:bookId', sendParams);
```

The name of route parameters must be a valid JavaScript identifier. Other names can be used by quoting them, for example `:"user-name"`.

Since the hyphen (`-`) and the dot (`.`) are interpreted literally, they can be used along with route parameters for useful purposes.

```
Route path: /flights/:from-:to
Request URL: http://localhost:3000/flights/LAX-SFO
req.params: { "from": "LAX", "to": "SFO" }
```

Regexp characters are not supported inside string paths, so a parameter cannot be restricted with a suffix such as `:userId(\d+)`. Use an array of paths or a full regular expression instead. See the path route matching syntax for more information.

#### Wildcards

Wildcards match any path after a prefix. Like other route parameters they must have a name, but they are captured as an array of path segments instead of a string.

```js
app.get('/files/*filepath', (req, res) => {
  // GET /files/images/logo.png
  console.dir(req.params.filepath);
  // => [ 'images', 'logo.png' ]
  res.send(`File: ${req.params.filepath.join('/')}`);
});
```

To also match the root path, wrap the wildcard in braces:

```js
// Matches / , /foo , /foo/bar , etc.
app.get('/{*splat}', (req, res) => {
  // GET / => req.params = {}, splat is omitted
  // GET /foo/bar => req.params.splat = [ 'foo', 'bar' ]
  res.send('ok');
});
```

#### Optional segments

Use braces to define optional segments in a route path. When the segment is not present, the parameter is omitted from `req.params`.

```js
app.get('/:file{.:ext}', (req, res) => {
  // GET /image.png => req.params = { file: 'image', ext: 'png' }
  // GET /image => req.params = { file: 'image' }
  res.send('ok');
});
```

Do not confuse the position of the slash in the route path with the `strict routing` setting, which is about the request URL: it controls whether a URL ending in a slash that the route path does not require still matches. For example, a request for `/order/` matches the `/order{/:id}` route by default, but returns a 404 error when strict routing is enabled; the trailing slash of `/user/` is unaffected because the `/user/ ` route requires it. All the requests commented in the examples above behave the same regardless of that setting.

#### Route handlers

`GET /user/5` → handled by first route → sends "User 5"

`GET /user/0` → first route calls `next('route')`, skipping to the next matching `/user/:id` route

Route handlers can be in the form of a function, an array of functions, or combinations of both, as shown in the following examples.

## Using middleware · Using template engines · Writing middleware

### Using middleware

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/guide/using-middleware.mdx)

Express is a routing and middleware web framework with minimal functionality of its own: an Express application is essentially a series of middleware function calls executed during the request-response cycle.

The next middleware function in the application's request-response cycle, commonly named `next`

Modify the request and response objects.

End the request-response cycle.

Pass control to the next middleware function.

If a middleware function does not end the request-response cycle, it must call `next()` to pass control to the next middleware function. Otherwise, the request will be left hanging.

You can load application-level and router-level middleware with an optional mount path. Multiple middleware functions can also be loaded together, which creates a middleware sub-stack at a mount point.

#### Application-level middleware

Bind application-level middleware to an instance of the app object by using the `app.use()` and `app.METHOD()` functions, where `METHOD` is the lowercase HTTP method of the request that the middleware function handles, such as `get`, `post`, `put`, or `delete`.

#### Middleware without a mount path

The following middleware function runs every time the app receives a request:

```cjs
const express = require('express');
const app = express();

app.use((req, res, next) => {
  console.log('Time:', Date.now());
  next();
});
```

#### Middleware mounted on a path

The following middleware function runs for any type of HTTP request on the `/user/:id` path:

```js
app.use('/user/:id', (req, res, next) => {
  console.log('Request Type:', req.method);
  next();
});
```

#### Route handlers

This example shows a route and its handler function (middleware system). The function handles GET requests to the `/user/:id` path:

```js
app.get('/user/:id', (req, res) => {
  res.send('USER');
});
```

#### Middleware sub-stacks

Multiple middleware functions can be loaded together at a mount point to form a middleware sub-stack. This example prints request info for any type of HTTP request to the `/user/:id` path:

```js
app.use(
  '/user/:id',
  (req, res, next) => {
    console.log('Request URL:', req.originalUrl);
    next();
  },
  (req, res, next) => {
    console.log('Request Type:', req.method);
    next();
  }
);
```

#### Multiple route handlers

Route handlers enable you to define multiple routes for a path. The example below defines two routes for GET requests to the `/user/:id` path. The second route will not cause any problems, but it will never get called because the first route ends the request-response cycle.

```js
app.get(
  '/user/:id',
  (req, res, next) => {
    console.log('ID:', req.params.id);
    next();
  },
  (req, res) => {
    res.send('User Info');
  }
);

// handler for the /user/:id path, which prints the user ID
app.get('/user/:id', (req, res) => {
  res.send(req.params.id);
});
```

#### Skipping to the next route

Call `next('route')` to skip the remaining middleware functions in a router middleware stack and pass control to the next route.

`next('route')` will work only in middleware functions that were loaded by using the `app.METHOD()` or `router.METHOD()` functions.

#### Reusable middleware arrays

Middleware functions can also be grouped into arrays for better reusability. This example shows an array with a middleware sub-stack that handles GET requests to the `/user/:id` path:

```js
function logOriginalUrl(req, res, next) {
  console.log('Request URL:', req.originalUrl);
  next();
}

function logMethod(req, res, next) {
  console.log('Request Type:', req.method);
  next();
}

const logStuff = [logOriginalUrl, logMethod];
app.get('/user/:id', logStuff, (req, res) => {
  res.send('User Info');
});
```

#### Router-level middleware

Router-level middleware works the same way as application-level middleware, except it is bound to an instance of `express.Router()`.

```js
const router = express.Router();
```

Load router-level middleware by using the `router.use()` and `router.METHOD()` functions.

#### Skipping out of a router

Use `next('router')` to skip the rest of the router's middleware functions and pass control back out of the router instance.

#### Error-handling middleware

Error-handling middleware always takes _four_ arguments. You must provide four arguments to identify it as an error-handling middleware function. Even if you don't need to use the `next` object, you must specify it to maintain the signature. Otherwise, the `next` object will be interpreted as regular middleware and will fail to handle errors.

#### Built-in middleware

express.static serves static assets such as HTML files, images, and so on.

express.json parses incoming requests with JSON payloads.

express.raw parses incoming requests with Buffer payloads.

express.text parses incoming requests with text payloads.

express.urlencoded parses incoming requests with URL-encoded payloads.

#### Using different options per route

You can mount a body parser on a single route to give it its own options, for example a larger `limit` for an upload route. Only the first body parser that runs reads the body; later parsers skip it. Register the route before any parser mounted with `app.use()`. Otherwise the broader parser reads the body first: it rejects large bodies with a `413` error, and the route's own options are ignored.

#### Third-party middleware

Use third-party middleware to add functionality to Express apps.

Install the Node.js module for the required functionality, then load it in your app at the application level or at the router level.

For a partial list of third-party middleware functions that are commonly used with Express, see the Third-party middleware page.

### Using template engines

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/guide/using-template-engines.mdx)

A _template engine_ enables you to use static template files in your application. At runtime, the template engine replaces variables in a template file with actual values, and transforms the template into an HTML file sent to the client. This approach makes it easier to design an HTML page.

The Express application generator uses Pug as its default, but it can generate apps configured for Handlebars-compatible engines such as hbs, EJS, among others.

`views`, the directory where the template files are located. Eg: `app.set('views', './views')`. This defaults to the `views` directory in the application root directory.

`view engine`, the template engine to use. For example, to use the Pug template engine: `app.set('view engine', 'pug')`.

Express-compliant template engines such as Pug export a function named `__express(filePath, options, callback)`, which `res.render()` calls to render the template code.

Some template engines do not follow this convention. The @ladjs/consolidate library follows this convention by mapping all of the popular Node.js template engines, and therefore works seamlessly within Express. For example, install hbs or any other Express-compatible Handlebars view engine instead of the raw `handlebars` package by itself.

After the view engine is set, you don't have to specify the engine or load the template engine module in your app; Express loads the module internally, for example:

```js
app.set('view engine', 'pug');
```

Then, create a Pug template file named `index.pug` in the `views` directory, with the following content:

```pug
html
  head
    title= title
  body
    h1= message
```

Create a route to render the `index.pug` file. If the `view engine` property is not set, you must specify the extension of the `view` file. Otherwise, you can omit it.

When you make a request to the home page, the `index.pug` file will be rendered as HTML.

The view engine cache does not cache the contents of the template's output, only the underlying template itself. The view is still re-rendered with every request even when the cache is on.

### Writing middleware

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/guide/writing-middleware.mdx)

_Middleware_ functions are functions that have access to the request object (`req`), the response object (`res`), and the `next` function in the application's request-response cycle. The `next` function is a function in the Express router which, when invoked, executes the middleware succeeding the current middleware.

Make changes to the request and the response objects.

Call the next middleware in the stack.

If the current middleware function does not end the request-response cycle, it must call `next()` to pass control to the next middleware function. Otherwise, the request will be left hanging.

Starting with Express 5, middleware functions that return a Promise will call `next(value)` when they reject or throw an error. `next` will be called with either the rejected value or the thrown Error.

#### Example

Here is an example of a simple "Hello World" Express application. The remainder of this article will define and add three middleware functions to the application: one called `myLogger` that prints a simple log message, one called `requestTime` that displays the timestamp of the HTTP request, and one called `validateCookies` that validates incoming cookies.

```cjs
const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(3000);
```

#### Middleware function myLogger

Here is a simple example of a middleware function called "myLogger". This function just prints "LOGGED" when a request to the app passes through it. The middleware function is assigned to a variable named `myLogger`.

```js
const myLogger = function (req, res, next) {
  console.log('LOGGED');
  next();
};
```

Here `myLogger` is defined on its own rather than passed directly to `app.use()`, so TypeScript has no context to infer its parameters and they are annotated explicitly. You can instead type the whole function as `RequestHandler`, which types `req`, `res`, and `next` for you. When the middleware is written inline in the `app.use()` call, Express infers those three parameters and no annotations are needed.

Notice the call above to `next()`. Calling this function invokes the next middleware function in the app. The `next()` function is not a part of the Node.js or Express API, but is the third argument that is passed to the middleware function. The `next()` function could be named anything, but by convention it is always named "next". To avoid confusion, always use this convention.

To load the middleware function, call `app.use()`, specifying the middleware function. For example, the following code loads the `myLogger` middleware function before the route to the root path (/).

```cjs
const express = require('express');
const app = express();

const myLogger = function (req, res, next) {
  console.log('LOGGED');
  next();
};

app.use(myLogger);

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(3000);
```

Every time the app receives a request, it prints the message "LOGGED" to the terminal.

The order of middleware loading is important: middleware functions that are loaded first are also executed first.

If `myLogger` is loaded after the route to the root path, the request never reaches it and the app doesn't print "LOGGED", because the route handler of the root path terminates the request-response cycle.

The middleware function `myLogger` simply prints a message, then passes on the request to the next middleware function in the stack by calling the `next()` function.

#### Middleware function requestTime

Next, we'll create a middleware function called "requestTime" and add a property called `requestTime` to the request object.

Because the middleware adds a property to `req`, extend the request type in TypeScript with declaration merging. Declare the property (as optional, since a middleware may not run for every request) in a `.d.ts` file that is part of your project:

```ts
declare global {
  namespace Express {
    interface Request {
      requestTime?: number;
    }
  }
}

export {};
```

TypeScript picks up the file automatically, so no `tsconfig.json` change is needed unless you have set a custom `include` that does not cover its location. See Extending the API in TypeScript for adding other custom properties and methods.

```js
const requestTime = function (req, res, next) {
  req.requestTime = Date.now();
  next();
};
```

The app now uses the `requestTime` middleware function. Also, the callback function of the root path route uses the property that the middleware function adds to `req` (the request object).

```cjs
const express = require('express');
const app = express();

const requestTime = function (req, res, next) {
  req.requestTime = Date.now();
  next();
};

app.use(requestTime);

app.get('/', (req, res) => {
  let responseText = 'Hello World!<br>';
  responseText += `<small>Requested at: ${req.requestTime}</small>`;
  res.send(responseText);
});

app.listen(3000);
```

When you make a request to the root of the app, the app now displays the timestamp of your request in the browser.

#### Middleware function validateCookies

Finally, we'll create a middleware function that validates incoming cookies and sends a 400 response if cookies are invalid.

Here's an example function that validates cookies with an external async service.

```js
async function cookieValidator(cookies) {
  try {
    await externallyValidateCookie(cookies.testCookie);
  } catch {
    throw new Error('Invalid cookies');
  }
}
```

Here, we use the `cookie-parser` middleware to parse incoming cookies off the `req` object and pass them to our `cookieValidator` function. The `validateCookies` middleware returns a Promise that upon rejection will automatically trigger our error handler.

```cjs
const express = require('express');
const cookieParser = require('cookie-parser');
const cookieValidator = require('./cookieValidator');

const app = express();

async function validateCookies(req, res, next) {
  await cookieValidator(req.cookies);
  next();
}

app.use(cookieParser());

app.use(validateCookies);

// error handler
app.use((err, req, res, next) => {
  res.status(400).send(err.message);
});

app.listen(3000);
```

Note how `next()` is called after `await cookieValidator(req.cookies)`. This ensures that if `cookieValidator` resolves, the next middleware in the stack will get called. If you pass anything to the `next()` function (except the string `'route'` or `'router'`), Express regards the current request as being an error and will skip any remaining non-error handling routing and middleware functions.

Because you have access to the request object, the response object, the next middleware function in the stack, and the whole Node.js API, the possibilities with middleware functions are endless.

#### Configurable middleware

If you need your middleware to be configurable, export a function which accepts an options object or other parameters, which, then returns the middleware implementation based on the input parameters.

Refer to cookie-session and compression for examples of configurable middleware.

## Basic routing · Examples · Faq

### Basic routing

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/starter/basic-routing.mdx)

_Routing_ refers to determining how an application responds to a client request to a particular endpoint, which is a URI (or path) and a specific HTTP request method (GET, POST, and so on).

Each route can have one or more handler functions, which are executed when the route is matched.

Route definition takes the following structure:

```js
app.METHOD(PATH, HANDLER);
```

`app` is an instance of `express`.

`METHOD` is an HTTP request method, in lowercase.

`PATH` is a path on the server.

`HANDLER` is the function executed when the route is matched.

Respond with `Hello World!` on the homepage:

```js
app.get('/', (req, res) => {
  res.send('Hello World!');
});
```

Respond to a POST request on the root route (`/`), the application's home page:

```js
app.post('/', (req, res) => {
  res.send('Got a POST request');
});
```

Respond to a PUT request to the `/user` route:

```js
app.put('/user', (req, res) => {
  res.send('Got a PUT request at /user');
});
```

### Examples

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/starter/examples.mdx)

auth - Authentication with login and password

content-negotiation - HTTP content negotiation

cookie-sessions - Working with cookie-based sessions

cookies - Working with cookies

downloads - Transferring files to client

ejs - Working with Embedded JavaScript templating (ejs)

error-pages - Creating error pages

error - Working with error middleware

hello-world - Simple request handler

markdown - Markdown as template engine

multi-router - Working with multiple Express routers

online - Tracking online user activity with `online` and `redis` packages

params - Working with route parameters

resource - Multiple HTTP operations on the same resource

route-map - Organizing routes using a map

route-middleware - Working with route middleware

route-separation - Organizing routes per each resource

static-files - Serving static files

vhost - Working with virtual hosts

view-constructor - Rendering views dynamically

view-locals - Saving data in request object between middleware calls

web-service - Simple API service

#### Additional examples

These are some additional examples with more extensive integrations.

This information refers to third-party sites, products, or modules that are not maintained by the Expressjs team. Listing here does not constitute an endorsement or recommendation from the Expressjs project team.

prisma-rest-api-ts - REST API with Express in TypeScript using Prisma as an ORM

### Faq

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/starter/faq.mdx)

There is no definitive answer to this question. The answer depends on the scale of your application and the team that is involved. To be as flexible as possible, Express makes no assumptions in terms of structure.

Express has no notion of a database. This concept is left up to third-party Node modules, allowing you to interface with nearly any database.

Authentication is another opinionated area that Express does not venture into. You may use any authentication scheme you wish. For a simple username / password scheme, see this example.

Express supports any template engine that conforms with the `(path, locals, callback)` signature. To normalize template engine interfaces and caching, see the consolidate.js project for support. Unlisted template engines might still support the Express signature.

In Express, 404 responses are not the result of an error, so the error-handler middleware will not capture them. This behavior is because a 404 response simply indicates the absence of additional work to do; in other words, Express has executed all middleware functions and routes, and found that none of them responded. All you need to do is add a middleware function at the very bottom of the stack (below all other functions) to handle a 404 response:

```js
app.use((req, res, next) => {
  res.status(404).send("Sorry can't find that!");
});
```

Add routes dynamically at runtime on an instance of `express.Router()` so the routes are not superseded by a middleware function.

You don't! There's no need to "render" HTML with the `res.render()` function. If you have a specific file, use the `res.sendFile()` function. If you are serving many assets from a directory, use the `express.static()` middleware function.

Express 4.x requires Node.js 0.10 or higher.

Express 5.x requires Node.js 18 or higher.

## Generator · Hello world · Installing

### Generator

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/starter/generator.mdx)

Use the application generator tool, `express-generator`, to quickly create an application skeleton.

You can run the application generator with the `npx` command (available in Node.js 8.2.0).

```bash
$ npx express-generator
```

For earlier Node versions, install the application generator as a global npm package and then launch it:

```bash
$ npm install -g express-generator
$ express
```

Display the command options with the `-h` option:

```bash
$ express -h

  Usage: express [options] [dir]

  Options:

    -h, --help          output usage information
        --version       output the version number
    -e, --ejs           add ejs engine support
        --hbs           add handlebars engine support
        --pug           add pug engine support
    -H, --hogan         add hogan.js engine support
        --no-view       generate without view engine
    -v, --view <engine> add view <engine> support (ejs|hbs|hjs|jade|pug|twig|vash) (defaults to jade)
    -c, --css <engine>  add stylesheet <engine> support (less|stylus|compass|sass) (defaults to plain css)
        --git           add .gitignore
    -f, --force         force on non-empty directory
```

On MacOS or Linux, run the app with this command:

```bash
$ DEBUG=myapp:* npm start
```

On Windows Command Prompt, use this command:

```bash
> set DEBUG=myapp:* & npm start
```

On Windows PowerShell, use this command:

```bash
PS> $env:DEBUG='myapp:*'; npm start
```

Then, load  in your browser to access the app.

The generated app has the following directory structure:

```bash
.
├── app.js
├── bin
│   └── www
├── package.json
├── public
│   ├── images
│   ├── javascripts
│   └── stylesheets
│       └── style.css
├── routes
│   ├── index.js
│   └── users.js
└── views
    ├── error.pug
    ├── index.pug
    └── layout.pug

7 directories, 9 files
```

The app structure created by the generator is just one of many ways to structure Express apps. Feel free to use this structure or modify it to best suit your needs.

### Hello world

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/starter/hello-world.mdx)

Embedded below is essentially the simplest Express app you can create. It is a single file app — _not_ what you'd get if you use the Express generator, which creates the scaffolding for a full app with numerous JavaScript files, Jade templates, and sub-directories for various purposes.

```cjs
const express = require('express');
const app = express();
const port = 3000;

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
```

This app starts a server and listens on port 3000 for connections. The app responds with "Hello World!" for requests to the root URL (`/`) or _route_. For every other path, it will respond with a 404 Not Found.

#### Running Locally

First create a directory named `myapp`, change to it and run `npm init`. Then, install `express` as a dependency, as per the installation guide.

The `req` (request) and `res` (response) are the exact same objects that Node provides, so you can invoke `req.pipe()`, `req.on('data', callback)`, and anything else you would do without Express involved.

Run the app with the following command:

```bash
$ node app.js
```

Then, load  in a browser to see the output.

### Installing

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/starter/installing.mdx)

Use the `npm init` command to create a `package.json` file for your application.

This command prompts you for a number of things, such as the name and version of your application. For now, you can simply hit RETURN to accept the defaults for most of them, with the following exception:

```
entry point: (index.js)
```

Enter `app.js`, or whatever you want the name of the main file to be. If you want it to be `index.js`, hit RETURN to accept the suggested default file name.

#### TypeScript

Some middleware does not bundle its own type definitions. If you add an official middleware package that TypeScript reports as untyped, also install its types from DefinitelyTyped as a dev dependency, for example `@types/cors` alongside `cors`.

Add a `tsconfig.json`. These options mirror how Node.js runs TypeScript and make the compiler reject non-erasable syntax (such as `enum`s, namespaces, and parameter properties) that Node cannot strip:

```json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "rewriteRelativeImportExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "strict": true,
    "skipLibCheck": true
  }
}
```

Write your application in TypeScript, annotating the request and response objects:

```ts
import express, { type Express, type Request, type Response } from 'express';

const app: Express = express();

app.get('/', (req: Request, res: Response) => {
  res.send('Hello World!');
});

app.listen(3000);
```

You do not need to annotate everything. When you pass a handler directly to a route method or to `app.use()`, Express infers the types of `req`, `res`, and `next`, and it infers route parameters from the path, so `req.params.id` is a `string` in `app.get('/users/:id',...)`. Add explicit types only where TypeScript has no context to infer from: error-handling middleware, whose `(err, req, res, next)` signature is not inferred, and handlers you define separately from the route. In those cases, annotate the parameters or type the whole function as `RequestHandler` or `ErrorRequestHandler`.

Run the file directly with Node.js, which strips the TypeScript types and runs the result without a build step:

```bash
node src/app.ts
```

Running `.ts` files directly requires Node.js &gt;= 22.18.0 (or &gt;= 23.6.0 on the v23 line) and TypeScript &gt;= 5.8. Node strips the types but does not type-check them, so run `npx tsc` to type-check your project.

## Static files

### Static files

[Source · expressjs/expressjs.com](https://github.com/expressjs/expressjs.com/blob/main/src/content/docs/en/5x/starter/static-files.mdx)

To serve static files such as images, CSS files, and JavaScript files, use the `express.static` built-in middleware function in Express.

The function signature is:

```js
express.static(root, [options]);
```

The `root` argument specifies the root directory from which to serve static assets.

For example, use the following code to serve images, CSS files, and JavaScript files in a directory named `public`:

```js
app.use(express.static('public'));
```

Now, you can load the files that are in the `public` directory:

```text
http://localhost:3000/images/kitten.jpg
http://localhost:3000/css/style.css
http://localhost:3000/js/app.js
http://localhost:3000/images/bg.png
http://localhost:3000/hello.html
```

Express looks up the files relative to the static directory, so the name of the static directory is not part of the URL.

To use multiple static assets directories, call the `express.static` middleware function multiple times:

```js
app.use(express.static('public'));
app.use(express.static('files'));
```

Express looks up the files in the order in which you set the static directories with the `express.static` middleware function.

For best results, use a reverse proxy cache to improve performance of serving static assets.

Now, you can load the files that are in the `public` directory from the `/static` path prefix.

```text
http://localhost:3000/static/images/kitten.jpg
http://localhost:3000/static/css/style.css
http://localhost:3000/static/js/app.js
http://localhost:3000/static/images/bg.png
http://localhost:3000/static/hello.html
```

However, the path that you provide to the `express.static` function is relative to the directory from where you launch your `node` process. If you run the express app from another directory, it's safer to use the absolute path of the directory that you want to serve:

```cjs
const path = require('path');
app.use('/static', express.static(path.join(__dirname, 'public')));
```

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- expressjs/session contributors — MIT
- expressjs/cors contributors — MIT
- expressjs/multer contributors — MIT
- expressjs/expressjs.com contributors — CC BY 4.0

[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) applies to the indicated text. See the notices for separate code terms.

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
