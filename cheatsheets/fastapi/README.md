# FastAPI Cheat Sheet

**FastAPI · Python 3.10+ · Pydantic 2 · 8000**

Validate Python APIs with Pydantic models, response types, dependencies and asynchronous handlers. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## FastAPI commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. For HTTP checks, start your local server in another terminal. Adjust the port and path to your application. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://fastapi.tiangolo.com/fastapi-cli/) · 32 commands

### Start a project

### Python environment

**Check** · Check the selected interpreter before creating a virtual environment. The standalone examples target Python 3.12.

```bash
python --version
```

**Change** · Create a dedicated environment in this folder. Keep the environment directory out of source control.

```bash
python -m venv .venv
```

**Change** · Activate the environment in Bash. Repeat in every new terminal before installing packages.

```bash
source .venv/bin/activate
```

### Application setup

**Change** · Install the FastAPI CLI and standard server dependencies. Put the supplied main.py at the project root.

```bash
python -m pip install 'fastapi[standard]'
```

**Check** · Confirm the interpreter path points into .venv before changing dependencies.

```bash
python -c "import sys; print(sys.executable)"
```

**Check** · Inspect the installed framework version and installation directory together.

```bash
python -m pip show fastapi
```

**Check** · Report incompatible dependency constraints. Fix these before diagnosing import failures in application code.

```bash
python -m pip check
```

**Check** · Compare installed versions with registry releases. Review compatibility before applying updates.

```bash
python -m pip list --outdated
```

**Change** · Capture installed versions in a fresh environment. This replaces the local snapshot file. Review local paths before sharing.

```bash
python -m pip freeze > requirements.local.txt
```

**Change** · Rebuild the captured environment from a trusted snapshot in a separate virtual environment.

```bash
python -m pip install -r requirements.local.txt
```

**Change** · Add a test runner for projects with pytest suites. Django integration may require pytest-django.

```bash
python -m pip install pytest
```

**Change** · Run collected tests with compact output. Use an isolated environment and test database.

```bash
python -m pytest -q
```

**Change** · Stop at the first failure and include expanded case names to narrow down the regression.

```bash
python -m pytest -x -vv
```

### ASGI lifecycle

**Change** · Discover the application and start a local reloading development server.

```bash
fastapi dev main.py
```

**Change** · Use the production-style launch command on loopback without automatic source reload.

```bash
fastapi run main.py --host 127.0.0.1
```

**Change** · Specify the module and ASGI object explicitly if discovery chooses the wrong app.

```bash
python -m uvicorn main:app --reload
```

**Change** · Move the server to a separate port. Adjust client base URLs accordingly.

```bash
python -m uvicorn main:app --port 8081
```

**Change** · Run two worker processes without reload. Each worker owns a separate copy of in-memory data.

```bash
python -m uvicorn main:app --workers 2
```

**Change** · Print extra lifecycle details locally to diagnose startup errors.

```bash
python -m uvicorn main:app --log-level debug
```

**Check** · Pretty-print the generated contract to verify route names and schema references.

```bash
curl -fsS http://127.0.0.1:8000/openapi.json | python -m json.tool
```

**Check** · Check that the interactive documentation endpoint is reachable on the local server.

```bash
curl -I http://127.0.0.1:8000/docs
```

**Check** · Check the validation library version before adapting models or serialization APIs.

```bash
python -m pip show pydantic
```

### Local HTTP checks

**Check** · Check response status and headers on a running local app. A 404 still confirms that the listener is responding.

```bash
curl -i http://127.0.0.1:8000/
```

**Check** · Print only the status for a lightweight smoke check. Add an explicit comparison before making it a release gate.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8000/
```

**Check** · Request the task collection as JSON. Adjust the path if a global prefix or blueprint mounts it elsewhere.

```bash
curl -i -H 'Accept: application/json' http://127.0.0.1:8000/tasks
```

**Check** · Check how the handler processes pagination. Quoting the URL keeps the shell from treating the ampersand as a background operator.

```bash
curl -i 'http://127.0.0.1:8000/tasks?page=2&limit=5'
```

**Check** · Inspect the fallback response. An API should return a useful status without exposing a development stack trace.

```bash
curl -i http://127.0.0.1:8000/no-such-route
```

**Check** · Send HEAD to inspect caching and content headers without downloading a body. A 405 indicates the method is unavailable.

```bash
curl -I http://127.0.0.1:8000/
```

### Run the three examples

**Change** · Install only the dependencies for these exercises in the examples directory. Keep this environment separate from application dependencies.

```bash
python -m pip install 'fastapi>=0.115,<1' 'httpx>=0.28,<0.29'
```

**Change** · Reject invalid orders. Zero units return 422. Two units return 201. See Working examples for file placement and prerequisites.

```bash
python quantity.py
```

**Change** · Replace a dependency in a test. The endpoint returns the label fixture. See Working examples for file placement and prerequisites.

```bash
python dependency.py
```

**Change** · Inspect an OpenAPI contract. The operation is readItem and the required flag is True. See Working examples for file placement and prerequisites.

```bash
python schema.py
```

## Working examples

Open the extracted examples directory. Create and activate a separate Python 3.12 virtual environment and install the packages below. Run each file as a separate process so test settings do not carry over.

Install example dependencies

```bash
python -m pip install 'fastapi>=0.115,<1' 'httpx>=0.28,<0.29'
```

### 1. Reject invalid orders

Use a Pydantic field constraint at the API boundary. The test client sends JSON through the same validation path as a real request without starting Uvicorn.

Save as quantity.py and run python quantity.py.

```python
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

class Order(BaseModel):
    units: int = Field(gt=0)

app = FastAPI()

@app.post('/orders', status_code=201)
def create(order: Order):
    return order

client = TestClient(app)
for units in [0, 2]:
    print(client.post('/orders', json={'units': units}).status_code)
```

> **Expected result** · Zero units return 422. Two units return 201.

### 2. Replace a dependency in a test

Map the original callable to a deterministic replacement. Clear overrides in finally so a later test cannot inherit the fake response.

Save as dependency.py and run python dependency.py.

```python
from fastapi import FastAPI, Depends
from fastapi.testclient import TestClient
app = FastAPI()

def label():
    return 'original'

@app.get('/')
def home(value: str = Depends(label)):
    return {'label': value}

app.dependency_overrides[label] = lambda: 'fixture'
try:
    print(TestClient(app).get('/').json())
finally:
    app.dependency_overrides.clear()
```

> **Expected result** · The endpoint returns the label fixture.

### 3. Inspect an OpenAPI contract

Check the generated schema for a required path parameter and a stable operation identifier. This catches accidental changes before regenerating a client.

Save as schema.py and run python schema.py.

```python
from fastapi import FastAPI
app = FastAPI()

@app.get('/items/{item}', operation_id='readItem')
def read_item(item: int):
    return {'item': item}

