# OpenTelemetry Cheat Sheet

Receive an OTLP trace locally, batch spans and inspect a sample request in Collector logs.

## OpenTelemetry commands

These commands target the Collector Contrib distribution. Use otelcol for the core distribution if it provides all selected components. The examples assume a private lab with OTLP gRPC on 4317, HTTP on 4318, internal metrics on 8888 and the health_check extension on 13133. Bind receivers to loopback. Use TLS for remote traffic.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://opentelemetry.io/docs/collector/configuration/) · 30 commands

### Build and configuration

**Check** · Identify the distribution version.

```bash
otelcol-contrib --version
```

**Check** · Check available subcommands and startup flags.

```bash
otelcol-contrib --help
```

**Check** · List compiled receivers, processors, exporters and extensions on supported releases.

```bash
otelcol-contrib components
```

**Check** · Inspect validation options.

```bash
otelcol-contrib validate --help
```

**Check** · Check the pipeline graph and component configuration.

```bash
otelcol-contrib validate --config=collector.yaml
```

**Check** · Validate two merged configuration sources in load order.

```bash
otelcol-contrib validate --config=file:base.yaml --config=file:lab.yaml
```

**Check** · Validate a preloaded environment configuration without echoing its contents.

```bash
otelcol-contrib validate --config=env:OTEL_CONFIG
```

**Change** · Start the reviewed pipeline in the foreground.

```bash
otelcol-contrib --config=collector.yaml
```

**Change** · Launch the layered lab configuration.

```bash
otelcol-contrib --config=base.yaml --config=lab.yaml
```

**Check** · Review a systemd package installation.

```bash
systemctl status otelcol-contrib --no-pager
```

**Check** · Find startup, retry and export failures.

```bash
journalctl -u otelcol-contrib -n 100 --no-pager
```

**Change** · Restart only after validation. In-memory queues can lose pending data.

```bash
sudo systemctl restart otelcol-contrib
```

### Application environment

**Change** · Name the service for an instrumented application.

```bash
export OTEL_SERVICE_NAME=checkout-lab
```

**Change** · Attach bounded resource attributes.

```bash
export OTEL_RESOURCE_ATTRIBUTES='deployment.environment.name=lab,service.version=1.2.0'
```

**Change** · Set the base endpoint for HTTP exporters.

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
```

**Change** · Match the receiver transport for SDKs supporting this option.

```bash
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
```

**Change** · Respect parent sampling decisions and sample root traces by ratio.

```bash
export OTEL_TRACES_SAMPLER=parentbased_traceidratio
```

**Change** · Select roughly ten percent of root traces.

```bash
export OTEL_TRACES_SAMPLER_ARG=0.1
```

**Change** · Enable W3C propagation where supported. Avoid sensitive baggage.

```bash
export OTEL_PROPAGATORS=tracecontext,baggage
```

**Change** · Request a ten-second metric export interval in supported SDKs.

```bash
export OTEL_METRIC_EXPORT_INTERVAL=10000
```

**Change** · Remove the temporary sampling overrides.

```bash
unset OTEL_TRACES_SAMPLER OTEL_TRACES_SAMPLER_ARG
```

### Generate and trace lab signals

**Check** · Confirm generator arguments for the installed release.

```bash
telemetrygen traces --help
```

**Change** · Send five synthetic traces over local plaintext gRPC.

```bash
telemetrygen traces --otlp-endpoint 127.0.0.1:4317 --otlp-insecure --traces 5
```

**Change** · Send a bounded metric sample to a local metrics pipeline.

```bash
telemetrygen metrics --otlp-endpoint 127.0.0.1:4317 --otlp-insecure --duration 5s --rate 1
```

**Change** · Send synthetic log records to the logs pipeline.

```bash
telemetrygen logs --otlp-endpoint 127.0.0.1:4317 --otlp-insecure --duration 5s --rate 1
```

**Check** · Check the configured health extension.

```bash
curl -fsS http://127.0.0.1:13133/
```

**Check** · Confirm local OTLP listeners.

```bash
ss -ltn 'sport = :4317 or sport = :4318'
```

**Check** · Compare accepted signals before and after the test.

```bash
curl -fsS http://127.0.0.1:8888/metrics | grep 'otelcol_receiver_accepted'
```

**Check** · Check exporter success counters after the batch interval.

```bash
curl -fsS http://127.0.0.1:8888/metrics | grep 'otelcol_exporter_sent'
```

**Check** · Distinguish backpressure from receiver rejection. Metric names vary by release.

```bash
curl -fsS http://127.0.0.1:8888/metrics | grep -E 'send_failed|refused|queue_size'
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `receiver` | Accept telemetry |
| `processor` | Transform or group records |
| `exporter` | Send or print data |
| `pipeline` | Connect components by signal |

## Before you start

OpenTelemetry Collector with the OTLP receiver, batch processor and debug exporter, plus Python 3. Send synthetic test data only because detailed logs show span attributes.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `collector.yaml`

```yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 127.0.0.1:4318
processors:
  batch:
    timeout: 1s
exporters:
  debug:
    verbosity: detailed
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [batch]
      exporters: [debug]
```

### `send.py`

```python
import json, time, uuid
from urllib.request import Request, urlopen

end = time.time_ns()
span = {
    "traceId": uuid.uuid4().hex,
    "spanId": uuid.uuid4().hex[:16],
    "name": "notes.preview",
    "startTimeUnixNano": str(end - 20_000_000),
    "endTimeUnixNano": str(end)
}
payload = {"resourceSpans": [{"scopeSpans": [{"spans": [span]}]}]}
req = Request("http://127.0.0.1:4318/v1/traces",
              data=json.dumps(payload).encode(),
              headers={"Content-Type": "application/json"})
with urlopen(req, timeout=5) as response:
    print(response.status, span["traceId"])
```

## Validate the pipeline

```bash
otelcol validate --config=collector.yaml
otelcol --config=collector.yaml
```

Use the executable name for your distribution. Keep the Collector running. Components appear in the active graph only when referenced in the service section.

## Send one synthetic span

```bash
python3 send.py
```

Expect HTTP 200. Find the printed trace ID in the Collector terminal after the batch timeout. The span lasts 20 milliseconds and has no parent.

## Troubleshooting

**HTTP 404** — Use the traces path on the HTTP receiver. A gRPC endpoint expects a different protocol.

**Accepted but invisible** — Check the trace pipeline exporter and wait for the batch timer. Debug output is temporary and does not persist traces.

## Further reading

[OpenTelemetry documentation](https://opentelemetry.io/docs/collector/configuration/)


## Practice lab

### A trace ends at the first service

Compare trace and parent span IDs at the client, server and collector. Confirm propagation across a single request before introducing batching. Inspect receiver counts, exporter failures and sampling decisions separately to locate the first missing span.

## OpenTelemetry reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Components · Logs · Collector · Configuration

### Components

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/components.md)

Language-specific API \& SDK implementations

Function as a Service assets

OpenTelemetry lets you replace the need for vendor-specific SDKs and tools for generating and exporting telemetry data.

#### Specification

API: Defines data types and operations for generating and correlating tracing, metrics, and logging data.

SDK: Defines requirements for a language-specific implementation of the API. Configuration, data processing, and exporting concepts are also defined here.

#### Collector

The OpenTelemetry Collector is a vendor-agnostic proxy that can receive, process, and export telemetry data. It supports receiving telemetry data in multiple formats (for example, OTLP, Jaeger, Prometheus, as well as many commercial/proprietary tools) and sending data to one or more backends. It also supports processing and filtering telemetry data before it gets exported.

OpenTelemetry also has language SDKs that let you use the OpenTelemetry API to generate telemetry data with your language of choice and export that data to a preferred backend. These SDKs also let you incorporate instrumentation libraries for common libraries and frameworks that you can use to connect to manual instrumentation in your application.

#### Instrumentation libraries

OpenTelemetry supports a broad number of components that generate relevant telemetry data from popular libraries and frameworks for supported languages. For example, inbound and outbound HTTP requests from an HTTP library generate data about those requests.

An aspirational goal of OpenTelemetry is that all popular libraries are built to be observable by default, so that separate dependencies are not required.

