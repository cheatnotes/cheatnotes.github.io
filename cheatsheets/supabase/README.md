# Supabase Cheat Sheet

Start a local Supabase database, test SQL constraints and roll back sample data.

## Supabase commands

Use Supabase CLI v2 with a working Docker daemon. These examples use npx with a pinned local dependency. Keep database files, credentials and generated secrets private. Distinguish --local from --linked and test migrations locally before touching a hosted database.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://supabase.com/docs/reference/cli/introduction) · 32 commands

### Project and local stack

**Check** · Check compatibility with your team's pinned toolchain.

```bash
npx supabase --version
```

**Change** · Authenticate interactively for management operations.

```bash
npx supabase login
```

**Check** · Check accessible organizations before selecting a project.

```bash
npx supabase orgs list
```

**Check** · Locate the project reference and region.

```bash
npx supabase projects list
```

**Change** · Generate a new supabase/config.toml in an uninitialized checkout.

```bash
npx supabase init
```

**Change** · Download dependencies and start the local services. Startup output includes credentials.

```bash
npx supabase start
```

**Check** · Inspect local endpoints privately. Never paste raw keys into issue reports.

```bash
npx supabase status
```

**Change** · Associate the checkout with a verified sandbox project and enter credentials through the prompt.

```bash
npx supabase link --project-ref "$PROJECT_REF"
```

**Change** · Stop local containers while retaining normal local backup behavior.

```bash
npx supabase stop
```

### Schema and migration workflow

**Change** · Create a timestamped SQL file for a schema change.

```bash
npx supabase migration new add_orders
```

**Check** · Check the migration history recorded by the local stack.

```bash
npx supabase migration list --local
```

**Check** · Compare hosted migration IDs against files in the repository.

```bash
npx supabase migration list --linked
```

**Change** · Apply pending migrations to the local database before integration tests.

```bash
npx supabase migration up --local
```

**Check** · Inspect schema differences against migrations using a temporary shadow database.

```bash
npx supabase db diff --local --schema public
```

**Change** · Generate a migration from intentional local changes and review SQL for destructive statements.

```bash
npx supabase db diff --local -f capture_changes
```

**Check** · Check supported SQL routines for problems before deployment.

```bash
npx supabase db lint --local
```

**Change** · Run trusted pgTAP tests against the local database.

```bash
npx supabase test db
```

**Remove** · Rebuild local state from migrations and seed files. Unsaved local rows are lost.

```bash
npx supabase db reset --local
```

**Change** · Capture remote schema differences into local migrations. Review any migration history prompt carefully.

```bash
npx supabase db pull --schema public
```

**Change** · Write a schema export to a protected file. It does not include a full data backup.

```bash
npx supabase db dump --linked --schema public -f schema.sql
```

**Check** · List pending migrations without applying them. Review the SQL separately.

```bash
npx supabase db push --linked --dry-run
```

**Change** · Apply pending migrations to the linked database after backups and approval.

```bash
npx supabase db push --linked
```

**Change** · Regenerate TypeScript declarations from the local schema. Check the resulting diff.

```bash
npx supabase gen types typescript --local > database.types.ts
```

### Functions and secrets

**Change** · Scaffold a local Edge Function named hello.

```bash
npx supabase functions new hello
```

**Change** · Start the trusted function with private development variables.

```bash
npx supabase functions serve hello --env-file ./supabase/.env.local
```

**Check** · Review deployed function names and versions.

```bash
npx supabase functions list --project-ref "$PROJECT_REF"
```

**Change** · Publish only the selected function with its configured authentication behavior.

```bash
npx supabase functions deploy hello --project-ref "$PROJECT_REF"
```

**Check** · Check secret metadata without requesting plaintext values.

```bash
npx supabase secrets list --project-ref "$PROJECT_REF"
```

**Change** · Upload a reviewed staging file containing only required function variables.

```bash
npx supabase secrets set --env-file ./supabase/.env.staging --project-ref "$PROJECT_REF"
```

**Remove** · Remove one unused variable after verifying that no function depends on it.

```bash
npx supabase secrets unset LAB_FLAG --project-ref "$PROJECT_REF"
```

**Remove** · Delete a deployed test function after checking calling applications.

```bash
npx supabase functions delete hello --project-ref "$PROJECT_REF"
```

**Change** · Clear the local CLI access token.

```bash
npx supabase logout
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `supabase init` | Create local configuration |
| `supabase start` | Launch local services |
| `psql` | PostgreSQL shell |
| `rollback` | Undo transaction changes |

## Before you start

Use Supabase CLI with Docker running and a PostgreSQL client. The first start downloads service images. Use the local database URL only.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `preview.sql`

```sql
BEGIN;
CREATE TEMP TABLE tasks (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL CHECK (length(trim(title)) > 0),
  done boolean NOT NULL DEFAULT false
);
INSERT INTO tasks (title) VALUES ('Review'), ('Publish');
UPDATE tasks SET done = true WHERE title = 'Review';
SELECT title, done FROM tasks ORDER BY id;
ROLLBACK;
```

## Initialize a local workspace

```bash
supabase init
supabase start
supabase status
```

Read the local database URL from status. It can include credentials. Keep the output private and set LOCAL_DB_URL in your own shell.

## Run the transaction twice

```bash
psql "$LOCAL_DB_URL" -v ON_ERROR_STOP=1 -f preview.sql
psql "$LOCAL_DB_URL" -v ON_ERROR_STOP=1 -f preview.sql
supabase stop
```

Each run prints Review as true and Publish as false. The rollback removes the temporary table. Try a whitespace-only title to exercise the check constraint.

## Troubleshooting

**Connection refused** — Check local containers and use the database port printed by status.

**Table missing afterward** — The temporary relation is intentionally rolled back. Use a reviewed migration for a persistent schema.

## Further reading

[Supabase documentation](https://supabase.com/docs/guides/local-development/cli/getting-started)


## Practice lab

### A query works locally but returns no rows for a user

Recreate the request with test accounts belonging to different workspaces. Check the selected schema, session and row policies. Verify both expected visibility and rejection of cross-workspace writes. Use a transaction to keep test rows isolated.

## Supabase reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Users

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/auth/users.mdx)

A user in Supabase Auth is someone with a user ID, stored in the Auth schema. Once someone is a user, they can be issued an Access Token, which can be used to access Supabase endpoints. The token is tied to the user, so you can restrict access to resources via RLS policies.

### Permanent and anonymous users

Supabase distinguishes between permanent and anonymous users.

Permanent users are tied to a piece of Personally Identifiable Information (PII), such as an email address, a phone number, or a third-party identity. They can use these identities to sign back into their account after signing out.

Anonymous users aren't tied to any identities. They have a user ID and a personalized Access Token, but they have no way of signing back in as the same user if they are signed out.

E-commerce applications, to create shopping carts before checkout

Full-feature demos without collecting personal information

Temporary or throw-away accounts

Like permanent users, anonymous users use the authenticated role for database access.

The anon role is for those who aren't signed in at all and are not tied to any user ID. We refer to these as unauthenticated or public users.

### The user object

Retrieve a user object as an admin using `supabase.auth.admin.getUserById()`

Password-based method (with email or phone)

Passwordless method (with email or phone)

### Inviting users

You can invite someone to create an account by sending them an invitation email. The invited user receives an email containing a link that, when clicked, confirms their email address and lets them finish setting up their account (for example, by setting a password).

Inviting a user is an admin action, so it must be performed from a trusted server environment using your secret key, or from the Dashboard. When you invite an email that doesn't yet belong to a user, a new unconfirmed user is created. Inviting an email that already belongs to a confirmed user returns an error.

### Using the Dashboard

Go to Authentication &gt; Users in the Dashboard.

Enter the user's email address and click Invite user.

### Using the Auth Admin API

Call `inviteUserByEmail()` from the SDK's Auth Admin API in a server-side environment. This is part of Supabase Auth (accessed via `supabase.auth.admin` with your project's secret key), and is distinct from the Management API used to configure your project. You can optionally attach custom `user_metadata` and a redirect URL for the invite link.

The secret key (`sb_secret_...`, which replaces the legacy `service_role` key) bypasses Row Level Security and must only be used in a secure server environment. Never expose it in a browser or any publicly accessible client.

The `redirectTo` URL must be in your project's allowed redirect URLs configuration. If it isn't, the `redirectTo` value is ignored and the invite link redirects to your Site URL instead (no error is raised).

The invitation email uses the Invite user email template, which you can customize. Refer to Email Templates to learn more.

Invitation links expire after the duration configured in Email OTP Expiration, which defaults to 1 hour. This is the same value used for email OTPs, magic links, and other email confirmation links. If an invitation expires before it's accepted, send the user a new invite.

## Sessions

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/auth/sessions.mdx)

Supabase Auth provides fine-grained control over your user's sessions.

Some security sensitive applications, or those that need to be SOC 2, HIPAA, PCI-DSS or ISO27000 compliant will require some sort of additional session controls to enforce timeouts or provide additional security guarantees. Supabase Auth makes it easy to build compliant applications.

A session is created when a user signs in. By default, it lasts indefinitely and a user can have an unlimited number of active sessions on as many devices.

A session is represented by the Supabase Auth access token in the form of a JWT, and a refresh token which is a unique string.

Access tokens are designed to be short lived, usually between 5 minutes and 1 hour while refresh tokens never expire but can only be used once. You can exchange a refresh token only once to get a new access and refresh token pair.

This process is called refreshing the session.

The `supabase-js` client library refreshes the session for you, because its `autoRefreshToken` option defaults to `true`. The client library checks the session at a short interval and exchanges the refresh token shortly before the access token expires. A browser app doesn't need its own refresh code. In the browser, auto refresh pauses while the tab is hidden, and resumes with a check of the session when the tab is visible again.

To react to a new access token, listen for the `TOKEN_REFRESHED` event with `onAuthStateChange`:

```ts
import { createClient } from '@supabase/supabase-js'