operation = app.openapi()['paths']['/items/{item}']['get']
print(operation['operationId'], operation['parameters'][0]['required'])
```

> **Expected result** · The operation is readItem and the required flag is True.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `BaseModel` | Validate a JSON object |
| `Field` | Constrain model data |
| `Query` | Describe a query parameter |
| `Depends` | Resolve a dependency |
| `HTTPException` | Terminate a request with an error |
| `response_model` | Limit and document returned fields |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files. These commands use a POSIX shell. In Windows PowerShell activate the environment with `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install "fastapi[standard]" pytest httpx
fastapi dev main.py
```

### Starter file

Save the following in `main.py`. The starter ZIP in the page header includes the source, the setup commands and this guide.

The input model describes what callers may supply. The output model adds the server-generated ID and initial state. Open /docs to submit requests and compare the generated schema with the responses.

```python
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI()

class Draft(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    title: str = Field(min_length=1, max_length=120)

class Task(Draft):
    id: int
    done: bool = False

rows: list[Task] = []

@app.get("/tasks")
async def index(limit: int = Query(20, ge=1, le=100)) -> list[Task]:
    return rows[:limit]

@app.post("/tasks", status_code=201)
async def create(draft: Draft) -> Task:
    task = Task(id=len(rows) + 1, **draft.model_dump())
    rows.append(task)
    return task

@app.get("/tasks/{task_id}")
async def detail(task_id: int) -> Task:
    for row in rows:
        if row.id == task_id:
            return row
    raise HTTPException(status_code=404, detail="Task not found")
```

## Reuse pagination rules
Add the following to main.py. FastAPI inspects dependency parameters and includes them in the generated API description.
```python
from typing import Annotated
from fastapi import Depends

def page(offset: int = Query(0, ge=0),
         size: int = Query(20, ge=1, le=100)):
    return slice(offset, offset + size)

@app.get("/catalog")
async def catalog(window: Annotated[slice, Depends(page)]) -> list[Task]:
    return rows[window]
```

## Update a completion flag
This endpoint accepts exactly one required field. Reuse the detail handler to check existence.
```python
from pydantic import StrictBool

class Completion(BaseModel):
    done: StrictBool

@app.patch("/tasks/{task_id}")
async def complete(task_id: int, change: Completion) -> Task:
    task = await detail(task_id)
    task.done = change.done
    return task
```

## Choose a handler type
Keep blocking database calls out of the event loop. A regular def endpoint can call a synchronous client. An async def endpoint should await an asynchronous client.
```python
import httpx

@app.get("/example-status")
async def example_status():
    async with httpx.AsyncClient(timeout=3) as client:
        result = await client.get("https://example.com/")
    return {"status": result.status_code}
```

## Validate the contract
Save test_main.py and run python -m pytest. The invalid request should fail before any task is stored.
```python
from fastapi.testclient import TestClient
from main import app, rows

def test_create():
    rows.clear()
    with TestClient(app) as client:
        assert client.post("/tasks", json={"title": " "}).status_code == 422
        r = client.post("/tasks", json={"title": "Read"})
        assert r.status_code == 201
        assert client.get("/tasks/1").json() == r.json()
        assert client.get("/tasks?limit=0").status_code == 422
```

## Exercise the HTTP contract

Start the server, then use a second POSIX shell. These requests target the starter before the extensions. Try ?limit=0 to see a separate validation error on the query parameter.

### Create and read

```bash
url=http://localhost:8000/tasks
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

Expect HTTP 422. Fetch the list again and verify that the number of records is unchanged.

### State and persistence

The starter stores data in process memory. Restarting the application clears the list and multiple workers can return different results. For a shared deployment, use a database-generated key and enforce validation on every write.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| An ID returns 422 | Use a numeric path segment and inspect the detail field for the failing parameter. |
| A literal route is parsed as an ID | Declare fixed routes such as /tasks/stats before /tasks/{task_id}. |

## Further reading

- [FastAPI documentation](https://fastapi.tiangolo.com/tutorial/body/)
- [Compare with Flask](../flask/)
- [Compare with Django](../django/)


## Practice lab

### An invalid request reaches storage

Declare the accepted body and response fields independently. Replace the storage dependency with a counting fake, then submit an empty title and an unexpected data type. Verify the validation response and zero writes. Repeat with one valid record and inspect serialization.

## FastAPI reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Async

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/async.md)

Details about the `async def` syntax for *path operation functions* and some background about asynchronous code, concurrency, and parallelism.

If you are using third party libraries that tell you to call them with `await`, like:

```python
results = await some_library()
```

Then, declare your *path operation functions* with `async def` like:

```python
@app.get("/")
async def read_results():
    results = await some_library()
    return results
```

You can only use `await` inside of functions created with `async def`.

If you are using a third party library that communicates with something (a database, an API, the file system, etc.) and doesn't have support for using `await`, (this is currently the case for most database libraries), then declare your *path operation functions* as normally, with just `def`, like:

```python
@app.get("/")
def results():
    results = some_library()
    return results
```

If your application (somehow) doesn't have to communicate with anything else and wait for it to respond, use `async def`, even if you don't need to use `await` inside.

If you just don't know, use normal `def`.

You can mix `def` and `async def` in your *path operation functions* as much as you need and define each one using the best option for you. FastAPI will do the right thing with them.

Anyway, in any of the cases above, FastAPI will still work asynchronously and be extremely fast.

But by following the steps above, it will be able to do some performance optimizations.

Modern versions of Python have support for "asynchronous code" using something called "coroutines", with `async` and `await` syntax.

Asynchronous code just means that the language 💬 has a way to tell the computer / program 🤖 that at some point in the code, it 🤖 will have to wait for *something else* to finish somewhere else. Let's say that *something else* is called "slow-file" 📝.

So, during that time, the computer can go and do some other work, while "slow-file" 📝 finishes.

Then the computer / program 🤖 will come back every time it has a chance because it's waiting again, or whenever it 🤖 finishes all the work it had at that point. And it 🤖 will see if any of the tasks it was waiting for have already finished, doing whatever it had to do.

Next, it 🤖 takes the first task to finish (let's say, our "slow-file" 📝) and continues whatever it had to do with it.

the data from the client to be sent through the network

the data sent by your program to be received by the client through the network

the contents of a file on the disk to be read by the system and given to your program

the contents your program gave to the system to be written to disk

a remote API operation

a database operation to finish

a database query to return the results

As the execution time is consumed mostly by waiting for I/O operations, they call them "I/O bound" operations.

It's called "asynchronous" because the computer / program doesn't have to be "synchronized" with the slow task, waiting for the exact moment that the task finishes, while doing nothing, to be able to take the task result and continue the work.

Instead of that, by being an "asynchronous" system, once finished, the task can wait in line a little bit (some microseconds) for the computer / program to finish whatever it went to do, and then come back to take the results and continue working with them.

For "synchronous" (contrary to "asynchronous") they commonly also use the term "sequential", because the computer / program follows all the steps in sequence before switching to a different task, even if those steps involve waiting.

This idea of asynchronous code described above is also sometimes called "concurrency". It is different from "parallelism".

## Body

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/body.md)

When you need to send data from a client (let's say, a browser) to your API, you send it as a request body.

A request body is data sent by the client to your API. A response body is the data your API sends to the client.

Your API almost always has to send a response body. But clients don't necessarily need to send request bodies all the time, sometimes they only request a path, maybe with some query parameters, but don't send a body.

To declare a request body, you use Pydantic models with all their power and benefits.

To send data, you should use one of: `POST` (the most common), `PUT`, `DELETE` or `PATCH`.

Sending a body with a `GET` request has an undefined behavior in the specifications, nevertheless, it is supported by FastAPI, only for very complex/extreme use cases.

As it is discouraged, the interactive docs with Swagger UI won't show the documentation for the body when using `GET`, and proxies in the middle might not support it.

Then you declare your data model as a class that inherits from `BaseModel`.

The same as when declaring query parameters, when a model attribute has a default value, it is not required. Otherwise, it is required. Use `None` to make it just optional.

For example, this model above declares a JSON "`object`" (or Python `dict`) like:

```json
{
    "name": "Foo",
    "description": "An optional description",
    "price": 45.2,
    "tax": 3.5
}
```

Convert the corresponding types (if needed).

If the data is invalid, it will return a nice and clear error, indicating exactly where and what was the incorrect data.

Give you the received data in the parameter `item`.

As you declared it in the function to be of type `Item`, you will also have all the editor support (completion, etc) for all of the attributes and their types.

Generate JSON Schema definitions for your model, you can also use them anywhere else you like if it makes sense for your project.

Those schemas will be part of the generated OpenAPI schema, and used by the automatic documentation UIs.

This is not by chance, the whole framework was built around that design.

And it was thoroughly tested at the design phase, before any implementation, to ensure it would work with all the editors.

There were even some changes to Pydantic itself to support this.

The previous screenshots were taken with Visual Studio Code.

If you use PyCharm as your editor, you can use the Pydantic PyCharm Plugin.

You can declare path parameters and request body at the same time.

FastAPI will recognize that the function parameters that match path parameters should be taken from the path, and that function parameters that are declared to be Pydantic models should be taken from the request body.

You can also declare body, path and query parameters, all at the same time.

## Tutorial · Testing

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/testing.md)

### Testing

Thanks to Starlette, testing FastAPI applications is easy and enjoyable.

It is based on HTTPX, which in turn is designed based on Requests, so it's very familiar and intuitive.

With it, you can use pytest directly with FastAPI.

To use `TestClient`, first install `httpx`.

Add it to your project:

```console
$ uv add httpx
```

Create a `TestClient` by passing your FastAPI application to it.

Create functions with a name that starts with `test_` (this is a standard `pytest` convention).

Use the `TestClient` object the same way as you do with `httpx`.

Write simple `assert` statements with the standard Python expressions that you need to check (again, standard `pytest`).

Notice that the testing functions are normal `def`, not `async def`.

And the calls to the client are also normal calls, not using `await`.

This allows you to use `pytest` directly without complications.

You could also use `from starlette.testclient import TestClient`.

FastAPI provides the same `starlette.testclient` as `fastapi.testclient` just as a convenience for you, the developer. But it comes directly from Starlette.

If you want to call `async` functions in your tests apart from sending requests to your FastAPI application (e.g. asynchronous database functions), have a look at the Async Tests in the advanced tutorial.

In a real application, you probably would have your tests in a different file.

And your FastAPI application might also be composed of several files/modules, etc.

Let's say you have a file structure as described in Bigger Applications:

```
.
├── app
│   ├── __init__.py
│   └── main.py
```

Then you could have a file `test_main.py` with your tests. It could live on the same Python package (the same directory with a `init.py` file):

```hl
.
├── app
│   ├── __init__.py
│   ├── main.py
│   └── test_main.py
```

Now let's extend this example and add more details to see how to test different parts.

Let's continue with the same file structure as before:

```
.
├── app
│   ├── __init__.py
│   ├── main.py
│   └── test_main.py
```

Let's say that now the file `main.py` with your FastAPI app has some other path operations.

It has a `GET` operation that could return an error.

It has a `POST` operation that could return several errors.

Both *path operations* require an `X-Token` header.

Whenever you need the client to pass information in the request and you don't know how to, you can search (Google) how to do it in `httpx`, or even how to do it with `requests`, as HTTPX's design is based on Requests' design.

Then you just do the same in your tests.

To pass a *path* or *query* parameter, add it to the URL itself.

To pass a JSON body, pass a Python object (e.g. a `dict`) to the parameter `json`.

If you need to send *Form Data* instead of JSON, use the `data` parameter instead.

To pass *headers*, use a `dict` in the `headers` parameter.

For *cookies*, a `dict` in the `cookies` parameter.

Note that the `TestClient` receives data that can be converted to JSON, not Pydantic models.

If you have a Pydantic model in your test and you want to send its data to the application during testing, you can use the `jsonable_encoder` described in JSON Compatible Encoder.

After that, you just need to install `pytest`.

```console
$ uv add pytest

---> 100%
```

It will detect the files and tests automatically, execute them, and report the results back to you.

Run the tests with:

```console
$ uv run pytest

================ test session starts ================
platform linux -- Python 3.6.9, pytest-5.3.5, py-1.8.1, pluggy-0.13.1
rootdir: /home/user/code/superawesome-cli/app
plugins: forked-1.1.3, xdist-1.31.0, cov-2.8.1
collected 6 items

---> 100%

test_main.py <span style="color: green; white-space: pre;">......                            [100%]</span>

<span style="color: green;">================= 1 passed in 0.03s =================</span>
```

## Middleware

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/middleware.md)

