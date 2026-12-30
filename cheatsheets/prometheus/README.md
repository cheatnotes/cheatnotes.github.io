# Prometheus Cheat Sheet

Scrape local metrics, inspect targets and calculate rates from counters with PromQL.

## Prometheus commands

Use promtool from the same Prometheus distribution as the server. These examples assume a private local instance. Check configuration and rule tests before sending a reload. Query limits matter on high-cardinality systems.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://prometheus.io/docs/prometheus/latest/command-line/promtool/) · 30 commands

### Validate and run

**Check** · Check server build information.

```bash
prometheus --version
```

**Check** · Check CLI compatibility.

```bash
promtool --version
```

**Check** · Validate configuration and referenced files.

```bash
promtool check config prometheus.yml
```

**Check** · Check alert and recording rule syntax.

```bash
promtool check rules alerts.yml
```

**Check** · Run rule unit tests against synthetic series.

```bash
promtool test rules rules.test.yml
```

**Check** · Validate the web TLS and authentication file.

```bash
promtool check web-config web.yml
```

**Check** · Lint a saved exposition sample.

```bash
promtool check metrics < metrics.txt
```

**Check** · Trace discovered labels for the node scrape job.

```bash
promtool check service-discovery prometheus.yml node
```

**Change** · Start a foreground server with a separate data directory on an unused port.

```bash
prometheus --config.file=prometheus.yml --storage.tsdb.path=./lab-tsdb --web.listen-address=127.0.0.1:9090 --storage.tsdb.retention.time=7d
```

**Change** · Set the local HTTP base for the remaining commands.

```bash
export PROM=http://127.0.0.1:9090
```

### Health and targets

**Check** · Check whether the process responds.

```bash
curl -fsS "$PROM/-/healthy"
```

**Check** · Confirm readiness for queries.

```bash
curl -fsS "$PROM/-/ready"
```

**Check** · Verify which release is serving requests.

```bash
curl -fsS "$PROM/api/v1/status/buildinfo"
```

**Check** · Look for scrape errors and last scrape times.

```bash
curl -fsS "$PROM/api/v1/targets?state=active"
```

**Check** · Inspect evaluation state.

```bash
curl -fsS "$PROM/api/v1/rules"
```

**Check** · Review pending and firing alerts.

```bash
curl -fsS "$PROM/api/v1/alerts"
```

**Check** · Check discovered alert destinations.

```bash
curl -fsS "$PROM/api/v1/alertmanagers"
```

**Check** · List job labels before filtering queries.

```bash
curl -fsS "$PROM/api/v1/label/job/values"
```

**Check** · Identify expensive metric names and labels.

```bash
curl -fsS "$PROM/api/v1/status/tsdb"
```

### PromQL and maintenance

**Check** · Find failing scrape targets. Missing targets require separate discovery checks.

```bash
promtool query instant "$PROM" 'up == 0'
```

**Check** · Count observed targets by job.

```bash
promtool query instant "$PROM" 'count by (job) (up)'
```

**Check** · Calculate request rates for an exported counter.

```bash
promtool query instant "$PROM" 'sum by (job) (rate(http_requests_total[5m]))'
```

**Check** · Estimate pooled p95 latency from a classic histogram.

```bash
promtool query instant "$PROM" 'histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))'
```

**Check** · Collect instant results as JSON with proper URL encoding.

```bash
curl -fsSG "$PROM/api/v1/query" --data-urlencode 'query=sum(up) by (job)'
```

**Check** · Inspect fifteen minutes of data in thirty-second steps.

```bash
curl -fsSG "$PROM/api/v1/query_range" --data-urlencode 'query=up' --data "start=$(($(date +%s)-900))" --data "end=$(date +%s)" --data 'step=30s'
```

**Check** · List blocks in an offline copy.

```bash
promtool tsdb list ./offline-copy
```

**Check** · Analyze churn away from production storage.

```bash
promtool tsdb analyze ./offline-copy
```

**Change** · Reload validated files only when the protected lifecycle endpoint was deliberately enabled.

```bash
curl -fsS -X POST "$PROM/-/reload"
```

**Change** · Use the service reload action instead if the unit implements it.

```bash
systemctl reload prometheus
```

**Check** · Check the service log after configuration changes.

```bash
journalctl -u prometheus -n 80 --no-pager
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `job_name` | Group of scrape targets |
| `up` | Last scrape success |
| `rate` | Per-second counter increase |
| `instance` | Target address label |

## Before you start

Prometheus and promtool on the same host. Start in a new folder with port 9090 free. This example scrapes the server itself.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `prometheus.yml`

```yaml
global:
  scrape_interval: 5s
  scrape_timeout: 3s
scrape_configs:
  - job_name: notes
    static_configs:
      - targets: ["127.0.0.1:9090"]
        labels:
          environment: local
```

## Check and start the server

```bash
promtool check config prometheus.yml
prometheus --config.file=prometheus.yml \
  --storage.tsdb.path=./notes-data \
  --web.listen-address=127.0.0.1:9090
```

Leave the process running. Open `/targets` on this server after two scrape intervals. The notes job should be UP with an environment label of local.

## Query from a second terminal

```bash
promtool query instant http://127.0.0.1:9090 'up{job="notes"}'
promtool query instant http://127.0.0.1:9090 'sum by (job) (rate(prometheus_http_requests_total{job="notes"}[1m]))'
```

The first result should be 1. The second estimates requests per second across handlers. Apply rate to individual counters before summing so resets are handled per series.

## Troubleshooting

**Empty rate** — Wait for several samples and check the raw metric name. A range needs at least two data points.

**Target down** — Read the target error. In a container, loopback refers to that container’s own network namespace.

## Further reading

[Prometheus documentation](https://prometheus.io/docs/prometheus/latest/getting_started/)


## Practice lab

### A dashboard shows a misleading zero

Query the raw counter, the target health series and the calculated rate independently. Widen the range until several scrapes are present. Compare rate before aggregation with aggregation before rate after one target restarts. Missing observations need their own alert.

## Prometheus reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Getting started

[Source · prometheus/prometheus](https://github.com/prometheus/prometheus/blob/main/docs/getting_started.md)

This guide is a "Hello World"-style tutorial which shows how to install, configure, and use a simple Prometheus instance. You will download and run Prometheus locally, configure it to scrape itself and an example application, then work with queries, rules, and graphs to use collected time series data.

### Downloading and running Prometheus

Download the latest release of Prometheus for your platform, then extract and run it:

```bash
tar xvfz prometheus-*.tar.gz
cd prometheus-*/
```

Before starting Prometheus, let's configure it.

### Configuring Prometheus to monitor itself

Prometheus collects metrics from _targets_ by scraping metrics HTTP endpoints. Since Prometheus exposes data in the same manner about itself, it can also scrape and monitor its own health.

While a Prometheus server that collects only data about itself is not very useful, it is a good starting example. Save the following basic Prometheus configuration as a file named `prometheus.yml`:

```yaml
global:
  scrape_interval:     15s # By default, scrape targets every 15 seconds.

  # Attach these labels to any time series or alerts when communicating with
  # external systems (federation, remote storage, Alertmanager).
  external_labels:
    monitor: 'codelab-monitor'

# A scrape configuration containing exactly one endpoint to scrape:
# Here it's Prometheus itself.
scrape_configs:
  # The job name is added as a label `job=<job_name>` to any timeseries scraped from this config.
  - job_name: 'prometheus'

    # Override the global default and scrape targets from this job every 5 seconds.
    scrape_interval: 5s

    static_configs:
      - targets: ['localhost:9090']