const supabase = createClient('https://your-project-id.supabase.co', 'sb_publishable_...')

// ---cut---
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'TOKEN_REFRESHED') {
    // use session.access_token
  }
})
```

To force a refresh, for example to pick up changed custom claims, call `refreshSession()`.

The user clicks sign out.

The user changes their password or performs a security sensitive action.

It times out due to inactivity.

It reaches its maximum lifetime.

A user signs in on another device.

### Access token (JWT) claims

Every access token contains a `session_id` claim, a UUID, uniquely identifying the session of the user. You can correlate this ID with the primary key of the `auth.sessions` table.

### Initiating a session

A session is initiated when a user signs in. The session is stored in the `auth.sessions` table, and your app should receive the access and refresh tokens.

### Limiting session lifetime and number of allowed sessions per user

This feature is only available on Pro Plans and up.

Supabase Auth can be configured to limit the lifetime of a user's session. By default, all sessions are active until the user signs out or performs some other action that terminates a session.

In some applications, it's useful or required for security to ensure that users authenticate often, or that sessions are not left active on devices for too long.

Time-boxed sessions, which terminate after a fixed amount of time.

Set an inactivity timeout, which terminates sessions that haven't been refreshed within the timeout duration.

Enforce a single-session per user, which only keeps the most recently active session.

To make sure that users are required to re-authenticate periodically, you can set a positive value for the Time-box user sessions option in the Auth settings for your project.

To make sure that sessions expire after a period of inactivity, you can set a positive duration for the Inactivity timeout option in the Auth settings.

You can also enforce only one active session per user per device or browser. When this is enabled, the session from the most recent sign in will remain active, while the rest are terminated. Enable this via the _Single session per user_ option in the Auth settings.

Sessions are not proactively destroyed when you change these settings, but rather the check is enforced whenever a session is refreshed next. This can confuse developers because the actual duration of a session is the configured timeout plus the JWT expiration time. For single session per user, the effect will only be noticed at intervals of the JWT expiration time. Make sure you adjust this setting depending on your needs. We do not recommend going below 5 minutes for the JWT expiration time.

Most applications should use the default expiration time of 1 hour. You can customize this value in the Auth settings &gt; Sessions.

Setting a value over 1 hour is generally discouraged for security reasons, but it may make sense in certain situations.

The shorter the expiration time, the more frequently refresh tokens are used, which increases the load on the Auth server.

Time is not absolute. Servers can often be off sync for tens of seconds, but user devices like laptops, desktops or mobile devices can sometimes be off by minutes or even hours. Having too short expiration time can cause difficult-to-debug errors due to clock skew.

Supabase's client libraries always try to refresh the session ahead of time, which won't be possible if the expiration time is too short.

Access tokens should generally be valid for at least as long as the longest running request in your application. This helps you avoid issues where the access token becomes invalid midway through processing.

As your users continue using your app, refresh tokens are being constantly exchanged for new access tokens.

Using server-side rendering where the same refresh token needs to be reused on the server and soon after on the client

To allow some leeway for bugs or issues with serializing access to the refresh token request

All clients such as browsers, mobile or desktop apps, and even some servers are inherently unreliable due to network issues. A request does not indicate that they received a response or even processed the response they received.

If a refresh token is revoked after being used only once, and the response wasn't received and processed by the client, when the client comes back online, it will attempt to use the refresh token that was already used. Since this might happen outside of the reuse interval, it can cause sudden and unexpected session termination.

Should the reuse attempt not fall under these two exceptions, the whole session is regarded as terminated and all refresh tokens belonging to it are marked as revoked. You can disable this behavior in the Advanced Settings of the Auth settings page, though it is generally not recommended.

## Tables

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/database/tables.mdx)

Learn what tables are and how to use them.

What is a table? explains the basics if you're new to relational databases.

Creating and managing tables is the action path: create a table, load rows into it, and link it to other tables.

How tables are organized is the background: primary keys, relationships, and schemas.

Reference lists the column data types that Postgres supports.

For saved queries that behave like tables, see Views.

Tables are where you store your data.

There are a few important differences from a spreadsheet, but it's a good starting point if you're new to relational databases.

### Creating tables

When creating a table, it's best practice to add columns at the same time.

You must define the data type of each column when you create it. You can add and remove columns at any time after creating a table.

Supabase provides several options for creating tables. You can use the Dashboard or create them directly using SQL. We provide a SQL editor within the Dashboard, or you can connect to your database and run the SQL queries yourself.

Go to the Table Editor page in the Dashboard.

Enter `movies` in the Name field.

Under Columns, click Add column and enter `name` with type `text`, then add `description` with type `text`. Leave the `id` and `created_at` columns as the editor created them.

```sql
create table movies (
  id bigint generated by default as identity primary key,
  name text,
  description text,
  created_at timestamptz default now()
);
```

When naming tables, use lowercase and underscores instead of spaces. For example, use `table_name` rather than `Table Name`.

You now have a table with its columns defined. Before you put rows in it, protect it.

### Securing your tables

A table in the `public` schema is reachable through the Data API. Until you enable row level security and write a policy, anyone holding your project's publishable key can read and write every row in it.

The Table Editor enables row level security for you when you create a table in the Dashboard. When you create a table with SQL, enable it yourself.

### Enabling row level security

Enable row level security on the table:

```sql
   alter table movies enable row level security;
