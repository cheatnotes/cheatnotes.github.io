# Traefik Cheat Sheet

Connect an entry point, path router, prefix middleware and local backend with the file provider.

## Traefik commands

Use Traefik v3 with a reviewed static configuration. Keep the dashboard and API private. The examples assume a secured dashboard route at admin.example.test and a curl configuration file containing authorized credentials with owner-only permissions. For local tests enable ping only on a loopback entry point.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://doc.traefik.io/traefik/reference/install-configuration/observability/healthcheck/cli/) · 33 commands

### Startup and health

**Check** · Inspect the proxy version.

```bash
traefik version
```

**Check** · Find available static flags.

```bash
traefik --help
```

**Check** · Review the ping probe parameters.

```bash
traefik healthcheck --help
```

**Change** · Launch with the chosen static file in the foreground.

```bash
traefik --configFile=./traefik.yml
```

**Change** · Run a file-provider lab using flags instead of a static file.

```bash
traefik --entrypoints.web.address=127.0.0.1:8000 --providers.file.filename=./dynamic.yml --providers.file.watch=true
```

**Change** · Launch a separate loopback health-check lab with default probe port.

```bash
traefik --entrypoints.traefik.address=127.0.0.1:8080 --ping=true --ping.entrypoint=traefik
```

**Check** · Check the local process through the enabled ping endpoint.

```bash
traefik healthcheck --ping
```

**Check** · Verify a successful ping response on the lab entry point.

```bash
curl -fsS http://127.0.0.1:8080/ping
```

**Check** · Inspect a systemd installation.

```bash
systemctl status traefik --no-pager
```

**Check** · Review provider and router errors.

```bash
journalctl -u traefik -n 100 --no-pager
```

### Protected dashboard API

**Change** · Set the trusted dashboard base URL.

```bash
export ADMIN=https://admin.example.test
```

**Change** · Define a private API helper in Bash.

```bash
ta() { curl -fsS --config "$HOME/.traefik-curl" "$ADMIN/api/$1"; }
```

**Check** · Confirm the version behind the dashboard.

```bash
ta version
```

**Check** · Inspect the count of active routers and services.

```bash
ta overview
```

**Check** · Check available traffic entry points.

```bash
ta entrypoints
```

**Check** · List provider-qualified HTTP router names.

```bash
ta http/routers | jq -r '.[].name'
```

**Check** · Review the web router rule, TLS and service.

```bash
ta 'http/routers/web@file'
```

**Check** · Find actual backend service names.

```bash
ta http/services | jq -r '.[].name'
```

**Check** · Inspect a file-provider service and server status.

```bash
ta 'http/services/web@file'
```

**Check** · Review middleware configuration privately.

```bash
ta http/middlewares
```

**Check** · Check TCP routes when HTTP routing is bypassed.

```bash
ta tcp/routers
```

**Check** · Inspect UDP backends.

```bash
ta udp/services
```

**Check** · Look for configuration errors. Also inspect individual objects when this field is empty.

```bash
ta rawdata | jq '.errors'
```

### Containers and Kubernetes

**Check** · Validate the Compose file before applying changes.

```bash
docker compose config --quiet
```

**Check** · Inspect provider refresh and backend selection.

```bash
docker compose logs --tail 100 traefik
```

**Check** · Check whether the backend shares a proxy network.

```bash
docker inspect web --format '{{json .NetworkSettings.Networks}}'
```

**Check** · Test a local host rule against the file-provider lab.

```bash
curl -sSI -H 'Host: web.example.test' http://127.0.0.1:8000/
```

**Check** · Identify the installed IngressClass.

```bash
kubectl get ingressclass
```

**Check** · Review host and address assignments.

```bash
kubectl get ingress -A
```

**Check** · Inspect custom routes when the CRDs are installed.

```bash
kubectl get ingressroutes.traefik.io -A
```

**Check** · Verify namespace-scoped middleware references.

```bash
kubectl get middlewares.traefik.io -n demo
```

**Check** · Read proxy logs in a Kubernetes deployment.

```bash
kubectl logs -n traefik deployment/traefik --tail=100
```

**Check** · Wait for an approved update to complete.

```bash
kubectl rollout status -n traefik deployment/traefik --timeout=120s
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `entryPoint` | Listening socket |
| `router` | Match rule and service |
| `middleware` | Modify request before forwarding |
| `service` | Backend pool |

## Before you start

Traefik v3, curl and Python 3. Run all commands from the extracted directory. The static file starts the listener and the dynamic file controls requests.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `traefik.yml`

```yaml
entryPoints:
  preview:
    address: "127.0.0.1:8085"
providers:
  file:
    filename: ./routes.yml
    watch: true
```

### `routes.yml`

```yaml
http:
  routers:
    notes:
      entryPoints: [preview]
      rule: "PathPrefix(`/notes/`)"
      middlewares: [trim]
      service: local
  middlewares:
    trim:
      stripPrefix:
        prefixes: [/notes]
  services:
    local:
      loadBalancer:
        servers:
          - url: "http://127.0.0.1:9002"
