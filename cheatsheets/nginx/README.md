# NGINX Cheat Sheet

Serve a local health endpoint, route API paths and inspect upstream responses.

## NGINX commands

The service examples assume a systemd Linux package. Match the running binary, prefix and configuration path. Use either service-manager commands or direct signals as appropriate. The test virtual host is app.example.test.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://nginx.org/en/docs/switches.html) · 30 commands

### Binary and configuration

**Check** · Print the version on standard error.

```bash
nginx -v
```

**Check** · Inspect compiled modules and paths.

```bash
nginx -V 2>&1
```

**Check** · Review supported switches.

```bash
nginx -h
```

**Check** · Check syntax and referenced files with service privileges.

```bash
sudo nginx -t
```

**Check** · Suppress success text for automation.

```bash
sudo nginx -t -q
```

**Check** · Validate an explicit configuration path.

```bash
sudo nginx -t -c /etc/nginx/nginx.conf
```

**Check** · Test a lab configuration with a custom prefix.

```bash
nginx -p "$PWD/" -c conf/nginx.conf -t
```

**Check** · Find virtual host declarations. Treat the full configuration as sensitive.

```bash
sudo nginx -T 2>&1 | grep -E 'server_name|listen '
```

**Check** · Confirm the unit binary and reload action.

```bash
systemctl cat nginx
```

**Check** · Check whether startup is enabled.

```bash
systemctl is-enabled nginx
```

### Service lifecycle

**Check** · Inspect the service and recent log lines.

```bash
systemctl status nginx --no-pager
```

**Change** · Start the configured server.

```bash
sudo systemctl start nginx
```

**Change** · Enable automatic startup.

```bash
sudo systemctl enable nginx
```

**Change** · Reload only if validation succeeds.

```bash
sudo nginx -t && sudo systemctl reload nginx
```

**Change** · Request a graceful configuration reload directly.

```bash
sudo nginx -s reload
```

**Change** · Reopen log files after rotation.

```bash
sudo nginx -s reopen
```

**Change** · Gracefully stop a directly managed instance.

```bash
sudo nginx -s quit
```

**Change** · Restart managed workers during a maintenance window.

```bash
sudo systemctl restart nginx
```

**Check** · Review recent startup and reload events.

```bash
journalctl -u nginx --since '15 minutes ago' --no-pager
```

### Routing and performance

**Check** · Confirm a listener on TCP 443.

```bash
ss -ltn 'sport = :443'
```

**Check** · Test HTTP virtual host selection.

```bash
curl -sSI -H 'Host: app.example.test' http://127.0.0.1/
```

**Check** · Test HTTPS with the correct SNI and trusted certificate.

```bash
curl -sSI --resolve app.example.test:443:127.0.0.1 https://app.example.test/
```

**Check** · Measure response status and timing.

```bash
curl -sS -o /dev/null -w '%{http_code} %{time_starttransfer} %{time_total}\n' http://127.0.0.1/
```

**Check** · Check an HTTP upstream directly when diagnosing a 502.

```bash
curl -fsS http://127.0.0.1:9000/health
```

**Check** · Inspect negotiated compression and caching.

```bash
curl -sSI --compressed http://127.0.0.1/assets/app.js
```

**Check** · Find upstream, permission and syntax errors.

```bash
tail -n 80 /var/log/nginx/error.log
```

**Check** · Follow a log across rotations.

```bash
tail -F /var/log/nginx/access.log
```

**Check** · Count response codes in the standard combined log format.

```bash
awk '{print $9}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head
```

**Check** · Rank failing paths privately in combined logs.

```bash
awk '$9 ~ /^5/ {print $7}' /var/log/nginx/access.log | sort | uniq -c | sort -rn | head
```

**Check** · Read a locally restricted stub_status endpoint if configured.

```bash
curl -fsS http://127.0.0.1/nginx_status
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `server` | Virtual host |
| `location` | Path match |
| `proxy_pass` | Upstream URL |
| `return` | Immediate response |

## Before you start

NGINX, Python 3 and curl. Run from the extracted directory with ports 8083 and 9001 free. The sample upstream serves only the public folder.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `public/status.txt`

```text
upstream ready
```

### `nginx.conf`

```nginx
worker_processes 1;
pid logs/notes.pid;
error_log logs/error.log;
events { worker_connections 128; }
http {
  access_log logs/access.log;
  server {
    listen 127.0.0.1:8083;
    location = /health { return 200 "ok\n"; }
    location /api/ {
      proxy_set_header Host $host;
      proxy_pass http://127.0.0.1:9001/;
    }
  }
}
```

## Start the test server

```bash
mkdir -p logs
nginx -p "$PWD/" -c nginx.conf -t
nginx -p "$PWD/" -c nginx.conf
python3 -m http.server 9001 --bind 127.0.0.1 --directory public
```

Keep Python running. The trailing slash on the proxy URL replaces the matching /api/ prefix with / before forwarding.

## Compare responses and stop

```bash
curl -fsS http://127.0.0.1:8083/health
curl -fsS http://127.0.0.1:8083/api/status.txt
tail -n 2 logs/access.log
nginx -p "$PWD/" -c nginx.conf -s quit
```

Expect ok followed by upstream ready. The two requests exercise different code paths. Stop the Python server with Ctrl+C.

## Troubleshooting

**502 response** — Try the upstream directly on port 9001 and inspect logs/error.log.

**404 response** — Check the path received by Python. Omitting the final slash on proxy_pass can preserve the /api/ prefix.

## Further reading

[NGINX documentation](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)


## Practice lab

### A proxy strips the wrong prefix

Send the same path directly to the test upstream and through the proxy. Compare the upstream request lines with and without a trailing slash on proxy_pass. Include a query string and a nested path. Verify configuration syntax before reloading.

## NGINX server administration

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Logging · Debugging · Web server

### Logging

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/monitoring/logging.md)

Logging is essential for troubleshooting and understanding how traffic flows through your infrastructure. This article explains how to configure error and access logs in NGINX and NGINX Plus, customize access log formats, reduce noise with conditional logging, and forward logs to syslog for centralized collection.

#### Set up the error log

NGINX writes an error log that records issues of different severity levels. The `error_log` directive sets up the log location and severity level. The log location can be a particular file, `stderr`, or `syslog`.

#### Default path

By default, the error log is located at logs/error.log, but the absolute path depends on the operating system and installation method. You can find the path to error log by running `nginx -V` command and extracting the value of `--error-log-path=`:

```shell
nginx -V 2>&1|sed -n 's/.*--error-log-path=\([^ ]*\).*/\1/p'
```

The output depends on the operating system.

For RHEL-based, Debian, Ubuntu:

```shell
/var/log/nginx/error.log
```

For docker images, it is sent to container logs (stderr) via symlinks `/var/log/nginx/error.log -&gt; /dev/stderr`.

#### Severity level

The error severity level follows the `syslog` classification system. The log includes messages from all severity levels above the specified level.

With this setting, messages above the `warn` level are logged. That includes `warn`, `error`, `crit`, `alert`, and `emerg` levels.

For debug logging, see Debugging NGINX.

#### Error log formats

The `error_log` directive writes error messages in the standard NGINX text error-log format. In NGINX Plus, error log also supports structured JSON output via a `json` parameter:

```nginx
error_log /var/log/nginx/error.json error json;
```

Example of JSON-formatted error entry:

```json
{
  "level": "error",
  "timestamp": "2026-05-04T10:30:15.042+00:00",
  "pid": 12345,  "tid": 12345,  "cnum": 3,
  "msg": "connect() failed",
  "client": "192.168.1.10",  "server": "example.com",
  "request": "GET /api HTTP/1.1",
  "upstream": "http://127.0.0.1:8080/api",
  "errno": 111,
  "errtext": "Connection refused"
}
```

#### Error log inheritance

The default setting of the error log works globally. To override it, place the `error_log` directive in the `main` (top-level) configuration context. Settings in the `main` context are always inherited by other configuration levels (`http`, `server`, `location`). The `error_log` directive can also be specified on the `http`, `stream`, `server` and `location` levels. Settings at lower levels override the settings inherited from the higher levels. Each error message is written only once to the error log closest to the level where the error has occurred. However, if several `error_log` directives are specified on the same level, the message is written to all specified logs.

#### Set up the access log

NGINX records client requests in the access log right after the request is processed. The `access_log` directive specifies the location of the log and its format. By default, the access log is located at logs/access.log. The format of logged messages is the predefined combined format. To change the format of logged messages, use the log_format directive. The log format is defined using variables.

`$upstream_connect_time` – The time spent on establishing a connection with an upstream server

`$upstream_header_time` – The time between establishing a connection and receiving the first byte of the response header from the upstream server

`$upstream_response_time` – The time between establishing a connection and receiving the last byte of the response body from the upstream server

`$request_time` – The total time spent processing a request

All time values are measured in seconds with millisecond resolution.

When a request is processed through several servers, the variable contains several values separated by commas

When there is an internal redirect from one upstream group to another, the values are separated by semicolons

### Debugging

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/monitoring/debugging.md)

#### Introduction

Debugging helps to identify a bug in the program code if something goes wrong. It is generally used in developing or testing third-party or experimental modules.

NGINX debugging features include the debugging log and creation of a core dump file with its further backtrace.

#### Configuring NGINX Binary For Debugging

First, you will need to enable debugging in NGINX binary. NGINX Plus already provides you with _nginx-debug_ binary while NGINX Open Source requires recompilation.

#### Configuring F5 NGINX Plus Binary

Starting from Release 8, NGINX Plus ships the _nginx-debug_ binary together with the standard binary. To enable debugging in NGINX Plus, you will need to switch from _nginx_ to _nginx-debug_ binary. Open terminal and run the command:

```shell
service nginx stop && service nginx-debug start
```

When finished, enable the debugging log in the configuration file.

#### Compiling NGINX Open Source Binary

To enable debugging in NGINX Open Source, you will need to recompile it with the `--with-debug` flag specified in the configure script.

Download and unpack NGINX source files, go to the directory with the source files. See Downloading the Sources.

Get the list of NGINX configure arguments. Run the command:

```shell
    nginx -V 2>&1 | grep arguments
