# ASP.NET Core Cheat Sheet

**ASP.NET Core · .NET 8+ · 5080**

Use C# Minimal APIs, typed records, dependency injection, route groups, configuration and testing. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## ASP.NET Core commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. For HTTP checks, start your local server in another terminal. Adjust the port and path to your application. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://learn.microsoft.com/en-us/dotnet/core/tools/) · 33 commands

### Start a project

**Change** · Create an empty ASP.NET Core app using the installed SDK. Enter lab before running project commands.

```bash
dotnet new web -o lab
```

### SDK and application

**Check** · Compare host architecture, SDK path and installed runtime versions when a build works on only one machine.

```bash
dotnet --info
```

**Check** · Check whether the SDK selected by global.json is available locally.

```bash
dotnet --list-sdks
```

**Check** · Look for Microsoft.AspNetCore.App matching the target framework of a deployed application.

```bash
dotnet --list-runtimes
```

**Check** · Review available web templates before choosing between controllers and minimal endpoints.

```bash
dotnet new list web
```

**Change** · Resolve dependencies into the package cache and write the local assets file.

```bash
dotnet restore
```

**Change** · Compile using an existing restore. Run restore again after editing package references.

```bash
dotnet build --no-restore
```

**Change** · Build optimized binaries to expose configuration differences before publication.

```bash
dotnet build -c Release
```

**Change** · Launch on an explicit local port unless application code supplies its own URL.

```bash
dotnet run --no-launch-profile -- --urls http://127.0.0.1:5080
```

**Change** · Enable hot reload during development. Some signature changes require a full restart.

```bash
dotnet watch run
```

**Check** · Inspect direct package references and their resolved versions.

```bash
dotnet list package
```

**Check** · Locate indirect dependencies before changing a version selected by another package.

```bash
dotnet list package --include-transitive
```

**Check** · Query configured feeds for newer releases. Review breaking changes before upgrading.

```bash
dotnet list package --outdated
```

**Check** · Show referenced projects when diagnosing missing types across project boundaries.

```bash
dotnet list reference
```

**Change** · Run tests from a solution or test project. A plain web project may contain no tests.

```bash
dotnet test
```

**Change** · Restrict execution to matching test names when iterating on one endpoint.

```bash
dotnet test --filter FullyQualifiedName~Orders
```

**Change** · Save machine-readable test results for a CI artifact.

```bash
dotnet test --logger trx
```

**Change** · Check formatting against project settings without rewriting application source.

```bash
dotnet format --verify-no-changes
```

**Change** · Write deployable files into a dedicated directory. Check environment settings before copying to a host.

```bash
dotnet publish -c Release -o ./artifacts/publish
```

**Change** · Bundle the runtime for a Linux x64 host. This increases artifact size and requires republishing for runtime updates.

```bash
dotnet publish -c Release -r linux-x64 --self-contained true
```

**Change** · Register a development secrets ID on the project. The local secret store is for development only.

```bash
dotnet user-secrets init
```

**Check** · Check enabled package feeds when restore cannot find an expected internal package.

```bash
dotnet nuget list source
```

**Check** · Locate the package and HTTP caches before investigating disk pressure.

```bash
dotnet nuget locals all --list
```

**Check** · Identify tools pinned by a local manifest before relying on a global installation.

```bash
dotnet tool list --local
```

### Local HTTP checks

**Check** · Check response status and headers on a running local app. A 404 still confirms that the listener is responding.

```bash
curl -i http://127.0.0.1:5080/
```

**Check** · Print only the status for a lightweight smoke check. Add an explicit comparison before making it a release gate.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5080/
```

**Check** · Request the task collection as JSON. Adjust the path if a global prefix or blueprint mounts it elsewhere.

```bash
curl -i -H 'Accept: application/json' http://127.0.0.1:5080/tasks
```

**Check** · Check how the handler processes pagination. Quoting the URL keeps the shell from treating the ampersand as a background operator.

```bash
curl -i 'http://127.0.0.1:5080/tasks?page=2&limit=5'
```

**Check** · Inspect the fallback response. An API should return a useful status without exposing a development stack trace.

```bash
curl -i http://127.0.0.1:5080/no-such-route
```

**Check** · Send HEAD to inspect caching and content headers without downloading a body. A 405 indicates the method is unavailable.

```bash
curl -I http://127.0.0.1:5080/
```

### Run the three examples

**Change** · Map a health endpoint. The JSON response has ready set to true. See Working examples for file placement and prerequisites.

```bash
dotnet run --project Status
```

**Change** · Constrain a route value. The first URL returns id 7 and the second returns 404. See Working examples for file placement and prerequisites.

```bash
dotnet run --project Orders
```

**Change** · Add a correlation header. The response includes X-Trace and the body ok. See Working examples for file placement and prerequisites.

```bash
dotnet run --project Trace
```

## Working examples

Use .NET 8 or later. Open the extracted examples directory. Each subfolder contains an independent web project, including its project file. Run one at a time and stop it with Ctrl+C before starting another. For a new web project, replace its Program.cs with the chosen example.

### 1. Map a health endpoint

Run the app and open http://localhost:5080/health in a second terminal or browser. Returning a typed result lets ASP.NET Core serialize the object with the expected media type.

Save as Status/Program.cs and run dotnet run --project Status.

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/health", () => TypedResults.Ok(new { ready = true }));
app.Run("http://localhost:5080");
```

> **Expected result** · The JSON response has ready set to true.

### 2. Constrain a route value

Use a route constraint to select only positive integers. Compare /orders/7 with /orders/0 on localhost port 5080. A failed constraint skips the endpoint, which differs from a validation response.

Save as Orders/Program.cs and run dotnet run --project Orders.

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.MapGet("/orders/{id:int:min(1)}", (int id) => new { id });
app.Run("http://localhost:5080");
```

> **Expected result** · The first URL returns id 7 and the second returns 404.

### 3. Add a correlation header

Install middleware before mapping the endpoint. Write the response header before calling next so the response has not started. Inspect it with curl -i http://localhost:5080/ in a separate terminal.

Save as Trace/Program.cs and run dotnet run --project Trace.

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
app.Use(async (context, next) =>
{
    context.Response.Headers["X-Trace"] = context.TraceIdentifier;
    await next(context);
});
app.MapGet("/", () => "ok");
app.Run("http://localhost:5080");
```

> **Expected result** · The response includes X-Trace and the body ok.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `WebApplication` | Build the HTTP pipeline |
| `MapGroup` | Set a route prefix |
| `MapGet` | Handle reads |
| `MapPost` | Handle creation |
| `Results` | Create HTTP responses |
| `AddSingleton` | Share a service across requests |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files.

```bash
dotnet new web -n Tasks
cd Tasks
dotnet run --urls http://localhost:5080
```

### Starter file

Save the following in `Program.cs`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Use an empty web project. Dependencies registered before Build are available as handler parameters. A record that is not a service can bind to a JSON body. Keep type declarations below the top-level statements.

```csharp
using System.Collections.Concurrent;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<TaskStore>();
var app = builder.Build();
var group = app.MapGroup("/tasks");

group.MapGet("/", (TaskStore store) => store.All());
group.MapGet("/{id:int}", IResult (int id, TaskStore store) =>
    store.Find(id) is Todo row ? Results.Ok(row) : Results.NotFound());
group.MapPost("/", IResult (Draft input, TaskStore store) =>
{
    if (string.IsNullOrWhiteSpace(input.Title))
        return Results.BadRequest(new { error = "title required" });
    var task = store.Add(input.Title.Trim());
    return Results.Created($"/tasks/{task.Id}", task);
});
app.Run();

record Draft(string? Title);
record Todo(int Id, string Title, bool Done);
class TaskStore
{
    int next;
    readonly ConcurrentDictionary<int, Todo> rows = new();
    public IEnumerable<Todo> All() => rows.Values.OrderBy(t => t.Id);
    public Todo? Find(int id) => rows.TryGetValue(id, out var t) ? t : null;
    public Todo Add(string title)
    {
        var row = new Todo(Interlocked.Increment(ref next), title, false);
        rows[row.Id] = row;
        return row;
    }
}
public partial class Program { }
```

## Bind query values
Place this before app.Run(). Optional query values can use nullable types. Clamp the limit to avoid an unexpectedly large response.
```csharp
group.MapGet("/recent", (int? take, TaskStore store) =>
    store.All().OrderByDescending(t => t.Id)
         .Take(Math.Clamp(take ?? 10, 1, 100)));
```