```

For a complete specification of configuration options, see the configuration documentation.

### Starting Prometheus

To start Prometheus with your newly created configuration file, change to the directory containing the Prometheus binary and run:

```bash
# Start Prometheus.
# By default, Prometheus stores its database in ./data (flag --storage.tsdb.path).
./prometheus --config.file=prometheus.yml
```

Prometheus should start up. You should also be able to browse to a status page about itself at localhost:9090. Give it a couple of seconds to collect data about itself from its own HTTP metrics endpoint.

You can also verify that Prometheus is serving metrics about itself by navigating to its metrics endpoint: localhost:9090/metrics

### Using the expression browser

Let us explore data that Prometheus has collected about itself. To use Prometheus's built-in expression browser, navigate to and choose the "Graph" tab.

As you can gather from localhost:9090/metrics, one metric that Prometheus exports about itself is named `prometheus_target_interval_length_seconds` (the actual amount of time between target scrapes). Enter the below into the expression console and then click "Execute":

```
prometheus_target_interval_length_seconds
```

This should return a number of different time series (along with the latest value recorded for each), each with the metric name `prometheus_target_interval_length_seconds`, but with different labels. These labels designate different latency percentiles and target group intervals.

If we are interested only in 99th percentile latencies, we could use this query:

```
prometheus_target_interval_length_seconds{quantile="0.99"}
```

To count the number of returned time series, you could write:

```
count(prometheus_target_interval_length_seconds)
```

For more about the expression language, see the expression language documentation.

### Using the graphing interface

To graph expressions, navigate to and use the "Graph" tab.

For example, enter the following expression to graph the per-second rate of chunks being created in the self-scraped Prometheus:

```
rate(prometheus_tsdb_head_chunks_created_total[1m])
```

Experiment with the graph range parameters and other settings.

### Starting up some sample targets

Let's add additional targets for Prometheus to scrape.

### Configure Prometheus to monitor the sample targets

Now we will configure Prometheus to scrape these new targets. Let's group all three endpoints into one job called `node`. We will imagine that the first two endpoints are production targets, while the third one represents a canary instance. To model this in Prometheus, we can add several groups of endpoints to a single job, adding extra labels to each group of targets. In this example, we will add the `group="production"` label to the first group of targets, while adding `group="canary"` to the second.

To achieve this, add the following job definition to the `scrape_configs` section in your `prometheus.yml` and restart your Prometheus instance:

```yaml
scrape_configs:
  - job_name:       'node'

    # Override the global default and scrape targets from this job every 5 seconds.
    scrape_interval: 5s

    static_configs:
      - targets: ['localhost:8080', 'localhost:8081']
        labels:
          group: 'production'

      - targets: ['localhost:8082']
        labels:
          group: 'canary'