```

Add the `--with-debug` option to the list of configure commands and run the configure script:

```shell
    ./configure --with-debug <OTHER_CONFIGURE_ARGUMENTS>
```

Replace  with any additional configure arguments you use.

#### NGINX and Debugging Symbols

Debug symbols helps obtain additional information for debugging, such as functions, variables, data structures, source file and line number information.

NGINX by default is compiled with the “_-g_” flag that includes debug symbols.

However, if you get the “No symbol table info available” error when you run a backtrace, then debugging symbols are missing and you will need to recompile NGINX with support of debugging symbols.

include debugging symbols with the “_-g_” flag

#### Enabling Debug Logging in NGINX Configuration

The debugging log records errors and any debugging-related information and is disabled by default. To enable it, make sure NGINX is compiled to support debugging (see Configuring NGINX Binary For Debugging) and then enable it in NGINX configuration file with the `debug` parameter of the error_log directive. The debugging log may be written to a file, an allocated _buffer_ in memory, _stderr_ output, or to _syslog_.

It is recommended enabling the debugging log on the ”_main_“ level of NGINX configuration to get the full picture of what’s going on.

#### Writing the Debugging Log to a File

Writing the debugging log to a file may slow down performance under high load. Also note that the file can grow very large and quickly eat up disk space. To reduce the negative impact, you can configure the debugging log to be written into a memory buffer, or set the debugging log for particular IP addresses. See Writing the Debugging Log to Memory and Debug Log for Selected IPs for details.

Make sure your NGINX is configured with the `--with-debug` configuration option. Run the command and check if the output contains the `--with-debug` line:

```shell
    nginx -V 2>&1 | grep -- '--with-debug'
```

Find the error_log directive which is by default located in the `main` context, and change the logging level to `debug`. If necessary, change the path to the log file:

```shell
    error_log  /var/log/nginx/error.log debug;
