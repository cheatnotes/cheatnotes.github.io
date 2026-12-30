# Grafana Cheat Sheet

Provision a Prometheus data source and build a dashboard panel with a measurable health check.

## Grafana commands

Use the combined grafana binary on a Linux package installation. Set GRAFANA_TOKEN privately to a least-privilege service account token. The HTTP examples target installations retaining the classic /api routes. Use an isolated organization for dashboard changes. Keep backups private.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://grafana.com/docs/grafana/latest/cli/) · 30 commands

### Server and plugins

**Check** · Identify the installed CLI version.

```bash
grafana cli -v
```

**Check** · Inspect server options.

```bash
grafana server --help
```

**Check** · Confirm supported commands for this release.

```bash
grafana cli plugins --help
```

**Check** · List installed plugins in the default directory.

```bash
grafana cli plugins ls
```

**Check** · Browse published plugin identifiers.

```bash
grafana cli plugins list-remote
```

**Check** · Check available versions before choosing one.

```bash
grafana cli plugins list-versions grafana-clock-panel
```

**Change** · Install a compatible signed panel under the service account.

```bash
grafana cli --pluginsDir /var/lib/grafana/plugins plugins install grafana-clock-panel
```

**Change** · Update only the reviewed plugin.

```bash
grafana cli --pluginsDir /var/lib/grafana/plugins plugins update grafana-clock-panel
```

**Remove** · Remove a panel plugin after checking dashboard dependencies.

```bash
grafana cli --pluginsDir /var/lib/grafana/plugins plugins remove grafana-clock-panel
```

**Check** · Read current service status.

```bash
systemctl status grafana-server --no-pager
```

**Check** · Look for provisioning and plugin failures.

```bash
journalctl -u grafana-server -n 100 --no-pager
```

**Change** · Restart during maintenance to load changed plugins.

```bash
systemctl restart grafana-server
```

### Authenticated inspection

**Change** · Use loopback locally or trusted HTTPS for a remote server.

```bash
export GF=http://127.0.0.1:3000
```

**Check** · Check database health and server version.

```bash
curl -fsS "$GF/api/health"
```

**Change** · Define a Bash helper that reads the header from standard input.

```bash
gfapi() { printf 'Authorization: Bearer %s\n' "$GRAFANA_TOKEN" | curl -fsS -H @- "$GF/api/$1" "${@:2}"; }
```

**Check** · Confirm organization identity.

```bash
gfapi org
```

**Check** · Find dashboard UIDs.

```bash
gfapi 'search?type=dash-db&limit=50'
```

**Check** · Identify destination folders.

```bash
gfapi 'search?type=dash-folder'
```

**Check** · Inspect configured data source metadata privately.

```bash
gfapi datasources
```

**Check** · Request the plugin health check for a real data source UID.

```bash
gfapi datasources/uid/prom-main/health
```

**Check** · Correlate recent annotations with incidents.

```bash
gfapi 'annotations?limit=20'
```

**Check** · Inspect provisioned alert rules with authorized access.

```bash
gfapi v1/provisioning/alert-rules
```

### Dashboard backup and restore

**Check** · Read the dashboard and metadata by UID.

```bash
gfapi dashboards/uid/web-lab
```

**Change** · Save the original response before editing.

```bash
gfapi dashboards/uid/web-lab > web-backup.json
```

**Check** · Check identity and optimistic version.

```bash
jq '.dashboard | {uid,title,version}' web-backup.json
```

**Check** · Inventory top-level panel titles.

```bash
jq -r '.dashboard.panels[]?.title' web-backup.json
```

**Change** · Prepare a new dashboard without overwriting the original.

```bash
jq '{dashboard:(.dashboard | .id=null | .uid=null | .title="Web lab copy"),overwrite:false}' web-backup.json > copy.json
```

**Change** · Create the reviewed copy and record its returned UID.

```bash
gfapi dashboards/db -X POST -H 'Content-Type: application/json' --data-binary @copy.json
```

**Check** · Confirm the copy appears in search.

```bash
gfapi 'search?query=Web%20lab%20copy'
```

**Change** · Clear the session token from the current shell.

```bash
unset GRAFANA_TOKEN
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `uid` | Stable data source identifier |
| `access proxy` | Grafana server sends queries |
| `instant` | One evaluation per series |
| `range` | Repeated evaluations over time |

## Before you start

A disposable local Grafana installation and the Prometheus guide’s notes job on the same host. Use the configured provisioning directory and a Grafana account with dashboard edit access.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `provisioning/datasources/notes.yaml`

```yaml
apiVersion: 1
datasources:
  - name: Notes Prometheus
    uid: notes-prom
    type: prometheus
    access: proxy
    url: http://127.0.0.1:9090
    editable: false
    jsonData:
      timeInterval: 5s