```

Go to the expression browser and verify that Prometheus now has information about time series that these example endpoints expose, such as `node_cpu_seconds_total`.

To check that Prometheus is scraping the new targets, go to localhost:9090/targets, or open the Status menu and select Target health. Under the `node` job you should see the three endpoints, each with a state of `UP`. Following the configuration above, `localhost:8080` and `localhost:8081` are labeled `group="production"` and `localhost:8082` is labeled `group="canary"`. If an endpoint shows `DOWN`, make sure the corresponding Node Exporter is still running on that port.

To browse every metric name that is currently available, open the query options menu (the three-dots button to the right of the expression input) and select Explore metrics.

### Configure rules for aggregating scraped data into new time series

Try graphing this expression.

Restart Prometheus with the new configuration and verify that a new time series with the metric name `job_instance_mode:node_cpu_seconds:avg_rate5m` is now available by querying it through the expression browser or graphing it.

### Reloading configuration

As mentioned in the configuration documentation a Prometheus instance can have its configuration reloaded without restarting the process by using the SIGHUP signal. If you're running on Linux this can be performed by using kill -s SIGHUP , replacing  with your Prometheus process ID.

### Shutting down your instance gracefully

While Prometheus does have recovery mechanisms in the case that there is an abrupt process failure it is recommended to use signals or interrupts for a clean shutdown of a Prometheus instance. On Linux, this can be done by sending the `SIGTERM` or `SIGINT` signals to the Prometheus process. For example, you can use `kill -s `, replacing ` with the signal name and ` with the Prometheus process ID. Alternatively, you can press the interrupt character at the controlling terminal, which by default is `^C` (Control-C).

## Management API

[Source · prometheus/prometheus](https://github.com/prometheus/prometheus/blob/main/docs/management_api.md)

Prometheus provides a set of management APIs to facilitate automation and integration.

### Health check

This endpoint always returns 200 and should be used to check Prometheus health.

### Readiness check

This endpoint returns 200 when Prometheus is ready to serve traffic (i.e. respond to queries).

### Reload

This endpoint triggers a reload of the Prometheus configuration and rule files. It's disabled by default and can be enabled via the `--web.enable-lifecycle` flag.

Alternatively, a configuration reload can be triggered by sending a `SIGHUP` to the Prometheus process.

### Quit

This endpoint triggers a graceful shutdown of Prometheus. It's disabled by default and can be enabled via the `--web.enable-lifecycle` flag.

Alternatively, a graceful shutdown can be triggered by sending a `SIGTERM` to the Prometheus process.

## Storage

[Source · prometheus/prometheus](https://github.com/prometheus/prometheus/blob/main/docs/storage.md)

Prometheus includes a local on-disk time series database, but also optionally integrates with remote storage systems.

### Local storage

Prometheus's local time series database stores data in a custom, highly efficient format on local storage.

### On-disk layout

Ingested samples are grouped into two-hour blocks. Each block consists of a directory that contains a chunks subdirectory with all the time series samples for that time window, a metadata file, and an index file (which maps metric names and labels to the time series in the chunks directory). The samples in the chunks directory are organized into one or more segment files, each up to 512 MB by default. When series are deleted via the API, the deletion records are stored in separate tombstone files rather than being immediately removed from the chunk segments.

The current block for incoming samples is kept in memory and is not fully persisted. It is secured against crashes by a write-ahead log (WAL) that can be replayed when the Prometheus server restarts. Write-ahead log files are stored in the `wal` directory in 128MB segments. These files contain raw data that has not yet been compacted; thus they are significantly larger than regular block files. Prometheus will retain a minimum of three write-ahead log files. High-traffic servers may retain more than three WAL files in order to keep at least two hours of raw data.

Note that a limitation of local storage is that it is not clustered or replicated. Thus, it is not arbitrarily scalable or durable in the face of drive or node outages and should be managed like any other single node database. With proper architecture, it is possible to retain years of data in local storage.

Snapshots are recommended for backups. Backups made without snapshots run the risk of losing data that was recorded since the last TSDB block was created, which typically happens every two hours, covering the last three hours of samples. Excluding the WAL files (the `chunks_head/`, `wal/`, and `wbl/` directories in `storage.tsdb.path`) on backup or restore will ensure a coherent backup, in any case, at the cost of losing the time range covered by the WAL files.

Alternatively, external storage may be used via the remote read/write APIs. Careful evaluation is required for these systems as they vary greatly in durability, performance, and efficiency.

For further details on file format, see TSDB format.

### Compaction

The initial two-hour blocks are eventually compacted into longer blocks in the background.

Compaction will create larger blocks containing data spanning up to 10% of the retention time, or 31 days, whichever is smaller. Because both the source blocks and the new compacted block must coexist on disk, on-disk size can briefly exceed `storage.tsdb.retention.size`; the excess is released when the next retention cleanup removes the source blocks.

### Operational aspects

`--storage.tsdb.path`: Where Prometheus writes its database. Defaults to `data/`.

`--storage.tsdb.retention.time`: How long to retain samples in storage. If neither this flag nor `storage.tsdb.retention.size` is set, the retention time defaults to `15d`. Supported units: y, w, d, h, m, s, ms.

`--storage.tsdb.retention.size`: The maximum number of bytes of storage blocks to retain. The oldest data will be removed first. Defaults to `0` or disabled. Units supported: B, KB, MB, GB, TB, PB, EB. Ex: "512MB". Based on powers-of-2, so 1KB is 1024B. Only the persistent blocks are deleted to honor this retention although WAL and m-mapped chunks are counted in the total size. So the minimum requirement for the disk is the peak space taken by the `wal` (the WAL and Checkpoint) and `chunks_head` (m-mapped Head chunks) directory combined (peaks every 2 hours).

`--storage.tsdb.wal-compression`: Enables compression of the write-ahead log (WAL). Depending on your data, you can expect the WAL size to be halved with little extra CPU load. This flag was introduced in 2.11.0 and enabled by default in 2.20.0. Note that once enabled, downgrading Prometheus to a version below 2.11.0 will require deleting the WAL.

Prometheus stores an average of only 1-2 bytes per sample. Thus, to plan the capacity of a Prometheus server, you can use the rough formula:

```
needed_disk_space = retention_time_seconds * ingested_samples_per_second * bytes_per_sample
```

To lower the rate of ingested samples, you can either reduce the number of time series you scrape (fewer targets or fewer series per target), or you can increase the scrape interval. However, reducing the number of series is likely more effective, due to compression of samples within a series.

If your local storage becomes corrupted to the point where Prometheus will not start it is recommended to backup the storage directory and restore the corrupted block directories from your backups. If you do not have backups the last resort is to remove the corrupted files. For example you can try removing individual block directories or the write-ahead-log (WAL) files. Note that this means losing the data for the time range those blocks or WAL covers.

CAUTION: Non-POSIX compliant filesystems are not supported for Prometheus' local storage as unrecoverable corruptions may happen. NFS filesystems (including AWS's EFS) are not supported. NFS could be POSIX-compliant, but most implementations are not. It is strongly recommended to use a local filesystem for reliability.

If both time and size retention policies are specified, whichever triggers first will be used.

Expired block cleanup happens in the background. It may take up to two hours to remove expired blocks. Blocks must be fully expired before they are removed.

### Right-Sizing Retention Size

If you are utilizing `storage.tsdb.retention.size` to set a size limit, you will want to consider the right size for this value relative to the storage you have allocated for Prometheus. It is wise to reduce the retention size to provide a buffer, ensuring that older entries will be removed before the allocated storage for Prometheus becomes full.

At present, we recommend setting the retention size to, at most, 80-85% of your allocated Prometheus disk space. The remaining 15-20% buffer covers the temporary extra space required by in-progress compactions (see Compaction), which keep both the source blocks and the newly compacted block on disk at the same time before the old blocks are removed.

### Monitoring WAL disk usage

Track `prometheus_tsdb_wal_storage_size_bytes`, which measures the WAL directory including checkpoints, alongside free space on the filesystem that holds `storage.tsdb.path`.

`prometheus_tsdb_compactions_failed_total`: failed head compactions prevent WAL truncation from running.

`prometheus_tsdb_checkpoint_deletions_failed_total`: failed deletion of old checkpoints leaves leftover checkpoints that continue to increase `prometheus_tsdb_wal_storage_size_bytes`.

### Remote storage integrations

Prometheus's local storage is limited to a single node's scalability and durability. Instead of trying to solve clustered storage in Prometheus itself, Prometheus offers a set of interfaces that allow integrating with remote storage systems.

### Overview

Prometheus can write samples that it ingests to a remote URL in a Remote Write format.

Prometheus can receive samples from other clients in a Remote Write format.

Prometheus can read (back) sample data from a remote URL in a Remote Read format.

Prometheus can return sample data requested by clients in a Remote Read format.

The remote read and write protocols both use a snappy-compressed protocol buffer encoding over HTTP. The Remote Write 2.0 receiver also accepts `gzip` and `zstd` `Content-Encoding` values. The read protocol is not yet considered as stable API.

The write protocol has a stable specification for 1.0 version and experimental specification for 2.0 version, both supported by Prometheus server.

Note that on the read path, Prometheus only fetches raw series data for a set of label selectors and time ranges from the remote end. All PromQL evaluation on the raw data still happens in Prometheus itself. This means that remote read queries have some scalability limit, since all necessary data needs to be loaded into the querying Prometheus server first and then processed there. However, supporting fully distributed evaluation of PromQL was deemed infeasible for the time being.

Prometheus also serves both protocols. The built-in remote write receiver can be enabled by setting the `--web.enable-remote-write-receiver` command line flag. When enabled, the remote write receiver endpoint is `/api/v1/write`. The remote read endpoint is available on `/api/v1/read`.

## Alerting rules

[Source · prometheus/prometheus](https://github.com/prometheus/prometheus/blob/main/docs/configuration/alerting_rules.md)

Alerting rules allow you to define alert conditions based on Prometheus expression language expressions and to send notifications about firing alerts to an external service. Whenever the alert expression results in one or more vector elements at a given point in time, the alert counts as active for these elements' label sets.

### Defining alerting rules

Alerting rules are configured in Prometheus in the same way as recording rules.

An example rules file with an alert would be:

```yaml
groups:
- name: example
  labels:
    team: myteam
  rules:
  - alert: HighRequestLatency
    expr: job:request_latency_seconds:mean5m{job="myjob"} > 0.5
    for: 10m
    keep_firing_for: 5m
    labels:
      severity: page
    annotations:
      summary: High request latency