#### Zero-code instrumentation

If applicable, a language specific implementation of OpenTelemetry provides a way to instrument your application without touching your source code. While the underlying mechanism depends on the language, zero-code instrumentation adds the OpenTelemetry API and SDK capabilities to your application. Additionally, it might add a set of instrumentation libraries and exporter dependencies.

#### Resource detectors

A resource represents the entity producing telemetry as resource attributes. For example, a process that produces telemetry that is running in a container on Kubernetes has a Pod name, a namespace, and possibly a deployment name. You can include all these attributes in the resource.

The language specific implementations of OpenTelemetry provide resource detection from the `OTEL_RESOURCE_ATTRIBUTES` environment variable and for many common entities, like process runtime, service, host, or operating system.

#### Cross-service propagators

Propagation is the mechanism that moves data between services and processes. Although not limited to tracing, propagation allows traces to build causal information about a system across services that are arbitrarily distributed across process and network boundaries.

For the vast majority of the use cases, context propagation happens through instrumentation libraries. If needed, you can use propagators yourself to serialize and deserialize cross-cutting concerns such as the context of a span and baggage.

#### Samplers

Sampling is a process that restricts the amount of traces that are generated by a system. Each language-specific implementation of OpenTelemetry offers several head samplers.

#### Kubernetes operator

The OpenTelemetry Operator is an implementation of a Kubernetes Operator. The operator manages the OpenTelemetry Collector and auto-instrumentation of the workloads using OpenTelemetry.

#### Function as a Service assets

OpenTelemetry supports various methods of monitoring Function-as-a-Service provided by different cloud vendors. The OpenTelemetry community currently provides pre-built Lambda layers able to auto-instrument your application as well as the option of a standalone Collector Lambda layer that can be used when instrumenting applications manually or automatically.

### Logs

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/logs.md)

A log is a timestamped text record, either structured (recommended) or unstructured, with optional metadata. Of all telemetry signals, logs have the biggest legacy. Most programming languages have built-in logging capabilities or well-known, widely used logging libraries.

#### OpenTelemetry logs

OpenTelemetry provides a Logs API and SDK for producing log records, and language SDKs and logging bridges to integrate with existing logging frameworks. Logs are anything you send through a Logging Provider, and events are a special type of logs. Not all logs are events, but all events are logs. The Logs API is public and can be used directly by application code or indirectly via existing logging libraries and bridges.

OpenTelemetry is designed to work with the logs you already produce, offering tools to correlate logs with other signals, add contextual attributes, and normalize different sources into a common representation for processing and export.

#### OpenTelemetry logs in the OpenTelemetry Collector

Several receivers which parse logs from specific, known sources of log data.

The `filelogreceiver`, which reads logs from any file and provides features to parse them from different formats or use a regular expression.

Processors like the `transformprocessor` which lets you parse nested data, flatten nested structures, add/remove/update values, and more.

Exporters that let you emit log data in a non-OpenTelemetry format.

The first step in adopting OpenTelemetry frequently involves deploying a Collector as a general-purposes logging agent.

#### OpenTelemetry logs for applications

In applications, OpenTelemetry logs are created with any logging library or built-in logging capabilities. When you add autoinstrumentation or activate an SDK, OpenTelemetry will automatically correlate your existing logs with any active trace and span, wrapping the log body with their IDs. In other words, OpenTelemetry automatically correlates your logs and traces.

#### Structured, unstructured, and semistructured logs

OpenTelemetry accepts any log format, but not all formats are equally useful for analysis. The following section explains the differences between structured, semistructured, and unstructured logs. Important: a log encoded as JSON is not automatically "structured" in the sense of having a stable schema —it may be semistructured. Structured logs imply a consistent schema or well-defined typed fields that downstream processing can reliably depend on.

#### Structured logs

and for infrastructure components, Common Log Format (CLF) is commonly used:

```text
127.0.0.1 - johndoe [04/Aug/2024:12:34:56 -0400] "POST /api/v1/login HTTP/1.1" 200 1234
```

It is also common to encounter hybrid or extended formats (for example, CLF fields combined with a trailing JSON blob).

```text
192.168.1.1 - johndoe [04/Aug/2024:12:34:56 -0400] "POST /api/v1/login HTTP/1.1" 200 1234 "http://example.com" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36" {"transactionId": "abcd-efgh-ijkl-mnop", "responseTime": 150, "requestBody": {"username": "johndoe"}, "responseHeaders": {"Content-Type": "application/json"}}
```

In those cases, parse or extract the parts you need into a normalized record so downstream tooling can analyze them consistently. The `filelogreceiver` in the OpenTelemetry Collector provides helpers to parse mixed formats.

Structured logs are preferred in production because their stable schema makes them straightforward to validate, parse, correlate with traces and metrics, and analyze at scale.

#### Unstructured logs

Unstructured logs are logs that don't follow a consistent structure. They may be more human-readable, and are often used in development. However, it is not preferred to use unstructured logs for production observability purposes, since they are much more difficult to parse and analyze at scale.

Examples of unstructured logs:

```text
[ERROR] 2024-08-04 12:45:23 - Failed to connect to database. Exception: java.sql.SQLException: Timeout expired. Attempted reconnect 3 times. Server: db.example.com, Port: 5432

System reboot initiated at 2024-08-04 03:00:00 by user: admin. Reason: Scheduled maintenance. Services stopped: web-server, database, cache. Estimated downtime: 15 minutes.

DEBUG - 2024-08-04 09:30:15 - User johndoe performed action: file_upload. Filename: report_Q3_2024.pdf, Size: 2.3 MB, Duration: 5.2 seconds. Result: Success
```

It is possible to store and analyze Unstructured logs in production, although you may need to do substantial work to parse or otherwise pre-process them to be machine-readable. For example, the above three logs will require a regular expression to parse their timestamps and custom parsers to consistently extract the bodies of the log message. This will typically be necessary for a logging backend to know how to sort and organize the logs by timestamp. Although it's possible to parse unstructured logs for analysis purposes, doing this may be more work than switching to structured logging, such as via a standard logging framework in your applications.

### Collector · Configuration

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/collector/configuration.md)

#### Configuration

Data collection concepts, to understand the repositories applicable to the OpenTelemetry Collector.

Security guidance for end users

Security guidance for component developers

#### Location

By default, the Collector configuration is located in /etc//config.yaml, where  can be otelcol, otelcol-contrib, or another value, depending on the Collector version or the Collector distribution you're using.

You can provide one or more configurations using the `--config` option. For example:

```shell
otelcol --config=customconfig.yaml
```

file - Reads configuration from a file. E.g. `file:path/to/config.yaml`.

env - Reads configuration from an environment variable. E.g. `env:MY_CONFIG_IN_AN_ENVVAR`.

yaml - Reads configuration from a YAML string, with `::` delimiting subpaths. E.g. `yaml:exporters::debug::verbosity: detailed`.

http - Reads configuration from an HTTP URI. E.g.

https - Reads configuration from an HTTPS URI. E.g.

You can also provide multiple configurations using multiple files at different paths. Each file can be a full or partial configuration, and the files can reference components from each other. If the merger of files does not constitute a complete configuration, the user receives an error since required components are not added by default. Pass in multiple file paths at the command line as follows:

```shell
otelcol --config=file:/path/to/first/file --config=file:/path/to/second/file
```

You can also provide configurations using environment variables, HTTP URIs, or YAML paths. For example:

```shell
otelcol --config=env:MY_CONFIG_IN_AN_ENVVAR --config=https://server/config.yaml
otelcol --config="yaml:exporters::debug::verbosity: normal"
```

When referring to nested keys in YAML paths, make sure to use double colons &gt; (`::`) to avoid confusion with namespaces that contain dots. For example: &gt; `receivers::docker_stats::metrics::container.cpu.utilization::enabled: false`.

To validate a configuration file, use the `validate` command. For example:

```shell
otelcol validate --config=customconfig.yaml
```

#### Configuration structure

After each pipeline component is configured you must enable it using the pipelines within the service section of the configuration file.

Besides pipeline components you can also configure extensions, which provide capabilities that can be added to the Collector, such as diagnostic tools. Extensions don't require direct access to telemetry data and are enabled through the service section.