```

### Web server

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/web-server/web-server.md)

The information in this article applies to both NGINX Open Source and NGINX Plus. For ease of reading, the remainder of the article refers to NGINX Plus only.

At a high level, configuring NGINX Plus as a web server is a matter of defining which URLs it handles and how it processes HTTP requests for resources at those URLs. At a lower level, the configuration defines a set of _virtual servers_ that control the processing of requests for particular domains or IP addresses.

Each virtual server for HTTP traffic defines special configuration instances called _locations_ that control processing of specific sets of URIs. Each location defines its own scenario of what happens to requests that are mapped to this location. NGINX Plus provides full control over this process. Each location can proxy the request or return a file. In addition, the URI can be modified, so that the request is redirected to another location or virtual server. Also, a specific error code can be returned and you can configure a specific page to correspond to each error code.

#### Set Up Virtual Servers

The NGINX Plus configuration file must include at least one server directive to define a virtual server. When NGINX Plus processes a request, it first selects the virtual server that will serve the request.

A virtual server is defined by a `server` directive in the `http` context, for example:

```nginx
http {
    server {
        # Server configuration
    }
}
```

It is possible to add multiple `server` directives into the `http` context to define multiple virtual servers.

The `server` configuration block usually includes a listen directive to specify the IP address and port (or Unix domain socket and path) on which the server listens for requests. Both IPv4 and IPv6 addresses are accepted; enclose IPv6 addresses in square brackets.

If a port is omitted, the standard port is used. Likewise, if an address is omitted, the server listens on all addresses. If the `listen` directive is not included at all, the “standard” port is `80/tcp` and the “default” port is `8000/tcp`, depending on superuser privileges.

If there are several servers that match the IP address and port of the request, NGINX Plus tests the request’s `Host` header field against the server_name directives in the `server` blocks. The parameter to `server_name` can be a full (exact) name, a wildcard, or a regular expression. A wildcard is a character string that includes the asterisk (`*`) at its beginning, end, or both; the asterisk matches any sequence of characters. NGINX Plus uses the Perl syntax for regular expressions; precede them with the tilde (``). This example illustrates an exact name.

```nginx
server {
    listen      80;
    server_name example.org www.example.org;
    #...
}
```

Longest wildcard starting with an asterisk, such as `*.example.org`

Longest wildcard ending with an asterisk, such as `mail.*`

First matching regular expression (in order of appearance in the configuration file)

If the `Host` header field does not match a server name, NGINX Plus routes the request to the default server for the port on which the request arrived. The default server is the first one listed in the nginx.conf file, unless you include the `default_server` parameter to the `listen` directive to explicitly designate a server as the default.

```nginx
server {
    listen 80 default_server;
    #...
}
```

## Reverse proxy · New relic plugin · Content caching

### Reverse proxy

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/web-server/reverse-proxy.md)

#### Introduction

Proxying is typically used to distribute the load among several servers, seamlessly show content from different websites, or pass requests for processing to application servers over protocols other than HTTP.

#### Passing a Request to a Proxied Server

Sends the request to a specified proxy server

Sends the response back to the client.

It is possible to proxy requests to an HTTP server (another NGINX server or any other server) or a non-HTTP server (which can run an application developed with a specific framework, such as PHP or Python) using a specified protocol. Supported protocols include FastCGI, uwsgi, SCGI, and memcached.

To pass a request to an HTTP proxied server, the proxy_pass directive is specified inside a location. For example:

```nginx
location /some/path/ {
    proxy_pass http://www.example.com/link/;
}
```

This example configuration results in passing all requests processed in this location to the proxied server at the specified address. This address can be specified as a domain name or an IP address. The address may also include a port:

```nginx
location ~ \.php {
    proxy_pass http://127.0.0.1:8000;
}
```

Note that in the first example above, the address of the proxied server is followed by a URI, `/link/`. If the URI is specified along with the address, it replaces the part of the request URI that matches the location parameter.

For example, the request with the /some/path/page.html URI will be proxied to  However, if the address is specified without a URI, or it is not possible to determine the part of URI to be replaced, the full request URI is passed (possibly, modified).

fastcgi_pass passes a request to a FastCGI server

uwsgi_pass passes a request to a uwsgi server

scgi_pass passes a request to an SCGI server

memcached_pass passes a request to a memcached server

Note that in these cases, the rules for specifying addresses may be different. You may also need to pass additional parameters to the server (see the reference documentation for more detail).

The proxy_pass directive can also be used to pass requests to a named group of servers. In this case, requests are distributed among the servers in the group according to the specified method.

#### Passing Request Headers

By default, NGINX modifies two header fields in proxied requests, “Host” and “Connection”, and eliminates the header fields whose values are empty strings. “Host” is set to the value of the `$proxy_host` variable, and “Connection” is set to `close`.

To change these settings, as well as modify other header fields, use the proxy_set_header directive. This directive can be specified in a location or higher. It can also be specified in a particular server context or in the http block. For example:

```nginx
location /some/path/ {
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_pass http://localhost:8000;
}
```

In this configuration the “Host” field is set to the $host variable.

To prevent a header field from being passed to the proxied server, set it to an empty string as follows:

```nginx
location /some/path/ {
    proxy_set_header Accept-Encoding "";
    proxy_pass http://localhost:8000;
}
```

#### Configuring Buffers

By default NGINX buffers responses from proxied servers. A response is stored in the internal buffers and is not sent to the client until the whole response is received. Buffering helps to optimize performance with slow clients, which can waste proxied server time if the response is passed from NGINX to the client synchronously. However, when buffering is enabled NGINX allows the proxied server to process responses quickly, while NGINX stores the responses for as much time as the clients need to download them.

### New relic plugin

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/monitoring/new-relic-plugin.md)

In March, 2013 we released the first version of the “nginx web server” plug‑in for New Relic monitoring of the NGINX Open Source software and F5 NGINX Plus. Since then, we’ve received lots of interest from users – we greatly appreciate it! The plug‑in continues to be one of the most popular New Relic plug‑ins, in spite of the few things that (we believe!) could be improved. If you don’t already have a New Relic account, sign up.

We selected Ruby as the base language for the original plug‑in, because the New Relic platform itself is written in Ruby, the API was not yet published, and many things were changing quickly.

Later, after the launch of the New Relic platform, we continued to work on adding a number of improvements based on users’ feedback and our own vision of how to improve the overall usability of the NGINX monitoring plug‑in, and realized the need for further changes.

The plug‑in is rewritten in Python. You no longer need to install Ruby.

The plug‑in is finally packaged. There are prebuilt packages for RHEL/CentOS‑based and Debian/Ubuntu‑based systems. An included init script enables you to easily set up autostart of the plug‑in.

Servers – Additional summary counters for virtual servers whose `server` configuration block includes the status_zone directive

Cache – Cumulative stats for all configured caches

Verbose logging is enabled by default.

#### Installation

Download the plug‑in and installation instructions.

Your New Relic license key in the `newrelic_license_key` statement in the `global` section.

`name` – NGINX instance name in the New Relic UI.

`url` – Full URL to the corresponding instance. The plug‑in accepts source data in the format generated when the stub_status directive is included in the configuration of NGINX or NGINX Plus. It also supports the JSON‑formatted output generated when the api directive is included in an NGINX Plus configuration.

You can include the optional `http_user` and `http_pass` statements to set HTTP basic authentication credentials in cases where the corresponding location is protected by the NGINX auth_basic directive.

The default log file is /var/log/nginx-nr-agent.log.

You can manage the plug‑in with an init script. Run the `service` `nginx-nr-agent` command with the `start`, `stop`, or `status` argument to start, stop, or display the status of the plug‑in, respectively.

When started from an init script, the plug‑in daemon runs as the `nobody` user.

`-c`, `--config` – Path to configuration file

`-p`, `--pidfile`&gt; – Path to PID file

`-f`, `--foreground` – Do not detach from terminal (useful for debugging)

### Content caching

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/content-cache/content-caching.md)

#### Overview

When caching is enabled, F5 NGINX Plus saves responses in a disk cache and uses them to respond to clients without having to proxy requests for the same content every time.

#### Enable the Caching of Responses

Note that the size defined by the `keys_zone` parameter does not limit the total amount of cached response data. Cached responses themselves are stored with a copy of the metadata in specific files on the filesystem. To limit the amount of cached response data, include the `max_size` parameter to the `proxy_cache_path` directive. (But note that the amount of cached data can temporarily exceed this limit, as described in the following section.)

#### NGINX Processes Involved in Caching

The cache manager is activated periodically to check the state of the cache. If the cache size exceeds the limit set by the `max_size` parameter to the `proxy_cache_path` directive, the cache manager removes the data that was accessed least recently. As previously mentioned, the amount of cached data can temporarily exceed the limit during the time between cache manager activations.

`loader_threshold` – Duration of an iteration, in milliseconds (by default, `200`)

`loader_files` – Maximum number of items loaded during one iteration (by default, `100`)

`loader_sleep` – Delay between iterations, in milliseconds (by default, `50`)

```nginx
proxy_cache_path /data/nginx/cache keys_zone=mycache:10m loader_threshold=300 loader_files=200;
```

#### Specify Which Requests to Cache

To change the request characteristics used in calculating the key, include the `proxy_cache_key` directive:

```nginx
proxy_cache_key "$host$request_uri$cookie_user";
```

To define the minimum number of times that a request with the same key must be made before the response is cached, include the `proxy_cache_min_uses` directive:

```nginx
proxy_cache_min_uses 5;
```

To cache responses to requests with methods other than `GET` and `HEAD`, list them along with `GET` and `HEAD` as parameters to the `proxy_cache_methods` directive:

```nginx
proxy_cache_methods GET HEAD POST;
```

#### Limit or Disable Caching

To limit how long cached responses with specific status codes are considered valid, include the `proxy_cache_valid` directive:

```nginx
proxy_cache_valid 200 302 10m;
proxy_cache_valid 404      1m;
```

In this example, responses with the code `200` or `302` are considered valid for 10 minutes, and responses with code `404` are valid for 1 minute. To define the validity time for responses with all status codes, specify `any` as the first parameter:

```nginx
proxy_cache_valid any 5m;
```

To define conditions under which NGINX Plus does not send cached responses to clients, include the `proxy_cache_bypass` directive. Each parameter defines a condition and consists of a number of variables. If at least one parameter is not empty and does not equal “`0`” (zero), NGINX Plus does not look up the response in the cache, but instead forwards the request to the backend server immediately.

```nginx
proxy_cache_bypass $cookie_nocache $arg_nocache$arg_comment;
```

To define conditions under which NGINX Plus does not cache a response at all, include the `proxy_no_cache` directive, defining parameters in the same way as for the `proxy_cache_bypass` directive.

```nginx
proxy_no_cache $http_pragma $http_authorization;
```

#### Purge Content From The Cache

NGINX makes it possible to remove outdated cached files from the cache. This is necessary for removing outdated cached content to prevent serving old and new versions of web pages at the same time. The cache is purged upon receiving a special “purge” request that contains either a custom HTTP header, or the HTTP `PURGE` method.

## HTTP connect proxy · TCP health check · UDP health check

### HTTP connect proxy

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/web-server/http-connect-proxy.md)

In corporate networks, NGINX Plus R36 and later can be configured as a forward proxy server, facilitating client access to external resources. A forward proxy operates between internal clients and the global network, enabling centralized traffic control.

Unlike a reverse proxy that protects servers, upstreams, or services, forward proxy serves client requests and regulates their access to the external resources. To enable this functionality, the HTTP `CONNECT` method is used to establish a secure tunnel between the client and the proxy server (NGINX Plus). This tunnel permits the transmission of HTTPS traffic and other protocols, such as SSH or FTP, through the proxy.

#### Enable HTTP CONNECT proxy

To enable the HTTP `CONNECT` forward proxy, add the `tunnel_pass` directive that turns on the forward proxy functionality within the `server` or `location` blocks.

The `tunnel_pass` directive can be used without any parameters. The default value is `$host`:`$request_port` variables: all requests are automatically forwarded to external resources based on the host and the port which we are trying to access.

The `tunnel_pass` directive is a content handling directive (similar to `proxy_pass`), and if specified for the `server` block, will not be inherited by corresponding `location` blocks. If you have a location that implements any other NGINX Plus capabilities within the forward proxy, you will need to enable the `tunnel_pass` for this `location` as well. See Disable other HTTP methods.

```nginx
server {
    listen 10.10.1.11:3128;

    tunnel_pass;
}
```

In this basic configuration, the client establishes a tunnel with NGINX Plus, sends the HTTP `CONNECT` method to the specified port `3128` which is standard for forward proxying, and if successful, responds with `200 OK`. The tunnel is established and the client can perform the TLS handshake and get the response.

#### Disable other HTTP methods

As soon as the `CONNECT` method is enabled, all other methods such as `GET`, `POST` are not applicable in this mode. Rejecting them ensures that only tunnel requests are allowed thus improving security.

You can create a rule with the `if` directive to deny all HTTP methods except `CONNECT`, If a client uses any other method, NGINX Plus returns the `403` error code:

```nginx
server {
    listen 10.10.1.11:3128;

    # Handle other methods
    location / {
        if ($request_method != CONNECT) {
            return 403 "Forbidden: allows only CONNECT method";
        }

    # allow CONNECT requests
    tunnel_pass;
    }
}
```

Note that in the example the `tunnel_pass` directive is specified inside the `location` block. Since `tunnel_pass` is a content handling directive, when it is specified for the `server` block, it is not inherited by nested locations.

#### Enable logging

For testing, debugging and monitoring purposes you can configure error and access logs.

On the `http` level, specify the `log_format` directive, give the log a name (for example, `http_connect`), and include the metrics:

```nginx
   log_format http_connect  '$remote_addr [$time_local] '
                            '$request_method $host:$request_port $status '
                            '$upstream_addr $bytes_sent $upstream_connect_time '
                            '$request_time "$http_user_agent"';