```

## Verify both services

```bash
curl -fsS http://127.0.0.1:9090/-/ready
curl -fsS http://127.0.0.1:3000/api/health
```

Copy the YAML into the test instance’s provisioning/datasources folder and restart Grafana. In Explore choose Notes Prometheus and query `up{job="notes"}`.

## Create a scrape success panel

```promql
# Enter this expression in the Grafana PromQL editor
100 * avg_over_time(up{job="notes"}[5m])
```

Choose a time series panel, a 15-minute time range and Percent (0–100). Use `{{instance}}` for the legend. A steady 100 means every recorded scrape succeeded. Missing samples require separate checks.

## Troubleshooting

**No data** — Widen the time range and compare the job label in Explore. A missing series differs from a measured zero.

**Connection refused** — The proxy resolves the URL from the Grafana server. For separate containers use a shared network service name.

## Further reading

[Grafana documentation](https://grafana.com/docs/grafana/latest/administration/provisioning/)


## Practice lab

### A panel and an alert disagree

Record the data source UID, exact expression, evaluation interval and reduction method. Reproduce the query at the alert timestamp. Check for dashboard variables, transformations or time overrides that the alert rule does not share. Test a missing series separately.

## Grafana reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Fundamentals · Templates · Provisioning

### Fundamentals

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/alerting/fundamentals/_index.md)

#### Introduction to Grafana Alerting

Grafana Alerting lets you define alert rules across multiple data sources and manage notifications with flexible routing.

Built on the Prometheus alerting model, it integrates with the Grafana stack to provide a scalable and effective alerting setup across a wide range of environments.

For a hands-on introduction, refer to Getting started with Grafana Alerting tutorials.

#### How it works at a glance

Grafana Alerting periodically evaluates alert rules by executing their data source queries and checking their conditions.

Each alert rule can produce multiple alert instances—one per time series or dimension.

If a condition is breached, an alert instance fires.

Firing (and resolved) alert instances are sent for notifications, either directly to a contact point or through notification policies for more flexibility.

#### Fundamentals

The following concepts are key to your understanding of how Grafana Alerting works.

#### Alert rules

An alert rule consists of one or more queries and expressions that select the data you want to measure. It also contains a condition, which is the threshold that an alert rule must meet or exceed to fire.

In the alert rule, choose the contact point or notification policies to determine how to receive the alert notifications.

#### Alert rule evaluation

Alert rules are frequently evaluated and the state of their alert instances is updated accordingly. Only alert instances that are in a firing or resolved state are sent in notifications.

#### Alert instances

Each alert rule can produce multiple alert instances (also known as alerts) - one alert instance for each time series or dimension. This allows you to observe multiple resources in a single expression.

```promql
sum by(cpu) (
  rate(node_cpu_seconds_total{mode!="idle"}[1m])
)
```

A rule using the PromQL expression above creates as many alert instances as the amount of CPUs after the first evaluation, enabling a single rule to report the status of each CPU.

_For a demo, see the multi-dimensional alerts example._

#### Contact points

Contact points determine the notification message and where notifications are sent. For example, you might have a contact point that sends notifications to an email address, to Slack, to an incident management system (IRM) such as Grafana IRM or PagerDuty, or to a webhook.

#### Notification messages

By default, notification messages include alert details, such as the number of alerts, their status, and annotations to help responders address alert issues. Notification messages can also be customized.

In the alert rule, you can choose a contact point to receive the alert notifications or use notification policies instead.

#### Notification policies

Notification policies are an advanced option for handling alert notifications by distinct scopes, such as by team or service—ideal for managing large alerting systems.

Notification policies routes alerts to contact points via label matching. They are defined in a tree structure, where the root of the notification policy tree is the Default notification policy, which ensures all alert instances are handled.

Each notification policy decides where to send the alert (contact point) and when to send the notification (timing options).

#### Notification grouping

To reduce alert noise, Grafana Alerting groups related firing alerts into a single notification by default. You can customize this behavior in the alert rule or notification policy settings.

#### Silences and mute timings

Silences and mute timings allow you to pause notifications without interrupting alert rule evaluation. Use a silence to pause notifications on a one-time basis, such as during a maintenance window; and use mute timings to pause notifications at regular intervals, such as evenings and weekends.

### Templates

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/alerting/fundamentals/templates.md)

Use templating to customize, format, and reuse alert notification messages. Create more flexible and informative alert notification messages by incorporating dynamic content, such as metric values, labels, and other contextual information.

Annotations add extra information, like `summary` and `description`, to alert instances for notification messages.

Template annotations to display query values that are meaningful to the alert, for example, the server name or the threshold query value.

Labels are used to differentiate an alert instance from all other alert instances.

Template labels to add an additional label based on a query value, or when the labels from the query are incomplete or not descriptive enough.

Avoid displaying query values in labels as this can create numerous alert instances—use annotations instead.

Notification templates are used by contact points for consistent messaging in notification titles and descriptions.

Template notifications when you want to customize the appearance and information of your notifications.

Avoid using notification templates to add extra information to alert instances—use annotations instead.

For a practical example of templating, refer to our Getting Started with Templating tutorial.

This diagram illustrates the entire templating process, from querying labels and templating the alert summary and notification to the final alert notification message.

The alert rule query returns `12345`, along with the values of the `instance` and `job` labels.

This query result breaches the alert rule condition, firing the alert instance.

The alert instance generates an annotation summary, defined by the template used in the alert rule summary. In this case, it displays the value of the `instance` label: `server1`.

The Alertmanager receives the firing alert instance, including the final annotation summary, and determines the contact point that will process the alert.

The Alertmanager uses the contact point's notification template to format the message, then sends the notification to the configured destination(s)—an email address.

#### Template annotations

Annotations can be defined in the alert rule to add extra information to alert instances.

When creating an alert rule, Grafana suggests several optional annotations, such as `description`, `summary`, and `runbook_url`, which help identify and respond to alerts. You can also create custom annotations.

Annotations are key-value pairs, and their values can contain a combination of text and template code that is evaluated when the alert fires.

Show the query value that triggers the alert.

Include labels returned by the query that identify the alert.

Format the annotation message depending on a query value.

Here’s an example of templating an annotation, which explains where and why the alert was triggered. In this case, the alert triggers when CPU usage exceeds a threshold, and the `summary` annotation provides the relevant details.

The outcome of this template would be:

```
CPU usage for Instance 1 has exceeded 80% (81.2345) for the last 5 minutes.
```

Implement annotations that provide meaningful information to respond to your alerts. Annotations are displayed in the Grafana alert detail view and are included by default in notifications.

#### Template labels

Labels are used to differentiate one alert instance from all other alert instances, as the set of labels uniquely identifies an alert instance. Notification policies and silences use labels to handle alert instances.

### Provisioning

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/administration/provisioning/index.md)

#### Provision Grafana

Grafana has an active provisioning system that uses configuration files. You can define data sources and dashboards using files that can be version controlled, making GitOps more natural.

For advanced as code options such as Infrastructure as code, Git Sync or on-prem file provisioning refer to Deploy, configure and provision Grafana with as-code workflows.

#### Configuration file

Refer to Configuration

#### Configuration file locations

Grafana reads its default configuration from `/conf/defaults.ini`.

Grafana reads custom configuration from `/conf/custom.ini`. You can override the custom configuration path with the `--config` option.

The Deb and RPM packages install the configuration file at `/etc/grafana/grafana.ini`. The Grafana init.d script sets the `--config` option to that path.

#### Use environment variables

You can use environment variable lookups in all provisioning configuration. The syntax for an environment variable is `$ENV_VAR_NAME` or `${ENV_VAR_NAME}`.

Only use environment variables for configuration values. Do not use it for keys or bigger parts of the configuration file structure.

Use environment variables in dashboard provisioning configuration, but not in the dashboard definition files themselves.

#### Use of the special character $

Grafana's provisioning system considers any set of characters after an `$` a variable name.

Replaces the variables that use the syntax `${ENV_VAR_NAME}`.

Next, it replaces the variables that use the syntax `$ENV_VAR_NAME`.

If your data contains the character `$`, for example `Pa$sw0rd`, and you're using an environment variable, use the `$ENV_VAR_NAME` syntax to avoid double expansion. If you use the `${ENV_VAR_NAME}` syntax, the value will be first replaced as `Pa$sw0rd` and then again as `Pa` since `$sw0rd` will be considered another variable.

#### Data sources

You can manage data sources in Grafana by adding YAML configuration files in the `provisioning/datasources` directory. Each configuration file contains a list of data sources, under the `datasources` key, to add or update during startup. If the data source already exists, Grafana reconfigures it to match the provisioned configuration file.

You can also list data sources to automatically delete, using the key `deleteDatasources`. Grafana deletes the data sources listed in `deleteDatasources` _before_ adding or updating those in the `datasources` list.

You can configure Grafana to automatically delete provisioned data sources when they're removed from the provisioning file. To do so, add `prune: true` to the root of your data source provisioning file. With this configuration, Grafana also removes the provisioned data sources if you remove the provisioning file entirely.

#### Run multiple Grafana instances

If you run multiple instances of Grafana, add a version number to each data source in the configuration and increase it when you update the configuration. Grafana only updates data sources with the same or lower version number than the one set in the configuration file. This prevents old configurations from overwriting newer ones if you have different versions of the `datasource.yaml` file that don't define version numbers, and then restart instances at the same time.

#### Example data source configuration file

For provisioning examples of specific data sources, refer to that data source's documentation.

#### JSON data

Not all data sources have the same configuration settings, only the most common ones are fields in the data source provisioning file. To provision the rest of a data source's settings, include them as JSON in the `jsonData` field.

Data sources tagged with _HTTP*_ communicate using the HTTP protocol, which includes all core data source plugins except MySQL, PostgreSQL, and MSSQL.

## Configure · Notifications · Query editor

### Configure

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/datasources/prometheus/configure/_index.md)

#### Configure the Prometheus data source

This document provides instructions for configuring the Prometheus data source and explains the available configuration options. The Prometheus data source is preinstalled in Grafana, so you don't need to install it manually. For general information on adding a data source to Grafana, refer to Add a data source.

#### Before you begin

You need the `Organization administrator` role to configure the data source. You can also configure it via YAML using Grafana provisioning or using Terraform.

Know which type of Prometheus-compatible database you're connecting to (Prometheus, Mimir, Cortex, or Thanos), as the configuration options vary by type.

Have your Prometheus server URL ready. If using TLS/SSL, gather any necessary security certificates and client keys.

If using Basic authentication, have your username and password ready.

#### Add the data source

Under Connections, click Add new connection.

Enter `Prometheus` in the search bar.

Grafana takes you to the Settings tab where you set up your Prometheus configuration.

#### Name and default

Name - The data source name. Sets the name you use to refer to the data source in panels and queries. Examples: `prometheus-1`, `prom-metrics`.

Default - Toggle to select as the default data source in dashboard panels.

#### Connection

Prometheus server URL - The URL of your Prometheus server. If Prometheus is running locally, use ` If it's hosted on a networked server, provide the server's URL along with the port where Prometheus is running. Example: `

When running Grafana and Prometheus in separate containers, localhost refers to each container's own network namespace. This means that `localhost:9090` points to port 9090 inside the Grafana container, not on the host machine.

Use the IP address of the Prometheus container, or the hostname if you are using Docker Compose. Alternatively, you can use  to reference the host machine.

#### Authentication

There are three authentication options for the Prometheus data source.

Basic authentication - The most common authentication method.

User - The username you use to connect to the data source.

Password - The password you use to connect to the data source.

Forward OAuth identity - Forward the OAuth access token (and also the OIDC ID token if available) of the user querying the data source.

No authentication - Allows access to the data source without any authentication.

Azure AD and SigV4 authentication on the core Prometheus data source are deprecated in Grafana 13. Existing data sources using these methods are automatically migrated to dedicated plugins on startup. For new setups, use the Azure Monitor Managed Service for Prometheus or Amazon Managed Service for Prometheus plugins instead. For migration details, refer to Azure authentication (deprecated) or AWS authentication (deprecated).

Azure AD authentication - Available in Grafana Enterprise and self-managed instances where `azure_auth_enabled = true` is configured. On Grafana Cloud, this option requires a server-side feature flag that isn't enabled by default. Contact Grafana Support to request it be enabled for your stack. Refer to Azure authentication settings for configuration details.

AWS SigV4 authentication - Available in self-managed Grafana instances where `sigv4_auth_enabled = true` is configured. On Grafana Cloud, this option isn't available by default. Contact Grafana Support to request it be enabled for your stack.

If Azure AD or SigV4 options don't appear in the authentication drop-down, the required feature flag isn't enabled on your instance. For Grafana Cloud, submit a support request. For self-managed instances, update the Grafana configuration file.

### Notifications

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/alerting/fundamentals/notifications/_index.md)

Choosing how, when, and where to send your alert notifications is an important part of setting up your alerting system. These decisions have a direct impact on your team’s ability to receive the necessary information to resolve issues quickly and minimize alert noise.

Start defining your contact points to specify how to receive your alert notifications. Then, configure your alert rules to send their alerts to either a contact point or use the Notification Policy Tree to flexibly route alerts to contact points.

#### How it works at a glance

Grafana alerting periodically evaluates your alert rules.

It triggers notifications for alert instances that are firing or resolved.

You can configure an alert rule to send notifications to a contact point or route them through notification policies for greater flexibility.

To reduce the number of notifications, you can group related alerts into a single notification by using label grouping and notification timings.

#### Contact points

Contact points contain the configuration for sending alert notifications, specifying destinations like email, Slack, IRM, webhooks, and their notification messages.

A contact point is a list of integrations, each sending a message to a specific destination.

By default, notification messages include common alert details, such as the number of alerts, alert names, labels, annotations, and other alert information. You can also customize notification messages and use notification templates.

First, create the contact point and test the notifications. Then, configure the alert rule to send its notifications to either a contact point or through Notification Policies.

#### Notification policies

Notification policies are the backbone of a comprehensive alerting system. They provide a flexible and effective method to route alerts to distinct contact points, helping reduce alert noise while ensuring no alerts are missed.

Defining nested policies that can inherit or overwrite parent notification settings.

Routing alerts by matching alert labels to the appropriate notification policy.

Deciding which contact point receives the alert notification.

Controlling when to send notifications based on its notification timing options.

Grouping multiple alerts into a single notification to reduce alert noise.

#### Group alert notifications

When something fails in our system, our alerting setup can easily trigger hundreds or even thousands of alert instances (notifications). Several alert rules often fail simultaneously. Additionally, each alert rule may generate multiple alert instances.

Grouping alert notifications is commonly necessary to avoid bombarding our alert inbox. Grouping combines similar alert instances in a given period into one single notification.

Labels: Group alert instances of the same type by using labels.

Timing options: Wait for a specified period before sending the notification, allowing for the grouping of incoming alert instances.

#### Templates, silences and mute timings

Grafana Alerting provides advanced notification capabilities that you’ll find useful as you and your team refine your initial alerting system.

For instance, you can customize notifications with shared templates that provide actionable alert information and can be reused for multiple notifications.

Additionally, you can use silences and mute timings to pause or suppress notifications without interrupting alert evaluation.

### Query editor

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/datasources/prometheus/query-editor/_index.md)

#### Prometheus query editor

The Prometheus query editor lets you write PromQL queries against your Prometheus-compatible data sources. It includes a visual query builder for constructing queries without writing PromQL, a code editor with autocomplete and syntax highlighting, and configurable output formats for different visualization types.

You can access the query editor from the Explore page or from any dashboard panel by hovering over the panel and clicking the Edit visualization icon in the actions tooltip. For general documentation on querying data sources in Grafana, refer to Query and transform data.

Builder mode: Visual interface for constructing queries without writing PromQL directly.

Code mode: Text editor with autocomplete for writing PromQL directly.

Grafana synchronizes both modes, allowing you to switch between them. Grafana also displays a warning message if it detects an issue with the query while switching modes.

#### Query options

The following options are available in both Builder and Code modes. They control how the query is executed and how results are displayed.

#### Legend

Controls the display name for time series in the panel legend.

Auto: Displays unique labels only, hiding labels that are common across all returned series. This produces cleaner legends when many series share the same labels.

Verbose: Displays all label names for every series.

Custom: Lets you define the legend using label templates. For example, ` ` is replaced with the value of the `hostname` label. To switch to a different legend mode, clear the input and click outside the field.

#### Min step

Sets the minimum interval between data points returned by the query. For example, setting this to `1h` means data is returned at hourly intervals at minimum. This setting supports the `$interval` and `$rate_interval` macros.

The time range of the query is aligned to the step size, which may adjust the actual start and end times of the returned data.

#### Format

Determines how query results are interpreted and displayed in a panel.

Time series: The default format. Returns data as time-indexed series suitable for graph panels.

Table: Displays data in a tabular format. Works only in a Table panel.

Heatmap: Displays histogram-type metrics in a Heatmap panel by converting cumulative histograms to regular ones and sorting the series by bucket boundary.

#### Type

Determines the query type.

Both: The default. Runs both a Range query and an Instant query and returns combined results.

Range: Returns a set of time series where each series includes multiple data points over the selected time range. Use this for graph visualizations (lines, bars, points, stacked).

Instant: Returns a single data point per series (the most recent value within the selected time range). Use this for stat panels, tables, or gauges. To visualize instant query results in a time series panel, add a field override with the `Transform` property set to `Constant`. For more information, refer to Time Series Transform option.

An Instant query evaluates the expression once, at the end of the selected time range, and returns a single value per series.

## Variables · Use dashboards · Alert rule evaluation

### Variables

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/visualizations/dashboards/variables/_index.md)

A variable is a placeholder for a value that you can use in dashboard queries, panel titles, links, and other dashboard elements. When you change the value of a variable, Grafana updates every dashboard element that uses that variable.

Variables display as drop-down lists—or in some cases text fields—at the top of the dashboard. These controls let viewers change what the dashboard displays without editing the dashboard.

Variables help you create interactive dashboards that adapt to different contexts. Instead of hard-coding values such as server, application, region, or sensor names, you can define a variable once and reuse it throughout the dashboard.

Using variables also allows you to single-source dashboards. If you have multiple identical data sources or servers, you can make one dashboard and use variables to change what you are viewing. This reduces dashboard duplication and maintenance.

Dashboard and panel links

Some panel options, such as Min, Max, Unit, and thresholds

Choose the type of variable that matches the value you want viewers to control.

Add the variable to the dashboard.

Use the variable in queries, titles, links, panel options, or other dashboard fields.

Manage the variable order, dependencies, and URL behavior as the dashboard grows.

To see variable settings, select Editing in the dashboard mode drop-down list, click the Dashboard options icon in the toolbar, and expand the Variables section.

#### Variables you create and built-in variables

Dashboard-scoped variables: Variables that you create within a dashboard. For configuration steps, refer to Add variables.

Cross-dashboard variables: Variables already defined by your organization that you can use across dashboards either globally or by folder. For configuration steps, refer to Cross-dashboard variables.

Built-in variables: Built-in variables that Grafana provides automatically, such as the current time range, dashboard name, organization, or signed-in user. For the full reference, refer to Built-in variables.

#### Variable types

Choose a variable type based on how you want Grafana to get the value and how users interact with it.

For the complete list of variable settings and type-specific steps, refer to Add variables.

#### Variables in panel options

You can use variables in field options that have a number field, and in the text options listed in this section. Field options are the options in Standard options and the options that a visualization applies to each field, such as axis settings. Most panel-wide options, such as legend, tooltip, and text size settings, don't accept variables, even if they have a number field. Some visualizations support variables in specific options, which their documentation describes. Options that you set with a drop-down list, radio buttons, a switch, or a slider don't accept variables either.

### Use dashboards

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/visualizations/dashboards/use-dashboards/index.md)

This topic provides an overview of dashboard features and shortcuts, and describes how to use dashboard search.

#### Dashboard feature overview

The dashboard user interface provides a number of features that you can use to customize the presentation of your data.

The following image and descriptions highlight all dashboard features. Hover your cursor over a number to display information about the dashboard element.

#### Keyboard shortcuts

Grafana has a number of keyboard shortcuts available. Press `?` on your keyboard to display all keyboard shortcuts available in your version of Grafana.

`Ctrl+S`: Saves the current dashboard.

`f`: Opens the dashboard finder / search.

`d+k`: Toggle kiosk mode (hides the menu).

`Ctrl+K`: Opens the command palette.

`Esc`: Exits panel when in full screen view or edit mode. Also returns you to the dashboard from dashboard settings.

#### Focused panel

By hovering over a panel with the mouse you can use some shortcuts that will target that panel.

`e`: Toggle panel edit view

`v`: Toggle panel full screen view

`pu`: Copy panel share link

`pe`: Open share panel embed configuration

`ps`: Open share panel snapshot configuration

#### Kiosk mode

In kiosk mode, the main menu and top navigation bar of a dashboard are hidden. This can be useful if you want to display as much information as possible on the screen or use the dashboard to present information to a wider audience.

Turn on kiosk mode: Click your user icon and select Enable kiosk mode.

Turn off kiosk mode: Press `Esc`.

To also hide the time picker, variables, links, and other dashboard controls in kiosk mode, turn on Hide controls in kiosk mode in the dashboard settings. For steps on how to update this setting, refer to Hide controls in kiosk mode.

#### Set dashboard time range

Grafana provides several ways to manage the time ranges of the data being visualized, for dashboard, panels and also for alerting.

This section describes supported time units and relative ranges, the common time controls, dashboard-wide time settings, and panel-specific time settings.

#### Time units and relative ranges

Grafana supports the following time units: `s (seconds)`, `m (minutes)`, `h (hours)`, `d (days)`, `w (weeks)`, `M (months)`, `Q (quarters)` and `y (years)`.

The minus operator enables you to step back in time, relative to the current date and time, or `now`. If you want to display the full period of the unit (day, week, month, etc...), append `/` to the end. To view fiscal periods, use `fQ (fiscal quarter)` and `fy (fiscal year)` time units.

The plus operator enables you to step forward in time, relative to now. For example, you can use this feature to look at predicted data in the future.

now+n for future timestamps.

now-1n/n for "start of n until end of n" because this is an absolute timestamp.

#### Common time range controls

The dashboard and panel time controls have a common UI.

#### Current time range

The current time range, also called the _time picker_, shows the time range currently displayed in the dashboard or panel you are viewing.

Hover your cursor over the field to see the exact time stamps in the range and their source (such as the local browser).

### Alert rule evaluation

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/alerting/fundamentals/alert-rule-evaluation/_index.md)

Evaluation group: how frequently the alert rule is evaluated.

Pending period: how long the condition must be met to start firing.

Keep firing for: how long the alert continues to fire after the condition is no longer met.

These settings affect how alert instances progress through their lifecycle.

#### Alerting lifecycle

Each alert rule can generate one or more alert instances.

Annotations: for example, the summary or description shown with the alert.

Evaluation interval: how often the evaluation group the rule belongs to is evaluated.

Evaluation group: the name of the evaluation group a rule belongs to, and its position among the other rules in that group. Moving a rule to a different folder still resets its instances.

Pending period: how long the condition must be met before the alert starts firing.

Keep firing for: how long the alert keeps firing after the condition is no longer met.

Missing series evaluations to resolve: how many consecutive evaluations a series can be missing before its alert instance resolves.

Threshold value, comparison function, or recovery threshold: this applies only when a Threshold expression is the alert condition. For example, changing Is above to Is below doesn't reset the state either. Refer to that section for details.

The No Data and Error states are supported only for Grafana-managed alert rules. Refer to No Data and Error states to customize their default behavior for triggering a dedicated alert.

#### Notification routing

When they transition to the Alerting state.

When they transition to Normal state and marked as `Resolved`, either from the Alerting or Recovering state.

#### Evaluation group

Every alert rule and recording rule is assigned to an evaluation group. Each evaluation group contains an evaluation interval that determines how frequently the rule is checked. For instance, the evaluation may occur every `10s`, `30s`, `1m`, `10m`, etc.

Rules can be evaluated concurrently or sequentially. For details, see How rules are evaluated within a group.

#### Pending period

You can set a Pending period to prevent unnecessary notifications caused by temporary issues.

When an alerting condition is met, the alert instance enters the Pending state. It remains in this state while any alerting condition is met during the configured pending period. After the pending period has elapsed, the alert transitions to the state corresponding to the last evaluation.

This ensures the condition breach is stable before the alert transitions to the Alerting state and routed for notification.

You can also set the Pending period to zero to skip the Pending state entirely and transition immediately to the Alerting, No Data, or Error state.

#### Keep firing for

You can set a Keep firing for period to avoid repeated firing-resolving-firing notifications caused by flapping conditions.

## Annotation label · Queries conditions · Advanced variables

### Annotation label

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/alerting/fundamentals/alert-rules/annotation-label.md)

#### Labels and annotations

Labels are used to differentiate an alert from all other alerts and decide how to manage them.

Annotations provide extra details for alert responders to help them understand and address potential issues.

#### Labels

Labels are unique identifiers of an alert instance. You can use them for searching, silencing, and routing notifications.

Examples of labels are `server=server1` or `team=backend`. Each alert rule can have more than one label and the complete set of labels for an alert rule is called its label set. It is this label set that identifies the alert.

The complete set of labels for an alert is what uniquely identifies an alert instance.

The alerting UI shows labels for every alert instance generated during evaluation of that rule.

Notification policies and silences use labels to match alert instances and route them to contact points or stop their notifications.

Contact points can include information from labels in notification messages.

#### Label types

Labels that you manually configure in the alert rule to identify the generated alert instances and manage the alerts. Common custom labels, depending on the use case, are: `severity`, `priority`, `team`, and `service`.

Additionally, you can use a template to customize the label value and generate dynamic values from query data.

Query labels are labels returned by the data source query.

Query labels can generate multiple alert instances from the same alert rule, helping to distinguish alerts from different data. In this example, the `instance` label generates an alert instance for each server.

`alertname`: the name of the alert rule.

`grafana_folder`: the title of the folder containing the alert.

Labels prefixed with `grafana_` are reserved by Grafana for special use. You can disable reserved labels via the `unified_alerting.reserved_labels` option.

Ensure the label set for an alert does not have two or more labels with the same name.

If a configured label has the same name as a data source query label, it replaces the data source label.

If a configured label has the same name as a reserved label, it is omitted.

ASCII characters are replaced with `_`.

All other characters are replaced with their lower-case hex representation. If this is the first character, it's prefixed with `_`.

If multiple label keys are sanitized to the same value, the duplicates have a short hash of the original label appended as a suffix.

#### Annotations

Annotations add additional information to alert instances, helping responders identify and address potential issues.

### Queries conditions

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/alerting/fundamentals/alert-rules/queries-conditions.md)

#### Queries and conditions

In Grafana, queries fetch and transform data from data sources, which include databases like MySQL or PostgreSQL, time series databases like Prometheus or InfluxDB, and services like Amazon CloudWatch or Azure Monitor.

A query that specifies the data to retrieve from a data source, with the syntax depending on the type of data source used.

A condition that must be met before the alert rule fires.

Optional expressions to perform transformations on the retrieved data.

Alerting periodically runs the queries and expressions, evaluating the condition. If the condition is breached, an alert instance is triggered for each time series.

#### Data source queries

Alerting queries are the same as the queries used in Grafana panels, but Grafana-managed alerts are limited to querying data sources that have Alerting enabled.

Queries in Grafana can be applied in various ways, depending on the data source and query language being used. Each data source’s query editor provides a customized user interface to help you write queries that take advantage of its unique capabilities. For details about query editors and syntax in Grafana, refer to Query and transform data.

Time series data — The query returns a collection of time series, where each series must be reduced to a single numeric value for evaluating the alert condition.

Tabular data — The query must return data in a table format with only one numeric column. Each row must have a value in that column, used to evaluate the alert condition. See a tabular data example.

Each time series or table row is evaluated as a separate alert instance.

#### Alert condition

The alert condition is the query or expression that determines whether the alert fires or not depending whether the value satisfies the specified comparison. There can be only one condition which determines the triggering of the alert.

If the queried data meets the defined condition, Grafana fires the alert.

When using Default options, the `When` input reduces the query data, and the last input defines the threshold condition.

When using Advanced options, you have to choose one of your queries or expressions as the alert condition.

Expressions are only available for Grafana-managed alerts and when the Advanced options are enabled.

In Grafana, expressions allow you to perform calculations, transformations, or aggregations on queried data. They modify existing metrics through mathematical operations, functions, or logical expressions.

With expression queries, you can perform tasks such as calculating the percentage change between two values, applying functions like logarithmic or trigonometric functions, aggregating data over specific time ranges or dimensions, and implementing conditional logic to handle different scenarios.

#### Reduce

Aggregates time series values within the selected time range into a single number.

Reduce takes one or more time series and transforms each series into a single number, which can then be compared in the alert condition.

The following aggregations functions are included: `Min`, `Max`, `Mean`, `Median`, `Sum`, `Count`, and `Last`. For more details, refer to the Reduce documentation.

#### Math

Performs free-form math functions/operations on time series data and numbers. For example, `$A + 1` or `$A * 100`.

### Advanced variables

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/visualizations/dashboards/variables/advanced-variables.md)

#### Advanced variable configurations

Multi-property variables: Map one logical value to multiple source-specific values.

Chained variables: Update the options in one variable based on the selections in another.

Regular expression filtering: Filter the values returned by a variable query.

These configurations are useful for dashboards that span multiple environments, data sources, regions, clusters, namespaces, or other hierarchical data.

#### Multi-property variables

If a multi-source dashboard uses multiple values for the same logical concept, such as an environment identified as `dev` in one source and `development` in another, use a multi-property variable to reference those values from one variable. This lets you map related identifiers together and reference the property you need in panels and queries.

To do so, configure a JSON array in which each object can have any number of properties. Then, you can reference any of the properties as you use those variables.

#### Multi-property custom variables

To create a custom variable with multiple properties, define a JSON array, like this:

```json
[
  { "value": "1", "text": "Development", "aws": "dev", "azure": "development", "google": "googledev" },
  { "value": "2", "text": "Staging", "aws": "stag", "azure": "staging", "google": "googlestag" },
  { "value": "3", "text": "Production", "aws": "prod", "azure": "production", "google": "googleprod" }
]
```

#### Multi-property query variables

Because query configuration is different for each data source, there's no one way to set up a JSON array to create a multi-property query variable. For PostgreSQL, refer to PostgreSQL template variables. For other data sources, refer to the relevant Data sources documentation for preinstalled data source plugins. For configuration information on all other data source plugins, refer to the Plugins documentation.

#### Chained variables

_Chained variables_, also called _linked variables_ or _nested variables_, are query variables with one or more other variables in their variable query.

Chained variables create dependent relationships where the options available in one variable depend on the selections made in another. This pattern enables cascading filters that help users drill down through hierarchical data structures.

Cascading filter patterns are common in multi-tier filtering scenarios such as region &gt; cluster &gt; namespace &gt; pod. Each level narrows the available options based on the previous selection, creating an intuitive navigation experience through your infrastructure or data hierarchy.

Technically, there is no limit to how many variables you can chain together, but the more links you have, the greater the query load.

#### Grafana Play dashboard examples

The following Grafana Play dashboards contain chained variables. To view the variables and their settings, select Editing in the dashboard mode drop-down list, click the Dashboard options icon in the toolbar, and expand the Variables section. Both examples are expanded in the following section.

Templating - Nested Variables Drilldown

While the examples are data source-specific, the concepts can be applied broadly.

#### Templating - Nested Variables Drilldown example explained

In this example, there are several data centers. Each data center has a different set of servers, and each server has a different set of pods. The example uses the TestData data source, whose variable queries use dot-separated paths with `*` wildcards, similar to Graphite metric paths.

You could make separate variables for data centers, servers, and pods, but then you have to know which server belongs to which data center, and which pod runs on which server. A better solution is to use one variable to filter the next. In this example, when you change the value of the `datacenter` variable, it changes the drop-down options returned by the `server` variable. When you change the value of the `server` variable, it changes the drop-down options returned by the `pod` variable. All three variables use the Multi-value option and Include all option, so you can select some or all options at any time.

## Built in variables · Notification policies · Add template variables

### Built in variables

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/visualizations/dashboards/variables/built-in-variables.md)

#### Built-in variables

Grafana has built-in variables that you can use in expressions in the query editor. These variables are globally-scoped so you can use them in any dashboard. This page lists them in alphabetical order and defines them. Most variables are useful in queries, dashboard links, panel links, and data links—but some, like `$__url_time_range`, are only intended for use in links, not query editors.

#### $__dashboard

This variable is the name of the current dashboard.

#### $__from and $__to

Grafana has built-in time range variables: `$from` and `$to`. They're always interpolated as epoch milliseconds by default, but you can control date formatting.

The syntax above also works with `${__to}`.

#### $__interval

You can use the `$__interval` variable as a parameter to group by time for InfluxDB, MySQL, Postgres, and MSSQL; as a Date histogram interval for Elasticsearch; or as a _summarize_ function parameter for Graphite.

Grafana automatically calculates an interval that you can use to group by time in queries. When there are more data points than a graph can show, grouping by a larger interval makes queries more efficient. Grouping by 1 day is more efficient than grouping by 10s when you look at 3 months of data. The graph looks the same, and the query is faster. Grafana calculates `$__interval` from the time range and the graph width in pixels.

For example, when the time range is 1 hour and the graph is full screen, then the interval might be calculated to `2m` - points are grouped in 2 minute intervals. If the time range is 6 months and the graph is full screen, then the interval might be `1d` (1 day) - points are grouped by day.

In the InfluxDB data source, the legacy variable `$interval` is the same variable. You should use `$__interval` instead.

The InfluxDB and Elasticsearch data sources have `Group by time interval` fields that are used to hard code the interval or set the minimum limit for the `$__interval` variable by using the `&gt;` syntax, for example `&gt;10m`.

#### $__interval_ms

This variable is the `$interval` variable in milliseconds, not a time interval formatted string. For example, if the `$interval` is `20m` then the `$__interval_ms` is `1200000`.

#### $__name

This variable is only available in the Singlestat panel and you can use it in the prefix or suffix fields on the Options tab. Grafana replaces the variable with the series name or alias.

The Singlestat panel is no longer available from Grafana 8.0.

#### $__namespace

This variable is the Kubernetes namespace that Grafana uses internally to identify the current organization. In Grafana Cloud, the value might be `stacks-123`. In self-managed Grafana, it's `default` for the default organization and `org-` for other organizations. Use the variable in API URLs that require an organization namespace, such as `/apis///namespaces/${__namespace}/`.

