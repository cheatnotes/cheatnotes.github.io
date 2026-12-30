# Firebase Hosting Cheat Sheet

Preview Firebase Hosting locally, test single-page routes and check static asset precedence.

## Firebase Hosting commands

Use the firebase-tools package with the firebase executable available on PATH. Confirm the Firebase project ID separately from the Hosting site ID. Replace lab-project-id and lab-site-id with owned resources. Preview channels are accessible to anyone with their URL and can use live backends.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://firebase.google.com/docs/cli) · 31 commands

### Authentication and projects

**Check** · Check the installed Firebase CLI release.

```bash
firebase --version
```

**Change** · Authorize this workstation with the Google account used for development.

```bash
firebase login
```

**Check** · See the accounts available to the local CLI.

```bash
firebase login:list
```

**Check** · Find the immutable project ID before linking files.

```bash
firebase projects:list
```

**Check** · Check which web and mobile apps belong to the project.

```bash
firebase apps:list --project lab-project-id
```

**Change** · Create a local alias interactively in an initialized Firebase project.

```bash
firebase use --add
```

**Change** · Switch to the alias after verifying the project mapping in .firebaserc.

```bash
firebase use staging
```

**Check** · Display the active project and configured aliases.

```bash
firebase use
```

**Change** · Generate Hosting configuration in a test checkout. Decline overwriting an existing public entry point.

```bash
firebase init hosting
```

### Sites and emulators

**Check** · Map site IDs to the selected Firebase project.

```bash
firebase hosting:sites:list --project lab-project-id
```

**Check** · Confirm the site and default hostname.

```bash
firebase hosting:sites:get lab-site-id --project lab-project-id
```

**Change** · Register a new globally available test site ID within project limits.

```bash
firebase hosting:sites:create lab-site-id --project lab-project-id
```

**Change** · Map a local deployment target to a specific Hosting site. Reference web in firebase.json.

```bash
firebase target:apply hosting web lab-site-id --project lab-project-id
```

**Check** · Inspect local target mappings before a multi-site deploy.

```bash
firebase target --project lab-project-id
```

**Change** · Start Hosting locally with a demo project. Check rewrites to services outside the emulator.

```bash
firebase emulators:start --only hosting --project demo-lab
```

**Change** · Exercise function rewrites in a trusted local checkout with both emulators configured.

```bash
firebase emulators:start --only hosting,functions --project demo-lab
```

**Check** · Inspect the default Hosting emulator response headers. Use the actual port printed at startup.

```bash
curl -sSI http://127.0.0.1:5000/
```

**Check** · Verify caching and content type on a local static asset.

```bash
curl -sSI http://127.0.0.1:5000/assets/app.js
```

**Change** · Run a one-shot homepage smoke test and stop the emulator when the command finishes.

```bash
firebase emulators:exec --only hosting --project demo-lab 'curl -fsS http://127.0.0.1:5000/'
```

### Previews and releases

**Check** · Review active preview channels, URLs and expiration dates.

```bash
firebase hosting:channel:list --site lab-site-id --project lab-project-id
```

**Change** · Reserve an expiring channel for one review cycle.

```bash
firebase hosting:channel:create review-42 --site lab-site-id --expires 3d --project lab-project-id
```

**Change** · Publish the configured web target to a preview URL for three days.

```bash
firebase hosting:channel:deploy review-42 --only web --expires 3d --project lab-project-id
```

**Check** · Open the preview in a browser for visual checks.

```bash
firebase hosting:channel:open review-42 --site lab-site-id --project lab-project-id
```

**Change** · Copy a reviewed release to a second preview channel without rebuilding it.

```bash
firebase hosting:clone lab-site-id:review-42 lab-site-id:review-copy --project lab-project-id
```

**Change** · Promote the reviewed preview to the live channel after explicit release approval.

```bash
firebase hosting:clone lab-site-id:review-42 lab-site-id:live --project lab-project-id
```

**Change** · Deploy only the configured web target from local assets.

```bash
firebase deploy --only hosting:web --project lab-project-id
```

**Change** · Publish every configured Hosting target. Verify all site mappings before running.

```bash
firebase deploy --only hosting --project lab-project-id
```

**Check** · Inspect the live site's headers and redirects after deployment.

```bash
curl -sSI https://lab-site-id.web.app/
```

**Remove** · Retire the specific preview URL after review. Check that the channel is not live.

```bash
firebase hosting:channel:delete review-42 --site lab-site-id --project lab-project-id
```

**Remove** · Remove the local target mapping. This does not delete the hosted site.

```bash
firebase target:clear hosting web --project lab-project-id
```

**Change** · End the CLI session on this device.

```bash
firebase logout
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `public` | Hosting directory |
| `rewrites` | Internal path mapping |
| `emulators` | Local service settings |
| `demo-` | Local project prefix |

## Before you start

Use Firebase CLI in a clean directory. The demo project ID keeps this exercise independent of a live Firebase project.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `firebase.json`

```json
{
  "hosting": {
    "public": "public",
    "rewrites": [{"source":"**","destination":"/index.html"}]
  },
  "emulators": {"hosting": {"port": 5002}}
}
```

### `public/index.html`

```html
<!doctype html>
<title>Notes</title>
<h1>Application shell</h1>
```

### `public/version.json`

```json
{"release":2}
```

## Start only Hosting

```bash
firebase emulators:start --only hosting --project demo-notes
```

Confirm the terminal reports port 5002. No production publish command is needed.

## Test fallback and exact matches

```bash
curl -i http://127.0.0.1:5002/topics/cloud
curl -i http://127.0.0.1:5002/version.json
```

The nested route serves the application shell without changing the URL. The existing JSON file wins over the catch-all rewrite.

## Troubleshooting

**HTML returned for JSON** — Check the filename. A missing asset can fall through to the application shell with status 200.

**Wrong content** — Verify the emulator port and restart after configuration changes.

## Further reading

[Firebase Hosting documentation](https://firebase.google.com/docs/hosting/test-preview-deploy)


## Practice lab

### A Hosting rewrite masks an application error

Test a known file, a client-side route and a missing asset using the local emulator. Compare content types and cache headers. Keep Hosting behavior distinct from database operations performed by an Admin SDK on a trusted server.

## Firebase Admin SDK for Python

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Firestore

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/firestore.py`

**`client`**

Returns a client that can be used to interact with Google Cloud Firestore.

`app` — An App instance (optional).

`database_id` — The database ID of the Google Cloud Firestore database to be used. Defaults to the default Firestore database ID if not specified or an empty string (optional).