## Read configuration
Use a double underscore for nested configuration in an environment variable. Read the configured value before creating endpoint handlers.
```bash
Tasks__PageSize=25 dotnet run --urls http://localhost:5080
```
```csharp
var size = builder.Configuration.GetValue<int>("Tasks:PageSize", 20);
```

## Add request timing
Insert the middleware before the endpoint mappings. The finally block logs duration even if the next delegate throws.
```csharp
app.Use(async (context, next) =>
{
    var timer = System.Diagnostics.Stopwatch.StartNew();
    try { await next(context); }
    finally {
        app.Logger.LogInformation("Elapsed {Ms} ms", timer.ElapsedMilliseconds);
    }
});
```

## Integration test
In a separate xUnit project reference Tasks.csproj and add Microsoft.AspNetCore.Mvc.Testing matching the runtime major version. The public partial Program declaration makes the application discoverable.
```csharp
using Microsoft.AspNetCore.Mvc.Testing;
using System.Net.Http.Json;
using Xunit;

public class ApiTests {
    [Fact]
    public async Task BlankTitleIsRejected() {
        using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();
        var r = await client.PostAsJsonAsync("/tasks", new {title = " "});
        Assert.Equal(System.Net.HttpStatusCode.BadRequest, r.StatusCode);
    }
}
```

## Exercise the HTTP contract

Start the server, then use a second POSIX shell. These requests target the starter before the extensions. Check the Location header on a successful POST. Follow that URL to read the new record.

### Create and read

```bash
url=http://localhost:5080/tasks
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
| A route returns 404 | Check the group prefix and the integer constraint on the parameter. |
| State vanishes between requests | Check service lifetime. A scoped store is recreated for each request. |

## Further reading

- [ASP.NET Core documentation](https://learn.microsoft.com/en-us/aspnet/core/tutorials/min-web-api)
- [Compare with Spring Boot](../spring-boot/)
- [Compare with NestJS](../nestjs/)


## Practice lab

### An endpoint returns a different status in production

Record the route, HTTP verb and selected endpoint in an integration test. Compare requests with missing input and an unknown path. Trace middleware ordering and model binding separately so the test distinguishes routing failures from validation failures.

## ASP.NET Core reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Web API

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/web-api/index.md)

### Create web APIs with ASP.NET Core

ASP.NET Core supports creating web APIs using controllers or using Minimal APIs. *Controllers* in a web API are classes that derive from &lt;xref:Microsoft.AspNetCore.Mvc.ControllerBase&gt;. Controllers are activated and disposed on a per request basis.

### ControllerBase class

Web API controllers should typically derive from &lt;xref:Microsoft.AspNetCore.Mvc.ControllerBase&gt; rather from &lt;xref:Microsoft.AspNetCore.Mvc.Controller&gt;. `Controller` derives from &lt;xref:Microsoft.AspNetCore.Mvc.ControllerBase&gt; and adds support for views, so it's for handling web pages, not web API requests. If the same controller must support views and web APIs, derive from `Controller`.

The following table contains examples of methods in `ControllerBase`.

For a list of all available methods and properties, see &lt;xref:Microsoft.AspNetCore.Mvc.ControllerBase&gt;.

### Attributes

Here are some more examples of attributes that are available.

For a list that includes the available attributes, see the &lt;xref:Microsoft.AspNetCore.Mvc&gt; namespace.

### ApiController attribute

Binding source parameter inference

Multipart/form-data request inference

Problem details for error status codes

### Attribute routing requirement

Actions are inaccessible via conventional routes defined by `UseEndpoints`, &lt;xref:Microsoft.AspNetCore.Builder.MvcApplicationBuilderExtensions.UseMvc*&gt;, or &lt;xref:Microsoft.AspNetCore.Builder.MvcApplicationBuilderExtensions.UseMvcWithDefaultRoute*&gt;.

### Automatic HTTP 400 responses

The `[ApiController]` attribute makes model validation errors automatically trigger an HTTP 400 response. Consequently, the following code is unnecessary in an action method:

```csharp
if (!ModelState.IsValid)
{
    return BadRequest(ModelState);
}
```

ASP.NET Core MVC uses the &lt;xref:Microsoft.AspNetCore.Mvc.Infrastructure.ModelStateInvalidFilter&gt; action filter to do the preceding check.

### Default BadRequest response

The default response type for an HTTP 400 response is &lt;xref:Microsoft.AspNetCore.Mvc.ValidationProblemDetails&gt;. The following response body is an example of the serialized type:

```json
{
  "type": "https://tools.ietf.org/html/rfc7231#section-6.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "traceId": "|7fb5e16a-4c8f23bbfc974667.",
  "errors": {
    "": [
      "A non-empty request body is required."
    ]
  }
}
```

Provides a machine-readable format for specifying errors in web API responses.

Complies with the RFC 7807 specification.

To make automatic and custom responses consistent, call the &lt;xref:Microsoft.AspNetCore.Mvc.ControllerBase.ValidationProblem*&gt; method instead of &lt;xref:Microsoft.AspNetCore.Mvc.ControllerBase.BadRequest*&gt;. `ValidationProblem` returns a &lt;xref:Microsoft.AspNetCore.Mvc.ValidationProblemDetails&gt; object as well as the automatic response.

### Log automatic 400 responses

To log automatic 400 responses, set the &lt;xref:Microsoft.AspNetCore.Mvc.ApiBehaviorOptions.InvalidModelStateResponseFactory&gt; delegate property to perform custom processing. By default, `InvalidModelStateResponseFactory` uses &lt;xref:Microsoft.AspNetCore.Mvc.Infrastructure.ProblemDetailsFactory&gt; to create an instance of &lt;xref:Microsoft.AspNetCore.Mvc.ValidationProblemDetails&gt;.

### Binding source parameter inference

Don't use `[FromRoute]` when values might contain `%2f` (that is `/`). `%2f` won't be unescaped to `/`. Use `[FromQuery]` if the value might contain `%2f`.

Without the `[ApiController]` attribute or binding source attributes like `[FromQuery]`, the ASP.NET Core runtime attempts to use the complex object model binder. The complex object model binder pulls data from value providers in a defined order.

`[FromServices]` is inferred for complex type parameters registered in the DI Container.

`[FromBody]` is inferred for complex type parameters not registered in the DI Container. An exception to the `[FromBody]` inference rule is any complex, built-in type with a special meaning, such as &lt;xref:Microsoft.AspNetCore.Http.IFormCollection&gt; and &lt;xref:System.Threading.CancellationToken&gt;. The binding source inference code ignores those special types.

`[FromForm]` is inferred for action parameters of type &lt;xref:Microsoft.AspNetCore.Http.IFormFile&gt; and &lt;xref:Microsoft.AspNetCore.Http.IFormFileCollection&gt;. It's not inferred for any simple or user-defined types.

`[FromRoute]` is inferred for any action parameter name matching a parameter in the route template. When more than one route matches an action parameter, any route value is considered `[FromRoute]`.

`[FromQuery]` is inferred for any other action parameters.

### FromBody inference notes

`[FromBody]` isn't inferred for simple types such as `string` or `int`. Therefore, the `[FromBody]` attribute should be used for simple types when that functionality is needed.

## Routing

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/fundamentals/routing.md)

### Routing in ASP.NET Core

By Ryan Nowak, Kirk Larkin, and Rick Anderson

Routing is responsible for matching incoming HTTP requests and dispatching those requests to the app's executable endpoints. Endpoints are the app's units of executable request-handling code. Endpoints are defined in the app and configured when the app starts. The endpoint matching process can extract values from the request's URL and provide those values for request processing. Using endpoint information from the app, routing is also able to generate URLs that map to endpoints.

Endpoint-enabled middleware such as Health Checks.

Delegates and lambdas registered with routing.

For controllers, see Routing to controller actions in ASP.NET Core.

For Razor Pages conventions, see Razor Pages route and app conventions in ASP.NET Core.

For Blazor routing and navigation guidance, which adds to or supersedes the guidance in this article, see ASP.NET Core Blazor routing and ASP.NET Core Blazor navigation.

### Routing basics

The request delegate executes.

`Hello World!` is written to the HTTP response.

If the request method is not `GET` or the root URL is not `/`, no route matches and an HTTP 404 is returned.

`UseRouting` adds route matching to the middleware pipeline. This middleware looks at the set of endpoints defined in the app, and selects the best match based on the request.

`UseEndpoints` adds endpoint execution to the middleware pipeline. It runs the delegate associated with the selected endpoint.

The call to `app.Use` registers a custom middleware that runs at the start of the pipeline.

The call to `UseRouting` configures the route matching middleware to run *after* the custom middleware.

The endpoint registered with `MapGet` runs at the end of the pipeline.

If the preceding example didn't include a call to `UseRouting`, the custom middleware would run *after* the route matching middleware.

Routes added directly to the &lt;xref:Microsoft.AspNetCore.Builder.WebApplication&gt; execute at the *end* of the pipeline.

### Endpoints

Selected, by matching the URL and HTTP method.

Executed, by running the delegate.

MapRazorPages for Razor Pages

Any URL path that begins with `/hello/` followed by a sequence of alphabetic characters. `:alpha` applies a route constraint that matches only alphabetic characters. Route constraints are explained later in this article.

Is bound to the `name` parameter.

Is captured and stored in &lt;xref:Microsoft.AspNetCore.Http.HttpRequest.RouteValues?displayProperty=nameWithType&gt;.

The authorization middleware can be used with routing.

Endpoints can be used to configure authorization behavior.

The &lt;xref:Microsoft.AspNetCore.Builder.HealthCheckEndpointRouteBuilderExtensions.MapHealthChecks*&gt; call adds a health check endpoint. Chaining &lt;xref:Microsoft.AspNetCore.Builder.AuthorizationEndpointConventionBuilderExtensions.RequireAuthorization*&gt; on to this call attaches an authorization policy to the endpoint.

Apply an authorization policy before &lt;xref:Microsoft.AspNetCore.Builder.EndpointRoutingApplicationBuilderExtensions.UseEndpoints*&gt; dispatches to the endpoint.

### Endpoint metadata

The metadata can be processed by routing-aware middleware.

The metadata can be of any.NET type.

### Routing concepts

The routing system builds on top of the middleware pipeline by adding the powerful endpoint concept. Endpoints represent units of the app's functionality that are distinct from each other in terms of routing, authorization, and any number of ASP.NET Core's systems.

## Validation

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/mvc/models/validation.md)

### Model state

Model state represents errors that come from two subsystems: model binding and model validation. Errors that originate from model binding are generally data conversion errors. For example, an "x" is entered in an integer field. Model validation occurs after model binding and reports errors where data doesn't conform to business rules. For example, a 0 is entered in a field that expects a rating between 1 and 5.

Web API controllers don't have to check `ModelState.IsValid` if they have the ApiController(xref:Microsoft.AspNetCore.Mvc.ApiControllerAttribute) attribute. In that case, an automatic HTTP 400 response containing error details is returned when model state is invalid.

### Rerun validation

You can also use &lt;xref:Microsoft.AspNetCore.Mvc.ControllerBase.TryValidateModel*&gt; to explicitly validate a child complex object. `TryValidateModel` validates the supplied object and attributes declared on its own properties; it does not evaluate validation attributes declared on the containing parent property (such as attributes on the parent `Movie.Genre` property itself). For example, consider a hypothetical complex `Genre` class (distinct from the sample app's `Genre` enum) with its own validation attributes. In a page model where the `Movie` property is bound under the `"Movie"` prefix, manually validate `Movie.Genre` using the full property prefix:

```csharp
ModelState.ClearValidationState("Movie.Genre");