```

The optional `for` clause causes Prometheus to wait for a certain duration between first encountering a new expression output vector element and counting an alert as firing for this element. In this case, Prometheus will check that the alert continues to be active during each evaluation for 10 minutes before firing the alert. Elements that are active, but not firing yet, are in the pending state. Alerting rules without the `for` clause will become active on the first evaluation.

There is also an optional `keep_firing_for` clause that tells Prometheus to keep this alert firing for the specified duration after the firing condition was last met. This can be used to prevent situations such as flapping alerts, false resolutions due to lack of data loss, etc. Alerting rules without the `keep_firing_for` clause will deactivate on the first evaluation where the condition is not met (assuming any optional `for` duration described above has been satisfied).

The `labels` clause allows specifying a set of additional labels to be attached to the alert. Any existing conflicting labels will be overwritten. The label values can be templated. Reserved metric schema labels (`name`, `type`, `unit`) from the rule expression or `labels` are stripped from alerts and from the synthetic `ALERTS` and `ALERTS_FOR_STATE` series. When `--enable-feature=type-and-unit-labels` or `--enable-feature=metadata-wal-records` is enabled, `ALERTS` and `ALERTS_FOR_STATE` are recorded as `gauge` metrics.

The `annotations` clause specifies a set of informational labels that can be used to store longer additional information such as alert descriptions or runbook links. The annotation values can be templated.

### Templating

Label and annotation values can be templated using console templates. The `$labels` variable holds the label key/value pairs of an alert instance. The configured external labels can be accessed via the `$externalLabels` variable. The `$value` variable holds the evaluated value of an alert instance.

### Inspecting alerts during runtime

To manually inspect which alerts are active (pending or firing), navigate to the "Alerts" tab of your Prometheus instance. This will show you the exact label sets for which each defined alert is currently active.

For pending and firing alerts, Prometheus also stores synthetic time series of the form `ALERTS{alertname="", alertstate="", }`. The sample value is set to `1` as long as the alert is in the indicated active (pending or firing) state, and the series is marked stale when this is no longer the case.

### Sending alert notifications

Prometheus's alerting rules are good at figuring what is broken *right now*, but they are not a fully-fledged notification solution. Another layer is needed to add summarization, notification rate limiting, silencing and alert dependencies on top of the simple alert definitions. In Prometheus's ecosystem, the Alertmanager takes on this role. Thus, Prometheus may be configured to periodically send information about alert states to an Alertmanager instance, which then takes care of dispatching the right notifications. Prometheus can be configured to automatically discover available Alertmanager instances through its service discovery integrations.

## Configuration · Configuration

[Source · prometheus/prometheus](https://github.com/prometheus/prometheus/blob/main/docs/configuration/configuration.md)

### Configuration

Prometheus is configured via command-line flags and a configuration file. While the command-line flags configure immutable system parameters (such as storage locations, amount of data to keep on disk and in memory, etc.), the configuration file defines everything related to scraping jobs and their instances, as well as which rule files to load.

To view all available command-line flags, run `./prometheus -h`.

Prometheus can reload its configuration at runtime. If the new configuration is not well-formed, the changes will not be applied. A configuration reload is triggered by sending a `SIGHUP` to the Prometheus process or sending a HTTP POST request to the `/-/reload` endpoint (when the `--web.enable-lifecycle` flag is enabled). This will also reload any configured rule files.

### Configuration file

To specify which configuration file to load, use the `--config.file` flag.

The file is written in YAML format, defined by the scheme described below. Brackets indicate that a parameter is optional. For non-list parameters the value is set to the specified default.

The other placeholders are specified separately.

A valid example file can be found here.

The global configuration specifies parameters that are valid in all other configuration contexts. They also serve as defaults for other configuration sections.

A `scrape_config` section specifies a set of targets and parameters describing how to scrape them. In the general case, one scrape configuration specifies a single job. In advanced configurations, this may change.

Targets may be statically configured via the `static_configs` parameter or dynamically discovered using one of the supported service-discovery mechanisms.

Additionally, `relabel_configs` allow advanced modifications to any target and its labels before scraping.

Where  must be unique across all scrape configurations.

A `http_config` allows configuring HTTP requests.

A `tls_config` allows configuring TLS connections.

OAuth 2.0 authentication using the client credentials or password grant type. Prometheus fetches an access token from the specified endpoint with the given client access and credentials.

AWS SD configurations allow retrieving scrape targets from AWS services. This is a unified service discovery that supports multiple AWS service types through the `role` parameter.

### ec2

The `ec2` role discovers targets from AWS EC2 instances. The private IP address is used by default, but may be changed to the public IP address with relabeling.

`__meta_ec2_ami`: the EC2 Amazon Machine Image

`__meta_ec2_architecture`: the architecture of the instance

`__meta_ec2_availability_zone`: the availability zone in which the instance is running

`__meta_ec2_availability_zone_id`: the availability zone ID in which the instance is running (requires `ec2:DescribeAvailabilityZones`)

`__meta_ec2_instance_lifecycle`: the lifecycle of the EC2 instance, set only for 'spot' or 'scheduled' instances, absent otherwise

`__meta_ec2_instance_state`: the state of the EC2 instance

`__meta_ec2_instance_type`: the type of the EC2 instance

`__meta_ec2_ipv6_addresses`: comma separated list of IPv6 addresses assigned to the instance's network interfaces, if present

`__meta_ec2_owner_id`: the ID of the AWS account that owns the EC2 instance

`__meta_ec2_platform`: the Operating System platform, set to 'windows' on Windows servers, absent otherwise

`__meta_ec2_default_ipv6_address`: the first primary IPv6 address found if present, otherwise first non-primary IPv6 address, if present

`__meta_ec2_primary_ipv6_addresses`: comma separated list of the Primary IPv6 addresses of the instance, if present. The list is ordered based on the position of each corresponding network interface in the attachment order.

`__meta_ec2_primary_subnet_id`: the subnet ID of the primary network interface, if available

`__meta_ec2_private_dns_name`: the private DNS name of the instance, if available

`__meta_ec2_private_ip`: the private IP address of the instance, if present

`__meta_ec2_public_dns_name`: the public DNS name of the instance, if available

`__meta_ec2_public_ip`: the public IP address of the instance, if available

`__meta_ec2_region`: the region of the instance

`__meta_ec2_subnet_id`: comma separated list of subnets IDs in which the instance is running, if available

`__meta_ec2_tag_`: each tag value of the instance

`__meta_ec2_vpc_id`: the ID of the VPC in which the instance is running, if available

### lightsail

The `lightsail` role discovers targets from AWS Lightsail instances. The private IP address is used by default, but may be changed to the public IP address with relabeling.

`__meta_lightsail_availability_zone`: the availability zone in which the instance is running

`__meta_lightsail_blueprint_id`: the Lightsail blueprint ID

`__meta_lightsail_bundle_id`: the Lightsail bundle ID

`__meta_lightsail_instance_name`: the name of the Lightsail instance

`__meta_lightsail_instance_state`: the state of the Lightsail instance

`__meta_lightsail_instance_support_code`: the support code of the Lightsail instance

`__meta_lightsail_ipv6_addresses`: comma separated list of IPv6 addresses assigned to the instance's network interfaces, if present

`__meta_lightsail_private_ip`: the private IP address of the instance

`__meta_lightsail_public_ip`: the public IP address of the instance, if available

`__meta_lightsail_region`: the region of the instance

`__meta_lightsail_tag_`: each tag value of the instance

### ecs

The `ecs` role discovers targets from AWS ECS containers.

awsvpc mode (Fargate and EC2 with ENI): Uses the task's private IP address from its elastic network interface

bridge mode (EC2): Uses the EC2 host instance's private IP address

host mode (EC2): Uses the EC2 host instance's private IP address

The private IP address is used by default, but may be changed to the public IP address with relabeling.

`ecs:DescribeContainerInstances` (required for EC2 launch type tasks)

`ec2:DescribeInstances` (required for EC2 launch type tasks)

`ec2:DescribeNetworkInterfaces` (required to get public IP for awsvpc mode tasks)

`__meta_ecs_cluster`: the name of the ECS cluster

`__meta_ecs_cluster_arn`: the ARN of the ECS cluster

`__meta_ecs_service`: the name of the ECS service

`__meta_ecs_service_arn`: the ARN of the ECS service

`__meta_ecs_service_status`: the status of the ECS service

`__meta_ecs_task_group`: the ECS task group (typically service:service-name)

`__meta_ecs_task_arn`: the ARN of the ECS task

`__meta_ecs_task_definition`: the ARN of the ECS task definition

`__meta_ecs_ip_address`: the private IP address of the task

`__meta_ecs_launch_type`: the launch type of the task (EC2 or Fargate)

`__meta_ecs_desired_status`: the desired status of the task

`__meta_ecs_last_status`: the last known status of the task

`__meta_ecs_health_status`: the health status of the task

`__meta_ecs_platform_family`: the platform family (e.g., Linux, Windows)

`__meta_ecs_subnet_id`: the subnet ID where the task is running

`__meta_ecs_availability_zone`: the availability zone where the task is running

`__meta_ecs_public_ip`: the public IP address (from ENI for awsvpc mode, from EC2 instance for bridge/host mode), if available

`__meta_ecs_network_mode`: the network mode of the task (awsvpc or bridge)

`__meta_ecs_container_instance_arn`: the ARN of the container instance (EC2 launch type only)

`__meta_ecs_ec2_instance_id`: the EC2 instance ID (EC2 launch type only)

`__meta_ecs_ec2_instance_type`: the EC2 instance type (EC2 launch type only)

`__meta_ecs_ec2_instance_private_ip`: the private IP address of the EC2 instance (EC2 launch type only)

`__meta_ecs_ec2_instance_public_ip`: the public IP address of the EC2 instance, if available (EC2 launch type only)

`__meta_ecs_tag_cluster_`: each cluster tag value, keyed by tag name

`__meta_ecs_tag_service_`: each service tag value, keyed by tag name

`__meta_ecs_tag_task_`: each task tag value, keyed by tag name

`__meta_ecs_tag_ec2_`: each EC2 instance tag value, keyed by tag name (EC2 launch type only)

### msk

The `msk` role discovers targets from AWS MSK (Managed Streaming for Apache Kafka) provisioned clusters.

This service discovery only works with provisioned clusters. Serverless clusters are not supported as they do not expose individual broker nodes.

Broker nodes: Kafka broker instances (supports both ZooKeeper-based and KRaft-based clusters)

KRaft Controller nodes: Controller instances (KRaft-based clusters only)

JMX Exporter: Available on both broker and KRaft controller nodes (when enabled)

Node Exporter: Available on broker nodes only (when enabled)

`__meta_msk_cluster_name`: the name of the MSK cluster

`__meta_msk_cluster_arn`: the ARN of the MSK cluster

`__meta_msk_cluster_state`: the state of the MSK cluster (e.g., ACTIVE, CREATING, DELETING)

`__meta_msk_cluster_type`: the type of the MSK cluster (always PROVISIONED, as serverless clusters are skipped)

`__meta_msk_cluster_version`: the current version of the MSK cluster

`__meta_msk_cluster_kafka_version`: the Kafka version running on the cluster

`__meta_msk_cluster_jmx_exporter_enabled`: whether JMX exporter is enabled on the cluster; this label is absent (not `false`) when Open Monitoring is not enabled on the cluster

`__meta_msk_cluster_configuration_arn`: the ARN of the MSK configuration; this label is absent when the cluster is not using custom config

`__meta_msk_cluster_configuration_revision`: the revision of the MSK configuration; this label is absent when the cluster is not using custom config

`__meta_msk_cluster_tag_`: each cluster tag value, keyed by tag name

`__meta_msk_node_type`: the type of the node (BROKER or CONTROLLER)

`__meta_msk_node_arn`: the ARN of the node

`__meta_msk_node_added_time`: the time the node was added to the cluster

`__meta_msk_node_instance_type`: the instance type of the node

`__meta_msk_node_attached_eni`: the ID of the attached ENI

`__meta_msk_broker_id`: the broker ID (broker nodes only)

`__meta_msk_broker_endpoint_index`: the index of the broker endpoint (broker nodes only)

`__meta_msk_broker_client_subnet`: the client subnet of the broker (broker nodes only)

`__meta_msk_broker_client_vpc_ip`: the VPC IP address of the broker (broker nodes only)

`__meta_msk_broker_node_exporter_enabled`: whether node exporter is enabled on brokers (broker nodes only); this label is absent (not `false`) when Open Monitoring is not enabled on the cluster

## Recording rules

[Source · prometheus/prometheus](https://github.com/prometheus/prometheus/blob/main/docs/configuration/recording_rules.md)

### Configuring rules

Prometheus supports two types of rules which may be configured and then evaluated at regular intervals: recording rules and alerting rules. To include rules in Prometheus, create a file containing the necessary rule statements and have Prometheus load the file via the `rule_files` field in the Prometheus configuration. Rule files use YAML.

The rule files can be reloaded at runtime by sending `SIGHUP` to the Prometheus process. The changes are only applied if all rule files are well-formatted.

### Syntax-checking rules

To quickly check whether a rule file is syntactically correct without starting a Prometheus server, you can use Prometheus's `promtool` command-line utility tool:

```bash
promtool check rules /path/to/example.rules.yml
```

The `promtool` binary is part of the `prometheus` archive offered on the project's download page.

When the file is syntactically valid, the checker prints a textual representation of the parsed rules to standard output and then exits with a `0` return status.

If there are any syntax errors or invalid input arguments, it prints an error message to standard error and exits with a `1` return status.

### Recording rules

Recording rules allow you to precompute frequently needed or computationally expensive expressions and save their result as a new set of time series. Querying the precomputed result will then often be much faster than executing the original expression every time it is needed. This is especially useful for dashboards, which need to query the same expression repeatedly every time they refresh.

Recording and alerting rules exist in a rule group. Rules within a group are run sequentially at a regular interval, with the same evaluation time. The names of recording rules must be valid metric names. The names of alerting rules must be valid label values.

The syntax of a rule file is:

```yaml
groups:
  [ - <rule_group> ]