```

Specify the `error_log` and `access_log` directives on the same configuration level where the `tunnel_pass` directive is defined:

```nginx
   access_log logs/connect_access.log http_connect;
   error_log  logs/connect_error.log;
```

#### Test the configuration

This example sums up the steps above: it enables logging for the `location` block which denies all HTTP methods except `CONNECT` and where the `tunnel_pass` directive is specified:

```nginx
   log_format http_connect  '$remote_addr [$time_local] '
                            '$request_method $host:$request_port $status '
                            '$upstream_addr $bytes_sent $upstream_connect_time '
                            '$request_time "$http_user_agent"';
   server {
       listen 10.10.1.11:3128;

       location / {
           if ($request_method != CONNECT) {
               return 403 "Forbidden: allows only CONNECT method";
           }

       tunnel_pass;

       access_log logs/connect_access.log http_connect;
       error_log  logs/connect_error.log;
       }
   }
```

Test NGINX configuration for syntax validity and apply the changes:

```nginx
   nginx -t && nginx -s reload
```

Send a test request with the `curl` command:

```shell
   curl -v -x 10.10.1.11:3128 https://example.com
```

Check the access log to see the result of the command:

```shell
   tail -n 100 /logs/connect_access.log
```

The result shows that the client (`10.10.1.240`) successfully established a connection (`200`) to the destination server (`example.com:443` resolved to `127.456.789.0:443`).

#### Access control

by ports and port ranges with the `num_map` module (NGINX Plus R36)

by IP addresses with the `geo` module

by hostnames with the `map` module

### TCP health check

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/load-balancer/tcp-health-check.md)

#### Introduction

NGINX and F5 NGINX Plus can continually test your TCP upstream servers, avoid the servers that have failed, and gracefully add the recovered servers into the load‑balanced group.

#### Prerequisites

You have configured an upstream group of TCP servers in the `stream` context, for example:

```nginx
    stream {
        #...
        upstream stream_backend {
            server backend1.example.com:12345;
            server backend2.example.com:12345;
            server backend3.example.com:12345;
       }
        #...
    }
```

You have configured a server that passes TCP connections to the server group:

```nginx
    stream {
        #...
        server {
            listen     12345;
            proxy_pass stream_backend;
        }
        #...
    }
```

#### Passive TCP Health Checks

If an attempt to connect to an upstream server times out or results in an error, NGINX Open Source or NGINX Plus can mark the server as unavailable and stop sending requests to it for a defined amount of time. To define the conditions under which NGINX considers an upstream server unavailable, include the following parameters to the `server` directive

`fail_timeout` – The amount of time within which a specified number of connection attempts must fail for the server to be considered unavailable. Also, the amount of time that NGINX considers the server unavailable after marking it so.

`max_fails` – The number of failed attempts that happen during the specified time for NGINX to consider the server unavailable.

The default values are `10` seconds and `1` attempt. So if a connection attempt times out or fails at least once in a 10‑second period, NGINX marks the server as unavailable for 10 seconds. The example shows how to set these parameters to 2 failures within 30 seconds:

```nginx
upstream stream_backend {
    server backend1.example.com:12345 weight=5;
    server backend2.example.com:12345 max_fails=2 fail_timeout=30s;
    server backend3.example.com:12346 max_conns=3;
}
```

#### Server Slow Start

A recently recovered upstream server can be easily overwhelmed by connections, which may cause the server to be marked as unavailable again. Slow start allows an upstream server to gradually recover its weight from zero to its nominal value after it has been recovered or became available. This can be done with the `slow_start` parameter of the upstream `server` directive:

```nginx
upstream backend {
    server backend1.example.com:12345 slow_start=30s;
    server backend2.example.com;
    server 192.0.0.1 backup;
}
```

Note that if there is only a single server in a group, the `slow_start` parameter is ignored and the server is never marked unavailable. Slow start is exclusive to NGINX Plus.

#### Active TCP Health Checks

Health checks can be configured to test a wide range of failure types. For example, NGINX Plus can continually test upstream servers for responsiveness and avoid servers that have failed.

NGINX Plus sends special health check requests to each upstream server and checks for a response that satisfies certain conditions. If a connection to the server cannot be established, the health check fails, and the server is considered unhealthy. NGINX Plus does not proxy client connections to unhealthy servers. If several health checks are configured for an upstream group, the failure of any check is enough to consider the corresponding server unhealthy.

Specify a _shared memory zone_ – a special area where the NGINX Plus worker processes share state information about counters and connections. Add the `zone` directive to the upstream server group and specify the zone name (here, stream_backend) and the amount of memory (64 KB):

```nginx
    stream {
        #...
        upstream stream_backend {
            zone   stream_backend 64k;
            server backend1.example.com:12345;
            server backend2.example.com:12345;
            server backend3.example.com:12345;
        }
        #...
    }
```

Enable active health checks for the upstream group with the `health_check` directive:

```nginx
    stream {
        #...
        server {
            listen        12345;
            proxy_pass    stream_backend;
            health_check;
            #...
        }
    }
```

If necessary, reduce a timeout between two consecutive health checks with the `health_check_timeout` directive. This directive overrides the `proxy_timeout` value for health checks, as for health checks this timeout needs to be significantly shorter:

```nginx
    stream {
        #...
        server {
            listen               12345;
            proxy_pass           stream_backend;
            health_check;
            health_check_timeout 5s;
        }
    }
```

By default, NGINX Plus sends health check messages to the port specified by the `server` directive in the `upstream` block. You can specify another port for health checks, which is particularly helpful when monitoring the health of many services on the same host. To override the port, specify the `port` parameter of the `health_check` directive:

```nginx
    stream {
        #...
        server {
            listen               12345;
            proxy_pass           stream_backend;
            health_check         port=12346;
            health_check_timeout 5s;
        }
    }
```

### UDP health check

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/load-balancer/udp-health-check.md)

NGINX Plus can continually test your upstream servers that handle UDP network traffic (DNS, RADIUS, syslog), avoid the servers that have failed, and gracefully add the recovered servers into the load‑balanced group.

#### Prerequisites

You have configured a server that passes UDP datagrams to the upstream server group:

```nginx
    stream {
        #...
        server {
            listen          53 udp;
            proxy_pass      dns_upstream;
            proxy_timeout   1s;
            proxy_responses 1;
            error_log       logs/dns.log;
        }
        #...
    }