```

### `public/status.txt`

```text
preview online
```

## Start two foreground processes

```bash
# Terminal 1
python3 -m http.server 9002 --bind 127.0.0.1 --directory public
# Terminal 2
traefik --configFile=traefik.yml
```

The router matches the incoming path first. The middleware removes /notes before Python receives the request. Keep both processes running during the checks.

## Compare matching and unmatched requests

```bash
curl -i http://127.0.0.1:8085/notes/status.txt
curl -i http://127.0.0.1:8085/status.txt
curl -i http://127.0.0.1:9002/status.txt
```

Expect 200, 404 and 200 in order. Only the first and last calls should reach Python. Stop both processes with Ctrl+C.

## Troubleshooting

**Unexpected 404** — Read the Python access log. A request with /notes still present suggests the middleware was skipped.

**Changes ignored** — Review the watched file path. Entry point changes require restarting Traefik.

## Further reading

[Traefik documentation](https://doc.traefik.io/traefik/reference/routing-configuration/http/routing/router/)


## Practice lab

### Two routers match one request

Create overlapping host and path rules in a lab. Send one request to each unique path and one to the overlap. Inspect the selected router, then check middleware order and the path received by the backend. Set explicit priorities when the intended choice is ambiguous.

## Traefik reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Entrypoints

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/install-configuration/entrypoints.md)

Listening for Incoming Connections/Requests

### Configuration Example

In the Helm Chart, the entryPoints `web` (port 80), `websecure` (port 443), `traefik` (port 8080) and `metrics` (port 9100) are created by default. The entryPoints `web`, `websecure` are exposed by default using a Service.

The default behaviors can be overridden in the Helm Chart.

### asDefault

If there is no entryPoint with the `asDefault` option set to `true`, then the list of default entryPoints includes all HTTP/TCP entryPoints.

If at least one entryPoint has the `asDefault` option set to `true`, then the list of default entryPoints includes only entryPoints that have the `asDefault` option set to `true`.

Some built-in entryPoints are always excluded from the list, namely: `traefik`.

The `asDefault` option has no effect on UDP entryPoints. When a UDP router does not define the entryPoints option, it is attached to all available UDP entryPoints.

### allowACMEByPass

By default, Traefik creates an internal router with the highest possible priority (`MaxInt`) to handle ACME HTTP and TLS challenges. This ensures that certificate challenges always succeed, but it also prevents any user-defined router from intercepting challenge requests on the same entrypoint.

The internal ACME HTTP challenge router is created without an explicit high priority, allowing user-defined routers to handle challenge requests instead.

The TLS-ALPN challenge passthrough is enabled on the entrypoint, allowing user-defined TLS routers to handle TLS challenges.

This is useful when you need custom handling of ACME challenges, for example when using a dedicated service to solve HTTP-01 or TLS-ALPN-01 challenges.

When no TLS challenge resolver is configured, `allowACMEByPass` is implicitly enabled for TLS passthrough on all entrypoints.

When `allowACMEByPass` is enabled and the entrypoint has an HTTP redirect configured (via `http.redirections.entryPoint`), the redirect router automatically excludes the ACME challenge path (`/.well-known/acme-challenge/`). This allows user-defined ACME challenge routers to handle challenge requests without being overridden by the redirect.

```yaml
entryPoints:
  web:
    address: ":80"
    allowACMEByPass: true
```

### http.middlewares

You can attach a list of middlewares to each entryPoint.

The middlewares will take effect only if the rule matches, and before forwarding the request to the service.

Middlewares are applied in the same order as their declaration.

Middlewares are applied by default to every router exposed through the EntryPoint (the Middlewares declared on the IngressRoute or the Ingress are applied after the ones declared on the Entrypoint)

When `safeNaming` is enabled, the Kubernetes CRD value becomes `_@kubernetescrd`, using the same `_` separator as the other names generated by the provider.

```yaml
entryPoints:
  web:
    address: :80
    http:
      middlewares:
        - default-auth@kubernetescrd
        - strip@file
```

### aliasHeadersStrategy

`keep`: request headers with an aliasing name are forwarded as is (default).

`delete`: any request header whose name contains a character which is neither a letter, a digit, nor a dash is silently removed from the request.

`reject`: any request carrying a header whose name contains a character which is neither a letter, a digit, nor a dash is rejected with a `400 Bad Request` response.

Go canonicalizes header names on dashes only, so it handles `X-Auth-User`, `X_Auth_User` and `X.Auth.User` as three distinct headers, while the backends deriving their variable names from the header names (CGI, WSGI, PHP, NGINX,...) read them all as the same `HTTP_X_AUTH_USER` variable.

Underscores and dots are not the only characters concerned: every character HTTP allows in a header name except the letters, the digits and the dash builds such an alias, that is !, #, $, %, &, ', *, +, ., ^, _,   , | and . See the Headers with Aliasing Names security documentation for more details.

The middlewares managing request headers (e.g. the ForwardAuth `authResponseHeaders` option) only manage the canonical form of the headers they set, and rely on this option to not be spoofed with an aliasing name. Traefik logs a warning at startup for every entry point left without this option configured.

A default for every entry point can be set once with the `global.aliasHeadersStrategy` option. An explicit per-entry-point value always takes precedence, and when neither is set the behavior is unchanged (`keep`). Entry points that still use the deprecated `underscoreHeadersStrategy` option are left alone, so their behavior is unchanged as well.

Backends normalizing the header names can be spoofed with an aliasing name of a header they trust. Setting the `aliasHeadersStrategy` option to `delete` or `reject` is recommended when such backends are exposed.

The `delete` and `reject` strategies apply to every request header: a legitimate header whose name contains such a character (e.g. `X_Request_Id`) is dropped or rejected as well.

```yaml
entryPoints:
  websecure:
    address: ':443'
    http:
      aliasHeadersStrategy: delete
```

### sanitizePath

The `sanitizePath` option defines whether to enable the request path sanitization. When disabled, the incoming request path is passed to the backend as is. This can be useful when dealing with legacy clients that are not url-encoding data in the request path. For example, as base64 uses the “/” character internally, if it's not url encoded, it can lead to unsafe routing when the `sanitizePath` option is set to `false`.

Setting the sanitizePath option to false is not safe. Ensure every request is properly url encoded instead.

### Encoded Characters

You can configure Traefik to control the handling of encoded characters in request paths for security purposes. By default, Traefik do not reject requests with path containing certain encoded characters that could be used in path traversal or other security attacks.

This check is not done against the request query parameters, but only against the request path as defined in RFC3986 section-3.

### Forwarded Headers

You can configure Traefik to trust the forwarded headers information (`X-Forwarded-*`).

The `forwardedHeaders` options apply only to the `X-Forwarded-*` headers. Traefik does not process the RFC 7239 `Forwarded` header: it passes the header from the client to the backend unchanged, whether the client is trusted or not. If your backends read the `Forwarded` header, remove it from untrusted requests with a Headers middleware:

```yaml
    http:
      middlewares:
        remove-forwarded:
          headers:
            customRequestHeaders:
              Forwarded: ""
```

Trusting Forwarded Headers from specific IPs.

```yaml
    ## Static configuration
    entryPoints:
      web:
        address: ":80"
        forwardedHeaders:
          trustedIPs:
            - "127.0.0.1/32"
            - "192.168.1.7"
```

Insecure Mode (Always Trusting Forwarded Headers).

```yaml
    ## Static configuration
    entryPoints:
      web:
        address: ":80"
        forwardedHeaders:
          insecure: true
```

As per RFC7230, Traefik respects the Connection options from the client request. By doing so, it removes any header field(s) listed in the request Connection header and the Connection header field itself when empty. The removal happens as soon as the request is handled by Traefik, thus the removed headers are not available when the request passes through the middleware chain. The `connection` option lists the Connection headers allowed to passthrough the middleware chain before their removal.

```yaml
    ## Static configuration
    entryPoints:
      web:
        address: ":80"
        forwardedHeaders:
          connection:
            - foobar
```

Add the compatibility headers `X-Forwarded-Scheme` and `X-Scheme` next to `X-Forwarded-Proto`. This is primarily useful when migrating from ingress-nginx and your applications still rely on these legacy headers. When enabled, these compatibility headers follow the same value as `X-Forwarded-Proto`.

```yaml
    ## Static configuration
    entryPoints:
      websecure:
        address: ":443"
        forwardedHeaders:
          addXForwardedSchemeHeaders: true