This variable is only interpolated in dashboards. In Explore, alert rule query editors, and other views outside a dashboard, it's left as written.

#### $__org

This variable is the ID of the current organization. `${__org.name}` is the name of the current organization.

#### $__range

Currently only supported for Prometheus and Loki data sources. This variable represents the range for the current dashboard. It's calculated by `to - from`. It has a millisecond and a second representation called `$range_ms` and `$range_s`.

### Notification policies

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/alerting/fundamentals/notifications/notification-policies.md)

Notification policies provide you with a flexible way of designing how to handle notifications and minimize alert noise.

Using label matchers, alert instances are routed to notification policies. The notification policy can then group multiple alert instances into a single notification and deliver it to the contact point.

The root of the notification policy tree is the Default notification policy.

Each policy can have child policies.

Each policy can have sibling policies, sharing the same parent and hierarchical level.

Each policy consists of a set of label matchers (0 or more) that specify which alerts they are or aren't interested in handling. A matching policy refers to a notification policy with label matchers that match the alert instance’s labels.

Use labels and label matchers to link alert rules to notification policies and silences. This allows for a flexible way to manage your alert instances, specify which policy should handle them, and which alerts to silence.

A label matcher consists of 3 distinct parts, the label, the value and the operator.

The Label field is the name of the label to match. It must exactly match the label name.

