# Flask Cheat Sheet

**Flask 3 · Python · 5000**

Create Python APIs with Flask factories, blueprints, request contexts, Jinja templates and tests. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Flask commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. For HTTP checks, start your local server in another terminal. Adjust the port and path to your application. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://flask.palletsprojects.com/en/stable/cli/) · 32 commands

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

**Change** · Install Flask in the active environment. Place the starter app.py in your working directory.

```bash
python -m pip install 'Flask~=3.1'
```

**Check** · Confirm the interpreter path points into .venv before changing dependencies.

```bash
python -c "import sys; print(sys.executable)"
```

**Check** · Inspect the installed framework version and installation directory together.

```bash
python -m pip show Flask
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

### Application discovery

**Check** · Show Python, Flask and Werkzeug versions together for debugging.

```bash
python -m flask --version
```

**Check** · List endpoints and methods to verify blueprint registration before requesting a URL.

```bash
python -m flask --app app routes
```

**Check** · Sort by URL path to spot duplicate prefixes across blueprints.

```bash
python -m flask --app app routes --sort rule
```

**Check** · Include automatic HEAD and OPTIONS methods when investigating client errors.

```bash
python -m flask --app app routes --all-methods
```

**Change** · Start the development listener on localhost port 5000 using the app module.

```bash
python -m flask --app app run
```

**Change** · Choose a different port when another process occupies 5000.

```bash
python -m flask --app app run --port 5050
```

**Change** · Prevent process restarts while tracing initialization code.

```bash
python -m flask --app app run --no-reload
```

**Change** · Inspect objects in the application context. Avoid mutating live data during interactive debugging.

```bash
python -m flask --app app shell
```

**Change** · Monitor a local configuration file in addition to Python modules when reloading is enabled.

```bash
python -m flask --app app run --extra-files settings.toml
```

### Local HTTP checks

**Check** · Check response status and headers on a running local app. A 404 still confirms that the listener is responding.

```bash
curl -i http://127.0.0.1:5000/
```

**Check** · Print only the status for a lightweight smoke check. Add an explicit comparison before making it a release gate.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5000/
```

**Check** · Request the task collection as JSON. Adjust the path if a global prefix or blueprint mounts it elsewhere.

```bash
curl -i -H 'Accept: application/json' http://127.0.0.1:5000/tasks
```

**Check** · Check how the handler processes pagination. Quoting the URL keeps the shell from treating the ampersand as a background operator.

```bash
curl -i 'http://127.0.0.1:5000/tasks?page=2&limit=5'
```

**Check** · Inspect the fallback response. An API should return a useful status without exposing a development stack trace.

```bash
curl -i http://127.0.0.1:5000/no-such-route
```

**Check** · Send HEAD to inspect caching and content headers without downloading a body. A 405 indicates the method is unavailable.

```bash
curl -I http://127.0.0.1:5000/
```

### Run the three examples

**Change** · Install only the dependencies for these exercises in the examples directory. Keep this environment separate from application dependencies.

```bash
python -m pip install -r requirements.txt
```

**Change** · Read a typed query. The requested limits resolve to 10 and 50. See Working examples for file placement and prerequisites.

```bash
python query.py
```

**Change** · Mount a versioned endpoint. The unprefixed URL returns 404 and the versioned URL returns JSON. See Working examples for file placement and prerequisites.

```bash
python blueprint.py
```

**Change** · Test a custom CLI command. The command prints Hello Ada. See Working examples for file placement and prerequisites.

```bash
python command.py
```

## Working examples

Open the extracted examples directory. Create and activate a separate Python 3.12 virtual environment and install the packages below. Run each file as a separate process so test settings do not carry over.

Install example dependencies

```bash
python -m pip install -r requirements.txt
```

### 1. Read a typed query

The conversion callback handles invalid integers by returning the supplied default. Clamp the result so a client cannot request an unbounded list.

Save as query.py and run python query.py.

```python
from flask import Flask, request
app = Flask(__name__)

@app.get('/')
def index():
    n = request.args.get('limit', 10, type=int)
    return {'limit': max(1, min(n, 50))}

with app.test_client() as client:
    for n in ['abc', '100']:
        print(client.get('/', query_string={'limit': n}).json)
```

> **Expected result** · The requested limits resolve to 10 and 50.

### 2. Mount a versioned endpoint

Create the route on a blueprint before registration. Applying a URL prefix at registration keeps the same route reusable in a different application factory.

Save as blueprint.py and run python blueprint.py.

```python
from flask import Flask, Blueprint
api = Blueprint('api', __name__)

@api.get('/status')
def status():
    return {'ready': True}

app = Flask(__name__)
app.register_blueprint(api, url_prefix='/v1')
client = app.test_client()
print(client.get('/status').status_code, client.get('/v1/status').json)
```

> **Expected result** · The unprefixed URL returns 404 and the versioned URL returns JSON.

### 3. Test a custom CLI command

Register a Click command on the app and invoke it with the Flask test runner. Assert the exit code before using output so failures cannot be mistaken for normal text.

Save as command.py and run python command.py.

```python
import click
from flask import Flask
app = Flask(__name__)

@app.cli.command()
@click.argument('name')
def greet(name):
    click.echo(f'Hello {name}')

result = app.test_cli_runner().invoke(args=['greet', 'Ada'])
assert result.exit_code == 0
print(result.output.strip())
```

> **Expected result** · The command prints Hello Ada.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `Flask` | Application object |
| `request` | Current HTTP request |
| `jsonify` | Build a JSON response |
| `Blueprint` | Group related routes |
| `g` | Context-local storage |
| `test_client` | Exercise a route in-process |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files. These commands use a POSIX shell. In Windows PowerShell activate the environment with `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install flask pytest
python -m flask --app app run
```

### Starter file

Save the following in `app.py`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Use an application factory to give each test its own data. The list is captured by the route functions. Restarting the process clears it.

```python
from flask import Flask, jsonify, request

def create_app():
    app = Flask(__name__)
    rows = []

    @app.get("/tasks")
    def index():
        q = request.args.get("q", "").casefold()
        return jsonify([t for t in rows if q in t["title"].casefold()])

    @app.post("/tasks")
    def create():
        body = request.get_json()
        title = body.get("title") if isinstance(body, dict) else None
        if not isinstance(title, str) or not title.strip():
            return jsonify(error="title required"), 400
        task = dict(id=len(rows) + 1, title=title.strip(), done=False)
        rows.append(task)
        return jsonify(task), 201

    @app.get("/tasks/<int:task_id>")
    def detail(task_id):
        task = next((t for t in rows if t["id"] == task_id), None)
        if task is None:
            return jsonify(error="not found"), 404
        return jsonify(task)

    return app
```

## Group routes with a blueprint
Save reports.py beside app.py. Import reports and call app.register_blueprint(reports) before returning the application.
```python
from flask import Blueprint, jsonify
reports = Blueprint("reports", __name__, url_prefix="/reports")

@reports.get("/status")
def status():
    return jsonify(available=True)
```

## Serve a template
Create templates/tasks.html and return render_template("tasks.html", rows=rows) from an additional page route. Jinja escapes HTML values by default for this file type.
```html
<ul>
{% for task in rows %}
  <li>{{ task.title }}</li>
{% else %}
  <li>No tasks yet</li>
{% endfor %}
</ul>
```

## Request timing
Register these functions inside create_app. The g value belongs to the active context and is discarded after the request.
```python
from flask import g
from time import perf_counter

@app.before_request
def start():
    g.started = perf_counter()

@app.after_request
def finish(response):
    elapsed = 1000 * (perf_counter() - g.started)
    response.headers["Server-Timing"] = f"app;dur={elapsed:.2f}"
    return response
```

