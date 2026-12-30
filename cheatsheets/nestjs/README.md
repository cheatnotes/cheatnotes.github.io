# NestJS Cheat Sheet

**NestJS · TypeScript · 3000**

Organize a TypeScript API with controllers, providers, modules, DTO validation and testing. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## NestJS commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. Use npm in a trusted project. Check the package name before accepting an npx installation prompt. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://docs.nestjs.com/cli/usages) · 32 commands

### Start a project

**Change** · Generate a Nest project using npm. Enter lab to use its local CLI and test scripts.

```bash
npx @nestjs/cli@11 new lab --package-manager npm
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

**Check** · Trace which dependency introduced @nestjs/core before changing an indirect version. Run from the application root after installation.

```bash
npm explain @nestjs/core
```

**Check** · Query the registry for the latest tagged release of @nestjs/core. Compare with the local version before following release-specific advice.

```bash
npm view @nestjs/core version
```

**Check** · Show every resolved copy of @nestjs/core. Multiple versions can explain incompatible type definitions or unexpected runtime behavior.

```bash
npm ls @nestjs/core
```

**Change** · Ask npm to calculate an install plan. Review proposed additions before making changes to the lockfile.

```bash
npm install --dry-run
```

**Check** · Check where package requests go. A private mirror may lag behind public releases or require separate access.

```bash
npm config get registry
```

### Nest modules

**Check** · Inspect platform adapter and core versions before applying a migration.

```bash
npx nest info
```

**Change** · Create a boundary for the orders feature and register it in the enclosing module.

```bash
npx nest generate module orders
```

**Change** · Create an HTTP controller and initial unit test. Review its route prefix before adding handlers.

```bash
npx nest generate controller orders
```

**Change** · Generate an injectable provider for business logic. Export it from its module if other modules depend on it.

```bash
npx nest generate service orders
```

**Change** · Preview guard files and avoid overwriting an existing policy implementation.

```bash
npx nest generate guard auth --dry-run
```

**Change** · Create a reusable input transformation. Add tests for invalid and missing values.

```bash
npx nest generate pipe normalize
```

**Change** · Scaffold request timing behavior that wraps the controller response stream.

```bash
npx nest generate interceptor timing
```

**Change** · Create an exception filter to translate domain errors into consistent HTTP responses.

```bash
npx nest generate filter domain
```

**Change** · Compile TypeScript and verify module imports before running the generated output.

```bash
npx nest build
```

**Change** · Recompile on changes and restart the development process.

```bash
npx nest start --watch
```

**Change** · Start the compiled entry point after building the standard Nest project.

```bash
npm run start:prod
```

**Change** · Run Jest tests serially to isolate failures caused by shared state.

```bash
npm test -- --runInBand
```

**Change** · Start the generated end-to-end suite against the test configuration. Use an isolated test database.

```bash
npm run test:e2e
```

**Change** · Collect coverage and review untested routes and validation branches.

```bash
npm run test:cov
```

**Change** · Check TypeScript without regenerating JavaScript output. This complements runtime dependency injection checks.

```bash
npx tsc --noEmit
```

### Run the three examples

**Change** · Install only the dependencies for these exercises in the examples directory. Keep this environment separate from application dependencies.

```bash
npm install @nestjs/common@11 @nestjs/core@11 reflect-metadata@0.2 rxjs@7
```

**Change** · Resolve a factory provider. The factory creates the label task-42 without starting an HTTP server. See Working examples for file placement and prerequisites.

```bash
node provider.mjs
```

**Change** · Parse a numeric parameter. The first result is 12. The second is HTTP status 400. See Working examples for file placement and prerequisites.

```bash
node pipe.mjs
```

**Change** · Inspect a domain exception. The status is 409 and the code is duplicate_name. See Working examples for file placement and prerequisites.

```bash
node conflict.mjs
```

## Working examples

Extract Starter ZIP, then open its examples directory in a fresh workspace. These are independent Node.js 24 scripts. Install the packages below in that folder once. The scripts exercise individual framework APIs without requiring a full application build.

Install example dependencies

```bash
npm install @nestjs/common@11 @nestjs/core@11 reflect-metadata@0.2 rxjs@7
```

### 1. Resolve a factory provider

Apply the module decorator as a function in plain JavaScript. Nest resolves the prefix token before calling the factory. Close the application context after reading the result.

Save as provider.mjs and run node provider.mjs.

```javascript
import 'reflect-metadata'
import { Module } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
class App {}
Module({ providers: [
  { provide: 'PREFIX', useValue: 'task' },
  { provide: 'LABEL', inject: ['PREFIX'], useFactory: p => p + '-42' }
] })(App)
const ctx = await NestFactory.createApplicationContext(App, { logger: false })
console.log(ctx.get('LABEL'))
await ctx.close()
```

> **Expected result** · The factory creates the label task-42 without starting an HTTP server.

### 2. Parse a numeric parameter

Call ParseIntPipe directly with route parameter metadata. A partially numeric string should fail rather than silently selecting the wrong record.

Save as pipe.mjs and run node pipe.mjs.

```javascript
import 'reflect-metadata'
import { ParseIntPipe } from '@nestjs/common'
const pipe = new ParseIntPipe()
for (const id of ['12', '12x']) {
  try { console.log(await pipe.transform(id, { type: 'param' })) }
  catch (err) { console.log(err.getStatus()) }
}
```

> **Expected result** · The first result is 12. The second is HTTP status 400.

### 3. Inspect a domain exception

Map duplicate names to a conflict status. Inspect the exception body separately from its status so clients can rely on a stable error code even if the wording changes.

Save as conflict.mjs and run node conflict.mjs.

```javascript
import 'reflect-metadata'
import { ConflictException } from '@nestjs/common'
const err = new ConflictException({ code: 'duplicate_name' })
console.log(err.getStatus(), err.getResponse().code)
```

> **Expected result** · The status is 409 and the code is duplicate_name.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `@Module` | Connect controllers and providers |
| `@Injectable` | Mark a service for injection |
| `@Controller` | Define a common route prefix |
| `@Body` | Read the parsed body |
| `@Param` | Read a route value |
| `@Get` | Register a GET handler |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files.

```bash
npx @nestjs/cli new tasks --package-manager npm
cd tasks
npm run start:dev
```

### Starter file

Save the following in `src/main.ts`. The starter ZIP in the page header includes the source, the setup commands and this guide.

This single-file version makes the provider graph visible. Nest creates the service and supplies it to the controller constructor. The default POST success response has status 201.

```ts
import { BadRequestException, Body, Controller, Get, Injectable,
  Module, Post } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