```

Add a policy that describes who can read the table. Until one exists, Data API requests return no rows. The table's owner and roles with `BYPASSRLS` aren't subject to policies, which is why the same query still returns rows in the SQL editor:

```sql
   create policy "Anyone can read movies"
   on movies for select
   to anon, authenticated
   using ( true );
```

A policy decides which rows a role reaches, not whether it holds privileges on the table. The Data API roles carry the grants they need by default, so a request that fails with `permission denied for table` points at a revoked grant rather than a missing policy. See Securing your API.

For insert, update, and delete policies, and for how policies are evaluated, see Row Level Security.

### Tables with different readers

Most applications mix two kinds of table: shared data that everyone reads, and per-person data that only its owner reads. Each kind needs its own policy, and the shared one is the easiest to forget.

`movies` is the shared kind. The policy above lets anyone browse it, signed in or not.

The `watchlists` table is the other kind. Each row belongs to the person who created it, and only that person can read it:

```sql
create table watchlists (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users default auth.uid(),
  movie_id bigint not null references movies
);

alter table watchlists enable row level security;

create policy "Users can read their own watchlist"
on watchlists for select
to authenticated
using ( (select auth.uid()) = user_id );

create policy "Users can add to their own watchlist"
on watchlists for insert
to authenticated
with check ( (select auth.uid()) = user_id );
```

Give both tables a policy, even when one of them is `using ( true )`. A shared table with row level security enabled and no policy is as unreachable as a private one.

### Verifying your tables

Confirm that every table exists and is protected before you build against it.

List the tables in the `public` schema and whether row level security is enabled on each one:

```sql
   select tablename, rowsecurity
   from pg_tables
   where schemaname = 'public'
   order by tablename;
```

Check that every table you meant to create appears in the results, and that `rowsecurity` is `true` for each one.

List the policies on those tables:

```sql
   select tablename, policyname, cmd, roles
   from pg_policies
   where schemaname = 'public'
   order by tablename, policyname;
```

Check that every table has at least one policy, and that any table meant to be readable by signed-out visitors lists `anon` among its roles.

### Loading data

There are several ways to load data in Supabase. You can load data directly into the database, or use the Data API. If you're loading large data sets, follow the bulk data loading instructions.

The read-only policy from Securing your tables rejects inserts through the Data API. Run the client examples below against a table that has an insert policy for the role you're using, or load the data over a direct connection instead.

### Bulk data loading

When inserting large data sets, use Postgres's COPY command. This loads data directly from a file into a table. `COPY` accepts text, CSV, and binary input.

Set `DATABASE_URL` to your direct connection string, then load the file with the `COPY` command. Name the columns the file contains, so Postgres doesn't expect a value for `id`:

```bash
psql "$DATABASE_URL" \
  -c "\COPY movies (name, description) FROM './movies.csv' WITH (FORMAT csv);"
```

You can also pass options such as `DELIMITER` and `HEADER`, as defined in the Postgres COPY docs. `HEADER` skips the first line of the file, so use it only when that line names the columns:

```bash
psql "$DATABASE_URL" \
  -c "\COPY movies (name, description) FROM './movies-with-header.csv' WITH (FORMAT csv, HEADER, DELIMITER ';');"
```

If you receive an error `FATAL: password authentication failed for user "postgres"`, reset your database password in Database Settings and try again.

### Joining tables with foreign keys

Foreign keys are how you express a relationship between two tables. For what that relationship means, see Relationships between tables.

In the `movies` example above, you might want to add a category for each movie, such as Action or Documentary. Create a new table called `categories` and link it to the `movies` table.

You have a list of `movies`.

A movie can have several `actors`.

An `actor` can perform in several movies.

### How tables are organized

Background on the pieces the procedures above use. Read these when you want to know why a table is shaped the way it is.

### Primary keys

Create a primary key for every table in your database.

You can use any column as a primary key, as long as it is unique for every row.

It's common to use a `uuid` type or a numbered `identity` column as your primary key.

Created a column called `id`.

Assigned the data type `bigint`.

Instructed the database that this column is `generated always as identity`, so Postgres automatically assigns it a unique number.

Used it as the `primary key`, because the value is unique.

You can also use `generated by default as identity`, which lets you insert your own unique values.

### Relationships between tables

Tables can be joined together using foreign keys.

This is where the term relational comes from, because data typically forms some sort of relationship.

To create a foreign key, see Joining tables with foreign keys.

### Schemas

Tables belong to schemas. Schemas are a way of organizing your tables, often for security reasons.

If you don't explicitly pass a schema when creating a table, Postgres creates the table in the first schema in the current `search_path`. The default path is `"$user", public`, so on a new project that's the `public` schema.

## Database

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/database/overview.mdx)

Every Supabase project gets a full Postgres database, not a Postgres abstraction. This database is the foundation that Auth, Storage, Realtime, and Edge Functions are built on, and Supabase manages daily database backups and offers point-in-time recovery on paid plans.

Visually using the Table Editor section of the Dashboard.

With query syntax using the SQL Editor section of the Dashboard.

Programmatically using a variety of different methods.

## Functions

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/database/functions.mdx)

Postgres has built-in support for SQL functions. These functions live inside your database, and you can call them from your app with `rpc()`.

Database functions vs Edge Functions compares the two. Start here if you aren't sure which one fits.

Create a database function has the steps, from a one-line function to one that takes parameters.

Secure a database function covers which user the function runs as and who can call it.

Debugging database functions covers logging and error handling.

### Database functions vs Edge Functions

For data-intensive operations, use database functions. They run inside your database, and you can call them remotely with the REST and GraphQL API.

For use cases that need low latency, use Edge Functions. They're globally distributed and you write them in TypeScript.

### Getting started

Create a database function from the Dashboard, or write the SQL yourself against a direct connection.

Go to the SQL Editor section.

Enter the SQL that creates or replaces your database function.

Create a basic database function that returns the string "hello world".

```sql
create or replace function hello_world() -- 1
returns text -- 2
language sql -- 3
as $$  -- 4
  select 'hello world';  -- 5
$$; --6
```

`create or replace function hello_world()`: The function declaration, where `hello_world` is the name of the function. Use `create` for a new function, `replace` for one that exists, or `create or replace` when the function might not exist yet.

`returns text`: The type of data the function returns. For a function that returns nothing, write `returns void`.

`language sql`: The language used inside the function body. This can also be a procedural language: `plpgsql`, `plpython`, etc.

`select 'hello world';`: A basic function body. The function returns the result of its final query, which can be an `insert`, `update`, or `delete` with a `returning` clause.

Overloaded functions aren't supported. Give every function a unique name.

After you create the function, you can run it inside the database with SQL, or with one of the client libraries.

```sql
select hello_world();
```

### Returning data sets

A database function can also return a data set from a table or a view.

For example, create two tables holding some Star Wars data. The Data tab shows the rows they end up with.

### People

The following function returns all the planets:

```sql
create or replace function get_planets()
returns setof planets
language sql
as $$
  select * from planets;