```

#### Passive UDP health checks

NGINX Open Source or F5 NGINX Plus can mark the server as unavailable and stop sending UDP datagrams to it for some time if the server replies with an error or times out.

The number of consecutive failed connection attempts within a certain time period is set with the `max_fails` parameter for an `upstream server` (default value is `1`).

The time period is set with the `fail_timeout` parameter (default value is `10` seconds). The parameter also sets the amount of time that NGINX considers the server unavailable after marking it so.

So if a connection attempt times out or fails at least once in a 10‑second period, NGINX marks the server as unavailable for 10 seconds. The example shows how to set these parameters to 2 failures within 60 seconds:

```nginx
upstream dns_upstream {
    server 192.168.136.130:53 fail_timeout=60s;
    server 192.168.136.131:53 fail_timeout=60s;
}
```

#### Active UDP health checks

Active Health Checks allow testing a wider range of failure types and are available only for NGINX Plus. For example, instead of waiting for an actual TCP request from a DNS client to fail before marking the DNS server as down (as in passive health checks), NGINX Plus will send special health check requests to each upstream server and check for a response that satisfies certain conditions. If a connection to the server cannot be established, the health check fails, and the server is considered unhealthy. NGINX Plus does not proxy client connections to unhealthy servers. If more than one health check is defined, the failure of any check is enough to consider the corresponding upstream server unhealthy.

In the upstream group, specify a _shared memory zone_ with the `zone` directive – a special area where the NGINX Plus worker processes share state information about counters and connections. In the `zone` directive, specify the zone _name_ (`dns_zone` in the example) and the zone _size_ (`64k` in the example):

```nginx
    stream {
        #...
        upstream dns_upstream {
            zone   dns_zone 64k;
            server 192.168.136.130:53;
            server 192.168.136.131:53;
            server 192.168.136.132:53;
        }
        #...
    }
```

In the `server` block that forwards traffic to the upstream group (via `proxy_pass`), specify the `udp` parameter to the `health_check` directive:

```nginx
    stream {
        #...
        server {
             listen       53 udp;
             proxy_pass   dns_upstream;
             health_check udp;
        }
        #...
    }
```

#### Fine-Tuning UDP Health Checks

You can fine‑tune the health check by specifying the following parameters to the `health_check` directive:

```nginx
server {
    listen       53 udp;
    proxy_pass   dns_upstream;
    health_check interval=20 passes=2 fails=2 udp;
}
```

#### NTP health checks

To fine‑tune health checks for NTP, you should specify both `send` and `expect` parameters with the following text strings:

```nginx
match ntp {
    send \xe3\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00;
    expect ~* \x24;
}
```

#### DNS health checks

DNS health checks can be enhanced to perform real DNS lookup queries. You can craft a valid DNS query packet, send it to the upstream server, and inspect the response to determine health.

Creating a CNAME test record on your DNS server.

Crafting a raw DNS query packet to be sent by NGINX Plus.

Validating the expected response using the `match` block, where the `send` parameter represents a raw DNS query packet, and `expect` represents the value of the CNAME record.

#### Create a CNAME record

First, create a CNAME record on your DNS server for a health check that points to the target website.

## HTTP health check · HTTP load balancer · Serving static content

### HTTP health check

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/load-balancer/http-health-check.md)

#### Introduction

NGINX and F5 NGINX Plus can continually test your upstream servers, avoid the servers that have failed, and gracefully add the recovered servers into the load‑balanced group.

#### Prerequisites

For passive health checks, NGINX Open Source or NGINX Plus

For active health checks and the live activity monitoring dashboard, NGINX Plus

A load‑balanced group of HTTP upstream servers

#### Passive Health Checks

For passive health checks, NGINX and NGINX Plus monitor transactions as they happen, and try to resume failed connections. If the transaction still cannot be resumed, NGINX Open Source and NGINX Plus mark the server as unavailable and temporarily stop sending requests to it until it is marked active again.

`fail_timeout` – Sets the time during which a number of failed attempts must happen for the server to be marked unavailable, and also the time for which the server is marked unavailable (default is 10 seconds).

`max_fails` – Sets the number of failed attempts that must occur during the `fail_timeout` period for the server to be marked unavailable (default is 1 attempt).

```nginx
upstream backend {
    server backend1.example.com;
    server backend2.example.com max_fails=3 fail_timeout=30s;
}
```

Note that if there is only a single server in a group, the `fail_timeout` and `max_fails` parameters are ignored and the server is never marked unavailable.

#### Server Slow Start

A recently recovered server can be easily overwhelmed by connections, which may cause the server to be marked as unavailable again. Slow start allows an upstream server to gradually recover its weight from zero to its nominal value after it has been recovered or became available. This can be done with the `slow_start` parameter of the upstream `server` directive:

```nginx
upstream backend {
    server backend1.example.com slow_start=30s;
    server backend2.example.com;
    server 192.0.0.1 backup;
}
```

#### Active Health Checks

NGINX Plus can periodically check the health of upstream servers by sending special health‑check requests to each server and verifying the correct response.

In the `location` that passes requests (`proxy_pass`) to an upstream group, include the `health_check` directive:

```nginx
   server {
       location / {
           proxy_pass http://backend;
           health_check;
       }
   }
```

This snippet defines a server that passes all requests (`location /`) to the upstream group called `backend`. It also enables advanced health monitoring with the `health_check` directive: by default, every five seconds NGINX Plus sends a request for "/" to each server in the `backend` group. If any communication error or timeout occurs (the server responds with a status code outside the range from `200` through `399`) the health check fails. The server is marked as unhealthy, and NGINX Plus does not send client requests to it until it once again passes a health check.

Optionally you can specify another port for health checks, for example, for monitoring health of many services on the same host. Specify a new port with the `port` parameter of the `health_check` directive:

```nginx
   server {
       location / {
           proxy_pass   http://backend;
           health_check port=8080;
       }
   }
```

In the upstream server group, define a shared memory zone with the `zone` directive:

```nginx
   http {
       upstream backend {
           zone backend 64k;
           server backend1.example.com;
           server backend2.example.com;
           server backend3.example.com;
           server backend4.example.com;
       }
   }
```

The zone is shared among all worker processes and stores the configuration of the upstream group. This enables the worker processes to use the same set of counters to keep track of responses from the servers in the group.

The defaults for active health checks can be overridden with parameters to the `health_check` directive:

```nginx
   location / {
       proxy_pass   http://backend;
       health_check interval=10 fails=3 passes=2;
   }
```

Here, the `interval` parameter increases the delay between health checks from the default 5 seconds to 10 seconds. The `fails` parameter requires the server to fail three health checks to be marked as unhealthy (up from the default one). Finally, the `passes` parameter means the server must pass two consecutive checks to be marked as healthy again instead of the default one.

### HTTP load balancer

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/load-balancer/http-load-balancer.md)

#### Overview

Load balancing across multiple application instances is a common technique for optimizing resource utilization, maximizing throughput, reducing latency, and improving fault‑tolerance.

NGINX and NGINX Plus provide Layer 7 (application layer) load balancing for HTTP and HTTPS traffic. You can choose from multiple load-balancing algorithms, ranging from basic Round Robin to more advanced methods such as Least Connections, Least Time, and hashing-based methods. NGINX Plus adds more capabilities such as slow-start, which gracefully reintroduces recovered servers, and session persistence (“sticky” sessions) which routes a client’s requests to the same upstream server.

For Layer 4 or transport-layer load balancing, see TCP and UDP Load Balancing.

#### Proxy HTTP traffic to a group of servers

Use NGINX or NGINX Plus to load balance across a group of servers. First, define the group of servers with the `upstream` directive. Place the directive in the `http` context.

Servers in the group are configured using the `server` directive (not to be confused with the `server` block that defines a virtual server running on NGINX). For example, the following configuration defines a group named backend and consists of three server configurations. This may resolve to more than three actual servers:

```nginx
http {
    upstream backend {
        server backend1.example.com weight=5;
        server backend2.example.com;
        server 192.0.0.1 backup;
    }
}
```

To pass requests to a server group, the name of the group is specified in the `proxy_pass` directive. If using an alternate protocol such as fastcgi, use that protocol's pass directive instead. The list of alternate pass directives is: `fastcgi_pass`, `memcached_pass`, `scgi_pass`, `uwsgi_pass`.

In the next example, a virtual server running on NGINX passes all requests to the backend upstream group defined in the previous example:

```nginx
server {
    location / {
        proxy_pass http://backend;
    }
}
```

#### Choose a load balancing method

NGINX Open Source supports five load balancing methods: Round Robin, Least Connections, Least Time, IP Hash, and Generic Hash. NGINX Plus supports six load balancing methods: all of the above, plus Random.

Round Robin – Requests are distributed evenly across the servers, with server weights taken into consideration. This method is used by default; there is no directive for enabling it.

```nginx
    upstream backend {
       # no load balancing method is specified for Round Robin
       server backend1.example.com;
       server backend2.example.com;
    }