```

### HTTP3

As HTTP/3 actually uses UDP, when Traefik is configured with a TCP `entryPoint` on port N with HTTP/3 enabled, the underlying HTTP/3 server that is started automatically listens on UDP port N too. As a consequence, it means port N cannot be used by another UDP `entryPoint`. Since HTTP/3 requires the use of TLS, only routers with TLS enabled will be usable with HTTP/3.

### ProxyProtocol and Load-Balancers

The replacement of the remote client address will occur only for IP addresses listed in `trustedIPs`. This is where you specify your load balancer IPs or CIDR ranges.

When queuing Traefik behind another load-balancer, make sure to configure PROXY protocol on both sides. Not doing so could introduce a security risk in your system (enabling request forgery).

### Supported platforms

The `reusePort` option currently works only on Linux, FreeBSD, OpenBSD and Darwin. It will be ignored on other platforms.

There is a known bug in the Linux kernel that may cause unintended TCP connection failures when using the `reusePort` option.

### Canary deployment

Use the `reusePort` option with the other option `transport.lifeCycle.gracetimeout` to do canary deployments against Traefik itself. Like upgrading Traefik version or reloading the static configuration without any service downtime.

### traceVerbosity

`observability.traceVerbosity` defines the tracing verbosity level for routers attached to this EntryPoint. Routers can override this value in their own observability configuration.

`minimal`: produces a single server span and one client span for each request processed by a router.

`detailed`: enables the creation of additional spans for each middleware executed for each request processed by a router.

### Systemd Socket Activation

Traefik supports systemd socket activation.

When a socket activation file descriptor name matches an EntryPoint name, the corresponding file descriptor will be used as the TCP/UDP listener for the matching EntryPoint.

When a socket activation file descriptor name matches an EntryPoint name, its address configuration is ignored. To support UDP routing, the address must have the `/udp` suffix (`--entrypoints.my-udp-entrypoint.address=/udp`).

Socket activation is not supported by Docker but works with Podman containers.

Each systemd socket file must contain only one Listen directive, except in the case of HTTP/3, where the file must include both ListenStream and ListenDatagram directives. To set up TCP and UDP listeners on the same port, use multiple socket files with different entrypoints names.

## Docker

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/install-configuration/providers/docker.md)

### Configuration Example

You can enable the Docker provider as detailed below:

```yaml
providers:
  docker: {}
```

Attach labels to containers (in your Docker compose file)

### endpoint

The docker-compose file shares the docker sock with the Traefik container

```yaml
    services:
      traefik:
         image: traefik:v3.1 # The official v3 Traefik docker image
         ports:
           - "80:80"
         volumes:
           - /var/run/docker.sock:/var/run/docker.sock
```

We specify the docker.sock in traefik's configuration file.

Using Docker 18.09+ you can connect Traefik to daemon using SSH. We specify the SSH host and user in Traefik's configuration file. Note that if the server requires public keys for authentication, you must have them accessible for the user running Traefik.

Using Docker Engine API you can connect Traefik to remote daemon using HTTP.

Using Docker Engine API you can connect Traefik to remote daemon using TCP.

### useBindPortIP

Traefik routes requests to the IP/port of the matching container. When setting `useBindPortIP=true`, you tell Traefik to use the IP/Port attached to the container's _binding_ instead of its inner network IP/Port.

When used in conjunction with the `traefik.http.services..loadbalancer.server.port` label (that tells Traefik to route requests to a specific port), Traefik tries to find a binding on port `traefik.http.services..loadbalancer.server.port`. If it cannot find such a binding, Traefik falls back on the internal network IP of the container, but still uses the `traefik.http.services..loadbalancer.server.port` that is set in the label.

`ExtIp` stands for "external IP found in the binding"

`ExtPort` stands for "external Port found in the binding"

`IntPort` stands for "internal network container's port."

### defaultRule

The `defaultRule` option defines what routing rule to apply to a container if no rule is defined by a label.

It must be a valid Go template, and can use sprig template functions. The container name can be accessed with the `ContainerName` identifier. The service name can be accessed with the `Name` identifier. The template has access to all the labels defined on this container with the `Labels` identifier.

The exposure of the Traefik container, combined with the default rule mechanism, can lead to create a router targeting itself in a loop. In this case, to prevent an infinite loop, Traefik adds an internal middleware to refuse the request if it comes from the same router.

### constraints

The `constraints` option can be set to an expression that Traefik matches against the container labels to determine whether to create any route for that container. If none of the container labels match the expression, no route for that container is created. If the expression is empty, all detected containers are included.

The expression syntax is based on the `Label("key", "value")`, and `LabelRegex("key", "value")` functions, as well as the usual boolean logic, as shown in examples below.

Note that `traefik.*` is a reserved label namespace for configuration and can not be used as a key for custom constraints.

```toml
    # Includes only containers having a label with key `a.label.name` and value `foo`
    constraints = "Label(`a.label.name`, `foo`)"