if (!TryValidateModel(Movie.Genre, "Movie.Genre"))
{
    return Page();
}
```

### Validation attributes

Validation attributes let you specify validation rules for model properties. The following example from the sample app shows a model class that is annotated with validation attributes. The `[ClassicMovie]` attribute is a custom validation attribute and the others are built in. Not shown is `[ClassicMovieWithClientValidator]`, which shows an alternative way to implement a custom attribute.

### Built-in attributes

For a complete list of validation attributes, see the &lt;xref:System.ComponentModel.DataAnnotations?displayProperty=fullName&gt; namespace.

### Error messages

Validation attributes let you specify the error message to be displayed for invalid input. For example:

```csharp
[StringLength(8, ErrorMessage = "Name length can't be more than 8.")]
```

Internally, the attributes call &lt;xref:System.String.Format*?displayProperty=nameWithType&gt; with a placeholder for the field name and sometimes additional placeholders. For example:

```csharp
[StringLength(8, ErrorMessage = "{0} length must be between {2} and {1}.", MinimumLength = 6)]
```

When applied to a `Name` property, the error message created by the preceding code would be "Name length must be between 6 and 8.".

To find out which parameters are passed to `String.Format` for a particular attribute's error message, see the DataAnnotations source code.

### Use JSON property names in validation errors

For an example of the policy to use camel-casing, see `Program.cs` on GitHub.

The validation system treats non-nullable parameters or bound properties as if they had a `[Required(AllowEmptyStrings = true)]` attribute. By enabling `Nullable` contexts, MVC implicitly starts validating non-nullable properties or parameters as if they had been attributed with the `[Required(AllowEmptyStrings = true)]` attribute. Consider the following code:

```csharp
public class Person
{
    public string Name { get; set; }
}
```

This behavior can be disabled by configuring &lt;xref:Microsoft.AspNetCore.Mvc.MvcOptions.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes&gt; in `Program.cs`:

```csharp
builder.Services.AddControllers(
    options => options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true);