```

Least Connections – A request is sent to the server with the least number of active connections. This method also takes server weights into consideration.

```nginx
    upstream backend {
        least_conn;
        server backend1.example.com;
        server backend2.example.com;
    }
```

IP Hash – The server to which a request is sent is determined from the client IP address. In this case, either the first three octets of the IPv4 address or the whole IPv6 address is used to calculate the hash value. The method guarantees that requests from the same address get to the same server unless it is not available.

```nginx
    upstream backend {
        ip_hash;
        server backend1.example.com;
        server backend2.example.com;
    }
```

If one of the servers needs to be temporarily removed from the load‑balancing rotation, it can be marked with the down parameter. This preserves the current hashing of client IP addresses. Requests that were to be processed by this server are automatically sent to the next server in the group.

```nginx
    upstream backend {
        server backend1.example.com;
        server backend2.example.com;
        server backend3.example.com down;
    }
```

Generic Hash – The server to which a request is sent is determined from a user‑defined key. This key can be a text string, a variable, or a combination. For example, the key may be a paired source IP address and port. This example uses a URI:

```nginx
    upstream backend {
        hash $request_uri consistent;
        server backend1.example.com;
        server backend2.example.com;
    }
```

The optional consistent parameter to the `hash` directive enables ketama consistent‑hash load balancing. Requests are evenly distributed across all upstream servers based on the user‑defined hashed key value. If an upstream server is added to or removed from an upstream group, only a few keys are remapped, which minimizes cache misses. This is useful for load balancing cache servers or other applications that accumulate state.

### Serving static content

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/web-server/serving-static-content.md)

This section describes how to configure NGINX and F5 NGINX Plus to serve static content, how to define which paths are searched to find requested files, how to set up index files, and how to tune NGINX and NGINX Plus, as well as the kernel, for optimal performance.

#### Root Directory and Index Files

Here, NGINX searches for a URI that starts with `/images/` in the `/www/data/images/` directory in the file system. But if the URI ends with the `.mp3` or `.mp4` extension, NGINX instead searches for the file in the `/www/media/` directory because it is defined in the matching `location` block.

If a request ends with a slash, NGINX treats it as a request for a directory and tries to find an index file in the directory. The index directive defines the index file’s name (the default value is `index.html`). To continue with the example, if the request URI is `/images/some/path/`, NGINX delivers the file `/www/data/images/some/path/index.html` if it exists. If it does not, NGINX returns HTTP code `404 (Not Found)` by default. To configure NGINX to return an automatically generated directory listing instead, include the `on` parameter to the autoindex directive:

```nginx
location /images/ {
    autoindex on;
}
```

You can list more than one filename in the `index` directive. NGINX searches for files in the specified order and returns the first one it finds.

```nginx
location / {
    index index.$geo.html index.htm index.html;
}
```

The `$geo` variable used here is a custom variable set through the geo directive. The value of the variable depends on the client’s IP address.

```nginx
location / {
    root /data;
    index index.html index.php;
}

location ~ \.php {
    fastcgi_pass localhost:8000;
    #...
}
```

Here, if the URI in a request is `/path/`, and `/data/path/index.html` does not exist but `/data/path/index.php` does, the internal redirect to `/path/index.php` is mapped to the second location. As a result, the request is proxied.

#### Trying Several Options

The try_files directive can be used to check whether the specified file or directory exists; NGINX makes an internal redirect if it does, or returns a specified status code if it doesn’t. For example, to check the existence of a file corresponding to the request URI, use the `try_files` directive and the `$uri` variable as follows:

```nginx
server {
    root /www/data;

    location /images/ {
        try_files $uri /images/default.gif;
    }
}
```

The file is specified in the form of the URI, which is processed using the `root` or `alias` directives set in the context of the current location or virtual server. In this case, if the file corresponding to the original URI doesn’t exist, NGINX makes an internal redirect to the URI specified by the last parameter, returning `/www/data/images/default.gif`.

The last parameter can also be a status code (directly preceded by the equals sign) or the name of a location. In the following example, a `404` error is returned if none of the parameters to the `try_files` directive resolve to an existing file or directory.

```nginx
location / {
    try_files $uri $uri/ $uri.html =404;
}
```

In the next example, if neither the original URI nor the URI with the appended trailing slash resolve into an existing file or directory, the request is redirected to the named location which passes it to a proxied server.

```nginx
location / {
    try_files $uri $uri/ @backend;
}

location @backend {
    proxy_pass http://backend.example.com;
}
```

#### Optimize Performance for Serving Content

Loading speed is a crucial factor of serving any content. Making minor optimizations to your NGINX configuration may boost the productivity and help reach optimal performance.

#### Enable sendfile

By default, NGINX handles file transmission itself and copies the file into the buffer before sending it. Enabling the sendfile directive eliminates the step of copying the data into the buffer and enables direct copying data from one file descriptor to another. Alternatively, to prevent one fast connection from entirely occupying the worker process, you can use the sendfile_max_chunk directive to limit the amount of data transferred in a single `sendfile()` call (in this example, to `1` MB):

```nginx
location /mp3 {
    sendfile           on;
    sendfile_max_chunk 1m;
    #...
}
```

## TCP UDP load balancer · Live activity monitoring · App gateway uwsgi django

### TCP UDP load balancer

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/load-balancer/tcp-udp-load-balancer.md)

#### Introduction

Load balancing is a traffic management technique that efficiently distributes network traffic across multiple backend servers.

NGINX Plus and NGINX Open Source provide Layer 4 (transport layer) proxying and load balancing for both Transmission Control Protocol (TCP) and User Datagram Protocol (UDP) traffic. TCP is a connection-oriented protocol used by services such as LDAP, MySQL, and RTMP. UDP is commonly used by non-transactional, latency-sensitive services such as DNS, syslog, and RADIUS.

For Layer 7, or application-layer HTTP load balancing, see HTTP Load Balancing.

#### Prerequisites

NGINX Plus (no extra build steps required) or NGINX Open Source (either built with the `--with-stream` configuration flag or loaded as a dynamic module).

An application, database, or service that communicates over TCP or UDP

Upstream servers, each running the same instance of the application, database, or service

#### Configuring reverse proxy

First, you will need to configure _reverse proxy_ so that NGINX Plus or NGINX Open Source can forward TCP connections or UDP datagrams from clients to an upstream group or a proxied server.

If the proxy server has several network interfaces, you can optionally configure NGINX to use a particular source IP address when connecting to an upstream server. This may be useful if a proxied server behind NGINX is configured to accept connections from particular IP networks or IP address ranges.

#### Configuring TCP or UDP load balancing

Make sure that the name of the upstream group is referenced by a `proxy_pass` directive, like those configured above for reverse proxy.

Least Connections – NGINX selects the server with the smaller number of current active connections.

`connect` – Time to connect to the upstream server

`first_byte` – Time to receive the first byte of data

```nginx
      upstream stream_backend {
          least_time first_byte;
          server backend1.example.com:12345;
          server backend2.example.com:12345;
          server backend3.example.com:12346;
      }
```

Hash – NGINX selects the server based on a user‑defined key, for example, the source IP address (`$remote_addr`):

```nginx
     upstream stream_backend {
         hash $remote_addr;
         server backend1.example.com:12345;
         server backend2.example.com:12345;
         server backend3.example.com:12346;
     }
```

The `Hash` load‑balancing method is also used to configure _session persistence_. As the hash function is based on client IP address, connections from a given client are always passed to the same server unless the server is down or otherwise unavailable. Specify an optional `consistent` parameter to apply the ketama consistent hashing method:

```nginx
     hash $remote_addr consistent;