You can add middleware to FastAPI applications.

A "middleware" is a function that works with every request before it is processed by any specific *path operation*. And also with every response before returning it.

It takes each request that comes to your application.

It can then do something to that request or run any needed code.

Then it passes the request to be processed by the rest of the application (by some *path operation*).

It then takes the response generated by the application (by some *path operation*).

It can do something to that response or run any needed code.

Then it returns the response.

If you have dependencies with `yield`, the exit code will run *after* the middleware.

If there were any background tasks (covered in the Background Tasks section, you will see it later), they will run *after* all the middleware.

To create a middleware you use the decorator `@app.middleware("http")` on top of a function.

A function `call_next` that will receive the `request` as a parameter.

This function will pass the `request` to the corresponding *path operation*.

Then it returns the `response` generated by the corresponding *path operation*.

You can then further modify the `response` before returning it.

Keep in mind that custom proprietary headers can be added using the `X-` prefix.

But if you have custom headers that you want a client in a browser to be able to see, you need to add them to your CORS configurations (CORS (Cross-Origin Resource Sharing)) using the parameter `expose_headers` documented in Starlette's CORS docs.

You could also use `from starlette.requests import Request`.

FastAPI provides it as a convenience for you, the developer. But it comes directly from Starlette.

You can add code to be run with the `request`, before any *path operation* receives it.

And also after the `response` is generated, before returning it.

Here we use `time.perf_counter()` instead of `time.time()` because it can be more precise for these use cases. 🤓

When you add multiple middlewares using either `@app.middleware()` decorator or `app.add_middleware()` method, each new middleware wraps the application, forming a stack. The last middleware added is the *outermost*, and the first is the *innermost*.

On the request path, the *outermost* middleware runs first.

On the response path, it runs last.

```python
app.add_middleware(MiddlewareA)
app.add_middleware(MiddlewareB)
```

Request: MiddlewareB → MiddlewareA → route