@Injectable()
export class TasksService {
  private rows: {id: number; title: string; done: boolean}[] = [];
  list() { return this.rows; }
  add(title: string) {
    const task = {id: this.rows.length + 1, title, done: false};
    this.rows.push(task);
    return task;
  }
}
@Controller('tasks')
class TasksController {
  constructor(private readonly service: TasksService) {}
  @Get()
  all() { return this.service.list(); }
  @Post()
  create(@Body('title') title: unknown) {
    if (typeof title !== 'string' || !title.trim())
      throw new BadRequestException('title required');
    return this.service.add(title.trim());
  }
}
@Module({controllers: [TasksController], providers: [TasksService]})
class AppModule {}
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
}
void bootstrap();
```

## Generate separate files
When expanding the example, move the classes rather than registering the same controller twice. Run the generators from the project root.
```bash
npx nest generate module tasks
npx nest generate service tasks
npx nest generate controller tasks
npm install class-validator class-transformer
```

## Validate DTOs
Use a class because an interface disappears at runtime. Register the pipe before app.listen and replace the original handler parameter with @Body() dto: CreateTask.
```ts
import { IsString, Matches, MaxLength } from 'class-validator';
export class CreateTask {
  @IsString()
  @Matches(/\S/)
  @MaxLength(120)
  title!: string;
}
```
```ts
// Import ValidationPipe from @nestjs/common.
app.useGlobalPipes(new ValidationPipe({
  whitelist: true, forbidNonWhitelisted: true, transform: true
}));
```

## Convert route values
Import Param, ParseIntPipe and NotFoundException from @nestjs/common. A malformed ID fails before the handler, while a missing record reaches the 404 branch.
```ts
@Get(':id')
one(@Param('id', ParseIntPipe) id: number) {
  const row = this.service.list().find(t => t.id === id);
  if (!row) throw new NotFoundException();
  return row;
}
```

## Isolate a service test
Move TasksService to tasks.service.ts first. Importing main.ts in a unit test would start the server.
```ts
import { TasksService } from './tasks.service';
it('keeps insertion order', () => {
  const service = new TasksService();
  service.add('Plan');
  service.add('Review');
  expect(service.list().map(row => row.id)).toEqual([1, 2]);
});
```

## Exercise the HTTP contract

Start the server, then use a second POSIX shell. These requests target the starter before the extensions. The controller throws BadRequestException when the title is missing or blank.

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
| Nest cannot resolve a dependency | Export the provider from its owning module and import that module in the consumer. |
| Validation silently skips fields | Use a concrete DTO class and decorators on every property you want to retain. |

## Further reading

- [NestJS documentation](https://docs.nestjs.com/controllers)
- [Compare with Express.js](../express/)
- [Compare with Spring Boot](../spring-boot/)


## Practice lab

### A service cannot resolve a dependency

Trace the provider token from the consuming constructor to the module that declares it. Export that token and import its module into the consumer. In a testing module replace the provider with a small fake and verify the controller calls it once.

## NestJS reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Pipes

[Source · nestjs/docs.nestjs.com](https://github.com/nestjs/docs.nestjs.com/blob/master/content/pipes.md)

A pipe is a class annotated with the `@Injectable()` decorator that implements the `PipeTransform` interface.

transformation: transform input data to the desired form (e.g., from string to integer)

validation: evaluate input data and, if valid, pass it through unchanged; otherwise, throw an exception

In both cases, pipes operate on the arguments being processed by a controller route handler. Nest interposes a pipe immediately before a method is invoked; the pipe receives the arguments destined for the method and operates on them. Any transformation or validation takes place at that point, after which the route handler is invoked with the (potentially) transformed arguments.

Nest comes with a number of built-in pipes that you can use out of the box, and you can also build your own. This chapter introduces the built-in pipes and shows how to bind them to route handlers. It then walks through several custom pipes to show how to build one from scratch.

info Hint Pipes run inside the exceptions zone. An exception thrown by a pipe is handled by the exceptions layer (the global exception filter and any exception filters applied to the current context). When a pipe throws an exception, the route handler is not executed. This makes pipes the recommended place to validate data that enters the application from external sources, at the system boundary.

### Binding pipes

To use a pipe, bind an instance of the pipe class to the appropriate context. In the `ParseIntPipe` example, we want to associate the pipe with a particular route handler method and make sure it runs before the method is called. The following construct does this; we refer to it as binding the pipe at the method parameter level:

```typescript
@Get(':id')
async findOne(@Param('id', ParseIntPipe) id: number) {
  return this.catsService.findOne(id);
}
```

This guarantees one of two outcomes: either the parameter received by `findOne()` is a number (as `this.catsService.findOne()` expects), or an exception is thrown before the route handler is called.

For example, suppose the route is called as follows:

```bash
GET localhost:3000/abc
```

Nest throws an exception, which produces the following response:

```json
{
  "statusCode": 400,
  "message": "Validation failed (numeric string is expected)",
  "error": "Bad Request"
}
```

The exception prevents the body of the `findOne()` method from executing.

The other transformation pipes (all of the Parse* pipes) are bound the same way. They work with route parameters, query string parameters, and request body values.

For example, with a query string parameter:

```typescript
@Get()
async findOne(@Query('id', ParseIntPipe) id: number) {
  return this.catsService.findOne(id);
}
```

info Hint By default, `ParseUUIDPipe` accepts a UUID of any version (versions 1 through 8, Nil, and Max UUIDs). To require a specific version, pass the `version` option (`'1'`, `'2'`, `'3'`, `'4'`, `'5'`, `'6'`, `'7'`, or `'8'`). Starting with NestJS v12.1.2, the `version` option also accepts these versions as numbers (for example, `7`), and `'all'` to accept any version, the same as leaving `version` out. The `UUIDVersion` type describes these values and is exported from `@nestjs/common`.

info Hint See Validation techniques for extensive examples of validation pipes.

### Custom pipes

As mentioned, you can build your own pipes. Although Nest provides robust built-in `ParseIntPipe` and `ValidationPipe` implementations, let's build simple versions of each from scratch to see how custom pipes are constructed.

We start with a simple `ValidationPipe`. Initially, it takes an input value and returns it unchanged, behaving like an identity function.

info Hint `PipeTransform&lt;T, R&gt;` is a generic interface that every pipe must implement. `T` indicates the type of the input `value`, and `R` indicates the return type of the `transform()` method.

The `value` parameter is the method argument currently being processed (before the route handler receives it), and `metadata` is that argument's metadata. The metadata object has the following properties:

```typescript
export interface ArgumentMetadata {
  type: 'body' | 'query' | 'param' | 'custom';
  metatype?: Type<unknown>;
  data?: string;
  schema?: StandardSchemaV1;
}
```

Indicates whether the argument is a body (@Body()), query (@Query()), param (@Param()), or custom parameter (see custom decorators).

The metatype of the argument, for example, String. The value is undefined if you omit the type declaration in the route handler signature or use vanilla JavaScript.

The string passed to the decorator, for example, @Body('string'). It's undefined if you don't pass a string to the decorator, as in @Body().

warning Warning TypeScript interfaces disappear during transpilation. If a method parameter's type is declared as an interface instead of a class, the `metatype` value is `Object`.

info Hint The built-in `StandardSchemaValidationPipe` uses the `schema` field to validate arguments with any Standard Schema compatible library. Arguments without a schema pass through unchanged.

### Schema based validation

Let's make our validation pipe more useful. Consider the `create()` method of the `CatsController`: we want to ensure that the POST body object is valid before running the service method.

```typescript
@@filename()
@Post()
async create(@Body() createCatDto: CreateCatDto) {
  this.catsService.create(createCatDto);
}
@@switch
@Post()
async create(@Body() createCatDto) {
  this.catsService.create(createCatDto);
}
```

The `createCatDto` body parameter is of type `CreateCatDto`:

```typescript
@@filename(create-cat.dto)
export class CreateCatDto {
  name: string;
  age: number;
  breed: string;
}
```

Every request to the `create()` method must contain a valid body, so we need to validate the three members of the `createCatDto` object. We could do this inside the route handler, but that would break the single responsibility principle (SRP).

Another approach is to create a validator class and delegate the task to it. The disadvantage is that we would have to remember to call the validator at the beginning of each method.

What about validation middleware? This could work, but it's not possible to create generic middleware that can be used in every context across the application. Middleware is unaware of the execution context, including the handler that will be called and its parameters.

Pipes are designed for exactly this use case, so we will refine our validation pipe.

### Object schema validation

There are several ways to validate objects in a clean, DRY way. One common approach is schema-based validation, which we use here.

The Zod library lets you define schemas with a readable API. Let's build a validation pipe that uses Zod schemas.

Start by installing the required package:

```bash
$ npm install --save zod
```

The class below takes a schema as a constructor argument and calls `schema.parse()`, which validates the incoming argument against that schema.

As noted earlier, a validation pipe either returns the value or throws an exception. This pipe returns the value parsed by the schema, or throws a `BadRequestException` if validation fails.

The next section shows how to supply the appropriate schema for a given route handler using the `@UsePipes()` decorator. This makes the validation pipe reusable across contexts, which is what we set out to do.

### Binding validation pipes

Earlier, we saw how to bind transformation pipes (such as `ParseIntPipe` and the rest of the `Parse*` pipes). Binding validation pipes is equally straightforward.

Create an instance of the `ZodValidationPipe`

Pass the context-specific Zod schema to the pipe's constructor

Bind the pipe to the method

info Hint The `@UsePipes()` decorator is imported from the `@nestjs/common` package.

warning Warning The `zod` library requires the `strictNullChecks` compiler option to be enabled in your `tsconfig.json` file.

### Class validator

warning Warning The techniques in this section require TypeScript and are not available if your app is written in vanilla JavaScript.

This section presents an alternative implementation of our validation technique.

Once these are installed, add a few decorators to the `CreateCatDto` class. This shows a significant advantage of the technique: the `CreateCatDto` class remains the single source of truth for the POST body object, so you don't need a separate validation class.

info Hint

We can now create a `ValidationPipe` class that uses these decorators.

info Hint This pipe is intentionally basic. You don't have to build a generic validation pipe yourself: Nest provides a more capable `ValidationPipe` out of the box, described at the end of this section.

warning Notice The code above uses the class-transformer library, which is made by the same author as the class-validator library, so the two work well together.

Let's go through this code. First, the `transform()` method is marked as `async`. This is possible because Nest supports both synchronous and asynchronous pipes. We make this method `async` because some class-validator validations can be async (they return promises).

Next, we use destructuring to extract the `metatype` field from the `ArgumentMetadata` object. This is shorthand for receiving the full `ArgumentMetadata` and then assigning the `metatype` variable in a separate statement.

The helper method `toValidate()` skips validation when the argument being processed is a native JavaScript type. Native types can't have validation decorators attached, so there's no reason to validate them.

Next, we use the class-transformer function `plainToInstance()` to transform the plain JavaScript argument object into a typed object so that we can apply validation. This is necessary because the incoming POST body, when deserialized from the network request, does not have any type information (this is how the underlying platform, such as Express, works). Because class-validator relies on the validation decorators defined on the DTO earlier, we transform the incoming body into an instance of the decorated class rather than validating a plain object.

Finally, because this is a validation pipe, it either returns the value unchanged or throws an exception.

## Guards

[Source · nestjs/docs.nestjs.com](https://github.com/nestjs/docs.nestjs.com/blob/master/content/guards.md)

A guard is a class annotated with the `@Injectable()` decorator that implements the `CanActivate` interface.

Guards have a single responsibility: they determine whether a given request will be handled by the route handler, based on conditions present at runtime (such as permissions, roles, or ACLs). This is often referred to as authorization. In traditional Express applications, authorization (and its close relative, authentication, with which it usually collaborates) has typically been handled by middleware. Middleware is a good fit for authentication, because tasks such as validating a token and attaching properties to the `request` object are not tied to a particular route context (and its metadata).

Middleware, however, is context-blind by nature: it doesn't know which handler will be executed after it calls `next()`. Guards, on the other hand, have access to the `ExecutionContext` instance, so they know exactly what will be executed next. Like exception filters, pipes, and interceptors, guards let you interpose processing logic at exactly the right point in the request/response cycle, and do so declaratively. This helps keep your code DRY.

info Hint Guards are executed after all middleware, but before any interceptor or pipe.

### Authorization guard

As mentioned, authorization is a common use case for guards, because specific routes should be available only when the caller (usually a specific authenticated user) has sufficient permissions. The `AuthGuard` we'll build now assumes an authenticated user, and therefore a token attached to the request headers. It extracts and validates the token, and uses the extracted information to determine whether the request can proceed.

info Hint For a real-world example of an authentication mechanism, see the authentication chapter. For a more sophisticated authorization example, see the authorization chapter.

The logic inside the `validateRequest()` function can be as simple or as sophisticated as needed. The point of this example is to show how guards fit into the request/response cycle.

if it returns `true`, the request is processed.

if it returns `false`, Nest denies the request.

### Execution context

The `canActivate()` method takes a single argument, the `ExecutionContext` instance. `ExecutionContext` extends `ArgumentsHost`, which we covered in the exception filters chapter. The sample above uses the same helper methods defined on `ArgumentsHost` to get a reference to the `Request` object. See the Arguments host section of the exception filters chapter for more on this topic.

By extending `ArgumentsHost`, `ExecutionContext` adds several helper methods that provide additional details about the current execution process. These details help you build more generic guards that work across a broad set of controllers, methods, and execution contexts. See the execution context chapter to learn more about `ExecutionContext`.

### Binding guards

Like pipes and exception filters, guards can be controller-scoped, method-scoped, or global-scoped. Below, we set up a controller-scoped guard using the `@UseGuards()` decorator. The decorator accepts a single guard or a comma-separated list of guards, so you can apply a whole set of guards with one declaration.

```typescript
@@filename()
@Controller('cats')
@UseGuards(RolesGuard)
export class CatsController {}
```

info Hint The `@UseGuards()` decorator is imported from the `@nestjs/common` package.

Above, we passed the `RolesGuard` class (instead of an instance), leaving responsibility for instantiation to the framework and enabling dependency injection. As with pipes and exception filters, you can also pass an in-place instance:

```typescript
@@filename()
@Controller('cats')
@UseGuards(new RolesGuard())
export class CatsController {}
```

The construction above attaches the guard to every handler declared by this controller. To apply the guard to a single method only, use the `@UseGuards()` decorator at the method level.

To set up a global guard, use the `useGlobalGuards()` method of the Nest application instance:

```typescript
@@filename()
const app = await NestFactory.create(AppModule);
app.useGlobalGuards(new RolesGuard());
```

warning Notice In a hybrid application, `useGlobalGuards()` doesn't set up guards for connected microservices by default (see Hybrid application to change this behavior). In a standard (non-hybrid) microservice application, `useGlobalGuards()` does mount the guards globally.

Global guards apply to every controller and every route handler in the application. However, a global guard registered outside of any module (with `useGlobalGuards()`, as in the example above) cannot inject dependencies, because the registration happens outside the context of any module. To solve this, register the guard directly from any module using the following construction:

```typescript
@@filename(app.module)
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