$$;
```

Because this function returns a table set, you can apply filters and selectors to it. To get the first planet only:

```sql
select *
from get_planets()
where id = 1;
```

### Passing parameters

Create a function that inserts a new planet into the `planets` table and returns the new ID. This function uses the `plpgsql` language.

```sql
create or replace function add_planet(name text)
returns bigint
language plpgsql
as $$
declare
  new_row bigint;
begin
  insert into planets(name)
  values (add_planet.name)
  returning id into new_row;

  return new_row;
end;
$$;
```

You can run this function inside your database with a `select` query, or with the client libraries:

```sql
select * from add_planet('Jakku');
```

Using AnyJSON convenience type:

```swift
try await supabase.rpc(
  "add_planet",
  params: ["name": AnyJSON.string("Jakku")]
)
.execute()
```

### Security definer vs invoker

Postgres runs a function either as the user _calling_ it (`invoker`) or as its _creator_ (`definer`). For example:

```sql
create or replace function hello_world()
returns text
language plpgsql
security definer set search_path = ''
as $$
begin
  return 'hello world';
end;
$$;
```

Prefer `security invoker`, which is also the default. When you use `security definer`, you must set the `search_path`.

With an empty search path, `search_path = ''`, name the schema for every relation in the function body, such as `from public.table`. An empty search path limits the damage when the function can reach a schema you don't want the calling user to reach.

A `security definer` function can return rows the caller isn't allowed to read. It runs with its creator's privileges. A function created in the Dashboard or by a migration is owned by `postgres`, which bypasses Row Level Security. Any role can call it by default, including `anon`, the role that serves requests carrying no user session.

Check ownership in the function body. An execute grant controls which roles can call the function. It doesn't limit the rows a permitted role gets back, so granting to `authenticated` still returns any user's row to every signed-in caller.

Narrow the execute privilege as well. Revoke it from `public` and from each role holding a direct grant, such as `anon`. Then grant it to the roles that need it. See the Function privileges section of this page.

### Function privileges

Restrict execution by default, then grant access to the roles that need each function.

The first statement applies to every function your role creates later, in every schema. Grant `execute` on each new function to the roles that call it, including helper functions that your Row Level Security policies call.

For a walkthrough, see How to revoke execution of a PostgreSQL function.

### Resources

Official Client libraries: JavaScript and Flutter

Community client libraries: github.com/supabase-community

Postgres Official Docs: Chapter 9. Functions and Operators

Postgres Reference: CREATE FUNCTION

## Quickstart

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/storage/quickstart.mdx)

This guide shows the basic functionality of Supabase Storage. Find a full example application on GitHub.

### Concepts

Supabase Storage consists of Files, Folders, and Buckets.

### Files

Files can be any sort of media file. This includes images, GIFs, and videos. It is best practice to store files outside of your database because of their sizes. For security, HTML files are returned as plain text.

### Folders

Folders are a way to organize your files (like on your computer). There is no right or wrong way to organize your files. You can store them in whichever folder structure suits your project.

### Buckets

Buckets are distinct containers for files and folders. You can think of them like "super folders". Generally you would create distinct buckets for different Security and Access Rules. For example, you might keep all video files in a "video" bucket, and profile pictures in an "avatar" bucket.

File, Folder, and Bucket names must follow AWS object key naming guidelines and avoid use of any other characters.

### Create a bucket

Go to the Storage page in the Dashboard.

Click New bucket and enter a name for the bucket.

```sql
-- Use Postgres to create a bucket.

insert into storage.buckets
  (id, name)
values
  ('avatars', 'avatars');
```

### Upload a file

You can upload a file from the Dashboard, or within a browser using our JS libraries.

Select the file you want to upload.

```js
const avatarFile = event.target.files[0]
const { data, error } = await supabase.storage
  .from('avatars')
  .upload('public/avatar1.png', avatarFile)
```

### Download a file

You can download a file from the Dashboard, or within a browser using our JS libraries.

Select the bucket that contains the file.

Select the file that you want to download.

```js
// Use the JS library to download a file.

const { data, error } = await supabase.storage.from('avatars').download('public/avatar1.png')
```

### Add security rules

To restrict access to your files you can use either the Dashboard or SQL.

Choose whether you want the policy to apply to downloads (SELECT), uploads (INSERT), updates (UPDATE), or deletes (DELETE).

Give your policy a unique name.

Write the policy using SQL.

```sql
-- Use SQL to create a policy.

create policy "Public Access"
  on storage.objects for select
  using ( bucket_id = 'public' );
```

## Quickstart · Guides

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/functions/quickstart.mdx)

### Quickstart

This guide walks you through creating, testing locally, deploying, and invoking a Supabase Edge Function using the CLI. By the end, you'll have a working function running on Supabase's global edge network.

You can also create and deploy functions directly from the Supabase Dashboard. Read the Dashboard Quickstart guide for more information.

Supabase Edge Functions only supports creating functions in TypeScript with the Deno runtime. This is because Deno was designed with extensibility in mind and its Rust codebase offers a modern developer experience, memory safety, and other features ideal for running edge functions.

### Prerequisites

Make sure you have the Supabase CLI installed and configured. Read the CLI installation guide for installation methods and troubleshooting.

Running and testing Supabase Edge Functions locally requires Docker or a Docker-compatible runtime.

If you don't have a project yet, initialize a new Supabase project in your current directory.

```bash
mkdir my-edge-functions-project
cd my-edge-functions-project
supabase init
```

If you already have a project locally, navigate to your project directory. If you haven't configured the project for Supabase yet, make sure to run the `supabase init` command.

```bash
cd your-existing-project
supabase init
```

After this step, you should have a project directory with a `supabase` folder containing a `config.toml` file.

Within your project, generate a new Edge Function with a basic template:

```bash
supabase functions new hello-world
```

When an HTTP request is sent to Edge Functions, you can use Supabase Auth to secure endpoints. By default, the `supabase functions new` command adds handling a valid publishable or secret key to the basic template. However, you can change this behavior with the `--auth` flag when creating a new function.

This function accepts a JSON payload with a `name` field and returns a greeting message.

The `supabase functions new` command also optionally creates Deno configuration for VSCode.

After starting Docker, start the local development server to test your function:

```bash
supabase start
supabase functions serve hello-world
```

On first use, the `supabase start` command downloads Docker images, and starts all Supabase services locally, which can take a few minutes.

Your function is now running at  Hot reloading is enabled, which means that the server automatically reloads when you save changes to your function code. Keep this terminal window open.

Make sure Docker is running

Run `supabase stop` then `supabase start` to restart services

Check what's running with `supabase status`

Stop other Supabase instances with `supabase stop`

If your function still won't serve locally, see Issues serving Edge Functions locally.

Open a new terminal and test your function with curl. You can find your local Publishable key, by running `supabase status`, or you can find the complete `curl` command already in `functions/hello-world/index.ts`.

```bash
  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/hello-world' \
    --header 'apiKey: <SUPABASE_PUBLISHABLE_KEY>' \
    --data '{"name":"Functions"}'