## Factory test
Save test_app.py and run python -m pytest. Each invocation gets a new app.
```python
from app import create_app

def test_tasks():
    client = create_app().test_client()
    assert client.post("/tasks", json={}).status_code == 400
    r = client.post("/tasks", json={"title": " Read "})
    assert r.status_code == 201
    assert client.get("/tasks/1").json["title"] == "Read"
    assert client.get("/tasks/2").status_code == 404
```

## Exercise the HTTP contract

Start the server, then use a second POSIX shell. These requests target the starter before the extensions. Pass ?q=rea on the GET request to check case-insensitive matching.

### Create and read

```bash
url=http://localhost:5000/tasks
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
| The response is 415 | Send JSON with Content-Type application/json or use the test client's json argument. |
| Working outside request context | Read request inside the view and pass ordinary values into helper functions. |

## Further reading

- [Flask documentation](https://flask.palletsprojects.com/en/stable/quickstart/)
- [Compare with Django](../django/)
- [Compare with FastAPI](../fastapi/)


## Practice lab

### A test passes only after another test

Create two applications from a factory with separate temporary databases. Insert one record through the first test client and request the list through the second. If the record leaks across, inspect module-level state and teardown behavior.

## Flask reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Views

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/views.rst)

### Class-based Views

A class-based view is a class that acts as a view function. Because it is a class, different instances of the class can be created with different arguments, to change the behavior of the view. This is also known as generic, reusable, or pluggable views.

An example of where this is useful is defining a class that creates an API based on the database model it is initialized with.

For more complex API behavior and customization, look into the various API extensions for Flask.

### Basic Reusable View

Let's walk through an example converting a view function to a view class. We start with a view function that queries a list of users then renders a template to show the list.

```python
@app.route("/users/")
def user_list():
    users = User.query.all()
    return render_template("users.html", users=users)
```

This works for the user model, but let's say you also had more models that needed list pages. You'd need to write another view function for each model, even though the only thing that would change is the model and template name.

Instead, you can write a View subclass that will query a model and render a template. As the first step, we'll convert the view to a class without any customization.

```python
from flask.views import View

class UserList(View):
    def dispatch_request(self):
        users = User.query.all()
        return render_template("users.html", objects=users)

app.add_url_rule("/users/", view_func=UserList.as_view("user_list"))
```

The View.dispatch_request method is the equivalent of the view function. Calling View.as_view method will create a view function that can be registered on the app with its flask.Flask.add_url_rule method. The first argument to `as_view` is the name to use to refer to the view with flask.url_for.

You can't decorate the class with `@app.route()` the way you'd do with a basic view function.

Next, we need to be able to register the same view class for different models and templates, to make it more useful than the original function. The class will take two arguments, the model and template, and store them on `self`. Then `dispatch_request` can reference these instead of hard-coded values.

```python
class ListView(View):
    def __init__(self, model, template):
        self.model = model
        self.template = template

    def dispatch_request(self):
        items = self.model.query.all()
        return render_template(self.template, items=items)
```

Remember, we create the view function with `View.as_view()` instead of creating the class directly. Any extra arguments passed to `as_view` are then passed when creating the class. Now we can register the same view to handle multiple models.

```python
app.add_url_rule(
    "/users/",
    view_func=ListView.as_view("user_list", User, "users.html"),
)
app.add_url_rule(
    "/stories/",
    view_func=ListView.as_view("story_list", Story, "stories.html"),
)
```

### URL Variables

Any variables captured by the URL are passed as keyword arguments to the `dispatch_request` method, as they would be for a regular view function.

```python
class DetailView(View):
    def __init__(self, model):
        self.model = model
        self.template = f"{model.__name__.lower()}/detail.html"

    def dispatch_request(self, id)
        item = self.model.query.get_or_404(id)
        return render_template(self.template, item=item)

app.add_url_rule(
    "/users/<int:id>",
    view_func=DetailView.as_view("user_detail", User)
)
```

### View Lifetime and self

By default, a new instance of the view class is created every time a request is handled. This means that it is safe to write other data to `self` during the request, since the next request will not see it, unlike other forms of global state.

However, if your view class needs to do a lot of complex initialization, doing it for every request is unnecessary and can be inefficient. To avoid this, set View.init_every_request to `False`, which will only create one instance of the class and use it for every request. In this case, writing to `self` is not safe. If you need to store data during the request, use flask.g instead.

In the `ListView` example, nothing writes to `self` during the request, so it is more efficient to create a single instance.

```python
class ListView(View):
    init_every_request = False

    def __init__(self, model, template):
        self.model = model
        self.template = template

    def dispatch_request(self):
        items = self.model.query.all()
        return render_template(self.template, items=items)
```

Different instances will still be created each for each `as_view` call, but not for each request to those views.

### View Decorators

The view class itself is not the view function. View decorators need to be applied to the view function returned by `as_view`, not the class itself. Set View.decorators to a list of decorators to apply.

```python
class UserList(View):
    decorators = [cache(minutes=2), login_required]

