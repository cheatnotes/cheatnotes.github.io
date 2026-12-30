# Ruby on Rails Cheat Sheet

**Rails 8 · Ruby · 3000**

Build a Rails resource with Active Record, strong parameters, REST routes, views and tests. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Ruby on Rails commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. For HTTP checks, start your local server in another terminal. Adjust the port and path to your application. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://guides.rubyonrails.org/command_line.html) · 33 commands

### Start a project

**Change** · Generate a Rails application with the default test framework. Enter lab and use its binstubs.

```bash
rails new lab
```

### Rails workspace

**Check** · Match the interpreter against .ruby-version before resolving native extensions.

```bash
ruby --version
```

**Check** · Confirm that required gems are installed for the current application.

```bash
bundle check
```

**Change** · Resolve and install Gemfile dependencies. Review any lockfile differences before committing.

```bash
bundle install
```

**Check** · Inspect framework versions, environment and database adapter together.

```bash
bin/rails about
```

**Change** · Start a development server on the local interface. Stop it before reusing this port.

```bash
bin/rails server -b 127.0.0.1 -p 3000
```

**Check** · List named route helpers with their verbs and controller actions.

```bash
bin/rails routes
```

**Check** · Show only routes matching orders after wiring a new resource.

```bash
bin/rails routes -g orders
```

**Change** · Create the model, fixture and migration. Review column defaults and null constraints.

```bash
bin/rails generate model Order total_cents:integer
```

**Change** · Create read actions and views. Reconcile generated GET routes with resource declarations.

```bash
bin/rails generate controller Orders index show
```

**Change** · Append a column through a separate migration so existing deployments can upgrade incrementally.

```bash
bin/rails generate migration AddStateToOrders state:string
```

**Change** · Prepare the configured database and apply required setup. Initial setup may load seed data.

```bash
bin/rails db:prepare
```

**Check** · Compare recorded migration versions with the files available in this checkout.

```bash
bin/rails db:migrate:status
```

**Change** · Apply pending migrations in the selected environment. Confirm the target connection first.

```bash
bin/rails db:migrate
```

**Change** · Refresh the schema snapshot from the current database. Inspect the resulting diff for drift.

```bash
bin/rails db:schema:dump
```

**Change** · Open a console that rolls back database changes on exit. External requests and files are still real.

```bash
bin/rails console --sandbox
```

**Check** · Confirm the runtime environment inside the initialized application before running scripts.

```bash
bin/rails runner 'puts Rails.env'
```

**Change** · Run the default test suite in the test environment after preparing the database.

```bash
bin/rails test
```

**Change** · Run full browser tests with the configured driver and browser available.

```bash
bin/rails test:system
```

**Change** · Eager-load constants to find filenames that do not match class names.

```bash
bin/rails zeitwerk:check
```

**Change** · Generate production assets where an asset pipeline is installed. Check output paths and fingerprints.

```bash
bin/rails assets:precompile
```

**Check** · Inspect request processing order when cookies or sessions disappear between layers.

```bash
bin/rails middleware
```

**Check** · Review initialization order while investigating boot dependencies.

```bash
bin/rails initializers
```

**Check** · Summarize source and test sizes to identify large areas without much test code.

```bash
bin/rails stats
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

**Change** · Validate without a table. One test passes with two assertions. See Working examples for file placement and prerequisites.

```bash
bin/rails test test/models/quantity_test.rb
```

**Change** · Freeze a billing date. The renewal falls on February 29, 2024. See Working examples for file placement and prerequisites.

```bash
bin/rails test test/models/window_test.rb
```

**Change** · Merge nested preferences. The merged theme is dark. The locale and original theme survive. See Working examples for file placement and prerequisites.

```bash
bin/rails test test/models/preferences_test.rb
```

## Working examples

Use a Rails application with Minitest enabled. Copy examples/test into the project root. Run bin/rails db:prepare in a fresh local app before testing. Each file uses the generated test_helper.

### 1. Validate without a table

Include ActiveModel::Model to get attribute initialization and validations on a plain object. Check boundary values to verify that the smallest valid order is accepted.

Save as test/models/quantity_test.rb and run bin/rails test test/models/quantity_test.rb.

```ruby
require "test_helper"

class QuantityTest < ActiveSupport::TestCase
  class Order
    include ActiveModel::Model
    attr_accessor :units
    validates :units, numericality: { only_integer: true, greater_than: 0 }
  end

  test "positive quantities" do
    refute Order.new(units: 0).valid?
    assert Order.new(units: 1).valid?
  end
end
```

> **Expected result** · One test passes with two assertions.

### 2. Freeze a billing date

Use travel_to with a block to restore the original clock automatically. Advancing one calendar month from January 31 tests the leap-year boundary that a fixed 30-day offset misses.

Save as test/models/window_test.rb and run bin/rails test test/models/window_test.rb.

```ruby
require "test_helper"

class WindowTest < ActiveSupport::TestCase
  test "month end renewal" do
    travel_to Time.zone.local(2024, 1, 31, 12) do
      assert_equal Date.new(2024, 2, 29), Date.current.next_month
    end
  end
end
```

> **Expected result** · The renewal falls on February 29, 2024.

### 3. Merge nested preferences

Active Support deep_merge preserves sibling values while applying the nested override. Check the original object too so unexpected mutation fails the test.

Save as test/models/preferences_test.rb and run bin/rails test test/models/preferences_test.rb.

```ruby
require "test_helper"

class PreferencesTest < ActiveSupport::TestCase
  test "override one setting" do
    base = { ui: { theme: "light", locale: "en" } }
    result = base.deep_merge(ui: { theme: "dark" })
    assert_equal "dark", result[:ui][:theme]
    assert_equal "en", result[:ui][:locale]
    assert_equal "light", base[:ui][:theme]
  end
end
```

> **Expected result** · The merged theme is dark. The locale and original theme survive.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `resources` | Generate REST routes |
| `params.expect` | Require and permit inputs |
| `render json` | Serialize a response |
| `validates` | Enforce model rules |
| `scope` | Name a query |
| `bin/rails` | Use the project executable |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files. The starter uses a route file, a model and a controller.

```bash
rails new tasks --api
cd tasks
bin/rails generate model Task title:string done:boolean
bin/rails db:migrate
bin/rails server
```

### Starter file

Save the following in `config/routes.rb`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Create an API-only Rails application. The starter needs three files. The route declaration limits the controller surface, the model normalizes input, and the controller exposes records as JSON.

```ruby
Rails.application.routes.draw do
  resources :tasks, only: [:index, :show, :create, :update]
end
```

### app/models/task.rb
```ruby
class Task < ApplicationRecord
  normalizes :title, with: ->(value) { value.strip }
  validates :title, presence: true, length: { maximum: 120 }
  scope :pending, -> { where(done: false) }
end
```

### app/controllers/tasks_controller.rb
```ruby
class TasksController < ApplicationController
  def index
    render json: Task.order(:id).limit(100)
  end

  def show
    render json: Task.find(params[:id])
  end

  def create
    task = Task.new(params.expect(task: [:title]))
    task.done = false
    if task.save
      render json: task, status: :created
    else
      render json: { errors: task.errors }, status: 422
    end
  end

  def update
    task = Task.find(params[:id])
    if task.update(params.expect(task: [:title, :done]))
      render json: task
    else
      render json: { errors: task.errors }, status: 422
    end
  end
end
```

## Query in the console
Open bin/rails console. The bang variant raises when a write fails. Pluck returns plain values without constructing complete model objects.
```ruby
task = Task.create!(title: "Plan", done: false)
Task.pending.order(:id).pluck(:id, :title)
task.update!(done: true)
task.reload.done
```

## Inspect generated routes
Compare each HTTP verb with its controller method. The same path can mean read or update depending on the verb.
```bash
bin/rails routes -g tasks
bin/rails db:migrate:status
bin/rails test
```

## Render a web view
For a full-stack Rails project with Action View enabled, set @tasks in the HTML index action and save this template as app/views/tasks/index.html.erb. The API-only starter returns JSON.
```erb
<ul>
  <% @tasks.each do |task| %>
    <li><%= link_to task.title, task_path(task) %></li>
  <% end %>
