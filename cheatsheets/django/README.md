# Django Cheat Sheet

**Django 5.2 · Python · 8000**

Build a Django project using models, migrations, forms, templates, URL patterns and the test client. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Django commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://docs.djangoproject.com/en/5.2/ref/django-admin/) · 32 commands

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

**Change** · Install the Django 5.2 series in an active virtual environment.

```bash
python -m pip install 'Django~=5.2.0'
```

**Check** · Confirm the interpreter path points into .venv before changing dependencies.

```bash
python -c "import sys; print(sys.executable)"
```

**Check** · Inspect the installed framework version and installation directory together.

```bash
python -m pip show Django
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

### Management commands

**Change** · Create manage.py and a settings package in an empty directory. Run the remaining tasks beside manage.py.

```bash
python -m django startproject config .
```

**Change** · Create the app skeleton. Add orders to INSTALLED_APPS before making migrations.

```bash
python manage.py startapp orders
```

**Check** · Check configuration and model definitions without starting the development server.

```bash
python manage.py check
```

**Check** · Review deployment warnings with the target settings loaded. Local debug settings typically raise warnings.

```bash
python manage.py check --deploy
```

**Change** · Start a loopback development server with automatic reload.

```bash
python manage.py runserver 127.0.0.1:8000
```

**Change** · Write migrations for detected changes in the registered orders app. Inspect the operations before applying.

```bash
python manage.py makemigrations orders
```

**Check** · Fail CI when model changes are missing a committed migration.

```bash
python manage.py makemigrations --check --dry-run
```

**Check** · Compare recorded migrations with the files present on disk for the selected database.

```bash
python manage.py showmigrations
```

**Check** · Preview the dependency order and database operations before applying changes.

```bash
python manage.py migrate --plan
```

**Change** · Apply pending migrations to the configured database. Confirm the target and backup first.

```bash
python manage.py migrate
```

**Change** · Run the built-in test suite in a test database. The database user may need permission to create it.

```bash
python manage.py test
```

**Change** · Open an interactive shell with Django initialized. Model writes here affect the selected database.

```bash
python manage.py shell
```

**Check** · Compare settings against defaults locally. Output may contain private configuration.

```bash
python manage.py diffsettings
```

**Check** · Preview static collection with STATIC_ROOT configured before publishing files.

```bash
python manage.py collectstatic --dry-run --noinput
```

**Change** · Create a local admin interactively after migrations. Use an individual account for each administrator.

```bash
python manage.py createsuperuser
```

### Run the three examples

**Change** · Install only the dependencies for these exercises in the examples directory. Keep this environment separate from application dependencies.

```bash
python -m pip install -r requirements.txt
```

**Change** · Check slug generation. Both titles become hello-world and the unique count is one. See Working examples for file placement and prerequisites.

```bash
python slug.py
```

**Change** · Normalize submitted data. A quantity of zero fails with min_value. The valid input becomes integer 2. See Working examples for file placement and prerequisites.

```bash
python form.py
```

**Change** · Reverse and resolve a named URL. The URL is /books/7/ and the resolved identifier is 7. See Working examples for file placement and prerequisites.

```bash
python route.py
```

## Working examples

Open the extracted examples directory. Create and activate a separate Python 3.12 virtual environment and install the packages below. Run each file as a separate process so test settings do not carry over.

Install example dependencies

```bash
python -m pip install -r requirements.txt
```

### 1. Check slug generation

Slugify removes punctuation and normalizes case. Two different titles may collapse to one path. Detect that collision before adding a database uniqueness rule.

Save as slug.py and run python slug.py.

```python
from django.utils.text import slugify
titles = ['Hello, World!', 'hello world']
paths = [slugify(t) for t in titles]
print(paths, len(set(paths)))
```

> **Expected result** · Both titles become hello-world and the unique count is one.

### 2. Normalize submitted data

Configure a minimal standalone environment before creating the form. Use cleaned_data only after validation succeeds, and inspect structured errors for invalid rows.

Save as form.py and run python form.py.

```python
from django.conf import settings
settings.configure(USE_I18N=False)
import django
django.setup()
from django import forms

class Order(forms.Form):
    quantity = forms.IntegerField(min_value=1)

for raw in ['0', '2']:
    order = Order({'quantity': raw})
    print(order.cleaned_data if order.is_valid() else order.errors.get_json_data())
```

> **Expected result** · A quantity of zero fails with min_value. The valid input becomes integer 2.

### 3. Reverse and resolve a named URL

The integer converter validates the incoming path and converts it back to a Python number. Round-trip a named URL to catch a mismatch between keyword arguments and route definitions.

Save as route.py and run python route.py.

```python
from django.conf import settings
settings.configure(ROOT_URLCONF=__name__, USE_I18N=False)
import django
django.setup()
from django.urls import path, resolve, reverse
from django.http import JsonResponse

def book(request, pk):
    return JsonResponse({'id': pk})

urlpatterns = [path('books/<int:pk>/', book, name='book')]
url = reverse('book', kwargs={'pk': 7})
print(url, resolve(url).kwargs)
```

> **Expected result** · The URL is /books/7/ and the resolved identifier is 7.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `path` | Map a URL to a view |
| `JsonResponse` | Serialize structured data |
| `Model` | Map a Python class to a table |
| `QuerySet` | Describe a database query |
| `ModelForm` | Validate model input |
| `reverse` | Resolve a named route |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files. These commands use a POSIX shell. In Windows PowerShell activate the environment with `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install "Django>=5.2,<5.3"
django-admin startproject config .
python manage.py startapp tasks
python manage.py migrate
python manage.py runserver
```

### Starter file

Save the following in `config/urls.py`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Start with a small view in the URL module to see the complete request path. The later model section moves storage into the generated tasks app. Keep the default middleware enabled. A browser POST needs a CSRF token.

```python
import json
from django.http import JsonResponse
from django.urls import path
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_http_methods

rows = []

@ensure_csrf_cookie
@require_http_methods(["GET", "POST"])
def tasks(request):
    if request.method == "GET":
        return JsonResponse(rows, safe=False)
    try:
        body = json.loads(request.body)
    except (ValueError, UnicodeDecodeError):
        return JsonResponse({"error": "invalid JSON"}, status=400)
    title = body.get("title") if isinstance(body, dict) else None
    if not isinstance(title, str) or not title.strip():
        return JsonResponse({"error": "title required"}, status=400)
    task = {"id": len(rows) + 1, "title": title.strip(), "done": False}
    rows.append(task)
    return JsonResponse(task, status=201)

urlpatterns = [path("tasks", tasks, name="tasks")]
```

## Define a model
Add "tasks" to INSTALLED_APPS in config/settings.py. Put the model in tasks/models.py and run both migration commands after saving.
```python
from django.db import models

class Task(models.Model):
    title = models.CharField(max_length=120)
    done = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
```
```bash
python manage.py makemigrations tasks
python manage.py migrate
python manage.py shell
```

## Query the database
Try these lines at the Django shell. The update returns the number of matched records. Use the model instead of the list when connecting persistence.
```python
from tasks.models import Task
row = Task.objects.create(title="Read")
pending = Task.objects.filter(done=False).order_by("-created_at")
print(list(pending.values("id", "title")[:10]))
Task.objects.filter(pk=row.pk).update(done=True)
row.refresh_from_db()
print(row.done)
```

## Bind an HTML form
Save this in tasks/views.py. Import new_task into config/urls.py and add path("new/", new_task, name="new"). On success the redirect prevents a browser refresh from repeating the insertion.
```python
from django.forms import ModelForm
from django.shortcuts import render, redirect
from .models import Task

class TaskForm(ModelForm):
    class Meta:
        model = Task
        fields = ["title"]

def new_task(request):
    form = TaskForm(request.POST if request.method == "POST" else None)
    if request.method == "POST" and form.is_valid():
        form.save()
        return redirect("new")
    return render(request, "tasks/new.html", {"form": form})
```

### tasks/templates/tasks/new.html
```html
<form method="post">
  {% csrf_token %}
  {{ form.as_p }}
  <button>Save</button>