app.add_url_rule('/users/', view_func=UserList.as_view())
```

If you didn't set `decorators`, you could apply them manually instead. This is equivalent to:

```python
view = UserList.as_view("users_list")
view = cache(minutes=2)(view)
view = login_required(view)
app.add_url_rule('/users/', view_func=view)
```

### Method Hints

A common pattern is to register a view with `methods=["GET", "POST"]`, then check `request.method == "POST"` to decide what to do. Setting View.methods is equivalent to passing the list of methods to `add_url_rule` or `route`.

This is equivalent to the following, except further subclasses can inherit or change the methods.

### Method Dispatching and APIs

For APIs it can be helpful to use a different function for each HTTP method. MethodView extends the basic View to dispatch to different methods of the class based on the request method. Each HTTP method maps to a method of the class with the same (lowercase) name.

MethodView automatically sets View.methods based on the methods defined by the class. It even knows how to handle subclasses that override or define other methods.

We can make a generic `ItemAPI` class that provides get (detail), patch (edit), and delete methods for a given model. A `GroupAPI` can provide get (list) and post (create) methods.

This produces the following views, a standard REST API!

`/users/` `GET` List all users `/users/` `POST` Create a new user `/users/` `GET` Show a single user `/users/` `PATCH` Update a user `/users/` `DELETE` Delete a user `/stories/` `GET` List all stories `/stories/` `POST` Create a new story `/stories/` `GET` Show a single story `/stories/` `PATCH` Update a story `/stories/` `DELETE` Delete a story

## Config

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/config.rst)

### Configuration Handling

Applications need some kind of configuration. There are different settings you might want to change depending on the application environment like toggling the debug mode, setting the secret key, and other such environment-specific things.

The way Flask is designed usually requires the configuration to be available when the application starts up. You can hard code the configuration in the code, which for many small applications is not actually that bad, but there are better ways.

Independent of how you load your config, there is a config object available which holds the loaded configuration values: The flask.Flask.config attribute of the flask.Flask object. This is the place where Flask itself puts certain configuration values and also where extensions can put their configuration values. But this is also where you can have your own configuration.

### Configuration Basics

app = Flask(name) app.config['TESTING'] = True

app.config.update( TESTING=True, SECRET_KEY='192b9bdd22ab9ed4d12e236c78afcb9a393ec15f71bbf5dc987d54727823bcbf' )

### Debug Mode

The DEBUG config value is special because it may behave inconsistently if changed after the app has begun setting up. In order to set debug mode reliably, use the `--debug` option on the `flask` or `flask run` command. `flask run` will use the interactive debugger and reloader by default in debug mode.

```text
$ flask --app hello run --debug
```

Using the option is recommended. While it is possible to set DEBUG in your config or code, this is strongly discouraged. It can't be read early by the `flask run` command, and some systems or extensions may have already configured themselves based on a previous value.

### Builtin Configuration Values

Whether debug mode is enabled. When using `flask run` to start the development server, an interactive debugger will be shown for unhandled exceptions, and the server will be reloaded when code changes. The flask.Flask.debug attribute maps to this config key. This is set with the `FLASK_DEBUG` environment variable. It may not behave as expected if set in code.

Do not enable debug mode when deploying in production.

Enable testing mode. Exceptions are propagated rather than handled by the app's error handlers. Extensions may also change their behavior to facilitate easier testing. You should enable this in your own tests.

Exceptions are re-raised rather than being handled by the app's error handlers. If not set, this is implicitly true if `TESTING` or `DEBUG` is enabled.

If there is no handler for an `HTTPException`-type exception, re-raise it to be handled by the interactive debugger instead of returning it as a simple error response.

Trying to access a key that doesn't exist from request dicts like `args` and `form` will return a 400 Bad Request error page. Enable this to treat the error as an unhandled exception instead so that you get the interactive debugger. This is a more specific version of `TRAP_HTTP_EXCEPTIONS`. If unset, it is enabled in debug mode.

Do not reveal the secret key when posting questions or committing code.

A list of old secret keys that can still be used for unsigning. This allows a project to implement key rotation without invalidating active sessions or other recently-signed secrets.

Keys should be removed after an appropriate period of time, as checking each additional key adds some overhead.

Order should not matter, but the default implementation will test the last key in the list first, so it might make sense to order oldest to newest.

Flask's built-in secure cookie session supports this. Extensions that use SECRET_KEY may not support this yet.

The name of the session cookie. Can be changed in case you already have a cookie with the same name.

The value of the `Domain` parameter on the session cookie. If not set, browsers will only send the cookie to the exact domain it was set from. Otherwise, they will send it to any subdomain of the given value as well.

Not setting this value is more restricted and secure than setting it.

If this is changed after the browser created a cookie is created with one setting, it may result in another being created. Browsers may send send both in an undefined order. In that case, you may want to change SESSION_COOKIE_NAME as well or otherwise invalidate old sessions.

Not set by default, does not fall back to `SERVER_NAME`.

The path that the session cookie will be valid for. If not set, the cookie will be valid underneath `APPLICATION_ROOT` or `/` if that is not set.

Browsers will not allow JavaScript access to cookies marked as "HTTP only" for security.

Browsers will only send cookies with requests over HTTPS if the cookie is marked "secure". The application must be served over HTTPS for this to make sense.

Browsers will send cookies based on the top-level document's domain, rather than only the domain of the document setting the cookie. This prevents third party cookies set in iframes from "leaking" between separate sites.

Browsers are beginning to disallow non-partitioned third party cookies, so you need to mark your cookies partitioned if you expect them to work in such embedded situations.

Enabling this implicitly enables SESSION_COOKIE_SECURE as well, as it is only valid when served over HTTPS.

Restrict how cookies are sent with requests from external sites. Can be set to `'Lax'` (recommended) or `'Strict'`. See security-cookie.

If `session.permanent` is true, the cookie's expiration will be set this number of seconds in the future. Can either be a datetime.timedelta or an `int`.

Flask's default cookie implementation validates that the cryptographic signature is not older than this value.

Control whether the cookie is sent with every response when `session.permanent` is true. Sending the cookie every time (the default) can more reliably keep the session from expiring, but uses more bandwidth. Non-permanent sessions are not affected.

When serving files, set the `X-Sendfile` header instead of serving the data with Flask. Some web servers, such as Apache, recognize this and serve the data more efficiently. This only makes sense when using such a server.

When serving files, set the cache control max age to this number of seconds. Can be a datetime.timedelta or an `int`. Override this value on a per-file basis using flask.Flask.get_send_file_max_age on the application or blueprint.

If `None`, `send_file` tells the browser to use conditional requests will be used instead of a timed cache, which is usually preferable.

## Docs · Testing

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/testing.rst)

### Testing Flask Applications

Flask provides utilities for testing an application. This documentation goes over techniques for working with different parts of the application in tests.

We will use the `pytest`_ framework to set up and run our tests.

```text
$ pip install pytest
```

The tutorial goes over how to write tests for 100% coverage of the sample Flaskr blog application. See the tutorial on tests for a detailed explanation of specific tests for an application.

### Identifying Tests

Tests are typically located in the `tests` folder. Tests are functions that start with `test_`, in Python modules that start with `test_`. Tests can also be further grouped in classes that start with `Test`.

It can be difficult to know what to test. Generally, try to test the code that you write, not the code of libraries that you use, since they are already tested. Try to extract complex behaviors as separate functions to test individually.

### Fixtures

Pytest *fixtures* allow writing pieces of code that are reusable across tests. A simple fixture returns a value, but a fixture can also do setup, yield a value, then do teardown. Fixtures for the application, test client, and CLI runner are shown below, they can be placed in `tests/conftest.py`.

If you're using an application factory, define an `app` fixture to create and configure an app instance. You can add code before and after the `yield` to set up and tear down other resources, such as creating and clearing a database.

If you're not using a factory, you already have an app object you can import and configure directly. You can still use an `app` fixture to set up and tear down resources.

### Sending Requests with the Test Client

The test client makes requests to the application without running a live server. Flask's client extends Werkzeug's client, see those docs for additional information.

The `client` has methods that match the common HTTP request methods, such as `client.get()` and `client.post()`. They take many arguments for building the request; you can find the full documentation in werkzeug.test.EnvironBuilder. Typically you'll use `path`, `query_string`, `headers`, and `data` or `json`.

To make a request, call the method the request should use with the path to the route to test. A werkzeug.test.TestResponse is returned to examine the response data. It has all the usual properties of a response object. You'll usually look at `response.data`, which is the bytes returned by the view. If you want to use text, Werkzeug 2.1 provides `response.text`, or use `response.get_data(as_text=True)`.

```python
def test_request_example(client):
    response = client.get("/posts")
    assert b"<h2>Hello, World!</h2>" in response.data
```

To send a request body in a POST or PUT request, pass a value to `data`. If raw bytes are passed, that exact body is used. Usually, you'll pass a dict to set form data.

```
To send form data, pass a dict to ``data``. The ``Content-Type`` header
will be set to ``multipart/form-data`` or
``application/x-www-form-urlencoded`` automatically.

If a value is a file object opened for reading bytes (``"rb"`` mode), it
will be treated as an uploaded file. To change the detected filename and
content type, pass a ``(file, filename, content_type)`` tuple. File
objects will be closed after making the request, so they do not need to
use the usual ``with open() as f:`` pattern.

It can be useful to store files in a ``tests/resources`` folder, then
use ``pathlib.Path`` to get files relative to the current test file.
```

### get the resources folder in the tests folder

resources = Path(file).parent / "resources"

```
JSON Data
```

To send JSON data, pass an object to `json`. The `Content-Type` header will be set to `application/json` automatically.

Similarly, if the response contains JSON data, the `response.json` attribute will contain the deserialized object.

```python
def test_json_data(client):
    response = client.post("/graphql", json={
        "query": """
            query User($id: String!) {
                user(id: $id) {
                    name
                    theme
                    picture_url
                }
            }
        """,
        variables={"id": 2},
    })
    assert response.json["data"]["user"]["name"] == "Flask"
```

### Following Redirects

By default, the client does not make additional requests if the response is a redirect. By passing `follow_redirects=True` to a request method, the client will continue to make requests until a non-redirect response is returned.

TestResponse.history is a tuple of the responses that led up to the final response. Each response has a werkzeug.test.TestResponse.request attribute which records the request that produced that response.

```python
def test_logout_redirect(client):
    response = client.get("/logout", follow_redirects=True)
    # Check that there was one redirect response.
    assert len(response.history) == 1
    # Check that the second request was to the index page.
    assert response.request.path == "/index"