## Db

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/db.py`

**`reference`**

Returns a database `Reference` representing the node at the specified path.

If no path is specified, this function returns a `Reference` that represents the database root. By default, the returned References provide access to the Firebase Database specified at app initialization. To connect to a different database instance in the same Firebase project, specify the `url` parameter.

`path` — Path to a node in the Firebase realtime database (optional).

`url` — Base URL of the Firebase Database instance (optional). When specified, takes precedence over the the `databaseURL` option set at app initialization.

`Reference` — A newly initialized Reference.

**`Event`**

Represents a realtime update event received from the database.

**`Event.data`**

Parsed JSON data of this event.

**`Event.path`**

Path of the database reference that triggered this event.

**`Event.event_type`**

Event type string (put, patch).

**`ListenerRegistration`**

Represents the addition of an event listener to a database reference.

Initializes a new listener with given parameters.

This is an internal API. Use the `db.Reference.listen()` method to start a new listener.

`callback` — The callback function to fire in case of event.

`sse` — A transport session to make requests with.

**`ListenerRegistration.close`**

Stops the event listener represented by this registration

This closes the SSE HTTP connection, and joins the background thread.

**`Reference`**

Reference represents a node in the Firebase realtime database.

Creates a new Reference using the provided parameters.

This method is for internal use only. Use db.reference() to obtain an instance of Reference.

**`Reference.child`**

Returns a Reference to the specified child node.

The path may point to an immediate child of the current Reference, or a deeply nested child. Child paths must not begin with '/'.

`path` — Path to the child node.

`Reference` — A database Reference representing the specified child node.

**`Reference.get`**

Returns the value, and optionally the ETag, at the current location of the database.

`etag` — A boolean indicating whether the Etag value should be returned or not (optional).

`shallow` — A boolean indicating whether to execute a shallow read (optional). Shallow reads do not retrieve the child nodes of the current database location. Cannot be set to True if `etag` is also set to True.

`object` — If etag is False returns the decoded JSON value of the current database location. If etag is True, returns a 2-tuple consisting of the decoded JSON value and the Etag associated with the current database location.

**`Reference.get_if_changed`**

Gets data in this location only if the specified ETag does not match.

`etag` — The ETag value to be checked against the ETag of the current location.

`tuple` — A 3-tuple consisting of a boolean, a decoded JSON value and an ETag. If the ETag specified by the caller did not match, the boolen value will be True and the JSON and ETag values would reflect the corresponding values in the database. If the ETag matched, the boolean value will be False and the other elements of the tuple will be None.

**`Reference.set`**

Sets the data at this location to the given value.

The value must be JSON-serializable and not None.

`value` — JSON-serializable value to be set at this location.

**`Reference.set_if_unchanged`**

Conditonally sets the data at this location to the given value.

Sets the data at this location to the given value only if `expected_etag` is same as the ETag value in the database.

`expected_etag` — Value of ETag we want to check.

`tuple` — A 3-tuple consisting of a boolean, a decoded JSON value and an ETag. The boolean indicates whether the set operation was successful or not. The decoded JSON and the ETag corresponds to the latest value in this database location.

**`Reference.push`**

Creates a new child node.

The optional value argument can be used to provide an initial value for the child node. If no value is provided, child node will have empty string as the default value.

`value` — JSON-serializable initial value for the child node (optional).

`Reference` — A Reference representing the newly created child node.

**`Reference.update`**

Updates the specified child keys of this Reference to the provided values.

`value` — A dictionary containing the child keys to update, and their new values.

**`Reference.listen`**

Registers the `callback` function to receive realtime updates.

The specified callback function will get invoked with `db.Event` objects for each realtime update received from the database. It will also get called whenever the SDK reconnects to the server due to network issues or credential expiration. In general, the OAuth2 credentials used to authorize connections to the server expire every hour. Therefore clients should expect the `callback` to fire at least once every hour, even if there are no updates in the database.

This API is based on the event streaming support available in the Firebase REST API. Each call to `listen()` starts a new HTTP connection and a background thread. This is an experimental feature. It currently does not honor the auth overrides and timeout settings. Cannot be used in thread-constrained environments like Google App Engine.

`callback` — A function to be called when a data change is detected.

`ListenerRegistration` — An object that can be used to stop the event listener.

**`Reference.transaction`**

Atomically modifies the data at this location.

Unlike a normal `set()`, which just overwrites the data regardless of its previous state, `transaction()` is used to modify the existing value to a new value, ensuring there are no conflicts with other clients simultaneously writing to the same location.

This is accomplished by passing an update function which is used to transform the current value of this reference into a new value. If another client writes to this location before the new value is successfully saved, the update function is called again with the new current value, and the write will be retried. In case of repeated failures, this method will retry the transaction up to 25 times before giving up and raising a TransactionAbortedError. The update function may also force an early abort by raising an exception instead of returning a value.

`Args` — location. The function should return the new value it would like written. If an exception is raised, the transaction will be aborted, and the data at this location will not be modified. The exceptions raised by this function are propagated to the caller of the transaction method.

`object` — New value of the current database Reference (only if the transaction commits).

**`Reference.order_by_child`**

Returns a Query that orders data by child values.

Returned Query can be used to set additional parameters, and execute complex database queries (e.g. limit queries, range queries).

`path` — Path to a valid child of the current Reference.

`Query` — A database Query instance.

**`Reference.order_by_key`**

Creates a Query that orderes data by key.

**`Reference.order_by_value`**

Creates a Query that orderes data by value.

**`Query`**

Represents a complex query that can be executed on a Reference.

Complex queries can consist of up to 2 components: a required ordering constraint, and an optional filtering constraint. At the server, data is first sorted according to the given ordering constraint (e.g. order by child). Then the filtering constraint (e.g. limit, range) is applied on the sorted data to produce the final result. Despite the ordering constraint, the final result is returned by the server as an unordered collection. Therefore the Query interface performs another round of sorting at the client-side before returning the results to the caller. This client-side sorted results are returned to the user as a Python OrderedDict.

**`Query.limit_to_first`**

Creates a query with limit, and anchors it to the start of the window.

`limit` — The maximum number of child nodes to return.

`Query` — The updated Query instance.

**`Query.limit_to_last`**

Creates a query with limit, and anchors it to the end of the window.

**`Query.start_at`**

Sets the lower bound for a range query.

The Query will only return child nodes with a value greater than or equal to the specified value.

`start` — JSON-serializable value to start at, inclusive.

**`Query.end_at`**

Sets the upper bound for a range query.

The Query will only return child nodes with a value less than or equal to the specified value.

`end` — JSON-serializable value to end at, inclusive.

**`Query.equal_to`**

Sets an equals constraint on the Query.

The Query will only return child nodes whose value is equal to the specified value.

**`Query.get`**

Executes this Query and returns the results.

The results will be returned as a sorted list or an OrderedDict.

`object` — Decoded JSON result of the Query.

**`TransactionAbortedError`**

A transaction was aborted aftr exceeding the maximum number of retries.

## Messaging

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/messaging.py`