```

After running this curl command, you should see:

```json
{ "message": "Hello Functions!" }
```

You can also try different inputs. Change `"Functions"` to `"World"` in the curl command and run it again to see the response change.

After this step, you should have successfully tested your Edge Function locally and received a JSON response with your greeting message.

To deploy your function globally, you need to connect your local project to a Supabase project.

Create one at database.new.

First, sign in to the CLI if you haven't already, and authenticate with Supabase. This opens your browser to authenticate with Supabase; complete the sign-in process in your browser.

```bash
supabase login
```

Next, list your Supabase projects to find your project ID:

```bash
supabase projects list
```

Next, copy your project ID from the output, then connect your local project to your remote Supabase project. Replace `YOUR_PROJECT_ID` with the ID from the previous step.

After this step, you should have your local project authenticated and linked to your remote Supabase project. You can verify this by running `supabase status`.

When the deployment is successful, your function is automatically distributed to edge locations worldwide.

### Usage

Make sure your function can handle CORS (Cross-Origin Resource Sharing) requests by configuring its headers correctly.

## Joins and nesting

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/database/joins-and-nesting.mdx)

The data APIs automatically detect relationships between Postgres tables. Since Postgres is a relational database, this is a very common scenario.

### One-to-many joins

The APIs will automatically detect relationships based on the foreign keys:

```js
const { data, error } = await supabase.from('orchestral_sections').select(`
  id,
  name,
  instruments ( id, name )
`)
```

### TypeScript types for joins

`supabase-js` always returns a `data` object (for success), and an `error` object (for unsuccessful requests).

These helper types provide the result types from any query, including nested types for database joins.

Given the following schema with a relation between orchestral sections and instruments:

```sql
create table orchestral_sections (
  "id" serial primary key,
  "name" text
);

create table instruments (
  "id" serial primary key,
  "name" text,
  "section_id" int references "orchestral_sections"
);
```

We can get the nested `SectionsWithInstruments` type like this:

```ts
import { QueryData, QueryError, QueryResult } from '@supabase/supabase-js'

const sectionsWithInstrumentsQuery = supabase.from('orchestral_sections').select(`
  id,
  name,
  instruments (
    id,
    name
  )
`)
type SectionsWithInstruments = QueryData<typeof sectionsWithInstrumentsQuery>

const { data, error } = await sectionsWithInstrumentsQuery
if (error) throw error
const sectionsWithInstruments: SectionsWithInstruments = data
```

### Join types and join modifiers

Parent rows are returned even if no related rows match.

The embedded relation is `[]` for one-to-many joins and `null` for many-to-one joins when nothing matches.

To filter out parent rows that do not match the related table, use `!inner` on the embedded relation.

If you know the join you want in SQL, use the SQL to REST API Translator. It converts a SQL `select` query into the matching Data API request and Supabase JavaScript client code, with joins as embedded relations. The Data API supports only a subset of SQL, so some queries won't translate. For example, the translator handles only left and inner joins that compare columns with `=`. The request it returns works only when a foreign key links the two tables.

### Left join (default)

This query filters on a joined field (`instruments.name`) but still returns all parent rows:

```js
const { data, error } = await supabase
  .from('orchestral_sections')
  .select(
    `
    id,
    name,
    instruments ( id, name )
  `
  )
  .eq('instruments.name', 'flute')
```

Adding `!inner` filters out parent rows that don't match the joined filter:

```js
const { data, error } = await supabase
  .from('orchestral_sections')
  .select(
    `
    id,
    name,
    instruments!inner ( id, name )
  `
  )
  .eq('instruments.name', 'flute')
```

### Filtering using joined fields

Use `joined_table.column` in filters (for example `eq`, `neq`, and `in`):

```js
const { data, error } = await supabase
  .from('instruments')
  .select(
    `
    id,
    name,
    orchestral_sections!inner ( id, name )
  `
  )
  .eq('orchestral_sections.name', 'woodwinds')
```

### Many-to-many joins

The data APIs will detect many-to-many joins. For example, if you have a database which stored teams of users (where each user could belong to many teams):

```sql
create table users (
  "id" serial primary key,
  "name" text
);

create table teams (
  "id" serial primary key,
  "team_name" text
);

create table members (
  "user_id" int references users,
  "team_id" int references teams,
  primary key (user_id, team_id)
);
```

In these cases you don't need to explicitly define the joining table (members). If we wanted to fetch all the teams and the members in each team:

```js
const { data, error } = await supabase.from('teams').select(`
  id,
  team_name,
  users ( id, name )
`)
```

### Specifying the ON clause for joins with multiple foreign keys

In this case, you need to explicitly define the join because the joining column on `shifts` is ambiguous as they are both referencing the `scans` table.

## Triggers

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/database/postgres/triggers.mdx)

In Postgres, a trigger executes a set of actions automatically on table events such as INSERTs, UPDATEs, DELETEs, or TRUNCATE operations.

### Creating a trigger

A Function which will be executed (called the Trigger Function)

The actual Trigger object, with parameters around when the trigger should be run.

An example of a trigger is:

```sql
create trigger "trigger_name"
after insert on "table_name"
for each row
execute function trigger_function();
```

### Trigger functions

A trigger function is a user-defined Function that Postgres executes when the trigger is fired.

### Example trigger function

Here is an example that updates `salary_log` whenever an employee's salary is updated:

```sql
-- Example: Update salary_log when salary is updated
create function update_salary_log()
returns trigger
language plpgsql
as $$
begin
  insert into salary_log(employee_id, old_salary, new_salary)
  values (new.id, old.salary, new.salary);
  return new;
end;
$$;