```

### Accessing and Modifying the Session

To access Flask's context variables, mainly flask.session, use the client in a `with` statement. The app and request context will remain active *after* making a request, until the `with` block ends.

```python
from flask import session

def test_access_session(client):
    with client:
        client.post("/auth/login", data={"username": "flask"})
        # session is still accessible
        assert session["user_id"] == 1

    # session is no longer accessible
```

If you want to access or set a value in the session *before* making a request, use the client's flask.testing.FlaskClient.session_transaction method in a `with` statement. It returns a session object, and will save the session once the block ends.

```python
from flask import session

def test_modify_session(client):
    with client.session_transaction() as session:
        # set a user id without going through the login route
        session["user_id"] = 1

    # session is saved now

    response = client.get("/users/me")
    assert response.json["username"] == "flask"
```

### Running Commands with the CLI Runner

Flask provides flask.Flask.test_cli_runner to create a flask.testing.FlaskCliRunner, which runs CLI commands in isolation and captures the output in a click.testing.Result object. Flask's runner extends Click's runner, see those docs for additional information.

Use the runner's flask.testing.FlaskCliRunner.invoke method to call commands in the same way they would be called with the `flask` command from the command line.

### Tests that depend on an Active Context

You may have functions that are called from views or commands, that expect an active app context because they access.request,.session,.g, or.current_app. Rather than testing them by making a request or invoking the command, you can create and activate a context directly.

Use `with app.app_context()` to push an application context. For example, database extensions usually require an active app context to make queries.

Use `with app.test_request_context()` to push a request context. It takes the same arguments as the test client's request methods.

Creating a test request context doesn't run any of the Flask dispatching code, so `before_request` functions are not called. If you need to call these, usually it's better to make a full request instead. However, it's possible to call them manually.

## Appcontext

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/appcontext.rst)

### The App and Request Context

The context keeps track of data and objects during a request, CLI command, or other activity. Rather than passing this data around to every function, the.current_app,.g,.request, and.session proxies are accessed instead.

When handling a request, the context is referred to as the "request context" because it contains request data in addition to application data. Otherwise, such as during a CLI command, it is referred to as the "app context". During an app context,.current_app and.g are available, while during a request context.request and.session are also available.

### Purpose of the Context

The context and proxies help solve two development issues: circular imports, and passing around global data during a request.

The.Flask application object has attributes, such as.Flask.config, that are useful to access within views and other functions. However, importing the `app` instance within the modules in your project is prone to circular import issues. When using the app factory pattern or writing reusable blueprints or extensions there won't be an `app` instance to import at all.

When the application handles a request, it creates a.Request object. Because a *worker* handles only one request at a time, the request data can be considered global to that worker during that request. Passing it as an argument through every function during the request becomes verbose and redundant.

Flask solves these issues with the *active context* pattern. Rather than importing an `app` directly, or having to pass it and the request through to every single function, you import and access the proxies, which point to the currently active application and request data. This is sometimes referred to as "context local" data.

### Context During Setup

If you try to access.current_app,.g, or anything that uses it, outside an app context, you'll get this error message:

```pytb
RuntimeError: Working outside of application context.

Attempted to use functionality that expected a current application to be
set. To solve this, set up an app context using 'with app.app_context()'.
See the documentation on app context for more information.
```

If you see that error while configuring your application, such as when initializing an extension, you can push a context manually since you have direct access to the `app`. Use.Flask.app_context in a `with` block.

```python
def create_app():
    app = Flask(__name__)

    with app.app_context():
        init_db()

    return app
```

If you see that error somewhere else in your code not related to setting up the application, it most likely indicates that you should move that code into a view function or CLI command.

### Context During Testing

If you try to access.request,.session, or anything that uses it, outside a request context, you'll get this error message:

```pytb
RuntimeError: Working outside of request context.

Attempted to use functionality that expected an active HTTP request. See the
documentation on request context for more information.
```

This will probably only happen during tests. If you see that error somewhere else in your code not related to testing, it most likely indicates that you should move that code into a view function.

The primary way to solve this is to use.Flask.test_client to simulate a full request.

If you only want to unit test one function, rather than a full request, use.Flask.test_request_context in a `with` block.

### Visibility of the Context

The context will have the same lifetime as an activity, such as a request, CLI command, or `with` block. Various callbacks and signals registered with the app will be run during the context.

When a Flask application handles a request, it pushes a request context to set the active application and request data. When it handles a CLI command, it pushes an app context to set the active application. When the activity ends, it pops that context. Proxy objects like.request,.session,.g, and.current_app, are accessible while the context is pushed and active, and are not accessible after the context is popped.

The context is unique to each thread (or other worker type). The proxies cannot be passed to another worker, which has a different context space and will not know about the active context in the parent's space.

Besides being scoped to each worker, the proxy object has a separate type and identity than the proxied real object. In some cases you'll need access to the real object, rather than the proxy. Use the.LocalProxy._get_current_object method in those cases.

```python
app = current_app._get_current_object()
my_signal.send(app)
```

### Lifecycle of the Context

Flask dispatches a request in multiple stages which can affect the request, response, and how errors are handled. See /lifecycle for a list of all the steps, callbacks, and signals during each request. The following are the steps directly related to the context.

The app context is pushed, the proxies are available.

The.appcontext_pushed signal is sent.

The request is dispatched.

Any.Flask.teardown_request decorated functions are called.

The.request_tearing_down signal is sent.

Any.Flask.teardown_appcontext decorated functions are called.

The.appcontext_tearing_down signal is sent.

The app context is popped, the proxies are no longer available.

The.appcontext_popped signal is sent.

The teardown callbacks are called by the context when it is popped. They are called even if there is an unhandled exception during dispatch. They may be called multiple times in some test scenarios. This means there is no guarantee that any other parts of the request dispatch have run. Be sure to write these functions in a way that does not depend on other callbacks. All callbacks are called even if any raise an error.

### How the Context Works

Context locals are implemented using Python's contextvars and Werkzeug's werkzeug.local.LocalProxy. Python's contextvars are a low level structure to manage data local to a thread or coroutine. `LocalProxy` wraps the contextvar so that access to any attributes and methods is forwarded to the object stored in the contextvar.

The context is tracked like a stack, with the active context at the top of the stack. Flask manages pushing and popping contexts during requests, CLI commands, testing, `with` blocks, etc. The proxies access attributes on the active context.

Because it is a stack, other contexts may be pushed to change the proxies during an already active context. This is not a common pattern, but can be used in advanced use cases. For example, a Flask application can be used as WSGI middleware, calling another wrapped Flask app from a view.

## Blueprints

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/blueprints.rst)

### Modular Applications with Blueprints

Flask uses a concept of *blueprints* for making application components and supporting common patterns within an application or across applications. Blueprints can greatly simplify how large applications work and provide a central means for Flask extensions to register operations on applications. A Blueprint object works similarly to a Flask application object, but it is not actually an application. Rather it is a *blueprint* of how to construct or extend an application.

Factor an application into a set of blueprints. This is ideal for larger applications; a project could instantiate an application object, initialize several extensions, and register a collection of blueprints.

Register a blueprint on an application at a URL prefix and/or subdomain. Parameters in the URL prefix/subdomain become common view arguments (with defaults) across all view functions in the blueprint.

Register a blueprint multiple times on an application with different URL rules.

Provide template filters, static files, templates, and other utilities through blueprints. A blueprint does not have to implement applications or view functions.

Register a blueprint on an application for any of these cases when initializing a Flask extension.

A blueprint in Flask is not a pluggable app because it is not actually an application -- it's a set of operations which can be registered on an application, even multiple times. Why not have multiple application objects? You can do that (see /patterns/appdispatch), but your applications will have separate configs and will be managed at the WSGI layer.

Blueprints instead provide separation at the Flask level, share application config, and can change an application object as necessary with being registered. The downside is that you cannot unregister a blueprint once an application was created without having to destroy the whole application object.

### The Concept of Blueprints

The basic concept of blueprints is that they record operations to execute when registered on an application. Flask associates view functions with blueprints when dispatching requests and generating URLs from one endpoint to another.

### My First Blueprint

When you bind a function with the help of the `@simple_page.route` decorator, the blueprint will record the intention of registering the function `show` on the application when it's later registered. Additionally it will prefix the endpoint of the function with the name of the blueprint which was given to the Blueprint constructor (in this case also `simple_page`). The blueprint's name does not modify the URL, only the endpoint.

### Registering Blueprints

The first one is obviously from the application itself for the static files. The other two are for the `show` function of the `simple_page` blueprint. As you can see, they are also prefixed with the name of the blueprint and separated by a dot (`.`).

On top of that you can register blueprints multiple times though not every blueprint might respond properly to that. In fact it depends on how the blueprint is implemented if it can be mounted more than once.

### Nesting Blueprints

It is possible to register a blueprint on another blueprint.

```python
parent = Blueprint('parent', __name__, url_prefix='/parent')
child = Blueprint('child', __name__, url_prefix='/child')
parent.register_blueprint(child)
app.register_blueprint(parent)
```

The child blueprint will gain the parent's name as a prefix to its name, and child URLs will be prefixed with the parent's URL prefix.

```python
url_for('parent.child.create')
/parent/child/create
```

In addition a child blueprint's will gain their parent's subdomain, with their subdomain as prefix if present i.e.

```python
parent = Blueprint('parent', __name__, subdomain='parent')
child = Blueprint('child', __name__, subdomain='child')
parent.register_blueprint(child)
app.register_blueprint(parent)