**`send`**

Sends the given message via Firebase Cloud Messaging (FCM).

If the `dry_run` mode is enabled, the message will not be actually delivered to the recipients. Instead, FCM performs all the usual validations and emulates the send operation.

`dry_run` — A boolean indicating whether to run the operation in dry run mode (optional).

`string` — A message ID string that uniquely identifies the sent message.

**`send_each`**

Sends each message in the given list via Firebase Cloud Messaging.

`messages` — A list of `messaging.Message` instances.

**`send_each_async`**

Sends each message in the given list asynchronously via Firebase Cloud Messaging.

**`send_each_for_multicast_async`**

Sends the given multicast message to each token or fid asynchronously via Firebase Cloud Messaging (FCM).

**`send_each_for_multicast`**

Sends the given multicast message to each token or fid via Firebase Cloud Messaging (FCM).

**`subscribe_to_topic`**

Subscribes a list of registration tokens to an FCM topic.

`topic` — Name of the topic to subscribe to. May contain the `/topics/` prefix.

**`subscribe_to_topic_async`**

Subscribes a list of registration tokens to an FCM topic asynchronously.

**`subscribe_to_topic_legacy`**

Subscribes a list of registration tokens to an FCM topic using the legacy Instance ID API.

subscribe_to_topic_legacy is deprecated. Use subscribe_to_topic instead.

**`unsubscribe_from_topic`**

Unsubscribes a list of registration tokens from an FCM topic.

`topic` — Name of the topic to unsubscribe from. May contain the `/topics/` prefix.

**`unsubscribe_from_topic_async`**

Unsubscribes a list of registration tokens from an FCM topic asynchronously.

**`unsubscribe_from_topic_legacy`**

Unsubscribes a list of registration tokens from an FCM topic using the legacy Instance ID API.

unsubscribe_from_topic_legacy is deprecated. Use unsubscribe_from_topic instead.

**`ErrorInfo`**

An error encountered when performing a topic management operation.

**`ErrorInfo.reason`**

String describing the nature of the error.

**`TopicManagementResponse`**

The response received from a topic management operation.

**`TopicManagementResponse.success_count`**

Number of tokens that were successfully subscribed or unsubscribed.

**`TopicManagementResponse.failure_count`**

Number of tokens that could not be subscribed or unsubscribed due to errors.

**`TopicManagementResponse.errors`**

A list of `messaging.ErrorInfo` objects (possibly empty).

**`BatchResponse`**

The response received from a batch request to the FCM API.

**`BatchResponse.responses`**

A list of `messaging.SendResponse` objects (possibly empty).

**`SendResponse`**

The response received from an individual batched request to the FCM API.

**`SendResponse.message_id`**

A message ID string that uniquely identifies the message.

**`SendResponse.success`**

A boolean indicating if the request was successful.

**`SendResponse.exception`**

A `FirebaseError` if an error occurs while sending the message to the FCM service.

## Storage

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/storage.py`

**`bucket`**

Returns a handle to a Google Cloud Storage bucket.

If the name argument is not provided, uses the 'storageBucket' option specified when initializing the App. If that is also not available raises an error. This function does not make any RPC calls.

`name` — Name of a cloud storage bucket (optional).

## App check

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/app_check.py`

**`verify_token`**

Verifies a Firebase App Check token, optionally consuming limited-use tokens.

`token` — A token from App Check.

`consume` — Set to `True` only if the token is a limited-use (one-time) token that should be consumed upon verification (optional, defaults to `False`).

`Returns` — also includes an `already_consumed` boolean key indicating whether the token was previously consumed.