create trigger salary_update_trigger
after update on employees
for each row
execute function update_salary_log();
```

### Trigger variables

Trigger functions have access to several special variables that provide information about the context of the trigger event and the data being modified. In the example above you can see the values inserted into the salary log are `old.salary` and `new.salary` - in this case `old` specifies the previous values and `new` specifies the updated values.

`TG_NAME`: The name of the trigger being fired.

`TG_WHEN`: The timing of the trigger event (`BEFORE` or `AFTER`).

`TG_OP`: The operation that triggered the event (`INSERT`, `UPDATE`, `DELETE`, or `TRUNCATE`).

`OLD`: A record variable holding the old row's data in `UPDATE` and `DELETE` triggers.

`NEW`: A record variable holding the new row's data in `UPDATE` and `INSERT` triggers.

`TG_LEVEL`: The trigger level (`ROW` or `STATEMENT`), indicating whether the trigger is row-level or statement-level.

`TG_RELID`: The object ID of the table on which the trigger is being fired.

`TG_TABLE_NAME`: The name of the table on which the trigger is being fired.

`TG_TABLE_SCHEMA`: The schema of the table on which the trigger is being fired.

`TG_ARGV`: An array of string arguments provided when creating the trigger.

`TG_NARGS`: The number of arguments in the `TG_ARGV` array.

### Trigger before changes are made

Executes before the triggering event.

```sql
create trigger before_insert_trigger
before insert on orders
for each row
execute function before_insert_function();
```

### Trigger after changes are made

Executes after the triggering event.

### Execution frequency

`for each row`: specifies that the trigger function should be executed once for each affected row.

`for each statement`: the trigger is executed once for the entire operation (for example, once on insert). This can be more efficient than `for each row` when dealing with multiple rows affected by a single SQL statement, as they allow you to perform calculations or updates on groups of rows at once.

### Dropping a trigger

You can delete a trigger using the `drop trigger` command:

```sql
drop trigger "trigger_name" on "table_name";
```

If your trigger is inside a restricted schema, you won't be able to drop it due to permission restrictions. In those cases, you can drop the function it depends on instead using the CASCADE clause to automatically remove all triggers that call it:

```sql
drop function if exists restricted_schema.function_name() cascade;
```

Make sure you take a backup of the function before removing it in case you're planning to recreate it later.

### Resources

Official Postgres Docs: Triggers

Official Postgres Docs: Overview of Trigger Behavior

Official Postgres Docs: CREATE TRIGGER

## Fundamentals

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/storage/buckets/fundamentals.mdx)

Knowing the difference between public and private buckets tells you which kind to create for each kind of file. For how to create a bucket, see Creating buckets.

### Access model

Upload restrictions like max file size and allowed content types are also defined at the bucket level.

### Private buckets

When a bucket is set to Private, all operations are subject to access control via RLS policies. This also applies when downloading assets. Buckets are private by default.

Use the download method by providing an authorization header containing your user's JWT. The RLS policy you create on the `storage.objects` table uses this user to determine if they have access.

Create a signed URL with the `createSignedUrl` method that can be accessed for a limited time.

Uploading users' sensitive documents

Securing private assets by using RLS to set up fine-grain access controls

### Public buckets

When a bucket is set to Public, anyone with a file's public URL can download it. Storage skips access controls when it serves a file from a public bucket.

Access control is still enforced for other operations, including uploading, listing, deleting, moving, and copying.

Public buckets get a better cache hit rate than private buckets, because they're cached differently.

### Control access to a public bucket

A public bucket needs no policy for downloads by URL, so don't add a `SELECT` policy to make files readable. A `SELECT` policy that matches the whole bucket, such as `using (bucket_id = 'avatars')`, lets clients list every object in it.

Listing, overwrites, moves, copies, and deletes each need a `SELECT` policy. Scope it to the user's own objects with an `owner_id` or folder check. For the permissions each operation needs, see Storage permissions. The Security Advisor flags a public bucket that allows listing.

### Related resources

Creating buckets: create a bucket and set upload restrictions.

Storage access control: write the RLS policies that control file operations in your buckets.

Storage CDN: how public and private buckets are cached.

## Connecting to postgres

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/database/connecting-to-postgres.mdx)

Learn how to pick a connection method and where to find the connection string for it.

Which connection method do you use? picks a method based on where your code runs.

Get your connection string shows where each string comes from.

Configure your client sets pool size, prepared statements, and SSL.

Quickstarts connect a specific ORM or database GUI.

For how pooling works and the limits that apply to your connections, see Connection pooling and limits.

How you connect to your database depends on where your code runs. Find your case in the table, then get the matching connection string.

The IPv4 add-on is not dual-stack: enabling it swaps the project's IPv6 (AAAA) DNS record for an IPv4 (A) record, so the project endpoint becomes reachable only over IPv4.

For the host, port, and IP version of each mode, see Endpoints and IP versions. For a named ORM or database GUI, see Quickstarts.

Connecting from a frontend application? You don't need a connection string. Skip to Data APIs and client libraries, which uses your project URL and an API key instead.

Open your project in the Supabase Dashboard.

Choose the connection method you picked above.

Copy the string and replace `[YOUR-DATABASE-PASSWORD]` with your database password. Percent-encode any reserved characters it contains, such as `&`, `#`, `?`, or a space.

The Supabase Dashboard doesn't show your database password after you create the project. If you don't have it, reset it with Reset database password in the Connect dialog or under Database access → Password access in Database Settings. A reset breaks existing connections that use the old password.

The sections below show what each string looks like and when to use it. Take the host, port, and username from the string you copied rather than typing the bracketed placeholders literally. The pooler host in particular can't be composed from your region, and pooled connections use a different username from direct connections. Both are covered under Endpoints and IP versions.

The direct connection string connects directly to your Postgres instance. Use it for persistent backends, such as virtual machines (VMs) and long-running containers. Examples include AWS EC2 machines, Fly.io VMs, and DigitalOcean Droplets.

Direct connections are on IPv6, or on IPv4 if the project has the IPv4 add-on. If your network is IPv4-only and you don't have the add-on, use session mode instead.

Get this string from the Supabase Dashboard by clicking Connect.

The session mode connection string connects to your Postgres instance through the shared pooler (Supavisor). Use it as an alternative to a direct connection when you connect from an IPv4-only network.

Get this string from the Supabase Dashboard by clicking Connect and choosing Session pooler.

The transaction mode connection string connects to your Postgres instance through the shared pooler in transaction-pooling mode. Use it for serverless and edge functions, which open many short-lived connections.

The shared pooler doesn't support prepared statements in transaction mode. To avoid errors, turn them off in your connection library. See Transaction mode limitations for the setting your driver uses and for the other session-state features this affects.

Transaction mode does not support query pipelining. See Transaction mode limitations for mode details.

Get this string from the Supabase Dashboard by clicking Connect and choosing Transaction pooler.

On the Pro Plan and above, Supabase provisions a dedicated pooler (PgBouncer) that runs alongside your Postgres database. Use it for high-load applications. The dedicated pooler runs in transaction mode only. For session mode, use the shared pooler. Unlike the shared pooler, it supports prepared statements on PgBouncer 1.21 and later. It is reachable over IPv6, or over IPv4 if the project has the IPv4 add-on.

The Data APIs let you interact with your database using REST or GraphQL requests. You can use these APIs to fetch and insert data from the frontend, as long as your tables have Row Level Security (RLS) enabled and policies that allow the access. RLS with no policies denies every request.

Each mode has its own host, port, and IP version support. IP version support depends on your plan and on whether the project has the IPv4 add-on, which is available on the Pro Plan and above.

`[INDEX]` in the shared pooler host is a pooler cluster index, not part of the region name. A region can have more than one, so you can't work out your host from your region. Copy the host from the Connect dialog.

The username differs by connection type. Direct connections and the dedicated pooler use `postgres`. Shared pooler connections use `postgres.[PROJECT-REF]`. If you connect as a custom role through the shared pooler, the username is `[ROLE].[PROJECT-REF]`.

The port routes the connection to the right pooler and mode. Port `5432` reaches Postgres for a direct connection and the shared pooler for session mode. Port `6543` reaches the dedicated pooler or the shared pooler in transaction mode, depending on the host.

To connect over IPv4, you have two options. The shared pooler is IPv4-only on every plan, in both session and transaction mode. Alternatively, add the IPv4 add-on to your project, which makes the direct connection and the dedicated pooler reachable over IPv4 instead of IPv6.

### Configure your client

A connection string on its own isn't enough. Your connection library keeps its own pool of connections, separate from the poolers Supabase runs, and its defaults assume a persistent backend.

Create the client once at module scope, not per request.

Set the pool to 1 connection. The client is shared by every invocation on that warm instance, so this caps the instance, not the request.

Turn off prepared statements, which the shared pooler doesn't support in transaction mode.

Set SSL to `require`, so the driver refuses to connect without encryption.

```ts
import postgres from 'postgres'

export const sql = postgres(process.env.DATABASE_URL, {
  max: 1,
  prepare: false,
  ssl: 'require',
})
```

The rest of this section explains each setting, and what changes for a driver other than Postgres.js.

### Application-side pool size

Library defaults are too high for serverless. Postgres.js defaults to 10 connections. That is 10 connections for every warm instance of your function, and the number of warm instances isn't something you control. A few dozen instances is enough to exhaust the pool.

Raise the pool above 1 only when you have evidence that concurrent invocations on one instance are queuing for the connection.