```

### Live activity monitoring

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/monitoring/live-activity-monitoring.md)

#### About Live Activity Monitoring

The interactive Dashboard page: a real-time live activity monitoring interface that shows key load and performance metrics of your server infrastructure.

The NGINX Plus REST API: an interface that can obtain extended status information, reset statistics, manage upstream servers on-the-fly, and manage the key-value store. With the API, you can connect NGINX Plus status information to third-party tools that support the JSON interface, such as New Relic, or to your own dashboard.

#### Prerequisites

A supported release of NGINX Plus, for the NGINX Plus REST API and the Dashboard

Data for statistics (see Gathering Data to Appear in Statistics)

#### Gathering Data to Appear in Statistics

In order to collect data from virtual servers, upstream server groups, or cache zones, you will need to *enable shared memory zones* for the objects you want to collect data for. A shared memory zone stores configuration and runtime state information referenced by NGINX worker processes.

To make an upstream server group to appear in statistics, specify the `zone` directive per each `upstream` block:

```nginx
    upstream backend {
        zone   backend 64k;
        server backend1.example.com;
        server backend2.example.com;
    }
```

To make health checks appear in statistics, make sure that health checks are enabled with the `health_check` directive and the server group resides in the shared memory. See HTTP Health Checks and TCP Health Checks for more information.

To make cluster information appear in the Dashboard, make sure that F5 NGINX Plus instances are organized in the cluster and zone synchronization is enabled on each instance. See Runtime State Sharing in a Cluster for details.

Make sure the shared memory zone has sufficient capacity. When new metrics are added to the API, you may need to review and increase the sizes of existing shared memory zones.

When finished, save and exit configuration file.

#### Configuring the API

In the `http` context, specify a `server` block that will be responsible for the API:

```nginx
    http {
        server {
            # your api configuration will be here
        }
    }
```

### App gateway uwsgi django

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/web-server/app-gateway-uwsgi-django.md)

#### Introduction

NGINX is a high‑performance, scalable, secure, and reliable web server and a reverse proxy. NGINX uses web acceleration techniques to manage HTTP connections and traffic. Features like load balancing, SSL termination, connection and request policing, static content offload, and content caching help users build reliable websites.

NGINX acts as a secure application gateway, passing traffic from users to applications. In this regard, not only can NGINX proxy HTTP and HTTPS traffic to an HTTP‑enabled application container, it can also connect to most of the popular application servers and web frameworks via optimized app‑gateway interfaces implemented in modules like FastCGI, Memcached, scgi, and uwsgi.

Many application containers have embedded external HTTP interfaces with some routing capabilities. NGINX offers an all‑in‑one solution. It handles HTTP connection management, load balancing, content caching, and traffic security. The application backend sits behind NGINX for better scalability and performance. You can group app instances behind NGINX to ensure high availability.

#### About uWSGI and Django

A few words about "specialized interfaces." As useful as it is, HTTP has never been designed for modern, lightweight application‑deployment scenarios. Over time, standardized interfaces have evolved for use with various application frameworks and application containers. One of these interfaces is the Web Server Gateway Interface (WSGI), an interface between a web server/proxy and Python‑based applications.

One common application server is the uWSGI application server container. It offers uwsgi - its own implementation of the WSGI protocol.

Other than that, the uWSGI application server supports HTTP, FastCGI, and SCGI – with the uwsgi protocol recommended as the fastest way to talk to applications.

#### Configure NGINX and NGINX Plus for Use with uWSGI and Django

This document provides an example of how to configure NGINX and NGINX Plus for use with a uWSGI server and a Python development environment.

NGINX 0.8.40 and later (and all releases of NGINX Plus) includes native support for passing traffic from users to Python applications via the uwsgi protocol. If you downloaded NGINX Open Source binaries or source from our official repositories, or NGINX Plus from the customer portal, no action is needed to enable support for the uwsgi protocol – NGINX and NGINX Plus support uswgi by default.

Configuring the uWSGI application container itself is outside the scope of this document; refer to the excellent Quickstart for Python/WSGI applications for more information.

Django is a common Python web framework. For simplicity the example uses a Django‑based setup for the Python app. The Django documentation provides extensive information on how to configure a Django environment.

This example is illustrative only, and one way you might invoke your uWSGI server with Django:

```shell
uwsgi \
    --chdir=/var/django/projects/myapp \
    --module=myapp.wsgi:application \
    --env DJANGO_SETTINGS_MODULE=myapp.settings \
    --master --pidfile=/usr/local/var/run/uwsgi/project-master.pid \
    --socket=127.0.0.1:29000 \
    --processes=5 \
    --uid=505 --gid=505 \
    --harakiri=20 \
    --max-requests=5000 \
    --vacuum \
    --daemonize=/usr/local/var/log/uwsgi/myapp.log