```

A simple example rules file would be:

```yaml
groups:
  - name: example
    rules:
    - record: code:prometheus_http_requests_total:sum
      expr: sum by (code) (prometheus_http_requests_total)
```

When `--enable-feature=auto-recording-metadata` is enabled (alongside `--enable-feature=metadata-wal-records` or `--enable-feature=type-and-unit-labels`), Prometheus automatically deduces `type` and `unit` for recorded series at evaluation time and uses any compatible fields under `metadata:` as overrides.

### Limiting alerts and series

A limit for alerts produced by alerting rules and series produced recording rules can be configured per-group. When the limit is exceeded, _all_ series produced by the rule are discarded, and if it's an alerting rule, _all_ alerts for the rule, active, pending, or inactive, are cleared as well. The event will be recorded as an error in the evaluation, and as such no stale markers are written.

### Rule query offset

This is useful to ensure the underlying metrics have been received and stored in Prometheus. Metric availability delays are more likely to occur when Prometheus is running as a remote write target due to the nature of distributed systems, but can also occur when there's anomalies with scraping and/or short evaluation intervals.

### Failed rule evaluations due to slow evaluation

If a rule group hasn't finished evaluating before its next evaluation is supposed to start (as defined by the `evaluation_interval`), the next evaluation will be skipped. Subsequent evaluations of the rule group will continue to be skipped until the initial evaluation either completes or times out. When this happens, there will be a gap in the metric produced by the recording rule. The `rule_group_iterations_missed_total` metric will be incremented for each missed iteration of the rule group.

## Basics

[Source · prometheus/prometheus](https://github.com/prometheus/prometheus/blob/main/docs/querying/basics.md)

Prometheus provides a functional query language called PromQL (Prometheus Query Language) that lets the user select and aggregate time series data in real time.

When you send a query request to Prometheus, it can be an _instant query_, evaluated at one point in time, or a _range query_ at equally-spaced steps between a start and an end time. PromQL works exactly the same in each case; the range query is just like an instant query run multiple times at different timestamps.

In the Prometheus UI, the "Table" tab is for instant queries and the "Graph" tab is for range queries.

Other programs can fetch the result of a PromQL expression via the HTTP API.

### Examples

This document is a Prometheus basic language reference. For learning, it may be easier to start with a couple of examples.

### Samples

The value of a sample at a given timestamp returned by PromQL may be a float or a native histogram. A float sample is a simple floating point number, whereas a native histograms sample contains a full histogram including count, sum, and buckets.

Note that the term “histogram sample” in the PromQL documentation always refers to a native histogram. The term "classic histogram" refers to a set of time series containing float samples with the `_bucket`, `_count`, and `_sum` suffixes that together describe a histogram. From the perspective of PromQL, these contain just float samples, there are no “classic histogram samples”.

Both float samples and histogram samples can have a counter or a gauge “flavor”. Float samples with a counter or gauge flavor are generally simply called “counters” or “gauges”, respectively, while their histogram counterparts are called “counter histograms” or “gauge histograms”. Float samples do not store their flavor, leaving it to the user to take their flavor into account when writing PromQL queries. (By convention, time series containing float counters have a name ending on `_total` to help with the distinction.)

Since histogram samples “know” their counter or gauge flavor, this allows reliable warnings about mismatched operations. For example, applying the `rate` function to gauge floats will most likely produce a nonsensical result, but the query will be processed without complains. However, if applied to gauge histograms, the result of the query will be annotated with a warning.

### Expression language data types

Instant vector - a set of time series containing a single sample for each time series, all sharing the same timestamp

Range vector - a set of time series containing a range of data points over time for each time series

Scalar - a simple numeric floating point value

String - a simple string value; currently unused

Depending on the use case (e.g. when graphing vs. displaying the output of an expression), only some of these types are legal as the result of a user-specified expression. For instant queries, any of the above data types are allowed as the root of the expression. Range queries only support scalar-typed and instant-vector-typed expressions.

Both vectors and time series may contain a mix of float samples and histogram samples.

### Reconciliation of histogram bucket layouts

Native histograms can have different bucket layouts, but they are generally convertible to compatible versions to apply binary and aggregation operations to them. Functions acting on range vectors that are applicable to native histograms also perform such reconciliation. In binary operations this reconciliation is performed pairwise, in aggregation operations and functions all histogram samples are reconciled to one compatible bucket layout.

Not all bucket layouts can be reconciled, if incompatible histograms are encountered in an operation, the corresponding output vector element is removed from the result, flagged with a warn-level annotation. More details can be found in the native histogram specification.

### Literals

The following section describes literal values of various kinds. Note that there is no “histogram literal”.

### String literals

String literals are designated by single quotes, double quotes or backticks.

Conversely, escape characters are not parsed in string literals designated by backticks. It is important to note that, unlike Go, Prometheus does not discard newlines inside backticks.

label_replace(up, "host", "$1", "instance", "(.*)\.example\.com") label_replace(up, "host", "$1", "instance", `(.*).example.com`)

### Float literals and time durations

Additionally, underscores (`_`) can be used in between decimal or hexadecimal digits to improve readability.

`m` – minutes – 1m equals 60s (ignoring leap seconds)

`d` – days – 1d equals 24h (ignoring so-called daylight saving time)

`y` – years – 1y equals 365d (ignoring leap days)

Suffixing a decimal integer number with one of the units above is a different representation of the equivalent number of seconds as a bare float literal.

Multiple units can be combined by concatenation of suffixed integers. Units must be ordered from the longest to the shortest. A given unit must only appear once per float literal.

### Duration expressions

Arithmetic expressions can be used wherever a time duration is expected, that is in range vector selectors and in offset durations.

rate(http_requests_total[5m * 2]) # 10 minute range rate(http_requests_total[(5+2) * 1m]) # 7 minute range

http_requests_total offset (1h / 2) # 30 minute offset http_requests_total offset ((2 ^ 3) * 1m) # 8 minute offset

When using `offset` with a duration expression, you must wrap the expression in parentheses. Without parentheses, only the first duration value is used in the offset calculation.

`step()` resolves to the step width of a range query, and to `0s` for an instant query.

`range()` resolves to the full range of a range query (end time − start time), and to `0s` for an instant query. This is particularly useful in combination with `@ end()` to look back over the entire query range, e.g. `max_over_time(metric[range()] @ end())`.

`min_of(, )` returns the smaller of the two durations, which is useful for capping a duration at a maximum value.

`max_of(, )` returns the larger of the two durations, which is useful for enforcing a minimum value.

For example, `max_of(step(), 5s)` ensures the duration is never shorter than `5s`, while `min_of(range(), 1h)` caps the duration at `1h`.

Like the scalar functions, `min_of` and `max_of` ignore a `NaN` argument if the other argument is not `NaN`. If both arguments are `NaN`, the result is `NaN`. A duration expression whose final result is `NaN` or infinite is rejected.

Duration expressions are not supported in the `@` modifier.

`5m * 2` is equivalent to `10m` or `600s`.

`10m - 1m` is equivalent to `9m` or `540s`.

`(5+2) * 1m` is equivalent to `7m` or `420s`.

`1h / 2` is equivalent to `30m` or `1800s`.

`4h % 3h` is equivalent to `1h` or `3600s`.

`(2 ^ 3) * 1m` is equivalent to `8m` or `480s`.

`step() + 1` is equivalent to the query step width increased by `1s`.

`max_of(step(), 5s)` is equivalent to the larger of the query step width and `5s`.

`min_of(2 * step() + 5s, 5m)` is equivalent to the smaller of twice the query step increased by `5s` and `5m`.

### Time series selectors

These are the basic building-blocks that instruct PromQL what data to fetch.

### Instant vector selectors

Instant vector selectors allow the selection of a set of time series and a single sample value for each at a given timestamp (point in time). In the simplest form, only a metric name is specified, which results in an instant vector containing elements for all time series that have this metric name.

The value returned will be that of the most recent sample at or before the query's evaluation timestamp (in the case of an instant query) or the current step within the query (in the case of a range query). The `@` modifier allows overriding the timestamp relative to which the selection takes place. Time series are only returned if their most recent sample is less than the lookback period ago.

http_requests_total{job="prometheus",group="canary"}

`=`: Select labels that are exactly equal to the provided string.

`!=`: Select labels that are not equal to the provided string.

## Examples

[Source · prometheus/prometheus](https://github.com/prometheus/prometheus/blob/main/docs/querying/examples.md)

### Simple time series selection

http_requests_total{job="apiserver", handler="/api/comments"}

http_requests_total{job="apiserver", handler="/api/comments"}[5m]

Note that an expression resulting in a range vector cannot be graphed directly, but viewed in the tabular ("Console") view of the expression browser.

### Subquery

Return the 5-minute rate of the `http_requests_total` metric for the past 30 minutes, with a resolution of 1 minute.

This is an example of a nested subquery. The subquery for the `deriv` function uses the default resolution. Note that using subqueries unnecessarily is unwise.

### Using functions, operators, etc.

sum by (job) ( rate(http_requests_total[5m]) )

sum by (app, proc) ( instance_memory_limit_bytes - instance_memory_usage_bytes ) / 1024 / 1024

topk(3, sum by (app, proc) (rate(instance_cpu_time_ns[5m])))

integral((absent(metric_name) or vector(0))[1d:5m])

The `or vector(0)` supplies zero when the metric is present, so the integral does not connect separate periods of absence across healthy periods.

## Functions

[Source · prometheus/prometheus](https://github.com/prometheus/prometheus/blob/main/docs/querying/functions.md)

Some functions have default arguments, e.g. `year(v=vector(time()) instant-vector)`. This means that there is one argument `v` which is an instant vector, which if not provided it will default to the value of the expression `vector(time())`.

### abs()

`abs(v instant-vector)` returns a vector containing all float samples in the input vector converted to their absolute value. Histogram samples in the input vector are ignored silently.

### absent()

`absent(v instant-vector)` returns an empty vector if the vector passed to it has any elements (float samples or histogram samples) and a 1-element vector with the value 1 if the vector passed to it has no elements.

This is useful for alerting on when no time series exist for a given metric name and label combination.

```
absent(nonexistent{job="myjob"})
# => {job="myjob"}