## Auth

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/auth.py`

**`create_custom_token`**

Builds and signs a Firebase custom auth token.

`uid` — ID of the user for whom the token is created.

`developer_claims` — A dictionary of claims to be included in the token (optional).

`bytes` — A token minted from the input parameters.

**`verify_id_token`**

Verifies the signature and data for the provided JWT.

Accepts a signed token string, verifies that it is current, and issued to this project, and that it was correctly signed by Google.

`id_token` — A string of the encoded JWT.

`check_revoked` — Boolean, If true, checks whether the token has been revoked or the user disabled (optional).

`dict` — A dictionary of key-value pairs parsed from the decoded JWT.

**`create_session_cookie`**

Creates a new Firebase session cookie from the given ID token and options.

The returned JWT can be set as a server-side session cookie with a custom cookie policy.

`id_token` — The Firebase ID token to exchange for a session cookie.

`expires_in` — Duration until the cookie is expired. This can be specified as a numeric seconds value or a `datetime.timedelta` instance.

`bytes` — A session cookie generated from the input parameters.

**`verify_session_cookie`**

Verifies a Firebase session cookie.

Accepts a session cookie string, verifies that it is current, and issued to this project, and that it was correctly signed by Google.

`session_cookie` — A session cookie string to verify.

`check_revoked` — Boolean, if true, checks whether the cookie has been revoked or the user disabled (optional).

`clock_skew_seconds` — The number of seconds to tolerate when checking the cookie.

**`get_user`**

Gets the user data corresponding to the specified user ID.

`uid` — A user ID string.

`UserRecord` — A user record instance.

**`get_user_by_email`**

Gets the user data corresponding to the specified user email.

`email` — A user email address string.

**`get_user_by_phone_number`**

Gets the user data corresponding to the specified phone number.

`phone_number` — A phone number string.

**`get_users`**

Gets the user data corresponding to the specified identifiers.

There are no ordering guarantees; in particular, the nth entry in the result list is not guaranteed to correspond to the nth entry in the input parameters list.

A maximum of 100 identifiers may be supplied. If more than 100 identifiers are supplied, this method raises a `ValueError`.

`Args` — instances used to indicate which user records should be returned. Must have &lt;= 100 entries.

**`list_users`**

Retrieves a page of user accounts from a Firebase project.

The `page_token` argument governs the starting point of the page. The `max_results` argument governs the maximum number of user accounts that may be included in the returned page. This function never returns None. If there are no user accounts in the Firebase project, this returns an empty page.

`Args` — (optional). Defaults to `None`, which will retrieve the first page of users.

`max_results` — A positive integer indicating the maximum number of users to include in the returned page (optional). Defaults to 1000, which is also the maximum number allowed.

`ListUsersPage` — A page of user accounts.

**`create_user`**

Creates a new user account with the specified properties.

Args: kwargs: A series of keyword arguments (optional).

`uid` — User ID to assign to the newly created user (optional).

`display_name` — The user's display name (optional).

`email` — The user's primary email (optional).

`email_verified` — A boolean indicating whether or not the user's primary email is verified (optional).

`phone_number` — The user's primary phone number (optional).

`photo_url` — The user's photo URL (optional).

`password` — The user's raw, unhashed password. (optional).

`disabled` — A boolean indicating whether or not the user account is disabled (optional).

`UserRecord` — A user record instance for the newly created user.

**`update_user`**

Updates an existing user account with the specified properties.

`display_name` — The user's display name (optional). Can be removed by explicitly passing `auth.DELETE_ATTRIBUTE`.

`phone_number` — The user's primary phone number (optional). Can be removed by explicitly passing `auth.DELETE_ATTRIBUTE`.

`photo_url` — The user's photo URL (optional). Can be removed by explicitly passing `auth.DELETE_ATTRIBUTE`.

`custom_claims` — A dictionary or a JSON string containing the custom claims to be set on the user account (optional). To remove all custom claims, pass `auth.DELETE_ATTRIBUTE`.

`valid_since` — An integer signifying the seconds since the epoch (optional). This field is set by `revoke_refresh_tokens` and it is discouraged to set this field directly.

`UserRecord` — An updated user record instance for the user.

**`set_custom_user_claims`**

Sets additional claims on an existing user account.

Custom claims set via this function can be used to define user roles and privilege levels. These claims propagate to all the devices where the user is already signed in (after token expiration or when token refresh is forced), and next time the user signs in. The claims can be accessed via the user's ID token JWT. If a reserved OIDC claim is specified (sub, iat, iss, etc), an error is thrown. Claims payload must also not be larger then 1000 characters when serialized into a JSON string.

`custom_claims` — A dictionary or a JSON string of custom claims. Pass None to unset any claims set previously.

**`import_users`**

Imports the specified list of users into Firebase Auth.

At most 1000 users can be imported at a time. This operation is optimized for bulk imports and will ignore checks on identifier uniqueness which could result in duplications. The `hash_alg` parameter must be specified when importing users with passwords. Refer to the `UserImportHash` class for supported hash algorithms.

`hash_alg` — A `UserImportHash` object (optional). Required when importing users with passwords.

`UserImportResult` — An object summarizing the result of the import operation.

**`generate_password_reset_link`**

Generates the out-of-band email action link for password reset flows for the specified email address.

`email` — The email of the user whose password is to be reset.

`action_code_settings` — `ActionCodeSettings` instance (optional). Defines whether the link is to be handled by a mobile app and the additional state information to be passed in the deep link.

`link` — The password reset link created by the API

**`generate_email_verification_link`**

Generates the out-of-band email action link for email verification flows for the specified email address.

`email` — The email of the user to be verified.

`link` — The email verification link created by the API

**`generate_sign_in_with_email_link`**

Generates the out-of-band email action link for email link sign-in flows, using the action code settings provided.

`action_code_settings` — `ActionCodeSettings` instance. Defines whether the link is to be handled by a mobile app and the additional state information to be passed in the deep link.

`link` — The email sign-in link created by the API

**`get_oidc_provider_config`**

Returns the `OIDCProviderConfig` with the given ID.

`OIDCProviderConfig` — An OIDC provider config instance.

**`create_oidc_provider_config`**

Creates a new OIDC provider config from the given parameters.

`provider_id` — Provider ID string. Must have the prefix `oidc.`.

`client_id` — Client ID of the new config.

`issuer` — Issuer of the new config. Must be a valid URL.

`display_name` — The user-friendly display name to the current configuration (optional). This name is also used as the provider label in the Cloud Console.

`enabled` — A boolean indicating whether the provider configuration is enabled or disabled (optional). A user cannot sign in using a disabled provider.

`client_secret` — A string which sets the client secret for the new provider. This is required for the code flow.

`code_response_type` — A boolean which sets whether to enable the code response flow for the new provider. By default, this is not enabled if no response type is specified. A client secret must be set for this response type. Having both the code and ID token response flows is currently not supported.

`id_token_response_type` — A boolean which sets whether to enable the ID token response flow for the new provider. By default, this is enabled if no response type is specified. Having both the code and ID token response flows is currently not supported.

`OIDCProviderConfig` — The newly created OIDC provider config instance.

**`update_oidc_provider_config`**

Updates an existing OIDC provider config with the given parameters.

`client_id` — Client ID of the new config (optional).

`issuer` — Issuer of the new config (optional). Must be a valid URL.

`display_name` — The user-friendly display name of the current configuration (optional). Pass `auth.DELETE_ATTRIBUTE` to delete the current display name.

`enabled` — A boolean indicating whether the provider configuration is enabled or disabled (optional).

`OIDCProviderConfig` — The updated OIDC provider config instance.

**`list_oidc_provider_configs`**

Retrieves a page of OIDC provider configs from a Firebase project.

The `page_token` argument governs the starting point of the page. The `max_results` argument governs the maximum number of configs that may be included in the returned page. This function never returns `None`. If there are no OIDC configs in the Firebase project, this returns an empty page.

`Args` — page (optional). Defaults to `None`, which will retrieve the first page of users.

`max_results` — A positive integer indicating the maximum number of users to include in the returned page (optional). Defaults to 100, which is also the maximum number allowed.

`ListProviderConfigsPage` — A page of OIDC provider config instances.

**`get_saml_provider_config`**

Returns the `SAMLProviderConfig` with the given ID.

`SAMLProviderConfig` — A SAML provider config instance.

**`create_saml_provider_config`**

Creates a new SAML provider config from the given parameters.

`provider_id` — Provider ID string. Must have the prefix `saml.`.

`idp_entity_id` — The SAML IdP entity identifier.

`sso_url` — The SAML IdP SSO URL. Must be a valid URL.

`x509_certificates` — The list of SAML IdP X.509 certificates issued by CA for this provider. Multiple certificates are accepted to prevent outages during IdP key rotation (for example ADFS rotates every 10 days). When the Auth server receives a SAML response, it will match the SAML response with the certificate on record. Otherwise the response is rejected. Developers are expected to manage the certificate updates as keys are rotated.

`rp_entity_id` — The SAML relying party (service provider) entity ID. This is defined by the developer but needs to be provided to the SAML IdP.

`callback_url` — Callback URL string. This is fixed and must always be the same as the OAuth redirect URL provisioned by Firebase Auth, unless a custom authDomain is used.

`SAMLProviderConfig` — The newly created SAML provider config instance.

**`update_saml_provider_config`**

Updates an existing SAML provider config with the given parameters.

`idp_entity_id` — The SAML IdP entity identifier (optional).

`sso_url` — The SAML IdP SSO URL. Must be a valid URL (optional).

`x509_certificates` — The list of SAML IdP X.509 certificates issued by CA for this provider (optional).

`rp_entity_id` — The SAML relying party entity ID (optional).

`callback_url` — Callback URL string (optional).

`SAMLProviderConfig` — The updated SAML provider config instance.

**`list_saml_provider_configs`**

Retrieves a page of SAML provider configs from a Firebase project.

The `page_token` argument governs the starting point of the page. The `max_results` argument governs the maximum number of configs that may be included in the returned page. This function never returns `None`. If there are no SAML configs in the Firebase project, this returns an empty page.

`ListProviderConfigsPage` — A page of SAML provider config instances.

## Remote config

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/remote_config.py`