url_for('parent.child.create', _external=True)
"child.parent.domain.tld"
```

Blueprint-specific before request functions, etc. registered with the parent will trigger for the child. If a child does not have an error handler that can handle a given exception, the parent's will be tried.

### Blueprint Resources

Blueprints can provide resources as well. Sometimes you might want to introduce a blueprint only for the resources it provides.

```
Like for regular applications, blueprints are considered to be contained
in a folder.  While multiple blueprints can originate from the same folder,
it does not have to be the case and it's usually not recommended.

The folder is inferred from the second argument to :class:`Blueprint` which
is usually `__name__`.  This argument specifies what logical Python
module or package corresponds to the blueprint.  If it points to an actual
Python package that package (which is a folder on the filesystem) is the
resource folder.  If it's a module, the package the module is contained in
will be the resource folder.  You can access the
:attr:`Blueprint.root_path` property to see what the resource folder is::

    >>> simple_page.root_path
    '/Users/username/TestProject/yourapplication'

To quickly open sources from this folder you can use the
:meth:`~Blueprint.open_resource` function::

    with simple_page.open_resource('static/style.css') as f:
        code = f.read()

Static Files
```

admin = Blueprint('admin', name, static_folder='static')

By default the rightmost part of the path is where it is exposed on the web. This can be changed with the `static_url_path` argument. Because the folder is called `static` here it will be available at the `url_prefix` of the blueprint + `/static`. If the blueprint has the prefix `/admin`, the static URL will be `/admin/static`.

url_for('admin.static', filename='style.css')

However, if the blueprint does not have a `url_prefix`, it is not possible to access the blueprint's static folder. This is because the URL would be `/static` in this case, and the application's `/static` route takes precedence. Unlike template folders, blueprint static folders are not searched if the file does not exist in the application static folder.

## Quickstart

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/quickstart.rst)

Eager to get started? This page gives a good introduction to Flask. Follow installation to set up a project and install Flask first.

### A Minimal Application

A minimal Flask application looks something like this:

```python
from flask import Flask

app = Flask(__name__)

@app.route("/")
def hello_world():
    return "<p>Hello, World!</p>"
```

So what did that code do?

First we imported the flask.Flask class. An instance of this class will be our WSGI application.

Next we create an instance of this class. The first argument is the name of the application's module or package. `name` is a convenient shortcut for this that is appropriate for most cases. This is needed so that Flask knows where to look for resources such as templates and static files.

We then use the flask.Flask.route decorator to tell Flask what URL should trigger our function.

The function returns the message we want to display in the user's browser. The default content type is HTML, so HTML in the string will be rendered by the browser.

Save it as hello.py or something similar. Make sure to not call your application flask.py because this would conflict with Flask itself.

To run the application, use the `flask` command or `python -m flask`. You need to tell the Flask where your application is with the `--app` option.

```text
$ flask --app hello run
 * Serving Flask app 'hello'
 * Running on http://127.0.0.1:5000 (Press CTRL+C to quit)
```

As a shortcut, if the file is named `app.py` or `wsgi.py`, you don't have to use `--app`. See /cli for more details.

This launches a very simple builtin server, which is good enough for testing but probably not what you want to use in production. For deployment options see deploying/index.

Now head over to and you should see your hello world greeting.

If another program is already using port 5000, you'll see `OSError: [Errno 98]` or `OSError: [WinError 10013]` when the server tries to start. See address-already-in-use for how to handle that.

If you run the server you will notice that the server is only accessible from your own computer, not from any other in the network. This is the default because in debugging mode a user of the application can execute arbitrary Python code on your computer.

This tells your operating system to listen on all public IPs.

### Debug Mode

The `flask run` command can do more than just start the development server. By enabling debug mode, the server will automatically reload if code changes, and will show an interactive debugger in the browser if an error occurs during a request.

The debugger allows executing arbitrary Python code from the browser. It is protected by a pin, but still represents a major security risk. Do not run the development server or debugger in a production environment.

To enable debug mode, use the `--debug` option.

```text
$ flask --app hello run --debug
 * Serving Flask app 'hello'
 * Debug mode: on
 * Running on http://127.0.0.1:5000 (Press CTRL+C to quit)
 * Restarting with stat
 * Debugger is active!
 * Debugger PIN: nnn-nnn-nnn
```

/server and /cli for information about running in debug mode.

/debugging for information about using the built-in debugger and other debuggers.

/logging and /errorhandling to log errors and display nice error pages.

### HTML Escaping

When returning HTML (the default response type in Flask), any user-provided values rendered in the output must be escaped to protect from injection attacks. HTML templates rendered with Jinja, introduced later, will do this automatically.

markupsafe.escape, shown here, can be used manually. It is omitted in most examples for brevity, but you should always be aware of how you're using untrusted data.

```python
from flask import request
from markupsafe import escape

@app.route("/hello")
def hello():
    name = request.args.get("name", "Flask")
    return f"Hello, {escape(name)}!"
```

If a user submits `/hello?name=`, escaping causes it to be rendered as text, rather than running the script in the user's browser.

### Routing

Modern web applications use meaningful URLs to help users. Users are more likely to like a page and come back if the page uses a meaningful URL they can remember and use to directly visit a page.

You can do more! You can make parts of the URL dynamic and attach multiple rules to a function.

The canonical URL for the `projects` endpoint has a trailing slash. It's similar to a folder in a file system. If you access the URL without a trailing slash (`/projects`), Flask redirects you to the canonical URL with the trailing slash (`/projects/`).

The canonical URL for the `about` endpoint does not have a trailing slash. It's similar to the pathname of a file. Accessing the URL with a trailing slash (`/about/`) produces a 404 "Not Found" error. This helps keep URLs unique for these resources, which helps search engines avoid indexing the same page twice.

with app.test_request_context(): print(url_for('index')) print(url_for('login')) print(url_for('login', next='/')) print(url_for('profile', username='John Doe'))

```