The following is an example of Collector configuration with a receiver, a processor, an exporter, and three extensions.

While it is generally preferable to bind endpoints to `localhost` when all &gt; clients are local, our example configurations use the "unspecified" address &gt; `0.0.0.0` as a convenience. The Collector defaults to `localhost`. For details &gt; concerning either of these choices as endpoint configuration value, see &gt; Safeguards against denial of service attacks.

The configuration can also include other files, causing the Collector to merge them in a single in-memory representation of the YAML configuration:

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317

exporters: ${file:exporters.yaml}

service:
  extensions: []
  pipelines:
    traces:
      receivers: [otlp]
      processors: []
      exporters: [otlp_grpc]
```

With the `exporters.yaml` file being:

```yaml
otlp_grpc:
  endpoint: otelcol.observability.svc.cluster.local:443
```

The final result in memory will be:

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317

exporters:
  otlp_grpc:
    endpoint: otelcol.observability.svc.cluster.local:443

service:
  extensions: []
  pipelines:
    traces:
      receivers: [otlp]
      processors: []
      exporters: [otlp_grpc]
```

#### Receivers

Receivers collect telemetry from one or more sources. They can be pull or push based, and may support one or more data sources.

Receivers are configured in the `receivers` section. Many receivers come with default settings, so that specifying the name of the receiver is enough to configure it. If you need to configure a receiver or want to change the default configuration, you can do so in this section. Any setting you specify overrides the default values, if present.

Configuring a receiver does not enable it. Receivers are enabled by adding &gt; them to the appropriate pipelines within the service section.

## Sampling · Traces · Baggage

### Sampling

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/sampling/index.md)

With traces, you can observe requests as they move from one service to another in a distributed system. Tracing is highly practical for both high-level and in-depth analysis of systems.

However, if the large majority of your requests are successful and finish with acceptable latency and no errors, you do not need 100% of your traces to meaningfully observe your applications and systems. You just need the right sampling.

#### Terminology

Sampled: A trace or span is processed and exported. Because it is chosen by the sampler as a representative of the population, it is considered "sampled".

Not sampled: A trace or span is not processed or exported. Because it is not chosen by the sampler, it is considered "not sampled".

Sometimes, the definitions of these terms get mixed up. You might find someone states that they are "sampling out data" or that data not processed or exported is considered "sampled". These are incorrect statements.

Sampling is one of the most effective ways to reduce the costs of observability without losing visibility. Although there are other ways to lower costs, such as filtering or aggregating data, these other methods do not adhere to the concept of representativeness, which is crucial when performing in-depth analysis of application or system behavior.

Representativeness is the principle that a smaller group can accurately represent a larger group. Additionally, representativeness can be mathematically verified, meaning that you can have high confidence that a smaller sample of data accurately represents the larger group.

Additionally, the more data you generate, the less data you actually need to have a representative sample. For high-volume systems, it is quite common for a sampling rate of 1% or lower to very accurately represent the other 99% of data.

#### When to sample

You generate 1000 or more traces per second.

Most of your trace data represents healthy traffic with little variation in data.

You have some common criteria, like errors or high latency, that usually means something is wrong.

You have domain-specific criteria you can use to determine relevant data beyond errors and latency.

You can describe some common rules that determine if data should be sampled or dropped.

You have a way to tell your services apart, so that high- and low-volume services are sampled differently.

You have the ability to route unsampled data (for "just in case" scenarios) to low-cost storage systems.

Finally, consider your overall budget. If you have limited budget for observability, but can afford to spend time to effectively sample, then sampling can generally be worth it.

#### When not to sample

You generate very little data (tens of small traces per second or lower).

You only use observability data in aggregate, and can thus pre-aggregate data.

You are bound by circumstances such as regulation that prohibit dropping data (and cannot route unsampled data to low-cost storage).

The direct cost of compute to effectively sample data, such as a tail sampling proxy.

The indirect engineering cost of maintaining effective sampling methodologies as more applications, systems, and data are involved.

The indirect opportunity cost of missing critical information with ineffective sampling techniques.

Sampling, while effective at reducing observability costs, might introduce other unexpected costs if not performed well. It could be cheaper to allocate more resources for observability instead, either with a vendor or compute when self-hosting, depending on your observability backend, the nature of your data, and your attempts to sample effectively.

### Traces

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/traces.md)

Traces give us the big picture of what happens when a request is made to an application. Whether your application is a monolith with a single database or a sophisticated mesh of services, traces are essential to understanding the full "path" a request takes in your application.

The following JSON examples do not represent a specific format, and especially &gt; not OTLP/JSON, which is more &gt; verbose.

```json
{
  "name": "hello",
  "context": {
    "trace_id": "5b8aa5a2d2c872e8321cf37308d69df2",
    "span_id": "051581bf3cb55c13"
  },
  "parent_id": null,
  "start_time": "2022-04-29T18:52:58.114201Z",
  "end_time": "2022-04-29T18:52:58.114687Z",
  "attributes": {
    "http.route": "some_route1"
  },
  "events": [
    {
      "name": "Guten Tag!",
      "timestamp": "2022-04-29T18:52:58.114561Z",
      "attributes": {
        "event_attributes": 1
      }
    }
  ]
}
```

This is the root span, denoting the beginning and end of the entire operation. Note that it has a `trace_id` field indicating the trace, but has no `parent_id`. That's how you know it's the root span.

This span encapsulates specific tasks, like saying greetings, and its parent is the `hello` span. Note that it shares the same `trace_id` as the root span, indicating it's a part of the same trace. Additionally, it has a `parent_id` that matches the `span_id` of the `hello` span.

```json
{
  "name": "hello-salutations",
  "context": {
    "trace_id": "5b8aa5a2d2c872e8321cf37308d69df2",
    "span_id": "93564f51e1abe1c2"
  },
  "parent_id": "051581bf3cb55c13",
  "start_time": "2022-04-29T18:52:58.114492Z",
  "end_time": "2022-04-29T18:52:58.114631Z",
  "attributes": {
    "http.route": "some_route3"
  },
  "events": [
    {
      "name": "hey there!",
      "timestamp": "2022-04-29T18:52:58.114561Z",
      "attributes": {
        "event_attributes": 1
      }
    }
  ]
}
```

This span represents the third operation in this trace and, like the previous one, it's a child of the `hello` span. That also makes it a sibling of the `hello-greetings` span.

These three blocks of JSON all share the same `trace_id`, and the `parent_id` field represents a hierarchy. That makes it a Trace!

Another thing you'll note is that each Span looks like a structured log. That's because it kind of is! One way to think of Traces is that they're a collection of structured logs with context, correlation, hierarchy, and more baked in. However, these "structured logs" can come from different processes, services, VMs, data centers, and so on. This is what allows tracing to represent an end-to-end view of any system.

To understand how tracing in OpenTelemetry works, let's look at a list of components that will play a part in instrumenting our code.

#### Tracer Provider

A Tracer Provider (sometimes called `TracerProvider`) is a factory for `Tracer`s. In most applications, a Tracer Provider is initialized once and its lifecycle matches the application's lifecycle. Tracer Provider initialization also includes Resource and Exporter initialization. It is typically the first step in tracing with OpenTelemetry. In some language SDKs, a global Tracer Provider is already initialized for you.

#### Tracer

A Tracer creates spans containing more information about what is happening for a given operation, such as a request in a service. Tracers are created from Tracer Providers.

#### Trace Exporters

Trace Exporters send traces to a consumer. This consumer can be standard output for debugging and development-time, the OpenTelemetry Collector, or any open source or vendor backend of your choice.

#### Context Propagation

Context Propagation is the core concept that enables Distributed Tracing. With Context Propagation, Spans can be correlated with each other and assembled into a trace, regardless of where Spans are generated. To learn more about this topic, see the concept page on Context Propagation.

#### Spans

Parent span ID (empty for root spans)

Start and End Timestamps

Spans can be nested, as is implied by the presence of a parent span ID: child spans represent sub-operations. This allows spans to more accurately capture the work done in an application.

#### Span Context

The Trace ID representing the trace that the span is a part of

The span's Span ID