**`PercentConditionOperator`**

Enum representing the available operators for percent conditions.

**`CustomSignalOperator`**

Enum representing the available operators for custom signal conditions.

**`ServerTemplate`**

Represents a Server Template with implementations for loading and evaluating the template.

Initializes a ServerTemplate instance.

`Args` — be used if not present.

`default_config` — The default config to be used in the evaluated config.

**`ServerTemplate.load`**

Fetches the server template and caches the data.

**`ServerTemplate.evaluate`**

Evaluates the cached server template to produce a ServerConfig.

`context` — A dictionary of values to use for evaluating conditions.

**`ServerTemplate.set`**

Updates the cache to store the given template is of type ServerTemplateData.

`template_data_json` — A json string representing ServerTemplateData to be cached.

**`ServerTemplate.to_json`**

Provides the server template in a JSON format to be used for initialization later.

**`ServerConfig`**

Represents a Remote Config Server Side Config.

**`ServerConfig.get_boolean`**

Returns the value as a boolean.

**`ServerConfig.get_string`**

Returns the value as a string.

**`ServerConfig.get_int`**

Returns the value as an integer.

**`ServerConfig.get_float`**

Returns the value as a float.

**`ServerConfig.get_value_source`**

Returns the source of the value.

**`get_server_template`**

Initializes a new ServerTemplate instance and fetches the server template.

`ServerTemplate` — An object having the cached server template to be used for evaluation.

**`init_server_template`**

Initializes a new ServerTemplate instance.

`template_data_json` — An optional template data JSON to be set on initialization.

## Firebase admin · Init

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/__init__.py`

**`initialize_app`**

Initializes and returns a new App instance.

`Args` — Google Application Default Credentials are used.

`options` — A dictionary of configuration options (optional). Supported options include `databaseURL`, `storageBucket`, `projectId`, `databaseAuthVariableOverride`, `serviceAccountId` and `httpTimeout`. If `httpTimeout` is not set, the SDK uses a default timeout of 120 seconds.

`App` — A newly initialized instance of App.

**`get_app`**

Retrieves an App instance by name.

`name` — Name of the App instance to retrieve (optional).

`App` — An App instance with the given name.

**`App`**

The entry point for Firebase Python SDK.

Represents a Firebase app, while holding the configuration and state common to all Firebase APIs.

Constructs a new App using the provided name and options.

`name` — Name of the application.

`options` — A dictionary of configuration options.

## Tenant mgt

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/tenant_mgt.py`

**`auth_for_tenant`**

Gets an Auth Client instance scoped to the given tenant ID.

`tenant_id` — A tenant ID string.

**`get_tenant`**

Gets the tenant corresponding to the given `tenant_id`.

**`create_tenant`**

Creates a new tenant from the given options.

`Args` — only letters, digits and hyphens. Length must be between 4 and 20.

`allow_password_sign_up` — A boolean indicating whether to enable or disable the email sign-in provider (optional).

`enable_email_link_sign_in` — A boolean indicating whether to enable or disable email link sign-in (optional). Disabling this makes the password required for email sign-in.

**`update_tenant`**

Updates an existing tenant with the given options.

`tenant_id` — ID of the tenant to update.

`display_name` — Updated display name string for the tenant (optional).

`allow_password_sign_up` — A boolean indicating whether to enable or disable the email sign-in provider.

`enable_email_link_sign_in` — A boolean indicating whether to enable or disable email link sign-in. Disabling this makes the password required for email sign-in.

`Tenant` — The updated tenant object.

**`list_tenants`**

Retrieves a page of tenants from a Firebase project.

The `page_token` argument governs the starting point of the page. The `max_results` argument governs the maximum number of tenants that may be included in the returned page. This function never returns None. If there are no user accounts in the Firebase project, this returns an empty page.

`ListTenantsPage` — A page of tenants.

**`Tenant`**

Represents a tenant in a multi-tenant application.

Before multi-tenancy can be used in a Google Cloud Identity Platform project, tenants must be enabled in that project via the Cloud Console UI. A Tenant instance provides information such as the display name, tenant identifier and email authentication configuration.

**`ListTenantsPage`**

Represents a page of tenants fetched from a Firebase project.

Provides methods for traversing tenants included in this page, as well as retrieving subsequent pages of tenants. The iterator returned by `iterate_all()` can be used to iterate through all tenants in the Firebase project starting from this page.

**`ListTenantsPage.tenants`**

A list of `ExportedUserRecord` instances available in this page.

**`ListTenantsPage.has_next_page`**

A boolean indicating whether more pages are available.

**`ListTenantsPage.iterate_all`**

Retrieves an iterator for tenants.

Returned iterator will iterate through all the tenants in the Firebase project starting from this page. The iterator will never buffer more than one page of tenants in memory at a time.

`iterator` — An iterator of Tenant instances.