```

On the server, a required value is considered missing if the property is null. A non-nullable field is always valid, and the `[Required]` attribute's error message is never displayed.

Make the field nullable (for example, `decimal?` instead of `decimal`). Nullable\ value types are treated like standard nullable types.

A value is considered present only if input is entered for it. Therefore, client-side validation handles non-nullable types the same as nullable types.

Whitespace in a string field is considered valid input by the jQuery Validation required method. Server-side validation considers a required string field invalid if only whitespace is entered.

## Integration tests

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/test/integration-tests.md)

### Integration tests in ASP.NET Core

By Jos van der Til, Martin Costello, and Javier Calvarro Nelson.

Integration tests ensure that an app's components function correctly at a level that includes the app's supporting infrastructure, such as the database, file system, and network. ASP.NET Core supports integration tests using a unit test framework with a test web host and an in-memory test server.

The downloadable sample project is implemented using xUnit. If you choose MSTest or NUnit using the test framework selector above, the corresponding test patterns and syntax are demonstrated in the article's code examples.

Introduction to Razor Pages

Get started with Razor Pages

Razor Pages unit tests

For testing SPAs, we recommend a tool such as Playwright for.NET, which can automate a browser.

There's virtually no difference between the configuration for tests of Razor Pages apps and MVC apps. The only difference is in how the tests are named. In a Razor Pages app, tests of page endpoints are usually named after the page model class (for example, `IndexPageTests` to test component integration for the Index page). In an MVC app, tests are usually organized by controller classes and named after the controllers they test (for example, `HomeControllerTests` to test component integration for the Home controller).

### Test app prerequisites

Specify the Web SDK in the project file ().

In apps that use `xunit.runner.visualstudio` version 2.4.2 or later, the test project must reference the `Microsoft.NET.Test.Sdk` package.

Entity Framework Core is also used in the tests. See the project file in GitHub.

### SUT environment

If the SUT's environment isn't set, the environment defaults to `Development`.

### Basic tests with the default WebApplicationFactory

Test classes implement a *class fixture* interface (`IClassFixture`) to indicate the class contains tests and provide shared object instances across the tests in the class.

The following test class, `BasicTests`, uses the `WebApplicationFactory` to bootstrap the SUT and provide an &lt;xref:System.Net.Http.HttpClient&gt; to a test method, `Get_EndpointsReturnSuccessAndCorrectContentType`. The method verifies the response status code is successful (200-299) and the `Content-Type` header is `text/html; charset=utf-8` for several app pages.

By default, non-essential cookies aren't preserved across requests when the General Data Protection Regulation consent policy is enabled. To preserve non-essential cookies, such as those used by the TempData provider, mark them as essential in your tests.

### Customize WebApplicationFactory

Inherit from WebApplicationFactory and override &lt;xref:Microsoft.AspNetCore.Mvc.Testing.WebApplicationFactory1.ConfigureWebHost*&gt;. The &lt;xref:Microsoft.AspNetCore.Hosting.IWebHostBuilder&gt; allows the configuration of the service collection with IWebHostBuilder.ConfigureServices

Database seeding in the sample app is performed by the `InitializeDbForTests` method. The method is described in the Integration tests sample: Test app organization section.

The SUT's database context is registered in `Program.cs`. The test app's `builder.ConfigureServices` callback is executed *after* the app's `Program.cs` code is executed. To use a different database for the tests than the app's database, the app's database context must be replaced in `builder.ConfigureServices`.

The sample app finds the service descriptor for the database context and uses the descriptor to remove the service registration. The factory then adds a new `ApplicationDbContext` that uses an in-memory database for the tests..

Reference the `Microsoft.EntityFrameworkCore.SqlServer` NuGet package in the project file.

The sample app's client is configured to prevent the `HttpClient` from following redirects. As explained later in the Mock authentication section, this permits tests to check the result of the app's first response. The first response is a redirect in many of these tests with a `Location` header.

Make a request for the page.

Parse the antiforgery cookie and request validation token from the response.

Make the POST request with the antiforgery cookie and request validation token in place.

`GetDocumentAsync`: Receives the &lt;xref:System.Net.Http.HttpResponseMessage&gt; and returns an `IHtmlDocument`. `GetDocumentAsync` uses a factory that prepares a *virtual response* based on the original `HttpResponseMessage`.

Submit button of the form (`IHtmlElement`)

## Actions

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/mvc/controllers/actions.md)

### Handle requests with controllers in ASP.NET Core MVC

By Steve Smith and Scott Addie

Controllers, actions, and action results are a fundamental part of how developers build apps using ASP.NET Core MVC.

A controller is used to define and group a set of actions. An action (or *action method*) is a method on a controller which handles requests. Controllers logically group similar actions together. This aggregation of actions allows common sets of rules, such as routing, caching, and authorization, to be applied collectively. Requests are mapped to actions through routing. Controllers are activated and disposed on a per request basis.

Reside in the project's root-level *Controllers* folder.

The class name is suffixed with `Controller`.

The class inherits from a class whose name is suffixed with `Controller`.

The `[Controller]` attribute is applied to the class.

A controller class must not have an associated `[NonController]` attribute.

Controllers should follow the Explicit Dependencies Principle. There are a couple of approaches to implementing this principle. If multiple controller actions require the same service, consider using constructor injection to request those dependencies. If the service is needed by only a single action method, consider using Action Injection to request the dependency.

Within the Model-View-Controller pattern, a controller is responsible for the initial processing of the request and instantiation of the model. Generally, business decisions should be performed within the model.

The controller takes the result of the model's processing (if any) and returns either the proper view and its associated view data or the result of the API call. Learn more at Overview of ASP.NET Core MVC and Get started with ASP.NET Core MVC and Visual Studio.

The controller is a *UI-level* abstraction. Its responsibilities are to ensure request data is valid and to choose which view (or result for an API) should be returned. In well-factored apps, it doesn't directly include data access or business logic. Instead, the controller delegates to services handling these responsibilities.

### Defining Actions

Public methods on a controller, except those with the `[NonAction]` attribute, are actions. Parameters on actions are bound to request data and are validated using model binding. Model validation occurs for everything that's model-bound. The `ModelState.IsValid` property value indicates whether model binding and validation succeeded.

Action methods should contain logic for mapping a request to a business concern. Business concerns should typically be represented as services that the controller accesses through dependency injection. Actions then map the result of the business action to an application state.

Actions can return anything, but they frequently return an instance of `IActionResult` (or `Task` for async methods) that produces a response. The action method is responsible for choosing *what kind of response*. The action result *does the responding*.

### 1. Methods resulting in an empty response body

No `Content-Type` HTTP response header is included, since the response body lacks content to describe.

There are two result types within this category: Redirect and HTTP Status Code.

This type returns an HTTP status code. A couple of helper methods of this type are `BadRequest`, `NotFound`, and `Ok`. For example, `return BadRequest();` produces a 400 status code when executed. When methods such as `BadRequest`, `NotFound`, and `Ok` are overloaded, they no longer qualify as HTTP Status Code responders, since content negotiation is taking place.

This type returns a redirect to an action or destination (using `Redirect`, `LocalRedirect`, `RedirectToAction`, or `RedirectToRoute`). For example, `return RedirectToAction("Complete", new {id = 123});` redirects to `Complete`, passing an anonymous object.

The Redirect result type differs from the HTTP Status Code type primarily in the addition of a `Location` HTTP response header.

Most helper methods in this category include a `ContentType` property, allowing you to set the `Content-Type` response header to describe the response body.

There are two result types within this category: View and Formatted Response.

This type returns a view, which uses a model to render HTML. For example, `return View(customer);` passes a model to the view for data-binding.

This type returns JSON or a similar data exchange format to represent an object in a specific manner. For example, `return Json(customer);` serializes the provided object into JSON format.

Other common methods of this type include `File` and `PhysicalFile`. For example, `return PhysicalFile(customerFilePath, "text/xml");` returns &lt;xref:Microsoft.AspNetCore.Mvc.PhysicalFileResult&gt;.

This category is better known as Content Negotiation. Content negotiation applies whenever an action returns an &lt;xref:Microsoft.AspNetCore.Mvc.ObjectResult&gt; type or something other than an &lt;xref:Microsoft.AspNetCore.Mvc.IActionResult&gt; implementation. An action that returns a non-`IActionResult` implementation (for example, `object`) also returns a Formatted Response.

Some helper methods of this type include `BadRequest`, `CreatedAtRoute`, and `Ok`. Examples of these methods include `return BadRequest(modelState);`, `return CreatedAtRoute("routename", values, newobject);`, and `return Ok(value);`, respectively. Note that `BadRequest` and `Ok` perform content negotiation only when passed a value; without being passed a value, they instead serve as HTTP Status Code result types. The `CreatedAtRoute` method, on the other hand, always performs content negotiation since its overloads all require that a value be passed.

## Environments

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/fundamentals/environments.md)

### ASP.NET Core runtime environments

ASP.NET Core configures app behavior based on the runtime *environment*, which usually reflects where the app is running.

Apps usually run in the *Development* environment during local development and testing on a developer's machine with one set of configured behaviors. In contrast, they run in the *Production* environment when deployed to a server with a different set of configured behaviors. Any number of additional environments can be used, such as the *Staging* environment provided by the framework for staging an app prior to live deployment or other environments that developers create.

For Blazor environments guidance, which adds to or supersedes the guidance in this article, see ASP.NET Core Blazor environments.

### Environments

Bundling and minifying client-side resources, along with potentially serving them from a CDN.

Disabling diagnostic error pages and enabling friendly error pages.

Enabling production logging and monitoring. For example, logging is enabled for Azure Application Insights.

The last environment setting read by the app determines the app's environment. The app's environment can't be changed while the app is running.

### Logging

Output in the command shell of a running app at startup indicates the app's environment. In the following example, the app is running in the `Staging` environment:

```dotnetcli
info: Microsoft.Hosting.Lifetime[0]
      Hosting environment: Staging