@Module({
  providers: [
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
```

info Hint When you use this approach to perform dependency injection for the guard, the guard is global regardless of the module in which you register it. We recommend registering it in the module where the guard (`RolesGuard` in the example above) is defined. Also, `useClass` is not the only way to register a custom provider. See Custom providers to learn more.

info Hint You can register the `APP_GUARD` token multiple times (in the same or different modules); every registered guard runs for each request, in registration order. `APP_GUARD` (like the other `APP_*` tokens) is a pseudo-provider that the framework consumes during bootstrap: it cannot be retrieved later with `app.get()` or injected elsewhere.

info Hint Request-scoped and transient guards registered with `APP_GUARD` (and other enhancers registered with the `APP_*` tokens) apply to controllers, gateways, and resolvers. Handlers that an integration finds on other providers, such as queue consumers, only get the default-scoped ones.

### Setting roles per handler

Our `RolesGuard` works, but it isn't very smart yet: it doesn't take advantage of the most important guard feature, the execution context. It doesn't know about roles, or which roles are allowed for each handler. The `CatsController`, for example, could have different permission schemes for different routes. Some routes might be available only to admin users, while others are open to everyone. How can we match roles to routes in a flexible and reusable way?

This is where custom metadata comes into play (see Reflection and metadata). Nest lets you attach custom metadata to route handlers, either through decorators created with the static `Reflector.createDecorator()` method or through the built-in `@SetMetadata()` decorator.

For example, let's create a `@Roles()` decorator with the `Reflector.createDecorator()` method that attaches the metadata to the handler. `Reflector` is provided by the framework out of the box and exported from the `@nestjs/core` package.

```ts
@@filename(roles.decorator)
import { Reflector } from '@nestjs/core';

export const Roles = Reflector.createDecorator<string[]>();
```

The `Roles` decorator is a function that takes a single argument of type `string[]`.

To use this decorator, annotate the handler with it:

```typescript
@@filename(cats.controller)
@Post()
@Roles(['admin'])
async create(@Body() createCatDto: CreateCatDto) {
  this.catsService.create(createCatDto);
}
@@switch
@Post()
@Roles(['admin'])
@Bind(Body())
async create(createCatDto) {
  this.catsService.create(createCatDto);
}
```

Here we've attached the `Roles` decorator metadata to the `create()` method, indicating that only users with the `admin` role should be allowed to access this route.

Alternatively, instead of using the `Reflector.createDecorator()` method, you can use the built-in `@SetMetadata()` decorator. See the low-level approach to learn more.

### Putting it all together

info Hint In Node.js applications, it's common practice to attach the authorized user to the `request` object. The sample above therefore assumes that `request.user` contains the user instance and its roles. In your app, you will probably make that association in a custom authentication guard (or middleware). See the authentication chapter

warning Warning The `matchRoles()` function is not provided by Nest. Its logic can be as simple or as sophisticated as your application requires; the point of this example is to show how guards fit into the request/response cycle.

When a user with insufficient privileges requests an endpoint, Nest automatically returns the following response:

```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

Behind the scenes, when a guard returns `false`, the framework throws a `ForbiddenException`. To return a different error response, throw your own exception instead. For example:

```typescript
throw new UnauthorizedException();
```

Any exception thrown by a guard is handled by the exceptions layer (the global exception filter and any exception filters applied to the current context).

info Hint For a real-world example of how to implement authorization, see the authorization chapter.

## Modules

[Source · nestjs/docs.nestjs.com](https://github.com/nestjs/docs.nestjs.com/blob/master/content/modules.md)

A module is a class annotated with the `@Module()` decorator. The decorator provides metadata that Nest uses to organize and manage the application structure.

Every Nest application has at least one module, the root module. It is the starting point from which Nest builds the application graph, the internal structure Nest uses to resolve relationships and dependencies between modules and providers. A very small application may have only a root module, but most applications have multiple modules, each encapsulating a closely related set of capabilities. Modules are the recommended way to organize your components.

A module encapsulates its providers by default: you can inject only providers that are part of the current module or that are explicitly exported by an imported module. A module's exported providers form its public interface, or API.

### Root module from metadata

A small application can skip the root module class and pass its metadata straight to `NestFactory.create()`:

```typescript
@@filename(main)
import { NestFactory } from '@nestjs/core';
import { CatsController } from './cats/cats.controller.js';
import { CatsService } from './cats/cats.service.js';

const app = await NestFactory.create({
  controllers: [CatsController],
  providers: [CatsService],
});
await app.listen(process.env.PORT ?? 3000);
```

Nest applies `@Module()` to a class it creates, named `AppModule`, so the object takes the same properties as the decorator, `imports` included, and an unknown property fails at startup the same way. `NestFactory.createApplicationContext()` and `NestFactory.createMicroservice()` accept it too.

Write the class yourself when the root module needs middleware (its `configure()` method) or lifecycle hooks of its own, when you want to refer to it, as in `app.select(AppModule)`, or when `nest generate` should register what it creates in it.

### Feature modules

In our example, `CatsController` and `CatsService` are closely related and serve the same application domain, so it makes sense to group them into a feature module. A feature module organizes the code for a specific feature, which keeps boundaries clear. This becomes more important as the application or team grows, and it aligns with the SOLID principles.

Next, we'll create a `CatsModule` that groups the controller and the service:

```typescript
@@filename(cats/cats.module)
import { Module } from '@nestjs/common';
import { CatsController } from './cats.controller.js';
import { CatsService } from './cats.service.js';

@Module({
  controllers: [CatsController],
  providers: [CatsService],
})
export class CatsModule {}
```

info Hint To create a module with the CLI, run `$ nest g module cats`.

Above, we defined `CatsModule` in the `cats.module.ts` file and moved everything related to it into the `cats` directory. The last step is to import this module into the root module (`AppModule`, defined in the `app.module.ts` file):

```typescript
@@filename(app.module)
import { Module } from '@nestjs/common';
import { CatsModule } from './cats/cats.module.js';

@Module({
  imports: [CatsModule],
})
export class AppModule {}
```

cats.controller.ts cats.module.ts cats.service.ts

app.module.ts main.ts

### Shared modules

In Nest, modules are singletons by default, so you can share the same instance of any provider between multiple modules.

Every module is automatically a shared module: once created, it can be reused by any other module. Suppose you want to share an instance of `CatsService` between several other modules. To do so, first export the `CatsService` provider by adding it to the module's `exports` array:

```typescript
@@filename(cats.module)
import { Module } from '@nestjs/common';
import { CatsController } from './cats.controller.js';
import { CatsService } from './cats.service.js';

@Module({
  controllers: [CatsController],
  providers: [CatsService],
  exports: [CatsService],
})
export class CatsModule {}
```

Any module that imports `CatsModule` now has access to `CatsService` and shares the same instance with every other module that imports it.

Registering `CatsService` directly in every module that needs it would also work, but each module would then get its own separate instance of the service. Multiple instances increase memory usage and can cause unexpected behavior, such as inconsistent state if the service holds internal state.

Encapsulating `CatsService` in a module such as `CatsModule` and exporting it ensures that every module importing `CatsModule` reuses the same instance. This reduces memory consumption and makes behavior more predictable, because shared state and resources are managed in one place. Sharing services efficiently across the application is one of the key benefits of modularity and dependency injection.

### Dependency injection

However, module classes themselves cannot be injected as providers due to circular dependencies.

### Global modules

Importing the same set of modules everywhere can become tedious. In Angular, `providers` are registered in the global scope and, once defined, are available everywhere. Nest, by contrast, encapsulates providers inside the module scope: you can't use a module's providers elsewhere without first importing the module that encapsulates them.

To make a set of providers available everywhere out of the box (e.g., helpers or database connections), make the module global with the `@Global()` decorator:

```typescript
import { Module, Global } from '@nestjs/common';
import { CatsController } from './cats.controller.js';
import { CatsService } from './cats.service.js';

@Global()
@Module({
  controllers: [CatsController],
  providers: [CatsService],
  exports: [CatsService],
})
export class CatsModule {}
```

The `@Global()` decorator makes the module global-scoped. Register global modules only once, typically in the root or core module. In the example above, the `CatsService` provider is available everywhere, and modules that inject it don't need to add `CatsModule` to their `imports` array.

info Hint Making everything global is not a recommended design practice. Global modules reduce boilerplate, but the `imports` array makes a module's API available to other modules in a controlled, explicit way. This keeps the application structure maintainable, shares only the parts of a module that others need, and avoids unnecessary coupling between unrelated parts of the application.

### Dynamic modules

info Hint The `forRoot()` method may return a dynamic module either synchronously or asynchronously (i.e., via a `Promise`).

The module exports only `FeatureFlagsService`, so the flags themselves stay an implementation detail of the module.

```typescript
@@filename(app.module)
import { Module } from '@nestjs/common';
import { FeatureFlagsModule } from './feature-flags/feature-flags.module.js';

@Module({
  imports: [
    FeatureFlagsModule.forRoot({
      newCheckout: true,
      betaDashboard: false,
    }),
  ],
})
export class AppModule {}
```

Only the module that imports `FeatureFlagsModule.forRoot()` can inject `FeatureFlagsService`. Calling `forRoot()` again in another module would create a second, separately configured instance. To share a single instance, configure the module once and re-export it. To re-export a dynamic module, list the module class in the `exports` array, without calling `forRoot()` again:

```typescript
@@filename(core.module)
import { Module } from '@nestjs/common';
import { FeatureFlagsModule } from '../feature-flags/feature-flags.module.js';

@Module({
  imports: [
    FeatureFlagsModule.forRoot({
      newCheckout: true,
      betaDashboard: false,
    }),
  ],
  exports: [FeatureFlagsModule],
})
export class CoreModule {}
```

Every module that imports `CoreModule` can now inject `FeatureFlagsService`, and all of them share the same flags.

Alternatively, to register a dynamic module in the global scope, set the `global` property to `true` in the object returned by `forRoot()`. `FeatureFlagsService` then becomes injectable everywhere, without importing any module:

```typescript
return {
  global: true,
  module: FeatureFlagsModule,
  providers: [{ provide: FEATURE_FLAGS, useValue: flags }],
};
```

warning Warning As mentioned above, making everything global is not a good design decision.

Options known only at runtime, such as values read by `ConfigService`, call for an asynchronous variant of `forRoot()`. The Dynamic modules chapter covers this and more.

info Hint To learn how to build highly customizable dynamic modules with `ConfigurableModuleBuilder`, see the Configurable module builder section.

## Controllers

[Source · nestjs/docs.nestjs.com](https://github.com/nestjs/docs.nestjs.com/blob/master/content/controllers.md)

Controllers are responsible for handling incoming requests and sending responses back to the client.

A controller's purpose is to handle specific requests for the application. The routing mechanism determines which controller handles each request. A controller often has multiple routes, and each route can perform a different action.

To create a basic controller, you use classes and decorators. Decorators associate classes with the required metadata, which Nest uses to build a routing map that connects requests to their corresponding controllers.

info Hint To create a CRUD controller with built-in validation, use the CLI's CRUD generator: `nest g resource [name]`.

### Routing

info Hint To create a controller using the CLI, run the `$ nest g controller [name]` command.

The `@Get()` HTTP request method decorator placed before the `findAll()` method tells Nest to create a handler for a specific endpoint. An endpoint is defined by the HTTP request method (GET in this case) and the route path. The route path of a handler combines the (optional) prefix declared for the controller and any path specified in the method's decorator. Since the example sets a prefix (`cats`) and no path in the method decorator, Nest maps `GET /cats` requests to this handler.

If the method decorator also specified a path, such as `@Get('breed')`, the resulting route would be `GET /cats/breed`.

When a `GET /cats` request arrives, Nest routes it to the user-defined `findAll()` method. The method name is arbitrary: you must declare a method to bind the route to, but Nest attaches no significance to its name.

With this built-in method, when a route handler returns a JavaScript object or array, it is automatically serialized to JSON. When it returns a JavaScript primitive type (e.g., string, number, boolean), Nest sends the value without attempting to serialize it. Response handling is therefore straightforward: return the value, and Nest takes care of the rest.

The response's status code is 200 by default, except for POST requests, which use 201. You can change this behavior by adding the @HttpCode(...) decorator at the handler level (see Status code).

You can use the library-specific (e.g., Express) response object, injected with the @Res() decorator in the route handler signature (e.g., findAll(@Res() response)). This approach lets you use the native response handling methods exposed by that object. For example, with Express, you can construct responses with code like response.status(200).send().

### Request object

Handlers often need access to the client's request details. Nest provides access to the request object of the underlying platform (Express by default). To access it, add the `@Req()` decorator to the handler's signature, which instructs Nest to inject it.

```typescript
@@filename(cats.controller)
import { Controller, Get, Req } from '@nestjs/common';
import type { Request } from 'express';

@Controller('cats')
export class CatsController {
  @Get()
  findAll(@Req() request: Request): string {
    return 'This action returns all cats';
  }
}
@@switch
import { Controller, Bind, Get, Req } from '@nestjs/common';

@Controller('cats')
export class CatsController {
  @Get()
  @Bind(Req())
  findAll(request) {
    return 'This action returns all cats';
  }
}
```

info Hint To take advantage of `express` typings (as in the `request: Request` parameter above), install the `@types/express` package.

The request object represents the HTTP request and has properties for the query string, route parameters, HTTP headers, and body (see the Express documentation). In most cases, you don't need to access these properties manually. Instead, use dedicated decorators such as `@Body()` or `@Query()`, which are available out of the box. The following table lists the provided decorators and the platform-specific objects they represent.

`@Body()`, `@Query()`, `@Param()`, and `@RawBody()` also accept an options object with `schema` and `pipes` properties. This lets you attach Standard Schema compatible schemas, such as those created with Zod, Valibot, or ArkType, directly to route parameters.

```typescript
@Post()
create(@Body({ schema: createCatSchema }) createCatDto: CreateCatDto) {
  return this.catsService.create(createCatDto);
}

@Get(':id')
findOne(@Param('id', { schema: z.coerce.number().int().positive() }) id: number) {
  return this.catsService.findOne(id);
}
```

On their own, these decorators only attach the schema as metadata. To validate against it, register the built-in `StandardSchemaValidationPipe` or a custom pipe that reads `metadata.schema`.

info Hint To learn how to create your own decorators, see the Custom route decorators chapter.

### Resources

Nest provides decorators for all standard HTTP methods: `@Get()`, `@Post()`, `@Put()`, `@Delete()`, `@Patch()`, `@Options()`, `@Head()`, and `@QueryMethod()`. The last one maps to the `QUERY` method; it is named `QueryMethod` to avoid a clash with the `@Query()` parameter decorator. In addition, `@All()` defines an endpoint that handles all of them.

### Route wildcards

Nest also supports pattern-based routes. For example, an asterisk (`*`) at the end of a path acts as a wildcard that matches any combination of characters. In the following example, the `findAll()` method is executed for any route that starts with `abcd/`, regardless of the number of characters that follow.

```typescript
@Get('abcd/*')
findAll() {
  return 'This route uses a wildcard';
}
```

The `'abcd/*'` route path matches `abcd/`, `abcd/123`, `abcd/abc`, and so on. In string-based paths, the hyphen (`-`) and the dot (`.`) are interpreted literally.

### Route conflicts and resolution order

Nest registers routes in declaration order. On order-sensitive adapters, such as the default Express adapter, a parametric route can therefore silently shadow a more specific one:

```typescript
@Controller('users')
export class UsersController {
  @Get(':id')
  findOne() {}

  @Get('me') // never reached: `:id` matches "me" first
  findMe() {}
}
```

This is easy to miss: the application boots without a warning, and the problem only surfaces at runtime, when a request is dispatched to the wrong handler. Pipes such as `ParseIntPipe` do not help here, because routing selects the handler *before* any pipe runs.

NestJS v12 adds two opt-in `NestApplicationOptions` properties that guard against this. Both default to the previous behavior, so existing applications are unaffected unless you set them.

`routeConflictPolicy` enables bootstrap-time diagnostics. For each kind of conflict, it takes a severity of `'off'` (the default), `'warn'`, or `'error'`:

```typescript
const app = await NestFactory.create(AppModule, {
  routeConflictPolicy: { duplicate: 'error', shadow: 'warn' },
});
```

duplicate Two routes share an identical method, path, host, and version.

shadow Two route patterns can match the same request (e.g., /users/me and /users/:id).

With `'error'`, all offending pairs are aggregated into a single `RouteConflictException`, thrown when the application initializes (in `app.init()`, or in `app.listen()` if you don't call `init()` explicitly). This way, you see every conflict at once rather than one per restart.

`routeResolutionStrategy` controls registration order. Setting it to `'specificity'` registers the most specific routes first (literal segments take precedence over parametric segments, which take precedence over wildcards), so the example above works regardless of declaration order:

```typescript
const app = await NestFactory.create(AppModule, {
  routeResolutionStrategy: 'specificity',
});
```

The default is `'declaration'`, which preserves the previous behavior.

info Hint Apart from the `duplicate` policy, these options only matter on adapters where registration order affects matching. `ExpressAdapter` is order-sensitive; `FastifyAdapter` and `NodeAdapter` are not, because their routers already rank routes by specificity. On those two adapters, `'specificity'` sorting has no effect and the `shadow` policy only reports routes that differ by their parameter names alone (such as `/users/:id` and `/users/:username`), while the `duplicate` policy is honored on all three adapters. The `RouteConflictPolicy`, `RouteConflictPolicyLevel`, and `RouteResolutionStrategy` types are exported from `@nestjs/common`.

### Status code

As mentioned, the default response status code is 200, except for POST requests, which default to 201. You can change this behavior with the `@HttpCode(...)` decorator at the handler level.

```typescript
@Post()
@HttpCode(204)
create() {
  return 'This action adds a new cat';
}
```

Often, the status code isn't static but depends on various factors. In that case, use a library-specific response object (injected with `@Res()`) or, in case of an error, throw an exception.

### Response headers

To set a custom response header, use either the `@Header()` decorator or a library-specific response object (and call `res.header()` directly).

```typescript
@Post()
@Header('Cache-Control', 'no-store')
create() {
  return 'This action adds a new cat';
}
```

### Redirection

To redirect a response to a specific URL, use either the `@Redirect()` decorator or a library-specific response object (and call `res.redirect()` directly).

`@Redirect()` takes two optional arguments, `url` and `statusCode`. If omitted, `statusCode` defaults to `302` (`Found`).

info Hint To determine the HTTP status code or the redirect URL dynamically, return an object that follows the `HttpRedirectResponse` interface (exported from `@nestjs/common`).

### Route parameters

info Hint Declare routes with parameters after any static paths, so that the parameterized path doesn't intercept traffic destined for the static one. See Route conflicts and resolution order for the options that detect this at bootstrap or resolve it for you.

The `@Param()` decorator decorates a method parameter (`params` in the example above), making the route parameters available as properties of that parameter inside the method. As the code shows, you access the `id` parameter as `params.id`. Alternatively, pass a specific parameter token to the decorator and reference the route parameter directly by name in the method body.

### Sub-domain routing

The `@Controller()` decorator can take a `host` option to require that the HTTP host of incoming requests matches a specific value.

warning Warning Since Fastify does not support nested routers, use the default Express adapter or the Node adapter if you rely on sub-domain routing.

Like a route `path`, the `host` option can use tokens to capture the dynamic value at that position in the host name, as the host parameter token in the `@Controller()` decorator below shows. You can access host parameters declared this way with the `@HostParam()` decorator, added to the method signature.

### State sharing

Developers coming from other programming languages may be surprised to learn that in Nest, nearly everything is shared across incoming requests. This includes resources such as the database connection pool, singleton services with global state, and more. Node.js doesn't follow the request/response multi-threaded stateless model, in which each request is handled by a separate thread. As a result, using singleton instances in Nest is fully safe.

That said, some edge cases may require request-based lifetimes for controllers, such as per-request caching in GraphQL applications, request tracking, or multi-tenancy. To learn how to control this, see Injection scopes.

## First steps

[Source · nestjs/docs.nestjs.com](https://github.com/nestjs/docs.nestjs.com/blob/master/content/first-steps.md)

This set of articles covers the core fundamentals of Nest. To introduce the essential building blocks of a Nest application, we'll build a basic CRUD application whose features cover a lot of ground at an introductory level.

### Language

Nest is written in TypeScript and runs on Node.js, and it supports both TypeScript and plain JavaScript. Because Nest relies on the latest language features, using it with plain JavaScript requires Babel.

Most examples in this documentation use TypeScript, but you can switch any code snippet to plain JavaScript syntax with the language toggle in the upper-right corner of the snippet.

### Prerequisites

Make sure that Node.js is installed on your operating system. Running a Nest application requires v20.19 or later (or v22.12+ on the 22.x line). The Nest CLI's generators (such as `nest new` and `nest generate`) require v22.22.3+, v24.15+, or v26+. We recommend the latest active LTS release, which satisfies both requirements.

### Setup

The CLI asks which module system to use: ESM (the default), which uses Vitest as the test runner, or CommonJS, which uses Jest. Pass `--type esm` or `--type cjs` to choose without being asked.

It also asks whether to set up NestJS Observe, the official observability platform for Nest. If you answer yes, the generated project includes the `@nestjs/observe` SDK, already wired into `AppModule` and `NestFactory.create()`. In an interactive terminal, the prompt defaults to yes; without one, such as in CI or a coding agent's shell, it is skipped and Observe is added, sending nothing until you link the project. Pass `--observe` or `--no-observe` to skip the prompt either way. See the Observability chapter for what Observe covers.

If you set up Observe, the CLI then offers to link the new project to it, once the dependencies are installed. Accepting prints a code to approve at observe.nestjs.com/link (signing up first if you don't have an account; the free plan needs no payment details), and the CLI then writes the app key and secret into `.env` and makes every `nest start` script (`start`, `start:dev`, and `start:debug`) load it. Requests, background jobs, errors, and distributed traces start reporting the next time you start the application. To link later, or when the CLI doesn't offer it (without a terminal, or with `--skip-install`), run `npx @nestjs/observe link` in the project directory - see Linking from the terminal.

It also asks which coding agents should get the official NestJS agent skills (all of them by default). See Coding agents.

To create the project in the current folder instead, from a script or a coding agent's shell, run:

Without a terminal, the CLI asks nothing and uses the defaults described above: ESM, Observe, and the agent skills for Codex, Cursor and Claude Code.

info Hint New projects are generated with TypeScript's strict mode enabled. To opt out, set `"strict": false` in the generated `tsconfig.json`.

The CLI creates a `project-name` directory, installs the dependencies, generates a few boilerplate files, and populates a `src/` directory with several core files.

app.controller.spec.ts app.controller.ts app.module.ts app.service.ts main.ts

The `main.ts` file contains an async function that bootstraps the application:

```typescript
@@filename(main)

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
@@switch
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
```

To create a Nest application instance, use `NestFactory` from `@nestjs/core`, which exposes a few methods for this purpose. The `create()` method returns an application object that implements the `INestApplication` interface. The methods of this object are described in the following chapters. In the `main.ts` example above, the application starts an HTTP listener and waits for inbound HTTP requests.

The project structure generated by the Nest CLI encourages the convention of keeping each module in its own dedicated directory.

### Platform

Nest is designed to be platform-agnostic. Platform independence lets you create reusable logical parts that can be used across several different types of applications. Nest can work with any Node.js HTTP framework once an adapter is created for it. Three HTTP platforms are supported out of the box: Express, Fastify, and the `node:http` module built into Node.js. Choose the one that best suits your needs (see HTTP adapters).

Each platform exposes its own application interface: `NestExpressApplication`, `NestFastifyApplication`, and `NestNodeApplication`, respectively.

Starting with v12.6, when you pass an adapter instance to the `NestFactory.create()` method, the type of the `app` object is inferred from it, so it exposes the methods that are available only on that platform. Without an adapter, Nest runs on Express, and the `app` object exposes the Express methods once you pass a type, as in the example below. You don't need to specify a type unless you want to access the underlying platform API.

```typescript
const app = await NestFactory.create<NestExpressApplication>(AppModule);
```

### Using the Node adapter

Starting with v12.3, we recommend running new applications on the Node adapter. It is not the default yet, so install the package:

```bash
$ npm i --save @nestjs/platform-node
```

Then pass a `NodeAdapter` instance to `NestFactory.create()` in the `main.ts` file:

```typescript
@@filename(main)
import { NestFactory } from '@nestjs/core';
import { NodeAdapter } from '@nestjs/platform-node';
import { AppModule } from './app.module.js';

async function bootstrap() {
  // A NestNodeApplication, inferred from the adapter
  const app = await NestFactory.create(AppModule, new NodeAdapter());
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
@@switch
import { NestFactory } from '@nestjs/core';
import { NodeAdapter } from '@nestjs/platform-node';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, new NodeAdapter());
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
```

Nothing else in the application changes: controllers, providers, and most Express middleware work as they are. See Node adapter for the few places where it differs from Express.

The end-to-end test that the CLI generated (`test/app.e2e-spec.ts`) creates its own application, which runs on Express unless you pass an adapter. Pass `new NodeAdapter()` to its `createNestApplication()` call as well, so that the test runs on the same adapter as the application.

### Running the application

Once the installation is complete, run the following command to start the application and listen for inbound HTTP requests:

```bash
$ npm run start
```

info Hint To speed up development builds, use the SWC builder by passing the `-b swc` flag to the `start` script: `npm run start -- -b swc`.

This command starts the HTTP server on the port defined in the src/main.ts file (3000, unless the PORT environment variable is set). Once the application is running, open your browser and navigate to  You should see the Hello World! message.

To watch your files for changes, start the application with the following command instead:

```bash
$ npm run start:dev
```

This command watches your files and, whenever they change, recompiles and restarts the server.

### Linting and formatting

The Nest CLI aims to scaffold a reliable development workflow that scales. For a fast default workflow, generated TypeScript projects come with a code linter and a formatter preinstalled: oxlint and Prettier, respectively.

info Hint Not sure how formatters and linters differ? See Prettier's comparison.

For headless environments where an IDE is not involved (continuous integration, Git hooks, etc.), the project includes ready-to-use `npm` scripts that run `oxlint` and `prettier`:

```bash
# Lint with oxlint
$ npm run lint

# Format with prettier
$ npm run format
```

### Coding agents

Projects generated by `nest new` are set up for coding agents such as Codex, Cursor and Claude Code. They include an `AGENTS.md` file, which tells agents about the project and points them to this documentation, and the official NestJS agent skills. These Agent Skills cover starting a project, adding features, authentication and authorization, data, testing and production, with the current APIs and the mistakes that still pass tests. An agent loads a skill on its own when the task matches it. Agents can also read this documentation as markdown: llms.txt indexes every chapter.

By default, `nest new` adds the skills to `.agents/skills` and `.claude/skills`, for Codex, Cursor and Claude Code. To choose the agents, pass `--skills` (for example, `--skills cursor` or `--skills claude,agents`), or pass `--skip-skills` to leave the skills out. See the `new` command's options.

When an agent runs `nest new`, nobody answers the prompts, so the project gets the defaults: NestJS Observe is set up but not linked, and sends nothing until it is. The CLI's output and the generated `AGENTS.md` ask the agent to tell you to run `npx @nestjs/observe link`, which links the project once you approve a code in the browser. Pass `--no-observe` to leave Observe out.

### Adding features

Sign-in, a database, background jobs, email, file storage and most other features come from first-party packages: install one with npm and import its module. Batteries included lists the package for each need, and the tutorials build complete applications with them, one step at a time.

## Interceptors

[Source · nestjs/docs.nestjs.com](https://github.com/nestjs/docs.nestjs.com/blob/master/content/interceptors.md)

An interceptor is a class annotated with the `@Injectable()` decorator that implements the `NestInterceptor` interface.

bind extra logic before or after method execution

transform the result returned from a function

transform the exception thrown from a function

extend the basic function behavior

completely override a function depending on specific conditions (e.g., for caching purposes)

### Basics

Each interceptor implements the `intercept()` method, which takes two arguments. The first is the `ExecutionContext` instance (exactly the same object as for guards). `ExecutionContext` extends `ArgumentsHost`, which we covered in the exception filters chapter. There, we saw that it's a wrapper around the arguments passed to the original handler, and that it contains different argument arrays depending on the type of application. See the exception filters chapter for more on this topic.

### Execution context

By extending `ArgumentsHost`, `ExecutionContext` adds several helper methods that provide additional details about the current execution process. These details help you build more generic interceptors that work across a broad set of controllers, methods, and execution contexts. See the execution context chapter to learn more about `ExecutionContext`.

### Call handler

The second argument is a `CallHandler`. The `CallHandler` interface exposes a `handle()` method, which you use to invoke the route handler method at some point in your interceptor. If you don't call `handle()` in your implementation of the `intercept()` method, the route handler method won't be executed at all.

This means that the `intercept()` method effectively wraps the request/response stream. As a result, you can implement custom logic both before and after the execution of the final route handler. Running code before the handler is straightforward: place it before the `handle()` call. To act on what happens afterward, use the `Observable` that `handle()` returns: you can apply RxJS operators to it to further manipulate the response. In Aspect Oriented Programming terminology, the invocation of the route handler (i.e., calling `handle()`) is called a Pointcut, indicating that it's the point at which our additional logic is inserted.

Consider, for example, an incoming `POST /cats` request. This request is destined for the `create()` handler defined inside `CatsController`. If an interceptor that doesn't call `handle()` is invoked anywhere along the way, the `create()` method won't be executed. Once `handle()` is called and the `Observable` it returns is subscribed to (Nest subscribes to the stream your `intercept()` method returns), the `create()` handler is triggered. As the handler's result flows through the stream, you can apply additional operations to it before the final result is returned to the caller.

### Aspect interception

info Hint `NestInterceptor&lt;T, R&gt;` is a generic interface in which `T` is the type of the values emitted by the `Observable` that `next.handle()` returns (the response stream), and `R` is the type of the values emitted by the `Observable` that `intercept()` returns.

warning Notice Interceptors, like controllers, providers, guards, and so on, can inject dependencies through their `constructor`.

Since `handle()` returns an RxJS `Observable`, you can choose from a wide range of operators to manipulate the stream. The example above uses the `tap()` operator, which calls our logging function when the stream emits the route handler's result, without otherwise interfering with the response cycle. Note that this function is not called if the route handler throws; to run logic in that case as well, pass an observer object with an `error` callback to `tap()`, or use the `finalize()` operator.

info Hint Timing a handler by hand, as above, is a minimal version of what an APM does. NestJS Observe records the same measurement for every controller, provider, and queue consumer, with no interceptor to write or bind. It also records the time each one spent on its own, with everything it awaited subtracted out. See the Observability chapter.

### Binding interceptors

To set up the interceptor, use the `@UseInterceptors()` decorator. Like pipes and guards, interceptors can be controller-scoped, method-scoped, or global-scoped.

```typescript
@@filename(cats.controller)
@UseInterceptors(LoggingInterceptor)
export class CatsController {}
```

info Hint The `@UseInterceptors()` decorator is imported from the `@nestjs/common` package.

Note that we passed the `LoggingInterceptor` class (instead of an instance), leaving responsibility for instantiation to the framework and enabling dependency injection. As with pipes, guards, and exception filters, you can also pass an in-place instance:

```typescript
@@filename(cats.controller)
@UseInterceptors(new LoggingInterceptor())
export class CatsController {}
```

The construction above attaches the interceptor to every handler declared by this controller. To restrict the interceptor to a single method, apply the decorator at the method level.

To set up a global interceptor, use the `useGlobalInterceptors()` method of the Nest application instance:

```typescript
const app = await NestFactory.create(AppModule);
app.useGlobalInterceptors(new LoggingInterceptor());
```

Global interceptors apply to every controller and every route handler in the application. However, a global interceptor registered outside of any module (with `useGlobalInterceptors()`, as in the example above) cannot inject dependencies, because the registration happens outside the context of any module. To solve this, register the interceptor directly from any module using the following construction:

```typescript
@@filename(app.module)
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';

@Module({
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
  ],
})
export class AppModule {}
```

info Hint When you use this approach to perform dependency injection for the interceptor, the interceptor is global regardless of the module in which you register it. We recommend registering it in the module where the interceptor (`LoggingInterceptor` in the example above) is defined. Also, `useClass` is not the only way to register a custom provider. See Custom providers to learn more.

### Response mapping

The stream returned by `handle()` contains the value returned from the route handler, so you can transform it with RxJS's `map()` operator.

warning Warning Response mapping doesn't work with the library-specific response strategy, i.e., when a route handler injects the response object with `@Res()` and sends the response itself. To combine the two, enable the `passthrough` option (see Library-specific approach).

Let's create a `TransformInterceptor` that modifies each response in a trivial way to demonstrate the process. It uses RxJS's `map()` operator to assign the response object to the `data` property of a newly created object, and returns the new object to the client.

info Hint The `intercept()` method can be synchronous or asynchronous. Declare it `async` if you need to await something before returning the stream.

With this interceptor bound, a `GET /cats` request whose route handler returns an empty array `[]` produces the following response:

```json
{
  "data": []
}
```

Interceptors are well suited to building reusable solutions for requirements that span the entire application. For example, imagine you need to replace every `null` response value with an empty string `''`. You can do this with one line of code, and bind the interceptor globally so that every registered handler uses it automatically.

### Stream overriding

Sometimes you may want to skip calling the handler entirely and return a different value instead. A typical example is a cache that improves response time. Let's look at a simple cache interceptor that returns its response from a cache. A realistic implementation would also need to consider factors such as TTL, cache invalidation, and cache size, which are beyond the scope of this discussion. The following basic example demonstrates the main concept.

Our `CacheInterceptor` has a hardcoded `isCached` variable and a hardcoded response `[]`. The key point is that it returns a new stream, created by RxJS's `of()` function, so the route handler won't be called at all. When someone calls an endpoint that uses `CacheInterceptor`, the response (a hardcoded, empty array) is returned immediately. To build a generic solution, use `Reflector` together with a custom decorator, as described in the guards chapter.

### More operators

If the route handler doesn't emit a result within 5 seconds, `timeout()` fails the stream with a `TimeoutError`, which the interceptor maps to a `RequestTimeoutException`. Unsubscribing from the handler's stream doesn't abort work the handler has already started (such as a pending database query), so add custom logic before throwing `RequestTimeoutException` if you need to release resources.

## Exception filters

[Source · nestjs/docs.nestjs.com](https://github.com/nestjs/docs.nestjs.com/blob/master/content/exception-filters.md)

Nest comes with a built-in exceptions layer that processes all unhandled exceptions raised while an incoming request or message is being handled. When your application code does not handle an exception, this layer catches it and automatically sends an appropriate, user-friendly response.

Out of the box, this is done by a built-in global exception filter, which handles exceptions of type `HttpException` (and its subclasses). When an exception is unrecognized (it is neither an `HttpException` nor a class that inherits from `HttpException`), the built-in exception filter generates the following default JSON response:

```json
{
  "statusCode": 500,
  "message": "Internal server error"
}
```

info Hint The global exception filter partially supports the `http-errors` library. A thrown error that carries `statusCode` and `message` properties in the shape that library produces is sent back with those values, instead of the default `InternalServerErrorException` response for unrecognized exceptions. Starting with NestJS v12.2, if the error's `expose` property is `false`, the response carries the standard reason phrase for its status code (for example, `Bad Gateway`) instead of the error's message. `http-errors` sets `expose` to `false` for status codes of 500 and above, so pass `expose: true` to `createError()` when the message of a 5xx error is meant for the client.

### Throwing standard exceptions

Nest provides a built-in `HttpException` class, exposed from the `@nestjs/common` package. For typical HTTP-based REST and GraphQL APIs, it's best practice to send standard HTTP response objects when certain error conditions occur.

For example, the `CatsController` has a `findAll()` method (a `GET` route handler). Let's assume that this route handler throws an exception. To demonstrate this, we'll hard-code it as follows:

```typescript
@@filename(cats.controller)
@Get()
async findAll() {
  throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
}
```

info Hint `HttpStatus` is a helper enum imported from the `@nestjs/common` package.

When the client calls this endpoint, the response looks like this:

```json
{
  "statusCode": 403,
  "message": "Forbidden"
}
```

The `response` argument defines the JSON response body. It can be a `string` or an `object`, as described below.

The `status` argument defines the HTTP status code.

`statusCode`: defaults to the HTTP status code provided in the `status` argument

`message`: a short description of the HTTP error based on the `status`

To override only the message portion of the JSON response body, supply a string in the `response` argument. To override the entire JSON response body, pass an object in the `response` argument. Nest serializes the object and returns it as the JSON response body.

The second constructor argument, `status`, should be a valid HTTP status code. Best practice is to use the `HttpStatus` enum imported from `@nestjs/common`.

An optional third constructor argument, `options`, can be used to provide an error cause. The `cause` object is not serialized into the response object, but it is useful for logging, as it provides information about the inner error that caused the `HttpException` to be thrown.

Here's an example that overrides the entire response body and provides an error cause:

```typescript
@@filename(cats.controller)
@Get()
async findAll() {
  try {
    await this.service.findAll();
  } catch (error) {
    throw new HttpException({
      status: HttpStatus.FORBIDDEN,
      error: 'This is a custom message',
    }, HttpStatus.FORBIDDEN, {
      cause: error
    });
  }
}
```

The response then looks like this:

```json
{
  "status": 403,
  "error": "This is a custom message"
}
```

### Exceptions logging

By default, the exception filter does not log built-in exceptions such as `HttpException` (and any exceptions that inherit from it). These exceptions are treated as part of the normal application flow, so they don't appear in the console. The same applies to `WsException` and `RpcException` in their respective contexts.

`HttpException` inherits from the `IntrinsicException` class, which is exported from the `@nestjs/common` package. The built-in exception filters never log instances of `IntrinsicException`, which is how they distinguish exceptions that are part of normal operation from those that are not.

To log these exceptions, create a custom exception filter, as described in the Exception filters section below.

### Tracking errors in production

An exception filter decides what the *client* sees. On its own, it does not tell you that a `TypeError` started firing in `OrdersService` twelve minutes ago, on 4% of checkouts, only for customers whose cart contains a discounted item. Nor does it tell you which line threw.

The usual approach is to log the stack trace and search for it later, which falls short: a stack trace in a log file points at compiled output (`/var/app/current/dist/orders/orders.service.js:35`), carries no source context, and does not tell you whether this is the first occurrence or the ten-thousandth.

The stack trace comes with source code. The frame is resolved through your source maps back to `src/orders/orders.service.ts:35`, and the surrounding lines are shown inline, so you can read the failing code in the error card without cloning anything.

Occurrences are grouped into defects. Errors with the same class and stack shape collapse into one fingerprinted group with a count, first-seen and last-seen timestamps, and the release that introduced it. "New since v2.4.1" is a fact you read off the page rather than infer.

The failure keeps its context. The trace it belonged to, the user who hit it, the logs written during that request, and the spans that ran before the throw are all attached, so you can see what the request was doing when it failed.

Because the error already carries its own code, you can hand it to a coding agent in one click: Copy agent prompt packages the error, the trimmed stack trace with source lines, the slow spans, and the surrounding logs into a self-contained prompt for Claude Code, Cursor, or any other tool that has your repository open.

### Custom exceptions

In most cases, you won't need to write custom exceptions and can use the built-in Nest HTTP exceptions described in the next section. If you do need custom exceptions, it's good practice to create your own exception hierarchy, in which your custom exceptions inherit from the base `HttpException` class. Nest then recognizes your exceptions and automatically takes care of the error responses. Let's implement such a custom exception:

```typescript
@@filename(forbidden.exception)
export class ForbiddenException extends HttpException {
  constructor() {
    super('Forbidden', HttpStatus.FORBIDDEN);
  }
}
```

Since `ForbiddenException` extends the base `HttpException`, it works with the built-in exception handler, so we can use it inside the `findAll()` method.

```typescript
@@filename(cats.controller)
@Get()
async findAll() {
  throw new ForbiddenException();
}
```

### Built-in HTTP exceptions

All the built-in exceptions can also provide an error `cause` and an error description through the `options` parameter:

```typescript
throw new BadRequestException('Something bad happened', {
  cause: new Error(),
  description: 'Some error description',
});
```

### Machine-readable error codes

The `status` and `message` of an exception describe an error well enough for humans, but they are awkward for clients to branch on. Several distinct failures, such as an invalid email and a weak password, can all surface as `400 Bad Request`, which forces the client to parse the human-readable message string to tell them apart.

info Hint Unlike `cause`, which is intended for logging and is never serialized, `errorCode` is part of the response body and is meant to be consumed by clients.

### Exception filters

The built-in exception filter handles many cases automatically, but you may want full control over the exceptions layer, e.g., to add logging or to use a different JSON schema based on dynamic factors. Exception filters are designed for exactly this purpose. They let you control the exact flow of execution and the content of the response sent back to the client.

Let's create an exception filter that catches exceptions that are instances of the `HttpException` class and implements custom response logic for them. To do this, we need access to the underlying platform `Request` and `Response` objects. We'll use the `Request` object to extract the original `url` and include it in the response, and the `Response` object to take direct control of the response that is sent, using the `response.json()` method.

info Hint All exception filters should implement the generic `ExceptionFilter` interface. This requires you to provide the `catch(exception: T, host: ArgumentsHost)` method with its indicated signature. `T` indicates the type of the exception.

The `@Catch(HttpException)` decorator binds the required metadata to the exception filter, telling Nest that this particular filter is looking for exceptions of type `HttpException` and nothing else. The `@Catch()` decorator accepts a single parameter or a comma-separated list, which lets you set up the filter for several types of exceptions at once.

### Arguments host

Let's look at the parameters of the `catch()` method. The `exception` parameter is the exception object currently being processed. The `host` parameter is an `ArgumentsHost` object, a utility that gives you access to the arguments passed to the original handler, whatever context it was invoked in. In the code sample above, we use its helper methods to obtain the `Request` and `Response` objects of the request in which the exception originated. `ArgumentsHost` is covered in full in the execution context chapter.

The reason for this level of abstraction is that `ArgumentsHost` works in every context: the HTTP server context used here, but also microservices and WebSockets. The execution context chapter shows how to reach the underlying arguments for any context through the same object, which lets you write a single exception filter that operates across all of them.

### Binding filters

Let's bind our new `HttpExceptionFilter` to the `create()` method of the `CatsController`.

info Hint The `@UseFilters()` decorator is imported from the `@nestjs/common` package.

Like the `@Catch()` decorator, `@UseFilters()` accepts a single filter instance or a comma-separated list of filter instances. Here, we created the `HttpExceptionFilter` instance in place. Alternatively, you can pass the class (instead of an instance), which leaves instantiation to the framework and enables dependency injection.

info Hint Prefer binding filters by class instead of by instance when possible. This reduces memory usage, since Nest can reuse instances of the same class across your entire module.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- nestjs/docs.nestjs.com contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