The Value field matches against the corresponding value for the specified Label name. How it matches depends on the Operator value.

If you are using multiple label matchers, they are combined using the AND logical operator. This means that all matchers must match to link a rule to a policy.

By default, Grafana uses a single notification policy tree for all alert routing. You can also create multiple notification policy trees to split routing logic into separate, independently managed trees.

A label matcher defined as `foo=bar` matches this alert rule.

A label matcher defined as `foo!=bar` does _not_ match this alert rule.

A label matcher defined as `id=[0-9]+` matches this alert rule.

A label matcher defined as `baz![0-9]+` matches this alert rule.

Two label matchers defined as `foo=bar` and `id=[0-9]+` match this alert rule.

You can also write label matchers to exclude labels.

Here is an example that shows how to exclude the label `Team`. You can choose between any of the values below to exclude labels.

For a practical example of routing with notification policies, refer to our Getting Started with Alert Instances and Notification Routing tutorial.

#### Routing

To determine which notification policies handle an alert instance, the system looks for matching policies starting from the top of the tree—beginning with the default notification policy.

If a matching policy is found, the system continues to evaluate its child policies in the order they are displayed. If a child policy matches the alert, the system then evaluates its child policies recursively until no more matching child policies are found. In this case, only the deepest matching child policy handles the alert instance.