```

### Environment variables that determine the runtime environment

For containerized apps and CI/CD pipelines, which environment variable to set depends on the app's host builder. Deployment doesn't change variable support or precedence for web apps. You can set both environment variables to the same value in your pipeline or container configuration to ensure stable environment behavior.

If the `DOTNET_ENVIRONMENT` and `ASPNETCORE_ENVIRONMENT` environment variables aren't set, the `Production` environment is the default environment.

On Windows and macOS, environment variable names aren't case-sensitive. Linux environment variables are case-sensitive.

### Control code execution by environment

Use &lt;xref:Microsoft.AspNetCore.Builder.WebApplicationBuilder.Environment?displayProperty=nameWithType&gt; or &lt;xref:Microsoft.AspNetCore.Builder.WebApplication.Environment?displayProperty=nameWithType&gt; to conditionally add services or middleware depending on the current environment.

Uses &lt;xref:Microsoft.AspNetCore.Builder.WebApplication.Environment?displayProperty=nameWithType&gt; to distinguish the environment.

Calls &lt;xref:Microsoft.AspNetCore.Builder.ExceptionHandlerExtensions.UseExceptionHandler*&gt;, which adds exception handler middleware to the request processing pipeline to handle exceptions.

Calls &lt;xref:Microsoft.AspNetCore.Builder.HstsBuilderExtensions.UseHsts*&gt;, which adds HSTS middleware to apply the `Strict-Transport-Security` header.

```csharp
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    app.UseHsts();
}
```

The preceding example checks the current environment for the request processing pipeline. To check the current environment while configuring services, use `builder.Environment` instead of `app.Environment`.

Within the app, the &lt;xref:Microsoft.Extensions.Hosting.IHostEnvironment&gt; provides general information about the app's hosting environment, and the &lt;xref:Microsoft.Extensions.Hosting.IHostEnvironment.EnvironmentName?displayProperty=nameWithType&gt; property indicates the app's current environment.

### Control rendered content

For Blazor Web Apps that require the environment to control client-side rendering, see Prerender ASP.NET Core Razor components.

### Set the environment in a command shell when the app is run (dotnet run)

Use the `-e|--environment` option to set the environment. In the following example, the `ASPNETCORE_ENVIRONMENT` environment variable is set to `Staging`:

```dotnetcli
dotnet run -e ASPNETCORE_ENVIRONMENT=Staging
```

The `-e|--environment` option requires.NET SDK 9.0.200 or later.

### Set the environment with the launch settings file (launchSettings.json)

Is only used on the local development machine.

Isn't deployed when the app is published.

May contain multiple profiles, each configuring a different environment.

Press Alt+Enter or select Properties after right-clicking the project in Solution Explorer. Select Debug &gt; General, followed by selecting the Open debug launch profiles UI link.

The preceding approaches open the Launch Profiles dialog where you can edit the environment variable settings in the `launchSettings.json` file. Changes made to project profiles may not take effect until the web server is restarted. Kestrel must be restarted before it can detect changes made to its environment.

Profiles can be selected in the Visual Studio UI next to the Start button (►).

When a solution contains multiple projects, only set the environment for the startup project.

Alternatively, use the `dotnet watch` or `dotnet run` command with the `-lp|--launch-profile` option set to the profile's name. *This approach only supports launch profiles based on the `Project` command.*

```dotnetcli
dotnet run -lp "https"
```

When using Visual Studio Code with the C# Dev Kit for Visual Studio Code (Getting Started with C# in VS Code), launch profiles are picked up from the app's `launchSettings.json` file.

The `.vscode/launch.json` file is only used by Visual Studio Code.

### Set the environment with an environment variable

It's often useful to set a specific environment for testing with an environment variable or platform setting. If the environment isn't set, it defaults to the `Production` environment, which disables most debugging features. The method for setting the environment depends on the operating system.

## Minimal apis

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/fundamentals/minimal-apis.md)

### Minimal APIs quick reference

This document provides a quick reference for Minimal APIs. For a guided introduction, see Tutorial: Create a Minimal API with ASP.NET Core.

### ASP.NET Core middleware

The following table lists some of the middleware frequently used with Minimal APIs.

### Routing

The &lt;xref:System.Delegate&gt; arguments passed to these methods are called *route handlers*.

### Validation support in Minimal APIs

For an overview of &lt;xref:Microsoft.Extensions.Validation?displayProperty=fullName&gt; validation, including how to register services for Minimal API projects, see Validation in ASP.NET Core.

Validations are defined using attributes in the &lt;xref:System.ComponentModel.DataAnnotations?displayProperty=fullName&gt; namespace.

When a parameter to a Minimal API endpoint is a class or record type, validation attributes are automatically applied. For example:

```csharp
public record Product(
    [Required] string Name, 
    [Range(1, 1000)] int Quantity);
```

Creating custom &lt;xref:System.ComponentModel.DataAnnotations.ValidationAttribute&gt; implementations.

Implementing the &lt;xref:System.ComponentModel.DataAnnotations.IValidatableObject&gt; interface for complex validation logic.

If validation fails, the runtime returns a `400 - Bad Request` response with details of the validation errors.

### Customize validation error responses using IProblemDetailsService

Customize error responses from Minimal API validation logic with an &lt;xref:Microsoft.AspNetCore.Http.IProblemDetailsService&gt; implementation. Register this service in the app's service collection to enable more consistent and user-specific error responses.

Implement &lt;xref:Microsoft.AspNetCore.Http.IProblemDetailsService&gt; or use the default implementation.

Register the service in the service container.

The validation system automatically uses the registered service to format validation error responses.

### Localizing validation messages

Validation error messages and the display names of validated parameters and properties are localized by &lt;xref:Microsoft.Extensions.Validation?displayProperty=fullName&gt;.

Register the standard ASP.NET Core localization services together with the validation pipeline in the `Program` file:

```csharp
builder.Services.AddLocalization(options => options.ResourcesPath = "Resources");
builder.Services.AddValidation();
```

By default, lookup keys are resolved against the resources of the type that declares the validated member. Top-level parameters on Minimal API endpoints don't have a containing type, so use `ValidationOptions.LocalizerProvider` to resolve messages for them from a shared resource file:

```csharp
builder.Services.AddValidation(options =>
{
    options.LocalizerProvider = (_, factory) => factory.Create(typeof(ValidationResources));
});
```

For the message lookup key conventions, custom message formatting, and loading messages from sources other than resource files, see Validation in ASP.NET Core.

### Responses

`IResult` based: Includes `Task`, `ValueTask`, and F# `Async`.

`T` (Any other type): Includes `Task`, `ValueTask`, and F# `Async&lt;'T&gt;`.

Return value | Behavior | Content-Type

### Return TypedResults

Returning `TypedResults` is preferred to returning &lt;xref:Microsoft.AspNetCore.Http.Results&gt;.

### Modifying Headers

Use the `HttpResponse` object to modify response headers:

```csharp
app.MapGet("/", (HttpContext context) => {
    // Set a custom header
    context.Response.Headers["X-Custom-Header"] = "CustomValue";

    // Set a known header
    context.Response.Headers.CacheControl = $"public,max-age=3600";

    return "Hello World";
});
```

### Customizing results

We recommend adding an extension method to &lt;xref:Microsoft.AspNetCore.Http.IResultExtensions?displayProperty=fullName&gt; to make these custom results more discoverable.

### Typed results

The &lt;xref:Microsoft.AspNetCore.Http.IResult&gt; interface can represent values returned from Minimal APIs that don't utilize the implicit support for JSON serializing the returned object to the HTTP response. The static Results class is used to create varying `IResult` objects that represent different types of responses. For example, setting the response status code or redirecting to another URL.

### ValidateScopes and ValidateOnBuild

When `ValidateOnBuild` is `true`, the DI container validates the service configuration at build time. If the service configuration is invalid, the build fails at app startup, rather than at runtime when the service is requested.

When `ValidateScopes` is `true`, the DI container validates that a scoped service isn't resolved from the root scope. Resolving a scoped service from the root scope can result in a memory leak because the service is retained in memory longer than the scope of the request.

`ValidateScopes` and `ValidateOnBuild` are false by default in non-Development modes for performance reasons.

### See also

Minimal APIs quick reference

Create responses in Minimal API applications

Filters in Minimal API apps

Authentication and authorization in Minimal APIs

Test Minimal API apps

Keyed service dependency injection container support

A look behind the scenes of Minimal API endpoints

Organizing ASP.NET Core Minimal APIs

Fluent validation discussion on GitHub

## Logging

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/fundamentals/logging/index.md)

### Logging providers

ASP.NET Core supports high performance, structured logging via the &lt;xref:Microsoft.Extensions.Logging.ILogger&gt; API to help you monitor app behavior and diagnose problems. Logs are written to different destinations by configuring *logging providers*. A set of logging providers are built into the framework, and there are many third-party providers available. Multiple providers can be enabled in an app.

Most logging providers write log messages to a data storage system. For example, the Azure Application Insights logging provider stores logs in Azure Application Insights. One provider, the `Console` provider, only displays log messages. The `Console` provider is useful when running an app locally for monitoring and debugging in real time.

Apps created from an ASP.NET Core web app project template call &lt;xref:Microsoft.AspNetCore.Builder.WebApplication.CreateBuilder*?displayProperty=nameWithType&gt; in the app's `Program` file, which adds the following default logging providers:

```csharp
var builder = WebApplication.CreateBuilder(args);
```

To override the default logging providers, call &lt;xref:Microsoft.Extensions.Logging.LoggingBuilderExtensions.ClearProviders*&gt; on &lt;xref:Microsoft.AspNetCore.Builder.WebApplicationBuilder.Logging?displayProperty=nameWithType&gt; and use logging provider extension methods to add logging providers. The following example only sets up the `Console` logging provider:

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Logging.ClearProviders();
builder.Logging.AddConsole();
```

Alternatively, the preceding code can be written as follows with &lt;xref:Microsoft.Extensions.Logging.ILoggingBuilder&gt; of &lt;xref:Microsoft.AspNetCore.Hosting.WebHostBuilderExtensions.ConfigureLogging*&gt;:

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Host.ConfigureLogging(logging =>
{
    logging.ClearProviders();
    logging.AddConsole();
});
```

