# Caddy Cheat Sheet

Match request paths, serve a static page and verify headers on a loopback web server.

## Caddy commands

Use Caddy v2 with a Caddyfile. The admin API is assumed to be reachable only from localhost. Direct API changes can diverge from file-based configuration. Choose one authoritative configuration workflow.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://caddyserver.com/docs/command-line) · 30 commands

### Build and validate

**Check** · Print the installed build version.

```bash
caddy version
```

**Check** · Inspect module versions when debugging build differences.

```bash
caddy list-modules --versions
```

**Check** · List subcommands.

```bash
caddy help
```

**Check** · Review reload options.

```bash
caddy help reload
```

**Check** · Inspect dependencies embedded in the binary.

```bash
caddy build-info
```

**Check** · Check available modules.

```bash
caddy list-modules
```

**Check** · Map modules to package paths.

```bash
caddy list-modules --packages
```

**Check** · Show formatting differences without rewriting the file.

```bash
caddy fmt --diff Caddyfile
```

**Change** · Apply formatting after a version control checkpoint.

```bash
caddy fmt --overwrite Caddyfile
```

**Check** · Read the translated JSON in a private terminal.

```bash
caddy adapt --config Caddyfile --adapter caddyfile --pretty
```

**Check** · Provision configuration for validation without starting the server.

```bash
caddy validate --config Caddyfile --adapter caddyfile
```

**Check** · Validate a native JSON configuration.

```bash
caddy validate --config config.json
```

### Run and manage

**Change** · Run in the foreground for local diagnostics.

```bash
caddy run --config Caddyfile --adapter caddyfile
```

**Change** · Start a background lab instance as an alternative.

```bash
caddy start --config Caddyfile
```

**Change** · Submit a new configuration to the running instance.

```bash
caddy reload --config Caddyfile --adapter caddyfile
```

**Change** · Gracefully stop the instance on the default admin address.

```bash
caddy stop
```

**Change** · Serve only a reviewed public directory.

```bash
caddy file-server --root ./public --listen 127.0.0.1:8080
```

**Change** · Try a local reverse proxy on a separate port.

```bash
caddy reverse-proxy --from http://127.0.0.1:8081 --to http://127.0.0.1:8080
```

**Check** · Review a packaged service.

```bash
systemctl status caddy --no-pager
```

**Check** · Check configuration location and service identity.

```bash
systemctl cat caddy
```

**Change** · Reload the service-managed configuration.

```bash
sudo systemctl reload caddy
```

**Check** · Review recent runtime errors.

```bash
journalctl -u caddy -n 80 --no-pager
```

### Admin API and HTTP checks

**Check** · Review active HTTP servers privately.

```bash
curl -fsS http://127.0.0.1:2019/config/apps/http/servers/
```

**Change** · Save the active configuration to a protected file.

```bash
curl -fsS http://127.0.0.1:2019/config/ -o lab-backup.json
```

**Check** · List server keys from the backup.

```bash
jq '.apps.http.servers | keys' lab-backup.json
```

**Change** · Replace active configuration with validated JSON.

```bash
curl -fsS -H 'Content-Type: application/json' --data-binary @config.json http://127.0.0.1:2019/load
```

**Check** · Verify the local file server.

```bash
curl -sSI http://127.0.0.1:8080/
```

**Check** · Compare proxy response headers.

```bash
curl -sSI http://127.0.0.1:8081/
```

**Check** · Inspect available process metrics on supported builds.

```bash
curl -fsS http://127.0.0.1:2019/metrics
```

**Check** · Validate local HTTPS using the configured trust store.