```

For additional information, refer to Restrict the Scope of Service Discovery.

### Routing Configuration

When using Docker as a provider, Traefik uses container labels to retrieve its routing configuration.

### Routing Configuration with Labels

By default, Traefik watches for container level labels on a standalone Docker Engine.

When using Docker Compose, labels are specified by the directive `labels` from the "services" objects.

Please note that any tool like Nomad, Terraform, Ansible, etc. that is able to define a Docker container with labels can work with Traefik and the Docker provider.

### Port Detection

Traefik retrieves the private IP and port of containers from the Docker API.

If a container exposes a single port, then Traefik uses this port.

If a container exposes multiple ports, then Traefik uses the lowest port. E.g. if `80` and `8080` are exposed, Traefik will use `80`.

### Host networking

try a lookup of `host.docker.internal`

if the lookup was unsuccessful, try a lookup of `host.containers.internal`, (Podman equivalent of `host.docker.internal`)

if that lookup was also unsuccessful, fall back to `127.0.0.1`

On Linux, for versions of Docker older than 20.10.0, for `host.docker.internal` to be defined, it should be provided as an `extra_host` to the Traefik container, using the `--add-host` flag. For example, to set it to the IP address of the bridge interface (`docker0` by default): `--add-host=host.docker.internal:172.17.0.1`.

When using a docker stack that uses IPv6, Traefik will use the IPv4 container IP before its IPv6 counterpart. Therefore, on an IPv6 Docker stack, Traefik will use the IPv6 container IP.

### Docker API Access

Traefik requires access to the docker socket to get its dynamic configuration.

You can specify which Docker API Endpoint to use with the directive `endpoint`.

Accessing the Docker API without any restriction is a security concern: If Traefik is attacked, then the attacker might get access to the underlying host.

Authentication with Client Certificates as described in "Protect the Docker daemon socket."

Authorize and filter requests to restrict possible actions with the TecnativaDocker Socket Proxy.

Authorization with the Docker Authorization Plugin Mechanism

Accounting at networking level, by exposing the socket only inside a Docker private network, only available for Traefik.

Accounting at container level, by exposing the socket on a another container than Traefik's.

Accounting at kernel level, by enforcing kernel calls with mechanisms like SELinux, to only allows an identified set of actions for Traefik's process (or the "socket exposer" process).

SSH public key authentication (SSH is supported with Docker &gt; 18.09)

Authentication using HTTP Basic authentication through an HTTP proxy that exposes the Docker daemon socket.

"Paranoid about mounting /var/run/docker.sock?"

Traefik and Docker: A Discussion with Docker Captain, Bret Fisher

KubeCon EU 2018 Keynote, Running with Scissors, from Liz Rice

Don't expose the Docker socket (not even to a container)

To DinD or not to DinD

Traefik issue GH-4174 about security with Docker socket

Inspecting Docker Activity with Socat

Letting Traefik run on Worker Nodes

Docker Socket Proxy from Tecnativa

## Ingress

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/routing-configuration/kubernetes/ingress.md)

### Annotations

In an annotation, when referencing a resource defined by another provider, the provider namespace syntax must be used.

When `safeNaming` is enabled, a namespaced `@kubernetescrd` reference must be of form `namespace_name@kubernetescrd` instead of `namespace-name@kubernetescrd`, using the same `_` separator as the other names generated by the provider.

### On Service

These `service` annotations configure a Kubernetes Service only when it is used as a backend of the Ingress. They are not applied to a Service that is referenced by a middleware, such as the ErrorPages middleware: the middleware's service is configured from the middleware definition, which does not read annotations set on Kubernetes Services. To set the `serversTransport` in that case, declare it in the middleware definition instead.

```yaml
    traefik.ingress.kubernetes.io/service.middlewares: auth@file,prefix@kubernetescrd
```

### Enabling TLS via HTTP Options on Entrypoint

TLS can be enabled through the HTTP options of an Entrypoint:

```bash
# Static configuration
--entryPoints.websecure.address=:443
--entryPoints.websecure.http.tls
```

This way, any Ingress attached to this Entrypoint will have TLS termination by default.

### Enabling TLS via Annotations

To enable TLS on the underlying router created from an Ingress, one should configure it through annotations:

```yaml
traefik.ingress.kubernetes.io/router.tls: "true"
```

For more options, please refer to the available annotations.

### Certificates Management

TLS certificates can be managed in Secrets objects.

Only TLS certificates provided by users can be stored in Kubernetes Secrets. Let's Encrypt certificates cannot be managed in Kubernetes Secrets yet.

### Communication Between Traefik and Pods

To route directly to the Kubernetes service, one can use the `traefik.ingress.kubernetes.io/service.nativelb` annotation on the Kubernetes service. It controls, when creating the load-balancer, whether the LB's children are directly the pods IPs or if the only child is the Kubernetes Service clusterIP.

One alternative is to use an `ExternalName` service to forward requests to the Kubernetes service through DNS. To do so, one must allow external name services.

Traefik automatically requests endpoint information based on the service provided in the ingress spec. Although Traefik will connect directly to the endpoints (pods), it still checks the service port to see if TLS communication is required.

If the service port defined in the ingress spec is `443` (note that you can still use `targetPort` to use a different port on your pod).

If the service port defined in the ingress spec has a name that starts with `https` (such as `https-api`, `https-web` or just `https`).

If the service spec includes the annotation `traefik.ingress.kubernetes.io/service.serversscheme: https`.

If either of those configuration options exist, then the backend communication protocol is assumed to be TLS, and will connect via TLS automatically.

Please note that by enabling TLS communication between traefik and your pods, you will have to have trusted certificates that have the proper trust chain and IP subject name. If this is not an option, you may need to skip TLS certificate verification. See the `insecureSkipVerify` TLSOption setting for more details.

### Global Default Backend Ingresses

Ingresses can be created that look like the following:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
 name: cheese

spec:
  defaultBackend:
    service:
      name: stilton
      port:
        number: 80
```

This ingress follows the Global Default Backend property of ingresses. This will allow users to create a "default router" that will match all unmatched requests.

Due to Traefik's use of priorities, you may have to set this ingress priority lower than other ingresses in your environment, to avoid this global ingress from satisfying requests that could match other ingresses.

To do this, use the `traefik.ingress.kubernetes.io/router.priority` annotation (as seen in Annotations on Ingress) on your ingresses accordingly.

## File

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/routing-configuration/other-providers/file.md)

### Traefik File Routing Configuration

The file provider lets you define routing configuration in YAML or TOML. Use it to declare routers, services, middlewares, TCP and UDP routing, and TLS options that Traefik should load from a file or a directory.

To configure the file provider itself, see the File provider install configuration page.

### Configuration Examples

Enabling the file provider:

```yaml
    providers:
      file:
        filename: /etc/traefik/dynamic.yml
```

Declaring the dynamic HTTP configuration:

```yaml
    http:
      routers:
        app:
          rule: Host(`example.com`)
          entryPoints:
            - websecure
          service: app
          tls: {}

      services:
        app:
          loadBalancer:
            servers:
              - url: http://127.0.0.1:8080
```

Define each router and explicitly attach it to the service that should handle matching requests.

```yaml
    http:
      routers:
        app:
          rule: Host(`example-a.com`)
          service: app
        admin:
          rule: Host(`example-b.com`)
          service: admin

      services:
        app:
          loadBalancer:
            servers:
              - url: http://127.0.0.1:8000
        admin:
          loadBalancer:
            servers:
              - url: http://127.0.0.1:9000
```

Middlewares declared by the file provider can be used by routers from the file provider or by routers from other providers. When another provider references them, use the `@file` provider suffix.

Configure the file provider with a directory when you want to split dynamic configuration across multiple files.

```yaml
    providers:
      file:
        directory: /etc/traefik/dynamic
        watch: true
```

### General

The file provider does not discover services automatically. Define every router, service, middleware, and TLS resource explicitly in the routing configuration file.

When another provider references a resource declared by the file provider, append the `@file` provider suffix. For example, a Docker label can reference a file-provider middleware with `secure-headers@file`.