Additional providers are covered in the Built-in logging providers and Third-party logging providers sections.

### Logging output

In the Debug output window when debugging.

In the ASP.NET Core Web Server window.

In the command shell when the app is run with the `dotnet run` command.

.NET in general and ASP.NET Core use the same logging API and providers. More information can be found in Logging in C# and.NET, which covers general logging scenarios for C# and.NET. This article focuses on ASP.NET Core app logging.

### Create log messages

To create log messages, use an &lt;xref:Microsoft.Extensions.Logging.ILogger1&gt; object from dependency injection (DI).

Create an &lt;xref:Microsoft.Extensions.Logging.ILogger&gt; that specifies a log *category* based on the fully qualified name of the type. The log category is a string that is associated with each log, which is useful for identifying, sorting, and filtering log messages. More information on log categories is provided later in this article.

Calls &lt;xref:Microsoft.Extensions.Logging.LoggerExtensions.LogInformation*&gt; to log at the &lt;xref:Microsoft.Extensions.Logging.LogLevel.Information&gt; level. The log *level* indicates the severity of the logged event. More information on log levels is provided later in this article.

In the following counter page (`Counter` Razor component) in a Blazor app, an `ILogger` is injected with the `@inject` directive. The logger instance (`Logger`) is used to log information when the `IncrementCount` method is called.

The log category is `BlazorSample.Components.Pages.Counter`, and the log level (severity) is `Information`. The message is `Someone incremented the counter!`.

In the following Razor Pages privacy page class file, an `ILogger` is injected into the class's constructor to log when the page is visited. Note in this example that the message is a *template* that takes the current UTC date and time (`DateTime.UtcNow`) and writes it into the log message. Log message templates are covered in the Log message template section later in this article.

```csharp
public class PrivacyModel(ILogger<PrivacyModel> logger) : PageModel
{
    public void OnGet() => logger.LogInformation("Privacy page visited at {DT}", 
        DateTime.UtcNow);
}
```

### Log message template

The log message template can contain placeholders for provided arguments. Use names for the placeholders, not numbers.

```csharp
Logger.LogInformation(LogEvent.GetItem, "Getting item {Id}", id);
```

The *order of the parameters*, not their placeholder names, determines which parameters are used to provide placeholder values in log messages. In the following code, the parameter names are out of sequence in the placeholders of the message template:

```csharp
var apples = 1;
var pears = 2;
var bananas = 3;

Logger.LogInformation("{Pears}, {Bananas}, {Apples}", apples, pears, bananas);
```

However, the parameters are assigned to the placeholders in the order: `apples`, `pears`, `bananas`. The log message reflects the *order of the parameters*:

```text
1, 2, 3
```

This approach allows logging providers to implement semantic or structured logging. The arguments themselves are passed to the logging system, not just the formatted message template. This enables logging providers to store the parameter values as fields. For example, consider the following logger method:

```csharp
Logger.LogInformation("Getting item {Id} at {RequestTime}", id, DateTime.Now);
```

Each Azure Table entity can have `ID` and `RequestTime` properties.

Tables with properties simplify queries on logged data. For example, a query can find all logs within a particular `RequestTime` range without having to parse the time out of the text message.

### Configure logging

When an &lt;xref:Microsoft.Extensions.Logging.ILogger&gt; object is created, a *category* is specified. That category is included with each log message created by that instance of the logger.

The log level determines the level of detail for log messages at a default level for the app as a whole and for specific app assemblies. The log level can be set by any of the configuration providers.

### App settings

The `"Default"` and `"Microsoft.AspNetCore"` categories are specified.

The `"Microsoft.AspNetCore"` category applies to all categories that start with `"Microsoft.AspNetCore"`. For example, this setting applies to the `"Microsoft.AspNetCore.Routing.EndpointMiddleware"` category.

The `"Microsoft.AspNetCore"` category logs at log level `Warning` and higher (more severe).

## Error handling

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/fundamentals/error-handling.md)

### Handle errors in ASP.NET Core

For Blazor error handling guidance, which adds to or supersedes the guidance in this article, see Handle errors in ASP.NET Core Blazor apps.

### Exception handler page

Catches and logs unhandled exceptions.

Re-executes the request in an alternate pipeline using the path indicated. The request isn't re-executed if the response has started. The template-generated code re-executes the request using the `/Error` path.

If the alternate pipeline throws an exception of its own, exception handling middleware rethrows the original exception.

Middlewares need to handle reentrancy with the same request. This normally means either cleaning up their state after calling `_next` or caching their processing on the `HttpContext` to avoid redoing it. When dealing with the request body, this either means buffering or caching the results like the Form reader.

For the &lt;xref:Microsoft.AspNetCore.Builder.ExceptionHandlerExtensions.UseExceptionHandler(Microsoft.AspNetCore.Builder.IApplicationBuilder,System.String)&gt; overload that is used in templates, only the request path is modified, and the route data is cleared. Request data such as headers, method, and items are all reused as-is.

Scoped services remain the same.

The Razor Pages app template provides an Error page (`.cshtml`) and &lt;xref:Microsoft.AspNetCore.Mvc.RazorPages.PageModel&gt; class (`ErrorModel`) in the *Pages* folder. For an MVC app, the project template includes an `Error` action method and an Error view for the Home controller.

The exception handling middleware re-executes the request using the *original* HTTP method. If an error handler endpoint is restricted to a specific set of HTTP methods, it runs only for those HTTP methods. For example, an MVC controller action that uses the `[HttpGet]` attribute runs only for GET requests. To ensure that *all* requests reach the custom error handling page, don't restrict them to a specific set of HTTP methods.

For Razor Pages, create multiple handler methods. For example, use `OnGet` to handle GET exceptions and use `OnPost` to handle POST exceptions.

For MVC, apply HTTP verb attributes to multiple actions. For example, use `[HttpGet]` to handle GET exceptions and use `[HttpPost]` to handle POST exceptions.

To allow unauthenticated users to view the custom error handling page, ensure that it supports anonymous access.

### Access the exception and original routing details

Use &lt;xref:Microsoft.AspNetCore.Diagnostics.IExceptionHandlerPathFeature&gt; or &lt;xref:Microsoft.AspNetCore.Diagnostics.IExceptionHandlerFeature&gt; to access the exception, the original request path, and endpoint metadata in an error handler.

The exception handling middleware clears the original endpoint and route data from &lt;xref:Microsoft.AspNetCore.Http.HttpContext&gt; so error-handling endpoints don't execute filters or route constraints from the failed endpoint. As a result, calling `HttpContext.GetEndpoint` or `HttpContext.GetRouteData` directly does not return the original endpoint or route values that triggered the exception. To inspect the original endpoint or route values that caused the exception, retrieve them from the exception feature:

```csharp
var exceptionFeature = HttpContext.Features.Get<IExceptionHandlerFeature>();
var originalEndpoint = exceptionFeature?.Endpoint;
var routeValues = exceptionFeature?.RouteValues;
```

Do not serve sensitive error information to clients. Serving errors is a security risk.

### Exception handler lambda

An alternative to a custom exception handler page is to provide a lambda to &lt;xref:Microsoft.AspNetCore.Builder.ExceptionHandlerExtensions.UseExceptionHandler*&gt;. Using a lambda allows access to the error before returning the response.

### IExceptionHandler

IExceptionHandler is an interface that gives the developer a callback for handling known exceptions in a central location. The interface contains a single method, `TryHandleAsync`, which receives an `HttpContext` and an `Exception` parameter.

`IExceptionHandler` implementations are registered by calling `IServiceCollection.AddExceptionHandler`. The lifetime of an `IExceptionHandler` instance is singleton. Multiple implementations can be added, and they're called in the order registered.

Registering an `IExceptionHandler` implementation isn't sufficient on its own. Registered handlers are invoked by the exception handling middleware, so the app must also add that middleware by calling &lt;xref:Microsoft.AspNetCore.Builder.ExceptionHandlerExtensions.UseExceptionHandler*&gt;. If `UseExceptionHandler` isn't called, the registered `IExceptionHandler` implementations are never called.