Response: route → MiddlewareA → MiddlewareB

This stacking behavior ensures that middlewares are executed in a predictable and controllable order.

You can later

You will read about how to handle CORS with a middleware in the next section.

## First steps

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/first-steps.md)

Copy that to a file `main.py`.

FastAPI has an official extension for VS Code (and Cursor), which provides a lot of features, including a path operation explorer, path operation search, CodeLens navigation in tests (jump to definition from tests), and FastAPI Cloud deployment and logs, all from your editor.

In the output, there's a line with something like:

```hl
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

That line shows the URL where your app is being served on your local machine.

You will see the JSON response as:

```json
{"message": "Hello World"}
```

FastAPI generates a "schema" with all your API using the OpenAPI standard for defining APIs.

A "schema" is a definition or description of something. Not the code that implements it, but just an abstract description.

In this case, OpenAPI is a specification that dictates how to define a schema of your API.

This schema definition includes your API paths, the possible parameters they take, etc.

The term "schema" might also refer to the shape of some data, like a JSON content.

In that case, it would mean the JSON attributes, and data types they have, etc.

OpenAPI defines an API schema for your API. And that schema includes definitions (or "schemas") of the data sent and received by your API using JSON Schema, the standard for JSON data schemas.

If you are curious about what the raw OpenAPI schema looks like, FastAPI automatically generates a JSON (schema) with the descriptions of all your API.

The OpenAPI schema is what powers the two interactive documentation systems included.

And there are dozens of alternatives, all based on OpenAPI. You could easily add any of those alternatives to your application built with FastAPI.

You could also use it to generate code automatically, for clients that communicate with your API. For example, frontend, mobile or IoT applications.

You can configure where your app is located in a `pyproject.toml` file like:

```toml
[tool.fastapi]
entrypoint = "main:app"
```

That `entrypoint` will tell the `fastapi` command that it should import the app like:

```python
from main import app
```

If your code was structured like:

```
.
├── backend
│   ├── main.py
│   ├── __init__.py
```

Then you would set the `entrypoint` as:

```toml
[tool.fastapi]
entrypoint = "backend.main:app"
```

which would be equivalent to:

```python
from backend.main import app
```

You can also pass the file path to the `fastapi dev` command, and it will guess the FastAPI app object to use:

```console
$ uv run fastapi dev main.py
```

Additionally, other tools might not be able to find it, for example the VS Code Extension or FastAPI Cloud, so it is recommended to use the `entrypoint` in `pyproject.toml`.

You can optionally deploy your FastAPI app to FastAPI Cloud with a single command. 🚀

The CLI will automatically detect your FastAPI application and deploy it to the cloud. If you are not logged in, your browser will open to complete the authentication process.

That's it! Now you can access your app at that URL. ✨

`FastAPI` is a Python class that provides all the functionality for your API.

`FastAPI` is a class that inherits directly from `Starlette`.

You can use all the Starlette functionality with `FastAPI` too.

Here the `app` variable will be an "instance" of the class `FastAPI`.

This will be the main point of interaction to create all your API.

"Path" here refers to the last part of the URL starting from the first `/`.

A "path" is also commonly called an "endpoint" or a "route".

While building an API, the "path" is the main way to separate "concerns" and "resources".

"Operation" here refers to one of the HTTP "methods".

In the HTTP protocol, you can communicate to each path using one (or more) of these "methods".

## Path params

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/path-params.md)

The value of the path parameter `item_id` will be passed to your function as the argument `item_id`.

So, if you run this example and go to you will see a response of:

```json
{"item_id":"foo"}
```

In this case, `item_id` is declared to be an `int`.

This will give you editor support inside of your function, with error checks, completion, etc.

If you run this example and open your browser at you will see a response of:

```json
{"item_id":3}
```

Notice that the value your function received (and returned) is `3`, as a Python `int`, not a string `"3"`.

So, with that type declaration, FastAPI gives you automatic request "parsing".

But if you go to the browser at you will see a nice HTTP error of:

```json
{
  "detail": [
    {
      "type": "int_parsing",
      "loc": [
        "path",
        "item_id"
      ],
      "msg": "Input should be a valid integer, unable to parse string as an integer",
      "input": "foo"
    }
  ]
}
```

because the path parameter `item_id` had a value of `"foo"`, which is not an `int`.

So, with the same Python type declaration, FastAPI gives you data validation.

Notice that the error also clearly states exactly the point where the validation didn't pass.

This is incredibly helpful while developing and debugging code that interacts with your API.

Again, just with that same Python type declaration, FastAPI gives you automatic, interactive documentation (integrating Swagger UI).

Notice that the path parameter is declared to be an integer.

And because the generated schema is from the OpenAPI standard, there are many compatible tools.

The same way, there are many compatible tools. Including code generation tools for many languages.

All the data validation is performed under the hood by Pydantic, so you get all the benefits from it. And you know you are in good hands.

You can use the same type declarations with `str`, `float`, `bool` and many other complex data types.

When creating *path operations*, you can find situations where you have a fixed path.

Like `/users/me`, let's say that it's to get data about the current user.

And then you can also have a path `/users/{user_id}` to get data about a specific user by some user ID.

Otherwise, the path for `/users/{user_id}` would match also for `/users/me`, "thinking" that it's receiving a parameter `user_id` with a value of `"me"`.

The first one will always be used since the path matches first.

If you have a *path operation* that receives a *path parameter*, but you want the possible valid *path parameter* values to be predefined, you can use a standard Python `Enum`.

`StrEnum` members are also strings, so the API docs will know that the values must be of type `string` and will render them correctly.

If you are wondering, "AlexNet", "ResNet", and "LeNet" are just names of Machine Learning models.

The value of the *path parameter* will be an *enumeration member*.

You could also access the value `"lenet"` with `ModelName.lenet.value`.

You can return *enum members* from your *path operation*, even nested in a JSON body (e.g. a `dict`).

## Query params

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/query-params.md)

When you declare other function parameters that are not part of the path parameters, they are automatically interpreted as "query" parameters.

The query is the set of key-value pairs that go after the `?` in a URL, separated by `&` characters.

For example, in the URL:

`skip`: with a value of `0`

`limit`: with a value of `10`

As they are part of the URL, they are "naturally" strings.

But when you declare them with Python types (in the example above, as `int`), they are converted to that type and validated against it.

As query parameters are not a fixed part of a path, they can be optional and can have default values.

So, going to the URL:

```
http://127.0.0.1:8000/items/
```

But if you go to, for example:

`skip=20`: because you set it in the URL

`limit=10`: because that was the default value

In this case, the function parameter `q` will be optional, and will be `None` by default.

Also notice that FastAPI is smart enough to notice that the path parameter `item_id` is a path parameter and `q` is not, so, it's a query parameter.

In this case, if you go to:

```
http://127.0.0.1:8000/items/foo?short=1
```

or any other case variation (uppercase, first letter in uppercase, etc), your function will see the parameter `short` with a `bool` value of `True`.

Values such as `0`, `false`, `off`, and `no` (including case variations) are converted to `False`.

If `short` is omitted, FastAPI uses its default value, which is `False` in this example.

An empty value (`?short=`) or an unrecognized value (for example, `?short=maybe`) produces a `422` validation error.

You can declare multiple path parameters and query parameters at the same time, FastAPI knows which is which.

And you don't have to declare them in any specific order.

When you declare a default value for non-path parameters (for now, we have only seen query parameters), then it is not required.

If you don't want to add a specific value but just make it optional, set the default as `None`.

Here the query parameter `needy` is a required query parameter of type `str`.

If you open in your browser a URL like:

```
http://127.0.0.1:8000/items/foo-item
```

As `needy` is a required parameter, you would need to set it in the URL:

```
http://127.0.0.1:8000/items/foo-item?needy=sooooneedy
```

`skip`, an `int` with a default value of `0`.

You could also use `Enum`s the same way as with Path Parameters.

## Request files

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/request-files.md)

You can define files to be uploaded by the client using `File`.

To receive uploaded files, first install `python-multipart`.

```console
$ uv add python-multipart
```

This is because uploaded files are sent as "form data".

`File` is a class that inherits directly from `Form`.

To declare File bodies, you need to use `File`, because otherwise the parameters would be interpreted as query parameters or body (JSON) parameters.

The files will be uploaded as "form data".

If you declare the type of your *path operation function* parameter as `bytes`, FastAPI will read the file for you and you will receive the contents as `bytes`.

Keep in mind that this means that the whole contents will be stored in memory. This will work well for small files.

But there are several cases in which you might benefit from using `UploadFile`.

You don't have to use `File()` in the default value of the parameter.

A file stored in memory up to a maximum size limit, and after passing this limit it will be stored on disk.

This means that it will work well for large files like images, videos, large binaries, etc. without consuming all the memory.

You can get metadata from the uploaded file.

It has a file-like `async` interface.

It exposes an actual Python `SpooledTemporaryFile` object that you can pass directly to other libraries that expect a file-like object.

`content_type`: A `str` with the content type (MIME type / media type) (e.g. `image/jpeg`).

`file`: A `SpooledTemporaryFile` (a file-like object). This is the actual Python file object that you can pass directly to other functions or libraries that expect a "file-like" object.

`UploadFile` has the following `async` methods. They all call the corresponding file methods underneath (using the internal `SpooledTemporaryFile`).

`write(data)`: Writes `data` (`str` or `bytes`) to the file.

`read(size)`: Reads `size` (`int`) bytes/characters of the file.

`seek(offset)`: Goes to the byte position `offset` (`int`) in the file.

E.g., `await myfile.seek(0)` would go to the start of the file.

This is especially useful if you run `await myfile.read()` once and then need to read the contents again.

As all these methods are `async` methods, you need to "await" them.

For example, inside of an `async` *path operation function* you can get the contents with:

```python
contents = await myfile.read()
```

If you are inside of a normal `def` *path operation function*, you can access the `UploadFile.file` directly, for example:

```python
contents = myfile.file.read()
```

When you use the `async` methods, FastAPI runs the file methods in a threadpool and awaits for them.

FastAPI's `UploadFile` inherits directly from Starlette's `UploadFile`, but adds some necessary parts to make it compatible with Pydantic and the other parts of FastAPI.

The way HTML forms () send the data to the server normally uses a "special" encoding for that data, it's different from JSON.

FastAPI will make sure to read that data from the right place instead of JSON.

Data from forms is normally encoded using the "media type" `application/x-www-form-urlencoded` when it doesn't include files.

But when the form includes files, it is encoded as `multipart/form-data`. If you use `File`, FastAPI will know it has to get the files from the correct part of the body.

You can declare multiple `File` and `Form` parameters in a *path operation*, but you can't also declare `Body` fields that you expect to receive as JSON, as the request will have the body encoded using `multipart/form-data` instead of `application/json`.

This is not a limitation of FastAPI, it's part of the HTTP protocol.

It's possible to upload several files at the same time.

They would be associated to the same "form field" sent using "form data".

## SQL databases

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/sql-databases.md)

FastAPI doesn't require you to use a SQL (relational) database. But you can use any database that you want.

Here we'll see an example using SQLModel.

SQLModel is built on top of SQLAlchemy and Pydantic. It was made by the same author of FastAPI to be the perfect match for FastAPI applications that need to use SQL databases.

You could use any other SQL or NoSQL database library you want (in some cases called "ORMs"), FastAPI doesn't force you to use anything. 😎

Microsoft SQL Server, etc.

In this example, we'll use SQLite, because it uses a single file and Python has integrated support. So, you can copy this example and run it as is.

Later, for your production application, you might want to use a database server like PostgreSQL.

This is a very simple and short tutorial, if you want to learn about databases in general, about SQL, or more advanced features, go to the SQLModel docs.

Add `sqlmodel` to your project:

```console
$ uv add sqlmodel
---> 100%
```

We'll create the simplest first version of the app with a single SQLModel model first.

Later we'll improve it increasing security and versatility with multiple models below. 🤓

The `Hero` class is very similar to a Pydantic model (in fact, underneath, it actually *is a Pydantic model*).

`table=True` tells SQLModel that this is a *table model*, it should represent a table in the SQL database, it's not just a *data model* (as would be any other regular Pydantic class).

`Field(primary_key=True)` tells SQLModel that the `id` is the primary key in the SQL database (you can learn more about SQL primary keys in the SQLModel docs).

We use `int | None` for the primary key field so that in Python code we can *create an object without an `id`* (`id=None`), assuming the database will *generate it when saving*. SQLModel understands that the database will provide the `id` and *defines the column as a non-null `INTEGER`* in the database schema. See SQLModel docs on primary keys for details.

`Field(index=True)` tells SQLModel that it should create a SQL index for this column, that would allow faster lookups in the database when reading data filtered by this column.

SQLModel will know that something declared as `str` will be a SQL column of type `TEXT` (or `VARCHAR`, depending on the database).

A SQLModel `engine` (underneath it's actually a SQLAlchemy `engine`) is what holds the connections to the database.

You would have one single `engine` object for all your code to connect to the same database.

Using `check_same_thread=False` allows FastAPI to use the same SQLite database in different threads. This is necessary as one single request could use more than one thread (for example in dependencies).

Don't worry, with the way the code is structured, we'll make sure we use a single SQLModel *session* per request later, this is actually what the `check_same_thread` is trying to achieve.

We then add a function that uses `SQLModel.metadata.create_all(engine)` to create the tables for all the *table models*.

A `Session` is what stores the objects in memory and keeps track of any changes needed in the data, then it uses the `engine` to communicate with the database.

We will create a FastAPI dependency with `yield` that will provide a new `Session` for each request. This is what ensures that we use a single session per request. 🤓

Then we create an `Annotated` dependency `SessionDep` to simplify the rest of the code that will use this dependency.

Register `create_db_and_tables` as a lifespan dependency on the app. FastAPI calls it once at startup, before serving requests.

For production you would probably use a migration script that runs before you start your app. 🤓

## Response model

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/response-model.md)

You can declare the type used for the response by annotating the *path operation function* return type.

You can use type annotations the same way you would for input data in function parameters, you can use Pydantic models, lists, dictionaries, scalar values like integers, booleans, etc.

Validate the returned data.

If the data is invalid (e.g. you are missing a field), it means that *your* app code is broken, not returning what it should, and it will return a server error instead of returning incorrect data. This way you and your clients can be certain that they will receive the data and the data shape expected.

Add a JSON Schema for the response, in the OpenAPI *path operation*.

This will be used by the automatic docs.

It will also be used by automatic client code generation tools.

Serialize the returned data to JSON using Pydantic, which is written in Rust, so it will be much faster.

It will limit and filter the output data to what is defined in the return type.

This is particularly important for security, we'll see more of that below.

There are some cases where you need or want to return some data that is not exactly what the type declares.

For example, you could want to return a dictionary or a database object, but declare it as a Pydantic model. This way the Pydantic model would do all the data documentation, validation, etc. for the object that you returned (e.g. a dictionary or database object).

If you added the return type annotation, tools and editors would complain with a (correct) error telling you that your function is returning a type (e.g. a dict) that is different from what you declared (e.g. a Pydantic model).

In those cases, you can use the *path operation decorator* parameter `response_model` instead of the return type.

Notice that `response_model` is a parameter of the "decorator" method (`get`, `post`, etc). Not of your *path operation function*, like all the parameters and body.

`response_model` receives the same type you would declare for a Pydantic model field, so, it can be a Pydantic model, but it can also be, e.g. a `list` of Pydantic models, like `List[Item]`.

FastAPI will use this `response_model` to do all the data documentation, validation, etc. and also to convert and filter the output data to its type declaration.

If you have strict type checks in your editor, mypy, etc, you can declare the function return type as `Any`.

That way you tell the editor that you are intentionally returning anything. But FastAPI will still do the data documentation, validation, filtering, etc. with the `response_model`.

If you declare both a return type and a `response_model`, the `response_model` will take priority and be used by FastAPI.

This way you can add correct type annotations to your functions even when you are returning a type different than the response model, to be used by the editor and tools like mypy. And still you can have FastAPI do the data validation, documentation, etc. using the `response_model`.

You can also use `response_model=None` to disable creating a response model for that *path operation*, you might need to do it if you are adding type annotations for things that are not valid Pydantic fields, you will see an example of that in one of the sections below.

To use `EmailStr`, first install `email-validator`.

```console
$ uv add email-validator
```

Now, whenever a browser is creating a user with a password, the API will return the same password in the response.

## Handling errors

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/handling-errors.md)

There are many situations in which you need to report an error to a client that is using your API.

This client could be a browser with a frontend, a code from someone else, an IoT device, etc.

The client doesn't have enough privileges for that operation.

The client doesn't have access to that resource.

The item the client was trying to access doesn't exist.

In these cases, you would normally return an HTTP status code in the range of 400 (from 400 to 499).

This is similar to the 200 HTTP status codes (from 200 to 299). Those "200" status codes mean that somehow there was a "success" in the request.

The status codes in the 400 range mean that there was an error from the client.

Remember all those "404 Not Found" errors (and jokes)?

To return HTTP responses with errors to the client you use `HTTPException`.

`HTTPException` is a normal Python exception with additional data relevant for APIs.

Because it's a Python exception, you don't `return` it, you `raise` it.

This also means that if you are inside a utility function that you are calling inside of your *path operation function*, and you raise the `HTTPException` from inside of that utility function, it won't run the rest of the code in the *path operation function*, it will terminate that request right away and send the HTTP error from the `HTTPException` to the client.

The benefit of raising an exception over returning a value will be more evident in the section about Dependencies and Security.

If the client requests  (an item_id "foo"), that client will receive an HTTP status code of 200, and a JSON response of:

```json
{
  "item": "The Foo Wrestlers"
}
```

But if the client requests  (a non-existent item_id "bar"), that client will receive an HTTP status code of 404 (the "not found" error), and a JSON response of:

```json
{
  "detail": "Item not found"
}
```

When raising an `HTTPException`, you can pass any value that can be converted to JSON as the parameter `detail`, not only `str`.

You could pass a `dict`, a `list`, etc.

They are handled automatically by FastAPI and converted to JSON.

There are some situations where it's useful to be able to add custom headers to the HTTP error. For example, for some types of security.

You probably won't need to use it directly in your code.

You can add custom exception handlers with the same exception utilities from Starlette.

Let's say you have a custom exception `UnicornException` that you (or a library you use) might `raise`.

And you want to handle this exception globally with FastAPI.

Here, if you request `/unicorns/yolo`, the *path operation* will `raise` a `UnicornException`.

But it will be handled by the `unicorn_exception_handler`.

So, you will receive a clean error, with an HTTP status code of `418` and a JSON content of:

```json
{"message": "Oops! yolo did something. There goes a rainbow..."}
```

You could also use `from starlette.requests import Request` and `from starlette.responses import JSONResponse`.

FastAPI provides the same `starlette.responses` as `fastapi.responses` just as a convenience for you, the developer. But most of the available responses come directly from Starlette. The same with `Request`.

FastAPI has some default exception handlers.

These handlers are in charge of returning the default JSON responses when you `raise` an `HTTPException` and when the request has invalid data.

You can override these exception handlers with your own.

When a request contains invalid data, FastAPI internally raises a `RequestValidationError`.

And it also includes a default exception handler for it.

The exception handler will receive a `Request` and the exception.

Now, if you go to `/items/foo`, instead of getting the default JSON error with:

```json
{
    "detail": [
        {
            "loc": [
                "path",
                "item_id"
            ],
            "msg": "value is not a valid integer",
            "type": "type_error.integer"
        }
    ]
}
```

you will get a text version, with:

```
Validation errors:
Field: ('path', 'item_id'), Error: Input should be a valid integer, unable to parse string as an integer
```

## Background tasks

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/background-tasks.md)

You can define background tasks to be run *after* returning a response.

This is useful for operations that need to happen after a request, but that the client doesn't really have to be waiting for the operation to complete before receiving the response.

As connecting to an email server and sending an email tends to be "slow" (several seconds), you can return the response right away and send the email notification in the background.

For example, let's say you receive a file that must go through a slow process, you can return a response of "Accepted" (HTTP 202) and process the file in the background.

FastAPI will create the object of type `BackgroundTasks` for you and pass it as that parameter.

Create a function to be run as the background task.

It is just a standard function that can receive parameters.

It can be an `async def` or normal `def` function, FastAPI will know how to handle it correctly.

In this case, the task function will write to a file (simulating sending an email).

A task function to be run in the background (`write_notification`).

Any sequence of arguments that should be passed to the task function in order (`email`).

Any keyword arguments that should be passed to the task function (`message="some notification"`).

Using `BackgroundTasks` also works with the dependency injection system, you can declare a parameter of type `BackgroundTasks` at multiple levels: in a *path operation function*, in a dependency (dependable), in a sub-dependency, etc.

In this example, the messages will be written to the `log.txt` file *after* the response is sent.

If there was a query in the request, it will be written to the log in a background task.

And then another background task generated at the *path operation function* will write a message using the `email` path parameter.

The class `BackgroundTasks` comes directly from `starlette.background`.

By only using `BackgroundTasks` (and not `BackgroundTask`), it's then possible to use it as a *path operation function* parameter and have FastAPI handle the rest for you, just like when using the `Request` object directly.

It's still possible to use `BackgroundTask` alone in FastAPI, but you have to create the object in your code and return a Starlette `Response` including it.

You can see more details in Starlette's official docs for Background Tasks.

If you need to perform heavy background computation and you don't necessarily need it to be run by the same process (for example, you don't need to share memory, variables, etc), you might benefit from using other bigger tools like Celery.

They tend to require more complex configurations, a message/job queue manager, like RabbitMQ or Redis, but they allow you to run background tasks in multiple processes, and especially, in multiple servers.

But if you need to access variables and objects from the same FastAPI app, or you need to perform small background tasks (like sending an email notification), you can simply just use `BackgroundTasks`.

## Body nested models

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/body-nested-models.md)

With FastAPI, you can define, validate, document, and use arbitrarily deeply nested models (thanks to Pydantic).

This will make `tags` be a list, although it doesn't declare the type of the elements of the list.

To declare types that have type parameters (internal types), like `list`, `dict`, `tuple`, pass the internal type(s) as "type parameters" using square brackets: `[` and `]`

```python
my_list: list[str]
```

That's all standard Python syntax for type declarations.

Use that same standard syntax for model attributes with internal types.

But then we think about it, and realize that tags shouldn't repeat, they would probably be unique strings.

And Python has a special data type for sets of unique items, the `set`.

With this, even if you receive a request with duplicate data, it will be converted to a set of unique items.

And whenever you output that data, even if the source had duplicates, it will be output as a set of unique items.

And it will be annotated / documented accordingly too.

Each attribute of a Pydantic model has a type.

But that type can itself be another Pydantic model.

So, you can declare deeply nested JSON "objects" with specific attribute names, types and validations.

All that, arbitrarily nested.

This would mean that FastAPI would expect a body similar to:

```json
{
    "name": "Foo",
    "description": "The pretender",
    "price": 42.0,
    "tax": 3.2,
    "tags": ["rock", "metal", "bar"],
    "image": {
        "url": "http://example.com/baz.jpg",
        "name": "The Foo live"
    }
}
```

Editor support (completion, etc.), even for nested models

Apart from normal singular types like `str`, `int`, `float`, etc. you can use more complex singular types that inherit from `str`.

The string will be checked to be a valid URL, and documented in JSON Schema / OpenAPI as such.

This will expect (convert, validate, document, etc.) a JSON body like:

```json
{
    "name": "Foo",
    "description": "The pretender",
    "price": 42.0,
    "tax": 3.2,
    "tags": [
        "rock",
        "metal",
        "bar"
    ],
    "images": [
        {
            "url": "http://example.com/baz.jpg",
            "name": "The Foo live"
        },
        {
            "url": "http://example.com/dave.jpg",
            "name": "The Baz"
        }
    ]
}
```

Notice how the `images` key now has a list of image objects.

Notice how `Offer` has a list of `Item`s, which in turn have an optional list of `Image`s

If the top level value of the JSON body you expect is a JSON `array` (a Python `list`), you can declare the type in the parameter of the function, the same as in Pydantic models:

```python
images: list[Image]
```

And you get editor support everywhere.

You couldn't get this kind of editor support if you were working directly with `dict` instead of Pydantic models.

But you don't have to worry about them either, incoming dicts are converted automatically and your output is converted automatically to JSON too.

You can also declare a body as a `dict` with keys of some type and values of some other type.

This way, you don't have to know beforehand what the valid field/attribute names are (as would be the case with Pydantic models).

This would be useful if you want to receive keys that you don't already know.

Another useful case is when you want to have keys of another type (e.g., `int`).

That's what we are going to see here.

Keep in mind that JSON only supports `str` as keys.

But Pydantic has automatic data conversion.

## Dependencies

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/dependencies/index.md)

FastAPI has a very powerful but intuitive Dependency Injection system.

It is designed to be very simple to use, and to make it very easy for any developer to integrate other components with FastAPI.

"Dependency Injection" means, in programming, that there is a way for your code (in this case, your *path operation functions*) to declare things that it requires to work and use: "dependencies".

And then, that system (in this case FastAPI) will take care of doing whatever is needed to provide your code with those needed dependencies ("inject" the dependencies).

Have shared logic (the same code logic again and again).

Enforce security, authentication, role requirements, etc.

All these, while minimizing code repetition.

Let's see a very simple example. It will be so simple that it is not very useful, for now.

But this way we can focus on how the Dependency Injection system works.

Let's first focus on the dependency.

And it has the same shape and structure that all your *path operation functions* have.

You can think of it as a *path operation function* without the "decorator" (without the `@app.get("/some-path")`).

And it can return anything you want.

An optional query parameter `q` that is a `str`.

An optional query parameter `skip` that is an `int`, and by default is `0`.

An optional query parameter `limit` that is an `int`, and by default is `100`.

And then it just returns a `dict` containing those values.

FastAPI added support for `Annotated` (and started recommending it) in version 0.95.0.

If you have an older version, you would get errors when trying to use `Annotated`.

Make sure you Upgrade the FastAPI version to at least 0.95.1 before using `Annotated`.

Although you use `Depends` in the parameters of your function the same way you use `Body`, `Query`, etc, `Depends` works a bit differently.

You only give `Depends` a single parameter.

This parameter must be something like a function.

You don't call it directly (don't add the parenthesis at the end), you just pass it as a parameter to `Depends()`.

And that function takes parameters in the same way that *path operation functions* do.

Calling your dependency ("dependable") function with the correct parameters.

Get the result from your function.

Assign that result to the parameter in your *path operation function*.

```text
graph TB