The examples below use YAML-style field paths. In TOML, use the equivalent table and array syntax, such as `[http.routers.]` and `http.services..loadBalancer.servers`.

### Routers

Define HTTP routers under `http.routers.`.

### Services

Define HTTP services under `http.services.`.

### Middlewares

Define HTTP middlewares under `http.middlewares.`.

For example, to declare an `AddPrefix` middleware named `add-api`, set `http.middlewares.add-api.addPrefix.prefix=/api`.

If you declare multiple middlewares with the same name but different parameters, the middleware fails to be declared.

### ServersTransports

Define HTTP ServersTransports under `http.serversTransports.`.

### TCP

You can declare TCP routers, services, middlewares, and ServersTransports with the file provider.

### TCP Routers

Define TCP routers under `tcp.routers.`.

### TCP Services

Define TCP services under `tcp.services.`.

### TCP Middlewares

Define TCP middlewares under `tcp.middlewares.`.

For example, to declare an `InFlightConn` middleware named `limit`, set `tcp.middlewares.limit.inFlightConn.amount=10`.

### TCP ServersTransports

Define TCP ServersTransports under `tcp.serversTransports.`.

### UDP

You can declare UDP routers and services with the file provider.

### UDP Routers

Define UDP routers under `udp.routers.`.

### UDP Services

Define UDP services under `udp.services.`.

### TLS

You can declare TLS certificates, options, and stores with the file provider.

### Go Templating

Go Templating only works with dedicated dynamic configuration files. Templating does not work in the Traefik main static configuration file.

Traefik supports using Go templating to automatically generate repetitive sections of configuration files. These sections must be a valid Go template, and can use sprig template functions.

## Metrics

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/install-configuration/observability/metrics.md)

Traefik Proxy has an official Grafana dashboard for both on-premises and Kubernetes deployments.

### Configuration Example

To enable the OpenTelemetry metrics:

```yaml
metrics:
  otlp: {}
```

Traefik can be configured to provide metrics in the OpenTelemetry format using the Helm Chart values. To know more about the Helm Chart options, refer to the Helm Chart (Find options `metrics.otlp`).

### resourceAttributes

The `resourceAttributes` option allows setting the resource attributes sent along the traces. Traefik also supports the `OTEL_RESOURCE_ATTRIBUTES` env variable to set up the resource attributes.

Note that this automatic detection can fail, like if the Traefik pod is running in host network mode. In this case, you should provide the attributes with the option or the env variable.

### Configuration Example

To enable the Datadog:

```yaml
metrics:
  datadog: {}
```

### address

Address instructs exporter to send metrics to datadog-agent at this address.

This address can be a Unix Domain Socket (UDS) in the following format: `unix:///path/to/datadog.socket`. When the prefix is set to `unix`, the socket type will be automatically determined. To explicitly define the socket type and avoid automatic detection, you can use the prefixes `unixgram` for `SOCK_DGRAM` (datagram sockets) and `unixstream` for `SOCK_STREAM` (stream sockets), respectively.

```yaml
metrics:
  datadog:
    address: localhost:8125
```

### Configuration Example

To enable the Prometheus:

```yaml
metrics:
  prometheus:
    buckets:
      - 0.1
      - 0.3
      - 1.2
      - 5.0
```

### headerLabels

Defines the extra labels for the `requests_total` metrics, and for each of them, the request header containing the value for this label. If the header is not present in the request it will be added nonetheless with an empty value. The label must be a valid label name for Prometheus metrics, otherwise, the Prometheus metrics provider will fail to serve any Traefik-related metric.

```golang
      // For incoming requests, the Host header is promoted to the
      // Request.Host field and removed from the Header map.
```

As a workaround, to obtain the Host of a request as a label, use instead the `X-Forwarded-Host` header.

### Configuration Example

Here is an example of the entryPoint `requests_total` metric with an additional "useragent" label.

When configuring the label in Static Configuration:

```yaml
# static_configuration.yaml
metrics:
  prometheus:
    headerLabels:
      useragent: User-Agent
```

To enable the Statsd:

```yaml
metrics:
  statsD:
    address: localhost:8125
```

### OpenTelemetry Semantic Conventions

Traefik Proxy follows official OpenTelemetry semantic conventions v1.23.1.

### HTTP Metrics

On top of the official OpenTelemetry semantic conventions, Traefik provides its own metrics to monitor the incoming traffic.

### Labels

If the HTTP method verb on a request is not one defined in the set of common methods for `HTTP/1.1` or the `PRI` verb (for `HTTP/2`), then the value for the method label becomes `EXTENSION_METHOD`.

### TCP Metrics

Traefik also provides metrics to monitor the connections handled by TCP routers. The connections handled by HTTP routers are not counted by these metrics, even though HTTP runs over TCP. The `open_connections` global metric counts all the open connections of an entrypoint, HTTP ones included.

### TCP Router Metrics

The TCP router metrics are disabled by default. Enable them with the `enableTCPRouterMetrics` option of the metrics exporter.

The TLS metrics only count the connections whose TLS is terminated by Traefik, once the TLS handshake is done. These connections are also counted by the matching non-TLS metrics. The connections of a router with TLS passthrough are only counted by the non-TLS metrics, because Traefik forwards them without knowing the negotiated TLS version and cipher.

The connection durations are observed when the connections are closed, so a connection that is still open is only counted by the open connections metrics. They are measured from when the connection is routed, and include the TLS handshake for the TLS connections. With Prometheus, they use the buckets of the `buckets` option, and with OpenTelemetry, the boundaries of the `explicitBoundaries` option, as the HTTP request durations do.

### Labels

With Prometheus 2, the dots are replaced by underscores (e.g. `traefik_router_name`), as dots in label names are only supported since Prometheus 3.

## Retry

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/routing-configuration/http/middlewares/retry.md)

The `retry` middleware retries requests a given number of times to a backend server if that server does not reply. As soon as the server answers, the middleware stops retrying, regardless of the response status.

The Retry middleware has an optional configuration to enable an exponential backoff.

### maxRequestBodyBytes

The `maxRequestBodyBytes` option controls the maximum size of request bodies that will be sent to the server.

Security Risk: Attackers can send extremely large request bodies, potentially causing DoS attacks or memory exhaustion

Performance Impact: Large request bodies consume memory and processing resources, affecting overall system performance

Resource Consumption: Unlimited body size can lead to unexpected resource usage patterns

It is strongly recommended to set an appropriate `maxRequestBodyBytes` value for your use case:

```yaml
# For most web applications (1MB limit)
maxRequestBodyBytes: 1048576  # 1MB in bytes

# For API endpoints expecting larger payloads (10MB limit)  
maxRequestBodyBytes: 10485760  # 10MB in bytes

# For file upload authentication (100MB limit)
maxRequestBodyBytes: 104857600  # 100MB in bytes
```