Exception handling middleware iterates through registered exception handlers in order until one returns `true` from `TryHandleAsync`, indicating that the exception has been handled. If an exception handler handles an exception, it can return `true` to stop processing. If an exception isn't handled by any exception handler, then control falls back to the default behavior and options from the middleware.

The emission of diagnostics, such as logs and metrics for handled exceptions (when `TryHandleAsync` returns `true`), is suppressed by default. To change the default behavior, set `SuppressDiagnosticsCallback`.

### Configure UseExceptionHandler when using IExceptionHandler

Specify an error path: `app.UseExceptionHandler("/Error");`

Enable problem details: call `builder.Services.AddProblemDetails();` and then `app.UseExceptionHandler();`

Supply a fallback handler: `app.UseExceptionHandler(exceptionHandlerApp =&gt; {... });`

The `IExceptionHandler` implementations still run first in all of these cases. The configured path, problem details response, or fallback handler is used only when every `TryHandleAsync` returns `false`.

## Middleware

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/fundamentals/middleware/index.md)

### ASP.NET Core middleware

Chooses whether to pass the request to the next middleware in the pipeline.

Can perform work before and after the next middleware in the pipeline.

Request delegates are used to build the request pipeline. The request delegates handle each HTTP request.

Configure request delegates by using the &lt;xref:Microsoft.AspNetCore.Builder.RunExtensions.Run*&gt;, &lt;xref:Microsoft.AspNetCore.Builder.MapExtensions.Map*&gt;, and &lt;xref:Microsoft.AspNetCore.Builder.UseExtensions.Use*&gt; extension methods. You can specify an individual request delegate inline as an anonymous method (called inline middleware) or define it in a reusable class. These inline anonymous methods or reusable classes are called *middleware* or *middleware components*. Each middleware in the request pipeline is responsible for invoking the next middleware in the pipeline or short-circuiting the pipeline. When a middleware short-circuits, it's called a *terminal middleware* because it prevents further middleware from processing the request.

### Role of middleware by app type

Server-side Blazor, Razor Pages, and MVC process browser requests on the server with middleware. The guidance in this article applies to these types of apps.

Standalone Blazor WebAssembly apps run entirely on the client and don't process requests with a middleware pipeline. The guidance in this article doesn't apply to standalone Blazor WebAssembly apps.

### Create a middleware pipeline with WebApplication

Each delegate can perform operations before and after the next delegate. Exception-handling delegates should be called early in the pipeline, so they can catch exceptions that occur in later stages of the pipeline.

To experiment locally with the code examples in this section, create an ASP.NET Core app using the ASP.NET Core Empty project template. If using the.NET CLI, the template short name is `web` (`dotnet new web`).

The simplest ASP.NET Core app calls &lt;xref:Microsoft.AspNetCore.Builder.RunExtensions.Run*&gt; to set up a single terminal middleware as an anonymous function request delegate to handle requests without a request pipeline.

The call to &lt;xref:Microsoft.AspNetCore.Builder.WebApplication.Run*?displayProperty=nameWithType&gt; at the end of the code block runs the app and blocks the calling thread until host shutdown.

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.Run(async context =>
{
    await context.Response.WriteAsync("Hello world!");
});

app.Run();
```

Chain multiple request delegates together with &lt;xref:Microsoft.AspNetCore.Builder.UseExtensions.Use*&gt;. The `next` parameter represents the next delegate in the pipeline. You can typically perform actions both before and after the `next` delegate.

Where work can be performed that can write to the response (`context.Response`, &lt;xref:Microsoft.AspNetCore.Http.HttpResponse&gt;).

Where work can be performed that doesn't write to the response after the `next` parameter is invoked.

A final &lt;xref:Microsoft.AspNetCore.Builder.UseExtensions.Use*&gt; call, which never executes because it follows the &lt;xref:Microsoft.AspNetCore.Builder.RunExtensions.Run*&gt; terminal request delegate.

A call to &lt;xref:Microsoft.AspNetCore.Builder.WebApplication.Run*?displayProperty=nameWithType&gt; at the end of the code block to run the app and block the calling thread until host shutdown.

Short-circuiting* the request pipeline is often desirable because it avoids unnecessary work. For example, static file middleware can act as a *terminal middleware* by processing a request for a static file and short-circuiting the rest of the pipeline. Middleware added to the pipeline before the terminal middleware still processes code after their `next.Invoke` statements. If you don't plan to call `next.Invoke` because your goal is to terminate the pipeline, use a `Run` delegate instead of calling the &lt;xref:Microsoft.AspNetCore.Builder.UseExtensions.Use*&gt; extension method.

Cause a protocol violation, such as writing more bytes to the response than the stated response's content length (`Content-Length` header value).

Corrupt the body format, such as writing an HTML footer to a CSS file.

To determine if the response has started, check the value of &lt;xref:Microsoft.AspNetCore.Http.HttpResponse.HasStarted&gt;.

### Run delegate

A &lt;xref:Microsoft.AspNetCore.Builder.RunExtensions.Run*&gt; delegate doesn't receive a `next` parameter. The first `Run` delegate always terminates the pipeline. `Run` is also a convention, and some middleware might expose `Run` methods that execute at the end of the pipeline.

Any &lt;xref:Microsoft.AspNetCore.Builder.UseExtensions.Use*&gt; or &lt;xref:Microsoft.AspNetCore.Builder.RunExtensions.Run*&gt; delegates after the first &lt;xref:Microsoft.AspNetCore.Builder.RunExtensions.Run*&gt; delegate aren't called.

### Branch the middleware pipeline

The following table shows the requests and responses using the preceding code.

When &lt;xref:Microsoft.AspNetCore.Builder.MapExtensions.Map*&gt; is used, the matched path segments are removed from &lt;xref:Microsoft.AspNetCore.Http.HttpRequest.Path?displayProperty=nameWithType&gt; and appended to &lt;xref:Microsoft.AspNetCore.Http.HttpRequest.PathBase?displayProperty=nameWithType&gt; for each request.

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.Map("/map1/segment1", HandleMultipleSegments);

app.Run(async context =>
{
    await context.Response.WriteAsync("Hello from the non-Map delegate.");
});

app.Run();

private static void HandleMultipleSegments(IApplicationBuilder app)
{
    app.Run(async context =>
    {
        await context.Response.WriteAsync("Processing '/map1/segment1'");
    });
}
```

## Configuration · Configuration

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/fundamentals/configuration/index.md)

### Configuration in ASP.NET Core

Settings files, such as `appsettings.json`

Environment variables, including Azure App configuration

Custom providers, installed or created

For additional Blazor configuration guidance, which adds to or supersedes the guidance here, see ASP.NET Core Blazor configuration.

Launch settings files (`launch.json`/`launchSettings.json`), which are tooling configuration files for the `Development` environment. For more information, see ASP.NET Core runtime environments. Some details on launch settings are covered by this article in the Launch settings override environment variable settings section.

`web.config`, which is a server configuration file for Internet Information Services (IIS).

Examples in this article use *primary constructors*, available in C# 12 (.NET 8) or later.

### Service manager working directory configuration

Service managers, such as macOS `launchd` and Linux `systemd`, can set the app's working directory to a location outside of the directory that contains the app's configuration files. For example, a service manager on a Unix system might set the working directory to the system's root directory (`/`).

If the host uses a working directory broader than the app's directory as its content root, the file system watcher for configuration providers using reload-on-change behavior, where configuration is automatically reloaded when configuration files update, might monitor an excessively large portion of the file system. This can lead to unintended side effects, including permission errors when accessing files outside the app's directory and unnecessary performance overhead due to the volume of observed files. To avoid these issues, configure the service manager to use the directory containing the app and its configuration files as its working directory, or explicitly set that directory as the host's content root.

### Read configuration values

Configuration is typically read by resolving the &lt;xref:Microsoft.Extensions.Configuration.IConfiguration&gt; service (&lt;xref:Microsoft.Extensions.Configuration?displayProperty=fullName&gt; namespace) and using the key of configuration key-value pairs to obtain a configuration value.

The following Razor component code shows how a configuration value, a technical contact email address, is obtained from configuration by the key `TechnicalContactEmail`.

### App and host configuration

ASP.NET Core apps configure and launch a *host*. The host is responsible for app startup and lifetime management. Host configuration key-value pairs are included in the app's configuration. Although you can perform some app configuration with host configuration providers, we only recommend performing configuration that's necessary for the host in host configuration.