Trace Flags, a binary encoding containing information about the trace

Trace State, a list of key-value pairs that can carry vendor-specific trace information

Span context is the part of a span that is serialized and propagated alongside Distributed Context and Baggage.

Because Span Context contains the Trace ID, it is used when creating Span Links.

### Baggage

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/baggage.md)

In OpenTelemetry, Baggage is contextual information that resides next to context. Baggage is a key-value store, which means it lets you propagate any data you like alongside context.

Baggage means you can pass data across services and processes, making it available to add to traces, metrics, or logs in those services.

#### Example

Baggage is often used in tracing to propagate additional data across services.

For example, imagine you have a `clientId` at the start of a request, but you'd like for that ID to be available on all spans in a trace, some metrics in another service, and some logs along the way. Because the trace may span multiple services, you need some way to propagate that data without copying the `clientId` across many places in your codebase.

By using Context Propagation to pass baggage across these services, the `clientId` is available to add to any additional spans, metrics, or logs. Additionally, instrumentations automatically propagate baggage for you.

Baggage is best used to include information typically available only at the start of a request further downstream. This can include things like Account Identification, User IDs, Product IDs, and origin IPs, for example. User IDs and origin IPs can be personal data. Check the Baggage security considerations before you add them.

Propagating this information using baggage allows for deeper analysis of telemetry in a backend. For example, if you include information like a User ID on a span that tracks a database call, you can much more easily answer questions like "which users are experiencing the slowest database calls?" You can also log information about a downstream operation and include that same User ID in the log data.

#### Baggage security considerations

Instrumentation propagates Baggage automatically. Entries you add can reach services you don't control, and Baggage you receive can come from them.

#### Sending Baggage

Automatic instrumentation can add Baggage to outgoing HTTP headers. Any service or proxy that receives those headers can read them. Downstream services can also pass Baggage on to third-party APIs, even when your own request stays inside your network.

Don't put credentials in Baggage.

Avoid personal data unless every service and telemetry backend that can receive it is allowed to see it.

Remove Baggage, or the entries that shouldn't leave, from requests to third-party APIs and other external services. You can do this in the code that makes the request, or in a proxy or gateway at the edge of your network.

#### Reading incoming Baggage

Baggage has no built-in integrity checks. Any service along the way can add, change, or remove entries. Treat Baggage that arrives with a request like any other request input, and don't use Baggage values for authentication, authorization, or other security decisions, wherever the request comes from. Use these checks for requests from outside your network.

Read only the keys you expect, and drop the rest.

Validate values before you use them. For example, check the format and length of a `clientId` before you add it as an attribute.

If you copy Baggage entries to attributes, for example with a Baggage Span Processor, limit it to the keys you expect. Otherwise a caller can add arbitrary attributes to your telemetry.

For more on trust boundaries, see the security and privacy considerations in the W3C Baggage specification.

#### Baggage is not the same as attributes

An important thing to note about baggage is that it is a separate key-value store and is unassociated with attributes on spans, metrics, or logs without explicitly adding them.

To add baggage entries to attributes, you need to explicitly read the data from baggage and add it as attributes to your spans, metrics, or logs.

Because a common use cases for Baggage is to add data to Span Attributes across a whole trace, several languages have Baggage Span Processors that add data from baggage as attributes on span creation.

## Metrics · Troubleshooting · Profiles

### Metrics

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/metrics.md)

A metric is a measurement of a service captured at runtime. The moment of capturing a measurement is known as a metric event, which consists not only of the measurement itself, but also the time at which it was captured and associated metadata.

Application and request metrics are important indicators of availability and performance. Custom metrics can provide insights into how availability indicators impact user experience or the business. Collected data can be used to alert of an outage or trigger scheduling decisions to scale up a deployment automatically upon high demand.

To understand how metrics in OpenTelemetry works, let's look at a list of components that will play a part in instrumenting our code.

#### Meter Provider

A Meter Provider (sometimes called `MeterProvider`) is a factory for `Meter`s. In most applications, a Meter Provider is initialized once and its lifecycle matches the application's lifecycle. Meter Provider initialization also includes Resource and Exporter initialization. It is typically the first step in metering with OpenTelemetry. In some language SDKs, a global Meter Provider is already initialized for you.

#### Meter

A Meter creates metric instruments, capturing measurements about a service at runtime. Meters are created from Meter Providers.

#### Metric Exporter

Metric Exporters send metric data to a consumer. This consumer can be standard output for debugging during development, the OpenTelemetry Collector, or any open source or vendor backend of your choice.

#### Metric Instruments

The name, unit, and description are chosen by the developer or defined via semantic conventions for common ones like request and process metrics.

Counter: A value that accumulates over time -- you can think of this like an odometer on a car; it only ever goes up.

Asynchronous Counter: Same as the Counter, but is collected once for each export. Could be used if you don't have access to the continuous increments, but only to the aggregated value.

UpDownCounter: A value that accumulates over time, but can also go down again. An example could be a queue length, it will increase and decrease with the number of work items in the queue.

Asynchronous UpDownCounter: Same as the UpDownCounter, but is collected once for each export. Could be used if you don't have access to the continuous changes, but only to the aggregated value (e.g., current queue size).

Gauge: Measures a current value at the time it is read. An example would be the fuel gauge in a vehicle. Gauges are synchronous.

Asynchronous Gauge: Same as the Gauge, but is collected once for each export. Could be used if you don't have access to the continuous changes, but only to the aggregated value.

Histogram: A client-side aggregation of values, such as request latencies. A histogram is a good choice if you are interested in value statistics. For example: How many requests take fewer than 1s?

For more on synchronous and asynchronous instruments, and which kind is best suited for your use case, see Supplementary Guidelines.

#### Aggregation

In addition to the metric instruments, the concept of aggregations is an important one to understand. An aggregation is a technique whereby a large number of measurements are combined into either exact or estimated statistics about metric events that took place during a time window. The OTLP protocol transports such aggregated metrics. The OpenTelemetry API provides a default aggregation for each instrument which can be overridden using the Views. The OpenTelemetry project aims to provide default aggregations that are supported by visualizers and telemetry backends.

### Troubleshooting

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/collector/troubleshooting.md)

#### Troubleshooting tools

The Collector provides a variety of metrics, logs, and extensions for debugging issues.

#### Internal telemetry

You can configure and use the Collector's own internal telemetry to monitor its performance.

#### Local exporters

For certain types of issues, such as configuration verification and network debugging, you can send a small amount of test data to a Collector configured to output to local logs. Using a local exporter, you can inspect the data being processed by the Collector.

For live troubleshooting, consider using the `debug` exporter, which can confirm that the Collector is receiving, processing, and exporting data. For example:

```yaml
receivers:
  zipkin:
exporters:
  debug:
service:
  pipelines:
    traces:
      receivers: [zipkin]
      processors: []
      exporters: [debug]
```

To begin testing, generate a Zipkin payload. For example, you can create a file called `trace.json` that contains:

```json
[
  {
    "traceId": "5982fe77008310cc80f1da5e10147519",
    "parentId": "90394f6bcffb5d13",
    "id": "67fae42571535f60",
    "kind": "SERVER",
    "name": "/m/n/2.6.1",
    "timestamp": 1516781775726000,
    "duration": 26000,
    "localEndpoint": {
      "serviceName": "api"
    },
    "remoteEndpoint": {
      "serviceName": "apip"
    },
    "tags": {
      "data.http_response_code": "201"
    }
  }
]
```

With the Collector running, send this payload to the Collector:

```shell
curl -X POST localhost:9411/api/v2/spans -H'Content-Type: application/json' -d @trace.json
```

You should see a log entry like the following:

```shell
2023-09-07T09:57:43.468-0700    info    TracesExporter  {"kind": "exporter", "data_type": "traces", "name": "debug", "resource spans": 1, "spans": 2}
```

You can also configure the `debug` exporter so the entire payload is printed:

```yaml
exporters:
  debug:
    verbosity: detailed
```

#### Check Collector components

Use the following sub-command to list the available components in a Collector distribution, including their stability levels. Please note that the output format might change across versions.

```shell
otelcol components
```

#### Extensions