By default, once a matching policy is found, the system does not continue to look for sibling policies. If you want sibling policies of one matching policy to handle the alert instance as well, then enable Continue matching siblings on the particular matching policy.

### Add template variables

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/visualizations/dashboards/variables/add-template-variables.md)

#### Add variables

You can create your own variables within any dashboard, and these variables are specific to the dashboard in which you create them. For information on variables that you can use across dashboards, refer to the Cross-dashboard variables documentation.

In Grafana 13.1, Ad hoc filters were renamed Filter and Group by and extended by adding grouping for Prometheus and Loki data sources. However, in the dashboard schema, they're still referred to as `"kind": "AdhocVariable"`.

For information on the Filter and Group by feature, refer to the documentation.

#### Enter general options for any variable

Navigate to the dashboard you want to update.

Select Editing in the dashboard mode drop-down list.

You can also click the Add variable plus sign icon at the top of the dashboard.

Choose a variable type from the list.

You can update the variable type by clicking Change type in the sidebar.

(Optional) To share the variable with other dashboards, select Folder or Global under Scope.

The Scope option appears only if you have permission to create cross-dashboard variables. For more information, refer to Create cross-dashboard variables from a dashboard.

Enter a Name for the variable.

(Optional) In the Label field, enter the display name for the variable drop-down list.