```

This configuration defines an upstream named `django`. The port number `29000` specified for the server in this upstream matches the port that the uWSGI server binds to, as specified by the `--socket=` argument in the sample `uwsgi` command.

Serving static content is offloaded to NGINX or NGINX Plus, which serves it directly from `/var/django/projects/myapp/static`. Application traffic to the `/main` location is proxied and bridged from HTTP to the uwsgi protocol, and then passed to the Django app that runs within the uWSGI application container.

## Installing nginx plus · Terminating SSL HTTP · Installing nginx docker

### Installing nginx plus

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/installing-nginx/installing-nginx-plus.md)

This guide provides step-by-step instructions for installing NGINX Plus from an official repository on different operating systems. It also covers installing and enabling dynamic modules, as well as enabling NGINX Plus in rootless or offline environments.

#### Release types and versioning

Long-Term Support (LTS) — stability and security-focused

Continuous Release (CR) — feature and performance-focused

#### Long-Term Support (LTS)

The NGINX Plus LTS release model is intended for mission-critical production environments. During an LTS lifecycle, F5 delivers security fixes and CVE mitigations without introducing new features. New features are delivered in Continuous Releases (CR) during the same annual cycle.

Cadence: annual (one LTS per year)

Patching model: security/CVE fixes only (no feature changes within the LTS line)

Support window: up to 3 years

Concurrency: up to 3 LTS versions supported at the same time

Version format: an LTS release has `0` as the second numeric component, for example: `PLS.37.0.0.1`. LTS updates increment the third component, for example: `PLS.37.0.1.1`.

To use the LTS release, update your repository configuration to point to the LTS package URL, replacing the default URL. See Installing NGINX Plus LTS.

#### Continuous Release (CR)

NGINX Plus Continuous Releases (CR) are published several times within an annual LTS cycle. Each CR contains the latest features and performance improvements. The CR cycle ends when a new LTS is released.

Patching model: CRs are never patched; fixes, including CVEs, are delivered as the next CR

Support window: latest CR only; when a new CR is released, the previous CR immediately reaches End of Support

Version format: CRs increment the second numeric component, for example: `PLS.37.1.0.0`, `PLS.37.2.0.0`

#### Repository configuration options

By default, NGINX Plus repositories are configured to receive Continuous Releases. To use LTS, update your repository configuration to point to the LTS package URL, replacing the default URL. See Installing NGINX Plus LTS.

Default: receive Continuous Releases within the current LTS release, upgrade to each new LTS when it is released annually and then receive its CRs. Follow the steps for your operating system in this guide.

Pin to current LTS only: receive only security updates for this LTS, no CRs, no upgrade to next LTS; supported up to three years. See Installing NGINX Plus LTS.

Pin to LTS track: upgrade to the newest LTS when it is released annually, no CRs. See Installing NGINX Plus LTS.

#### Prerequisites

MyF5 Customer Portal access, credentials are provided in the email from F5, Inc.

An active paid or trial NGINX Plus subscription. Details can be verified on the MyF5 Customer Portal.

A supported operating system and architecture.

Administrative privileges: `root` access or `sudo`, or see Unprivileged installation.

Internet access, or see Offline installation.

#### RHEL-based 8.1+ CR packages

Supported RHEL-based systems include RHEL 8.1+, Oracle Linux 8.1+, AlmaLinux 8, and Rocky Linux 8.

#### RHEL-based 9.0+ CR packages

Supported RHEL-based systems include RHEL 9.0+, Oracle Linux 9, AlmaLinux 9, Rocky Linux 9.

#### RHEL-based 10.0+ CR packages

Supported RHEL-based systems include RHEL 10.0+, Oracle Linux 10.0+, AlmaLinux 10.0+, Rocky Linux 10.0+.

### Terminating SSL HTTP

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/security-controls/terminating-ssl-http.md)

This section describes how to configure an HTTPS server on NGINX and F5 NGINX Plus.

#### Setting up an HTTPS Server

To set up an HTTPS server, in your nginx.conf file include the `ssl` parameter to the `listen` directive in the `server` block, then specify the locations of the server certificate and private key files:

```nginx
server {
    listen              443 ssl;
    server_name         www.example.com;
    ssl_certificate     www.example.com.crt;
    ssl_certificate_key www.example.com.key;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_ciphers         HIGH:!aNULL:!MD5;
    #...
}
```

The server certificate is a public entity. It is sent to every client that connects to the NGINX or NGINX Plus server. The private key is a secure entity and should be stored in a file with restricted access. However, the NGINX master process must be able to read this file. Alternatively, the private key can be stored in the same file as the certificate:

```nginx
ssl_certificate     www.example.com.cert;
ssl_certificate_key www.example.com.cert;
```

In this case it is important to restrict access to the file. Note that although the certificate and the key are stored in one file in this case, only the certificate is sent to clients.

The `ssl_protocols` and `ssl_ciphers` directives can be used to require that clients use only the strong versions and ciphers of SSL/TLS when establishing connections.

Since version 1.23.4, NGINX uses these defaults:

```nginx
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers   HIGH:!aNULL:!MD5;
```

Vulnerabilities are sometimes found in the design of older ciphers, and we recommend disabling them in a modern NGINX configuration (unfortunately, the default configuration cannot easily be changed because of backward compatibility for existing NGINX deployments). Please note that CBC-mode ciphers might be vulnerable to a number of attacks (the BEAST attack in particular as described in CVE-2011-3389), and we recommend not using SSLv3 due to the POODLE attack, unless you need to support legacy clients.

#### OCSP Validation of Client Certificates

`Good` - the certificate is not revoked

`Revoked` - the certificate is revoked

`Unknown` - no information is available about the client certificate

To enable OCSP validation of SSL client certificates, specify the `ssl_ocsp` directive along with the `ssl_verify_client` directive, which enables certificate verification:

```nginx
server {
    listen 443 ssl;

    ssl_certificate     /etc/ssl/foo.example.com.crt;
    ssl_certificate_key /etc/ssl/foo.example.com.key;

    ssl_verify_client       on;
    ssl_trusted_certificate /etc/ssl/cachain.pem;
    ssl_ocsp                on; # Enable OCSP validation

    #...
}
```

NGINX sends the OCSP request to the OCSP URI embedded in the client certificate unless a different URI is defined with the ssl_ocsp_responder directive. Only  OCSP responders are supported:

```nginx
#...
ssl_ocsp_responder http://ocsp.example.com/;
#...
```

To cache OCSP responses in a single memory zone shared by all worker processes, specify the `ssl_ocsp_cache` directive to define the name and size of the zone. Responses are cached for `1` hour unless the `nextUpdate`value in the OCSP response specifies a different value:

```nginx
#...
ssl_ocsp_cache shared:one:10m;
#...
```

The result of the client certificate validation is available in the `$ssl_client_verify` variable, including the reason for OCSP failure.

#### HTTPS Server Optimization

Enabling keepalive connections to send several requests via one connection

Reusing SSL session parameters to avoid SSL handshakes for parallel and subsequent connections

Sessions are stored in the SSL session cache shared between worker processes and configured by the `ssl_session_cache` directive. One megabyte of cache contains about 4000 sessions. The default cache timeout is `5` minutes. This timeout can be increased using the `ssl_session_timeout` directive. Below is a sample configuration optimized for a multi-core system with 10 megabyte shared session cache:

```nginx
worker_processes auto;

http {
    ssl_session_cache   shared:SSL:10m;
    ssl_session_timeout 10m;

    server {
        listen              443 ssl;
        server_name         www.example.com;
        keepalive_timeout   70;

        ssl_certificate     www.example.com.crt;
        ssl_certificate_key www.example.com.key;
        ssl_protocols       TLSv1.2 TLSv1.3;
        ssl_ciphers         HIGH:!aNULL:!MD5;
        #...
    }
}
```

### Installing nginx docker

[Source · nginx/documentation](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/installing-nginx/installing-nginx-docker.md)

F5 NGINX Plus, the high‑performance application delivery platform, load balancer, and web server, is available as the Docker container.

#### Prerequisites

The Docker Engine command-line tool

the JSON Web Token (JWT) from MyF5 customer portal

the *nginx-repo.crt* and *nginx-repo.key* files from MyF5 customer portal

your private Docker registry is configured and running

for NGINX Open Source: Docker Hub account

#### Use official NGINX Plus Docker images

You can get an NGINX Plus image from the official NGINX Plus Docker registry and upload it to your private registry.

The images can be targeted for a particular operating system and NGINX Plus release using tags.

#### Tags for NGINX Plus versions

The NGINX Plus registry contains images for the two most recent versions of NGINX Plus. The basic operating system tag returns the latest version of NGINX Plus built for the latest version of this operating system.

The image may contain a particular version of NGINX Plus or contain a bundle of NGINX Plus and NGINX Agent, and can be targeted for a specific architecture.

#### List all tags

`base` is NGINX Plus only

`rootless-base` is NGINX Plus run from `nginx` user

`agent` is NGINX Plus along with NGINX Agent in a single image

`rootless-agent` is NGINX Plus with NGINX Agent both run from `nginx` user

`modules` is NGINX Plus dynamic modules

the  is a local path to your client key from MyF5, for example, /etc/ssl/nginx/nginx-repo-x12345.key

the  is a local path to your client certificate from MyF5, for example,/etc/ssl/nginx/nginx-repo-x12345.crt

the `jq` command is used to format the JSON output for easier reading and requires the jq JSON processor to be installed.

#### Pull the image

Next, pull the image you need from `private-registry.nginx.com`.

To pull an image, replace  with the specific NGINX Plus version or the NGINX Plus version and OS version you need.

For NGINX Plus, run:

```shell
docker pull private-registry.nginx.com/nginx-plus/base:<VERSION_TAG>
```

For NGINX Plus with NGINX Agent version 2, run:

```shell
docker pull private-registry.nginx.com/nginx-plus/agent:<VERSION_TAG>
```

For NGINX Plus with NGINX Agent version 3, run:

```shell
docker pull private-registry.nginx.com/nginx-plus/agentv3:<VERSION_TAG>
```

For NGINX Plus installed from `nginx` user (rootless installation), run:

```shell
docker pull private-registry.nginx.com/nginx-plus/rootless-base:<VERSION_TAG>
```

For NGINX Plus with NGINX Agent version 2 installed from `nginx` user (rootless installation), run:

```shell
docker pull private-registry.nginx.com/nginx-plus/rootless-agent:<VERSION_TAG>
```

For NGINX Plus with NGINX Agent version 3 installed from `nginx` user (rootless installation), run:

```shell
docker pull private-registry.nginx.com/nginx-plus/rootless-agentv3:<VERSION_TAG>
```

To run the unprivileged images on Kubernetes or OpenShift, see Deploy unprivileged NGINX Plus on Kubernetes and OpenShift.

For NGINX modules, run:

```shell
docker pull private-registry.nginx.com/nginx-plus/modules:<VERSION_TAG>
```

#### Push the image to your private registry

After pulling the image, tag it and upload it to your private registry.

Never upload your NGINX Plus images to a public repository such as Docker Hub. Doing so violates your license agreement.

Log in to your private registry:

```shell
docker login <MY_DOCKER_REGISTRY>
```

#### Run the NGINX Plus container

Starting from NGINX Plus Release 33, the JWT file is required for each NGINX Plus instance.

To start the Docker container with NGINX Plus, you will need to pass your JWT license file named `license.jwt` as the `NGINX_LICENSE_JWT` environment variable. If the license file needs to be located in a non-default directory, specify its full path using the `NGINX_LICENSE_PATH` variable (default path: `/etc/nginx/license.jwt`).

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- nginx/documentation contributors — BSD

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