Here is a list of extensions you can enable for debugging the Collector.

#### Performance Profiler (pprof)

The pprof extension, which is available locally on port `1777`, allows you to profile the Collector as it runs. This is an advanced use-case that should not be needed in most circumstances.

#### zPages

The zPages extension, which is exposed locally on port `55679`, can be used to inspect live data from the Collector's receivers and exporters.

Latency issues. Find the slow parts of an application.

Deadlocks and instrumentation problems. Identify running spans that don't end.

Errors. Determine what types of errors are occurring and where they happen.

Note that `zpages` might contain error logs that the Collector does not emit itself.

For containerized environments, you might want to expose this port on a public interface instead of just locally. The `endpoint` can be configured using the `extensions` configuration section:

```yaml
extensions:
  zpages:
    endpoint: 0.0.0.0:55679
```

#### Checklist for debugging complex pipelines

Are there error messages in the logs of the Collector?

How is the telemetry being ingested into this component?

How is the telemetry being modified (for example, sampling or redacting) by this component?

How is the telemetry being exported from this component?

What format is the telemetry in?

How is the next hop configured?

Are there any network policies that prevent data from getting in or out?

#### Troubleshooting in Kubernetes environments

When running the OpenTelemetry Collector on Kubernetes, you can use ephemeral debug containers to investigate Collector-related issues.

#### Common Collector issues

This section covers how to resolve common Collector issues.

#### Collector is experiencing data issues

The Collector and its components might experience data issues.

#### Collector is dropping data

The Collector is improperly sized, resulting in an inability to process and export the data as fast as it is received.

The exporter destination is unavailable or accepting the data too slowly.

To mitigate drops, configure the queued retry options on enabled exporters, in particular the Sending queue batch settings.

#### Collector is not receiving data

A network configuration issue.

An incorrect receiver configuration.

An incorrect client configuration.

The receiver is defined in the `receivers` section but not enabled in any `pipelines`.

Check the Collector's logs as well as zPages for potential issues.

### Profiles

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/signals/profiles.md)

A profile is a collection of samples and associated metadata that shows where applications consume resources during execution. A sample records values encountered in some program context (typically a stack trace), optionally augmented with auxiliary information like the trace ID corresponding to a higher-level request.

The moment of capturing a sample is known as a sample event and consists not only of the observation data point, but also the time at which it was captured.

For example, an On-CPU profile contains samples (aggregated stack traces) for code that was running on the CPU when samples were captured, together with the timestamps and number of times each stack trace was observed.

#### Profiles overview

Profiles are emerging as the fourth essential signal of observability, alongside logs, metrics, and traces. They offer unparalleled insights into system and application behavior, often uncovering performance bottlenecks overlooked by other signals.

Application-level profiling: Reveals how software functions consume CPU, memory, and other resources, highlighting slow or inefficient code.

System-level profiling: Offers a holistic view of the infrastructure, pinpointing issues in operating system calls, kernel operations, and I/O.

Faster Root Cause Analysis: Quickly identifies the exact cause of performance degradation.

Proactive Optimization: Identifies potential issues before user impact.

Improved Resource Utilization: Optimizes infrastructure for cost savings and efficiency.

Enhanced Developer Productivity: Helps developers validate code performance and prevent regressions.

#### How profiles complement other signals

Request context correlation: Linking profiling data to a specific trace or span so you can see what code was running during a particular request.

Resource context correlation: Linking profiling data to the same resource that emitted the associated metrics, logs or traces, such as the same service instance.

Logs to profiles: From an out of memory log entry find the code paths responsible for the memory pressure.

Metrics to profiles: From a spike in CPU or memory usage jump directly to the functions consuming those resources.

Traces to profiles: From a slow span in a trace see the corresponding profile to identify the code responsible for the latency.

#### Profile types

On-CPU: Which functions are consuming processor time?

Off-CPU: Where are threads blocked or waiting (e.g. locks, I/O) instead of running?

Heap (memory): Which functions have allocated memory that is still in use?

Allocations (memory): Which code paths are responsible for the most memory allocations (regardless of whether that memory has been freed)?

The OpenTelemetry profiles signal is flexible enough to accommodate all of these. However, the specific profile types available depend on the language runtime and profiler being used.

#### How profiling works

Sampling-based profiling: A profiler periodically interrupts the program for example using timer-based interrupts, and records the current stack trace. This is the most common approach for CPU profiling. On Linux, profilers can use eBPF to capture stack traces from the kernel without modifying userspace applications at all. This approach enables zero-instrumentation, whole-system profiling (including code produced by compiled languages without runtime support) and is designed for continuous, low-overhead production use.

Instrumentation-based profiling: Runtime hooks or bytecode instrumentation report events like memory allocations, lock acquisitions or garbage collections along with their associated stack traces.

Regardless of the collection method, the resulting data is serialized into OpenTelemetry's common profile data model and exported via OTLP.

## Exporters · Observability primer · Instrumentation

### Exporters

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/languages/python/exporters.md)

#### Dependencies

Start by installing the respective exporter packages as a dependency for your project:

```shell
pip install opentelemetry-exporter-otlp-proto-http
```

#### Usage

Next, configure the exporter to point at an OTLP endpoint in your code.

#### Console

To debug your instrumentation or see the values locally in development, you can use exporters writing telemetry data to the console (stdout).

The `ConsoleSpanExporter` and `ConsoleMetricExporter` are included in the `opentelemetry-sdk` package.

There are temporality presets for each instrumentation kind. These presets can &gt; be set with the environment variable &gt; `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE`, for example: &gt; &gt; ``sh &gt; export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE="DELTA" &gt; `` &gt; &gt; The default value for `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE` is &gt; `"CUMULATIVE"`. &gt; &gt; The available values and their corresponding settings for this environment &gt; variable are: &gt; &gt; - `CUMULATIVE` &gt; - `Counter`: `CUMULATIVE` &gt; - `UpDownCounter`: `CUMULATIVE` &gt; - `Histogram`: `CUMULATIVE` &gt; - `ObservableCounter`: `CUMULATIVE` &gt; - `ObservableUpDownCounter`: `CUMULATIVE` &gt; - `ObservableGauge`: `CUMULATIVE` &gt; - `DELTA` &gt; - `Counter`: `DELTA` &gt; - `UpDownCounter`: `CUMULATIVE` &gt; - `Histogram`: `DELTA` &gt; - `ObservableCounter`: `DELTA` &gt; - `ObservableUpDownCounter`: `CUMULATIVE` &gt; - `ObservableGauge`: `CUMULATIVE` &gt; - `LOWMEMORY` &gt; - `Counter`: `DELTA` &gt; - `UpDownCounter`: `CUMULATIVE` &gt; - `Histogram`: `DELTA` &gt; - `ObservableCounter`: `CUMULATIVE` &gt; - `ObservableUpDownCounter`: `CUMULATIVE` &gt; - `ObservableGauge`: `CUMULATIVE` &gt; &gt; Setting `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE` to any other value &gt; than `CUMULATIVE`, `DELTA` or `LOWMEMORY` will log a warning and set this &gt; environment variable to `CUMULATIVE`.

#### Dependencies

Install the exporter package as a dependency for your application:

```sh
pip install opentelemetry-exporter-prometheus
```

Update your OpenTelemetry configuration to use the exporter and to send data to your Prometheus backend:

```python
from prometheus_client import start_http_server

from opentelemetry import metrics
from opentelemetry.exporter.prometheus import PrometheusMetricReader
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.resources import SERVICE_NAME, Resource

# Service name is required for most backends
resource = Resource.create(attributes={
    SERVICE_NAME: "your-service-name"
})

# Start Prometheus client
start_http_server(port=9464, addr="localhost")
# Initialize PrometheusMetricReader which pulls metrics from the SDK
# on-demand to respond to scrape requests
reader = PrometheusMetricReader()
provider = MeterProvider(resource=resource, metric_readers=[reader])
metrics.set_meter_provider(provider)
```

With the above you can access your metrics at &lt; Prometheus or an OpenTelemetry Collector with the Prometheus receiver can scrape the metrics from this endpoint.

To send your trace data to Zipkin, you can choose between two different protocols to transport your data:

```shell
pip install opentelemetry-exporter-zipkin-proto-http
```

Update your OpenTelemetry configuration to use the exporter and to send data to your Zipkin backend:

```python
from opentelemetry import trace
from opentelemetry.exporter.zipkin.proto.http import ZipkinExporter
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.sdk.resources import SERVICE_NAME, Resource

resource = Resource.create(attributes={
    SERVICE_NAME: "your-service-name"
})

zipkin_exporter = ZipkinExporter(endpoint="http://localhost:9411/api/v2/spans")

provider = TracerProvider(resource=resource)
processor = BatchSpanProcessor(zipkin_exporter)
provider.add_span_processor(processor)
trace.set_tracer_provider(provider)
```

### Observability primer

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/observability-primer.md)

Observability lets you understand a system from the outside by letting you ask questions about that system without knowing its inner workings. Furthermore, it allows you to easily troubleshoot and handle novel problems, that is, "unknown unknowns". It also helps you answer the question "Why is this happening?"

To ask those questions about your system, your application must be properly instrumented. That is, the application code must emit signals such as traces, metrics, and logs. An application is properly instrumented when developers don't need to add more instrumentation to troubleshoot an issue, because they have all of the information they need.

OpenTelemetry is the mechanism by which application code is instrumented to help make a system observable.

#### Reliability and metrics

Telemetry refers to data emitted from a system and its behavior. The data can come in the form of traces, metrics, and logs.

Reliability answers the question: "Is the service doing what users expect it to be doing?" A system could be up 100% of the time, but if, when a user clicks "Add to Cart" to add a black pair of shoes to their shopping cart, the system doesn't always add black shoes, then the system could be unreliable.

Metrics are aggregations over a period of time of numeric data about your infrastructure or application. Examples include: system error rate, CPU utilization, and request rate for a given service. For more on metrics and how they relate to OpenTelemetry, see Metrics.

SLI, or Service Level Indicator, represents a measurement of a service's behavior. A good SLI measures your service from the perspective of your users. An example SLI can be the speed at which a web page loads.

SLO, or Service Level Objective, represents the means by which reliability is communicated to an organization/other teams. This is accomplished by attaching one or more SLIs to business value.

#### Understanding distributed tracing

Distributed tracing lets you observe requests as they propagate through complex, distributed systems. Distributed tracing improves the visibility of your application or system's health and lets you debug behavior that is difficult to reproduce locally. It is essential for distributed systems, which commonly have nondeterministic problems or are too complicated to reproduce locally.

To understand distributed tracing, you need to understand the role of each of its components: logs, spans, and traces.

#### Logs

A log is a timestamped message emitted by services or other components. Unlike traces, they aren't necessarily associated with any particular user request or transaction. You can find logs almost everywhere in software. Logs have been heavily relied on in the past by both developers and operators to help them understand system behavior.

```text
I, [2021-02-23T13:26:23.505892 #22473]  INFO -- : [6459ffe1-ea53-4044-aaa3-bf902868f730] Started GET "/" for ::1 at 2021-02-23 13:26:23 -0800
```

Logs aren't enough for tracking code execution, as they usually lack contextual information, such as where they were called from.

They become far more useful when they are included as part of a span, or when they are correlated with a trace and a span.

For more on logs and how they pertain to OpenTelemetry, see Logs.

#### Spans

A span represents a single unit of work or operation. Spans track specific operations that a request makes, painting a picture of what happened during the time in which that operation was executed.

A span contains name, time-related data, structured log messages, and other metadata (that is, Attributes) to provide information about the operation it tracks.

#### Span attributes

Span attributes are metadata attached to a span.

For more on spans and how they relate to OpenTelemetry, see Spans.

#### Distributed traces

A distributed trace, more commonly known as a trace, records the path taken by a single request (made by an application or end user) as it propagates through multiple services in an architecture, such as microservice or serverless applications.

### Instrumentation

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/instrumentation/_index.md)

For a system to be observable, it must be instrumented: that is, code from the system's components must emit signals, such as traces, metrics, and logs.

Code-based solutions via official APIs and SDKs for most languages

Code-based solutions allow you to get deeper insight and rich telemetry from your application itself. They let you use the OpenTelemetry API to generate telemetry from your application, which acts as an essential complement to the telemetry generated by zero-code solutions.

Zero-code solutions are great for getting started, or when you can't modify the application you need to get telemetry out of. They provide rich telemetry from libraries you use and/or the environment your application runs in. Another way to think of it is that they provide information about what's happening _at the edges_ of your application.

You can use both solutions simultaneously.

To check whether expected application work is being observed, see Designing instrumentation to detect missing telemetry.

#### Additional OpenTelemetry Benefits

Libraries can leverage the OpenTelemetry API as a dependency, which will have no impact on applications using that library, unless the OpenTelemetry SDK is imported.

For each of the signals you have several methods at your disposal to create, process, and export them.

With context propagation built into the implementations, you can correlate signals regardless of where they are generated.

Resources and Instrumentation Scopes allow grouping of signals, by different entities, like, the host, operating system or K8s cluster

Each language-specific implementation of the API and SDK follows the requirements and expectations of the OpenTelemetry specification.

Semantic Conventions provide a common naming schema that can be used for standardization across code bases and platforms.

## Getting started · Instrumentation · Context propagation

### Getting started

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/languages/python/getting-started.md)

You will learn how you can instrument a simple Python application automatically, in such a way that traces, metrics, and logs are emitted to the console.

#### Prerequisites

On Windows, Python is typically invoked using `python` rather than `python3`. &gt; The following examples show the correct commands for your operating system.

#### Example Application

For more elaborate examples, see examples.

#### Installation

To begin, set up an environment in a new directory:

```shell
mkdir otel-getting-started
cd otel-getting-started
python3 -m venv venv
source ./venv/bin/activate
```

#### Create and launch an HTTP Server

Create a file `app.py` and add the following code to it:

```python
from random import randint
from flask import Flask, request
import logging

app = Flask(__name__)
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@app.route("/rolldice")
def roll_dice():
    player = request.args.get('player', default=None, type=str)
    result = str(roll())
    if player:
        logger.warning("%s is rolling the dice: %s", player, result)
    else:
        logger.warning("Anonymous player is rolling the dice: %s", result)
    return result


def roll():
    return randint(1, 6)
```

Run the application with the following command and open &lt; in your web browser to ensure it is working.

```sh
flask run -p 8080
```

#### Instrumentation

Zero-code instrumentation will generate telemetry data on your behalf. There are several options you can take, covered in more detail in Zero-code Instrumentation. Here we'll use the `opentelemetry-instrument` agent.

Install the `opentelemetry-distro` package, which contains the OpenTelemetry API, SDK and also the tools `opentelemetry-bootstrap` and `opentelemetry-instrument` you will use below.

```shell
pip install opentelemetry-distro
```

This will install Flask instrumentation.

#### Run the instrumented app

You can now run your instrumented app with `opentelemetry-instrument` and have it print to the console for now:

```shell
opentelemetry-instrument \
    --traces_exporter console \
    --metrics_exporter console \
    --logs_exporter console \
    --service_name dice-server \
    flask run -p 8080
```

The generated span tracks the lifetime of a request to the `/rolldice` route.

The log line emitted during the request contains the same trace ID and span ID and is exported to the console via the log exporter.

#### Add manual instrumentation to automatic instrumentation

Automatic instrumentation captures telemetry at the edges of your systems, such as inbound and outbound HTTP requests, but it doesn't capture what's going on in your application. For that you'll need to write some manual instrumentation. Here's how you can easily link up manual instrumentation with automatic instrumentation.

#### Traces

First, modify `app.py` to include code that initializes a tracer and uses it to create a trace that's a child of the one that's automatically generated:

```python
from random import randint
from flask import Flask

from opentelemetry import trace

# Acquire a tracer
tracer = trace.get_tracer("diceroller.tracer")

app = Flask(__name__)

@app.route("/rolldice")
def roll_dice():
    return str(roll())

def roll():
    # This creates a new span that's the child of the current one
    with tracer.start_as_current_span("roll") as rollspan:
        res = randint(1, 6)
        rollspan.set_attribute("roll.value", res)
        return res
```