If you leave this empty, then Grafana uses the variable name.

(Optional) In the Description field, enter a description of the variable. The description appears as an info icon tooltip next to the variable name on the dashboard.

Descriptions support links. You can use Markdown-style links like link text, or paste bare URLs like  Only http and https URLs render as clickable links—other protocols display as plain text.

Above dashboard - The variable drop-down list displays above the dashboard with the variable Name or Label value. This is the default.

Above dashboard, label hidden - The variable drop-down list displays above the dashboard, but without showing the name of the variable.

Controls menu - The variable displays in the dashboard controls menu instead of above the dashboard. The dashboard controls menu appears as a button in the dashboard toolbar.

Hidden - No variable drop-down list displays on the dashboard.

#### Variable best practices

Variable drop-down lists display in the order in which they're listed in the Variables section of the sidebar, so put the variables that you change often at the top, so they're shown first.

Select the Include All Option checkbox.

In the Custom all value field, enter a value like `.+`.

#### Add a query variable

Query variables enable you to write a data source query that can return a list of metric names, tag values, or keys. For example, a query variable might return a list of server names, sensor IDs, or data centers. The variable values change as they dynamically fetch options with a data source query.

## Group alert notifications · Cross dashboard variables · Best practices

### Group alert notifications

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/alerting/fundamentals/notifications/group-alert-notifications.md)