</ul>
```

## Integration test
Save as test/integration/tasks_test.rb. The nested object matches the controller's expected parameter root.
```ruby
require "test_helper"
class TasksTest < ActionDispatch::IntegrationTest
  test "creates a task" do
    assert_difference "Task.count", 1 do
      post tasks_path, params: { task: { title: "Read" } }, as: :json
    end
    assert_response :created
    assert_equal false, response.parsed_body["done"]
  end
end
```

## Exercise the HTTP contract

Start the server, then use a second POSIX shell. These requests target the starter before the extensions. Rails includes created_at and updated_at in the response. The ID sequence can continue across restarts.

### Create and read

```bash
url=http://localhost:3000/tasks
curl -i "$url"
curl -i "$url" -H "Accept: application/json" -H "Content-Type: application/json" -d '{"task":{"title":"Read"}}'
curl -i "$url"
```

Expect status 201 for creation and 200 for the list. With empty storage the created object contains these fields. Compare the returned ID before using it in another request.

```json
{"id":1,"title":"Read","done":false}
```

### Reject invalid input

In the same shell, send a title made entirely of spaces.

```bash
curl -i "$url" -H "Accept: application/json" -H "Content-Type: application/json" -d '{"task":{"title":"   "}}'
```

Expect HTTP 422. Fetch the list again and verify that the number of records is unchanged.

### State and persistence

The database retains records across restarts. Check the active Rails environment before comparing development and test data.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| A POST returns 400 | Send a task object with a title key. |
| A migration is pending | Run bin/rails db:migrate in the intended environment before starting the server. |

## Further reading

- [Ruby on Rails documentation](https://guides.rubyonrails.org/getting_started.html)
- [Compare with Laravel](../laravel/)
- [Compare with Django](../django/)


## Practice lab

### A nested resource shows the wrong record

Create two projects with similarly named tasks. Load tasks through the selected project association and test a URL pairing the wrong parent and child. Verify the response and the database after a rejected update. Keep the ownership check in the lookup.

## Ruby on Rails reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Routing

[Source · rails/rails](https://github.com/rails/rails/blob/main/guides/source/routing.md)

### Rails Routing from the Outside In

How to interpret the code in `config/routes.rb`.

How to construct your own routes, using either the preferred resourceful style or the `match` method.

How to declare route parameters, which are passed onto controller actions.

How to automatically create paths and URLs using route helpers.

Advanced techniques such as creating constraints and mounting Rack endpoints.

### The Purpose of the Rails Router

The Rails router matches incoming HTTP requests to specific controller actions in your Rails application based on the URL path. (It can also forward to a Rack application.) The router also generates path and URL helpers based on the resources configured in the router.

### Routing Incoming URLs to Code

When your Rails application receives an incoming request, it asks the router to match it to a controller action (aka method). For example, take the following incoming request:

```
GET /users/17
```

If the first matching route is:

```ruby
get "/users/:id", to: "users#show"
```

The request is matched to the `UsersController` class's `show` action with `{ id: '17' }` in the `params` hash.

The `to:` option expects a `controller#action` format when passed a string. Alternatively, you can pass a symbol and use the `action:` option, instead of `to:`. You can also pass a string without a `#`, in which case the `controller:` option is used instead of `to:`. For example:

```ruby
get "/users/:id", controller: "users", action: :show
```

Rails uses snake_case for controller names when specifying routes. For example, if you have a controller named `UserProfilesController`, you would specify a route to the show action as `user_profiles#show`.

### Generating Paths and URLs from Code

The Router automatically generates path and URL helper methods for your application. With these methods you can avoid hard-coded path and URL strings.

For example, the `user_path` and `user_url` helper methods are available when defining the following route:

```ruby
get "/users/:id", to: "users#show", as: "user"
```

The `as:` option is used to provide a custom name for a route, which is used when generating URL and path helpers.

Assuming your application contains this code in the controller:

```ruby
@user = User.find(params[:id])
```

The router will generate the path `/users/17` from `user_path(@user)`. Using the `user_path` helper allows you to avoid having to hard-code a path in your views. This is helpful if you eventually move the route to a different URL, as you won't need to update the corresponding views.

### Configuring the Rails Router

Since this is a regular Ruby source file, you can use all of Ruby's features (like conditionals and loops) to help you define your routes.

The `Rails.application.routes.draw do... end` block that wraps your route definitions is required to establish the scope for the router DSL (Domain Specific Language) and must not be deleted.

Be careful with variable names in `routes.rb` as they can clash with the DSL methods of the router.

Resource routing allows you to quickly declare all of the common routes for a given resource controller. For example, a single call to `resources` declares all of the necessary routes for the `index`, `show`, `new`, `edit`, `create`, `update`, and `destroy` actions, without you having to declare each route separately.

### Resources on the Web

Browsers request pages from Rails by making a request for a URL using a specific HTTP verb, such as `GET`, `POST`, `PATCH`, `PUT`, and `DELETE`. Each HTTP verb is a request to perform an operation on the resource. A resource route maps related requests to actions in a single controller.

it asks the router to map it to a controller action. If the first matching route is:

```ruby
resources :photos
```

Rails would dispatch that request to the `destroy` action on the `PhotosController` with `{ id: '17' }` in `params`.

### CRUD, Verbs, and Actions

Since the router uses the HTTP verb *and* path to match inbound requests, four URLs can map to seven different controller actions. For example, the same `photos/` path matches to `photos#index` when the verb is `GET` and `photos#create` when the verb is `POST`.

Order matters in the `routes.rb` file. Rails routes are matched in the order they are specified. For example, if you have a `resources :photos` above a `get 'photos/poll'` the `show` action's route for the `resources` line will be matched before the `get` line. If you want the `photos/poll` route to match first, you'll need to move the `get` line above the `resources` line.

### Path and URL Helpers

Creating a resourceful route will also expose a number of helpers to controllers and views in your application.

Parameters to the path helpers, such as `:id` above, are passed to the generated URL, such that `edit_photo_path(10)` will return `/photos/10/edit`.

Each of these `_path` helpers also have a corresponding `_url` helper (such as `photos_url`) which returns the same path prefixed with the current host, port, and path prefix.

The prefix used before "_path" and "_url" is the route name and can be identified by looking at the "prefix" column of the `bin/rails routes` command output. To learn more see Listing Existing Routes below.

### Defining Multiple Resources at the Same Time

If you need to create routes for more than one resource, you can save a bit of typing by defining them all with a single call to `resources`:

```ruby
resources :photos, :books, :videos
```

The above is a shortcut for:

```ruby
resources :photos
resources :books
resources :videos
```

### Singular Resources

Sometimes, you have a resource that users expect to have only one (i.e. it does not make sense to have an `index` action to list all values of that resource). In that case, you can use `resource` (singular) instead of `resources`.

The call to `resolve` is necessary for converting instances of the `Geocoder` to singular routes through record identification.

## Source · Testing