```

/ /login /login?next=/ /user/John%20Doe

```
HTTP Methods
```

Web applications use different HTTP methods when accessing URLs. You should familiarize yourself with the HTTP methods as you work with Flask. By default, a route only answers to `GET` requests. You can use the `methods` argument of the flask.Flask.route decorator to handle different HTTP methods.

You can also separate views for different methods into different functions. Flask provides a shortcut for decorating such routes with flask.Flask.get, flask.Flask.post, etc. for each common HTTP method.

```python
@app.get('/login')
def login_get():
    return show_the_login_form()

@app.post('/login')
def login_post():
    return do_the_login()
```

If `GET` is present, Flask automatically adds support for the `HEAD` method and handles `HEAD` requests according to the `HTTP RFC`_. Likewise, `OPTIONS` is automatically implemented for you.

### Static Files

Dynamic web applications also need static files. That's usually where the CSS and JavaScript files are coming from. Ideally your web server is configured to serve them for you, but during development Flask can do that as well. Just create a folder called static in your package or next to your module and it will be available at `/static` on the application.

url_for('static', filename='style.css')

The file has to be stored on the filesystem as static/style.css.

### Rendering Templates

Generating HTML from within Python is not fun, and actually pretty cumbersome because you have to do the HTML escaping on your own to keep the application secure. Because of that Flask configures the Jinja template engine for you automatically.

Templates can be used to generate any type of text file. For web applications, you'll primarily be generating HTML pages, but you can also generate markdown, plain text for emails, and anything else.

For a reference to HTML, CSS, and other web APIs, use the `MDN Web Docs`_.

/application.py /templates /hello.html

/application /init.py /templates /hello.html

## Async await

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/async-await.rst)

### Using async and await

Routes, error handlers, before request, after request, and teardown functions can all be coroutine functions if Flask is installed with the `async` extra (`pip install flask[async]`). This allows views to be defined with `async def` and use `await`.

```python
@app.route("/get-data")
async def get_data():
    data = await async_db_query(...)
    return jsonify(data)
```

Pluggable class-based views also support handlers that are implemented as coroutines. This applies to the flask.views.View.dispatch_request method in views that inherit from the flask.views.View class, as well as all the HTTP method handlers in views that inherit from the flask.views.MethodView class.

### Performance

Async functions require an event loop to run. Flask, as a WSGI application, uses one worker to handle one request/response cycle. When a request comes in to an async view, Flask will start an event loop in a thread, run the view function there, then return the result.

Each request still ties up one worker, even for async views. The upside is that you can run async code within a view, for example to make multiple concurrent database queries, HTTP requests to an external API, etc. However, the number of requests your application can handle at one time will remain the same.

Async is not inherently faster than sync code. Async is beneficial when performing concurrent IO-bound tasks, but will probably not improve CPU-bound tasks. Traditional Flask views will still be appropriate for most use cases, but Flask's async support enables writing and using code that wasn't possible natively before.

### Background tasks

Async functions will run in an event loop until they complete, at which stage the event loop will stop. This means any additional spawned tasks that haven't completed when the async function completes will be cancelled. Therefore you cannot spawn background tasks, for example via `asyncio.create_task`.

If you wish to use background tasks it is best to use a task queue to trigger background work, rather than spawn tasks in a view function. With that in mind you can spawn asyncio tasks by serving Flask with an ASGI server and utilising the asgiref WsgiToAsgi adapter as described in deploying/asgi. This works as the adapter creates an event loop that runs continually.

### When to use Quart instead

Flask's async support is less performant than async-first frameworks due to the way it is implemented. If you have a mainly async codebase it would make sense to consider `Quart`_. Quart is a reimplementation of Flask based on the `ASGI`_ standard instead of WSGI. This allows it to handle many concurrent requests, long running requests, and websockets without requiring multiple worker processes or threads.

It has also already been possible to run Flask with Gevent to get many of the benefits of async request handling. Gevent patches low-level Python functions to accomplish this, whereas `async`/`await` and ASGI use standard, modern Python capabilities. Deciding whether you should use gevent with Flask, or Quart, or something else is ultimately up to understanding the specific needs of your project.

### Extensions

Flask extensions predating Flask's async support do not expect async views. If they provide decorators to add functionality to views, those will probably not work with async views because they will not await the function or be awaitable. Other functions they provide will not be awaitable either and will probably be blocking if called within an async view.

Check the changelog of the extension you want to use to see if they've implemented async support, or make a feature request or PR to them.

### Other event loops

At the moment Flask only supports asyncio. It's possible to override flask.Flask.ensure_sync to change how async functions are wrapped to use a different library. See gevent-asyncio for an example.

## Errorhandling

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/errorhandling.rst)

### Handling Application Errors

the client terminated the request early and the application was still reading from the incoming data

the database server was overloaded and could not handle the query

a filesystem is full

a hard drive crashed

a backend server overloaded

a programming error in a library you are using

network connection of the server to another system failed

And that's just a small sample of issues you could be facing. So how do we deal with that sort of problem? By default if your application runs in production mode, and an exception is raised Flask will display a very simple page for you and log the exception to the flask.Flask.logger.

But there is more you can do, and we will cover some better setups to deal with errors including custom exceptions and 3rd party tools.

### Error Logging Tools

Sending error mails, even if just for critical ones, can become overwhelming if enough users are hitting the error and log files are typically never looked at. This is why we recommend using Sentry for dealing with application errors. It's available as a source-available project on GitHub and is also available as a hosted version which you can try for free. Sentry aggregates duplicate errors, captures the full stack trace and local variables for debugging, and sends you mails based on new errors or frequency thresholds.

To use Sentry you need to install the `sentry-sdk` client with extra `flask` dependencies.

```text
$ pip install sentry-sdk[flask]
```

And then add this to your Flask app:

```python
import sentry_sdk
from sentry_sdk.integrations.flask import FlaskIntegration

sentry_sdk.init('YOUR_DSN_HERE', integrations=[FlaskIntegration()])
```

The `YOUR_DSN_HERE` value needs to be replaced with the DSN value you get from your Sentry installation.

After installation, failures leading to an Internal Server Error are automatically reported to Sentry and from there you can receive error notifications.

Sentry also supports catching errors from a worker queue (RQ, Celery, etc.) in a similar fashion. See the Python SDK docs for more information.

### Error Handlers

When an error occurs in Flask, an appropriate HTTP status code will be returned. 400-499 indicate errors with the client's request data, or about the data requested. 500-599 indicate errors with the server or application itself.

You might want to show custom error pages to the user when an error occurs. This can be done by registering error handlers.

An error handler is a function that returns a response when a type of error is raised, similar to how a view is a function that returns a response when a request URL is matched. It is passed the instance of the error being handled, which is most likely a werkzeug.exceptions.HTTPException.

The status code of the response will not be set to the handler's code. Make sure to provide the appropriate HTTP status code when returning a response from a handler.

```
Register handlers by decorating a function with
:meth:`~flask.Flask.errorhandler`. Or use
:meth:`~flask.Flask.register_error_handler` to register the function later.
Remember to set the error code when returning the response.
```

### or, without the decorator

class InsufficientStorage(werkzeug.exceptions.HTTPException): code = 507 description = 'Not enough storage space.'

```
Handlers can be registered for any exception class, not just
:exc:`~werkzeug.exceptions.HTTPException` subclasses or HTTP status
codes. Handlers can be registered for a specific class, or for all subclasses
of a parent class.