Grouping in Grafana Alerting allows you to batch relevant alerts together into a smaller number of notifications. This is particularly important if notifications are delivered to first-responders, such as engineers on-call, where receiving lots of notifications in a short period of time can be overwhelming. In some cases, it can negatively impact a first-responder's ability to respond to an incident. For example, consider a large outage where many of your systems are down. In this case, grouping can be the difference between receiving 1 phone call and 100 phone calls.

For a practical example of grouping, refer to our Getting Started with Grouping tutorial.

#### Group notifications

Grouping combines similar alert instances within a specific period into a single notification, reducing alert noise.

Grafana Alerting uses alert group for this temporary notification batch. In Grafana IRM, the same term refers to a persistent object with a status, responders, and an escalation chain.

The `Group by` option specifies the criteria for grouping incoming alerts within the policy. The default is by alert rule.

Timing options determine when and how often to send the notification.

Alert instances are grouped together if they have the same exact label values for the labels configured in the `Group by` option.

`alertname:foo, team=frontend`, and `alertname:bar, team=frontend` are in one group.

`alertname:foo, team=frontend`, and `alertname:qux, team=backend` are in another group.

#### Group by alert rule or labels

By default, notification policies in Grafana group alerts by the alert rule. Specifically, they are grouped using the `alertname` and `grafana_folder` labels, as alert rule names are not unique across folders.