common_parameters(["common_parameters"])
read_items["/items/"]
read_users["/users/"]

common_parameters --> read_items
common_parameters --> read_users
```

This way you write shared code once and FastAPI takes care of calling it for your *path operations*.

Notice that you don't have to create a special class and pass it somewhere to FastAPI to "register" it or anything similar.

You just pass it to `Depends` and FastAPI knows how to do the rest.

When you need to use the `common_parameters()` dependency, you have to write the whole parameter with the type annotation and `Depends()`:

```python
commons: Annotated[dict, Depends(common_parameters)]
```

This is just standard Python, it's called a "type alias", it's actually not specific to FastAPI.

But because FastAPI is based on the Python standards, including `Annotated`, you can use this trick in your code. 😎

The dependencies will keep working as expected, and the best part is that the type information will be preserved, which means that your editor will be able to keep providing you with autocompletion, inline errors, etc. The same for other tools like `mypy`.

This will be especially useful when you use it in a large code base where you use the same dependencies over and over again in many *path operations*.

## Bigger applications

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/bigger-applications.md)

If you are building an application or a web API, it's rarely the case that you can put everything in a single file.

FastAPI provides a convenience tool to structure your application while keeping all the flexibility.

If you come from Flask, this would be the equivalent of Flask's Blueprints.

Let's say you have a file structure like this:

```
.
├── app
│   ├── __init__.py
│   ├── main.py
│   ├── dependencies.py
│   └── routers
│   │   ├── __init__.py
│   │   ├── items.py
│   │   └── users.py
│   └── internal
│       ├── __init__.py
│       └── admin.py
```

There are several `init.py` files: one in each directory or subdirectory.

This is what allows importing code from one file into another.

For example, in `app/main.py` you could have a line like:

```
from app.routers import items
```

The `app` directory contains everything. And it has an empty file `app/init.py`, so it is a "Python package" (a collection of "Python modules"): `app`.

It contains an `app/main.py` file. As it is inside a Python package (a directory with a file `init.py`), it is a "module" of that package: `app.main`.

There's also an `app/dependencies.py` file, just like `app/main.py`, it is a "module": `app.dependencies`.

There's a subdirectory `app/routers/` with another file `init.py`, so it's a "Python subpackage": `app.routers`.

The file `app/routers/items.py` is inside a package, `app/routers/`, so, it's a submodule: `app.routers.items`.

The same with `app/routers/users.py`, it's another submodule: `app.routers.users`.

There's also a subdirectory `app/internal/` with another file `init.py`, so it's another "Python subpackage": `app.internal`.

And the file `app/internal/admin.py` is another submodule: `app.internal.admin`.

The same file structure with comments:

```bash
.
├── app                  # "app" is a Python package
│   ├── __init__.py      # this file makes "app" a "Python package"
│   ├── main.py          # "main" module, e.g. import app.main
│   ├── dependencies.py  # "dependencies" module, e.g. import app.dependencies
│   └── routers          # "routers" is a "Python subpackage"
│   │   ├── __init__.py  # makes "routers" a "Python subpackage"
│   │   ├── items.py     # "items" submodule, e.g. import app.routers.items
│   │   └── users.py     # "users" submodule, e.g. import app.routers.users
│   └── internal         # "internal" is a "Python subpackage"
│       ├── __init__.py  # makes "internal" a "Python subpackage"
│       └── admin.py     # "admin" submodule, e.g. import app.internal.admin
```

Let's say the file dedicated to handling just users is the submodule at `/app/routers/users.py`.

You want to have the *path operations* related to your users separated from the rest of the code, to keep it organized.

But it's still part of the same FastAPI application/web API (it's part of the same "Python Package").

You can create the *path operations* for that module using `APIRouter`.

And then you use it to declare your *path operations*.

You can think of `APIRouter` as a "mini `FastAPI`" class.

All the same options are supported.

All the same `parameters`, `responses`, `dependencies`, `tags`, etc.

In this example, the variable is called `router`, but you can name it however you want.

We are going to include this `APIRouter` in the main `FastAPI` app, but first, let's check the dependencies and another `APIRouter`.

We see that we are going to need some dependencies used in several places of the application.

So we put them in their own `dependencies` module (`app/dependencies.py`).

We are using an invented header to simplify this example.

But in real cases you will get better results using the integrated Security utilities.

Let's say you also have the endpoints dedicated to handling "items" from your application in the module at `app/routers/items.py`.

It's all the same structure as with `app/routers/users.py`.

But we want to be smarter and simplify the code a bit.

`dependencies`: they all need that `X-Token` dependency we created.

So, instead of adding all that to each *path operation*, we can add it to the `APIRouter`.

So, the prefix in this case is `/items`.

We can also add a list of `tags` and extra `responses` that will be applied to all the *path operations* included in this router.

And we can add a list of `dependencies` that will be added to all the *path operations* in the router and will be executed/solved for each request made to them.

Note that, much like dependencies in *path operation decorators*, no value will be passed to your *path operation function*.

They will be marked with a list of tags that contain a single string `"items"`.

These "tags" are especially useful for the automatic interactive documentation systems (using OpenAPI).

All of them will include the predefined `responses`.

## Query params str validations

[Source · fastapi/fastapi](https://github.com/fastapi/fastapi/blob/master/docs/en/docs/tutorial/query-params-str-validations.md)

FastAPI allows you to declare additional information and validation for your parameters.

The query parameter `q` is of type `str | None`, that means that it's of type `str` but could also be `None`, and indeed, the default value is `None`, so FastAPI will know it's not required.

Having `str | None` will allow your editor to give you better support and detect errors.

We are going to enforce that even though `q` is optional, whenever it is provided, its length doesn't exceed 50 characters.

Remember I told you before that `Annotated` can be used to add metadata to your parameters in the Python Types Intro?

Now it's the time to use it with FastAPI. 🚀

We had this type annotation:

```python
q: str | None = None
```

What we will do is wrap that with `Annotated`, so it becomes:

```python
q: Annotated[str | None] = None
```

Both of those versions mean the same thing, `q` is a parameter that can be a `str` or `None`, and by default, it is `None`.

Now let's jump to the fun stuff. 🎉

Notice that the default value is still `None`, so the parameter is still optional.

But now, having `Query(max_length=50)` inside of `Annotated`, we are telling FastAPI that we want it to have additional validation for this value, we want it to have maximum 50 characters. 😎

Here we are using `Query()` because this is a query parameter. Later we will see others like `Path()`, `Body()`, `Header()`, and `Cookie()`, that also accept the same arguments as `Query()`.

Validate the data making sure that the max length is 50 characters

Show a clear error for the client when the data is not valid

Document the parameter in the OpenAPI schema *path operation* (so it will show up in the automatic docs UI)

Previous versions of FastAPI (before 0.95.0) required you to use `Query` as the default value of your parameter, instead of putting it in `Annotated`, there's a high chance that you will see code using it around, so I'll explain it to you.

For new code and whenever possible, use `Annotated` as explained above. There are multiple advantages (explained below) and no disadvantages. 🍰

As in this case (without using `Annotated`) we have to replace the default value `None` in the function with `Query()`, we now need to set the default value with the parameter `Query(default=None)`, it serves the same purpose of defining that default value (at least for FastAPI).

```python
q: str | None = Query(default=None)
```

But the `Query` version declares it explicitly as being a query parameter.

Then, we can pass more parameters to `Query`. In this case, the `max_length` parameter that applies to strings:

```python
q: str | None = Query(default=None, max_length=50)
```

This will validate the data, show a clear error when the data is not valid, and document the parameter in the OpenAPI schema *path operation*.

Keep in mind that when using `Query` inside of `Annotated` you cannot use the `default` parameter for `Query`.

Instead, use the actual default value of the function parameter. Otherwise, it would be inconsistent.

For example, this is not allowed:

```python
q: Annotated[str, Query(default="rick")] = "morty"
```

So, you would use (preferably):

```python
q: Annotated[str, Query()] = "rick"
```

Using `Annotated` is recommended instead of the default value in function parameters, it is better for multiple reasons. 🤓

The default value of the function parameter is the actual default value, that's more intuitive with Python in general. 😌

You could call that same function in other places without FastAPI, and it would work as expected. If there's a required parameter (without a default value), your editor will let you know with an error, Python will also complain if you run it without passing the required parameter.

When you don't use `Annotated` and instead use the (old) default value style, if you call that function without FastAPI in other places, you have to remember to pass the arguments to the function for it to work correctly, otherwise the values will be different from what you expect (e.g. `QueryInfo` or something similar instead of `str`). And your editor won't complain, and Python won't complain running that function, only when the operations inside error out.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- fastapi/fastapi contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