</form>
```

## Verify the named endpoint
Save in tasks/tests.py and run python manage.py test tasks. The default test client skips CSRF enforcement. Check the separate cookie example for a real HTTP request.
```python
from django.test import SimpleTestCase
from django.urls import reverse

class TaskTests(SimpleTestCase):
    def test_create(self):
        response = self.client.post(reverse("tasks"), {"title": "Read"},
                                    content_type="application/json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["title"], "Read")
```

## Exercise the HTTP contract

Start the server, then use a second POSIX shell. These requests target the starter before the extensions. The first GET sets the CSRF cookie. Use the same hostname for both requests.

### Create and read

```bash
url=http://localhost:8000/tasks
curl -sS -c cookies.txt "$url"
token=$(awk '$6=="csrftoken" {print $7}' cookies.txt)
curl -i "$url" -b cookies.txt -H "X-CSRFToken: $token" -H "Accept: application/json" -H "Content-Type: application/json" -d '{"title":"Read"}'
curl -i "$url"
```

Expect status 201 for creation and 200 for the list. With empty storage the created object contains these fields. Compare the returned ID before using it in another request.

```json
{"id":1,"title":"Read","done":false}
```

### Reject invalid input

In the same shell, send a title made entirely of spaces.

```bash
curl -i "$url" -b cookies.txt -H "X-CSRFToken: $token" -H "Accept: application/json" -H "Content-Type: application/json" -d '{"title":"   "}'
```

Expect HTTP 400. Fetch the list again and verify that the number of records is unchanged.

### State and persistence

The starter stores data in process memory. Restarting the application clears the list and multiple workers can return different results. For a shared deployment, use a database-generated key and enforce validation on every write.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| No such table | Register the app, generate its migration and apply it to the active database. |
| The POST returns 403 | Use the cookie and matching CSRF header or include csrf_token in the form. |

## Further reading

- [Django documentation](https://docs.djangoproject.com/en/5.2/intro/tutorial01/)
- [Compare with Flask](../flask/)
- [Compare with FastAPI](../fastapi/)


## Practice lab

### A list page slows down as it grows

Render twenty tasks with owners and labels. Count queries first, then load owners with select_related and labels with prefetch_related. Double the page size and verify that database calls stay bounded. Check the template for hidden calls to related managers.

## Django reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Intro

[Source · django/django](https://github.com/django/django/blob/main/docs/intro/overview.txt)

### Django at a glance

Because Django was developed in a fast-paced newsroom environment, it was designed to make common web development tasks fast and easy. Here's an informal overview of how to write a database-driven web app with Django.

The goal of this document is to give you enough technical specifics to understand how Django works, but this isn't intended to be a tutorial or reference -- but we've got both! When you're ready to start a project, you can start with the tutorial or dive right into more detailed documentation.

### Design your model

Although you can use Django without a database, it comes with an `object-relational mapper`_ in which you describe your database layout in Python code.

The data-model syntax offers many rich ways of representing your models -- so far, it's been solving many years' worth of database-schema problems. Here's a quick example:

```python

from django.db import models


class Reporter(models.Model):
    full_name = models.CharField(max_length=70)

    def __str__(self):
        return self.full_name


class Article(models.Model):
    pub_date = models.DateField()
    headline = models.CharField(max_length=200)
    content = models.TextField()
    reporter = models.ForeignKey(Reporter, on_delete=models.CASCADE)

    def __str__(self):
        return self.headline
```

### Install it

The makemigrations command looks at all your available models and creates migrations for whichever tables don't already exist. migrate runs the migrations and creates tables in your database, as well as optionally providing much richer schema control.

Once your models are defined, Django can automatically create a professional, production ready administrative interface -- a website that lets authenticated users add, change and delete objects. The only step required is to register your model in the admin site:

```python

from django.db import models


class Article(models.Model):
    pub_date = models.DateField()
    headline = models.CharField(max_length=200)
    content = models.TextField()
    reporter = models.ForeignKey(Reporter, on_delete=models.CASCADE)
```

The philosophy here is that your site is edited by a staff, or a client, or maybe just you -- and you don't want to have to deal with creating backend interfaces only to manage content.

One typical workflow in creating Django apps is to create models and get the admin sites up and running as fast as possible, so your staff (or clients) can start populating data. Then, develop the way data is presented to the public.

### Design your URLs

A clean, elegant URL scheme is an important detail in a high-quality web application. Django encourages beautiful URL design and doesn't put any cruft in URLs, like `.php` or `.asp`.

To design URLs for an app, you create a Python module called a URLconf. A table of contents for your app, it contains a mapping between URL patterns and Python callback functions. URLconfs also serve to decouple URLs from Python code.

Here's what a URLconf might look like for the `Reporter`/`Article` example above:

```python

from django.urls import path

from . import views

urlpatterns = [
    path("articles/<int:year>/", views.year_archive),
    path("articles/<int:year>/<int:month>/", views.month_archive),
    path("articles/<int:year>/<int:month>/<int:pk>/", views.article_detail),
]
```

Once one of the URL patterns matches, Django calls the given view, which is a Python function. Each view gets passed a request object -- which contains request metadata -- and the values captured in the pattern.

For example, if a user requested the URL "/articles/2005/05/39323/", Django would call the function `news.views.article_detail(request, year=2005, month=5, pk=39323)`.

### Write your views

Each view is responsible for doing one of two things: Returning an django.http.HttpResponse object containing the content for the requested page, or raising an exception such as django.http.Http404. The rest is up to you.

Generally, a view retrieves data according to the parameters, loads a template and renders the template with the retrieved data. Here's an example view for `year_archive` from above:

```python

from django.shortcuts import render

from .models import Article


def year_archive(request, year):
    a_list = Article.objects.filter(pub_date__year=year)
    context = {"year": year, "article_list": a_list}
    return render(request, "news/year_archive.html", context)
```

This example uses Django's template system, which has several powerful features but strives to stay simple enough for non-programmers to use.

### Design your templates

Django has a template search path, which allows you to minimize redundancy among templates. In your Django settings, you specify a list of directories to check for templates with DIRS. If a template doesn't exist in the first directory, it checks the second, and so on.

Variables are surrounded by double-curly braces. ` ` means "Output the value of the article's headline attribute." But dots aren't used only for attribute lookup. They also can do dictionary-key lookup, index lookup and function calls.

## Tutorial01

[Source · django/django](https://github.com/django/django/blob/main/docs/intro/tutorial01.txt)

### Writing your first Django app, part 1

Let's learn by example.

Throughout this tutorial, we'll walk you through the creation of a basic poll application.

A public site that lets people view polls and vote in them.

An admin site that lets you add, change, and delete polls.

If Django is installed, you should see the version of your installation. If it isn't, you'll get an error telling "No module named django".

If you're having trouble going through this tutorial, please head over to the Getting Help section of the FAQ.

### Creating a project

If this is your first time using Django, you'll have to take care of some initial setup. Namely, you'll need to auto-generate some code that establishes a Django project -- a collection of settings for an instance of Django, including database configuration, Django-specific options and application-specific settings.

This will create a directory `djangotutorial` with a project called `mysite` inside. The directory name doesn't matter to Django; you can rename it to anything you like. If it didn't work, see troubleshooting-cli.

You'll need to avoid naming projects after built-in Python or Django components. In particular, this means you should avoid using names like `django` (which will conflict with Django itself) or `test` (which conflicts with a built-in Python package).

Let's look at what startproject created:

```text
djangotutorial/
    manage.py
    mysite/
        __init__.py
        settings.py
        urls.py
        asgi.py
        wsgi.py
```

manage.py: A command-line utility that lets you interact with this Django project in various ways. You can read all the details about manage.py in /ref/django-admin.

mysite/: A directory that is the actual Python package for your project. Its name is the Python package name you'll need to use to import anything inside it (e.g. `mysite.urls`).

mysite/settings.py: Settings/configuration for this Django project. /topics/settings will tell you all about how settings work.

mysite/urls.py: The URL declarations for this Django project; a "table of contents" of your Django-powered site. You can

mysite/asgi.py: An entry-point for ASGI-compatible web servers to serve your project. See /howto/deployment/asgi/index for more details.

mysite/wsgi.py: An entry-point for WSGI-compatible web servers to serve your project. See /howto/deployment/wsgi/index for more details.

### The development server

System check identified no issues (0 silenced).

You have unapplied migrations; your app may not work properly until they are applied. Run 'python manage.py migrate' to apply them.

Django version |version|, using settings 'mysite.settings' Starting development server at Quit the server with CONTROL-C.

This is a development server. Do not use it in a production setting. Use a production WSGI or ASGI server instead.

Now that the server's running, visit with your web browser. You'll see a "Congratulations!" page, with a rocket taking off. It worked!

You've started the Django development server, a lightweight web server written purely in Python. We've included this with Django so you can develop things rapidly, without having to deal with configuring a production server -- such as Apache -- until you're ready for production.

Now's a good time to note: don't use this server in anything resembling a production environment. It's intended only for use while developing. (We're in the business of making web frameworks, not web servers.)

(To serve the site on a different port, see the runserver reference.)

The development server automatically reloads Python code for each request as needed. You don't need to restart the server for code changes to take effect. However, some actions like adding files don't trigger a restart, so you'll have to restart the server in these cases.

## Tutorial02

[Source · django/django](https://github.com/django/django/blob/main/docs/intro/tutorial02.txt)

### Database setup

Now, open up mysite/settings.py. It's a normal Python module with module-level variables representing Django settings.

By default, the DATABASES configuration uses SQLite. If you're new to databases, or you're just interested in trying Django, this is the easiest choice. SQLite is included in Python, so you won't need to install anything else to support your database. When starting your first real project, however, you may want to use a more scalable database like PostgreSQL, to avoid database-switching headaches down the road.

If you wish to use another database, see details to customize and get your database running.

While you're editing mysite/settings.py, set TIME_ZONE to your time zone.

Also, note the INSTALLED_APPS setting at the top of the file. That holds the names of all Django applications that are activated in this Django instance. Apps can be used in multiple projects, and you can package and distribute them for use by others in their projects.

django.contrib.admin -- The admin site. You'll use it shortly.

django.contrib.auth -- An authentication system.

django.contrib.contenttypes -- A framework for content types.

django.contrib.sessions -- A session framework.

django.contrib.messages -- A messaging framework.

django.contrib.staticfiles -- A framework for managing static files.

These applications are included by default as a convenience for the common case.

Like we said above, the default applications are included for the common case, but not everybody needs them. If you don't need any or all of them, feel free to comment-out or delete the appropriate line(s) from INSTALLED_APPS before running migrate. The migrate command will only run migrations for apps in INSTALLED_APPS.

### Creating models

Now we'll define your models -- essentially, your database layout, with additional metadata.

A model is the single, definitive source of information about your data. It contains the essential fields and behaviors of the data you're storing. Django follows the DRY Principle. The goal is to define your data model in one place and automatically derive things from it.

This includes the migrations, which are derived from your models file. They form a history that Django uses to update your database schema to match your current models.

In our poll app, we'll create two models: `Question` and `Choice`. A `Question` has a question and a publication date. A `Choice` has two fields: the text of the choice and a vote tally. Each `Choice` is associated with a `Question`.

These concepts are represented by Python classes. Edit the polls/models.py file so it looks like this:

```python

from django.db import models


class Question(models.Model):
    question_text = models.CharField(max_length=200)
    pub_date = models.DateTimeField("date published")


class Choice(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    choice_text = models.CharField(max_length=200)
    votes = models.IntegerField(default=0)
```

Here, each model is represented by a class that subclasses django.db.models.Model. Each model has a number of class variables, each of which represents a database field in the model.

Each field is represented by an instance of a django.db.models.Field class -- e.g., django.db.models.CharField for character fields and django.db.models.DateTimeField for datetimes. This tells Django what type of data each field holds.

The name of each django.db.models.Field instance (e.g. `question_text` or `pub_date`) is the field's name, in machine-friendly format. You'll use this value in your Python code, and your database will use it as the column name.

You can use an optional first positional argument to a django.db.models.Field to designate a human-readable name. That's used in a couple of introspective parts of Django, and it doubles as documentation. If this field isn't provided, Django will use the machine-readable name. In this example, we've only defined a human-readable name for `Question.pub_date`. For all other fields in this model, the field's machine-readable name will suffice as its human-readable name.

## Tutorial03

[Source · django/django](https://github.com/django/django/blob/main/docs/intro/tutorial03.txt)

### Overview

Blog homepage -- displays the latest few entries.

Entry "detail" page -- permalink page for a single entry.

Year-based archive page -- displays all months with entries in the given year.

Month-based archive page -- displays all days with entries in the given month.

Day-based archive page -- displays all entries in the given day.

Comment action -- handles posting comments to a given entry.

Question "index" page -- displays the latest few questions.

Question "detail" page -- displays a question text, with no results but with a form to vote.

Question "results" page -- displays results for a particular question.

Vote action -- handles voting for a particular choice in a particular question.

In Django, web pages and other content are delivered by views. Each view is represented by a Python function (or method, in the case of class-based views). Django will choose a view by examining the URL that's requested (to be precise, the part of the URL after the domain name).

A URL pattern is the general form of a URL - for example: `/newsarchive///`.

To get from a URL to a view, Django uses what are known as 'URLconfs'. A URLconf maps URL patterns to views.

### Writing more views

Now let's add a few more views to `polls/views.py`. These views are slightly different, because they take an argument:

```python

def detail(request, question_id):
    return HttpResponse("You're looking at question %s." % question_id)


def results(request, question_id):
    response = "You're looking at the results of question %s."
    return HttpResponse(response % question_id)


def vote(request, question_id):
    return HttpResponse("You're voting on question %s." % question_id)
```

Wire these new views into the `polls.urls` module by adding the following django.urls.path calls:

```python

from django.urls import path

from . import views

urlpatterns = [
    # ex: /polls/
    path("", views.index, name="index"),
    # ex: /polls/5/
    path("<int:question_id>/", views.detail, name="detail"),
    # ex: /polls/5/results/
    path("<int:question_id>/results/", views.results, name="results"),
    # ex: /polls/5/vote/
    path("<int:question_id>/vote/", views.vote, name="vote"),
]
```

Take a look in your browser, at "/polls/34/". It'll run the `detail()` function and display whatever ID you provide in the URL. Try "/polls/34/results/" and "/polls/34/vote/" too -- these will display the placeholder results and voting pages.

When somebody requests a page from your website -- say, "/polls/34/", Django will load the `mysite.urls` Python module because it's pointed to by the ROOT_URLCONF setting. It finds the variable named `urlpatterns` and traverses the patterns in order. After finding the match at `'polls/'`, it strips off the matching text (`"polls/"`) and sends the remaining text -- `"34/"` -- to the 'polls.urls' URLconf for further processing. There it matches `'&lt;int:question_id&gt;/'`, resulting in a call to the `detail()` view like so:

```pycon
detail(request=<HttpRequest object>, question_id=34)
```

The `question_id=34` part comes from `&lt;int:question_id&gt;`. Using angle brackets "captures" part of the URL and sends it as a keyword argument to the view function. The `question_id` part of the string defines the name that will be used to identify the matched pattern, and the `int` part is a converter that determines what patterns should match this part of the URL path. The colon (`:`) separates the converter and pattern name.

### Write views that actually do something

Your view can read records from a database, or not. It can use a template system such as Django's -- or a third-party Python template system -- or not. It can generate a PDF file, output XML, create a ZIP file on the fly, anything you want, using whatever Python libraries you want.

All Django wants is that django.http.HttpResponse. Or an exception.

Because it's convenient, let's use Django's own database API, which we covered in Tutorial 2. Here's one stab at a new `index()` view, which displays the latest 5 poll questions in the system, separated by commas, according to publication date:

```python

from django.http import HttpResponse

from .models import Question


def index(request):
    latest_question_list = Question.objects.order_by("-pub_date")[:5]
    output = ", ".join([q.question_text for q in latest_question_list])
    return HttpResponse(output)


# Leave the rest of the views (detail, results, vote) unchanged
```

There's a problem here, though: the page's design is hardcoded in the view. If you want to change the way the page looks, you'll have to edit this Python code. So let's use Django's template system to separate the design from Python by creating a template that the view can use.

First, create a directory called `templates` in your `polls` directory. Django will look for templates in there.

## Tutorial04

[Source · django/django](https://github.com/django/django/blob/main/docs/intro/tutorial04.txt)

### Write a minimal form

The above template displays a radio button for each question choice. The `value` of each radio button is the associated question choice's ID. The `name` of each radio button is `"choice"`. That means, when somebody selects one of the radio buttons and submits the form, it'll send the POST data `choice=#` where # is the ID of the selected choice. This is the basic concept of HTML forms.

`forloop.counter` indicates how many times the for tag has gone through its loop

Since we're creating a POST form (which can have the effect of modifying data), we need to worry about Cross Site Request Forgeries. Thankfully, you don't have to worry too hard, because Django comes with a helpful system for protecting against it. In short, all POST forms that are targeted at internal URLs should use the template tag.

Now, let's create a Django view that handles the submitted data and does something with it. Remember, in Tutorial 3, we created a URLconf for the polls application that includes this line:

```python

path("<int:question_id>/vote/", views.vote, name="vote"),
```

request.POST is a dictionary-like object that lets you access submitted data by key name. In this case, `request.POST['choice']` returns the ID of the selected choice, as a string. request.POST values are always strings.

Note that Django also provides request.GET for accessing GET data in the same way -- but we're explicitly using request.POST in our code, to ensure that data is only altered via a POST call.

`F("votes") + 1` instructs the database to increase the vote count by 1.

As the Python comment above points out, you should always return an django.http.HttpResponseRedirect after successfully dealing with POST data. This tip isn't specific to Django; it's good web development practice in general.

We are using the django.urls.reverse function in the django.http.HttpResponseRedirect constructor in this example. This function helps avoid having to hardcode a URL in the view function. It is given the name of the view that we want to pass control to and the variable portion of the URL pattern that points to that view. In this case, using the URLconf we set up in Tutorial 3, this django.urls.reverse call will return a string like

where the `3` is the value of `question.id`. This redirected URL will then call the `'results'` view to display the final page.

As mentioned in Tutorial 3, `request` is an django.http.HttpRequest object. For more on django.http.HttpRequest objects, see the request and response documentation.

After somebody votes in a question, the `vote()` view redirects to the results page for the question. Let's write that view:

```python

from django.shortcuts import get_object_or_404, render


def results(request, question_id):
    question = get_object_or_404(Question, pk=question_id)
    return render(request, "polls/results.html", {"question": question})
```

This is almost exactly the same as the `detail()` view from Tutorial 3. The only difference is the template name. We'll fix this redundancy later.

Now, go to `/polls/1/` in your browser and vote in the question. You should see a results page that gets updated each time you vote. If you submit the form without having chosen a choice, you should see the error message.

The `detail()` (from Tutorial 3 ) and `results()` views are very short -- and, as mentioned above, redundant. The `index()` view, which displays a list of polls, is similar.

These views represent a common case of basic web development: getting data from the database according to a parameter passed in the URL, loading a template and returning the rendered template. Because this is so common, Django provides a shortcut, called the "generic views" system.

## Tutorial05

[Source · django/django](https://github.com/django/django/blob/main/docs/intro/tutorial05.txt)

Tests are routines that check the operation of your code.

Testing operates at different levels. Some tests might apply to a tiny detail (*does a particular model method return values as expected?*) while others examine the overall operation of the software (*does a sequence of user inputs on the site produce the desired result?*). That's no different from the kind of testing you did earlier in Tutorial 2, using the shell to examine the behavior of a method, or running the application and entering data to check how it behaves.

What's different in *automated* tests is that the testing work is done for you by the system. You create a set of tests once, and then as you make changes to your app, you can check that your code still works as you originally intended, without having to perform time consuming manual testing.

### Why you need to create tests

So why create tests, and why now?

You may feel that you have quite enough on your plate just learning Python/Django, and having yet another thing to learn and do may seem overwhelming and perhaps unnecessary. After all, our polls application is working quite happily now; going through the trouble of creating automated tests is not going to make it work any better. If creating the polls application is the last bit of Django programming you will ever do, then true, you don't need to know how to create automated tests. But, if that's not the case, now is an excellent time to learn.

Tests will save you time

It's a mistake to think of tests merely as a negative aspect of development.

Without tests, the purpose or intended behavior of an application might be rather opaque. Even when it's your own code, you will sometimes find yourself poking around in it trying to find out what exactly it's doing.

Tests change that; they light up your code from the inside, and when something goes wrong, they focus light on the part that has gone wrong - *even if you hadn't even realized it had gone wrong*.

Tests make your code more attractive

```
You might have created a brilliant piece of software, but you will find that
many other developers will refuse to look at it because it lacks tests; without
tests, they won't trust it. Jacob Kaplan-Moss, one of Django's original
developers, says "Code without tests is broken by design."

That other developers want to see tests in your software before they take it
seriously is yet another reason for you to start writing tests.

Tests help teams work together
```

The previous points are written from the point of view of a single developer maintaining an application. Complex applications will be maintained by teams. Tests guarantee that colleagues don't inadvertently break your code (and that you don't break theirs without knowing). If you want to make a living as a Django programmer, you must be good at writing tests!

### Basic testing strategies

There are many ways to approach writing tests.

Some programmers follow a discipline called "`test-driven development`_"; they actually write their tests before they write their code. This might seem counterintuitive, but in fact it's similar to what most people will often do anyway: they describe a problem, then create some code to solve it. Test-driven development formalizes the problem in a Python test case.

More often, a newcomer to testing will create some code and later decide that it should have some tests. Perhaps it would have been better to write some tests earlier, but it's never too late to get started.

Sometimes it's difficult to figure out where to get started with writing tests. If you have written several thousand lines of Python, choosing something to test might not be easy. In such a case, it's fruitful to write your first test the next time you make a change, either when you add a new feature or fix a bug.

So let's do that right away.

### We identify a bug

Fortunately, there's a little bug in the `polls` application for us to fix right away: the `Question.was_published_recently()` method returns `True` if the `Question` was published within the last day (which is correct) but also if the `Question`’s `pub_date` field is in the future (which certainly isn't).

## Tutorial06

[Source · django/django](https://github.com/django/django/blob/main/docs/intro/tutorial06.txt)

### Writing your first Django app, part 6

Aside from the HTML generated by the server, web applications generally need to serve additional files — such as images, JavaScript, or CSS — necessary to render the complete web page. In Django, we refer to these files as "static files".

For small projects, this isn't a big deal, because you can keep the static files somewhere your web server can find it. However, in bigger projects -- especially those comprised of multiple apps -- dealing with the multiple sets of static files provided by each application starts to get tricky.

That's what `django.contrib.staticfiles` is for: it collects static files from each of your applications (and any other places you specify) into a single location that can easily be served in production.

First, create a directory called `static` in your `polls` directory. Django will look for static files there, similarly to how Django finds templates inside `polls/templates/`.

Django's STATICFILES_FINDERS setting contains a list of finders that know how to discover static files from various sources. One of the defaults is `AppDirectoriesFinder` which looks for a "static" subdirectory in each of the INSTALLED_APPS, like the one in `polls` we just created. The admin site uses the same directory structure for its static files.

Within the `static` directory you have just created, create another directory called `polls` and within that create a file called `style.css`. In other words, your stylesheet should be at `polls/static/polls/style.css`. Because of how the `AppDirectoriesFinder` staticfile finder works, you can refer to this static file in Django as `polls/style.css`, similar to how you reference the path for templates.

Just like templates, we *might* be able to get away with putting our static files directly in `polls/static` (rather than creating another `polls` subdirectory), but it would actually be a bad idea. Django will choose the first static file it finds whose name matches, and if you had a static file with the same name in a *different* application, Django would be unable to distinguish between them. We need to be able to point Django at the right one, and the best way to ensure this is by *namespacing* them. That is, by putting those static files inside *another* directory named for the application itself.

Put the following code in that stylesheet (`polls/static/polls/style.css`):

```css

li a {
    color: green;
}
```

The ` ` template tag generates the absolute URL of static files.

That's all you need to do for development.

Reload  and you should see that the question links are green (Django style!) which means that your stylesheet was properly loaded.

### Adding a background-image

Then, add a reference to your image in your stylesheet (`polls/static/polls/style.css`):

```css

body {
    background: white url("images/background.png") no-repeat;
}
```

Reload  and you should see the background loaded in the top left of the screen.

The ` ` template tag is not available for use in static files which aren't generated by Django, like your stylesheet. You should always use relative paths to link your static files between each other, because then you can change STATIC_URL (used by the static template tag to generate its URLs) without having to modify a bunch of paths in your static files as well.

These are the basics. For more details on settings and other bits included with the framework see the static files howto and the staticfiles reference. Deploying static files discusses how to use static files on a real server.

When you're comfortable with the static files, read part 7 of this tutorial to learn how to customize Django's automatically-generated admin site.

## Tutorial07

[Source · django/django](https://github.com/django/django/blob/main/docs/intro/tutorial07.txt)

### Customize the admin form

By registering the `Question` model with `admin.site.register(Question)`, Django was able to construct a default form representation. Often, you'll want to customize how the admin form looks and works. You'll do this by telling Django the options you want when you register the object.

Let's see how this works by reordering the fields on the edit form. Replace the `admin.site.register(Question)` line with:

```python

from django.contrib import admin

from .models import Question


class QuestionAdmin(admin.ModelAdmin):
    fields = ["pub_date", "question_text"]


admin.site.register(Question, QuestionAdmin)
```

You'll follow this pattern -- create a model admin class, then pass it as the second argument to `admin.site.register()` -- any time you need to change the admin options for a model.

This isn't impressive with only two fields, but for admin forms with dozens of fields, choosing an intuitive order is an important usability detail.

And speaking of forms with dozens of fields, you might want to split the form up into fieldsets:

```python

from django.contrib import admin

from .models import Question


class QuestionAdmin(admin.ModelAdmin):
    fieldsets = [
        (None, {"fields": ["question_text"]}),
        ("Date information", {"fields": ["pub_date"]}),
    ]


admin.site.register(Question, QuestionAdmin)
```

### Adding related objects

OK, we have our Question admin page, but a `Question` has multiple `Choice`\s, and the admin page doesn't display choices.

In that form, the "Question" field is a select box containing every question in the database. Django knows that a django.db.models.ForeignKey should be represented in the admin as a `` box. In our case, only one question exists at this point.

But, really, this is an inefficient way of adding `Choice` objects to the system. It'd be better if you could add a bunch of Choices directly when you create the `Question` object. Let's make that happen.

Remove the `register()` call for the `Choice` model. Then, edit the `Question` registration code to read:

```python

from django.contrib import admin

from .models import Choice, Question


class ChoiceInline(admin.StackedInline):
    model = Choice
    extra = 3


class QuestionAdmin(admin.ModelAdmin):
    fieldsets = [
        (None, {"fields": ["question_text"]}),
        ("Date information", {"fields": ["pub_date"], "classes": ["collapse"]}),
    ]
    inlines = [ChoiceInline]


admin.site.register(Question, QuestionAdmin)
```

This tells Django: "`Choice` objects are edited on the `Question` admin page. By default, provide enough fields for 3 choices."

It works like this: There are three slots for related Choices -- as specified by `extra` -- and each time you come back to the "Change" page for an already-created object, you get another three extra slots.

Note that there is an extra column that allows removing rows added using the "Add another Choice" button and rows that have already been saved.

### Customize the admin change list

Now that the Question admin page is looking good, let's make some tweaks to the "change list" page -- the one that displays all the questions in the system.

## Tutorial08

[Source · django/django](https://github.com/django/django/blob/main/docs/intro/tutorial08.txt)

### Installing Django Debug Toolbar

Django Debug Toolbar is a useful tool for debugging Django web applications. It's a third-party package that is maintained by the community organization Django Commons. The toolbar helps you understand how your application functions and to identify problems. It does so by providing panels that provide debug information about the current request and response.

To install a third-party application like the toolbar, you need to install the package by running the below command within an activated virtual environment. This is similar to our earlier step to install Django.

Third-party packages that integrate with Django need some post-installation setup to integrate them with your project. Often you will need to add the package's Django app to your INSTALLED_APPS setting. Some packages need other changes, like additions to your URLconf (`urls.py`).

Django Debug Toolbar requires several setup steps. Follow them in its installation guide. The steps are not duplicated in this tutorial, because as a third-party package, it may change separately to Django's schedule.

Once installed, you should be able to see the DjDT "handle" on the right side of the browser window when you browse to  Click it to open the debug toolbar and use the tools in each panel. See the panels documentation page__

### Getting help from others

At some point you will run into a problem, for example the toolbar may not render. When this happens and you're unable to resolve the issue yourself, there are options available to you.

### Installing other third-party packages

There are many more third-party packages, which you can find using the fantastic Django resource, Django Packages.

It can be difficult to know what third-party packages you should use. This depends on your needs and goals. Sometimes it's fine to use a package that's in its alpha state. Other times, you need to know it's production ready. Adam Johnson has a blog post that outlines a set of characteristics that qualifies a package as "well maintained". Django Packages shows data for some of these characteristics, such as when the package was last updated.

As Adam points out in his post, when the answer to one of the questions is "no", that's an opportunity to contribute.

The beginner tutorial ends here. In the meantime, you might want to check out some pointers on where to go from here.

If you are familiar with Python packaging and interested in learning how to turn polls into a "reusable app", check out Advanced tutorial: How to write reusable apps.

## Db · Models

[Source · django/django](https://github.com/django/django/blob/main/docs/topics/db/models.txt)

### Models

A model is the single, definitive source of information about your data. It contains the essential fields and behaviors of the data you're storing. Generally, each model maps to a single database table.

Each model is a Python class that subclasses django.db.models.Model.

Each attribute of the model represents a database field.

With all of this, Django gives you an automatically-generated database-access API; see /topics/db/queries.

### Quick example

`first_name` and `last_name` are fields_ of the model. Each field is specified as a class attribute, and each attribute maps to a database column.

The above `Person` model would create a database table like this:

```sql
CREATE TABLE "myapp_person" (
    "id" bigint NOT NULL PRIMARY KEY GENERATED BY DEFAULT AS IDENTITY,
    "first_name" varchar(30) NOT NULL,
    "last_name" varchar(30) NOT NULL
);
```

By default, the name of the table (`myapp_person`) is automatically derived from model metadata, combining the name of the app (`myapp`) and the lowercase name of the model (`person`). See table-names for more details.

An `id` field is added automatically, but this behavior can be overridden. See automatic-primary-key-fields.

The `CREATE TABLE` SQL in this example is formatted using PostgreSQL syntax, but Django uses SQL tailored to the database backend specified in your settings file. Database-specific field types such as `auto_increment` (MySQL), `bigint PRIMARY KEY GENERATED BY DEFAULT AS IDENTITY` (PostgreSQL), or `integer primary key autoincrement` (SQLite) are handled for you automatically, as is the quoting of field names.

### Using models

Once you have defined your models, you need to tell Django you're going to *use* those models. Do this by editing your settings file and changing the INSTALLED_APPS setting to add the name of the module that contains your `models.py`.

When you add new apps to INSTALLED_APPS, be sure to run manage.py migrate, optionally making migrations for them first with manage.py makemigrations.

### Fields

The most important part of a model -- and the only required part of a model -- is the list of database fields it defines. Fields are specified by class attributes. Be careful not to choose field names that conflict with the models API like `clean`, `save`, or `delete`.

### Field types

The column type, which tells the database what kind of data to store (e.g. `INTEGER`, `VARCHAR`, `TEXT`).

The default HTML widget to use when rendering a form field (e.g. ``, ``).

The minimal validation requirements, used in Django's admin and in automatically-generated forms.

Django ships with dozens of built-in field types; you can find the complete list in the model field reference. You can easily write your own fields if Django's built-in ones don't do the trick; see /howto/custom-model-fields.

### Field options

Each field takes a certain set of field-specific arguments (documented in the model field reference ). For example, django.db.models.CharField (and its subclasses) require a django.db.models.CharField.max_length argument which specifies the size of the `VARCHAR` database field used to store the data.

Field.null If `True`, Django will store empty values as `NULL` in the database. Default is `False`.

Field.blank If `True`, the field is allowed to be blank. Default is `False`.

Note that this is different than Field.null. Field.null is purely database-related, whereas Field.blank is validation-related. If a field has blank=True, form validation will allow entry of an empty value. If a field has blank=False, the field will be required.

Field.choices A sequence of 2-value tuples, a mapping, an enumeration type, or a callable (that expects no arguments and returns any of the previous formats), to use as choices for this field. If this is given, the default form widget will be a select box instead of the standard text field and will limit choices to the choices given.

## URLS

[Source · django/django](https://github.com/django/django/blob/main/docs/topics/http/urls.txt)

### URL dispatcher

A clean, elegant URL scheme is an important detail in a high-quality web application. Django lets you design URLs however you want, with no framework limitations.

### Overview

To design URLs for an app, you create a Python module informally called a URLconf (URL configuration). This module is pure Python code and is a mapping between URL path expressions to Python functions (your views).

This mapping can be as short or as long as needed. It can reference other mappings. And, because it's pure Python code, it can be constructed dynamically.

Django also provides a way to translate URLs according to the active language. See the internationalization documentation for more information.

### How Django processes a request

An instance of django.http.HttpRequest.

If the matched URL pattern contained no named groups, then the matches from the regular expression are provided as positional arguments.

The keyword arguments are made up of any named parts matched by the path expression that are provided, overridden by any arguments specified in the optional `kwargs` argument to django.urls.path or django.urls.re_path.

### Example

urlpatterns = [ path("articles/2003/", views.special_case_2003), path("articles/&lt;int:year&gt;/", views.year_archive), path("articles/&lt;int:year&gt;/&lt;int:month&gt;/", views.month_archive), path("articles/&lt;int:year&gt;/&lt;int:month&gt;/&lt;slug:slug&gt;/", views.article_detail), ]

To capture a value from the URL, use angle brackets.

Captured values can optionally include a converter type. For example, use `&lt;int:name&gt;` to capture an integer parameter. If a converter isn't included, any string, excluding a `/` character, is matched.

There's no need to add a leading slash, because every URL has that. For example, it's `articles`, not `/articles`.

A request to `/articles/2005/03/` would match the third entry in the list. Django would call the function `views.month_archive(request, year=2005, month=3)`.

`/articles/2003/` would match the first pattern in the list, not the second one, because the patterns are tested in order, and the first one is the first test to pass. Feel free to exploit the ordering to insert special cases like this. Here, Django would call the function `views.special_case_2003(request)`

`/articles/2003` would not match any of these patterns, because each pattern requires that the URL end with a slash.

`/articles/2003/03/building-a-django-site/` would match the final pattern. Django would call the function `views.article_detail(request, year=2003, month=3, slug="building-a-django-site")`.

### Path converters

`str` - Matches any non-empty string, excluding the path separator, `'/'`. This is the default if a converter isn't included in the expression.

`int` - Matches zero or any positive integer. Returns an `int`.

`slug` - Matches any slug string consisting of ASCII letters or numbers, plus the hyphen and underscore characters. For example, `building-your-1st-django-site`.

`uuid` - Matches a formatted UUID. To prevent multiple URLs from mapping to the same page, dashes must be included and letters must be lowercase. For example, `075194d3-6885-417e-a8a8-6c931e272f00`. Returns a uuid.UUID instance.

`path` - Matches any non-empty string, including the path separator, `'/'`. This allows you to match against a complete URL path rather than a segment of a URL path as with `str`.

### Registering custom path converters

For more complex matching requirements, you can define your own path converters.

A `regex` class attribute, as a string.

A `to_python(self, value)` method, which handles converting the matched string into the type that should be passed to the view function. It should raise `ValueError` if it can't convert the given value. A `ValueError` is interpreted as no match and as a consequence a 404 response is sent to the user unless another URL pattern matches.

A `to_url(self, value)` method, which handles converting the Python type into a string to be used in the URL. It should raise `ValueError` if it can't convert the given value. A `ValueError` is interpreted as no match and as a consequence django.urls.reverse will raise django.urls.NoReverseMatch unless another URL pattern matches.

## Templates

[Source · django/django](https://github.com/django/django/blob/main/docs/topics/templates.txt)

Being a web framework, Django needs a convenient way to generate HTML dynamically. The most common approach relies on templates. A template contains the static parts of the desired HTML output as well as some special syntax describing how dynamic content will be inserted. For a hands-on example of creating HTML pages with templates, see Tutorial 3.

A Django project can be configured with one or several template engines (or even zero if you don't use templates). Django ships built-in backends for its own template system, creatively called the Django template language (DTL), and for the popular alternative Jinja2_. Backends for other template languages may be available from third-parties. You can also write your own custom backend, see Custom template backend

Django defines a standard API for loading and rendering templates regardless of the backend. Loading consists of finding the template for a given identifier and preprocessing it, usually compiling it to an in-memory representation. Rendering means interpolating the template with context data and returning the resulting string.

The Django template language is Django's own template system. Until Django 1.8 it was the only built-in option available. It's a good template library even though it's fairly opinionated and sports a few idiosyncrasies. If you don't have a pressing reason to choose another backend, you should use the DTL, especially if you're writing a pluggable application and you intend to distribute templates. Django's contrib apps that include templates, like django.contrib.admin, use the DTL.

For historical reasons, both the generic support for template engines and the implementation of the Django template language live in the `django.template` namespace.

The template system isn't safe against untrusted template authors. For example, a site shouldn't allow its users to provide their own templates, since template authors can do things like perform XSS attacks and access properties of template variables that may contain sensitive information.

### Syntax

This is an overview of the Django template language's syntax. For details see the language syntax reference.

A Django template is a text document or a Python string marked-up using the Django template language. Some constructs are recognized and interpreted by the template engine. The main ones are variables and tags.

A template is rendered with a context. Rendering replaces variables with their values, which are looked up in the context, and executes tags. Everything else is output as is.

The syntax of the Django template language involves four constructs.

Tags provide arbitrary logic in the rendering process.

This definition is deliberately vague. For example, a tag can output content, serve as a control structure e.g. an "if" statement or a "for" loop, grab content from a database, or even enable access to other template tags.

A reference of built-in tags is available as well as instructions for writing custom tags.

A tag provides multi-line comments.

### Components

This is an overview of the Django template language's APIs. For details see the API reference.

```
template system. The main reason for instantiating an
language outside of a Django project.

adapting :class:`django.template.Engine` to Django's template backend API.

Template
```

django.template.Template represents a compiled template. Templates are obtained with.Engine.get_template or.Engine.from_string.

Likewise `django.template.backends.django.Template` is a thin wrapper adapting django.template.Template to the common template API.

```
data. It is passed to :meth:`.Template.render` for rendering a template.


The common API doesn't have an equivalent concept. Context data is passed in a
plain :class:`dict` and the current :class:`~django.http.HttpRequest` is passed
separately if needed.

Loaders
```

Template loaders are responsible for locating templates, loading them, and returning django.template.Template objects.

Django provides several built-in template loaders and supports custom template loaders.

## Queries

[Source · django/django](https://github.com/django/django/blob/main/docs/topics/db/queries.txt)

### Making queries

Once you've created your data models, Django automatically gives you a database-abstraction API that lets you create, retrieve, update and delete objects. This document explains how to use this API. Refer to the data model reference for full details of all the various model lookup options.

### Creating objects

To represent database-table data in Python objects, Django uses an intuitive system: A model class represents a database table, and an instance of that class represents a particular record in the database table.

To create an object, instantiate it using keyword arguments to the model class, then call django.db.models.Model.save to save it to the database.

Assuming models live in a `models.py` file inside a `blog` Django app, here is an example:

```pycon
>>> from blog.models import Blog
>>> b = Blog(name="Beatles Blog", tagline="All the latest Beatles news.")
>>> b.save()
```

This performs an `INSERT` SQL statement behind the scenes. Django doesn't hit the database until you explicitly call django.db.models.Model.save.

The django.db.models.Model.save method has no return value.

django.db.models.Model.save takes a number of advanced options not described here. See the documentation for django.db.models.Model.save for complete details.

To create and save an object in a single step, use the django.db.models.query.QuerySet.create method.

### Saving changes to objects

To save changes to an object that's already in the database, use django.db.models.Model.save.

Given a `Blog` instance `b5` that has already been saved to the database, this example changes its name and updates its record in the database:

```pycon
>>> b5.name = "New name"
>>> b5.save()
```

This performs an `UPDATE` SQL statement behind the scenes. Django doesn't hit the database until you explicitly call django.db.models.Model.save.

### Saving ForeignKey and ManyToManyField fields

Updating a django.db.models.ForeignKey field works exactly the same way as saving a normal field -- assign an object of the right type to the field in question. This example updates the `blog` attribute of an `Entry` instance `entry`, assuming appropriate instances of `Entry` and `Blog` are already saved to the database (so we can retrieve them below):

```pycon
>>> from blog.models import Blog, Entry
>>> entry = Entry.objects.get(pk=1)
>>> cheese_blog = Blog.objects.get(name="Cheddar Talk")
>>> entry.blog = cheese_blog
>>> entry.save()
```

Updating a django.db.models.ManyToManyField works a little differently -- use the django.db.models.fields.related.RelatedManager.add method on the field to add a record to the relation. This example adds the `Author` instance `joe` to the `entry` object:

```pycon
>>> from blog.models import Author
>>> joe = Author.objects.create(name="Joe")
>>> entry.authors.add(joe)
```

To add multiple records to a django.db.models.ManyToManyField in one go, include multiple arguments in the call to django.db.models.fields.related.RelatedManager.add, like this:

```pycon
>>> john = Author.objects.create(name="John")
>>> paul = Author.objects.create(name="Paul")
>>> george = Author.objects.create(name="George")
>>> ringo = Author.objects.create(name="Ringo")
>>> entry.authors.add(john, paul, george, ringo)
```

Django will complain if you try to assign or add an object of the wrong type.

### Retrieving objects

To retrieve objects from your database, construct a django.db.models.query.QuerySet via a django.db.models.Manager on your model class.

A django.db.models.query.QuerySet represents a collection of objects from your database. It can have zero, one or many *filters*. Filters narrow down the query results based on the given parameters. In SQL terms, a django.db.models.query.QuerySet equates to a `SELECT` statement, and a filter is a limiting clause such as `WHERE` or `LIMIT`.

A `Manager` is accessible only via model classes, rather than from model instances, to enforce a separation between "table-level" operations and "record-level" operations.

The django.db.models.Manager is the main source of querysets for a model. For example, `Blog.objects.all()` returns a django.db.models.query.QuerySet that contains all `Blog` objects in the database.

### Retrieving all objects

The simplest way to retrieve objects from a table is to get all of them. To do this, use the django.db.models.query.QuerySet.all method on a django.db.models.Manager:

```pycon
>>> all_entries = Entry.objects.all()
```

## Views

[Source · django/django](https://github.com/django/django/blob/main/docs/topics/http/views.txt)

### Writing views

A view function, or *view* for short, is a Python function that takes a web request and returns a web response. This response can be the HTML contents of a web page, or a redirect, or a 404 error, or an XML document, or an image... or anything, really. The view itself contains whatever arbitrary logic is necessary to return that response. This code can live anywhere you want, as long as it's on your Python path. There's no other requirement--no "magic," so to speak. For the sake of putting the code *somewhere*, the convention is to put views in a file called `views.py`, placed in your project or application directory.

### A simple view

Next, we define a function called `current_datetime`. This is the view function. Each view function takes an django.http.HttpRequest object as its first parameter, which is typically named `request`.

Note that the name of the view function doesn't matter; it doesn't have to be named in a certain way in order for Django to recognize it. We're calling it `current_datetime` here, because that name clearly indicates what it does.

The view returns an django.http.HttpResponse object that contains the generated response. Each view function is responsible for returning an django.http.HttpResponse object. (There are exceptions, but we'll get to those later.)

Django includes a TIME_ZONE setting that defaults to `America/Chicago`. This probably isn't where you live, so you might want to change it in your settings file.

### Mapping URLs to views

So, to recap, this view function returns an HTML page that includes the current date and time. To display this view at a particular URL, you'll need to create a *URLconf*; see /topics/http/urls for instructions.

if foo: return HttpResponseNotFound("Page not found") else: return HttpResponse("Page was found")

Because 404 errors are by far the most common HTTP error, there's an easier way to handle those errors.

### The Http404 exception

For convenience, and because it's a good idea to have a consistent 404 error page across your site, Django provides an `Http404` exception. If you raise `Http404` at any point in a view function, Django will catch it and return the standard error page for your application, along with an HTTP error code 404.

In order to show customized HTML when Django returns a 404, you can create an HTML template named `404.html` and place it in the top level of your template tree. This template will then be served when DEBUG is set to `False`.

When DEBUG is `True`, you can provide a message to `Http404` and it will appear in the standard 404 debug template. Use these messages for debugging purposes; they generally aren't suitable for use in a production 404 template.

### Customizing error views

The default error views in Django should suffice for most web applications, but can easily be overridden if you need any custom behavior. Specify the handlers as seen below in your URLconf (setting them anywhere else will have no effect).

Use the CSRF_FAILURE_VIEW setting to override the CSRF error view.

### Make assertions on the response here. For example

self.assertContains(response, "Error handler content", status_code=403)

### Async views

As well as being synchronous functions, views can also be asynchronous ("async") functions, normally defined using Python's `async def` syntax. Django will automatically detect these and run them in an async context. However, you will need to use an async server based on ASGI to get their performance benefits.

async def current_datetime(request): now = datetime.datetime.now() html = 'It is now %s.' % now return HttpResponse(html)

You can

## Forms

[Source · django/django](https://github.com/django/django/blob/main/docs/topics/forms/index.txt)

### Working with forms

This document provides an introduction to the basics of web forms and how they are handled in Django. For a more detailed look at specific areas of the forms API, see /ref/forms/api, /ref/forms/fields, and /ref/forms/validation.

Unless you're planning to build websites and applications that do nothing but publish content, and don't accept input from your visitors, you're going to need to understand and use forms.

Django provides a range of tools and libraries to help you build forms to accept input from site visitors, and then process and respond to the input.

### HTML forms

In HTML, a form is a collection of elements inside `...` that allow a visitor to do things like enter text, select options, manipulate objects or controls, and so on, and then send that information back to the server.

Some of these form interface elements - text input or checkboxes - are built into HTML itself. Others are much more complex; an interface that pops up a date picker or allows you to move a slider or manipulate controls will typically use JavaScript and CSS as well as HTML form `` elements to achieve these effects.

where*: the URL to which the data corresponding to the user's input should be returned

how*: the HTTP method the data should be returned by

As an example, the login form for the Django admin contains several `` elements: one of `type="text"` for the username, one of `type="password"` for the password, and one of `type="submit"` for the "Log in" button. It also contains some hidden text fields that the user doesn't see, which Django uses to determine what to do next.

It also tells the browser that the form data should be sent to the URL specified in the ``’s `action` attribute - `/admin/` - and that it should be sent using the HTTP mechanism specified by the `method` attribute - `post`.

When the `` element is triggered, the data is returned to `/admin/`.

### GET and POST

`GET` and `POST` are the only HTTP methods to use when dealing with forms.

Django's login form is returned using the `POST` method, in which the browser bundles up the form data, encodes it for transmission, sends it to the server, and then receives back its response.

GET, by contrast, bundles the submitted data into a string, and uses this to compose a URL. The URL contains the address where the data must be sent, as well as the data keys and values. You can see this in action if you do a search in the Django documentation, which will produce a URL of the form

`GET` and `POST` are typically used for different purposes.

Any request that could be used to change the state of the system - for example, a request that makes changes in the database - should use `POST`. `GET` should be used only for requests that do not affect the state of the system.

`GET` would also be unsuitable for a password form, because the password would appear in the URL, and thus, also in browser history and server logs, all in plain text. Neither would it be suitable for large quantities of data, or for binary data, such as an image. A web application that uses `GET` requests for admin forms is a security risk: it can be easy for an attacker to mimic a form's request to gain access to sensitive parts of the system. `POST`, coupled with other protections like Django's CSRF protection offers more control over access.

On the other hand, `GET` is suitable for things like a web search form, because the URLs that represent a `GET` request can easily be bookmarked, shared, or resubmitted.

Handling forms is a complex business. Consider Django's admin, where numerous items of data of several different types may need to be prepared for display in a form, rendered as HTML, edited using a convenient interface, returned to the server, validated and cleaned up, and then saved or passed on for further processing.

## Default

[Source · django/django](https://github.com/django/django/blob/main/docs/topics/auth/default.txt)

### Using the Django authentication system

This document explains the usage of Django's authentication system in its default configuration. This configuration has evolved to serve the most common project needs, handling a reasonably wide range of tasks, and has a careful implementation of passwords and permissions. For projects where authentication needs differ from the default, Django supports extensive extension and customization of authentication.

Django authentication provides both authentication and authorization together and is generally referred to as the authentication system, as these features are somewhat coupled.

### User objects

django.contrib.auth.models.User objects are the core of the authentication system. They typically represent the people interacting with your site and are used to enable things like restricting access, registering user profiles, associating content with creators etc. Only one class of user exists in Django's authentication framework, i.e., 'superusers' or admin 'staff' users are just user objects with special attributes set, not different classes of user objects.

django.contrib.auth.models.User.username

django.contrib.auth.models.User.password

django.contrib.auth.models.User.email

django.contrib.auth.models.User.first_name

django.contrib.auth.models.User.last_name

### Creating users

The most direct way to create users is to use the included django.contrib.auth.models.UserManager.create_user helper function:

```pycon
>>> from django.contrib.auth.models import User
>>> user = User.objects.create_user("john", "lennon@thebeatles.com", "johnpassword")

# At this point, user is a User object that has already been saved
# to the database. You can continue to change its attributes
# if you want to change other fields.
>>> user.last_name = "Lennon"
>>> user.save()
```

If you have the Django admin installed, you can also create users interactively.

### Creating superusers

You will be prompted for a password. After you enter one, the user will be created immediately. If you leave off the --username or --email options, it will prompt you for those values.

### Changing passwords

Django does not store raw (clear text) passwords on the user model, but only a hash (see documentation of how passwords are managed for full details). Because of this, do not attempt to manipulate the password attribute of the user directly. This is why a helper function is used when creating a user.

manage.py changepassword *username* offers a method of changing a user's password from the command line. It prompts you to change the password of a given user which you must enter twice. If they both match, the new password will be changed immediately. If you do not supply a user, the command will attempt to change the password whose username matches the current system user.

If you have the Django admin installed, you can also change user's passwords on the authentication system's admin pages.

Django also provides views and forms that may be used to allow users to change their own passwords.

Changing a user's password will log out all their sessions. See session-invalidation-on-password-change for details.

### Authenticating users

from django.contrib.auth import authenticate

### No backend authenticated the credentials

`request` is an optional django.http.HttpRequest which is passed on the `authenticate()` method of the authentication backends.

This is a low level way to authenticate a set of credentials; for example, it's used by the django.contrib.auth.middleware.RemoteUserMiddleware. Unless you are writing your own authentication system, you probably won't use this. Rather if you're looking for a way to login a user, use the django.contrib.auth.views.LoginView.

### Permissions and Authorization

Django comes with a built-in permissions system. It provides a way to assign permissions to specific users and groups of users.

It's used by the Django admin site, but you're welcome to use it in your own code.

Access to view objects is limited to users with the "view" or "change" permission for that type of object.

## Testing · Testing

[Source · django/django](https://github.com/django/django/blob/main/docs/topics/testing/overview.txt)

### Writing and running tests

The testing tutorial, the testing tools reference, and the advanced testing topics.

This document is split into two primary sections. First, we explain how to write tests with Django. Then, we explain how to run them.

### Writing tests

Django's unit tests use a Python standard library module: unittest. This module defines tests using a class-based approach.

cat.sound = "hiss" cat.save(update_fields=["sound"]) self.assertEqual(cat.speak(), 'The cat says "hiss"')

When you run your tests, the default behavior of the test utility is to find all the test case classes (that is, subclasses of unittest.TestCase) in any file whose name begins with `test`, automatically build a test suite out of those test case classes, and run that suite.

The default startapp template creates a `tests.py` file in the new application. This might be fine if you only have a few tests, but as your test suite grows you'll likely want to restructure it into a tests package so you can split your tests into different submodules such as `test_models.py`, `test_views.py`, `test_forms.py`, etc. Feel free to pick whatever organizational scheme you like.

If your tests rely on database access such as creating or querying models, be sure to create your test classes as subclasses of django.test.TestCase rather than unittest.TestCase.

Using unittest.TestCase avoids the cost of running each test in a transaction and flushing the database, but if your tests interact with the database their behavior will vary based on the order that the test runner executes them. This can lead to unit tests that pass when run in isolation but fail when run in a suite.

### Running tests

Once you've written tests, run them using the test command of your project's `manage.py` utility:

```shell
$ ./manage.py test
```

Test discovery is based on the unittest module's built-in test discovery. By default, this will discover tests in any file named `test*.py` under the current working directory.

You can specify particular tests to run by supplying any number of "test labels" to `./manage.py test`. Each test label can be a full Python dotted path to a package, module, `TestCase` subclass, or test method. For instance:

```shell
# Run all the tests in the animals.tests module
$ ./manage.py test animals.tests

# Run all the tests found within the 'animals' package
$ ./manage.py test animals

# Run just one test case class
$ ./manage.py test animals.tests.AnimalTestCase

# Run just one test method
$ ./manage.py test animals.tests.AnimalTestCase.test_animals_can_speak
```

You can also provide a path to a directory to discover tests below that directory:

```shell
$ ./manage.py test animals/
```

You can specify a custom filename pattern match using the `-p` (or `--pattern`) option, if your test files are named differently from the `test*.py` pattern:

```shell
$ ./manage.py test --pattern="tests_*.py"
```

If you press `Ctrl-C` while the tests are running, the test runner will wait for the currently running test to complete and then exit gracefully. During a graceful exit the test runner will output details of any test failures, report on how many tests were run and how many errors and failures were encountered, and destroy any test databases as usual. Thus pressing `Ctrl-C` can be very useful if you forget to pass the --failfast option, notice that some tests are unexpectedly failing and want to get details on the failures without waiting for the full test run to complete.

If you do not want to wait for the currently running test to finish, you can press `Ctrl-C` a second time and the test run will halt immediately, but not gracefully. No details of the tests run before the interruption will be reported, and any test databases created by the run will not be destroyed.

It's a good idea to run your tests with Python warnings enabled: `python -Wa manage.py test`. The `-Wa` flag tells Python to display deprecation warnings. Django, like many other Python libraries, uses these warnings to flag when features are going away. It also might flag areas in your code that aren't strictly wrong but could benefit from a better implementation.

### The test database

Tests that require a database (namely, model tests) will not use your "real" (production) database. Separate, blank databases are created for the tests.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- django/django contributors — BSD

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