If you want to group alerts by other labels, something other than the alert rule, change the `Group by` option to any other combination of labels.

#### A single group for all alerts

If you want to group all alerts handled by the notification policy in a single group (without grouping notifications by alert rule or other labels), leave `Group by` empty in the Default policy.

#### Disable grouping

If you want to receive every alert as a separate notification, you can do so by grouping by a special label called `...`, ensuring that other labels are not present.

#### Timing options

Group wait: the time to wait before sending the first notification for a new group of alerts.

Group interval: the time to wait before sending a notification about changes in the alert group.

Repeat interval: the time to wait before sending a notification if the group has not changed since the last notification.

These timers reduce the number of notifications sent. By delaying the delivery of notifications, incoming alerts can be grouped into just one notification instead of many.

#### Group wait

Group wait is the duration Grafana waits before sending the first notification for a new group of alerts.

This option helps reduce the number of notifications sent for related alerts occurring within a short time frame. The longer the group wait, the more time other alerts have to be included in the initial notification of the new group. The shorter the group wait, the earlier the first notification is sent, but at the risk of not including some alerts.

### Cross dashboard variables

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/visualizations/dashboards/variables/cross-dashboard-variables.md)

#### Cross-dashboard variables

Unlike variables that are specific to the dashboard in which you build them, you can create _cross-dashboard variables_ for use across multiple dashboards. These variables help ensure consistent naming across your organization and eliminate the need to re-create the same variables every time you add a new dashboard.

Globally: Available to all dashboards in the organization.

By folder: Available only to the dashboards in the same folder as the variable.

When you add cross-dashboard variables to a dashboard, only the ones that share the same scope as your dashboard are available for you to select.

Variables in other folders aren't available to that dashboard.

#### Create cross-dashboard variables

The Variables page: Create a variable without leaving the list of cross-dashboard variables.

A dashboard: Create a variable while you're editing a dashboard, so you can build its query with the dashboard's time range and data sources. The dashboard starts using the variable right away.

#### Create cross-dashboard variables on the Variables page

Navigate to Dashboards &gt; Variables.

#### Create cross-dashboard variables from a dashboard

When you add a new variable to a dashboard, you can set its scope to Folder or Global instead of keeping it on the dashboard. Grafana creates the cross-dashboard variable from the settings you entered, replaces the dashboard's own copy with it, and adds it to the dashboard.

Permission to create variables (`variables:create`) and to save the dashboard.

To create a global variable, the Admin role.

To create a folder variable, permission to edit the dashboard's folder. The dashboard must already be saved in that folder, not in the root Dashboards folder.

If you don't meet any of these requirements, the Scope option doesn't appear, and options you can't use are hidden.

You can also click the Add (plus sign) icon at the top of the dashboard and select Variable.

Folder: Dashboards in the same folder as this dashboard can use the variable.

Global: Any dashboard in the organization can use the variable.

Enter a Name for the variable and configure the rest of its options.

The name must not already be used by a variable in the scope you chose. For a global variable, the name also must not be used by a variable in the dashboard's folder, because the dashboard would use the folder variable instead.

### Best practices

[Source · grafana/grafana](https://github.com/grafana/grafana/blob/main/docs/sources/visualizations/dashboards/build-dashboards/best-practices/index.md)

#### Grafana dashboard best practices

This section provides information about best practices for intermediate Grafana administrators and users about how to build and maintain Grafana dashboards.

#### Common observability strategies

When you have a lot to monitor, like a server farm, you need a strategy to decide what is important enough to monitor. This page describes several common methods for choosing what to monitor.

A logical strategy allows you to make uniform dashboards and scale your observability platform more easily.

#### Guidelines for usage

The USE method tells you how happy your machines are, the RED method tells you how happy your users are.

USE reports on causes of issues.

RED reports on user experience and is more likely to report symptoms of problems.

The best practice of alerting is to alert on symptoms rather than causes, so alerting should be done on RED dashboards.

#### USE method

Utilization - Percent time the resource is busy, such as node CPU usage

Saturation - Amount of work a resource has to do, often queue length or node load

Errors - Count of error events

This method is best for hardware resources in infrastructure, such as CPU, memory, and network devices. For more information, refer to The USE Method.

#### RED method

Rate - Requests per second

Errors - Number of requests that are failing

Duration - Amount of time these requests take, distribution of latency measurements

This method is most applicable to services, especially a microservices environment. For each of your services, instrument the code to expose these metrics for each component. RED dashboards are good for alerting and SLAs. A well-designed RED dashboard is a proxy for user experience.

#### The Four Golden Signals

According to the Google SRE handbook, if you can only measure four metrics of your user-facing system, focus on these four.

This method is similar to the RED method, but it includes saturation.

Latency - Time taken to serve a request

Traffic - How much demand is placed on your system

Errors - Rate of requests that are failing

Saturation - How "full" your system is

#### Dashboard management maturity model

_Dashboard management maturity_ refers to how well-designed and efficient your dashboard ecosystem is. It's recommended that you periodically review your dashboard setup to gauge where you are and how you can improve.

Broadly speaking, dashboard maturity can be defined as low, medium, or high.

Much of the content for this topic was taken from the KubeCon 2019 talk Fool-Proof Kubernetes Dashboards for Sleep-Deprived Oncalls.

#### Low - default state

At this stage, you have no coherent dashboard management strategy. Almost everyone starts here.

How can you tell you are here?

Everyone can modify your dashboards.

Lots of copied dashboards, little to no dashboard reuse.

One-off dashboards that hang around forever.

No version control (dashboard JSON in version control).

Lots of browsing for dashboards, searching for the right dashboard. This means lots of wasted time trying to find the dashboard you need.

Not having any alerts to direct you to the right dashboard.

#### Medium - methodical dashboards

At this stage, you are starting to manage your dashboard use with methodical dashboards. You might have laid out a strategy, but there are some things you could improve.

Prevent sprawl by using template variables. For example, you don't need a separate dashboard for each node, you can use query variables. Even better, you can make the data source a template variable too, so you can reuse the same dashboard across different clusters and monitoring backends.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- grafana/grafana contributors — AGPL-3.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