## Auth client

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/_auth_client.py`

**`Client`**

Firebase Authentication client scoped to a specific tenant.

**`Client.tenant_id`**

Tenant ID associated with this client.

**`Client.verify_id_token`**

Accepts a signed token string, verifies that it is current, was issued to this project, and that it was correctly signed by Google.

`clock_skew_seconds` — The number of seconds to tolerate when checking the token. Must be between 0-60. Defaults to 0.

**`Client.get_users`**

`Args` — to indicate which user records should be returned. Must have &lt;= 100 entries.

**`Client.create_user`**

`UserRecord` — A UserRecord instance for the newly created user.

**`Client.update_user`**

`custom_claims` — A dictionary or a JSON string contining the custom claims to be set on the user account (optional). To remove all custom claims, pass `auth.DELETE_ATTRIBUTE`.

`eg` — 'google.com', 'password', etc.

`UserRecord` — An updated UserRecord instance for the user.

**`Client.import_users`**

At most 1000 users can be imported at a time. This operation is optimized for bulk imports and ignores checks on identifier uniqueness, which could result in duplications. The `hash_alg` parameter must be specified when importing users with passwords. Refer to the `UserImportHash` class for supported hash algorithms.

**`Client.get_oidc_provider_config`**

`SAMLProviderConfig` — An OIDC provider config instance.

**`Client.update_oidc_provider_config`**

`display_name` — The user-friendly display name to the current configuration (optional). Pass `auth.DELETE_ATTRIBUTE` to delete the current display name.

## User mgt

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/_user_mgt.py`

**`UserMetadata`**

Contains additional metadata associated with a user account.

**`UserMetadata.creation_timestamp`**

Creation timestamp in milliseconds since the epoch.

`integer` — The user creation timestamp in milliseconds since the epoch.

**`UserMetadata.last_sign_in_timestamp`**

Last sign in timestamp in milliseconds since the epoch.

`integer` — The last sign in timestamp in milliseconds since the epoch.

**`UserMetadata.last_refresh_timestamp`**

The time at which the user was last active (ID token refreshed).

`integer` — Milliseconds since epoch timestamp, or `None` if the user was never active.

**`UserInfo`**

A collection of standard profile information for a user.

Used to expose profile information returned by an identity provider.

**`UserInfo.uid`**

Returns the user ID of this user.

**`UserInfo.display_name`**

Returns the display name of this user.

**`UserInfo.email`**

Returns the email address associated with this user.

**`UserInfo.phone_number`**

Returns the phone number associated with this user.

**`UserInfo.photo_url`**

Returns the photo URL of this user.

**`UserInfo.provider_id`**

Returns the ID of the identity provider.

This can be a short domain name (e.g. google.com), or the identity of an OpenID identity provider.

**`UserRecord`**

Contains metadata associated with a Firebase user account.

**`UserRecord.uid`**

`string` — A user ID string. This value is never None or empty.

**`UserRecord.display_name`**

`string` — A display name string or None.

**`UserRecord.email`**

`string` — An email address string or None.

**`UserRecord.phone_number`**

`string` — A phone number string or None.

**`UserRecord.photo_url`**

`string` — A URL string or None.

**`UserRecord.provider_id`**

Returns the provider ID of this user.

`string` — A constant provider ID value.

**`UserRecord.email_verified`**

Returns whether the email address of this user has been verified.

`bool` — True if the email has been verified, and False otherwise.

**`UserRecord.disabled`**

Returns whether this user account is disabled.

`bool` — True if the user account is disabled, and False otherwise.

**`UserRecord.tokens_valid_after_timestamp`**

Returns the time, in milliseconds since the epoch, before which tokens are invalid.

`Note` — this is truncated to 1 second accuracy.

`Returns` — All tokens issued before that time are considered revoked.

**`UserRecord.user_metadata`**

Returns additional metadata associated with this user.

`UserMetadata` — A UserMetadata instance. Does not return None.

**`UserRecord.provider_data`**

Returns a list of UserInfo instances.

Each object represents an identity from an identity provider that is linked to this user.

`list` — A list of UserInfo objects, which may be empty.

**`UserRecord.custom_claims`**

Returns any custom claims set on this user account.

`dict` — A dictionary of claims or None.

**`UserRecord.tenant_id`**

Returns the tenant ID of this user.

`string` — A tenant ID string or None.

**`ExportedUserRecord`**

Contains metadata associated with a user including password hash and salt.

**`ExportedUserRecord.password_hash`**

The user's password hash as a base64-encoded string.

If the Firebase Auth hashing algorithm (SCRYPT) was used to create the user account, this is the base64-encoded password hash of the user. If a different hashing algorithm was used to create this user, as is typical when migrating from another Auth system, this is an empty string. If no password is set, or if the service account doesn't have permission to read the password, then this is `None`.

**`ExportedUserRecord.password_salt`**

The user's password salt as a base64-encoded string.

If the Firebase Auth hashing algorithm (SCRYPT) was used to create the user account, this is the base64-encoded password salt of the user. If a different hashing algorithm was used to create this user, as is typical when migrating from another Auth system, this is an empty string. If no password is set, or if the service account doesn't have permission to read the password, then this is `None`.

**`GetUsersResult`**

Represents the result of the `auth.get_users()` API.

**`GetUsersResult.users`**

Set of `UserRecord` instances, corresponding to the set of users that were requested. Only users that were found are listed here. The result set is unordered.

**`GetUsersResult.not_found`**

Set of `UserIdentifier` instances that were requested, but not found.

**`ListUsersPage`**

Represents a page of user records exported from a Firebase project.

Provides methods for traversing the user accounts included in this page, as well as retrieving subsequent pages of users. The iterator returned by `iterate_all()` can be used to iterate through all users in the Firebase project starting from this page.

**`ListUsersPage.iterate_all`**

Retrieves an iterator for user accounts.

Returned iterator will iterate through all the user accounts in the Firebase project starting from this page. The iterator will never buffer more than one page of users in memory at a time.

`iterator` — An iterator of ExportedUserRecord instances.

**`DeleteUsersResult`**

Represents the result of the `auth.delete_users()` API.

`total` — Total integer number of deletion attempts.

**`DeleteUsersResult.success_count`**

Returns the number of users that were deleted successfully (possibly zero).

Users that did not exist prior to calling `delete_users()` are considered to be successfully deleted.

**`DeleteUsersResult.failure_count`**

Returns the number of users that failed to be deleted (possibly zero).

**`DeleteUsersResult.errors`**

A list of `auth.ErrorInfo` instances describing the errors that were encountered during the deletion. Length of this list is equal to `failure_count`.

**`BatchDeleteAccountsResponse`**