[Source · rails/rails](https://github.com/rails/rails/blob/main/guides/source/testing.md)

### Testing Rails Applications

This guide explores how to write tests in Rails.

How to write unit, functional, integration, and system tests for your application.

Other popular testing approaches and plugins.

Writing automated tests can be a faster way of ensuring your code continues to work as expected than manual testing through the browser or the console. Failing tests can quickly reveal issues, allowing you to identify and fix bugs early in the development process. This practice not only improves the reliability of your code but also improves confidence in your changes.

Rails makes it easy to write tests. You can

### Introduction to Testing

With Rails, testing is central to the development process right from the creation of a new application.

### Test Setup

Rails creates a `test` directory for you as soon as you create a Rails project using `bin/rails new` _application_name_. If you list the contents of this directory then you will see:

```bash
$ ls -F test
controllers/  fixtures/  helpers/  integration/  mailers/  models/  test_helper.rb
```

### Test Directories

The `helpers`, `mailers`, and `models` directories store tests for view helpers, mailers, and models, respectively.

The `controllers` directory is used for tests related to controllers, routes, and views, where HTTP requests will be simulated and assertions made on the outcomes.

The `integration` directory is reserved for tests that cover interactions between controllers.

Fixtures are a way of mocking up data to use in your tests, so that you don't have to use 'real' data. They are stored in the `fixtures` directory, and you can

The `test_helper.rb` file holds the default configuration for your tests.

When you first generate system tests, a `system` directory and an `application_system_test_case.rb` file will be created.

The `system` directory holds system tests, which are used for full browser testing of your application. System tests allow you to test your application the way your users experience it and help you test your JavaScript as well. System tests inherit from Capybara and perform in-browser tests for your application.

The `application_system_test_case.rb` file holds the default configuration for your system tests.

A `jobs` directory will also be created for your job tests when you first generate a job.

### The Test Environment

By default, every Rails application has three environments: development, test, and production.

Each environment's configuration can be modified similarly. In this case, we can modify our test environment by changing the options found in `config/environments/test.rb`.

Your tests are run under `RAILS_ENV=test`. This is set by Rails automatically.

### Writing Your First Test

The default test stub in `test/models/article_test.rb` looks like this:

```ruby
require "test_helper"

class ArticleTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
```

A line by line examination of this file will help get you oriented to Rails testing code and terminology.

```ruby
require "test_helper"
```

Requiring the file, `test_helper.rb`, loads the default configuration to run tests. All methods added to this file are also available in tests when this file is included.

This is called a test case, because the `ArticleTest` class inherits from `ActiveSupport::TestCase`. It therefore also has all the methods from `ActiveSupport::TestCase` available to it. Later in this guide, we'll see some of the methods this gives us.

Any method defined within a class inherited from `Minitest::Test` (which is the superclass of `ActiveSupport::TestCase`) that begins with `test_` is simply called a test. So, methods defined as `test_password` and `test_valid_password` are test names and are run automatically when the test case is run.

Rails also adds a `test` method that takes a test name and a block. It generates a standard `Minitest::Unit` test with method names prefixed with `test_`, allowing you to focus on writing the test logic without having to think about naming the methods. For example, you can write:

```ruby
test "the truth" do
  assert true
end
```

Which is approximately the same as writing this:

```ruby
def test_the_truth
  assert true
end
```

Although you can still use regular method definitions, using the `test` macro allows for a more readable test name.

The method name is generated by replacing spaces with underscores. The result does not need to be a valid Ruby identifier, as Ruby allows any string to serve as a method name, including those containing punctuation characters. While this may require using `define_method` and `send` to define and invoke such methods, there are few formal restrictions on the names themselves.

This part of a test is called an 'assertion':

```ruby
assert true
```

does this value equal that value?

is this object nil?

does this line of code throw an exception?

is the user's password greater than 5 characters?

Every test may contain one or more assertions, with no restriction as to how many assertions are allowed. Only when all the assertions are successful will the test pass.

### Your First Failing Test

To see how a test failure is reported, you can add a failing test to the `article_test.rb` test case. In this example, it is asserted that the article will not save without meeting certain criteria; hence, if the article saves successfully, the test will fail, demonstrating a test failure.

```ruby#4-7
require "test_helper"

class ArticleTest < ActiveSupport::TestCase
  test "should not save article without title" do
    article = Article.new
    assert_not article.save
  end
end
```

Here is the output if this newly added test is run:

```bash
$ bin/rails test test/models/article_test.rb
Running 1 tests in a single process (parallelization threshold is 50)
Run options: --seed 44656

# Running:

F

Failure:
ArticleTest#test_should_not_save_article_without_title [/path/to/blog/test/models/article_test.rb:4]:
Expected true to be nil or false


bin/rails test test/models/article_test.rb:4



Finished in 0.023918s, 41.8090 runs/s, 41.8090 assertions/s.

1 runs, 1 assertions, 1 failures, 0 errors, 0 skips
```

To get this test to pass a model-level validation can be added for the `title` field.

The small green dot displayed means that the test has passed successfully.

In the process above, a test was written first which fails for a desired functionality, then after, some code was written which adds the functionality. Finally, the test was run again to ensure it passes. This approach to software development is referred to as _Test-Driven Development_ (TDD).

## Getting started

[Source · rails/rails](https://github.com/rails/rails/blob/main/guides/source/getting_started.md)

### Getting Started with Rails

How to install Rails, create a new Rails application, and connect your application to a database.

The general layout of a Rails application.

The basic principles of MVC (Model, View, Controller) and RESTful design.

How to quickly generate the starting pieces of a Rails application.

How to deploy your app to production using Kamal.

### Introduction

Welcome to Ruby on Rails! In this guide, we'll walk through the core concepts of building web applications with Rails. You don't need any experience with Rails to follow along with this guide.

Rails is a web framework built for the Ruby programming language. Rails takes advantage of many features of Ruby so we strongly recommend learning the basics of Ruby so that you understand some of the basic terms and vocabulary you will see in this tutorial.

Official Ruby Programming Language website

List of Free Programming Books

### Rails Philosophy

Rails is a web application development framework written in the Ruby programming language. It is designed to make programming web applications easier by making assumptions about what every developer needs to get started. It allows you to write less code while accomplishing more than many other languages and frameworks. Experienced Rails developers also report that it makes web application development more fun.

Rails is opinionated software. It makes the assumption that there is a "best" way to do things, and it's designed to encourage that way - and in some cases to discourage alternatives. If you learn "The Rails Way" you'll probably discover a tremendous increase in productivity. If you persist in bringing old habits from other languages to your Rails development, and trying to use patterns you learned elsewhere, you may have a less happy experience.

Don't Repeat Yourself: DRY is a principle of software development which states that "Every piece of knowledge must have a single, unambiguous, authoritative representation within a system". By not writing the same information over and over again, our code is more maintainable, more extensible, and less buggy.

Convention Over Configuration: Rails has opinions about the best way to do many things in a web application, and defaults to this set of conventions, rather than require that you define them yourself through endless configuration files.

### Creating a New Rails App

We're going to build a project called `store` - a simple e-commerce app that demonstrates several of Rails' built-in features.

Any commands prefaced with a dollar sign `$` should be run in the terminal.

### Prerequisites

Follow the Install Ruby on Rails Guide if you need to install Ruby and/or Rails.

Let's verify the correct version of Rails is installed. To display the current version, open a terminal and run the following. You should see a version number printed out:

```bash
$ rails --version
Rails 8.2.0
```

The version shown should be Rails 8.2.0 or higher.

### Creating Your First Rails App

Rails comes with several commands to make life easier. Run `rails --help` to see all of the commands.

`rails new` generates the foundation of a fresh Rails application for you, so let's start there.

To create our `store` application, run the following command in your terminal:

```bash
$ rails new store
```

You can customize the application Rails generates by using flags. To see these options, run `rails new --help`.

After your new application is created, switch to its directory:

```bash
$ cd store
```

### Directory Structure

Let's take a quick glance at the files and directories that are included in a new Rails application. You can open this folder in your code editor or run `ls -la` in your terminal to see the files and directories.

### Model-View-Controller Basics

Model - Manages the data in your application. Typically, your database tables.

View - Handles rendering responses in different formats like HTML, JSON, XML, etc.

Controller - Handles user interactions and the logic for each request.

Now that we've got a basic understanding of MVC, let's see how it's used in Rails.

Let's start easy by creating our application's database and boot up our Rails server for the first time.

In your terminal, run the following commands in the `store` directory:

```bash
$ bin/rails db:create
```

This will initially create the application's database.

```bash
$ bin/rails server
```

When we run commands inside an application directory, we should use `bin/rails`. This makes sure the application's version of Rails is used.

This will start up a web server called Puma that will serve static files and your Rails application:

```bash
=> Booting Puma
=> Rails 8.2.0 application starting in development
=> Run `bin/rails server --help` for more startup options
Puma starting in single mode...
* Puma version: 6.4.3 (ruby 3.3.5-p100) ("The Eagle of Durango")
*  Min threads: 3
*  Max threads: 3
*  Environment: development
*          PID: 12345
* Listening on http://127.0.0.1:3000
* Listening on http://[::1]:3000
Use Ctrl-C to stop
```

To stop the Rails server anytime, press `Ctrl-C` in your terminal.

### Autoloading in Development

Developer happiness is a cornerstone philosophy of Rails and one way of achieving this is with automatic code reloading in development.

Once you start the Rails server, new files or changes to existing files are detected and automatically loaded or reloaded as necessary. This allows you to focus on building without having to restart your Rails server after every change.

You may also notice that Rails applications rarely use `require` statements like you may have seen in other programming languages. Rails uses naming conventions to require files automatically so you can focus on writing your application code.

### Creating a Database Model

Active Record is a feature of Rails that maps relational databases to Ruby code. It helps generate the structured query language (SQL) for interacting with the database like creating, updating, and deleting tables and records. Our application is using SQLite which is the default for Rails.

## Active job basics

[Source · rails/rails](https://github.com/rails/rails/blob/main/guides/source/active_job_basics.md)

This guide provides you with all you need to get started in creating, enqueuing and executing background jobs.

How to create and enqueue jobs.

How to configure and use Solid Queue.

How to run jobs in the background.

How to send emails from your application asynchronously.

How to write jobs that pause and resume progress during deploys.

The Active Job Rails framework allows you to declare background jobs and execute them on a queuing backend. It provides a consistent, high-level interface for common asynchronous tasks such as sending emails, processing data, or performing periodic maintenance tasks.

The goal of background jobs is to move long-running or non-critical work out of the HTTP request-response cycle and into a background queue (such as the default Solid Queue), and keep the web requests fast and responsive. This separation allows applications to perform work asynchronously, scale background processing independently, and execute multiple tasks in parallel without blocking user interactions.

### Creating Jobs

This section provides a step-by-step guide for defining a job Ruby class and then using the `perform_*` method to enqueue work to be executed in the background.

### Defining a Job

Active Job provides a Rails generator to create jobs. The following will create a job in the `app/jobs` directory (with tests under `test/jobs`):

```bash
$ bin/rails generate job guests_cleanup
invoke  test_unit
create    test/jobs/guests_cleanup_job_test.rb
create  app/jobs/guests_cleanup_job.rb
```

If you don't want to use a generator, you can create your own file inside of `app/jobs` and define a class that inherits from `ApplicationJob`.

Here's what a job looks like:

```ruby
class GuestsCleanupJob < ApplicationJob
  queue_as :default

  def perform(*guests)
    # Do something later
  end
end
```

Note that you can define the `perform` method inside a job class with as many arguments as you want.

If your application uses a custom abstract job base class instead of `ApplicationJob`, you can use the `--parent` option with the generator. The parent class must itself inherit from `ApplicationJob`. This can be useful for grouping related functionality in one place.

For example, given a custom abstract job class using queue_as:

```ruby
class PaymentJob < ApplicationJob
  queue_as :payments
end
```

You can generate a new job that inherits from it:

```bash
$ bin/rails generate job process_payment --parent=payment_job
```

The above creates a class that will use the `payments` queue:

```ruby
class ProcessPaymentJob < PaymentJob
  def perform(*args)
    # Do something later, uses the "payments" queue
  end
end
```

Once you have defined a job class with a `perform` method, you'd typically call it using `perform_later` to enqueue the work to be executed on a queuing backend. Or use `perform_now` if you want the job to execute immediately without queueing. Both `perform_later` and `perform_now` call `perform` under the hood.

Use the `set` method to specify exactly when to perform a job.

```ruby
# Enqueue a job to be performed tomorrow at noon
GuestsCleanupJob.set(wait_until: Date.tomorrow.noon).perform_later(guest)

# Enqueue a job to be performed one week from now
GuestsCleanupJob.set(wait: 1.week).perform_later(guest)
```

Since both `perform_now` and `perform_later` forward their arguments to `perform`, you can pass as many arguments as defined in `perform`, including keyword arguments:

```ruby
GuestsCleanupJob.perform_later(guest1, guest2, filter: "some_filter")
```

One of the most common jobs in a modern web application is sending emails to users. Active Job can do this outside of the request-response cycle, so the user doesn't have to wait on it. Active Job is integrated with Action Mailer so you can easily send emails asynchronously:

```ruby
# If you want to send the email now, use #deliver_now
UserMailer.welcome(@user).deliver_now

# If you want to send the email asynchronously, use #deliver_later
UserMailer.welcome(@user).deliver_later
```

The `deliver_now` and `deliver_later` methods are Action Mailer's counterparts to `perform_now` and `perform_later`. Under the hood, `deliver_later` works by enqueuing an `ActionMailer::MailDeliveryJob` — a built-in Active Job job that Rails provides — which goes through the same queuing pipeline as any job you define yourself, and will eventually call the `perform` method in your Job class.

### Supported Argument Types for perform

`Hash` (Keys should be of `String` or `Symbol` type)

Active Job supports GlobalID for arguments. This makes it possible to pass live Active Record objects to your job instead of class/id pairs, which you then have to manually deserialize.

This works with any class that mixes in `GlobalID::Identification`, which is mixed into Active Record by default.

### Add Custom Types by Defining Serializers

You can extend the list of supported argument types by defining your own serializer for your custom types. A serializer needs three methods: `serialize`, `deserialize`, and `klass`.

The `deserialize` method receives that hash and reconstructs the original object. The public `klass` method returns the class this serializer handles so Active Job can use it to determine which serializer to apply to a given argument.

Custom Active Job serializers are registered during application initialization and are expected to remain stable for the lifetime of the process. Reloadable autoloading is not supported in this context.

### Naming Queues

Now your job will run on queue `production_low_priority` on your production environment and on `staging_low_priority` on your staging environment.

You can also configure the prefix on a per job basis.

Now the queue will be named `production.low_priority` or `staging.low_priority`.

One way to name queues is based on latency. So instead of "critical", "default", or "low", queues could be named "within_30_seconds", "within_5_minutes", and "within_1_hour". This can be enforced like a contract by configuring your queuing backend to notify your engineering team if a job sits in a given queue longer than the corresponding time.

## Association basics

[Source · rails/rails](https://github.com/rails/rails/blob/main/guides/source/association_basics.md)

### Active Record Associations

Understand the various types of associations.

Declare associations between Active Record models.

Choose the right association type for your models.

Use Single Table Inheritance.

Setting up and using Delegated Types.

### Associations Overview

Active Record associations allow you to define relationships between models. _Associations_ are implemented as special macro style calls that make it easy to tell Rails how your models relate to each other, which helps you manage your data more effectively, and makes common operations simpler and easier to read.

INFO: A macro-style call is a method that generates or modifies other methods at runtime, allowing for concise and expressive declarations of functionality, such as defining model associations in Rails. For example, `has_many :comments`.

When you set up an association, Rails helps define and manage the Primary Key and Foreign Key relationships between instances of the two models, while the database ensures that your data stays consistent and properly linked.

This makes it easy to keep track of which records are related. It also adds useful methods to your models so you can work with related data more easily.

Consider a simple Rails application with models for authors and books.

### Without Associations

Without associations, creating and deleting books for that author would require a tedious and manual process. Here's what that would look like:

```ruby
class CreateAuthors < ActiveRecord::Migration[8.2]
  def change
    create_table :authors do |t|
      t.string :name
      t.timestamps
    end

    create_table :books do |t|
      t.references :author
      t.datetime :published_at
      t.timestamps
    end
  end
end
```

To add a new book for an existing author, you'd need to provide the `author_id` value when creating the book.

```ruby
@book = Book.create(author_id: @author.id, published_at: Time.now)
```

To delete an author and ensure all their books are also deleted, you'd need to retrieve all the author's `books`, loop through each `book` to destroy it, and then destroy the author.

### Using Associations

With this change, creating a new book for a particular author is simpler:

```ruby
@book = @author.books.create(published_at: Time.now)
```

When you set up an association in Rails, you still need to create a migration to ensure that the database is properly configured to handle the association. This migration will need to add the necessary foreign key columns to your database tables.

For example, if you set up a `belongs_to :author` association in the `Book` model, you would create a migration to add the `author_id` column to the `books` table:

```bash
rails generate migration AddAuthorToBooks author:references
```

This migration will add the `author_id` column and set up the foreign key relationship in the database, ensuring that your models and database stay in sync.

### Types of Associations

Rails supports six types of associations, each with a particular use-case in mind.

Here is a list of all of the supported types with a link to their API docs for more detailed information on how to use them, their method parameters, etc.

In the remainder of this guide, you'll learn how to declare and use the various forms of associations. First, let's take a quick look at the situations where each association type is appropriate.

### belongs_to

A `belongs_to` association sets up a relationship with another model, such that each instance of the declaring model "belongs to" one instance of the other model. For example, if your application includes authors and books, and each book can be assigned to exactly one author, you'd declare the book model this way:

```ruby
class Book < ApplicationRecord
  belongs_to :author
end
```

A `belongs_to` association _must_ use the singular term. If you use the plural form, like `belongs_to :authors` in the `Book` model, and try to create a book with `Book.create(authors: @author)`, Rails will give you an "uninitialized constant Book::Authors" error. This happens because Rails automatically infers the class name from the association name. If the association name is `:authors`, Rails will look for a class named `Authors` instead of `Author`.

The corresponding migration might look like this:

```ruby
class CreateBooks < ActiveRecord::Migration[8.2]
  def change
    create_table :authors do |t|
      t.string :name
      t.timestamps
    end

    create_table :books do |t|
      t.belongs_to :author
      t.datetime :published_at
      t.timestamps
    end
  end
end
```

In database terms, the `belongs_to` association says that this model's table contains a column which represents a reference to another table. This can be used to set up one-to-one or one-to-many relations, depending on the setup. If the table _of the other class_ contains the reference in a one-to-one relation, then you should use `has_one` instead.

By default `belongs_to` validates the presence of the associated record to guarantee reference consistency.If `optional` is set to true in the model, then `belongs_to` does not guarantee reference consistency. This means that the foreign key in one table might not reliably point to a valid primary key in the referenced table.

```ruby
class Book < ApplicationRecord
  belongs_to :author, optional: true
end
```

This ensures that even though `optional: true` allows `author_id` to be NULL, when it's not NULL, it must still reference a valid record in the authors table.

### Methods Added by belongs_to

We'll discuss some of the common methods, but you can find an exhaustive list in the ActiveRecord Associations API.

In all of the above methods, `association` is replaced with the symbol passed as the first argument to `belongs_to`. For example, given the declaration:

```ruby
# app/models/book.rb
class Book < ApplicationRecord
  belongs_to :author
end

# app/models/author.rb
class Author < ApplicationRecord
  has_many :books
  validates :name, presence: true
end
```

When initializing a new `has_one` or `belongs_to` association you must use the `build_` prefix to build the association, rather than the `association.build` method that would be used for `has_many` or `has_and_belongs_to_many` associations. To create one, use the `create_` prefix.

### Retrieving the association

The `association` method returns the associated object, if any. If no associated object is found, it returns `nil`.

If the associated object has already been retrieved from the database for this object, the cached version will be returned. To override this behavior (and force a database read), call `#reload_association` on the parent object.

## Active record basics

[Source · rails/rails](https://github.com/rails/rails/blob/main/guides/source/active_record_basics.md)

This guide is an introduction to Active Record.

How Active Record fits into the Model-View-Controller (MVC) paradigm.

What Object Relational Mapping and Active Record patterns are and how they are used in Rails.

How to use Active Record models to manipulate data stored in a relational database.

Active Record schema naming conventions.

The concepts of database migrations, validations, callbacks, and associations.

Active Record is part of the M in MVC - the model - which is the layer of the system responsible for representing data and business logic. Active Record helps you create and use Ruby objects whose attributes require persistent storage to a database.

What is the difference between Active Record and Active Model? It's possible to model data with Ruby objects that do *not* need to be backed by a database. Active Model is commonly used for that in Rails, making Active Record and Active Model both part of the M in MVC, as well as your own plain Ruby objects.

The term "Active Record" also refers to a software architecture pattern. Active Record in Rails is an implementation of that pattern. It's also a description of something called an Object Relational Mapping system. The below sections explain these terms.

### The Active Record Pattern

The Active Record pattern is described by Martin Fowler in the book _Patterns of Enterprise Application Architecture_ as "an object that wraps a row in a database table, encapsulates the database access, and adds domain logic to that data." Active Record objects carry both data and behavior. Active Record classes match very closely to the record structure of the underlying database. This way users can easily read from and write to the database, as you will see in the examples below.

### Object Relational Mapping

Object Relational Mapping, commonly referred to as ORM, is a technique that connects the rich objects of a programming language to tables in a relational database management system (RDBMS). In the case of a Rails application, these are Ruby objects. Using an ORM, the attributes of Ruby objects, as well as the relationship between objects, can be easily stored and retrieved from a database without writing SQL statements directly. Overall, ORMs minimize the amount of database access code you have to write.

Basic knowledge of relational database management systems (RDBMS) and structured query language (SQL) is helpful in order to fully understand Active Record. Please refer to this SQL tutorial (or this RDBMS tutorial) or study them by other means if you would like to learn more.

### Active Record as an ORM Framework

Represent models and their data.

Represent associations between models.

Represent inheritance hierarchies through related models.

Validate models before they get persisted to the database.

Perform database operations in an object-oriented fashion.

### Convention over Configuration in Active Record

When writing applications using other programming languages or frameworks, it may be necessary to write a lot of configuration code. This is particularly true for ORM frameworks in general. However, if you follow the conventions adopted by Rails, you'll write very little to no configuration code when creating Active Record models.

Rails adopts the idea that if you configure your applications in the same way most of the time, then that way should be the default. Explicit configuration should be needed only in those cases where you can't follow the convention.

To take advantage of convention over configuration in Active Record, there are some naming and schema conventions to follow. And in case you need to, it is possible to override naming conventions.

### Naming Conventions

Rails will pluralize your model's class names to find the respective database table. For example, a class named `Book` maps to a database table named `books`. The Rails pluralization mechanisms are very powerful and capable of pluralizing (and singularizing) both regular and irregular words in the English language. This uses the Active Support pluralize method.

`BookClub` is the model class, singular with the first letter of each word capitalized.

`book_clubs` is the matching database table, plural with underscores separating words.

### Schema Conventions

Active Record uses conventions for column names in the database tables as well, depending on the purpose of these columns.

Primary keys - By default, Active Record will use an integer column named `id` as the table's primary key (`bigint` for PostgreSQL, MySQL, and MariaDB, `integer` for SQLite). When using Active Record Migrations to create your tables, this column will be automatically created.

Foreign keys - These fields should be named following the pattern `singularized_table_name_id` (e.g., `order_id`, `line_item_id`). These are the fields that Active Record will look for when you create associations between your models.

`created_at` - Automatically gets set to the current date and time when the record is first created.

`updated_at` - Automatically gets set to the current date and time whenever the record is created or updated.

`lock_version` - Adds optimistic locking to a model.

`type` - Specifies that the model uses Single Table Inheritance.

`(association_name)_type` - Stores the type for polymorphic associations.

`(table_name)_count` - Used to cache the number of belonging objects on associations. For example, if `Article`s have many `Comment`s, a `comments_count` column in the `articles` table will cache the number of existing comments for each article.

## Layouts and rendering

[Source · rails/rails](https://github.com/rails/rails/blob/main/guides/source/layouts_and_rendering.md)

### Layouts and Rendering in Rails

How to use the various rendering methods built into Rails.

How to render views in multiple formats and variants.

How to register custom MIME types and render responses using them.

How to set the layout in Rails controllers.

### Introduction

The controller is responsible for orchestrating how an HTTP request is handled in Rails. It reads the parameters from an incoming request, then hands off to the model layer for any complex business logic. Finally, it hands off to the view to send a response back to the user.

`render` to create a full response with a body, usually with a `2xx` status code.

`respond_to` to enable rendering of multiple formats based on the HTTP request's `Accept` header.

`redirect_to` to redirect the user to another path using an HTTP redirect status code.

`head` to create a response consisting solely of HTTP headers without a body.

### Rendering Responses

The `render` method is the primary workhorse to create HTTP responses in Rails. It's used to create a fully-formed response with a body which usually contains an HTML document.

### The Basics

Consider the below controller class and the route pointing to it. We also have a view for the `index` action.

```ruby
# app/controllers/books_controller.rb

class BooksController < ApplicationController
  def index
    render "index"
  end
end
```

Rails will automatically look for the specified view in the corresponding view folder for the controller. Navigating to `/books` will render the heading "Books are coming soon!".

Next, we enhance the action by loading all `Book` records from our database to render in the view.

```ruby
class BooksController < ApplicationController
  def index
    @books = Book.all
    render "index"
  end
end
```

We'll now see this table at `/books`.

### Conventional Rendering

Rails will conventionally render the view with the same name as the action — `render` doesn't need to be called manually.

```ruby
# app/controllers/books_controller.rb

class BooksController < ApplicationController
  # Automatically renders `app/views/books/index.html.erb`
  def index
    @books = Book.all
  end
end
```

You only need to explicitly call `render` in the action to customize responses as described in the next section.

### Rendering Templates

`render` accepts options to render a different template within a controller action, or set the HTTP response code.

```ruby#6
def update
  @book = Book.find(params[:id])
  if @book.update(book_params)
    redirect_to @book
  else
    render "edit", status: :unprocessable_content
  end
end
```

You can also use a symbol instead of a string to specify the name of the template:

```ruby
render :edit, status: :unprocessable_content
```

You can use the `action:` option to be more explicit:

```ruby
render action: :edit, status: :unprocessable_content
```

To render a template which belongs to a different controller, you can use its relative path from the `app/views/` directory. For example, render `app/views/products/show.html.erb` from the `BooksController` using:

```ruby
render "products/show"
```

Optionally, you can include the `template:` keyword argument:

```ruby
render template: "products/show"
```

`render :edit`, `render action: :edit`, and `render template: :edit` are all functionally equivalent. Rails normalizes all 3 method signatures under the hood meaning they follow the same code path.

`render "edit"` will not call the `edit` method. It will render the `edit.html.erb` template from the context of the `update` action, meaning `@book` will not be set when the `update` action is rendered.

### Template Lookup Hierarchy

If the template is missing from all these locations, an `ActionView::MissingTemplate` error will be raised.

### Inline rendering

The `render` method can be used to define the response body within the controller itself. This technique can be used to render responses in a variety of formats such as _plain text_, _JSON_, _XML_ etc.

A key difference when rendering inline is that the response is rendered without a layout by default. For HTML and plain text responses, you can use the `layout:` option to explicitly define a layout template; but, all other formats have custom renderers which don't incorporate a layout.

Let's look at some examples to understand what this means.

### HTML

Use the `html:` option to render an HTML string inline.

There's rarely a good reason to do this in practice. Use a template file to render HTML responses.

When using the `html:` option, HTML entities will be escaped if the string is not composed with `html_safe`-aware APIs.

### Raw Body

There's unlikely to be a practical scenario where this option fits the bill. Use one of the alternate rendering options such as JSON or XML to create structurally sound responses and all the security benefits that come with it.

### Files

Rails can render a file from an absolute path. This is useful for rendering static files like error pages. ERB and other templating engines are not supported in files passed to this option.

The layout that a static file is inserted into can be written using a templating language like ERB. However, the file supplied to the `file:` option must be static. It will not be processed through a templating engine.

Using the `:file` option in combination with user input can lead to security problems since an attacker could use this action to access security sensitive files on your file system.

`send_file` is often a faster and better option if a layout isn't required.

### Rendering Objects

Rails can render objects responding to `render_in`. The `render_in` method signature must accept the `view_context` (usually an instance of `ActionView::Base`), and arbitrary keyword arguments which can be defined to set local variables.

The object must also define a `format` method that returns a valid Mime key.

## Active record querying

[Source · rails/rails](https://github.com/rails/rails/blob/main/guides/source/active_record_querying.md)

### Active Record Query Interface

How to find records using a variety of methods and conditions.

How to specify the order, retrieved attributes, grouping, and other properties of the found records.

How to retrieve data efficiently.

How to join tables and work with data from multiple tables.

How to use scopes to create reusable query logic.

How to check for the existence of particular records.

How to perform calculations on Active Record models.

How to use locking mechanisms for concurrent access control.

How to run `explain` to analyze queries.

If you’re used to working directly with raw SQL, Active Record offers a more readable and expressive way to perform the same operations. It works with most database systems, including MySQL, MariaDB, PostgreSQL, and SQLite, and its method-based interface remains consistent regardless of which database you’re using.

INFO: Basic knowledge of relational database management systems (RDBMS) and structured query language (SQL) is helpful for getting the most out of this guide. You can refer to this SQL tutorial or RDBMS tutorial to learn more.

Active Record Basics - Learn about Active Record models, associations, and validations

Active Record Migrations - Learn how to modify your database schema

Active Record Validations - Learn how to validate data before it goes into the database

Active Record Callbacks - Learn how to attach code to certain events in the object lifecycle

Active Record Associations - Learn about the connection between Active Record models

Composite Primary Keys - Learn how to work with composite primary keys

### A Bookstore Model Example

Code examples throughout this guide will refer to one or more of the following models:

```ruby
class Author < ApplicationRecord
  has_many :books, -> { order(year_published: :desc) }
end
```

These models use `id` as the primary key, unless specified otherwise.

### Retrieving Records from the Database

To retrieve records from the database, Active Record provides several finder methods. Each finder method allows you to pass arguments into it to perform certain queries on your database without writing raw SQL.

Other query methods, such as `where` and `group`, are covered later in this guide.

For a more complete list of query and finder methods, see the `ActiveRecord::QueryMethods` and `ActiveRecord::FinderMethods` API documentation.

Finder methods that return a collection, such as `where` and `group`, return an instance of `ActiveRecord::Relation`. Methods that find a single entity, such as `find` and `first`, return a single instance of the model.

Convert the supplied options to an equivalent SQL query.

Fire the SQL query and retrieve the corresponding results from the database.

Instantiate the equivalent Ruby object of the appropriate model for every resulting row.

Run `after_find` and then `after_initialize` callbacks, if any.

### Retrieving a Single Record

Active Record provides several different ways of retrieving a single record.

### find

Using the `find` method, you can retrieve the record corresponding to the specified _primary key_ that matches any supplied options. For example:

```irb
# Find the customer with primary key (id) 10.
store(dev)> customer = Customer.find(10)
=> #<Customer id: 10, first_name: "Ryan">
```

The SQL equivalent of the above is:

```sql
SELECT * FROM customers WHERE (customers.id = 10) LIMIT 1
```

The `find` method will raise an `ActiveRecord::RecordNotFound` exception if no matching record is found.

You can also use this method to query for multiple records. Call the `find` method and pass in an array of primary keys. The return value will be an array containing all of the matching records for the supplied _primary keys_. For example:

```irb
# Find the customers with primary keys 1 and 10.
store(dev)> customers = Customer.find([1, 10]) # OR Customer.find(1, 10)
=> [#<Customer id: 1, first_name: "Lifo">,
    #<Customer id: 10, first_name: "Ryan">]
```

The `find` method will raise an `ActiveRecord::RecordNotFound` exception unless a matching record is found for all of the supplied primary keys.

If your table uses a composite primary key, you'll need to pass an array to `find` a single record. See the Composite Primary Keys guide for more details and examples.

### take

The `take` method retrieves a record without any implicit ordering. For example:

```irb
store(dev)> customer = Customer.take
=> #<Customer id: 1, first_name: "Lifo">
```

The `take` method returns `nil` if no record is found and no exception will be raised.

You can pass in a numerical argument to the `take` method to return up to that number of results. For example:

```irb
store(dev)> customers = Customer.take(2)
=> [#<Customer id: 1, first_name: "Lifo">,
    #<Customer id: 220, first_name: "Sara">]
```

The `take!` method behaves exactly like `take`, except that it will raise `ActiveRecord::RecordNotFound` if no matching record is found.

INFO: Since `take` doesn't specify an `ORDER BY` clause, the retrieved record may vary depending on the database engine. Without explicit ordering, SQL doesn't guarantee which record will be returned.

### first

The `first` method finds the first record ordered by primary key (default). For example:

```irb
store(dev)> customer = Customer.first
=> #<Customer id: 1, first_name: "Lifo">
```

The `first` method returns `nil` if no matching record is found and no exception will be raised.

If your default scope contains an `order` method, `first` will return the first record according to this ordering.

You can pass in a numerical argument to the `first` method to return up to that number of results. For example:

```irb
store(dev)> customers = Customer.first(3)
=> [#<Customer id: 1, first_name: "Lifo">,
    #<Customer id: 2, first_name: "Fifo">,
    #<Customer id: 3, first_name: "Filo">]
```

If your model uses composite primary keys, see the Composite Primary Keys guide for details on finder behavior and ordering.

On a collection that is ordered using `order`, `first` will return the first record ordered by the specified attribute for `order`.

The `first!` method behaves exactly like `first`, except that it will raise `ActiveRecord::RecordNotFound` if no matching record is found.

### last

The `last` method returns `nil` if no matching record is found and no exception will be raised.

If your default scope contains an `order` method, `last` will return the last record according to this ordering.

On a collection that is ordered using `order`, `last` will return the last record ordered by the specified attribute for `order`.

The `last!` method behaves exactly like `last`, except that it will raise `ActiveRecord::RecordNotFound` if no matching record is found.

### find_by

Note that there is no `ORDER BY` in the above SQL. If your `find_by` conditions can match multiple records, you should apply an order to guarantee a deterministic result.

## Active record migrations

[Source · rails/rails](https://github.com/rails/rails/blob/main/guides/source/active_record_migrations.md)

Migrations are a feature of Active Record that allows you to evolve your database schema over time. Rather than write schema modifications in pure SQL, migrations allow you to use a Ruby Domain Specific Language (DSL) to describe changes to your tables.

Which generators you can use to create migrations.

Which methods Active Record provides to manipulate your database.

How to change existing migrations and update your schema.

How migrations relate to `schema.rb`.

How to maintain referential integrity.

How to customize migration behavior with swappable strategies.

### Migration Overview

Migrations are a convenient way to evolve your database schema over time in a reproducible way. They use a Ruby DSL so that you don't have to write SQL by hand, allowing your schema and changes to be database independent. We recommend that you read the guides for Active Record Basics and the Active Record Associations to learn more about some of the concepts mentioned here.

You can think of each migration as being a new 'version' of the database. A schema starts off with nothing in it, and each migration modifies it to add or remove tables, columns, or indexes. Active Record knows how to update your schema along this timeline, bringing it from whatever point it is in the history to the latest version.

Active Record updates your `db/schema.rb` file to match the up-to-date structure of your database. Here's an example of a migration:

```ruby
# db/migrate/20240502100843_create_products.rb
class CreateProducts < ActiveRecord::Migration[8.2]
  def change
    create_table :products do |t|
      t.string :name
      t.text :description

      t.timestamps
    end
  end
end
```

This migration adds a table called `products` with a string column called `name` and a text column called `description`. A primary key column called `id` will also be added implicitly, as it's the default primary key for all Active Record models. The `timestamps` macro adds two columns, `created_at` and `updated_at`. These special columns are automatically managed by Active Record if they exist.

```ruby
# db/schema.rb
ActiveRecord::Schema[8.2].define(version: 2024_05_02_100843) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "plpgsql"

  create_table "products", force: :cascade do |t|
    t.string "name"
    t.text "description"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end
end
```

We define the change that we want to happen moving forward in time. Before this migration is run, there will be no table. After it is run, the table will exist. Active Record knows how to reverse this migration as well; if we roll this migration back, it will remove the table.

After defining the change that we want to occur moving forward in time, it's essential to consider the reversibility of the migration. While Active Record can manage the forward progression of the migration, ensuring the creation of the table, the concept of reversibility becomes crucial. With reversible migrations, not only does the migration create the table when applied, but it also enables smooth rollback functionality. In case of reverting the migration above, Active Record intelligently handles the removal of the table, maintaining database consistency throughout the process. See the Reversing Migrations section for more details.

### Creating a Standalone Migration

Migrations are stored as files in the `db/migrate` directory, one for each migration class.

The name of the file is of the form `YYYYMMDDHHMMSS_create_products.rb`; it contains a UTC timestamp identifying the migration followed by an underscore followed by the name of the migration. The name of the migration class (CamelCased version) should match the latter part of the file name.

For example, `20240502100843_create_products.rb` should define class `CreateProducts` and `20240502101659_add_details_to_products.rb` should define class `AddDetailsToProducts`. Rails uses this timestamp to determine which migration should be run and in what order, so if you're copying a migration from another application or generating a file yourself, be aware of its position in the order. You can

You can override the directory that migrations are stored in by setting the `migrations_paths` option in your `config/database.yml`.

When generating a migration, Active Record automatically prepends the current timestamp to the file name of the migration. For example, running the command below will create an empty migration file whereby the filename is made up of a timestamp prepended to the underscored name of the migration.

```bash
$ bin/rails generate migration AddPartNumberToProducts
```

The generator can do much more than prepend a timestamp to the file name. Based on naming conventions and additional (optional) arguments it can also start fleshing out the migration.

### Creating a New Table

When you want to create a new table in your database, you can use a migration with the format "CreateXXX" followed by a list of column names and types. This will generate a migration file that sets up the table with the specified columns.

```bash
$ bin/rails generate migration CreateProducts name:string part_number:string
```

If you don't specify a type for a field (e.g., `name` instead of `name:string`), Rails will default to type `string`.

The generated file with its contents is just a starting point, and you can add or remove from it as you see fit by editing the `db/migrate/YYYYMMDDHHMMSS_create_products.rb` file.

### Adding Columns

When you want to add a new column to an existing table in your database, you can use a migration with the format "AddColumnToTable" followed by a list of column names and types. This will generate a migration file containing the appropriate `add_column` statements.

```bash
$ bin/rails generate migration AddPartNumberToProducts part_number:string
```

This will generate the following migration:

```ruby
class AddPartNumberToProducts < ActiveRecord::Migration[8.2]
  def change
    add_column :products, :part_number, :string
  end
end
```

Rails infers the target table from the migration name when it matches the `addto_` or `removefrom_` patterns. Using a name such as `AddPartNumberToProducts` lets the generator configure `add_column :products,...` automatically. For more on these conventions, run `bin/rails generate migration --help` to see the generator usage and examples.

If you'd like to add an index on the new column, you can do that as well.

```bash
$ bin/rails generate migration AddPartNumberToProducts part_number:string:index
```

This will generate the appropriate `add_column` and `add_index` statements:

```ruby
class AddPartNumberToProducts < ActiveRecord::Migration[8.2]
  def change
    add_column :products, :part_number, :string
    add_index :products, :part_number
  end
end
```

This will generate a schema migration which adds two additional columns to the `products` table.

### Removing Columns

Similarly, if the migration name is of the form "RemoveColumnFromTable" and is followed by a list of column names and types then a migration containing the appropriate `remove_column` statements will be created.

### Creating Associations

Active Record associations are used to define relationships between different models in your application, allowing them to interact with each other through their relationships and making it easier to work with related data. To learn more about associations, you can refer to the Association Basics guide.

## Active record validations

[Source · rails/rails](https://github.com/rails/rails/blob/main/guides/source/active_record_validations.md)

This guide teaches you how to validate Active Record objects before saving them to the database using Active Record's validations feature.

How to use the built-in Active Record validations and options.

How to check the validity of objects.

How to create conditional and strict validations.

How to create your own custom validation methods.

How to work with the validation error messages and displaying them in views.

### Validations Overview

Here's an example of a very simple validation:

```ruby
class Person < ApplicationRecord
  validates :name, presence: true
end
```

As you can see, the `Person` is not valid without a `name` attribute.

Before we dig into more details, let's talk about how validations fit into the big picture of your application.

Validations are used to ensure that only valid data is saved into your database. For example, it may be important to your application to ensure that every user provides a valid email address and mailing address. Model-level validations are the best way to ensure that only valid data is saved into your database. They can be used with any database, cannot be bypassed by end users, and are convenient to test and maintain. Rails provides built-in helpers for common needs, and allows you to create your own validation methods as well.

### Alternate Ways to Validate

Database constraints and/or stored procedures make the validation mechanisms database-dependent and can make testing and maintenance more difficult. However, if your database is used by other applications, it may be a good idea to use some constraints at the database level. Additionally, database-level validations can safely handle some things (such as uniqueness in heavily-used tables) that can be difficult to implement otherwise.

Client-side validations can be useful, but are generally unreliable if used alone. If they are implemented using JavaScript, they may be bypassed if JavaScript is turned off in the user's browser. However, if combined with other techniques, client-side validation can be a convenient way to provide users with immediate feedback as they use your site.

Controller-level validations can be tempting to use, but often become unwieldy and difficult to test and maintain. Whenever possible, it's a good idea to keep your controllers simple, as it will make working with your application easier in the long run.

Rails recommends using model-level validations in most circumstances, however there may be specific cases where you want to complement them with alternate validations.

### Validation Triggers

There are two kinds of Active Record objects - those that correspond to a row inside your database and those that do not. When you instantiate a new object, using the `new` method, the object does not get saved in the database as yet. Once you call `save` on that object, it will be saved into the appropriate database table. Active Record uses an instance method called `persisted?` (and its inverse `new_record?`) to determine whether an object is already in the database or not. Consider the following Active Record class:

```ruby
class Person < ApplicationRecord
end
```

We can see how it works by looking at some `bin/rails console` output:

```irb
irb> p = Person.new(name: "Jane Doe")
=> #<Person id: nil, name: "Jane Doe", created_at: nil, updated_at: nil>

irb> p.new_record?
=> true

irb> p.persisted?
=> false

irb> p.save
=> true

irb> p.new_record?
=> false

irb> p.persisted?
=> true
```

Saving a new record will send an SQL `INSERT` operation to the database, whereas updating an existing record will send an SQL `UPDATE` operation. Validations are typically run before these commands are sent to the database. If any validations fail, the object will be marked as invalid and Active Record will not perform the `INSERT` or `UPDATE` operation. This helps to avoid storing an invalid object in the database. You can choose to have specific validations run when an object is created, saved, or updated.

The bang versions (methods that end with an exclamation mark, like `save!`) raise an exception if the record is invalid. The non-bang versions - `save` and `update` return `false`, and `create` returns the object.

### Skipping Validations

The following methods skip validations, and will save the object to the database regardless of its validity. They should be used with caution. Refer to the method documentation to learn more.

`save` also has the ability to skip validations if `validate: false` is passed as an argument. This technique should be used with caution.

### Checking Validity

Before saving an Active Record object, Rails runs your validations, and if these validations produce any validation errors, then Rails will not save the object.

After Active Record has performed validations, any failures can be accessed through the `errors` instance method, which returns a collection of errors. By definition, an object is valid if the collection is empty after running validations.

An object instantiated with `new` will not report errors even if it's technically invalid, because validations are automatically run only when the object is saved, such as with the `create` or `save` methods.

`invalid?` is the inverse of `valid?`. It triggers your validations, returning true if any errors were found in the object, and false otherwise.

### Inspecting and Handling Errors

To verify whether or not a particular attribute of an object is valid, you can use [`errors[:attribute]`][Errors#squarebrackets]. It returns an array of all the error messages for `:attribute`. If there are no errors on the specified attribute, an empty array is returned. This allows you to easily determine whether there are any validation issues with a specific attribute.

Additionally, you can use the `errors.add` method to manually add error messages for specific attributes. This is particularly useful when defining custom validation scenarios.

```ruby
class Person < ApplicationRecord
  validate do |person|
    errors.add :name, :too_short, message: "is not long enough"
  end
end
```

## Action controller overview

[Source · rails/rails](https://github.com/rails/rails/blob/main/guides/source/action_controller_overview.md)

Follow the flow of a request through a controller.

Render HTTP responses as well as redirect responses.

Work with action callbacks to execute code during request processing.

Access and securely filter parameters passed to your controller.

Store data in the cookie, the session, and the flash.

Use the Request and Response Objects.

### Action Controller Basics

Action Controller is the C in the Model View Controller (MVC) pattern. The router matches a controller to an incoming request, which is responsible for processing the request and generating the response.

For most conventional RESTful applications, the controller will receive the request, fetch or save data from a model, and render a view to create HTML output.

A controller sits between models and views. The controller makes model data available to the view, so that the view can display that data to the user. The controller also receives user input from the view and saves or updates model data accordingly.

### Structure of a Controller

A controller is a Ruby class which inherits from `ApplicationController` and has methods just like any other class. Public methods in a controller are also known as _actions_, as they are responsible for rendering responses.

As per Rails conventions, controllers should define up to 7 conventional CRUD actions as demonstrated below. This convention is used by the Router DSL to configure resourceful routes to the controller. Other actions may be defined and routed to, but these are outside Rails conventions. Further details are available in the Routing guide.

```ruby
# config/routes.rb

Rails.application.routes.draw do
  # A resourceful route to the `ProductsController`
  resources :products
end
```

Once the router matches an incoming request to a controller and action, Rails creates an instance of that controller class and calls the method with the same name as the action.

The `new` method in the above controller is an instance method, called on an instance of `ProductsController`. This should not be confused with the `new` class method used to instantiate objects (`ProductsController.new`).

### Naming Conventions

Rails favors pluralizing the resource in the controller's name. For example, `ProductsController` is preferred over `ProductController` and `SiteAdminsController` over `SiteAdminController` or `SitesAdminsController`. However, the plural names are not strictly required — for example, `ApplicationController`.

Following this naming convention will allow you to use resourceful routes without needing to qualify each with additional options. The convention also makes named route helpers consistent throughout your application.

The controller naming convention is different from models. While plural names are preferred for controller names, the singular form is preferred for model names (e.g. `Account` vs. `Accounts`).

Controller actions should be _public_, as only _public_ methods are callable as actions. Helper methods within controllers which are _not_ intended to be actions should be declared `private` or `protected`.

Ensure that you do not override methods defined by `ActionController::Base` when creating actions. Accidentally redefining them could result in `SystemStackError`. If you limit your controllers to the 7 CRUD actions, this won't be an issue.

If you must use a reserved method as an action name, one workaround is to use a custom route to map the reserved method name to your non-reserved action method.

### Rendering Responses

Consider the below route and controller.

When a user navigates to `/products`, Rails will create an instance of `ProductsController` and call its `index` method. If the `index` method is empty, Rails will automatically render `app/views/products/index.html.erb`.

You can explicitly define the template to render using the `render` method:

```ruby
class ProductsController < ApplicationController
  def index
    # Renders `app/views/products/feed.html.erb`
    render "feed"
  end
end
```

Calling `render` does not `return` from the current scope. Statements after the method call will still be executed. Ensure you do not call `render` more than once in any given action, as it will raise an `AbstractController::DoubleRenderError`.

To enable rendering of additional formats, not just HTML, use a `respond_to` block. This will choose the correct template based on the `Accept` header in the HTTP request:

```ruby
class ProductsController < ApplicationController
  def index
    respond_to do |format|
      format.html   # renders `app/views/products/index.html.erb`
      format.xml    # renders `app/views/products/index.xml.erb`
    end
  end
end
```

In the `index` method, the controller would typically create an array of the `Product` model instances, and make it available as an instance variable called `@products` in the view:

```ruby
def index
  @products = Product.all
end
```

All controllers inherit from `ApplicationController`, which in turn inherits from `ActionController::Base`. For API only applications `ApplicationController` inherits from `ActionController::API`.

### Redirecting Requests

Instead of rendering a fully-formed response, such as an HTML document, you might want to redirect the user to a different path. An HTTP redirection status code can be used for this. Rails' `redirect_to` method uses `302 Found` by default.

```ruby
redirect_to photos_url
```

This will send a `302` HTTP response to the browser with `photos_url` in the `Location` header. The browser will then make a new `GET` request to the `photos_url`.

```http
HTTP/1.1 302 Found
referrer-policy: strict-origin-when-cross-origin
location: http://localhost:3000/photos
content-type: text/html; charset=utf-8
cache-control: no-cache
connection: close
content-length: 0
```

It's worth being aware that `redirect_to` doesn't move execution to a different method within the same request. It sends an HTTP response and then the browser makes a new request to the redirected location which won't have any context from the previous request.

Alternatively, you can use `redirect_back` to return the user to the page they just came from. The location is pulled from the `HTTP_REFERER` header which is not guaranteed to be set by the browser, so you must provide a `fallback_location`.

```ruby
redirect_back(fallback_location: root_path)
# or
redirect_back_or_to root_path
```

Similar to `render`, `redirect_to` and `redirect_back` do not automatically `return` from the current scope, instead they simply set the HTTP response. Statements occurring after them will still be executed.

Use the `status:` option to use a different HTTP response code. Both numeric and symbolic values are valid.

```ruby
redirect_to photos_path, status: :see_other
```

When redirecting using `302 Found`, the client may not always make a `GET` request to the `Location`. JavaScript's `fetch` method will make a `GET` request after redirection from a `GET` or `POST` request. But, if the initial request is another method, for example `PUT`, it will use the same method when requesting the redirected location. This is not a problem in Rails because all form submissions use `POST`, even when using Turbo. When making requests in custom JavaScript, redirect using `303 See Other` to ensure a `GET` request to the redirected location, or `307 Temporary Redirect` to preserve the original HTTP verb.

### Header-Only Responses

The `head` method can be used to send responses with only headers to the browser. This is usually in response to an HTTP `HEAD` request.

The `head` method accepts a number or symbol representing an HTTP status code.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- rails/rails contributors — CC BY-SA 4.0

The adapted guide extracts are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