Web Forms: 1-5MB is typically sufficient for most form submissions

API Endpoints: Consider your largest expected JSON/XML payload + buffer

File Uploads: Set based on your maximum expected file size

High-Traffic Services: Use smaller limits to prevent resource exhaustion

### disableRetryOnNetworkError and status

The `disableRetryOnNetworkError` option disables the retry if an error occurs when transmitting the request to the server, at the TCP layer. However, if you want to retry only for specific HTTP status codes, you can configure the `status` option with the relevant status codes to retry on.

If `disableRetryOnNetworkError` is set to `true`, you must define the `status` option. Otherwise, the middleware will raise a configuration error.

## Docker · Routing configuration

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/routing-configuration/other-providers/docker.md)

One of the best feature of Traefik is to delegate the routing configuration to the application level. With Docker, Traefik can leverage labels attached to a container to generate routing rules.

We recommend to *not* use labels to store sensitive data (certificates, credentials, etc). Instead, we recommend to store sensitive data in a safer storage (secrets, file, etc).

### Configuration Examples

Enabling the docker provider

Attaching labels to containers (in your docker compose file)

Setting the label `traefik.http.services.xxx.loadbalancer.server.port` overrides that behavior.

Forwarding requests to more than one port on a container requires referencing the service loadbalancer port definition using the service parameter on the router.

### Configuration Options

To learn how to configure Traefik default generated certificate, refer to the TLS Certificates page.

### General

Traefik creates, for each container, a corresponding service and router.

The Service automatically gets a server per instance of the container, and the router automatically gets a rule defined by `defaultRule` (if no rule for it was defined in labels).

### Service definition

With labels in a compose file

```yaml
    labels:
      - "traefik.http.routers.myproxy.rule=Host(`example.net`)"
      # service myservice gets automatically assigned to router myproxy
      - "traefik.http.services.myservice.loadbalancer.server.port=80"
```

### Routers

To update the configuration of the Router automatically attached to the container, add labels starting with `traefik.http.routers..` and followed by the option you want to change.

For example, to change the rule, you could add the label ``traefik.http.routers.my-container.rule=Host(`example.com`)``.

### Services

To update the configuration of the Service automatically attached to the container, add labels starting with `traefik.http.services..`, followed by the option you want to change.

For example, to change the `passHostHeader` behavior, you'd add the label `traefik.http.services..loadbalancer.passhostheader=false`.

### Middleware

You can declare pieces of middleware using labels starting with `traefik.http.middlewares..`, followed by the middleware type/options.

For example, to declare a middleware `redirectscheme` named `my-redirect`, you'd write `traefik.http.middlewares.my-redirect.redirectscheme.scheme=https`.

If you declare multiple middleware with the same name but with different parameters, the middleware fails to be declared.

### TCP

You can declare TCP Routers and/or Services using labels.

If you declare a TCP Router/Service, it will prevent Traefik from automatically creating an HTTP Router/Service (like it does by default if no TCP Router/Service is defined). You can declare both a TCP Router/Service and an HTTP Router/Service for the same container (but you have to do so manually).

### TCP Middleware

You can declare pieces of middleware using tags starting with `traefik.tcp.middlewares.{name-of-your-choice}.`, followed by the middleware type/options.

For example, to declare a middleware `InFlightConn` named `test-inflightconn`, you'd write `traefik.tcp.middlewares.test-inflightconn.inflightconn.amount=10`.

### UDP

You can declare UDP Routers and/or Services using labels.

If you declare a UDP Router/Service, it will prevent Traefik from automatically creating an HTTP Router/Service (like it does by default if no UDP Router/Service is defined). You can declare both a UDP Router/Service and an HTTP Router/Service for the same container (but you have to do so manually).

## Headers

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/routing-configuration/http/middlewares/headers.md)

The Headers middleware manages the headers of requests and responses.

### Using Security Headers

Security-related headers (HSTS headers, Browser XSS filter, etc) can be managed similarly to custom headers as shown above. This functionality makes it possible to easily use security features by adding headers.

```yaml
http:
  middlewares:
    testHeader:
      headers:
        frameDeny: true
        browserXssFilter: true
```

### CORS Headers

CORS (Cross-Origin Resource Sharing) headers can be added and configured in a manner similar to the custom headers above. This functionality allows for more advanced security features to quickly be set. If CORS headers are set, then the middleware does not pass preflight requests to any service, instead the response will be generated and sent back to the client directly. Please note that the example below is by no means authoritative or exhaustive, and should not be used as is for production.

```yaml
http:
  middlewares:
    testHeader:
      headers:
        accessControlAllowMethods:
          - GET
          - OPTIONS
          - PUT
        accessControlAllowHeaders:
          - "*"
        accessControlAllowOriginList:
          - https://foo.bar.org
          - https://example.org
        accessControlMaxAge: 100
        addVaryHeader: true
```

### Configuration Options

Custom headers will overwrite existing headers if they have identical names.

The detailed documentation for security headers can be found in unrolled/secure.

### accessControlAllowOriginList

The `accessControlAllowOriginList` indicates whether a resource can be shared by returning different values.

A wildcard origin `*` can also be configured, and matches all requests. If this value is set by a backend service, it will be overwritten by Traefik.

This value can contain a list of allowed origins.

Traefik no longer supports the `null` value, as it is no longer recommended as a return value.

### accessControlAllowOriginListRegex

The `accessControlAllowOriginListRegex` option is the counterpart of the `accessControlAllowOriginList` option with regular expressions instead of origin values. It allows all origins that contain any match of a regular expression in the `accessControlAllowOriginList`.

Regular expressions and replacements can be tested using online tools such as Go Playground or the Regex101.

When defining a regular expression within YAML, any escaped character needs to be escaped twice: `example.com` needs to be written as `example\.com`.

## Ingress nginx

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/routing-configuration/kubernetes/ingress-nginx.md)

Enable seamless migration from NGINX Ingress Controller to Traefik with NGINX annotation compatibility.

The Kubernetes NGINX Ingress Controller project has announced its retirement in March 2026 and will no longer receive updates or security patches. Traefik provides a migration path by supporting NGINX annotations, allowing you to transition your workloads without rewriting all your Ingress configurations.

→ See the NGINX to Traefik Migration Guide for step-by-step instructions.

### Ingress Discovery

This provider discovers all Ingresses in the cluster by default, which may lead to duplicated routers if you are also using the standard Kubernetes Ingress provider.

Use IngressClass to specify which Ingresses should be handled by this provider

Configure `watchNamespace` to limit discovery to a single namespace