Represents the results of a `delete_users()` call.

Constructs a `BatchDeleteAccountsResponse` instance, corresponding to the JSON representing the `BatchDeleteAccountsResponse` proto.

`Args` — `ErrorInfo` instance as returned by the server. `None` implies an empty list.

**`ProviderUserInfo`**

Contains metadata regarding how a user is known by a particular identity provider.

**`ActionCodeSettings`**

Contains required continue/state URL with optional Android and iOS settings. Used when invoking the email action link generation APIs.

**`encode_action_code_settings`**

Validates the provided action code settings for email link generation and populates the REST api parameters.

settings - `ActionCodeSettings` object provided to be encoded returns - dict of parameters to be passed for link gereration.

**`UserManager`**

Provides methods for interacting with the Google Identity Toolkit.

**`UserManager.get_user`**

Gets the user data corresponding to the provided key.

**`UserManager.get_users`**

Looks up multiple users by their identifiers (uid, email, etc.)

`Args` — to be looked up. Must have &lt;= 100 entries.

`Returns` — `UserInfo` responses from the server.

**`UserManager.list_users`**

Retrieves a batch of users.

**`UserManager.import_users`**

Imports the given list of users to Firebase Auth.

**`UserManager.generate_email_action_link`**

Fetches the email action links for types

`email` — Email of the user for which the action is performed

`link_url` — action url to be emailed to the user

## Messaging utils

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/_messaging_utils.py`

**`Notification`**

A notification that can be included in a message.

`title` — Title of the notification (optional).

`body` — Body of the notification (optional).

`image` — Image url of the notification (optional)

**`AndroidConfig`**

Android-specific options that can be included in a message.

`Args` — group of messages that can be collapsed, so that only the last message is sent when delivery can be resumed. A maximum of 4 different collapse keys may be active at a given time.

`priority` — Priority of the message (optional). Must be one of `high` or `normal`.

`ttl` — The time-to-live duration of the message (optional). This can be specified as a numeric seconds value or a `datetime.timedelta` instance.

`restricted_package_name` — The package name of the application where the registration tokens must match in order to receive the message (optional).

`data` — A dictionary of data fields (optional). All keys and values in the dictionary must be strings. When specified, overrides any data fields set via `Message.data`.

`notification` — A `messaging.AndroidNotification` to be included in the message (optional).

`fcm_options` — A `messaging.AndroidFCMOptions` to be included in the message (optional).

`direct_boot_ok` — A boolean indicating whether messages will be allowed to be delivered to the app while the device is in direct boot mode (optional).

`bandwidth_constrained_ok` — A boolean indicating whether messages will be allowed to be delivered to the app while the device is on a bandwidth constrained network (optional).

`restricted_satellite_ok` — A boolean indicating whether messages will be allowed to be delivered to the app while the device is on a restricted satellite network (optional).

**`AndroidNotification`**

`body` — Body of the notification (optional). If specified, overrides the body set via `messaging.Notification`.

`icon` — Icon of the notification (optional).

`color` — Color of the notification icon expressed in `#rrggbb` form (optional).

`sound` — Sound to be played when the device receives the notification (optional). This is usually the file name of the sound resource.

`tag` — Tag of the notification (optional). This is an identifier used to replace existing notifications in the notification drawer. If not specified, each request creates a new notification.

`click_action` — The action associated with a user click on the notification (optional). If specified, an activity with a matching intent filter is launched when a user clicks on the notification.

`body_loc_key` — Key of the body string in the app's string resources to use to localize the body text (optional).

`body_loc_args` — A list of resource keys that will be used in place of the format specifiers in `body_loc_key` (optional).

`title_loc_key` — Key of the title string in the app's string resources to use to localize the title text (optional).

`title_loc_args` — A list of resource keys that will be used in place of the format specifiers in `title_loc_key` (optional).

`channel_id` — channel_id of the notification (optional).

`ticker` — Sets the `ticker` text, which is sent to accessibility services. Prior to API level 21 (Lollipop), sets the text that is displayed in the status bar when the notification first arrives (optional).

`sticky` — When set to `False` or unset, the notification is automatically dismissed when the user clicks it in the panel. When set to `True`, the notification persists even when the user clicks it (optional).

`event_timestamp` — For notifications that inform users about events with an absolute time reference, sets the time that the event in the notification occurred as a `datetime.datetime` instance. If the `datetime.datetime` instance is naive, it defaults to be in the UTC timezone. Notifications in the panel are sorted by this time (optional).

`priority` — Sets the relative priority for this notification. Low-priority notifications may be hidden from the user in certain situations. Note this priority differs from `AndroidMessagePriority`. This priority is processed by the client after the message has been delivered. Whereas `AndroidMessagePriority` is an FCM concept that controls when the message is delivered (optional). Must be one of `default`, `min`, `low`, `high`, `max` or `normal`.

`vibrate_timings_millis` — Sets the vibration pattern to use. Pass in an array of milliseconds to turn the vibrator on or off. The first value indicates the duration to wait before turning the vibrator on. The next value indicates the duration to keep the vibrator on. Subsequent values alternate between duration to turn the vibrator off and to turn the vibrator on. If `vibrate_timings` is set and `default_vibrate_timings` is set to `True`, the default value is used instead of the user-specified `vibrate_timings`.

`default_vibrate_timings` — If set to `True`, use the Android framework's default vibrate pattern for the notification (optional). Default values are specified in `config.xml`

`https` — If `default_vibrate_timings` is set to `True` and `vibrate_timings` is also set, the default value is used instead of the user-specified `vibrate_timings`.

`default_sound` — If set to `True`, use the Android framework's default sound for the notification (optional). Default values are specified in `config.xml`

`light_settings` — Settings to control the notification's LED blinking rate and color if LED is available on the device. The total blinking time is controlled by the OS (optional).

`default_light_settings` — If set to `True`, use the Android framework's default LED light settings for the notification. Default values are specified in `config.xml`

`https` — If `default_light_settings` is set to `True` and `light_settings` is also set, the user-specified `light_settings` is used instead of the default value.

`visibility` — Sets the visibility of the notification. Must be either `private`, `public`, or `secret`. If unspecified, it remains undefined in the Admin SDK, and defers to the FCM backend's default mapping.

`notification_count` — Sets the number of items this notification represents. May be displayed as a badge count for Launchers that support badging. See `NotificationBadge`