The `parent_id` of `roll` is the same as the `span_id` for `/rolldice`, indicating a parent-child relationship!

#### Send telemetry to an OpenTelemetry Collector

A single telemetry sink shared by multiple services, to reduce overhead of switching exporters

Aggregating traces across multiple services, running on multiple hosts

A central place to process traces prior to exporting them to a backend

Unless you have just a single service or are experimenting, you'll want to use a collector in production deployments.

#### Configure and run a local collector

Then run the docker command to acquire and run the collector based on this configuration:

```shell
docker run -p 4317:4317 \
    -v /tmp/otel-collector-config.yaml:/etc/otel-collector-config.yaml \
    otel/opentelemetry-collector:latest \
    --config=/etc/otel-collector-config.yaml
```

You will now have a collector instance running locally, listening on port 4317.

#### Modify the command to export spans and metrics via OTLP

The next step is to modify the command to send spans and metrics to the collector via OTLP instead of the console.

To do this, install the OTLP exporter package:

```shell
pip install opentelemetry-exporter-otlp
```

The `opentelemetry-instrument` agent will detect the package you just installed and default to OTLP export when it's run next.

### Instrumentation · Languages

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/languages/python/instrumentation.md)

#### Setup

First, ensure you have the API and SDK packages:

```shell
pip install opentelemetry-api
pip install opentelemetry-sdk
```

#### Acquire Tracer

To start tracing, you'll need to initialize a `TracerProvider` and optionally set it as the global default.

```python
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import (
    BatchSpanProcessor,
    ConsoleSpanExporter,
)

provider = TracerProvider()
processor = BatchSpanProcessor(ConsoleSpanExporter())
provider.add_span_processor(processor)

# Sets the global default tracer provider
trace.set_tracer_provider(provider)

# Creates a tracer from the global tracer provider
tracer = trace.get_tracer("my.tracer.name")
```

#### Creating spans

To create a span, you'll typically want it to be started as the current span.

```python
def do_work():
    with tracer.start_as_current_span("span-name") as span:
        # do some work that 'span' will track
        print("doing some work...")
        # When the 'with' block goes out of scope, 'span' is closed for you
```

You can also use `start_span` to create a span without making it the current span. This is usually done to track concurrent or asynchronous operations.

#### Creating nested spans

If you have a distinct sub-operation you'd like to track as a part of another one, you can create spans to represent the relationship:

```python
def do_work():
    with tracer.start_as_current_span("parent") as parent:
        # do some work that 'parent' tracks
        print("doing some work...")
        # Create a nested span to track nested work
        with tracer.start_as_current_span("child") as child:
            # do some work that 'child' tracks
            print("doing some nested work...")
            # the nested span is closed when it's out of scope

        # This span is also closed when it goes out of scope
```

When you view spans in a trace visualization tool, `child` will be tracked as a nested span under `parent`.

#### Creating spans with decorators

It's common to have a single span track the execution of an entire function. In that scenario, there is a decorator you can use to reduce code:

```python
@tracer.start_as_current_span("do_work")
def do_work():
    print("doing some work...")
```

Use of the decorator is equivalent to creating the span inside `do_work()` and ending it when `do_work()` is finished.

To use the decorator, you must have a `tracer` instance available global to your function declaration.

#### Get the current span

Sometimes it's helpful to access whatever the current span is at a point in time so that you can enrich it with more information.

```python
from opentelemetry import trace

current_span = trace.get_current_span()
# enrich 'current_span' with some information
```

#### Add attributes to a span

Attributes let you attach key/value pairs to a span so it carries more information about the current operation that it's tracking.

```python
from opentelemetry import trace

current_span = trace.get_current_span()

current_span.set_attribute("operation.value", 1)
current_span.set_attribute("operation.name", "Saying hello!")
current_span.set_attribute("operation.other-stuff", [1, 2, 3])
```

#### Add semantic attributes

Semantic Attributes are pre-defined Attributes that are well-known naming conventions for common kinds of data. Using Semantic Attributes lets you normalize this kind of information across your systems.

To use Semantic Attributes in Python, ensure you have the semantic conventions package:

```shell
pip install opentelemetry-semantic-conventions
```

#### Adding events

An event is a human-readable message on a span that represents "something happening" during its lifetime. You can think of it as a primitive log.

#### Adding links

A span can be created with zero or more span links that causally link it to another span. A link needs a span context to be created.

#### Record exceptions in spans

It can be a good idea to record exceptions when they happen. It’s recommended to do this in conjunction with setting span status.

#### Using Environment Variables

`"xray"`: AWS X-Ray (third party)

`"ottrace"`: OT Trace (third party)

`"none"`: No automatically configured propagator.

The default configuration is equivalent to `OTEL_PROPAGATORS="tracecontext,baggage"`.

#### Using SDK APIs

Alternatively, you can change the format in code.

Note that environment variables will override what's configured in code.

Python Trace API Documentation

Python Trace SDK Documentation

#### Metrics

To start collecting metrics, you'll need to initialize a `MeterProvider` and optionally set it as the global default.

#### Creating and using synchronous instruments

Instruments are used to make measurements of your application. Synchronous instruments are used inline with application/business processing logic, like when handling a request or calling another service.

Using the Counter's add operation, the code below increments the count by one, using the work item's type as an attribute.

#### Creating and using asynchronous instruments

Asynchronous instruments give the user a way to register callback functions, which are invoked on demand to make measurements. This is useful to periodically measure a value that cannot be instrumented directly. Async instruments are created with zero or more callbacks which will be invoked during metric collection. Each callback accepts options from the SDK and returns its observations.

### Context propagation

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/context-propagation/index.md)

With context propagation, signals (traces, metrics, and logs) can be correlated with each other, regardless of where they are generated. Although not limited to tracing, context propagation allows traces to build causal information about a system across services that are arbitrarily distributed across process and network boundaries.

To understand context propagation, you need to understand two separate concepts: context and propagation.

#### Context

Context is an object that contains the information for the sending and receiving service, or execution unit, to correlate one signal with another.

When Service A calls Service B, Service A includes a trace ID and a span ID as part of the context. Service B uses these values to create a new span that belongs to the same trace, setting the span from Service A as its parent. This makes it possible to track the full flow of a request across service boundaries.

#### Propagation

Propagation is the mechanism that moves context between services and processes. It serializes or deserializes the context object and provides the relevant information to be propagated from one service to another.

Propagation is usually handled by instrumentation libraries and is transparent to the user. In the event that you need to manually propagate context, you can use the Propagators API.

OpenTelemetry maintains several official propagators. The default propagator uses the headers specified by the W3C TraceContext specification.

#### Example

A service called `Frontend` that provides different HTTP endpoints such as `POST /cart/add` and `GET /checkout/` reaches out to a downstream service `Product Catalog` via an HTTP endpoint `GET /product` to receive details on products that a user wants to add to the cart or that are part of the checkout. To understand activities in the `Product Catalog` service within the context of requests coming from `Frontend`, the context (here: Trace ID and Span ID as "Parent ID") is propagated using the `traceparent` header as it is defined in the W3C TraceContext specification. This means the IDs are embedded in the fields of the header:

```text
<version>-<trace-id>-<parent-id>-<trace-flags>
```

#### Traces

As mentioned, context propagation allows traces to build causal information across services. In this example, the two calls to the HTTP endpoint `GET /product` of service `Product Catalog` can be correlated with their upstream calls in service `Frontend` by extracting the remote context from the `traceparent` header and injecting it into the local context to set the Trace ID and Parent ID. With that, it is possible in a backend like Jaeger to see two requests as spans of one trace.

#### Logs

OpenTelemetry SDKs are able to automatically correlate logs with traces. This means they can inject context (Trace ID, Span ID) into a log record. This not only enables you to see logs in the context of the trace and span they belong to, but it also enables you to see logs that belong together across service or execution unit boundaries.

#### Metrics

In the case of metrics, context propagation enables you to aggregate measurements in that context. For example, instead of only looking at the response time of all the `GET /product` requests, you can also get metrics for combinations of `POST /cart/add &gt; GET /product` and `GET /checkout &gt; GET /product`.