Use `watchNamespaceSelector` to target Ingresses based on namespace labels

### Routing Configuration

This provider watches for incoming Ingress events and automatically translates NGINX annotations into Traefik's dynamic configuration, creating the corresponding routers, services, middlewares, and other components needed to handle your traffic.

Routing annotations take precedence over provider-level defaults, but they don't control all behaviors that NGINX Ingress Controller's ConfigMap configuration would handle globally.

Request buffering: NGINX enables `proxy-request-buffering` by default, while Traefik requires explicit opt-in via the provider's `proxyRequestBuffering` option.

Legacy scheme headers: If your applications depend on `X-Forwarded-Scheme` or `X-Scheme`, enable `entryPoints..forwardedHeaders.addXForwardedSchemeHeaders=true` on the relevant entrypoints.

To ensure consistent behavior during migration, review and configure Traefik's provider-level options to match your current NGINX ConfigMap settings. See the provider configuration options for available settings.

### Annotations Support

This section lists all known NGINX Ingress annotations. The following annotations are organized by category for easier navigation.

### Authentication

When `auth-url` or the `globalAuthURL` option is set, Traefik sets the `X-Original-Url`, `X-Original-Uri`, `X-Original-Method`, `X-Auth-Request-Redirect`, `X-Real-IP` and `X-Scheme` headers of the auth request from the incoming request, as ingress-nginx does, and removes the `X-Sent-From` header. `X-Real-IP` is the first address of the `X-Forwarded-For` header when the entrypoint trusts the forwarded headers (`forwardedHeaders.insecure` or `forwardedHeaders.trustedIPs`), as ingress-nginx does with `use-forwarded-headers`. Otherwise, it is the IP address of the connection. In the same way, `X-Scheme` is the `X-Forwarded-Proto` header when the entrypoint trusts the forwarded headers, and the scheme of the connection otherwise. A `proxy_set_header` directive in `auth-snippet` overrides these values. Unlike ingress-nginx, Traefik also sets `X-Original-Uri` and `X-Scheme` when `auth-method` is not set.

### IP Whitelist

By default, the client IP is determined from the remote address of the incoming request. When Traefik is behind a reverse proxy, the actual client IP is often found in the `X-Forwarded-For` header instead. This can be configured globally using the provider option `ipAllowListStrategy`.

### Caveats and Key Behavioral Differences

Authentication: Forward auth behaves differently and session caching is not supported. NGINX supports sub-request based auth, while Traefik forwards the original request.

Session Affinity: Only persistent mode is supported.

Leader Election: Not supported; no cluster mode with leader election.

Load Balancing: Only round_robin is supported; EWMA and IP hash are not supported.

CORS: NGINX responds with all configured headers unconditionally; Traefik handles headers differently between pre-flight and regular requests.

TLS/Backend Protocols: AUTO_HTTP, FCGI and some TLS options are not supported in Traefik.

Path Handling: Traefik preserves trailing slashes by default; NGINX removes them unless configured otherwise.

Retry: NGINX guarantee that the next retry will be passed to the next server, while on Traefik there is a possibility that the retry would be passed to the same server.

Rate Limiting: NGINX uses the Leaky Bucket algorithm, where requests are queued and drained at a fixed rate. Once the queue (burst) is full, excess requests are rejected immediately with `503`. Traefik uses the Token Bucket algorithm, where the bucket starts full at `burst` tokens, each request consumes one token, and tokens refill at the `limit-rps` rate. When the bucket is empty, the request is either delayed until more tokens are available or rejected with `429` if the delay would be too long. In practice, Traefik is slightly more lenient under bursty load, as it smooths out burst traffic rather than dropping it, but the steady-state throughput cap is similar.

### Unsupported Annotations

Open a PR with the new annotation support.

Reach out to the Traefik Labs support team.

All contributions and suggestions are welcome — let's build this together!

### Global Configuration

Traefik does not expose all global configuration options to control default behaviors for Ingresses in the same way NGINX does.

Some behaviors that are globally configurable in NGINX (such as default SSL redirect, rate limiting, or affinity) are currently not supported and cannot be overridden per-Ingress as in NGINX. These limitations are noted in the annotation tables below where applicable.

## Compress

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/routing-configuration/http/middlewares/compress.md)

The `compress` middleware compresses response. It supports Gzip, Brotli and Zstandard compression

### Compression activation

The activation of compression, and the compression method choice rely (among other things) on the request's `Accept-Encoding` header.

The `Accept-Encoding` request header contains `gzip`, `*`, and/or `br`, and/or `zstd` with or without quality values. If the `Accept-Encoding` request header is absent, the response won't be encoded. When `defaultEncoding` is configured, the response is encoded even when `Accept-Encoding` is absent. If it is present, but its value is the empty string, then compression is turned off.

The response is not already compressed, that is the `Content-Encoding` response header is not already set.

The response`Content-Type` header is not one among the `excludedContentTypes` options, or is one among the `includedContentTypes` options.

The response body is larger than the configured minimum amount of bytes(option `minResponseBodyBytes`) (default is `1024`).

### Empty Content-Type Header

If the `Content-Type` header is not defined, or empty, the compress middleware will automatically detect a content type. It will also set the `Content-Type` header according to the detected MIME type.

### GRPC application

Note that `application/grpc` is never compressed.

## Ratelimit

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/routing-configuration/http/middlewares/ratelimit.md)

The `rateLimit` middleware ensures that services will receive a *fair* amount of requests, and allows you to define what fair is.

It is based on a token bucket implementation. In this analogy, the `average` and `period` parameters define the rate at which the bucket refills, and the `burst` is the size (volume) of the bucket

### Rate and Burst

The rate is defined by dividing `average` by `period`. For a rate below 1 req/s, define a `period` larger than a second

### sourceCriterion

The `sourceCriterion` option defines what criterion is used to group requests as originating from a common source. If several strategies are defined at the same time, an error will be raised. If none are set, the default is to use the request's remote address field (as an `ipStrategy`).

### ipStrategy

The `ipStrategy` option defines three parameters that configures how Traefik determines the client IP: `depth`, `excludedIPs` and `ipv6Subnet`.

As a middleware, rate-limiting happens before the actual proxying to the backend takes place. In addition, the previous network hop only gets appended to `X-Forwarded-For` during the last stages of proxying, that is after it has already passed through rate-limiting. Therefore, during rate-limiting, as the previous network hop is not yet present in `X-Forwarded-For`, it cannot be found and/or relied upon.

### sourceCriterion.ipStrategy.ipv6Subnet

This is useful for grouping IPv6 addresses into subnets to prevent bypassing this middleware by obtaining a new IPv6.