```bash
curl -sSI --resolve app.example.test:443:127.0.0.1 https://app.example.test/
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `handle` | Mutually exclusive route |
| `respond` | Static HTTP response |
| `root` | Document directory |
| `file_server` | Serve files from disk |

## Before you start

Caddy 2 and curl. Run from the starter folder. This site explicitly uses HTTP on loopback for local testing.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `public/index.html`

```html
<!doctype html>
<title>Preview</title>
<h1>Preview ready</h1>
```

### `Caddyfile`

```caddyfile
http://127.0.0.1:8084 {
    header X-Preview "notes"
    handle /health {
        respond "ok" 200
    }
    handle {
        root * ./public
        file_server
    }
}
```

## Inspect the adapted configuration

```bash
caddy adapt --config Caddyfile --pretty
caddy validate --config Caddyfile
caddy run --config Caddyfile
```

The adapter displays the JSON routes. Validation also provisions modules to catch configuration problems. Keep the final command running.

## Test each route

```bash
curl -i http://127.0.0.1:8084/health
curl -i http://127.0.0.1:8084/
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8084/missing
```

The first two responses carry the preview header. The fallback serves index.html at the root and reports 404 for missing files. Stop Caddy with Ctrl+C.

## Troubleshooting

**Health path returns 404** — The exact path matcher distinguishes /health from /health/.

**Wrong document root** — Check the process working directory and confirm public/index.html is readable.

## Further reading

[Caddy documentation](https://caddyserver.com/docs/caddyfile/directives/respond)


## Practice lab

### A fallback hides a missing API route

Use separate handlers for API traffic and static content. Request a valid asset, an absent API route and an unknown page. Check the content type as well as the status. HTML returned for an API request usually points to the fallback branch.

## Caddy HTTP module settings

The following field descriptions come from the Go modules behind Caddy’s native configuration. Use the Caddyfile adapter to see how your directives map to those modules.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## App · Autohttps · Matchers

### App

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/app.go)

`HTTPPort` — HTTPPort specifies the port to use for HTTP (as opposed to HTTPS), which is used when setting up HTTP-&gt;HTTPS redirects or ACME HTTP challenge solvers. Default: 80.

`HTTPSPort` — HTTPSPort specifies the port to use for HTTPS, which is used when solving the ACME TLS-ALPN challenges, or whenever HTTPS is needed but no specific port number is given. Default: 443.

`GracePeriod` — GracePeriod is how long to wait for active connections when shutting down the servers. During the grace period, no new connections are accepted, idle connections are closed, and active connections will be given the full length of time to become idle and close. Once the grace period is over, connections will be forcefully closed. If zero, the grace period is eternal. Default: 0.

`Servers` — Servers is the list of servers, keyed by arbitrary names chosen at your discretion for your own convenience; the keys do not affect functionality.

`Metrics` — If set, metrics observations will be enabled. This setting is EXPERIMENTAL and subject to change.

`stopped` — stopped indicates whether the app has stopped It can only happen if it has started successfully in the first place. Otherwise, Cleanup will call Stop to clean up resources.

`allCertDomains` — used temporarily between phases 1 and 2 of auto HTTPS

CaddyModule returns the Caddy module information.

Provision sets up the app.

provision TLS and events apps

`err` — this provisions the matchers for each route, and prepares auto HTTP-&gt;HTTPS redirects, and is required before we provision each server

only enable access logs if configured

if no protocols configured explicitly, enable all except h2c

`for` — set up the trusted proxies source

set the default client IP header to read from

precompute underscore and dot header allowlist rules

`for` — process each listener address

set up each listener modifier

putting the tls placeholder wrapper first is nonsensical because that is the default, implicit setting: without it, all wrappers will go after the TLS listener anyway

if any wrappers were configured but the TLS placeholder wrapper is absent, prepend it so all defined wrappers come after the TLS handshake; this simplifies logic when starting the server, since we can simply assume the TLS placeholder will always be there

set up each packet conn modifier

`for` — if any wrappers were configured, they come before the QUIC handshake; unlike TLS above, there is no QUIC placeholder

`primaryRoute` — pre-compile the primary handler chain, and be sure to wrap it in our route handler so that important security checks are done, etc.

pre-compile the error handler chain

`for` — provision the named routes (they get compiled at runtime)

`err` — prepare the TLS connection policies

if there is no idle timeout, set a sane default; users have complained before that aggressive CDNs leave connections open until the server closes them, so if we don't close them it leads to resource exhaustion

Validate ensures the app's configuration is valid.

`for` — each server must use distinct listener addresses

`for` — check that every address in the port range is unique to this server; we do not use &lt;= here because PortRangeSize() adds 1 to EndPort for us

logger names must not have ports

`for` — the TLSConfig was already provisioned, so... manually remove it

### Autohttps

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/autohttps.go)

**`AutoHTTPSConfig`**

AutoHTTPSConfig is used to disable automatic HTTPS or certain aspects of it for a specific server. HTTPS is enabled automatically and by default when qualifying hostnames are available from the config.

`Disabled` — If true, automatic HTTPS will be entirely disabled, including certificate management and redirects.

`DisableRedir` — If true, only automatic HTTP-&gt;HTTPS redirects will be disabled, but other auto-HTTPS features will remain enabled.

`DisableCerts` — If true, automatic certificate management will be disabled, but other auto-HTTPS features will remain enabled.

`Skip` — Hosts/domain names listed here will not be included in automatic HTTPS (they will not have certificates loaded nor redirects applied).

`SkipCerts` — Hosts/domain names listed here will still be enabled for automatic HTTPS (unless in the Skip list), except that certificates will not be provisioned and managed for these names.

`IgnoreLoadedCerts` — By default, automatic HTTPS will obtain and renew certificates for qualifying hostnames. However, if a certificate with a matching SAN is already loaded into the cache, certificate management will not be enabled. To force automated certificate management regardless of loaded certificates, set this to true.

automaticHTTPSPhase1 provisions all route matchers, determines which domain names found in the routes qualify for automatic HTTPS, and sets up HTTP-&gt;HTTPS redirects. This phase must occur at the beginning of provisioning, because it may add routes and even servers to the app, which still need to be set up with the rest of them during provisioning.

`uniqueDomainsForCerts` — this map acts as a set to store the domain names for which we will manage certificates automatically

the log configuration for an HTTPS enabled server

`srvNames` — Sort server names to ensure deterministic iteration. This prevents race conditions where the order of server processing could affect which server gets assigned the HTTP-&gt;HTTPS redirect listener.

as a prerequisite, provision route matchers; this is required for all routes on all servers, and must be done before we attempt to do phase 1 of auto HTTPS, since we have to access the decoded host matchers the handlers will be provisioned later

prepare for automatic HTTPS

skip if all listeners use the HTTP port

if all listeners are on the HTTPS port, make sure there is at least one TLS connection policy; it should be obvious that they want to use TLS without needing to specify one empty policy to enable it

`serverDomainSet` — find all qualifying domain names (deduplicated) in this server (this is where we need the provisioned, decoded request matchers)

`echDomains` — build the list of domains that could be used with ECH (if enabled) so the TLS app can know to publish ECH configs for them

nothing more to do here if there are no domains that qualify for automatic HTTPS and there are no explicit TLS connection policies: if there is at least one domain but no TLS conn policy (F&&T), we'll add one below; if there are no domains but at least one TLS conn policy (meaning TLS is enabled) (T&&F), it could be a catch-all with on-demand TLS -- and in that case we would still need HTTP-&gt;HTTPS redirects, which we set up below; hence these two conditions

### Matchers

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/matchers.go)

`MatchHost` — MatchHost matches requests by the Host value (case-insensitive). When used in a top-level HTTP route, qualifying domain names may trigger automatic HTTPS, which automatically provisions and renews certificates for you. Before doing this, you should ensure that DNS records for these domains are properly configured, especially A/AAAA pointed at your server. Automatic HTTPS can be customized or disabled. Wildcards (`*`) may be used to represent exactly one label of the hostname, in accordance with RFC 1034 (because host matchers are also used for automatic HTTPS which influences TLS certificates). Thus, a host of `*` matches hosts like `localhost` or `internal` but not `example.com`. To catch all hosts, omit the host matcher entirely. The wildcard can be useful for matching all subdomains, for example: `*.example.com` matches `foo.example.com` but not `foo.bar.example.com`. Duplicate entries will return an error.

`MatchMethod` — MatchMethod matches requests by the method.

`MatchQuery` — MatchQuery matches requests by the URI's query string. It takes a JSON object keyed by the query keys, with an array of string values to match for that key. Query key matches are exact, but wildcards may be used for value matches. Both keys and values may be placeholders. An example of the structure to match `?key=value&topic=api&query=something` is: ``json { "key": ["value"], "topic": ["api"], "query": ["*"] } `` Invalid query strings, including those with bad escapings or illegal characters like semicolons, will fail to parse and thus fail to match. NOTE: Notice that query string values are arrays, not singular values. This is because repeated keys are valid in query strings, and each one may have a different value. This matcher will match for a key if any one of its configured values is assigned in the query string. Backend applications relying on query strings MUST take into consideration that query string values are arrays and can have multiple values.

`MatchHeader` — MatchHeader matches requests by header fields. The key is the field name and the array is the list of field values. It performs fast, exact string comparisons of the field values. Fast prefix, suffix, and substring matches can also be done by suffixing, prefixing, or surrounding the value with the wildcard `*` character, respectively. If a list is null, the header must not exist. If the list is empty, the field must simply exist, regardless of its value. NOTE: Notice that header values are arrays, not singular values. This is because repeated fields are valid in headers, and each one may have a different value. This matcher will match for a field if any one of its configured values matches in the header. Backend applications relying on headers MUST take into consideration that header field values are arrays and can have multiple values.

`MatchProtocol` — MatchProtocol matches requests by protocol. Recognized values are "http", "https", and "grpc" for broad protocol matches, or specific HTTP versions can be specified like so: "http/1", "http/1.1", "http/2", "http/3", or minimum versions: "http/2+", etc.

`MatchTLS` — MatchTLS matches HTTP requests based on the underlying TLS connection state. If this matcher is specified but the request did not come over TLS, it will never match. If this matcher is specified but is empty and the request did come in over TLS, it will always match.

## Routes · Server · Staticresp

### Routes

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/routes.go)

**`Route`**

Route consists of a set of rules for matching HTTP requests, a list of handlers to execute, and optional flow control parameters which customize the handling of HTTP requests in a highly flexible and performant manner.

`Group` — Group is an optional name for a group to which this route belongs. Grouping a route makes it mutually exclusive with others in its group; if a route belongs to a group, only the first matching route in that group will be executed.

`MatcherSetsRaw` — The matcher sets which will be used to qualify this route for a request (essentially the "if" statement of this route). Each matcher set is OR'ed, but matchers within a set are AND'ed together.

`Terminal` — If true, no more routes will be executed after this one.

Empty returns true if the route has all zero/default values.

Provision sets up both the matchers and handlers in the route.

ProvisionMatchers sets up all the matchers by loading the matcher modules. Only call this method directly if you need to set up matchers and handlers separately without having to provision a second time; otherwise use Provision instead.

ProvisionHandlers sets up all the handlers by loading the handler modules. Only call this method directly if you need to set up matchers and handlers separately without having to provision a second time; otherwise use Provision instead.

Store metrics info for route-level instrumentation (applied once per route in wrapRoute, instead of per-handler which was redundant).

Make ProvisionHandlers idempotent by clearing the middleware field

`for` — pre-compile the middleware handler chain

Compile prepares a middleware chain from the route list. This should only be done once during the request, just before the middleware chain is executed.

**`RouteList`**

RouteList is a list of server routes that can create a middleware chain.

Provision sets up both the matchers and handlers in the routes.

Compile prepares a middleware chain from the route list. This should only be done either once during provisioning for top-level routes, or on each request just before the middleware chain is executed for subroutes.

wrapRoute wraps route with a middleware and handler so that it can be chained in and defer evaluation of its matchers to request-time. Like wrapMiddleware, it is vital that this wrapping takes place in its own stack frame so as to not overwrite the reference to the intended route by looping and changing the reference each time.

if route is part of a group, ensure only the first matching route in the group is applied

this group has already been satisfied by a matching route; skip without running matchers

route must match at least one of the matcher sets

allow matchers the opportunity to short circuit the request and trigger the error handling chain

call the next handler, and skip this one, since the matcher didn't match

this matching route satisfies the group

make terminal routes terminate

`for` — compile this route's handler stack

Apply metrics instrumentation once for the entire route, rather than wrapping each individual handler. This avoids redundant metrics collection that caused significant CPU overhead (see issue #4644).

### Server

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/server.go)

Server describes an HTTP server.

`Listen` — Socket addresses to which to bind listeners. Accepts network addresses that may include port ranges. Listener addresses must be unique; they cannot be repeated across all defined servers.

`ListenerWrappersRaw` — A list of listener wrapper modules, which can modify the behavior of the base listener. They are applied in the given order.

`PacketConnWrappersRaw` — A list of packet conn wrapper modules, which can modify the behavior of the base packet conn. They are applied in the given order.

`ReadTimeout` — How long to allow a read from a client's upload. Setting this to a short, non-zero value can mitigate slowloris attacks, but may also affect legitimately slow clients.

`ReadHeaderTimeout` — ReadHeaderTimeout is like ReadTimeout but for request headers. Default is 1 minute.

`ReadIdleTimeout` — How long to allow a read from a client's upload to stall before aborting the connection, reset on every successful read. Unlike ReadTimeout, which bounds the whole transfer with a single deadline, this only fires if the connection actually stalls, so it mitigates slowloris-style attacks without penalizing large uploads from legitimately slow clients. Combine with ReadTimeout for a hard ceiling on top. Default is 1 minute. A negative value disables it, for instance behind a proxy that already buffers request bodies.

`ReadMinRate` — ReadMinRate, if set, requires the client to sustain at least this many bytes/second, averaged from the start of the request body read, or the connection is aborted. Unlike ReadIdleTimeout alone, this also catches a trickle that sends just enough to never go idle, but never accumulates real throughput (a "MinRate" in Apache mod_reqtimeout terms). If zero, no rate is enforced and ReadIdleTimeout resets to a flat window on every read instead.

`WriteTimeout` — WriteTimeout is how long to allow a write to a client. Note that setting this to a small value when serving large files may negatively affect legitimately slow clients.

`WriteIdleTimeout` — How long to allow a write to a client to stall before aborting the connection, reset on every successful write, the same way ReadIdleTimeout works for reads. A handler that streams a large response, or pauses between writes (e.g. SSE), is unaffected as long as each individual write keeps making progress. Combine with WriteTimeout for a hard ceiling on top. Default is 1 minute. A negative value disables it, for instance behind a proxy that already times out slow clients.

`WriteMinRate` — WriteMinRate is like ReadMinRate, but for writes to the client.

`MaxWriteChunk` — MaxWriteChunk bounds how many bytes a single underlying write operation is allowed to cover, so that WriteIdleTimeout/WriteMinRate can actually apply between chunks of a large response instead of being bounded by one deadline for the whole thing (nginx's sendfile_max_chunk exists for the same reason). Default: 64 KiB.

`IdleTimeout` — IdleTimeout is the maximum time to wait for the next request when keep-alives are enabled. If zero, a default timeout of 5m is applied to help avoid resource exhaustion.

`KeepAliveInterval` — KeepAliveInterval is the interval at which TCP keepalive packets are sent to keep the connection alive at the TCP layer when no other data is being transmitted. If zero, the default is 15s. If negative, keepalive packets are not sent and other keepalive parameters are ignored.

### Staticresp

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/staticresp.go)

**`StaticResponse`**

StaticResponse implements a simple responder for static responses.

`StatusCode` — The HTTP status code to respond with. Can be an integer or, if needing to use a placeholder, a string. If the status code is 103 (Early Hints), the response headers will be written to the client immediately, the body will be ignored, and the next handler will be invoked. This behavior is EXPERIMENTAL while RFC 8297 is a draft, and may be changed or removed.

`Headers` — Header fields to set on the response; overwrites any existing header fields of the same names after normalization.

`Body` — The response body. If non-empty, the Content-Type header may be added automatically if it is not explicitly configured nor already set on the response; the default value is "text/plain; charset=utf-8" unless the body is a valid JSON object or array, in which case the value will be "application/json". Other than those common special cases the Content-Type header should be set explicitly if it is desired because MIME sniffing is disabled for safety. If the Content-Type in `headers` is text/html, the values of placeholders in the body are HTML-escaped.

`Close` — If true, the server will close the client's connection after writing the response.

`Abort` — Immediately and forcefully closes the connection without writing a response. Interrupts any other HTTP streams on the same connection.

UnmarshalCaddyfile sets up the handler from Caddyfile tokens. Syntax: respond [] | [] { body close } If there is just one argument (other than the matcher), it is considered to be a status code if it's a valid positive integer of 3 digits.

close the connection immediately

close the connection after responding

`bodyRepl` — placeholders can have request data, which must not add HTML to the page

`body` — implicitly set Content-Type header if we can do so safely (this allows templates handler to eval templates successfully or for clients to render JSON properly which is very common)

do not allow Go to sniff the content-type, for safety

`statusCode` — get the status code; if this handler exists in an error route, use the recommended status code as the default; otherwise 200

continue handling after Early Hints as they are not the final response

htmlEscapingReplacer returns a replacer with the placeholders of repl, but with HTML-escaped values.

`tplCtx` — response body supports a basic template; evaluate it

`handler` — create route with handler

prefer status and body from explicit flags

`statusCodeFlagSpecified` — figure out if status code was explicitly specified; this lets us set a non-zero value as the default but is a little hacky

try to determine what kind of parameter the unnamed argument is

specifying body and status flags makes the argument redundant/unused

if a valid 3-digit number, treat as status code; otherwise body

if we still need a body, see if stdin is being piped

`httpApp` — build each HTTP server

expand listen address, if more than one port

finish building the config

to print listener addresses, get the active HTTP app

`for` — print each listener address

## Subroute · Automation · TLS

### Subroute

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/subroute.go)

Subroute implements a handler that compiles and executes routes. This is useful for a batch of routes that all inherit the same matchers, or for multiple routes that should be treated as a single route. You can also use subroutes to handle errors from its handlers. First the primary routes will be executed, and if they return an error, the errors routes will be executed; in that case, an error is only returned to the entry point at the server if there is an additional error returned from the errors routes.

`Routes` — The primary list of routes to compile and execute.

`Errors` — If the primary routes return an error, error handling can be promoted to this configuration instead.

Provision sets up subrouting.

### Automation

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddytls/automation.go)

**`AutomationConfig`**

AutomationConfig governs the automated management of TLS certificates.

`Policies` — The list of automation policies. The first policy matching a certificate or subject name will be applied.

`OnDemand` — On-Demand TLS defers certificate operations to the moment they are needed, e.g. during a TLS handshake. Useful when you don't know all the hostnames at config-time, or when you are not in control of the domain names you are managing certificates for. In 2015, Caddy became the first web server to implement this experimental technology. Note that this field does not enable on-demand TLS; it only configures it for when it is used. To enable it, create an automation policy with `on_demand`.

`OCSPCheckInterval` — Caddy staples OCSP (and caches the response) for all qualifying certificates by default. This setting changes how often it scans responses for freshness, and updates them if they are getting stale. Default: 1h

`RenewCheckInterval` — Every so often, Caddy will scan all loaded, managed certificates for expiration. This setting changes how frequently the scan for expiring certificates is performed. Default: 10m

`StorageCleanInterval` — How often to scan storage units for old or expired assets and remove them. These scans exert lots of reads (and list operations) on the storage module, so choose a longer interval for large deployments. Default: 24h Storage will always be cleaned when the process first starts. Then, a new cleaning will be started this duration after the previous cleaning started if the previous cleaning finished in less than half the time of this interval (otherwise next start will be skipped).

**`AutomationPolicy`**

AutomationPolicy designates the policy for automating the management (obtaining, renewal, and revocation) of managed TLS certificates. An AutomationPolicy value is not valid until it has been provisioned; use the `AddAutomationPolicy()` method on the TLS app to properly provision a new policy.

`SubjectsRaw` — Which subjects (hostnames or IP addresses) this policy applies to. This list is a filter, not a command. In other words, it is used only to filter whether this policy should apply to a subject that needs a certificate; it does NOT command the TLS app to manage a certificate for that subject. To have Caddy automate a certificate or specific subjects, use the "automate" certificate loader module of the TLS app.

`IssuersRaw` — The modules that may issue certificates. Default: internal if all subjects do not qualify for public certificates; otherwise acme and zerossl.

`MustStaple` — If true, certificates will be requested with MustStaple. Not all CAs support this, and there are potentially serious consequences of enabling this feature without proper threat modeling.

`RenewalWindowRatio` — How long before a certificate's expiration to try renewing it, as a function of its total lifetime. As a general and conservative rule, it is a good idea to renew a certificate when it has about 1/3 of its total lifetime remaining. This utilizes the majority of the certificate's lifetime while still saving time to troubleshoot problems. However, for extremely short-lived certs, you may wish to increase the ratio to 1/2.

`KeyType` — The type of key to generate for certificates. Supported values: `ed25519`, `p256`, `p384`, `rsa2048`, `rsa4096`.

`StorageRaw` — Optionally configure a separate storage module associated with this manager, instead of using Caddy's global/default-configured storage.

`OnDemand` — If true, certificates will be managed "on demand"; that is, during TLS handshakes or when needed, as opposed to at startup or config load. This enables On-Demand TLS for this policy.

### TLS

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddytls/tls.go)

TLS provides TLS facilities including certificate loading and management, client auth, and more.

`CertificatesRaw` — Certificates to load into memory for quick recall during TLS handshakes. Each key is the name of a certificate loader module. The "automate" certificate loader module can be used to specify a list of subjects that need certificates to be managed automatically, including subdomains that may already be covered by a managed wildcard certificate. The first matching automation policy will be used to manage automated certificate(s). All loaded certificates get pooled into the same cache and may be used to complete TLS handshakes for the relevant server names (SNI). Certificates loaded manually (anything other than "automate") are not automatically managed and will have to be refreshed manually before they expire.

`SessionTickets` — Configures session ticket ephemeral keys (STEKs).

`Cache` — Configures the in-memory certificate cache.

`DisableOCSPStapling` — Disables OCSP stapling for manually-managed certificates only. To configure OCSP stapling for automated certificates, use an automation policy instead. Disabling OCSP stapling puts clients at greater risk, reduces their privacy, and usually lowers client performance. It is NOT recommended to disable this unless you are able to justify the costs. EXPERIMENTAL. Subject to change.

`DisableStorageCheck` — Disables checks in certmagic that the configured storage is ready and able to handle writing new content to it. These checks are intended to prevent information loss (newly issued certificates), but can be expensive on the storage. Disabling these checks should only be done when the storage can be trusted to have enough capacity and no other problems. EXPERIMENTAL. Subject to change.

`DisableStorageClean` — Disables the automatic cleanup of the storage backend. This is useful when TLS is not being used to store certificates and the user wants run their server in a read-only mode. Storage cleaning creates two files: instance.uuid and last_clean.json. The instance.uuid file is used to identify the instance of Caddy in a cluster. The last_clean.json file is used to store the last time the storage was cleaned. EXPERIMENTAL. Subject to change.

`EncryptedClientHello` — Enable Encrypted ClientHello (ECH). ECH protects the server name (SNI) and other sensitive parameters of a normally-plaintext TLS ClientHello during a handshake. EXPERIMENTAL: Subject to change.

`DNSRaw` — The default DNS provider module to use when a DNS module is needed. EXPERIMENTAL: Subject to change.

`Resolvers` — The default DNS resolvers to use for TLS-related DNS operations, specifically for ACME DNS challenges and ACME server DNS validations. If not specified, the system default resolvers will be used. EXPERIMENTAL: Subject to change.

set of subjects with managed certificates, and hashes of manually-loaded certificates (managing's value is an optional issuer key, for distinction)

Provision sets up the configuration for the TLS app.

set up default DNS module, if any, and make sure it implements all the common libdns interfaces, since it could be used for a variety of things (do this before provisioning other modules, since they may rely on this)

`cacheOpts` — set up a new certificate cache; this (re)loads all certificates

special case; these will be loaded in later using our automation facilities, which we want to avoid doing during provisioning

## Encode · Browse · Staticfiles

### Encode

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/encode/encode.go)

Encode is a middleware which can encode responses.

`EncodingsRaw` — Selection of compression algorithms to choose from. The best one will be chosen based on the client's Accept-Encoding header.

`Prefer` — If the client has no strong preference, choose these encodings in order.

`MinLength` — Only encode responses that are at least this many bytes long.

`Matcher` — Only encode responses that match against this ResponseMatcher. The default is a collection of text-based Content-Type headers.

Validate ensures that enc's configuration is valid.

`w` — wrap even when no encoding was negotiated so eligible identity responses still carry Vary: Accept-Encoding for shared caches

If there was an error, disable encoding completely This prevents corruption when handle_errors processes the response

openResponseWriter creates a new response writer that may (or may not) encode the response with encodingName. The returned response writer MUST be closed after the handler completes.

initResponseWriter initializes the responseWriter instance allocated in openResponseWriter, enabling mid-stack inlining.

**`responseWriter`**

responseWriter writes to an underlying response writer using the encoding represented by encodingName and configured by config.

WriteHeader stores the status to write when the time comes to actually write the header.

write header immediately for server-sent events responses and for responses that ask for incremental forwarding (RFC 10036), since the body may not be written for a while and the client needs the headers to establish the stream; see #6293

`_` — WriteHeader alone may remain buffered by net/http. Incremental forwarding requires the header section to be sent downstream now.

`rest` — After the media type, allow only optional whitespace followed by the end of the value or a parameter separator, so a longer type such as "text/event-streamfoo" or garbage like "text/event-stream nonsense" does not match. TrimLeft on the tail does not allocate.

Match determines, if encoding should be done based on the ResponseMatcher.

FlushError is an alternative Flush returning an error. It delays the actual Flush of the underlying ResponseWriterWrapper until headers were written.

WriteHeader wasn't called and is a CONNECT request, treat it as a success. otherwise, wait until header is written.

flushing the underlying ResponseWriter will write header and status code, but we need to delay that until we can determine if we must encode and therefore add the Content-Encoding header; this happens in the first call to rw.Write (see bug in #4314)

Write writes to the response. If the response qualifies, it is encoded using the encoder, which is initialized if not done so already.

ignore zero data writes, probably head request

WriteHeader wasn't called and is a CONNECT request, treat it as a success. otherwise, determine if the response should be compressed.

sniff content-type and determine content-length

before we write to the response, we need to make sure the header is written exactly once; we do that by checking if a status code has been set, and if so, that means we haven't written the header OR the default status code will be written by the standard library

### Browse

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/fileserver/browse.go)

BrowseTemplate is the default template document to use for file listings. By default, its default value is an embedded document. You can override this value at program start, or if you are running Caddy via config, you can specify a custom template_file in the browse configuration. go:embed browse.html

Browse configures directory browsing.

`TemplateFile` — Filename of the template to use instead of the embedded browse template.

`RevealSymlinks` — Determines whether or not targets of symlinks should be revealed.

`SortOptions` — Override the default sort. It includes the following options: - sort_by: name(default), namedirfirst, size, time - order: asc(default), desc eg.: - `sort time desc` will sort by time in descending order - `sort size` will sort by size in ascending order The first option must be `sort_by` and the second option must be `order` (if exists).

`FileLimit` — FileLimit limits the number of up to n DirEntry values in directory order.

`PlainTimeFormat` — PlainTimeFormat specifies the Go time layout used for modification times in plain-text directory listings. The default layout is `January 2, 2006 at 15:04:05`. See Go's time layout documentation.

`origReq` — Navigation on the client-side gets messed up if the URL doesn't end in a trailing slash because hrefs to "b/c" at path "/a" end up going to "/b/c" instead of "/a/b/c" - so we have to redirect in this case so that the path is "/a/" and the client constructs relative hrefs "b/c" to be "/a/b/c". Only redirect if the last element of the path (the filename) was not rewritten; if the admin wanted to rewrite to the canonical path, they would have, and we have to be very careful not to introduce unwanted redirects and especially redirect loops! (Redirecting using the original URI is necessary because that's the URI the browser knows, we don't want to redirect from internally-rewritten URIs.) See We also redirect if the path is empty, because this implies the path prefix was fully stripped away by a `handle_path` handler for example. See

speed up browser/client experience and caching by supporting If-Modified-Since

basically a copy of stdlib file server's handling of If-Modified-Since

Lines to separate the header

`plainTimeFormat` — Use the configured time format if specified, otherwise use the default

modTime for the directory itself

`canGoUp` — user can presumably browse "up" to parent folder if path is longer than "/"

browseApplyQueryParams applies query parameters to the listing. It mutates the listing and may set cookies.

`for` — The configs in Caddyfile have lower priority than Query params, so put it at first.

Only `sort` & `order`, 2 params are allowed

`switch` — figure out what to sort by

`switch` — then figure out the order

finally, apply the sorting and limiting

makeBrowseTemplate creates the template to be used for directory listings.

isSymlink return true if f is a symbolic link.

**`templateContext`**

templateContext powers the context used when evaluating the browse template. It combines browse-specific features with the standard templates handler features.

bufPool is used to increase the efficiency of file listings.

### Staticfiles

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/fileserver/staticfiles.go)

**`FileServer`**

`FileSystem` — The file system implementation to use. By default, Caddy uses the local disk file system. if a non default filesystem is used, it must be first be registered in the globals section.

`Root` — The path to the root of the site. Default is `{http.vars.root}` if set, or current working directory otherwise. This should be a trusted value. Note that a site root is not a sandbox. Although the file server does sanitize the request URI to prevent directory traversal, files (including links) within the site root may be directly accessed based on the request path. Files and folders within the root should be secure and trustworthy.

`Hide` — A list of files or folders to hide; the file server will pretend as if they don't exist. Accepts globular patterns like `*.ext` or `/foo/*/bar` as well as placeholders. Because site roots can be dynamic, this list uses file system paths, not request paths. To clarify, the base of relative paths is the current working directory, NOT the site root. Entries without a path separator (`/` or `\` depending on OS) will match any file or directory of that name regardless of its path. To hide only a specific file with a name that may not be unique, always use a path separator. For example, to hide all files or folder trees named "hidden", put "hidden" in the list. To hide only./hidden, put "./hidden" in the list. When possible, all paths are resolved to their absolute form before comparisons are made. For maximum clarity and explicitness, use complete, absolute paths; or, for greater portability, use relative paths instead. Entries without glob characters are compared ignoring letter case, since case-insensitive filesystems open differently cased paths as the same file; glob patterns are compared case-sensitively. Hide is a best-effort filter: glob patterns, Unicode normalization variants, symlinks and hard links can still reach hidden files, so hide should not be treated as a security boundary for sensitive paths.

`IndexNames` — The names of files to try as index files if a folder is requested. Default: index.html, index.txt.

`Browse` — Enables file listings if a directory was requested and no index file is present.

`CanonicalURIs` — Use redirects to enforce trailing slashes for directories, or to remove trailing slash from URIs for files. Default is true. Canonicalization will not happen if the last element of the request's path (the filename) is changed in an internal rewrite, to avoid clobbering the explicit rewrite with implicit behavior.

`StatusCode` — Override the status code written when successfully serving a file. Particularly useful when explicitly serving a file as display for an error, like a 404 page. A placeholder may be used. By default, the status code will typically be 200, or 206 for partial content.

`PassThru` — If pass-thru mode is enabled and a requested file is not found, it will invoke the next handler in the chain instead of returning a 404 error. By default, this is false (disabled).

`PrecompressedRaw` — Selection of encoders to use to check for precompressed files.

`PrecompressedOrder` — If the client has no strong preference (q-factor), choose these encodings in order. If no order specified here, the first encoding from the Accept-Encoding header that both client and server support is used

## Headers · Requestbody · Healthchecks

### Headers

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/headers/headers.go)

**`Handler`**

Handler is a middleware which modifies request and response headers. Changes to headers are applied immediately, except for the response headers when Deferred is true or when Required is set. In those cases, the changes are applied when the headers are written to the response. Note that deferred changes do not take effect if an error occurs later in the middleware chain. Properties in this module accept placeholders. Response header operations can be conditioned upon response status code and/or other header values.

Provision sets up h's configuration.

Validate ensures h's configuration is valid.

**`HeaderOps`**

HeaderOps defines manipulations for HTTP headers.

`Add` — Adds HTTP headers; does not replace any existing header fields.

`Set` — Sets HTTP headers; replaces existing header fields.

`Delete` — Names of HTTP header fields to delete. Basic wildcards are supported: - Start with `*` for all field names with the given suffix; - End with `*` for all field names with the given prefix; - Start and end with `*` for all field names containing a substring.

`Replace` — Performs in-situ substring replacements of HTTP headers. Keys are the field names on which to perform the associated replacements. If the field name is `*`, the replacements are performed on all header fields.

Provision sets up the header operations.

Check if it contains placeholders

Contains placeholders, skips precompilation, and recompiles at runtime

Does not contain placeholders, safe to precompile

containsPlaceholders checks if the string contains Caddy placeholder syntax {key}

Make sure there is content between the brackets

**`Replacement`**

Replacement describes a string replacement, either a simple and fast substring search or a slower but more powerful regex search.

`SearchRegexp` — The regular expression to search with. Placeholder-dependent expressions are compiled once per operation; invalid expanded expressions are skipped.

`Replace` — The string with which to replace matches.

**`RespHeaderOps`**

RespHeaderOps defines manipulations for response headers.

`Require` — If set, header operations will be deferred until they are written out and only performed if the response matches these criteria.

`Deferred` — If true, header operations will be deferred until they are written out. Superseded if Require is set. Usually you will need to set this to true if any fields are being deleted.

ApplyTo applies ops to hdr using repl.

`for` — before manipulating headers in other ways, check if there is configuration to delete all headers, and do that first because if a header is to be added, we don't want to delete it also

`newVals` — never write in place: the backing array may be shared across requests

ApplyToRequest applies ops to r, specially handling the Host header which the standard library does not include with the header map with all the others. This method mutates r.Host.

capture the current Host header so we can reset to it when we're done

append r.Host; this way, we know that our value was last in the list, and if an Add operation appended something else after it, that's probably fine because it's weird to have multiple Host headers anyway and presumably the one they added is the one they wanted

retrieve the last Host value (likely the one we appended)

reset the Host header slice

**`responseWriterWrapper`**

responseWriterWrapper defers response header operations until WriteHeader is called.

### Requestbody

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/requestbody/requestbody.go)

RequestBody is a middleware for manipulating the request body.

`MaxSize` — The maximum number of bytes to allow reading from the body by a later handler. If more bytes are read, an error with HTTP status 413 is returned. Requests declaring a larger Content-Length get the same error before any later handler runs.

`Set` — This field permit to replace body on the fly EXPERIMENTAL. Subject to change/removal.

`replacedBody` — Only known placeholders are replaced: the body is user-supplied and often JSON, whose braces would otherwise be read as placeholders and blanked, sending an empty body instead. This matches the respond body.

wrap before rejecting: error routes get this request and may read the body

**`errorWrapper`**

errorWrapper wraps errors that are returned from Read() so that they can be associated with a proper status code.

### Healthchecks

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/reverseproxy/healthchecks.go)

HealthChecks configures active and passive health checks.

`Active` — Active health checks run in the background on a timer. To minimally enable active health checks, set either path or port (or both). Note that active health check status (healthy/unhealthy) is stored per-proxy-handler, not globally; this allows different handlers to use different criteria to decide what defines a healthy backend. Active health checks do not run for dynamic upstreams.

`Passive` — Passive health checks monitor proxied requests for errors or timeouts. To minimally enable passive health checks, specify at least an empty config object with fail_duration &gt; 0. Passive health check state is shared (stored globally), so a failure from one handler will be counted by all handlers; but the tolerances or standards for what defines healthy/unhealthy backends is configured per-proxy-handler. Passive health checks technically do operate on dynamic upstreams, but are only effective for very busy proxies where the list of upstreams is mostly stable. This is because the shared/global state of upstreams is cleaned up when the upstreams are no longer used. Since dynamic upstreams are allocated dynamically at each request (specifically, each iteration of the proxy loop per request), they are also cleaned up after every request. Thus, if there is a moment when no requests are actively referring to a particular upstream host, the passive health check state will be reset because it will be garbage-collected. It is usually better for the dynamic upstream module to only return healthy, available backends instead.

**`ActiveHealthChecks`**

ActiveHealthChecks holds configuration related to active health checks (that is, health checks which occur in a background goroutine independently).

`URI` — The URI (path and query) to use for health checks

`Upstream` — The host:port to use (if different from the upstream's dial address) for health checks. This should be used in tandem with `health_header` and `{http.reverse_proxy.active.target_upstream}`. This can be helpful when creating an intermediate service to do a more thorough health check. If upstream is set, the active health check port is ignored.

`Port` — The port to use (if different from the upstream's dial address) for health checks. If active upstream is set, this value is ignored.

`Headers` — HTTP headers to set on health check requests.

`Method` — The HTTP method to use for health checks (default "GET").

`Body` — The body to send with the health check request.

`FollowRedirects` — Whether to follow HTTP redirects in response to active health checks (default off).

`Interval` — How frequently to perform active health checks (default 30s).

`Timeout` — How long to wait for a response from a backend before considering it unhealthy (default 5s).

`Passes` — Number of consecutive health check passes before marking a previously unhealthy backend as healthy again (default 1).

`Fails` — Number of consecutive health check failures before marking a previously healthy backend as unhealthy (default 1).

`MaxSize` — The maximum response body to download from the backend during a health check.

`ExpectStatus` — The HTTP status code to expect from a healthy backend.

`ExpectBody` — A regular expression against which to match the response body of a healthy backend.

Provision ensures that a is set up properly before use.

`cleaned` — Canonicalize the header keys ahead of time, since JSON unmarshaled headers may be incorrect

If Method is not set, default to GET

## Hosts · Httptransport · Reverseproxy

### Hosts

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/reverseproxy/hosts.go)

**`UpstreamPool`**

UpstreamPool is a collection of upstreams.

**`Upstream`**

Upstream bridges this proxy's configuration to the state of the backend host it is correlated with. Upstream values must not be copied.

`Dial` — The network address to dial to connect to the upstream. Must represent precisely one socket (i.e. no port ranges). A valid network address either has a host and port or is a unix socket address. Placeholders may be used to make the upstream dynamic, but be aware of the health check implications of this: a single upstream that represents numerous (perhaps arbitrary) backends can be considered down if one or enough of the arbitrary backends is down. Also be aware of open proxy vulnerabilities.

`MaxRequests` — The maximum number of simultaneous requests to allow to this upstream. If set, overrides the global passive health check UnhealthyRequestCount value.

`unhealthy` — state from the active health checker. It lives here rather than on the shared Host because the Host is keyed by dial address alone, while an active health check is configured per handler: two handlers dialing the same address with different health_uri or health_headers are checking distinct health targets, and must not push each other over their own consecutive pass/fail thresholds.

(pointer receiver necessary to avoid a race condition, since copying the Upstream reads the 'unhealthy' field which is accessed atomically)

Available returns true if the remote host is available to receive requests. This is the method that should be used by selection policies, etc. to determine if a backend should be able to be sent a request.

Healthy returns true if the remote host is currently known to be healthy or "up". It consults the circuit breaker, if any.

Full returns true if the remote host cannot receive more requests at this time.

fillDialInfo returns a filled DialInfo for upstream u, using the request context. Note that the returned value is not a pointer.

use provided dial address

fillDynamicHost is like fillHost, but stores the host in the separate dynamicHosts map rather than the reference-counted UsagePool. Dynamic hosts are not reference-counted; instead, they are retained as long as they are actively seen and are evicted by a background cleanup goroutine after dynamicHostIdleExpiry of inactivity. This preserves health state (e.g. passive fail counts) across sequential requests.

ensure the cleanup goroutine is running

**`Host`**

Host is the basic, in-memory representation of the state of a remote host. Its fields are accessed atomically and Host values must not be copied.

NumRequests returns the number of active requests to the upstream.

Fails returns the number of recent failures with the upstream.

countRequest mutates the active request count by delta. It returns an error if the adjustment fails.

countFail mutates the recent failures count by delta. It returns an error if the adjustment fails.

activeHealthPasses returns the number of consecutive passing active health checks observed by this upstream's checker.

activeHealthFails returns the number of consecutive failing active health checks observed by this upstream's checker.

countHealthPass mutates the recent passes count by delta. It returns an error if the adjustment fails.

countHealthFail mutates the recent failures count by delta. It returns an error if the adjustment fails.

### Httptransport

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/reverseproxy/httptransport.go)

HTTPTransport is essentially a configuration wrapper for http.Transport. It defines a JSON structure useful when configuring the HTTP transport for Caddy's reverse proxy. It builds its http.Transport at Provision.

`Resolver` — Configures the DNS resolver used to resolve the IP address of upstream hostnames.

`TLS` — Configures TLS to the upstream. Setting this to an empty struct is sufficient to enable TLS with reasonable defaults.

`KeepAlive` — Configures HTTP Keep-Alive (enabled by default). Should only be necessary if rigorous testing has shown that tuning this helps improve performance.

`Compression` — Whether to enable compression to upstream. Default: true

`MaxConnsPerHost` — Maximum number of connections per host. Default: 0 (no limit)

`ProxyProtocol` — If non-empty, which PROXY protocol version to send when connecting to an upstream. Default: off.

`ForwardProxyURL` — URL to the server that the HTTP transport will use to proxy requests to the upstream. See http.Transport.Proxy for information regarding supported protocols. This value takes precedence over `HTTP_PROXY`, etc. Providing a value to this parameter results in requests flowing through the reverse_proxy in the following way: User Agent -&gt; reverse_proxy -&gt; forward_proxy_url -&gt; upstream Default: http.ProxyFromEnvironment DEPRECATED: Use NetworkProxyRaw|`network_proxy` instead. Subject to removal.

`DialTimeout` — How long to wait before timing out trying to connect to an upstream. Default: `3s`.

`FallbackDelay` — How long to wait before spawning an RFC 6555 Fast Fallback connection. A negative value disables this. Default: `300ms`.

`ResponseHeaderTimeout` — How long to wait for reading response headers from server. Default: No timeout.

`ExpectContinueTimeout` — The length of time to wait for a server's first response headers after fully writing the request headers if the request has a header "Expect: 100-continue". Default: No timeout.

`MaxResponseHeaderSize` — The maximum bytes to read from response headers. Default: `10MiB`.

`WriteBufferSize` — The size of the write buffer in bytes. Default: `4KiB`.

`ReadBufferSize` — The size of the read buffer in bytes. Default: `4KiB`.

`ReadTimeout` — The maximum time to wait for next read from backend. Default: no timeout.

`WriteTimeout` — The maximum time to wait for next write to backend. Default: no timeout.

`Versions` — The versions of HTTP to support. As a special case, "h2c" can be specified to use H2C (HTTP/2 over Cleartext) to the upstream (this feature is experimental and subject to change or removal). Default: ["1.1", "2"] EXPERIMENTAL: "3" enables HTTP/3, but it must be the only version specified if enabled. Additionally, HTTPS must be enabled to the upstream as HTTP/3 requires TLS. Subject to change or removal while experimental.

`LocalAddress` — Specify the address to bind to when connecting to an upstream. In other words, it is the address the upstream sees as the remote address.

`Transport` — The pre-configured underlying HTTP transport.

`NetworkProxyRaw` — The module that provides the network (forward) proxy URL that the HTTP transport will use to proxy requests to the upstream. See http.Transport.Proxy for information regarding supported protocols. Providing a value to this parameter results in requests flowing through the reverse_proxy in the following way: User Agent -&gt; reverse_proxy -&gt; [proxy provided by the module] -&gt; upstream If nil, defaults to reading the `HTTP_PROXY`, `HTTPS_PROXY`, and `NO_PROXY` environment variables.

Provision sets up h.Transport with a *http.Transport that is ready to use.

### Reverseproxy

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/reverseproxy/reverseproxy.go)

inFlightRequests uses sync.Map with atomic.Int64 for lock-free updates on the hot path

**`Handler`**

`TransportRaw` — Configures the method of transport for the proxy. A transport is what performs the actual "round trip" to the backend. The default transport is plaintext HTTP.

`CBRaw` — A circuit breaker may be used to relieve pressure on a backend that is beginning to exhibit symptoms of stress or latency. By default, there is no circuit breaker.

`LoadBalancing` — Load balancing distributes load/requests between backends.

`DynamicUpstreamsRaw` — A module for retrieving the list of upstreams dynamically. Dynamic upstreams are retrieved at every iteration of the proxy loop for each request (i.e. before every proxy attempt within every request). Active health checks do not work on dynamic upstreams, and passive health checks are only effective on dynamic upstreams if the proxy server is busy enough that concurrent requests to the same backends are continuous. Instead of health checks for dynamic upstreams, it is recommended that the dynamic upstream module only return available backends in the first place.

`FlushInterval` — Adjusts how often to flush the response buffer. By default, no periodic flushing is done. A negative value disables response buffering, and flushes immediately after each write to the client. This option is ignored when the upstream's response is recognized as a streaming response, or if its content length is -1; for such responses, writes are flushed to the client immediately.

`TrustedProxies` — A list of IP ranges (supports CIDR notation) from which X-Forwarded-* header values should be trusted. By default, no proxies are trusted, so existing values will be ignored when setting these headers. If the proxy is trusted, then existing values will be used when constructing the final header values.

`Headers` — Headers manipulates headers between Caddy and the backend. By default, all headers are passed-thru without changes, with the exceptions of special hop-by-hop headers. X-Forwarded-For, X-Forwarded-Proto and X-Forwarded-Host are also set implicitly.

`RequestBuffers` — If nonzero, the entire request body up to this size will be read and buffered in memory before being proxied to the backend. This should be avoided if at all possible for performance reasons, but could be useful if the backend is intolerant of read latency or chunked encodings. An incremental request with an explicitly configured buffer receives a 501 response. A transport-supplied default is bypassed only when the request already meets the transport's framing requirements. Only fully buffered bodies can be replayed after an upstream reads them. Bodies reaching a positive limit remain streaming and cannot be retried after data is read from them; -1 buffers without a size limit.

`ResponseBuffers` — If nonzero, the entire response body up to this size will be read and buffered in memory before being proxied to the client. This should be avoided if at all possible for performance reasons, but could be useful if the backend has tighter memory constraints. Forwarding an incremental response with content produces a 501 response whenever buffering is configured.

`ProxyStatusName` — The name identifying this proxy in the Proxy-Status response header field (RFC 9209). It has to identify the deployment rather than the software, so there is no sensible default: a service name ("ExampleCDN"), a hostname ("proxy-3.example.com") or an IP address are all appropriate. This is used when Caddy refuses to forward a message marked Incremental. When empty, no Proxy-Status field is generated.

## Selectionpolicies · Rewrite

### Selectionpolicies

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/reverseproxy/selectionpolicies.go)

**`RandomSelection`**

RandomSelection is a policy that selects an available host at random.

Select returns an available host, if any.

UnmarshalCaddyfile sets up the module from Caddyfile tokens.

**`WeightedRoundRobinSelection`**

WeightedRoundRobinSelection is a policy that selects a host based on weighted round-robin ordering.

`Weights` — The weight of each upstream in order, corresponding with the list of upstreams configured.

Provision sets up r.

Validate ensures that r's configuration is valid

**`RandomChoiceSelection`**

RandomChoiceSelection is a policy that selects two or more available hosts at random, then chooses the one with the least load.

`Choose` — The size of the sub-pool created from the larger upstream pool. The default value is 2 and the maximum at selection time is the size of the upstream pool.

`choices` — reservoir sampling (Algorithm R) over the available upstreams: the first k available upstreams fill the reservoir, then each subsequent one replaces a random reservoir entry with probability k/n, so every available upstream is sampled uniformly

**`LeastConnSelection`**

LeastConnSelection is a policy that selects the host with the least active requests. If multiple hosts have the same fewest number, one is chosen randomly. The term "conn" or "connection" is used in this policy name due to its similar meaning in other software, but our load balancer actually counts active requests rather than connections, since these days requests are multiplexed onto shared connections.

Select selects the up host with the least number of connections in the pool. If more than one host has the same least number of connections, one of the hosts is chosen at random.

**`RoundRobinSelection`**

RoundRobinSelection is a policy that selects a host based on round-robin ordering.

**`FirstSelection`**

FirstSelection is a policy that selects the first available host.

**`IPHashSelection`**

IPHashSelection is a policy that selects a host based on hashing the remote IP of the request.

**`ClientIPHashSelection`**

ClientIPHashSelection is a policy that selects a host based on hashing the client IP of the request, as determined by the HTTP app's trusted proxies settings.

**`URIHashSelection`**

URIHashSelection is a policy that selects a host by hashing the request URI.

**`QueryHashSelection`**

QueryHashSelection is a policy that selects a host based on a given request query parameter.

`Key` — The query key whose value is to be hashed and used for upstream selection.

`FallbackRaw` — The fallback policy to use if the query key is not present. Defaults to `random`.

Provision sets up the module.

`vals` — Since the query may have multiple values for the same key, we'll join them to avoid a problem where the user can control the upstream that the request goes to by sending multiple values for the same key, when the upstream only considers the first value. Keep in mind that a client changing the order of the values may affect which upstream is selected, but this is a semantically different request, because the order of the values is significant.

**`HeaderHashSelection`**

HeaderHashSelection is a policy that selects a host based on a given request header.

`Field` — The HTTP header field whose value is to be hashed and used for upstream selection.

`FallbackRaw` — The fallback policy to use if the header is not present. Defaults to `random`.

### Rewrite

[Source · caddyserver/caddy](https://github.com/caddyserver/caddy/blob/master/modules/caddyhttp/rewrite/rewrite.go)

Rewrite is a middleware which can rewrite/mutate HTTP requests. The Method and URI properties are "setters" (the request URI will be overwritten with the given values). Other properties are "modifiers" (they modify existing values in a differentiable way). It is atypical to combine the use of setters and modifiers in a single rewrite. To ensure consistent behavior, prefix and suffix stripping is performed in the URL-decoded (unescaped, normalized) space by default except for the specific bytes where an escape sequence is used in the prefix or suffix pattern. For all modifiers, paths are cleaned before being modified so that multiple, consecutive slashes are collapsed into a single slash, and dot elements are resolved and removed. In the special case of a prefix, suffix, or substring containing "//" (repeated slashes), slashes will not be merged while cleaning the path so that the rewrite can be interpreted literally.

`Method` — Changes the request's HTTP verb.

`StripPathPrefix` — Strips the given prefix from the beginning of the URI path. The prefix should be written in normalized (unescaped) form, but if an escaping (`%xx`) is used, the path will be required to have that same escape at that position in order to match.

`StripPathSuffix` — Strips the given suffix from the end of the URI path. The suffix should be written in normalized (unescaped) form, but if an escaping (`%xx`) is used, the path will be required to have that same escape at that position in order to match.

`URISubstring` — Performs substring replacements on the URI. If a replacement changes the path, dot segments in the result are cleaned.

`PathRegexp` — Performs regular expression replacements on the URI path. Dot segments are cleaned before matching and after replacement.

`Query` — Mutates the query string of the URI.

Provision sets up rewr.

rewrite performs the rewrites on r using repl, which should have been obtained from r, but is passed in for efficiency. It returns true if any changes were made to r.

uri (path, query string and... fragment, because why not)

find the bounds of each part of the URI that exist

isolate the three main components of the URI

build components which are specified, and store them in a temporary variable so that they all read the same version of the URI

a fragment may have snuck into the path component during replacements; everything after the first '#' is fragment (RFC 3986 section 4.2), which is never sent to the server, so drop it. this mirrors how a literal '#' in the configured URI is handled by the scan above, and prevents the fragment from being mistaken for part of the path or query below.

`queryInjected` — before continuing, we need to check if a query string snuck into the path component during replacements

recompute; new path contains a query string

don't overwrite explicitly-configured query string

`queryInjected` — the replacement value spoke about the query string, so the query must be written back even though the configured URI had no literal '?' to set qsStart. an injected query that is empty (a value ending in '?') clears the query, which is consistent with configuring a bare '?'.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- caddyserver/caddy contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