If you use Prisma, Prisma troubleshooting covers the equivalent `connection_limit` setting.

### Transaction mode limitations

Transaction mode returns your connection to the pool after each transaction, so anything that depends on session state doesn't survive between transactions. Four things are affected.

## Nextjs

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/getting-started/quickstarts/nextjs.mdx)

Use the `create-next-app` command and the `with-supabase` template to create a Next.js app preconfigured with Cookie-based Auth, TypeScript, and Tailwind CSS.

```bash
npx create-next-app@latest my-app -e with-supabase
```

Rename `.env.example` to `.env.local` and add your Supabase connection variables. Get them from the following helper, or from the project Connect panel.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=<SUBSTITUTE_SUPABASE_URL>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<SUBSTITUTE_SUPABASE_PUBLISHABLE_KEY>
```

The `with-supabase` template redirects unauthenticated visitors to the sign-in page for most routes. The `instruments` table is publicly readable, so update `lib/supabase/proxy.ts` to skip that redirect for `/instruments`.

```ts
  if (
    request.nextUrl.pathname !== "/" &&
    !user &&
    !request.nextUrl.pathname.startsWith("/login") &&
    !request.nextUrl.pathname.startsWith("/auth")
  ) {
```

Add a condition for `/instruments`:

```ts
  if (
    request.nextUrl.pathname !== "/" &&
    !user &&
    !request.nextUrl.pathname.startsWith("/login") &&
    !request.nextUrl.pathname.startsWith("/auth") &&
    request.nextUrl.pathname !== "/instruments" &&
    !request.nextUrl.pathname.startsWith("/instruments/")
  ) {
```

The `with-supabase` template already installs `@supabase/supabase-js` and `@supabase/ssr` and creates the clients for you, in `lib/supabase/client.ts` for the browser and `lib/supabase/server.ts` for Server Components. The following code imports the server client from there.

Create a file at `app/instruments/page.tsx` and add the following code.

This page selects all the rows from the `instruments` table you created earlier and renders them on the page.

```ts
import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function InstrumentsData() {
  const supabase = await createClient();
  const { data: instruments, error } = await supabase.from("instruments").select();

  if (error) {
    return <p>Error loading instruments: {error.message}</p>;
  }

  return <pre>{JSON.stringify(instruments, null, 2)}</pre>;
}

export default function Instruments() {
  return (
    <Suspense fallback={<div>Loading instruments...</div>}>
      <InstrumentsData />
    </Suspense>
  );
}
```

Run the development server and go to  in a browser. The page lists the instruments.

```bash
npm run dev
```

Set up Auth for your app

Insert more data into your database

Upload and serve static files using Storage

Explore drop-in UI components for your Supabase app

## Row level security

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/database/postgres/row-level-security.mdx)

Postgres Row Level Security (RLS) gives you granular authorization rules that run inside the database.

A table in an exposed schema without RLS is readable and writable by any role with a grant on it. Enable RLS on every table in an exposed schema. On projects that still grant `anon` and `authenticated` by default, revoke those grants. Adding policies doesn't remove them.

To control which tables, columns, and schemas the Data API exposes at all, refer to Securing your API. To write policies based on roles in JWT claims, refer to Custom claims and role-based access control (RBAC).

Understand Row Level Security explains how grants and policies combine to control access.

Secure a table with RLS is the procedure to follow for every table in an exposed schema: grants, policies, and `supabase test db`.

RLS reference documents the helper functions and patterns you use inside a policy expression.

### What a policy does

Policies are Postgres's rule engine. Each policy is attached to a table, and the policy is executed every time a table is accessed.

Think of a policy as adding a `WHERE` clause to every query. A policy like this:

```sql
create policy "Individuals can view their own todos."
on todos for select
to authenticated
using ( (select auth.uid()) = user_id );
```

That policy translates to this whenever a user selects from the todos table:

```sql
select *
from todos
where auth.uid() = todos.user_id;
-- Policy is implicitly added.
```

### Grants and policies

Postgres runs two checks before a client touches a table. Grants decide whether a role can run an operation on the table at all. Policies decide which rows that operation applies to. Set both for every table you expose.

Adding policies doesn't take those grants back. A table protected only by policies still hands `anon` an insert path if you never revoke the grant.

Not every project grants these automatically. See Default privileges. Grant each role only the operations it needs.

A missing grant raises a `42501` error before any policy runs. When a request fails that your policy should allow, check the grants before you change the policy. To set them, see Enable RLS and set the grants.

### Authenticated and unauthenticated roles

`anon`: an unauthenticated request (the user is not signed in)

`authenticated`: an authenticated request (the user is signed in)

These are Postgres Roles. You can use these roles within your Policies using the `TO` clause:

```sql
create policy "Profiles are viewable by everyone"
on profiles for select
to authenticated, anon
using ( true );

-- OR

create policy "Public profiles are viewable only by authenticated users"
on profiles for select
to authenticated
using ( true );
```

Using the `anon` Postgres role is different from an anonymous user in Supabase Auth. An anonymous user assumes the `authenticated` role to access the database and can be differentiated from a permanent user by checking the `is_anonymous` claim in the JWT.

A policy that reads `to anon using ( true )` grants every unauthenticated visitor read access to every row the role can already reach through grants. Use it only for data that is meant to be public.

### Secure a table with RLS

Enable RLS and set the grants to match the app.

Write a policy per operation.

Create a `.sql` file under `supabase/tests/` that asserts allow and deny for `select`, `insert`, `update`, and `delete`, for `anon` and `authenticated`.

Run `supabase test db` and fix what it reports.

Until the suite passes, you don't know whether the policies do what you intended.

### Enable RLS and set the grants

Run the following SQL using the SQL Editor in the Supabase Dashboard or with `psql` over a direct connection. To connect with `psql`, see Direct connection. To keep the change reproducible across environments, put the statements in a migration instead. Grants and RLS belong in the same migration.

Enable RLS on the table.

```sql
   alter table public.reports enable row level security;
```

Once RLS is enabled, no data is accessible through the API when using a publishable key, until you create policies.

Revoke any existing grants from both client roles.

```sql
   revoke all on table public.reports from anon, authenticated;
```

Grant back only the privileges the role needs.

Write the test file for the table, and run the suite.

```bash
   supabase test new reports_rls
   supabase test db
```

Give every table you secure one. The examples below show what goes in the file.

Data that clients read but never write, such as a feed a backend job populates, gets select only. The policy and the test file are part of the same change:

```sql
alter table public.announcements enable row level security;
revoke all on table public.announcements from anon, authenticated;
grant select on table public.announcements to anon, authenticated;

create policy "Anyone can read announcements"
on public.announcements for select
to anon, authenticated
using ( true );
```

If new tables still receive automatic grants, see Revoke default privileges. To enable RLS automatically on every new table, see Event triggers.

### Write a policy for each operation

Write a separate policy for `select`, `insert`, `update`, and `delete`. Postgres does not accept multiple operations in one `for` clause, and a `for all` policy hides which operation each rule was meant to cover.

Supabase provides helper functions that simplify RLS if you are using Supabase Auth. `auth.uid()` returns the ID of the user making the request.

### SELECT policies

You can specify select policies with the `using` clause.

```sql
create policy "Users can view their own profile."
on profiles for select
to authenticated
using ( (select auth.uid()) = user_id );
```

### INSERT policies

You can specify insert policies with the `with check` clause. The `with check` expression ensures that any new row adheres to the policy constraints, so a user cannot create a row that belongs to someone else.

### UPDATE policies

You can specify update policies by combining the `using` and `with check` expressions. The `using` clause decides which existing rows can be updated. The `with check` clause decides what the resulting row is allowed to look like, which stops a user from reassigning `user_id` to someone else.

If no `with check` expression is defined, the `using` expression decides both which rows are visible and which new rows are allowed.

To perform an `UPDATE` operation, a corresponding `SELECT` policy is required. Without a `SELECT` policy, the `UPDATE` operation will not work as expected.

### DELETE policies

You can specify delete policies with the `using` clause.

### Policy tests

When you adapt those four policies to a table, add this file for that table. The path is `supabase/tests/_rls_test.sql`. For a table users share, also assert that a member who is not the owner can perform the operations its policies allow, and that a non-member cannot.

Never prove an allowed write with `lives_ok`. It passes when the write matched zero rows. Add `returning` and assert the returned value.

Switch role and identity with `set local role` and `set local request.jwt.claim.sub`.

### Share rows between users

For `insert` and `delete`, check only the user who can create or remove the row, such as `with check ( (select auth.uid()) = buyer_id )` for a buyer placing an order. If either user could delete the row, one user could remove it for both.

This pattern needs no `security definer` function, because a plain policy can check both columns of the row. Use a security definer function when the check reads another table, as in Use security definer functions.

## Getting started

[Source · supabase/supabase](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/local-development/cli/getting-started.mdx)

The Supabase CLI runs the entire Supabase stack on your own machine or in a CI environment, so you can build and test locally, then connect your project to a hosted one when you're ready to deploy.

Quickstart is the two-command version, if you already have the CLI and a container runtime.

Set up a local project installs the CLI and brings the stack up on your machine. Start here if you haven't run it before.

Connect to a hosted project links your local directory to a project on the Supabase Platform.

Change your CLI version updates the CLI and switches between stable and pre-release builds.

Telemetry covers what the CLI collects and how to opt out.

### Quickstart

Run `supabase init` to create a new local project.

Run `supabase start` to launch the Supabase services.

How you run a CLI command depends on how you install it. Homebrew, Scoop, and the Linux packages give you a global `supabase` command. Installing with npm, pnpm, yarn, or bun adds the CLI to one project instead, so you run it through your package runner as `npx supabase `. This page writes every example as `supabase `.

The CLI is project-scoped either way. Most commands, including `start`, expect a directory that `supabase init` has already set up with a `supabase` directory and a `config.jsonc` file. Run `init` first, then the rest from the same directory.

### Set up a local project

Install the CLI, bring the Supabase stack up on your machine, and stop it when you're done.

Install the CLI as a project dev dependency. This command adds the CLI to a single project rather than installing a global command:

```sh
   npm install supabase --save-dev
   # or: pnpm add -D supabase / yarn add -D supabase / bun add -D supabase
```

Pin the version in `package.json` so your whole team uses the same CLI version.

Run the CLI through your package runner:

```sh
   npx supabase --help
   # or: pnpm supabase / yarn supabase / bunx supabase
```

The Supabase CLI requires Node.js 20 or later when run via `npx` or `npm`. Older Node.js versions, such as 16, are not supported and fail to start the CLI.

Install the CLI with Homebrew:

```sh
brew install supabase/tap/supabase
```

Install the CLI with Scoop:

```powershell
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase
```

The CLI is available via Homebrew and Linux packages.

### Linux packages

Linux packages are provided in Releases.

Download the `.apk`, `.deb`, or `.rpm` file for your package manager.

The most common thing you do with the CLI is run the full Supabase stack (Postgres, Auth, Storage, and the rest) on your own machine. That stack runs in Docker containers, so you need a container runtime installed first. On Windows and Linux, follow the official guide to install and configure Docker Desktop. In a coding agent sandbox or on a CI runner with no container engine, the experimental native runtime runs each service as a process instead. It supports Linux and macOS on Apple silicon. For platform requirements and setup, see Docker and native runtimes.

On macOS, we recommend OrbStack instead of Docker Desktop. It's a drop-in replacement that handles extended file attributes (xattrs) on mounted volumes and container networking more reliably than Docker Desktop. It also starts faster and uses less CPU, memory, and disk, which makes a noticeable difference when running the full Supabase stack.

Start your container runtime.

Open a terminal in the directory where you want to create your project.

```bash
   supabase init
```

The command creates a `supabase` directory with a `config.jsonc` file, which is safe to commit to version control. `init` creates local files only: it doesn't sign you in or connect the directory to a project on the Supabase Platform. To connect one, see Connect to a hosted project. If you prefer TOML, run `supabase config convert --to toml` to switch to `config.toml`. See Config file formats.

Start the Supabase services from the same directory:

```bash
   supabase start
```

If you installed the CLI as a project dependency with npm, pnpm, yarn, or bun, run `npx supabase init` and `npx supabase start` instead. See Install the Supabase CLI.

The first run takes time while the CLI downloads the Docker images. It pulls the entire Supabase stack, plus a few extra images useful for local development, such as a local SMTP server and a database diff tool.

The local development environment includes Supabase Studio, a graphical interface for querying and editing your database.

```sh
# Default URL:
postgresql://postgres:postgres@localhost:54322/postgres
```

Access the local Postgres instance with `psql` or any other Postgres client, such as pgAdmin. For example:

```bash
psql 'postgresql://postgres:postgres@localhost:54322/postgres'
```

A local Edge Function can't reach the database at this URL. For the connection string to use instead, see Reach the local Supabase services.

If you are accessing these services without the client libraries, you might need to pass the client keys as an `Authorization` header. Learn more about JWT headers.

Local logs rely on the Supabase Analytics Server, which reads the Docker logging driver. On Linux and macOS, mount the `/var/run/docker.sock` domain socket. On Windows, expose the `tcp://localhost:2375` daemon socket. Configure the socket manually after installing the CLI.

For advanced logs analysis using the Logs Explorer, use the BigQuery backend instead of the default Postgres backend. See Using the BigQuery backend.

All logs are stored in the local database under the `_analytics` schema.

With the default ports, `supabase start` runs one local project per machine, because every project's config file uses the same ports. To run several local projects or git worktrees at the same time, see Running multiple local projects.

### Connect to a hosted project

The stack you started in Run a local Supabase project runs only on your machine. Nothing reaches a hosted project until you sign in to the CLI and link your local directory to one.

For the steps, see Pushing to a remote project. To run deployments from CI, see Configure GitHub Actions.

### Change your CLI version

These sections cover the CLI itself rather than your local project.

Pre-release CLI builds ship from the development branch and are versioned `X.Y.Z-beta.N`. Use the npm `beta` dist-tag, or install `supabase-beta` with Homebrew or Scoop. `supabase-beta` is a separate package from `supabase`.

Beta builds are attached to GitHub pre-releases. Download the `.apk`, `.deb`, or `.rpm` for your platform and install with the same commands as Linux packages.

Update the CLI with the same package manager you installed it with. See the CLI releases page for available versions.

Download the package from the Supabase CLI releases page

If you have any Supabase containers running locally, stop them and delete their data volumes before upgrading. Deleting the volumes lets Supabase managed services apply new migrations on a clean local database.

`supabase stop --no-backup` deletes your local schema and data changes. Save them first.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- supabase/supabase contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