#### Custom Context Propagation

On the side of the sender, the context is injected into the carrier, for example, into the headers of an HTTP request. In other cases, you need to find a place that can store metadata for your request.

On the receiving side, the context is extracted from the carrier. Again, in the case of HTTP, this is retrieved from the headers. In other cases, you pick the place you chose on the sending side to store the context.

## Libraries · Code based · Telemetry completeness

### Libraries

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/instrumentation/libraries.md)

OpenTelemetry provides instrumentation libraries for many libraries, which is typically done through library hooks or monkey-patching library code.

Custom logging hooks can be replaced by common and easy to use OpenTelemetry APIs, users will only interact with OpenTelemetry.

Traces, logs, metrics from library and application code are correlated and coherent.

Common conventions allow users to get similar and consistent telemetry within same technology and across libraries and languages.

Telemetry signals can be fine tuned (filtered, processed, aggregated) for various consumption scenarios using a wide variety of well-documented OpenTelemetry extensibility points.

#### Semantic conventions

Semantic conventions are the main source of truth about what information is included on spans produced by web frameworks, RPC clients, databases, messaging clients, infrastructure, and more. Conventions make instrumentation consistent: users who work with telemetry don't have to learn library specifics and observability vendors can build experiences for a wide variety of technologies, for example databases or messaging systems. When libraries follow conventions, many scenarios can be enabled without the user's input or configuration.

Semantic conventions are always evolving and new conventions are constantly added. If some don't exist for your library, consider adding them. Pay special attention to span names: strive to use meaningful names and consider cardinality when defining them. Also set the `schema_url` attribute that you can use to record what version of the semantic conventions you're using.

If you have any feedback or want to add a new convention, contribute by joining the Instrumentation Slack or by opening an issue or pull request in the Specification repository.

#### Defining spans

Spans and span hierarchies

Numerical attributes on spans, as an alternative to aggregated metrics

For example, if your library is making requests to a database, create spans only for the logical request to the database. The physical requests over the network should be instrumented within the libraries implementing that functionality. You should also favor capturing other activities, like object/data serialization as span events, rather than as additional spans.

Follow the semantic conventions when setting span attributes.

#### When not to instrument

Some libraries are thin clients wrapping network calls. Chances are that OpenTelemetry has an instrumentation library for the underlying RPC client. Check out the registry to find existing libraries. If a library exists, instrumenting the wrapper library might not be necessary.

Your library is a thin proxy on top of documented or self-explanatory APIs.

OpenTelemetry has instrumentation for underlying network calls.

There are no conventions your library should follow to enrich telemetry.

When in doubt, don't instrument. If you choose not to instrument, it might still be useful to provide a way to configure OpenTelemetry handlers for your internal RPC client instance. It's essential in languages that don't support fully automatic instrumentation and still useful in others.

The rest of this document provides guidance on what and how to instrument your application.

### Code based

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/instrumentation/code-based.md)

#### Import the OpenTelemetry API and SDK

You'll first need to import OpenTelemetry to your service code. If you're developing a library or some other component that is intended to be consumed by a runnable binary, then you would only take a dependency on the API. If your artifact is a standalone process or service, then you would take a dependency on the API and the SDK.

#### Configure the OpenTelemetry API

In order to create traces or metrics, you'll need to first create a tracer and/or meter provider. In general, we recommend that the SDK should provide a single default provider for these objects. You'll then get a tracer or meter instance from that provider, and give it a name and version. The name you choose here should identify what exactly is being instrumented -- if you're writing a library, for example, then you should name it after your library (for example `com.example.myLibrary`) as this name will namespace all spans or metric events produced. It is also recommended that you supply a version string (i.e., `semver:1.0.0`) that corresponds to the current version of your library or service.

#### Create Telemetry Data

Once you've configured the API and SDK, you'll then be free to create traces and metric events through the tracer and meter objects you obtained from the provider. Make use of Instrumentation Libraries for your dependencies -- check out the registry or your language's repository

#### Export Data

Once you've created telemetry data, you'll want to send it somewhere. OpenTelemetry supports two primary methods of exporting data from your process to an analysis backend, either directly from a process or by proxying it through the OpenTelemetry Collector.

In-process export requires you to import and take a dependency on one or more _exporters_, libraries that translate OpenTelemetry's in-memory span and metric objects into the appropriate format for telemetry analysis tools like Jaeger or Prometheus. In addition, OpenTelemetry supports a wire protocol known as `OTLP`, which is supported by all OpenTelemetry SDKs. This protocol can be used to send data to the OpenTelemetry Collector, a standalone binary process that can be run as a proxy or sidecar to your service instances or run on a separate host. The Collector can then be configured to forward and export this data to your choice of analysis tools.

In addition to open source tools such as Jaeger or Prometheus, a growing list of companies support ingesting telemetry data from OpenTelemetry. For details, see Vendors.

### Telemetry completeness

[Source · open-telemetry/opentelemetry.io](https://github.com/open-telemetry/opentelemetry.io/blob/main/content/en/docs/concepts/instrumentation/telemetry-completeness.md)

No work happened, so there was nothing to record.

Work started but stopped before it reached an instrumented step.

The work ran and was recorded, but the telemetry never reached your backend.

An empty query alone doesn't distinguish these cases. Expectations about when work should happen give you a starting point. Instrumentation at the workflow's boundaries then helps you check how far that work progressed.

Consider a service that processes files. A caller uploads a file, the service queues it, and a worker processes it. The examples below follow that file from acceptance to a result the caller can retrieve.

#### Define expected activity

Whether a quiet period is a problem depends on the application. A scheduled job has a known start time and an expected completion window. A service driven by requests might have no work overnight, while a deployment or planned maintenance can explain a gap at another time. Those expectations determine when an empty query is worth investigating.

For the file service, completion means the caller can read the result from its destination. A successful upload or a finished computation is an earlier milestone. This leaves two delays to document separately.

The time from accepting a file to making its result available to the caller.

The time for telemetry about that work to become queryable in the backend.

A slow worker affects the first delay. A delayed telemetry export affects the second. Using one window for both can make it harder to tell which path needs attention.

OpenTelemetry records and exports signals, but it doesn't know what you expect. You set up missing-data alerts and their evaluation windows in your monitoring system, using the expectations above.

#### Count workflow milestones

Workflow counters provide an aggregate view of progress. With code-based instrumentation, the application increments one counter when it accepts an item and another when that item reaches a final outcome. The count of items still in progress includes queued work and anything waiting for a retry.

These measurements need to cover the same set of jobs. For example, the queue can report waiting jobs while workers report their own active jobs. Adding several workers' observations of the same shared queue would count those jobs more than once. An observable UpDownCounter fits existing counts that can be added across instances. An observable gauge can report a shared total, provided queries avoid adding repeated observations of that total.

In this example, a file rejected at upload never entered the workflow, so it isn't counted. A file that was accepted and then failed validation did enter, so it counts as accepted with an unsuccessful outcome. Cancellation and expiry are unsuccessful outcomes too, if the service supports them. The application counts each item once when it accepts the item and once when the item finishes.

Over any interval, the counts for a workflow should balance:

```text
in progress at start + accepted during interval
  = completed during interval + ended unsuccessfully during interval
    + in progress at end
```

For example, suppose 10 files are in progress at the start and 100 are accepted during the interval. If 92 complete and 3 end unsuccessfully, 15 should still be in progress at the end.

A few workflow behaviors need explicit counting rules.

Retries. A retry is another attempt at the same item, not a new item. Your instrumentation should count acceptance only once and record the final outcome only when the item succeeds or no further attempts remain.

Duplicate deliveries. Deduplication keeps a repeated queue message from being counted as new work or producing a second final outcome.

Fan-out. When one input produces several outputs, separate output counters keep those measurements distinct from the input count.

Checking the balance requires each counter's increase over the interval and the in-progress count at both ends. For cumulative counters, the backend's calculation of interval increases must account for resets after process restarts. A rate measures items per unit of time, so you must convert it to an interval count before using it in this equation.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- open-telemetry/opentelemetry.io contributors — CC BY 4.0

[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) applies to the indicated text. See the notices for separate code terms.

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