absent(nonexistent{job="myjob",instance=~".*"})
# => {job="myjob"}

absent(sum(nonexistent{job="myjob"}))
# => {}
```

In the first two examples, `absent()` tries to be smart about deriving labels of the 1-element output vector from the input vector.

### absent_over_time()

`absent_over_time(v range-vector)` returns an empty vector if the range vector passed to it has any elements (float samples or histogram samples) and a 1-element vector with the value 1 if the range vector passed to it has no elements.

This is useful for alerting on when no time series exist for a given metric name and label combination for a certain amount of time.

```
absent_over_time(nonexistent{job="myjob"}[1h])
# => {job="myjob"}

absent_over_time(nonexistent{job="myjob",instance=~".*"}[1h])
# => {job="myjob"}

absent_over_time(sum(nonexistent{job="myjob"})[1h:])
# => {}
```

In the first two examples, `absent_over_time()` tries to be smart about deriving labels of the 1-element output vector from the input vector.

### ceil()

`ceil(v instant-vector)` returns a vector containing all float samples in the input vector rounded up to the nearest integer value greater than or equal to their original value. Histogram samples in the input vector are ignored silently.

### changes()

For each input time series, `changes(v range-vector)` returns the number of times its value has changed within the provided time range as an instant vector. A float sample followed by a histogram sample, or vice versa, counts as a change. A counter histogram sample followed by a gauge histogram sample with otherwise exactly the same values, or vice versa, does not count as a change.

### clamp()

`clamp(v instant-vector, min scalar, max scalar)` clamps the values of all float samples in `v` to have a lower limit of `min` and an upper limit of `max`. Histogram samples in the input vector are ignored silently.

Return an empty vector if `min &gt; max`

The function returns `NaN` if `min` or `max` is `NaN`

Float samples are unchanged if `min` is `-Inf` and `max` is `+Inf`

### clamp_max()

`clamp_max(v instant-vector, max scalar)` clamps the values of all float samples in `v` to have an upper limit of `max`. Histogram samples in the input vector are ignored silently.

The function returns `NaN` if the `max` argument is `NaN`

Float samples are unchanged if `max` is `+Inf`

All float samples are set to `-Inf` if `max` is `-Inf`

### clamp_min()

`clamp_min(v instant-vector, min scalar)` clamps the values of all float samples in `v` to have a lower limit of `min`. Histogram samples in the input vector are ignored silently.

The function returns `NaN` if the `min` argument is `NaN`

Float samples are unchanged if `min` is `-Inf`

All float samples are set to `+Inf` if `min` is `+Inf`

### day_of_month()

`day_of_month(v=vector(time()) instant-vector)` interprets float samples in `v` as timestamps (number of seconds since January 1, 1970 UTC) and returns the day of the month (in UTC) for each of those timestamps. Returned values are from 1 to 31. Histogram samples in the input vector are ignored silently.

### day_of_week()

`day_of_week(v=vector(time()) instant-vector)` interprets float samples in `v` as timestamps (number of seconds since January 1, 1970 UTC) and returns the day of the week (in UTC) for each of those timestamps. Returned values are from 0 to 6, where 0 means Sunday etc. Histogram samples in the input vector are ignored silently.

### day_of_year()

`day_of_year(v=vector(time()) instant-vector)` interprets float samples in `v` as timestamps (number of seconds since January 1, 1970 UTC) and returns the day of the year (in UTC) for each of those timestamps. Returned values are from 1 to 365 for non-leap years, and 1 to 366 in leap years. Histogram samples in the input vector are ignored silently.

### days_in_month()

`days_in_month(v=vector(time()) instant-vector)` interprets float samples in `v` as timestamps (number of seconds since January 1, 1970 UTC) and returns the number of days in the month of each of those timestamps (in UTC). Returned values are from 28 to 31. Histogram samples in the input vector are ignored silently.

### delta()

`delta(v range-vector)` calculates the difference between the first and last value of each time series element in a range vector `v`, returning an instant vector with the given deltas and equivalent labels. The delta is extrapolated to cover the full time range as specified in the range vector selector, so that it is possible to get a non-integer result even if the sample values are all integers.

`delta` acts on histogram samples by calculating a new histogram where each component (sum and count of observations, buckets) is the difference between the respective component in the first and last native histogram in `v`. However, each element in `v` that contains a mix of float samples and histogram samples within the range will be omitted from the result vector, flagged by a warn-level annotation.

`delta` should only be used with gauges (for both floats and histograms).

### deriv()

`deriv(v range-vector)` calculates the per-second derivative of each float time series in the range vector `v`, using simple linear regression. The range vector must have at least two float samples in order to perform the calculation. When `+Inf` or `-Inf` are found in the range vector, the slope and offset value calculated will be `NaN`.

`deriv` should only be used with gauges and only works for float samples. Elements in the range vector that contain only histogram samples are ignored entirely. For elements that contain a mix of float and histogram samples, only the float samples are used as input, which is flagged by an info-level annotation.

### end()

This function has to be enabled via the feature flag `--enable-feature=promql-experimental-functions`.

`end()` returns the end timestamp of the current query range evaluation as the number of seconds since January 1, 1970 UTC. For instant queries, this is equal to the evaluation timestamp.

### double_exponential_smoothing()

`double_exponential_smoothing(v range-vector, sf scalar, tf scalar)` produces a smoothed value for each float time series in the range in `v`. The lower the smoothing factor `sf`, the more importance is given to old data. The higher the trend factor `tf`, the more trends in the data is considered. Both `sf` and `tf` must be between 0 and 1. For additional details, refer to NIST Engineering Statistics Handbook. In Prometheus V2 this function was called `holt_winters`. This caused confusion since the Holt-Winters method usually refers to triple exponential smoothing. Double exponential smoothing as implemented here is also referred to as "Holt Linear".

`double_exponential_smoothing` should only be used with gauges and only works for float samples. Elements in the range vector that contain only histogram samples are ignored entirely. For elements that contain a mix of float and histogram samples, only the float samples are used as input, which is flagged by an info-level annotation.

### floor()

`floor(v instant-vector)` returns a vector containing all float samples in the input vector rounded down to the nearest integer value smaller than or equal to their original value. Histogram samples in the input vector are ignored silently.

### histogram_avg()

`histogram_avg(v instant-vector)` returns the arithmetic average of observed values stored in each native histogram sample in `v`. Float samples are ignored and do not show up in the returned vector.

### histogram_count() and histogram_sum()

`histogram_count(v instant-vector)` returns the count of observations stored in each native histogram sample in `v`. Float samples are ignored and do not show up in the returned vector.

Similarly, `histogram_sum(v instant-vector)` returns the sum of observations stored in each native histogram sample.

### histogram_fraction()

`histogram_fraction(lower scalar, upper scalar, b instant-vector)` returns the estimated fraction of observations between the provided lower and upper values for each classic or native histogram contained in `b`. Float samples in `b` are considered the counts of observations in each bucket of one or more classic histograms, while native histogram samples in `b` are treated each individually as a separate histogram. This works in the same way as for `histogram_quantile()`. (See there for more details.)

If the provided lower and upper values do not coincide with bucket boundaries, the calculated fraction is an estimate, using the same interpolation method as for `histogram_quantile()`. (See there for more details.) Especially with classic histograms, it is easy to accidentally pick lower or upper values that are very far away from any bucket boundary, leading to large margins of error. Rather than using `histogram_fraction()` with classic histograms, it is often a more robust approach to directly act on the bucket series when calculating fractions. See the calculation of the Apdex score as a typical example.

## Operators

[Source · prometheus/prometheus](https://github.com/prometheus/prometheus/blob/main/docs/querying/operators.md)

PromQL supports unary, binary, and aggregation operators.

### Unary operator

The only unary operator in PromQL is `-` (unary minus). It can be applied to a scalar or an instant vector. In the former case, it returns a scalar with inverted sign. In the latter case, it returns an instant vector with inverted sign for each element. The sign of a histogram sample is inverted by inverting the sign of all bucket populations and the count and the sum of observations. The resulting histogram sample is always considered a gauge histogram.

A histogram with any negative bucket population or a negative count of observations should only be used as an intermediate result. If such a negative histogram is the final outcome of a recording rule, the rule evaluation will fail. Negative histograms cannot be represented by any of the exchange formats (exposition, remote-write, OTLP), so they cannot ingested into Prometheus in any way and are only created by PromQL expressions.

### Binary operators

Binary operators cover basic logical and arithmetic operations. For operations between two instant vectors, the matching behavior can be modified.

### Arithmetic binary operators

Binary arithmetic operators are defined between scalar/scalar, vector/scalar, and vector/vector value pairs. They follow the usual IEEE 754 floating point arithmetic, including the handling of special values like `NaN`, `+Inf`, and `-Inf`.

Between two scalars, the behavior is straightforward: they evaluate to another scalar that is the result of the operator applied to both scalar operands.

Between an instant vector and a scalar, the operator is applied to the value of every data sample in the vector.

If the data sample is a float, the operation is performed between that float and the scalar. For example, if an instant vector of float samples is multiplied by 2, the result is another vector of float samples in which every sample value of the original vector is multiplied by 2.

For `*`, all bucket populations and the count and the sum of observations are multiplied by the scalar. If the scalar is negative, the resulting histogram is considered a gauge histogram. Otherwise, the counter vs. gauge flavor of the input histogram sample is retained.

For `/`, the histogram sample has to be on the left hand side (LHS), followed by the scalar on the right hand side (RHS). All bucket populations and the count and the sum of observations are then divided by the scalar. A division by zero results in a histogram with no regular buckets and the zero bucket population and the count and sum of observations all set to `+Inf`, `-Inf`, or `NaN`, depending on their values in the input histogram (positive, negative, or zero/`NaN`, respectively). If the scalar is negative, the resulting histogram is considered a gauge histogram. Otherwise, the counter vs. gauge flavor of the input histogram sample is retained.

For `/` with a scalar on the LHS and a histogram sample on the RHS, and similarly for all other arithmetic binary operators in any combination of a scalar and a histogram sample, there is no result and the corresponding element is removed from the resulting vector. Such a removal is flagged by an info-level annotation.

Between two instant vectors, a binary arithmetic operator is applied to each entry in the LHS vector and its matching element in the RHS vector. The result is propagated into the result vector with the grouping labels becoming the output label set. By default, series for which no matching entry in the opposite vector can be found are not part of the result. This behavior can be adjusted using fill modifiers.

If two float samples are matched, the arithmetic operator is applied to the two input values.

If two histogram samples are matched, only `+` and `-` are valid operations, each adding or subtracting all matching bucket populations and the count and the sum of observations. All other operations result in the removal of the corresponding element from the output vector, flagged by an info-level annotation. The `+` and `-` operations should generally only be applied to gauge histograms, but PromQL allows them for counter histograms, too, to cover specific use cases, for which special attention is required to avoid problems with unaligned counter resets. (Certain incompatibilities of counter resets can be detected by PromQL and are flagged with a warn-level annotations.) Adding two counter histograms results in a counter histogram. All other combination of operands and all subtractions result in a gauge histogram.

In any arithmetic binary operation involving vectors, the metric name (as well as `type` and `unit`, when the `type-and-unit-labels` feature flag is enabled) is dropped. This occurs even if `name`, `type`, or `unit` are explicitly mentioned in `on` (see for further discussion).

For any arithmetic binary operation that may result in a negative histogram, take into account the respective note above.

### Trigonometric binary operators

Trigonometric operators allow trigonometric functions to be executed on two vectors using vector matching, which isn't available with normal functions. They act in the same manner as arithmetic operators. They only operate on float samples. Operations involving histogram samples result in the removal of the corresponding vector elements from the output vector, flagged by an info-level annotation.

### Bitwise binary operators

These act like arithmetic operators, supporting scalar/scalar, vector/scalar, and vector/vector operands with the usual vector matching and group modifiers. Operands must be nonnegative integers up to `2^53 - 1`; any other value (fractional, negative, out-of-range, infinite, or `NaN`) produces `NaN`. Operations involving histogram samples remove the corresponding vector elements and emit an info-level annotation. The metric name is dropped from the result.

For example, check whether the flag with value 64 is set:

```promql
(node_timex_status bitand 64) != 0
```

### Histogram trim operators

`&lt;/` (trim upper): removes all observations above a threshold value

`&gt;/` (trim lower): removes all observations below a threshold value

Histogram trim operators are defined between vector/scalar and vector/vector value pairs, where the left hand side is a native histogram (either exponential or NHCB), and the right hand side is a float threshold value.

In case the threshold value is not aligned to one of the bucket boundaries of the histogram, either linear (for NHCB and zero buckets of exponential histogram) or exponential (for non zero bucket of exponential histogram) interpolation is applied to compute the estimated count of observations that remain in the bucket containing the threshold.

In case when some observations get trimmed, the new sum of observation values is recomputed (approximately) based on the remaining observations.

### Comparison binary operators

Comparison operators are defined between scalar/scalar, vector/scalar, and vector/vector value pairs. By default they filter. Their behavior can be modified by providing `bool` after the operator, which will return `0` or `1` for the value rather than filtering.

Between two scalars, the `bool` modifier must be provided and these operators result in another scalar that is either `0` (`false`) or `1` (`true`), depending on the comparison result.

Between an instant vector and a scalar, these operators are applied to the value of every data sample in the vector, and vector elements between which the comparison result is false get dropped from the result vector. These operations only work with float samples in the vector. For histogram samples, the corresponding element is removed from the result vector, flagged by an info-level annotation.

Between two instant vectors, these operators behave as a filter by default, applied to matching entries. Vector elements for which the expression is not true or which do not find a match on the other side of the expression get dropped from the result, while the others are propagated into a result vector with the grouping labels becoming the output label set.

Matches between two float samples work as usual.

Matches between a float sample and a histogram sample are invalid, and the corresponding element is removed from the result vector, flagged by an info-level annotation.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- prometheus/prometheus contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