`https` — useful if you're using just one notification to represent multiple new messages but you want the count here to represent the number of total new messages. If zero or unspecified, systems that support badging use the default, which is to increment a number displayed on the long-press menu each time a new notification arrives.

`proxy` — Sets if the notification may be proxied. Must be one of `allow`, `deny`, or `if_priority_lowered`. If unspecified, it remains undefined in the Admin SDK, and defers to the FCM backend's default mapping.

**`LightSettings`**

Represents settings to control notification LED that can be included in a `messaging.AndroidNotification`.

`color` — Sets the color of the LED in `#rrggbb` or `#rrggbbaa` format.

`light_on_duration_millis` — Along with `light_off_duration`, defines the blink rate of LED flashes.

`light_off_duration_millis` — Along with `light_on_duration`, defines the blink rate of LED flashes.

**`AndroidFCMOptions`**

Options for features provided by the FCM SDK for Android.

**`WebpushConfig`**

Webpush-specific options that can be included in a message.

`notification` — A `messaging.WebpushNotification` to be included in the message (optional).

`fcm_options` — A `messaging.WebpushFCMOptions` instance to be included in the message (optional).

**`WebpushNotificationAction`**

An action available to the users when the notification is presented.

`icon` — Icon URL for the action (optional).

**`WebpushNotification`**

Refer to the `Notification Reference`_ for more information.

`icon` — Icon URL of the notification (optional).

`actions` — A list of `messaging.WebpushNotificationAction` instances (optional).

`badge` — URL of the image used to represent the notification when there is not enough space to display the notification itself (optional).

`data` — Any arbitrary JSON data that should be associated with the notification (optional).

`direction` — The direction in which to display the notification (optional). Must be either 'auto', 'ltr' or 'rtl'.

`image` — The URL of an image to be displayed in the notification (optional).

`renotify` — A boolean indicating whether the user should be notified after a new notification replaces an old one (optional).

`require_interaction` — A boolean indicating whether a notification should remain active until the user clicks or dismisses it, rather than closing automatically (optional).

`silent` — `True` to indicate that the notification should be silent (optional).

`tag` — An identifying tag on the notification (optional).

`timestamp_millis` — A timestamp value in milliseconds on the notification (optional).

`vibrate` — A vibration pattern for the device's vibration hardware to emit when the notification fires (optional). The pattern is specified as an integer array.

`custom_data` — A dict of custom key-value pairs to be included in the notification (optional)

**`WebpushFCMOptions`**

Options for features provided by the FCM SDK for Web.

**`APNSConfig`**

APNS-specific options that can be included in a message.

Refer to `APNS Documentation`_ for more information.

`headers` — A dictionary of headers (optional).

`payload` — A `messaging.APNSPayload` to be included in the message (optional).

`fcm_options` — A `messaging.APNSFCMOptions` instance to be included in the message (optional).

`live_activity_token` — A live activity token string (optional).

**`APNSPayload`**

Payload of an APNS message.

`Args` — kwargs: Arbitrary keyword arguments to be included as custom fields in the payload (optional).

**`Aps`**

Aps dictionary to be included in an APNS payload.

`alert` — A string or a `messaging.ApsAlert` instance (optional).

`badge` — A number representing the badge to be displayed with the message (optional).

`sound` — Name of the sound file to be played with the message or a `messaging.CriticalSound` instance (optional).

`content_available` — A boolean indicating whether to configure a background update notification (optional).

`category` — String identifier representing the message type (optional).

`thread_id` — An app-specific string identifier for grouping messages (optional).

`mutable_content` — A boolean indicating whether to support mutating notifications at the client using app extensions (optional).

`custom_data` — A dict of custom key-value pairs to be included in the Aps dictionary (optional).

**`CriticalSound`**

Critical alert sound configuration that can be included in `messaging.Aps`.

`Args` — folder of your app's container directory. Specify the string `default` to play the system sound.

`critical` — Set to `True` to set the critical alert flag on the sound configuration (optional).

`volume` — The volume for the critical alert's sound. Must be a value between 0.0 (silent) and 1.0 (full volume) (optional).

**`ApsAlert`**

An alert that can be included in `messaging.Aps`.

`subtitle` — Subtitle of the alert (optional).

`body` — Body of the alert (optional). If specified, overrides the body set via `messaging.Notification`.

`loc_key` — Key of the body string in the app's string resources to use to localize the body text (optional).

`loc_args` — A list of resource keys that will be used in place of the format specifiers in `loc_key` (optional).

`action_loc_key` — Key of the text in the app's string resources to use to localize the action button text (optional).

`launch_image` — Image for the notification action (optional).

`custom_data` — A dict of custom key-value pairs to be included in the ApsAlert dictionary (optional)

**`APNSFCMOptions`**

Options for features provided by the FCM SDK for iOS.

`image` — contains the URL of an image that is going to be displayed in a notification (optional).

**`FCMOptions`**

Options for features provided by SDK.

`analytics_label` — contains additional options to use across all platforms (optional).

**`ThirdPartyAuthError`**

APNs certificate or web push auth key was invalid or missing.

**`QuotaExceededError`**

Sending limit exceeded for the message target.

**`SenderIdMismatchError`**

The authenticated sender ID is different from the sender ID for the registration token.

**`UnregisteredError`**

App instance was unregistered from FCM.

This usually means that the registration token or installation ID (FID) used is no longer valid and a new one must be used.

## Token gen

[Source · firebase-admin 7.8.0](https://pypi.org/project/firebase-admin/7.8.0/)

Module file · `firebase_admin/_token_gen.py`

**`TokenGenerator`**

Generates custom tokens and session cookies.

**`TokenGenerator.signing_provider`**

Initializes and returns the SigningProvider instance to be used.

**`TokenGenerator.create_session_cookie`**

Creates a session cookie from the provided ID token.

**`CertificateFetchRequest`**

A google-auth transport that supports HTTP cache-control.

Also injects a timeout to each outgoing HTTP request.

**`TokenVerifier`**

Verifies ID tokens and session cookies.

**`TokenSignError`**

Unexpected error while signing a Firebase custom token.

**`CertificateFetchError`**

Failed to fetch some public key certificates required to verify a token.

**`ExpiredIdTokenError`**

The provided ID token is expired.

**`RevokedIdTokenError`**

The provided ID token has been revoked.

**`InvalidSessionCookieError`**

The provided string is not a valid Firebase session cookie.

**`ExpiredSessionCookieError`**

The provided session cookie is expired.

**`RevokedSessionCookieError`**

The provided session cookie has been revoked.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- firebase-admin 7.8.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