Handling
```

When building a Flask application you *will* run into exceptions. If some part of your code breaks while handling a request (and you have no error handlers registered), a "500 Internal Server Error" (werkzeug.exceptions.InternalServerError) will be returned by default. Similarly, "404 Not Found" (werkzeug.exceptions.NotFound) error will occur if a request is sent to an unregistered route. If a route receives an unallowed request method, a "405 Method Not Allowed" (werkzeug.exceptions.MethodNotAllowed) will be raised. These are all subclasses of werkzeug.exceptions.HTTPException and are provided by default in Flask.

Flask gives you the ability to raise any HTTP exception registered by Werkzeug. However, the default HTTP exceptions return simple exception pages. You might want to show custom error pages to the user when an error occurs. This can be done by registering error handlers.

When Flask catches an exception while handling a request, it is first looked up by code. If no handler is registered for the code, Flask looks up the error by its class hierarchy; the most specific handler is chosen. If no handler is registered, werkzeug.exceptions.HTTPException subclasses show a generic message about their code, while other exceptions are converted to a generic "500 Internal Server Error".

For example, if an instance of ConnectionRefusedError is raised, and a handler is registered for ConnectionError and ConnectionRefusedError, the more specific ConnectionRefusedError handler is called with the exception instance to generate the response.

Handlers registered on the blueprint take precedence over those registered globally on the application, assuming a blueprint is handling the request that raises the exception. However, the blueprint cannot handle 404 routing errors because the 404 occurs at the routing level before the blueprint can be determined.

```
It is possible to register error handlers for very generic base classes
such as ``HTTPException`` or even ``Exception``. However, be aware that
these will catch more than you might expect.

For example, an error handler for ``HTTPException`` might be useful for turning
the default HTML errors pages into JSON. However, this
handler will trigger for things you don't cause directly, such as 404
and 405 errors during routing. Be sure to craft your handler carefully
so you don't lose information about the HTTP error.
```

### replace the body with JSON

response.data = json.dumps({ "code": e.code, "name": e.name, "description": e.description, }) response.content_type = "application/json" return response

```
An error handler for ``Exception`` might seem useful for changing how
all errors, even unhandled ones, are presented to the user. However,
this is similar to doing ``except Exception:`` in Python, it will
capture *all* otherwise unhandled errors, including all HTTP status
codes.

In most cases it will be safer to register handlers for more
specific exceptions. Since ``HTTPException`` instances are valid WSGI
responses, you could also pass them through directly.
```

from werkzeug.exceptions import HTTPException

### pass through HTTP errors

if isinstance(e, HTTPException): return e

When there is no error handler registered for an exception, a 500 Internal Server Error will be returned instead. See flask.Flask.handle_exception for information about this behavior.

If there is an error handler registered for `InternalServerError`, this will be invoked. As of Flask 1.1.0, this error handler will always be passed an instance of `InternalServerError`, not the original unhandled error.

The original error is available as `e.original_exception`.

An error handler for "500 Internal Server Error" will be passed uncaught exceptions in addition to explicit 500 errors. In debug mode, a handler for "500 Internal Server Error" will not be used. Instead, the interactive debugger will be shown.

### Custom Error Pages

Sometimes when building a Flask application, you might want to raise a werkzeug.exceptions.HTTPException to signal to the user that something is wrong with the request. Fortunately, Flask comes with a handy flask.abort function that aborts a request with a HTTP error from werkzeug as desired. It will also provide a plain black and white error page for you with a basic description, but nothing fancy.

Depending on the error code it is less or more likely for the user to actually see such an error.

Consider the code below, we might have a user profile route, and if the user fails to pass a username we can raise a "400 Bad Request". If the user passes a username and we can't find it, we raise a "404 Not Found".

```python
from flask import abort, render_template, request

# a username needs to be supplied in the query args
# a successful request would be like /profile?username=jack
@app.route("/profile")
def user_profile():
    username = request.args.get("username")
    # if a username isn't supplied in the request, return a 400 bad request
    if username is None:
        abort(400)

    user = get_user(username=username)
    # if a user can't be found by their username, return 404 not found
    if user is None:
        abort(404)

    return render_template("profile.html", user=user)
```

## Views · Docs

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/tutorial/views.rst)

### Blueprints and Views

A view function is the code you write to respond to requests to your application. Flask uses patterns to match the incoming request URL to the view that should handle it. The view returns data that Flask turns into an outgoing response. Flask can also go the other direction and generate a URL to a view based on its name and arguments.

### Create a Blueprint

A Blueprint is a way to organize a group of related views and other code. Rather than registering views and other code directly with an application, they are registered with a blueprint. Then the blueprint is registered with the application when it is available in the factory function.

Flaskr will have two blueprints, one for authentication functions and one for the blog posts functions. The code for each blueprint will go in a separate module. Since the blog needs to know about authentication, you'll write the authentication one first.

```python

import functools

from flask import (
    Blueprint, flash, g, redirect, render_template, request, session, url_for
)
from werkzeug.security import check_password_hash, generate_password_hash

from flaskr.db import get_db

bp = Blueprint('auth', __name__, url_prefix='/auth')
```

This creates a Blueprint named `'auth'`. Like the application object, the blueprint needs to know where it's defined, so `name` is passed as the second argument. The `url_prefix` will be prepended to all the URLs associated with the blueprint.

The authentication blueprint will have views to register new users and to log in and log out.

When the user visits the `/auth/register` URL, the `register` view will return `HTML`_ with a form for them to fill out. When they submit the form, it will validate their input and either show the form again with an error message or create the new user and go to the login page.

db.execute takes a SQL query with `?` placeholders for any user input, and a tuple of values to replace the placeholders with. The database library will take care of escaping the values so you are not vulnerable to a *SQL injection attack*.

For security, passwords should never be stored in the database directly. Instead, werkzeug.security.generate_password_hash is used to securely hash the password, and that hash is stored. Since this query modifies data, db.commit() needs to be called afterwards to save the changes.

An sqlite3.IntegrityError will occur if the username already exists, which should be shown to the user as another validation error.

### Login

This view follows the same pattern as the `register` view above.

sqlite3.Cursor.fetchone returns one row from the query. If the query returned no results, it returns `None`. Later, sqlite3.Cursor.fetchall will be used, which returns a list of all results.

Now that the user's `id` is stored in the.session, it will be available on subsequent requests. At the beginning of each request, if a user is logged in their information should be loaded and made available to other views.

```python

@bp.before_app_request
def load_logged_in_user():
    user_id = session.get('user_id')

    if user_id is None:
        g.user = None
    else:
        g.user = get_db().execute(
            'SELECT * FROM user WHERE id = ?', (user_id,)
        ).fetchone()
```

bp.before_app_request() registers a function that runs before the view function, no matter what URL is requested. `load_logged_in_user` checks if a user id is stored in the.session and gets that user's data from the database, storing it on g.user, which lasts for the length of the request. If there is no user id, or if the id doesn't exist, `g.user` will be `None`.

### Logout

To log out, you need to remove the user id from the.session. Then `load_logged_in_user` won't load a user on subsequent requests.

```python