App configuration is the highest priority. For more information on how the configuration providers are used when the host is built and how configuration sources affect host configuration, see ASP.NET Core fundamentals overview.

### Default app configuration sources

Command-line arguments using the Command-line Configuration Provider.

Environment variables *not* prefixed by `ASPNETCORE_` or `DOTNET_` using the Environment Variables Configuration Provider.

User secrets when the app runs in the `Development` environment using the File Configuration Provider.

General app settings file configuration via `appsettings.json` using the JSON Configuration Provider.

We don't recommend calling &lt;xref:Microsoft.AspNetCore.Builder.WebApplication.CreateBuilder*&gt; more than once solely for the purpose of obtaining configuration values at runtime. We recommend using a &lt;xref:Microsoft.Extensions.Configuration.ConfigurationManager&gt; (for example: `builder.Configuration`, &lt;xref:Microsoft.AspNetCore.Builder.WebApplicationBuilder.Configuration?displayProperty=nameWithType&gt;) or using a &lt;xref:Microsoft.Extensions.Configuration.ConfigurationBuilder&gt; from the appropriate configuration source.

To permit command-line arguments to control settings such as the environment name, which is important for determining which environment-based app settings file to load, the Command-line Configuration Provider is used twice as a configuration source, at the start and end of configuration. Because the provider is used at the end, it has the highest priority.

When a configuration value is set in host and app configuration, the app configuration is used.

### Default host configuration sources

`DOTNET_`-prefixed environment variables using the Environment Variables Configuration Provider.

`ASPNETCORE_`-prefixed environment variables using the Environment Variables Configuration Provider.

Generic Host: Recommended for ASP.NET Core apps targeting.NET 6 or later that adopt the minimal hosting model.

Web Host: Required for ASP.NET Core apps that target releases prior to.NET 6 and only maintained by the framework for backward compatibility in.NET 6 or later.

### Host variables

Variables read by app and library code from &lt;xref:Microsoft.Extensions.Hosting.HostBuilderContext.Configuration?displayProperty=nameWithType&gt; in &lt;xref:Microsoft.Extensions.Hosting.IHostBuilder.ConfigureAppConfiguration*?displayProperty=nameWithType&gt; callbacks.

Other host settings are read from app configuration instead of host configuration.

## Dependency injection

[Source · dotnet/AspNetCore.Docs](https://github.com/dotnet/AspNetCore.Docs/blob/main/aspnetcore/fundamentals/dependency-injection.md)

### Dependency injection in ASP.NET Core

By Kirk Larkin, Steve Smith, and Brandon Dahler

ASP.NET Core supports the dependency injection (DI) software design pattern, which is a technique for achieving Inversion of Control (IoC) between classes and their dependencies.

ASP.NET Core Blazor dependency injection

Dependency injection into controllers in ASP.NET Core

Use DI services to configure options

Code examples in this article are based on Blazor.

When using the sample code in this article in a local Blazor Web App for demonstration purposes, adopt an interactive render mode.

### Overview of dependency injection

A *dependency* is an object that another object depends on. Consider the following `MyDependency` class with a `WriteMessage` method:

```csharp
public class MyDependency
{
    public void WriteMessage(string message)
    {
        Console.WriteLine($"MyDependency.WriteMessage: {message}");
    }
}
```

A class can create an instance of the `MyDependency` class to call its `WriteMessage` method. In the following example, the `MyDependency` class is a dependency of a Razor component.

```razor
@page "/dependency-example-1"

<button @onclick="WriteMessage">Write message</button>

@code {
    private readonly MyDependency dependency = new MyDependency();

    private void WriteMessage() =>
        dependency.WriteMessage("DependencyExample1.WriteMessage called");
}
```

To replace `MyDependency` with a different implementation while retaining `MyDependency` in the app, the consuming class must be modified. This situation is made worse when `MyDependency` is also a direct dependency of several other classes: All of the direct dependencies on `MyDependency` in the app must be changed.

If `MyDependency` has dependencies, they must also be configured by the consuming class. In a large project with multiple classes depending on `MyDependency`, the configuration code becomes scattered around the app.

The consuming class is difficult to unit test because it directly creates `MyDependency`, making it difficult to substitute a custom service for testing, such as an in-memory database or a different database provider.

The use of an interface or base class to abstract the dependency implementation.

Registration of the dependency in a *service container*, also called a *DI container*. ASP.NET Core provides a built-in service container, &lt;xref:System.IServiceProvider&gt;. Services are typically registered in the app's `Program` file (.NET 6 or later) or the app's `Startup` file (.NET 5 or earlier).

Injection* of the service into classes where it's used. The framework creates instances of dependencies and disposes of them when they're no longer required.

```csharp
public interface IMyDependency
{
    void WriteMessage(string message);
}
```

The preceding interface is implemented by the following concrete type, `MyDependency`.

```csharp
public class MyDependency : IMyDependency
{
    public void WriteMessage(string message)
    {
        Console.WriteLine($"MyDependency.WriteMessage: {message}");
    }
}
```

The app registers the `IMyDependency` service with the concrete type `MyDependency` where services are added to the service container, usually either in the `Program` file (.NET 6 or later) or `Startup.ConfigureServices` method (.NET 5 or earlier). The &lt;xref:Microsoft.Extensions.DependencyInjection.ServiceCollectionServiceExtensions.AddScoped*&gt; method registers the service with a scoped lifetime, which is the lifetime of a Blazor circuit (.NET 8 or later) or a single request in an MVC or Razor Pages app. Service lifetimes are described later in this article.

```csharp
builder.Services.AddScoped<IMyDependency, MyDependency>();
```

The `IMyDependency` service is requested and used to call the `WriteMessage` method, as the following Razor component demonstrates.

Doesn't use the concrete type `MyDependency`, only the `IMyDependency` interface it implements. That makes it easy to change the implementation without modifying the consumer.

Doesn't directly create an instance of `MyDependency` or dispose of it. The dependency is created and disposed by the service container.

```csharp
public class MyDependency(ILogger<MyDependency> logger) : IMyDependency
{
    public void WriteMessage(string message)
    {
        logger.LogInformation($"MyDependency.WriteMessage: {message}");
    }
}
```

MyDependency depends on &lt;xref:Microsoft.Extensions.Logging.ILogger1&gt;, a framework-provided service.

It's common to use DI in a chained fashion. Each requested dependency in turn requests its own dependencies. The container resolves the dependencies in the graph and returns the fully resolved service. The collective set of dependencies that must be resolved is typically referred to as a *dependency tree*, *dependency graph*, or *object graph*.

The container resolves &lt;xref:Microsoft.Extensions.Logging.ILogger1&gt; by taking advantage of (generic) open types, eliminating the need to register every (generic) constructed type.

Is typically an object that provides a service to other objects, such as the preceding `IMyDependency` service.

Isn't related to a web service, although the service might use a web service.

The `IMyDependency` implementations shown in the preceding examples were written to demonstrate general DI principles, not to implement logging. Most apps shouldn't need to create loggers, as the preceding examples show. The following code demonstrates directly using the framework's built-in logging API, which doesn't require the registration of a custom service (`IMyDependency`).

### Service registration methods

For general guidance on service registrations, see Service registration.

It's common to use multiple implementations when mocking types for testing.

Registering a service with only an implementation type is equivalent to registering the service with the same implementation and service type:

```csharp
builder.Services.AddSingleton<MyDependency>();
```

Service registration methods can be used to register multiple service instances of the same service type. In the following example, &lt;xref:Microsoft.Extensions.DependencyInjection.ServiceCollectionServiceExtensions.AddSingleton*&gt; is called twice with `IMyDependency` as the service type. The second call to `AddSingleton` overrides the previous one when resolved as `IMyDependency` and adds to the previous one when multiple services are resolved via `IEnumerable`.

```csharp
builder.Services.AddSingleton<IMyDependency, MyDependency>();
builder.Services.AddSingleton<IMyDependency, DifferentDependency>();

public class MyService
{
    public MyService(IMyDependency myDependency,
       IEnumerable<IMyDependency> myDependencies)
    {
        Trace.Assert(myDependency is DifferentDependency);

        var dependencyArray = myDependencies.ToArray();
        Trace.Assert(dependencyArray[0] is MyDependency);
        Trace.Assert(dependencyArray[1] is DifferentDependency);
    }
}
```

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- dotnet/AspNetCore.Docs contributors — CC BY 4.0

[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) applies to the indicated text. See the notices for separate code terms.

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