`ipv6Subnet` is ignored if its value is outside of 0-128 interval

### Example of ipv6Subnet

If `ipv6Subnet` is provided, the IP is transformed in the following way.

### sourceCriterion.ipStrategy.depth

If `depth` is set to 2, and the request `X-Forwarded-For` header is `"10.0.0.1,11.0.0.1,12.0.0.1,13.0.0.1"` then the "real" client IP is `"10.0.0.1"` (at depth 4) but the IP used as the criterion is `"12.0.0.1"` (`depth=2`).

### sourceCriterion.ipStrategy.excludedIPs

Contrary to what the name might suggest, this option is *not* about excluding an IP from the rate limiter, and therefore cannot be used to deactivate rate limiting for some IPs.

Distinguish IPs which are behind the same (set of) reverse-proxies so that each of them contributes, independently to the others, to its own rate-limit "bucket" (cf the token bucket). In this case, `excludedIPs` should be set to match the list of `X-Forwarded-For IPs` that are to be excluded, in order to find the actual clientIP.

Group together a set of IPs (also behind a common set of reverse-proxies) so that they are considered the same source, and all contribute to the same rate-limit bucket.

## Stripprefix

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/routing-configuration/http/middlewares/stripprefix.md)

The `stripPrefix` middleware strips the matching path prefix and stores it in an `X-Forwarded-Prefix` header.

Use a `StripPrefix` middleware if your backend listens on the root path (`/`) but should be exposed on a specific prefix.

## Redirectscheme

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/routing-configuration/http/middlewares/redirectscheme.md)

The `RedirectScheme` middleware redirects the request if the request scheme is different from the configured scheme.

When there is at least one other reverse-proxy between the client and Traefik, the other reverse-proxy (i.e. the last hop) needs to be a trusted one.

Otherwise, Traefik would clean up the `X-Forwarded` headers coming from this last hop, and as the RedirectScheme middleware relies on them to determine the scheme used, it would not function as intended.

## Logs and accesslogs

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/install-configuration/observability/logs-and-accesslogs.md)

### Logs

Logs concern everything that happens to Traefik itself (startup, configuration, events, shutdown, and so on).

### Configuration Options

The section below describe how to configure Traefik logs using the static configuration.

### OpenTelemetry

Traefik supports OpenTelemetry for logging. To enable OpenTelemetry, you need to set the following in the static configuration:

```yaml
experimental:
  otlpLogs: true
```

### AccessLogs

Access logs concern everything that happens to the requests handled by Traefik.

### Configuration Options

The section below describes how to configure Traefik access logs using the static configuration.

### Traefik CLF format fields

It's the default format provided by Traefik. Below the fields displayed with the Traefik CLF format:

```html
<remote_IP_address> - <client_user_name_if_available> [<timestamp>] 
"<request_method> <request_path> <request_protocol>" <HTTP_status> <content-length> 
"<request_referrer>" "<request_user_agent>" <number_of_requests_received_since_Traefik_started>
"<Traefik_router_name>" "<Traefik_server_URL>" <request_duration_in_ms>ms
```

In both CLF formats,  is the DownstreamStatus, the status sent to the client. The backend status (OriginStatus) is only available with the json format.

In both CLF formats, ` is the `ClientHost` field. When the entry point keeps an incoming `X-Forwarded-For` header, ` is the value of that header and can be a comma-separated list of addresses.

### Generic CLF format fields

Below the fields displayed with the generic CLF format:

```html
<remote_IP_address> - <client_user_name_if_available> [<timestamp>] 
"<request_method> <request_path> <request_protocol>" <HTTP_status> <content-length> 
"<request_referrer>" "<request_user_agent>"
```

### Log Rotation

Traefik does not rotate the access log file. When Traefik receives a USR1 signal, it closes and opens again the access log file. This lets an external program, such as `logrotate`, rotate the access log file.

The USR1 signal has no effect on the Traefik log file. Traefik rotates the Traefik log file with the options `log.maxSize`, `log.maxAge`, and `log.maxBackups`.

### Time Zones

Traefik will timestamp each log line in UTC time by default.

Provide time zone data to `/etc/localtime` or `/usr/share/zoneinfo` (based on your distribution) or set the environment variable TZ to the desired timezone.

Specify the field `StartLocal` by dropping the field named `StartUTC` (available on the default Common Log Format (CLF) as well as JSON): `accesslog.fields.names.StartUTC=drop`.

Example utilizing Docker Compose:

```yaml
services:
  traefik:
    image: traefik:v3.8
    environment:
      - TZ=US/Alaska
    command:
      - --accesslog.fields.names.StartUTC=drop
      - --providers.docker
    ports:
      - 80:80
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
```

### TCP Access Logs

TCP access logs concern the connections handled by the TCP routers. They are configured independently from the HTTP access logs: enabling one does not enable the other. The `observability` options of the EntryPoints and routers do not apply to them.

Traefik writes one log line per connection, in the JSON format, once the connection is closed. The fields are named after the OpenTelemetry semantic conventions attributes, and use the `traefik.` prefix when no attribute exists.

### Log Rotation

As for the HTTP access logs, when Traefik receives a USR1 signal, it closes and opens again the TCP access log file. This lets an external program, such as `logrotate`, rotate the TCP access log file. See Log Rotation for more details.

### OpenTelemetry

Traefik supports OpenTelemetry for TCP access logs. As for the HTTP access logs, it requires the `experimental.otlpLogs` option to be enabled.

The `tcpAccessLog.otlp` options are the same as the `accessLog.otlp` ones. Each field is sent as an attribute of the OpenTelemetry log record.

```yaml
experimental:
  otlpLogs: true

tcpAccessLog:
  # Keep Stdio logs alongside OTEL logging
  dualOutput: true
  otlp:
    http:
      endpoint: https://collector:4318/v1/logs
```

### Connections Not Handled by a Router

Traefik also logs the connections an EntryPoint closes before a router handles them. Their `error.type` field tells why. They have no service and no byte counts, and the other fields are only present when Traefik knows them, e.g. the `server.address` once the TLS ClientHello is read.

The connections forwarded to the HTTP routers are only part of the TCP access logs when they serve no request, as the HTTP access logs log their requests.

## Stripprefixregex

[Source · traefik/traefik](https://github.com/traefik/traefik/blob/master/docs/content/reference/routing-configuration/http/middlewares/stripprefixregex.md)

The `stripPrefixRegex` middleware strips the matching path prefix and stores it in an `X-Forwarded-Prefix` header.

Use a `stripPrefixRegex` middleware if your backend listens on the root path (`/`) but should be exposed on a specific prefix.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- traefik/traefik contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