@bp.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('index'))
```

### Require Authentication in Other Views

This decorator returns a new view function that wraps the original view it's applied to. The new function checks if a user is loaded and redirects to the login page otherwise. If a user is loaded the original view is called and continues normally. You'll use this decorator when writing the blog views.

### Endpoints and URLs

The url_for function generates the URL to a view based on a name and arguments. The name associated with a view is also called the *endpoint*, and by default it's the same as the name of the view function.

For example, the `hello()` view that was added to the app factory earlier in the tutorial has the name `'hello'` and can be linked to with `url_for('hello')`. If it took an argument, which you'll see later, it would be linked to using `url_for('hello', who='World')`.

When using a blueprint, the name of the blueprint is prepended to the name of the function, so the endpoint for the `login` function you wrote above is `'auth.login'` because you added it to the `'auth'` blueprint.

## Database

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/tutorial/database.rst)

### Define and Access the Database

The application will use a `SQLite`_ database to store users and posts. Python comes with built-in support for SQLite in the sqlite3 module.

SQLite is convenient because it doesn't require setting up a separate database server and is built-in to Python. However, if concurrent requests try to write to the database at the same time, they will slow down as each write happens sequentially. Small applications won't notice this. Once you become big, you may want to switch to a different database.

The tutorial doesn't go into detail about SQL. If you are not familiar with it, the SQLite docs describe the `language`_.

### Connect to the Database

The first thing to do when working with a SQLite database (and most other Python database libraries) is to create a connection to it. Any queries and operations are performed using the connection, which is closed after the work is finished.

In web applications this connection is typically tied to the request. It is created at some point when handling a request, and closed before the response is sent.

.g is a special object that is unique for each request. It is used to store data that might be accessed by multiple functions during the request. The connection is stored and reused instead of creating a new connection if `get_db` is called a second time in the same request.

.current_app is another special object that points to the Flask application handling the request. Since you used an application factory, there is no application object when writing the rest of your code. `get_db` will be called when the application has been created and is handling a request, so.current_app can be used.

sqlite3.connect establishes a connection to the file pointed at by the `DATABASE` configuration key. This file doesn't have to exist yet, and won't until you initialize the database later.

sqlite3.Row tells the connection to return rows that behave like dicts. This allows accessing the columns by name.

`close_db` checks if a connection was created by checking if `g.db` was set. If the connection exists, it is closed. Further down you will tell your application about the `close_db` function in the application factory so that it is called after each request.

### Create the Tables

Add the Python functions that will run these SQL commands to the `db.py` file:

```python

def init_db():
    db = get_db()

    with current_app.open_resource('schema.sql') as f:
        db.executescript(f.read().decode('utf8'))


@click.command('init-db')
def init_db_command():
    """Clear the existing data and create new tables."""
    init_db()
    click.echo('Initialized the database.')


sqlite3.register_converter(
    "timestamp", lambda v: datetime.fromisoformat(v.decode())
)
```

open_resource() opens a file relative to the `flaskr` package, which is useful since you won't necessarily know where that location is when deploying the application later. `get_db` returns a database connection, which is used to execute the commands read from the file.

click.command defines a command line command called `init-db` that calls the `init_db` function and shows a success message to the user. You can read /cli to learn more about writing commands.

The call to sqlite3.register_converter tells Python how to interpret timestamp values in the database. We convert the value to a datetime.datetime.

### Register with the Application

The `close_db` and `init_db_command` functions need to be registered with the application instance; otherwise, they won't be used by the application. However, since you're using a factory function, that instance isn't available when writing the functions. Instead, write a function that takes an application and does the registration.

```python

def init_app(app):
    app.teardown_appcontext(close_db)
    app.cli.add_command(init_db_command)
```

app.teardown_appcontext() tells Flask to call that function when cleaning up after returning the response.

app.cli.add_command() adds a new command that can be called with the `flask` command.

### Initialize the Database File

There will now be a `flaskr.sqlite` file in the `instance` folder in your project.

## Templates

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/tutorial/templates.rst)

You've written the authentication views for your application, but if you're running the server and try to go to any of the URLs, you'll see a `TemplateNotFound` error. That's because the views are calling render_template, but you haven't written the templates yet. The template files will be stored in the `templates` directory inside the `flaskr` package.

Templates are files that contain static data as well as placeholders for dynamic data. A template is rendered with specific data to produce a final document. Flask uses the `Jinja`_ template library to render templates.

In your application, you will use templates to render `HTML`_ which will display in the user's browser. In Flask, Jinja is configured to *autoescape* any data that is rendered in HTML templates. This means that it's safe to render user input; any characters they've entered that could mess with the HTML, such as `&lt;` and `&gt;` will be *escaped* with *safe* values that look the same in the browser but don't cause unwanted effects.

Jinja looks and behaves mostly like Python. Special delimiters are used to distinguish Jinja syntax from the static data in the template. Anything between ` ` is an expression that will be output to the final document. ` ` denotes a control flow statement like `if` and `for`. Unlike Python, blocks are denoted by start and end tags rather than indentation since static text within a block could change indentation.

### The Base Layout

Each page in the application will have the same basic layout around a different body. Instead of writing the entire HTML structure in each template, each template will *extend* a base template and override specific sections.

.g is automatically available in templates. Based on if `g.user` is set (from `load_logged_in_user`), either the username and a log out link are displayed, or links to register and log in are displayed. url_for is also automatically available, and is used to generate URLs to views instead of writing them out manually.

After the page title, and before the content, the template loops over each message returned by get_flashed_messages. You used flash in the views to show error messages, and this is the code that will display them.

The base template is directly in the `templates` directory. To keep the others organized, the templates for a blueprint will be placed in a directory with the same name as the blueprint.

### Register

` ` tells Jinja that this template should replace the blocks from the base template. All the rendered content must appear inside ` ` tags that override blocks from the base template.

A useful pattern used here is to place ` ` inside ` `. This will set the title block and then output the value of it into the header block, so that both the window and page share the same title without writing it twice.

The `input` tags are using the `required` attribute here. This tells the browser not to submit the form until those fields are filled in. If the user is using an older browser that doesn't support that attribute, or if they are using something besides a browser to make requests, you still want to validate the data in the Flask view. It's important to always fully validate the data on the server, even if the client does some validation as well.

### Log In

This is identical to the register template except for the title and submit button.

### Register A User

Try clicking the "Register" button without filling out the form and see that the browser shows an error message. Try removing the `required` attributes from the `register.html` template and click "Register" again. Instead of the browser showing an error, the page will reload and the error from flash in the view will be shown.

Fill out a username and password and you'll be redirected to the login page. Try entering an incorrect username, or the correct username and incorrect password. If you log in you'll get an error because there's no `index` view to redirect to yet.

## Appfactories

[Source · pallets/flask](https://github.com/pallets/flask/blob/main/docs/patterns/appfactories.rst)

### Application Factories

If you are already using packages and blueprints for your application (/blueprints) there are a couple of really nice ways to further improve the experience. A common pattern is creating the application object when the blueprint is imported. But if you move the creation of this object into a function, you can then create multiple instances of this app later.

So why would you want to do this?

Testing. You can have instances of the application with different settings to test every case.

Multiple instances. Imagine you want to run different versions of the same application. Of course you could have multiple instances with different configs set up in your webserver, but if you use factories, you can have multiple instances of the same application running in the same application process which can be handy.

So how would you then actually implement that?

### Basic Factories

from yourapplication.model import db db.init_app(app)

Here we look up the name of a template in the config.

It's preferable to create your extensions and app factories so that the extension object does not initially get bound to the application.

Using this design pattern, no application-specific state is stored on the extension object, so one extension object can be used for multiple apps.

### Using Applications

To run such an application, you can use the flask command:

```text
$ flask --app hello run
```

Flask will automatically detect the factory if it is named `create_app` or `make_app` in `hello`. You can also pass arguments to the factory like this:

```text
$ flask --app 'hello:create_app(local_auth=True)' run
```

Then the `create_app` factory in `hello` is called with the keyword argument `local_auth=True`. See /cli for more detail.

### Factory Improvements

Make it possible to pass in configuration values for unit tests so that you don't have to create config files on the filesystem.

Call a function from a blueprint when the application is setting up so that you have a place to modify attributes of the application (like hooking in before/after request handlers etc.)

Add in WSGI middlewares when the application is being created if necessary.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- pallets/flask contributors — BSD

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
