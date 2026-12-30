# Helm Cheat Sheet

Render a reusable chart, override values and inspect generated Kubernetes manifests offline.

## Helm commands

Use Helm with a lab kubeconfig and a chart directory named web. Release names are scoped to namespaces. Check local flags with helm help before switching major versions.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://helm.sh/docs/helm/) · 33 commands

### Chart authoring

**Check** · Identify the client release.

```bash
helm version
```

**Check** · Locate configuration and caches.

```bash
helm env
```

**Check** · Check installed extensions.

```bash
helm plugin list
```

**Change** · Scaffold a chart in a fresh directory.

```bash
helm create web
```

**Check** · Review chart metadata.

```bash
helm show chart ./web
```

**Check** · Read available default settings.

```bash
helm show values ./web
```

**Check** · Read chart usage notes.

```bash
helm show readme ./web
```

**Check** · Check dependency resolution.

```bash
helm dependency list ./web
```

**Change** · Resolve dependency ranges and update the lock.

```bash
helm dependency update ./web
```

**Change** · Reconstruct dependencies from a committed lock.

```bash
helm dependency build ./web
```

**Check** · Check chart structure with lab values.

```bash
helm lint ./web -f lab.yaml
```

**Check** · Render locally. Avoid sharing rendered Secret manifests.

```bash
helm template demo ./web -n lab -f lab.yaml
```

**Check** · Review just the Service template.

```bash
helm template demo ./web --show-only templates/service.yaml
```

**Change** · Create a versioned chart archive.

```bash
helm package ./web --destination .
```

### Repositories and registries

**Check** · Inspect configured repositories.

```bash
helm repo list
```

**Change** · Register the community chart index.

```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
```

**Change** · Refresh cached indexes.

```bash
helm repo update
```

**Check** · Compare published chart versions.

```bash
helm search repo prometheus-community/prometheus --versions
```

**Change** · Download the chart for inspection.

```bash
helm pull prometheus-community/prometheus
```

**Change** · Authenticate to a trusted OCI registry.

```bash
helm registry login registry.example.com
```

**Change** · Upload an existing chart package.

```bash
helm push web-0.1.0.tgz oci://registry.example.com/charts
```

### Releases

**Check** · Find release names across namespaces.

```bash
helm list -A
```

**Check** · Identify failed operations.

```bash
helm list -n lab --failed
```

**Check** · Simulate installation with Secret manifests omitted on supported versions.

```bash
helm install demo ./web -n lab --dry-run --hide-secret
```

**Change** · Install or update and wait for readiness.

```bash
helm upgrade --install demo ./web -n lab --create-namespace -f lab.yaml --wait --timeout 5m
```

**Check** · Inspect release state and notes.

```bash
helm status demo -n lab
```

**Check** · Review computed values privately because they can include credentials.

```bash
helm get values demo -n lab --all
```

**Check** · Inspect stored rendered resources in a private terminal.

```bash
helm get manifest demo -n lab
```

**Check** · Check hooks associated with lifecycle events.

```bash
helm get hooks demo -n lab
```

**Change** · Run the chart test hooks in the cluster.

```bash
helm test demo -n lab --logs
```

**Check** · Identify the last successful revision.

```bash
helm history demo -n lab
```

**Change** · Restore a reviewed revision and check readiness.

```bash
helm rollback demo 2 -n lab --wait
```

**Remove** · Remove managed resources while retaining release history. Check persistent data first.

```bash
helm uninstall demo -n lab --keep-history
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `Chart.yaml` | Package metadata |
| `values.yaml` | Default inputs |
| `.Release.Name` | Name supplied at render time |
| `quote` | Emit a YAML string |

## Before you start

Helm 3 or 4. Run from the parent of the notes directory. These commands render locally without a cluster.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `notes/Chart.yaml`

```yaml
apiVersion: v2
name: notes
version: 0.1.0
type: application
```

### `notes/values.yaml`

```yaml
message: "Welcome"
```

### `notes/templates/config.yaml`

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ .Release.Name }}-settings
data:
  greeting: {{ required "Set message" .Values.message | quote }}
```

## Lint and render

```bash
helm lint ./notes
helm template preview ./notes
helm template preview ./notes --set-string message=42
```

The resource is named `preview-settings`. Quoting keeps the numeric-looking greeting compatible with ConfigMap string values.

## Compare environments

```bash
helm template staging ./notes > default.yaml
helm template staging ./notes --set-string message=Ready > changed.yaml
diff -u default.yaml changed.yaml
helm package ./notes
```

Only the greeting should differ. A diff exit code of 1 indicates changed lines. The package name includes the chart version.

## Troubleshooting

**Missing input** — Run `helm template demo ./notes --set-string message=` to exercise the required-value check.

**Unexpected override** — Inspect later values files and command-line overrides. The rightmost override wins for the same key.

## Further reading

[Helm documentation](https://helm.sh/docs/chart_template_guide/)


## Practice lab

### One override changes a value type

Render a chart twice with an identifier such as 0012. Compare a numeric override with a string override. Confirm that identifiers stay quoted while replica counts remain numbers. Add a values schema to reject the wrong type before rendering.

## Helm reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Charts

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/topics/charts.mdx)

Helm uses a packaging format called _charts_. A chart is a collection of files that describe a related set of Kubernetes resources. A single chart might be used to deploy something simple, like a memcached pod, or something complex, like a full web app stack with HTTP servers, databases, caches, and so on.

Charts are created as files laid out in a particular directory tree. They can be packaged into versioned archives to be deployed.

If you want to download and look at the files for a published chart, without installing it, you can do so with `helm pull chartrepo/chartname`.

This document explains the chart format, and provides basic guidance for building charts with Helm.

### The Chart File Structure

A chart is organized as a collection of files inside of a directory. The directory name is the name of the chart (without versioning information). Thus, a chart describing WordPress would be stored in a `wordpress/` directory.

Inside of this directory, Helm will expect a structure that matches this:

```text
wordpress/
  Chart.yaml          # A YAML file containing information about the chart
  LICENSE             # OPTIONAL: A plain text file containing the license for the chart
  README.md           # OPTIONAL: A human-readable README file
  values.yaml         # The default configuration values for this chart
  values.schema.json  # OPTIONAL: A JSON Schema for imposing a structure on the values.yaml file
  charts/             # A directory containing any charts upon which this chart depends.
  crds/               # Custom Resource Definitions
  templates/          # A directory of templates that, when combined with values,
                      # will generate valid Kubernetes manifest files.
  templates/NOTES.txt # OPTIONAL: A plain text file containing short usage notes
```

Helm reserves use of the `charts/`, `crds/`, and `templates/` directories, and of the listed file names. Other files will be left as they are.

### The Chart.yaml File

As of v3.3.2, additional fields are not allowed. The recommended approach is to add custom metadata in `annotations`.

### Charts and Versioning

Every chart must have a version number. A version should follow the SemVer 2 standard but it is not strictly enforced. Unlike Helm Classic, Helm v2 and later uses version numbers as release markers. Packages in repositories are identified by name plus version.

For example, an `nginx` chart whose version field is set to `version: 1.2.3` will be named:

```text
nginx-1.2.3.tgz
```

More complex SemVer 2 names are also supported, such as `version: 1.2.3-alpha.1+ef365`. But non-SemVer names are explicitly disallowed by the system. Subject to exception are versions in format `x` or `x.y`. For example, if there is a leading v or a version listed without all 3 parts (e.g. v1.2) it will attempt to coerce it into a valid semantic version (e.g., v1.2.0).

Whereas Helm Classic and Deployment Manager were both very GitHub oriented when it came to charts, Helm v2 and later does not rely upon or require GitHub or even Git. Consequently, it does not use Git SHAs for versioning at all.

The `version` field inside of the `Chart.yaml` is used by many of the Helm tools, including the CLI. When generating a package, the `helm package` command will use the version that it finds in the `Chart.yaml` as a token in the package name. The system assumes that the version number in the chart package name matches the version number in the `Chart.yaml`. Failure to meet this assumption will cause an error.

### The apiVersion Field

The `apiVersion` field should be `v2` for Helm charts that require at least Helm

Charts supporting previous Helm versions have an `apiVersion` set to `v1` and are still installable by Helm 3.

A `dependencies` field defining chart dependencies, which were located in a separate `requirements.yaml` file for `v1` charts (see Chart Dependencies).

The `type` field, discriminating application and library charts (see Chart Types).

### The appVersion Field

Note that the `appVersion` field is not related to the `version` field. It is a way of specifying the version of the application. For example, the `drupal` chart may have an `appVersion: "8.2.1"`, indicating that the version of Drupal included in the chart (by default) is `8.2.1`. This field is informational, and has no impact on chart version calculations. Wrapping the version in quotes is highly recommended. It forces the YAML parser to treat the version number as a string. Leaving it unquoted can lead to parsing issues in some cases. For example, YAML interprets `1.0` as a floating point value, and a git commit SHA like `1234e10` as scientific notation.

As of Helm v3.5.0, `helm create` wraps the default `appVersion` field in quotes.

### The kubeVersion Field

The optional `kubeVersion` field can define semver constraints on supported Kubernetes versions. Helm will validate the version constraints when installing the chart and fail if the cluster runs an unsupported Kubernetes version.

In this example the version `1.14.0` is excluded, which can make sense if a bug in certain versions is known to prevent the chart from running properly.

hyphen ranges for closed intervals, where `1.1 - 2.3.4` is equivalent to `&gt;= 1.1 &lt;= 2.3.4`.

wildcards `x`, `X` and `*`, where `1.2.x` is equivalent to `&gt;= 1.2.0 &lt; 1.3.0`.

tilde ranges (patch version changes allowed), where `1.2.3` is equivalent to `&gt;= 1.2.3 &lt; 1.3.0`.

caret ranges (minor version changes allowed), where `^1.2.3` is equivalent to `&gt;= 1.2.3 &lt; 2.0.0`.

For a detailed explanation of supported semver constraints see Masterminds/semver.

### Deprecating Charts

Update chart's `Chart.yaml` to mark the chart as deprecated, bumping the version

Release the new chart version in the Chart Repository

Remove the chart from the source repository (e.g. git)

### Chart Types

The `type` field defines the type of chart. There are two types: `application` and `library`. Application is the default type and it is the standard chart which can be operated on fully. The library chart provides utilities or functions for the chart builder. A library chart differs from an application chart because it is not installable and usually doesn't contain any resource objects.

An application chart can be used as a library chart. This is enabled by setting the type to `library`. The chart will then be rendered as a library chart where all utilities and functions can be leveraged. All resource objects of the chart will not be rendered.

## Using helm

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/intro/using_helm.mdx)

This guide explains the basics of using Helm to manage packages on your Kubernetes cluster. It assumes that you have already installed the Helm client.

If you are simply interested in running a few quick commands, you may wish to begin with the Quickstart Guide. This chapter covers the particulars of Helm commands, and explains how to use Helm.

This guide assumes you are familiar with charts, repositories, and releases. For an introduction to these components, see Introduction to Helm.

`helm search hub` searches the Artifact Hub, which lists helm charts from dozens of different repositories.

`helm search repo` searches the repositories that you have added to your local helm client (with `helm repo add`). This search is done over local data, and no public network connection is needed.

The above searches for all `wordpress` charts on Artifact Hub.

With no filter, `helm search hub` shows you all of the available charts.

`helm search hub` exposes the URL to the location on artifacthub.io but not the actual Helm repo. `helm search hub --list-repo-url` exposes the actual Helm repo URL which comes in handy when you are looking to add a new repo: `helm repo add [NAME] [URL]`.

Using `helm search repo`, you can find the names of the charts in repositories you have already added:

```console
$ helm repo add brigade https://brigadecore.github.io/charts
"brigade" has been added to your repositories
$ helm search repo brigade
NAME                          CHART VERSION APP VERSION DESCRIPTION
brigade/brigade               1.3.2         v1.2.1      Brigade provides event-driven scripting of Kube...
brigade/brigade-github-app    0.4.1         v0.2.1      The Brigade GitHub App, an advanced gateway for...
brigade/brigade-github-oauth  0.2.0         v0.20.0     The legacy OAuth GitHub Gateway for Brigade
brigade/brigade-k8s-gateway   0.1.0                     A Helm chart for Kubernetes
brigade/brigade-project       1.0.0         v1.0.0      Create a Brigade project
brigade/kashti                0.4.0         v0.4.0      A Helm chart for Kubernetes
```

Helm search uses a fuzzy string matching algorithm, so you can type parts of words or phrases:

```console
$ helm search repo kash
NAME            CHART VERSION APP VERSION DESCRIPTION
brigade/kashti  0.4.0         v0.4.0      A Helm chart for Kubernetes
```

Search is a good way to find available packages. Once you have found a package you want to install, you can use `helm install` to install it.

To install a new package, use the `helm install` command. At its simplest, it takes two arguments: A release name that you pick, and the name of the chart you want to install.

Now the `wordpress` chart is installed. Note that installing a chart creates a new _release_ object. The release above is named `happy-panda`. (If you want Helm to generate a name for you, leave off the release name and use `--generate-name`.)

During installation, the `helm` client will print useful information about which resources were created, what the state of the release is, and also whether there are additional configuration steps you can or should take.

Helm does not wait until all of the resources are running before it exits. Many charts require Docker images that are over 600MB in size, and may take a long time to install into the cluster.

The above shows the current state of your release.

### Customizing the Chart Before Installing

Installing the way we have here will only use the default configuration options for this chart. Many times, you will want to customize the chart to use your preferred configuration.

To see what options are configurable on a chart, use `helm show values`:

```console
$ helm show values bitnami/wordpress
## Global Docker image parameters
## Please, note that this will override the image parameters, including dependencies, configured to use the global value
## Current available global Docker image parameters: imageRegistry and imagePullSecrets
##
# global:
#   imageRegistry: myRegistryName
#   imagePullSecrets:
#     - myRegistryKeySecretName
#   storageClass: myStorageClass

## Bitnami WordPress image version
## ref: https://hub.docker.com/r/bitnami/wordpress/tags/
##
image:
  registry: docker.io
  repository: bitnami/wordpress
  tag: 5.6.0-debian-10-r35
  [..]
```

You can then override any of these settings in a YAML formatted file, and then pass that file during installation.

```console
$ echo '{mariadb.auth.database: user0db, mariadb.auth.username: user0}' > values.yaml
$ helm install -f values.yaml bitnami/wordpress --generate-name
```

The above will create a default MariaDB user with the name `user0`, and grant this user access to a newly created `user0db` database, but will accept all the rest of the defaults for that chart.

`--values` (or `-f`): Specify a YAML file with overrides. This can be specified multiple times and the rightmost file will take precedence

`--set`: Specify overrides on the command line.

If both are used, `--set` values are merged into `--values` with higher precedence. Overrides specified with `--set` are persisted in a Secret. Values that have been `--set` can be viewed for a given release with `helm get values `. Values that have been `--set` can be cleared by running `helm upgrade` with `--reset-values` specified.

### The Format and Limitations of --set

The `--set` option takes zero or more name/value pairs. At its simplest, it is used like this: `--set name=value`. The YAML equivalent of that is:

```yaml
name: value
```

Multiple values are separated by `,` characters. So `--set a=b,c=d` becomes:

```yaml
a: b
c: d
```

More complex expressions are supported. For example, `--set outer.inner=value` is translated into this:

```yaml
outer:
  inner: value
```

Certain name/key can be set to be `null` or to be an empty array `[]`. For example, `--set name=[],a=null` translates

```yaml
name:
  - a
  - b
  - c
a: b
```

### More Installation Methods

A chart repository (as we've seen above)

A local chart archive (`helm install foo foo-0.1.1.tgz`)

An unpacked chart directory (`helm install foo path/to/foo`)

When a new version of a chart is released, or when you want to change the configuration of your release, you can use the `helm upgrade` command.

An upgrade takes an existing release and upgrades it according to the information you provide. Because Kubernetes charts can be large and complex, Helm tries to perform the least invasive upgrade. It will only update things that have changed since the last release.

We can use `helm get values` to see whether that new setting took effect.

Now, if something does not go as planned during a release, it is easy to roll back to a previous release using `helm rollback [RELEASE] [REVISION]`.

The above rolls back our happy-panda to its very first release version. A release version is an incremental revision. Every time an install, upgrade, or rollback happens, the revision number is incremented by 1. The first revision number is always 1. And we can use `helm history [RELEASE]` to see revision numbers for a certain release.

## Chart repository

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/topics/chart_repository.md)

This section explains how to create and work with Helm chart repositories. At a high level, a chart repository is a location where packaged charts can be stored and shared.

The distributed community Helm chart repository is located at Artifact Hub and welcomes participation. But Helm also makes it possible to create and run your own chart repository. This guide explains how to do so. If you are considering creating a chart repository, you may want to consider using an OCI registry instead.

### Prerequisites

Go through the Quickstart Guide

Read through the Charts document

### Create a chart repository

A _chart repository_ is an HTTP server that houses an `index.yaml` file and optionally some packaged charts. When you're ready to share your charts, the preferred way to do so is by uploading them to a chart repository.

As of Helm 2.2.0, client-side SSL auth to a repository is supported. Other authentication protocols may be available as plugins.

Because a chart repository can be any HTTP server that can serve YAML and tar files and can answer GET requests, you have a plethora of options when it comes down to hosting your own chart repository. For example, you can use a Google Cloud Storage (GCS) bucket, Amazon S3 bucket, GitHub Pages, or even create your own web server.

### The chart repository structure

A chart repository consists of packaged charts and a special file called `index.yaml` which contains an index of all of the charts in the repository. Frequently, the charts that `index.yaml` describes are also hosted on the same server, as are the provenance files.

For example, the layout of the repository  might look like this:

```
charts/
  |
  |- index.yaml
  |
  |- alpine-0.1.2.tgz
  |
  |- alpine-0.1.2.tgz.prov
```

In this case, the index file would contain information about one chart, the Alpine chart, and provide the download URL  for that chart.

It is not required that a chart package be located on the same server as the `index.yaml` file. However, doing so is often the easiest.

### The index file

The index file is a yaml file called `index.yaml`. It contains some metadata about the package, including the contents of a chart's `Chart.yaml` file. A valid chart repository must have an index file. The index file contains information about each chart in the chart repository. The `helm repo index` command will generate an index file based on a given local directory that contains packaged charts.

### Hosting Chart Repositories

This part shows several ways to serve a chart repository.

### Google Cloud Storage

The first step is to create your GCS bucket. We'll call ours `fantastic-charts`.

Next, make your bucket public by editing the bucket permissions.

Congratulations, now you have an empty GCS bucket ready to serve charts!

### Cloudsmith

You can also set up chart repositories using Cloudsmith.

### JFrog Artifactory

Similarly, you can also set up chart repositories using JFrog Artifactory.

### GitHub Pages example

In a similar way you can create charts repository using GitHub Pages.

By configuring a project to serve the contents of its `docs/` directory

By configuring a project to serve a particular branch

We'll take the second approach, though the first is just as easy.

The first step will be to create your gh-pages branch. You can do that locally as.

```console
$ git checkout -b gh-pages
```

By default Source usually gets set to gh-pages branch. If this is not set by default, then select it.

You can use a custom domain there if you wish so.

And check that Enforce HTTPS is ticked, so the HTTPS will be used when charts are served.

In such setup you can use your default branch to store your charts code, and gh-pages branch as charts repository, e.g.: ` The demonstration TS Charts repository is accessible at `

If you have decided to use GitHub pages to host the chart repository, check out Chart Releaser Action. Chart Releaser Action is a GitHub Action workflow to turn a GitHub project into a self-hosted Helm chart repo, using helm/chart-releaser CLI tool.

### Ordinary web servers

Put your index and charts in a directory that the server can serve

Make sure the `index.yaml` file can be accessed with no authentication requirement

Make sure `yaml` files are served with the correct content type (`text/yaml` or `text/x-yaml`)

For example, if you want to serve your charts out of `$WEBROOT/charts`, make sure there is a `charts/` directory in your web root, and put the index file and charts inside of that folder.

### ChartMuseum Repository Server

ChartMuseum is an open-source Helm Chart Repository server written in Go (Golang), with support for cloud storage backends, including Google Cloud Storage, Amazon S3, Microsoft Azure Blob Storage, Alibaba Cloud OSS Storage, Openstack Object Storage, Oracle Cloud Infrastructure Object Storage, Baidu Cloud BOS Storage, Tencent Cloud Object Storage, DigitalOcean Spaces, Minio, and etcd.

You can also use the ChartMuseum server to host a chart repository from a local file system.

### GitLab Package Registry

With GitLab you can publish Helm charts in your project’s Package Registry.

### Managing Chart Repositories

Now that you have a chart repository, the last part of this guide explains how to maintain charts in that repository.

### Store charts in your chart repository

Now that you have a chart repository, let's upload a chart and an index file to the repository. Charts in a chart repository must be packaged (`helm package chart-name/`) and versioned correctly (following SemVer 2 guidelines).

## Charts tips and tricks

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/howto/charts_tips_and_tricks.md)

### Know Your Template Functions

Helm uses Go templates for templating your resource files. While Go ships several built-in functions, we have added many others.

First, we added all of the functions in the Sprig library, except `env` and `expandenv`, for security reasons.

We also added two special template functions: `include` and `required`. The `include` function allows you to bring in another template, and then pass the results to other template functions. The `required` function allows you to declare a particular values entry as required for template rendering. If the value is empty, the template rendering will fail with a user submitted error message.

Go provides a way of including one template in another using a built-in `template` directive. However, the built-in function cannot be used in Go template pipelines.

The above includes a template called `toYaml`, passes it `$value`, and then passes the output of that template to the `nindent` function. Using the ` ` pattern makes it easier to read the `include` in context, because it chomps the whitespace to the left (including the previous newline), then the `nindent` re-adds the newline and indents the included content by the requested amount.

Because YAML ascribes significance to indentation levels and whitespace, this is one great way to include snippets of code, but handle indentation in a relevant context.

This template snippet includes a template called `mytpl`, then lowercases the result, then wraps that in double quotes.

Go provides a `missingkey` template option to control behavior when a map is indexed with a key that's not present in the map. There may be situations where a chart developer wants to enforce this behavior for select values in the `values.yaml` file.

The `required` function gives developers the ability to declare a value entry as required for template rendering. If the entry is empty in `values.yaml`, the template will not render and will return an error message supplied by the developer.

The above will render the template when `.Values.foo` is defined, but will fail to render and exit when `.Values.foo` is undefined.

But when working with integers _do not quote the values._ That can, in many cases, cause parsing errors inside of Kubernetes.

This remark does not apply to env variables values which are expected to be string, even if they represent integers:

```yaml
env:
  - name: HOST
    value: "http://host"
  - name: PORT
    value: "1234"
```

The `tpl` function allows developers to evaluate strings as templates inside a template. This is useful to pass a template string as a value to a chart or render external configuration files. Syntax: ` `

### Automatically Roll Deployments

Often times ConfigMaps or Secrets are injected as configuration files in containers or there are other external dependency changes that require rolling pods. Depending on the application a restart may be required should those be updated with a subsequent `helm upgrade`, but if the deployment spec itself didn't change the application keeps running with the old configuration resulting in an inconsistent deployment.

If you're adding this to a library chart you won't be able to access your file in `$.Template.BasePath`. Instead you can reference your definition with ` `.

Each invocation of the template function will generate a unique random string. This means that if it's necessary to sync the random strings used by multiple resources, all relevant resources will need to be in the same template file.

Both of these methods allow your Deployment to leverage the built in update strategy logic to avoid taking downtime.

In the past we recommended using the `--recreate-pods` flag as another option. This flag has been marked as deprecated in Helm 3 in favor of the more declarative method above.

### Tell Helm Not To Uninstall a Resource

Sometimes there are resources that should not be uninstalled when Helm runs a `helm uninstall`. Chart developers can add an annotation to a resource to prevent it from being uninstalled.

The annotation `helm.sh/resource-policy: keep` instructs Helm to skip deleting this resource when a helm operation (such as `helm uninstall`, `helm upgrade` or `helm rollback`) would result in its deletion. _However_, this resource becomes orphaned. Helm will no longer manage it in any way. This can lead to problems if using `helm install --replace` on a release that has already been uninstalled, but has kept resources.

Sometimes you want to create some reusable parts in your chart, whether they're blocks or template partials. And often, it's cleaner to keep these in their own files.

In the `templates/` directory, any file that begins with an underscore(`_`) is not expected to output a Kubernetes manifest file. So by convention, helper templates and partials are placed in a `_helpers.tpl` file.

### Complex Charts with Many Dependencies

Many of the charts in the CNCF Artifact Hub are "building blocks" for creating more advanced applications. But charts may be used to create instances of large-scale applications. In such cases, a single umbrella chart may have multiple subcharts, each of which functions as a piece of the whole.

## Variables

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/chart_template_guide/variables.md)

With functions, pipelines, objects, and control structures under our belts, we can turn to one of the more basic ideas in many programming languages: variables. In templates, they are less frequently used. But we will see how to use them to simplify code, and to make better use of `with` and `range`.

`Release.Name` is not inside of the scope that's restricted in the `with` block. One way to work around scoping issues is to assign objects to variables that can be accessed without respect to the present scope.

In Helm templates, a variable is a named reference to another object. It follows the form `$name`. Variables are assigned with a special assignment operator: `:=`. We can rewrite the above to use a variable for `Release.Name`.

Notice that before we start the `with` block, we assign `$relname :=.Release.Name`. Now inside of the `with` block, the `$relname` variable still points to the release name.

Running that will produce this:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: viable-badger-configmap
data:
  myvalue: "Hello World"
  drink: "coffee"
  food: "PIZZA"
  release: viable-badger
```

Note that `range` comes first, then the variables, then the assignment operator, then the list. This will assign the integer index (starting from zero) to `$index` and the value to `$topping`. Running it will produce:

```yaml
  toppings: |-
      0: mushrooms
      1: cheese
      2: peppers
      3: onions
```

Now on the first iteration, `$key` will be `drink` and `$val` will be `coffee`, and on the second, `$key` will be `food` and `$val` will be `pizza`. Running the above will generate this:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: eager-rabbit-configmap
data:
  myvalue: "Hello World"
  drink: "coffee"
  food: "pizza"
```

Variables are normally not "global". They are scoped to the block in which they are declared. Earlier, we assigned `$relname` in the top level of the template. That variable will be in scope for the entire template. But in our last example, `$key` and `$val` will only be in scope inside of the ` ` block.

However, there is one variable that will always point to the root context: - `$` -. This can be very useful when you are looping in a range and you need to know the chart's release name.

So far we have looked at just one template declared in just one file. But one of the powerful features of the Helm template language is its ability to declare multiple templates and use them together. We'll turn to that in the next section.

## Values files

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/chart_template_guide/values_files.mdx)

The `values.yaml` file in the chart

If this is a subchart, the `values.yaml` file of a parent chart

A values file is passed into `helm install` or `helm upgrade` with the `-f` flag (`helm install -f myvals.yaml./mychart`)

Individual parameters are passed with `--set` (such as `helm install --set foo=bar./mychart`)

The list above is in order of specificity: `values.yaml` is the default, which can be overridden by a parent chart's `values.yaml`, which can in turn be overridden by a user-supplied values file, which can in turn be overridden by `--set` parameters.

Values files are plain YAML files. Let's edit `mychart/values.yaml` and then edit our ConfigMap template.

Removing the defaults in `values.yaml`, we'll set just one parameter:

```yaml
favoriteDrink: coffee
```

Notice on the last line we access `favoriteDrink` as an attribute of `Values`: ` `.

Let's see how this renders.

Since `--set` has a higher precedence than the default `values.yaml` file, our template generates `drink: slurm`.

Values files can contain more structured content, too. For example, we could create a `favorite` section in our `values.yaml` file, and then add several keys there:

```yaml
favorite:
  drink: coffee
  food: pizza
```

While structuring data this way is possible, the recommendation is that you keep your values trees shallow, favoring flatness. When we look at assigning values to subcharts, we'll see how values are named using a tree structure.

### Deleting a default key

If you need to delete a key from the default values, you may override the value of the key to be `null`, in which case Helm will remove the key from the overridden values merge.

For example, the stable Drupal chart allows configuring the liveness probe, in case you configure a custom image. Here are the default values:

```yaml
livenessProbe:
  httpGet:
    path: /user/login
    port: http
  initialDelaySeconds: 120
```

If you try to override the livenessProbe handler to `exec` instead of `httpGet` using `--set 'livenessProbe.exec.command={cat,docroot/CHANGELOG.txt}'`, Helm will coalesce the default and overridden keys together, resulting in the following YAML:

```yaml
livenessProbe:
  httpGet:
    path: /user/login
    port: http
  exec:
    command:
    - cat
    - docroot/CHANGELOG.txt
  initialDelaySeconds: 120
```

However, Kubernetes would then fail because you can not declare more than one livenessProbe handler. To overcome this, you may instruct Helm to delete the `livenessProbe.httpGet` by setting it to null:

```sh
helm install stable/drupal --set image=my-registry/drupal:0.1.0 --set 'livenessProbe.exec.command={cat,docroot/CHANGELOG.txt}' --set livenessProbe.httpGet=null
```

At this point, we've seen several built-in objects, and used them to inject information into a template. Now we will take a look at another aspect of the template engine: functions and pipelines.

## Builtin objects

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/chart_template_guide/builtin_objects.md)

Objects are passed into a template from the template engine. And your code can pass objects around (we'll see examples when we look at the `with` and `range` statements). There are even a few ways to create new objects within your templates, like with the `tuple` function we'll see later.

Objects can be simple, and have just one value. Or they can contain other objects or functions. For example, the `Release` object contains several objects (like `Release.Name`) and the `Files` object has a few functions.

`Release.Namespace`: The namespace to be released into (if the manifest doesn’t override)

`Release.Revision`: The revision number for this release. On install, this is 1, and it is incremented with each upgrade and rollback.

`Release.Service`: The service that is rendering the present template. On Helm, this is always `Helm`.

`Values`: Values passed into the template from the `values.yaml` file and from user-supplied files. By default, `Values` is empty.

`Chart`: The contents of the `Chart.yaml` file. Any data in `Chart.yaml` will be accessible here. For example ` - ` will print out the `mychart-0.1.0`.

The available fields are listed in the Charts Guide

`Subcharts`: This provides access to the scope (.Values,.Charts,.Releases etc.) of subcharts to the parent. For example `.Subcharts.mySubChart.myValue` to access the `myValue` in the `mySubChart` chart.

`Files`: This provides access to all non-special files in a chart. While you cannot use it to access templates, you can use it to access other files in the chart. See the section Accessing Files for more.

`Files.Get` is a function for getting a file by name (`.Files.Get config.ini`)

`Files.GetBytes` is a function for getting the contents of a file as an array of bytes instead of as a string. This is useful for things like images.

`Files.MustGlob` is a function that returns a list of files whose names match the given shell glob pattern. Template rendering fails if the pattern is invalid. Available in Helm 4.4.0 and later.

`Files.Glob` is a deprecated function that works like `Files.MustGlob`, but matches every file in the chart when the pattern is invalid.

`Files.Lines` is a function that reads a file line-by-line. This is useful for iterating over each line in a file.

`Files.AsSecrets` is a function that returns the file bodies as Base 64 encoded strings.

`Files.AsConfig` is a function that returns file bodies as a YAML map.

`Capabilities`: This provides information about what capabilities the Kubernetes cluster supports.

`Capabilities.APIVersions` is a set of versions.

`Capabilities.APIVersions.Has $version` indicates whether a version (e.g., `batch/v1`) or resource (e.g., `apps/v1/Deployment`) is available on the cluster.

`Capabilities.KubeVersion` and `Capabilities.KubeVersion.Version` is the Kubernetes version.

`Capabilities.KubeVersion.Major` is the Kubernetes major version.

`Capabilities.KubeVersion.Minor` is the Kubernetes minor version.

`Capabilities.HelmVersion` is the object containing the Helm Version details, it is the same output of `helm version`.

`Capabilities.HelmVersion.Version` is the current Helm version in semver format.

`Capabilities.HelmVersion.GitCommit` is the Helm git sha1.

`Capabilities.HelmVersion.GitTreeState` is the state of the Helm git tree.

`Capabilities.HelmVersion.GoVersion` is the version of the Go compiler used.

`Template`: Contains information about the current template that is being executed

`Template.Name`: A namespaced file path to the current template (e.g. `mychart/templates/mytemplate.yaml`)

`Template.BasePath`: The namespaced path to the templates directory of the current chart (e.g. `mychart/templates`).

The built-in values always begin with a capital letter. This is in keeping with Go's naming convention. When you create your own names, you are free to use a convention that suits your team. Some teams, like many whose charts you may see on Artifact Hub, choose to use only initial lower case letters in order to distinguish local names from those built-in. In this guide, we follow that convention.

## Getting started

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/chart_template_guide/getting_started.md)

To get going, let's take a brief look at a Helm chart.

### Charts

The `templates/` directory is for template files. When Helm evaluates a chart, it will send all of the files in the `templates/` directory through the template rendering engine. It then collects the results of those templates and sends them on to Kubernetes.

The `values.yaml` file is also important to templates. This file contains the _default values_ for a chart. These values may be overridden by users during `helm install` or `helm upgrade`.

The `Chart.yaml` file contains a description of the chart. You can access it from within a template.

The `charts/` directory _may_ contain other charts (which we call _subcharts_). Later in this guide we will see how those work when it comes to template rendering.

### A Starter Chart

For this guide, we'll create a simple chart called `mychart`, and then we'll create some templates inside of the chart.

```console
$ helm create mychart
Creating mychart
```

### A Quick Glimpse of mychart/templates/

If you take a look at the `mychart/templates/` directory, you'll notice a few files already there.

`NOTES.txt`: The "help text" for your chart. This will be displayed to your users when they run `helm install`.

`deployment.yaml`: A basic manifest for creating a Kubernetes deployment

`service.yaml`: A basic manifest for creating a service endpoint for your deployment

`_helpers.tpl`: A place to put template helpers that you can re-use throughout the chart

And what we're going to do is... _remove them all!_ That way we can work through our tutorial from scratch. We'll actually create our own `NOTES.txt` and `_helpers.tpl` as we go.

When you're writing production grade charts, having basic versions of these charts can be really useful. So in your day-to-day chart authoring, you probably won't want to remove them.

### A First Template

The first template we are going to create will be a `ConfigMap`. In Kubernetes, a ConfigMap is simply an object for storing configuration data. Other things, like pods, can access the data in a ConfigMap.

Because ConfigMaps are basic resources, they make a great starting point for us.

Let's begin by creating a file called `mychart/templates/configmap.yaml`:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: mychart-configmap
data:
  myvalue: "Hello World"
```

Template names do not follow a rigid naming pattern. However, we recommend using the extension `.yaml` for YAML files and `.tpl` for helpers.

It is just fine to put a plain YAML file like this in the `mychart/templates/` directory. When Helm reads this template, it will simply send it to Kubernetes as-is.

With this simple template, we now have an installable chart. And we can install it like this:

```console
$ helm install full-coral ./mychart
NAME: full-coral
LAST DEPLOYED: Tue Nov  1 17:36:01 2016
NAMESPACE: default
STATUS: DEPLOYED
REVISION: 1
TEST SUITE: None
```

Using Helm, we can retrieve the release and see the actual template that was loaded.

```console
$ helm get manifest full-coral

---
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: mychart-configmap
data:
  myvalue: "Hello World"
```

The `helm get manifest` command takes a release name (`full-coral`) and prints out all of the Kubernetes resources that were uploaded to the server. Each file begins with `---` to indicate the start of a YAML document, and then is followed by an automatically generated comment line that tells us what template file generated this YAML document.

From there on, we can see that the YAML data is exactly what we put in our `configmap.yaml` file.

Now we can uninstall our release: `helm uninstall full-coral`.

### Adding a Simple Template Call

Hard-coding the `name:` into a resource is usually considered to be bad practice. Names should be unique to a release. So we might want to generate a name field by inserting the release name.

The `name:` field is limited to 63 characters because of limitations to the DNS system. For that reason, release names are limited to 53 characters. Kubernetes 1.3 and earlier limited to only 24 characters (thus 14 character names).

The big change comes in the value of the `name:` field, which is now ` -configmap`.

A template directive is enclosed in ` ` blocks.

The template directive ` ` injects the release name into the template. The values that are passed into a template can be thought of as _namespaced objects_, where a dot (`.`) separates each namespaced element.

The leading dot before `Release` indicates that we start with the top-most namespace for this scope (we'll talk about scope in a bit). So we could read `.Release.Name` as "start at the top namespace, find the `Release` object, then look inside of it for an object called `Name`".

The `Release` object is one of the built-in objects for Helm, and we'll cover it in more depth later. But for now, it is sufficient to say that this will display the release name that the library assigns to our release.

Now when we install our resource, we'll immediately see the result of using this template directive:

```console
$ helm install clunky-serval ./mychart
NAME: clunky-serval
LAST DEPLOYED: Tue Nov  1 17:45:37 2016
NAMESPACE: default
STATUS: DEPLOYED
REVISION: 1
TEST SUITE: None
```

You can run `helm get manifest clunky-serval` to see the entire generated YAML.

Note that the ConfigMap inside Kubernetes name is `clunky-serval-configmap` instead of `mychart-configmap` previously.

Using `--dry-run` will make it easier to test your code, but it won't ensure that Kubernetes itself will accept the templates you generate. It's best not to assume that your chart will install just because `--dry-run` works.

In the Chart Template Guide, we take the basic chart we defined here and explore the Helm template language in detail. And we'll get started with built-in objects.

## Named templates

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/chart_template_guide/named_templates.md)

It is time to move beyond one template, and begin to create others. In this section, we will see how to define _named templates_ in one file, and then use them elsewhere. A _named template_ (sometimes called a _partial_ or a _subtemplate_) is simply a template defined inside of a file, and given a name. We'll see two ways to create them, and a few different ways to use them.

In the Flow Control section we introduced three actions for declaring and managing templates: `define`, `template`, and `block`. In this section, we'll cover those three actions, and also introduce a special-purpose `include` function that works similarly to the `template` action.

An important detail to keep in mind when naming templates: template names are global. If you declare two templates with the same name, whichever one is loaded last will be the one used. Because templates in subcharts are compiled together with top-level templates, you should be careful to name your templates with _chart-specific names_.

One popular naming convention is to prefix each defined template with the name of the chart: ` `. By using the specific chart name as a prefix we can avoid any conflicts that may arise due to two different charts that implement templates of the same name.

This behavior also applies to different versions of a chart. If you have `mychart` version `1.0.0` that defines a template one way, and a `mychart` version `2.0.0` that modifies the existing named template, it will use the one that was loaded last. You can work around this issue by also adding a version in the name of the chart: ` ` and ` `.

### Partials and _ files

So far, we've used one file, and that one file has contained a single template. But Helm's template language allows you to create named embedded templates, that can be accessed by name elsewhere.

Most files in `templates/` are treated as if they contain Kubernetes manifests

The `NOTES.txt` is one exception

But files whose name begins with an underscore (`_`) are assumed to _not_ have a manifest inside. These files are not rendered to Kubernetes object definitions, but are available everywhere within other chart templates for use.

These files are used to store partials and helpers. In fact, when we first created `mychart`, we saw a file called `_helpers.tpl`. That file is the default location for template partials.

### Declaring and using templates with define and template

When the template engine reads this file, it will store away the reference to `mychart.labels` until `template "mychart.labels"` is called. Then it will render that template inline. So the result will look like this:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: running-panda-configmap
  labels:
    generator: helm
    date: 2016-11-02
data:
  myvalue: "Hello World"
  drink: "coffee"
  food: "pizza"
```

a `define` does not produce output unless it is called with a template, as in this example.

As mentioned above, template names are global. As a result of this, if two templates are declared with the same name the last occurrence will be the one that is used. Since templates in subcharts are compiled together with top-level templates, it is best to name your templates with _chart specific names_. A popular naming convention is to prefix each defined template with the name of the chart: ` `.

### Setting the scope of a template

If we render this, we will get an error like this:

```console
$ helm install --dry-run moldy-jaguar ./mychart
Error: unable to build kubernetes objects from release manifest: error validating "": error validating data: [unknown object type "nil" in ConfigMap.metadata.labels.chart, unknown object type "nil" in ConfigMap.metadata.labels.version]
```

To see what rendered, re-run with `--disable-openapi-validation`: `helm install --dry-run --disable-openapi-validation moldy-jaguar./mychart`. The result will not be what we expect:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: moldy-jaguar-configmap
  labels:
    generator: helm
    date: 2021-03-06
    chart:
    version:
```

Note that we pass `.` at the end of the `template` call. We could just as easily pass `.Values` or `.Values.favorite` or whatever scope we want. But what we want is the top-level scope. In the context of the named template, `$` will refer to the scope you passed in and not some global scope.

Now when we execute this template with `helm install --dry-run --debug plinking-anaco./mychart`, we get this:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: plinking-anaco-configmap
  labels:
    generator: helm
    date: 2021-03-06
    chart: mychart
    version: 0.1.0
```

Now ` ` resolves to `mychart`, and ` ` resolves to `0.1.0`.

### The include function

Now say I want to insert this both into the `labels:` section of my template, and also the `data:` section:

```console
$ helm install --dry-run measly-whippet ./mychart
Error: unable to build kubernetes objects from release manifest: error validating "": error validating data: [ValidationError(ConfigMap): unknown field "app_name" in io.k8s.api.core.v1.ConfigMap, ValidationError(ConfigMap): unknown field "app_version" in io.k8s.api.core.v1.ConfigMap]
```

To see what rendered, re-run with `--disable-openapi-validation`: `helm install --dry-run --disable-openapi-validation measly-whippet./mychart`. The output will not be what we expect:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: measly-whippet-configmap
  labels:
    app_name: mychart
app_version: "0.1.0"
data:
  myvalue: "Hello World"
  drink: "coffee"
  food: "pizza"
app_name: mychart
app_version: "0.1.0"
```

Note that the indentation on `app_version` is wrong in both places. Why? Because the template that is substituted in has the text aligned to the left. Because `template` is an action, and not a function, there is no way to pass the output of a `template` call to other functions; the data is simply inserted inline.

To work around this case, Helm provides an alternative to `template` that will import the contents of a template into the present pipeline where it can be passed along to other functions in the pipeline.

## YAML techniques

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/chart_template_guide/yaml_techniques.md)

Most of this guide has been focused on writing the template language. Here, we'll look at the YAML format. YAML has some useful features that we, as template authors, can use to make our templates less error prone and easier to read.

When you insert chart values into manifests, also read Prevent YAML injection when inserting Helm values so user-supplied strings cannot reshape the document.

### Scalars and Collections

According to the YAML spec, there are two types of collections, and many scalar types.

The two types of collections are maps and sequences:

```yaml
map:
  one: 1
  two: 2
  three: 3

sequence:
  - one
  - two
  - three
```

Scalar values are individual values (as opposed to collections)

### Scalar Types in YAML

In Helm's dialect of YAML, the scalar data type of a value is determined by a complex set of rules, including the Kubernetes schema for resource definitions. But when inferring types, the following rules tend to hold true.

If an integer or float is an unquoted bare word, it is typically treated as a numeric type:

```yaml
count: 1
size: 2.34
```

But if they are quoted, they are treated as strings:

```yaml
count: "1" # <-- string, not int
size: '2.34' # <-- string, not float
```

The same is true of booleans:

```yaml
isGood: true   # bool
answer: "true" # string
```

The word for an empty value is `null` (not `nil`).

Note that `port: "80"` is valid YAML, and will pass through both the template engine and the YAML parser, but will fail if Kubernetes expects `port` to be an integer.

In some cases, you can force a particular type inference using YAML node tags:

```yaml
coffee: "yes, please"
age: !!str 21
port: !!int "80"
```

In the above, `!!str` tells the parser that `age` is a string, even if it looks like an int. And `port` is treated as an int, even though it is quoted.

### Strings in YAML

Much of the data that we place in YAML documents are strings. YAML has more than one way to represent a string. This section explains the ways and demonstrates how to use some of them.

There are three "inline" ways of declaring a string:

```yaml
way1: bare words
way2: "double-quoted strings"
way3: 'single-quoted strings'
```

All inline styles must be on one line.

Bare words are unquoted, and are not escaped. For this reason, you have to be careful what characters you use.

Single-quoted strings are "literal" strings, and do not use the `\` to escape characters. The only escape sequence is `''`, which is decoded as a single `'`.

In addition to the one-line strings, you can declare multi-line strings:

```yaml
coffee: |
  Latte
  Cappuccino
  Espresso
```

Because `Latte` is incorrectly indented, we'd get an error like this:

```
Error parsing file: error converting YAML to JSON: yaml: line 7: did not find expected key
```

Note that whatever that first line is, it will be preserved in the output of the string. So if you are, for example, using this technique to inject a file's contents into a ConfigMap, the comment should be of the type expected by whatever is reading that entry.

### Indenting and Templates

Use ` ` to get the contents of a file in the chart.

Use ` ` to render a template and then place its contents into the chart.

### Folded Multi-line Strings

The value of `coffee` above will be `Latte Cappuccino Espresso\n`. Note that all but the last line feed will be converted to spaces. You can combine the whitespace controls with the folded text marker, so `&gt;-` will replace or trim all newlines.

Note that in the folded syntax, indenting text will cause lines to be preserved.

### Embedding Multiple Documents in One File

It is possible to place more than one YAML document into a single file. This is done by prefixing a new document with `---` and ending the document with `...`

In many cases, either the `---` or the `...` may be omitted.

Some files in Helm cannot contain more than one doc. If, for example, more than one document is provided inside of a `values.yaml` file, only the first will be used.

Template files, however, may have more than one document. When this happens, the file (and all of its documents) is treated as one object during template rendering. But then the resulting YAML is split into multiple documents before it is fed to Kubernetes.

We recommend only using multiple documents per file when it is absolutely necessary. Having multiple documents in a file can be difficult to debug.

### YAML is a Superset of JSON

Because YAML is a superset of JSON, any valid JSON document _should_ be valid YAML.

All three of these should parse into the same internal representation.

While this means that files such as `values.yaml` may contain JSON data, Helm does not treat the file extension `.json` as a valid suffix.

### YAML Anchors

In the above, `&favoriteCoffee` sets a reference to `Cappuccino`. Later, that reference is used as `*favoriteCoffee`. So `coffees` becomes `Latte, Cappuccino, Espresso`.

While there are a few cases where anchors are useful, there is one aspect of them that can cause subtle bugs: The first time the YAML is consumed, the reference is expanded and then discarded.

## Control structures

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/chart_template_guide/control_structures.md)

`if`/`else` for creating conditional blocks

`with` to specify a scope

`range`, which provides a "for each"-style loop

`define` declares a new named template inside of your template

`template` imports a named template

`block` declares a special kind of fillable template area

### If/Else

The first control structure we'll look at is for conditionally including blocks of text in a template. This is the `if`/`else` block.

Notice that we're now talking about _pipelines_ instead of values. The reason for this is to make it clear that control structures can execute an entire pipeline, not just evaluate a value.

a `nil` (empty or null)

Under all other conditions, the condition is true.

Since we commented out `drink: coffee` in our last example, the output should not include a `mug: "true"` flag. But if we add that line back into our `values.yaml` file, the output should look like this:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: eyewitness-elk-configmap
data:
  myvalue: "Hello World"
  drink: "coffee"
  food: "PIZZA"
  mug: "true"
```

### Controlling Whitespace

Initially, this looks good. But if we run it through the template engine, we'll get an unfortunate result:

```console
$ helm install --dry-run --debug ./mychart
SERVER: "localhost:44134"
CHART PATH: /Users/mattbutcher/Code/Go/src/helm.sh/helm/_scratch/mychart
Error: YAML parse error on mychart/templates/configmap.yaml: error converting YAML to JSON: yaml: line 9: did not find expected key
```

What happened? We generated incorrect YAML because of the whitespacing above.

When we sent that, we'll get YAML that is valid, but still looks a little funny:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: telling-chimp-configmap
data:
  myvalue: "Hello World"
  drink: "coffee"
  food: "PIZZA"

  mug: "true"
```

Notice that we received a few empty lines in our YAML. Why? When the template engine runs, it _removes_ the contents inside of ` `, but it leaves the remaining whitespace exactly as is.

YAML ascribes meaning to whitespace, so managing the whitespace becomes pretty important. Fortunately, Helm templates have a few tools to help.

First, the curly brace syntax of template declarations can be modified with special characters to tell the template engine to chomp whitespace. ` ` means whitespace to the right should be consumed. _Be careful! Newlines are whitespace!_

Make sure there is a space between the `-` and the rest of your directive. &gt; ` ` means "trim left whitespace and print 3" while ` ` means &gt; "print -3".

Just for the sake of making this point clear, let's adjust the above, and substitute an `*` for each whitespace that will be deleted following this rule. An `*` at the end of the line indicates a newline character that would be removed

Keeping that in mind, we can run our template through Helm and see the result:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: clunky-cat-configmap
data:
  myvalue: "Hello World"
  drink: "coffee"
  food: "PIZZA"
  mug: "true"
```

That will produce `food: "PIZZA"mug: "true"` because it consumed newlines on both sides.

For the details on whitespace control in templates, see the Official Go &gt; template documentation

Finally, sometimes it's easier to tell the template system how to indent for you instead of trying to master the spacing of template directives. For that reason, you may sometimes find it useful to use the `indent` function (` `).

### Modifying scope using with

The next control structure to look at is the `with` action. This controls variable scoping. Recall that `.` is a reference to _the current scope_. So `.Values` tells the template to find the `Values` object in the current scope.

Note that this example omits the `mug` output from the previous exercise to focus on `with` scoping. The `with` block only executes if `.Values.favorite` is not empty, so a separate outer `if` guard is not needed.

Notice that now we can reference `.drink` and `.food` without qualifying them. That is because the `with` statement sets `.` to point to `.Values.favorite`. The `.` is reset to its previous scope after ` `.

It will produce an error because `Release.Name` is not inside of the restricted scope for `.`. However, if we swap the last two lines, all will work as expected because the scope is reset after ` `.

After looking at `range`, we will take a look at template variables, which offer one solution to the scoping issue above.

### Looping with the range action

Many programming languages have support for looping using `for` loops, `foreach` loops, or similar functional mechanisms. In Helm's template language, the way to iterate through a collection is to use the `range` operator.

To start, let's add a list of pizza toppings to our `values.yaml` file:

```yaml
favorite:
  drink: coffee
  food: pizza
pizzaToppings:
  - mushrooms
  - cheese
  - peppers
  - onions
  - pineapple
```

## Functions and pipelines

[Source · helm/helm-www](https://github.com/helm/helm-www/blob/main/docs/chart_template_guide/functions_and_pipelines.mdx)

So far, we've seen how to place information into a template. But that information is placed into the template unmodified. Sometimes we want to transform the supplied data in a way that makes it more usable to us.

Template functions follow the syntax `functionName arg1 arg2...`. In the snippet above, `quote.Values.favorite.drink` calls the `quote` function and passes it a single argument.

Helm has over 60 available functions. Some of them are defined by the Go template language itself. Most of the others are part of the Sprig template library. We'll see many of them as we progress through the examples.

While we talk about the "Helm template language" as if it is Helm-specific, it &gt; is actually a combination of the Go template language, some extra functions, &gt; and a variety of wrappers to expose certain objects to the templates. Many &gt; resources on Go templates may be helpful as you learn about templating.

### Pipelines

Inverting the order is a common practice in templates. You will see `.val | &gt; quote` more often than `quote.val`. Either practice is fine.

When evaluated, that template will produce this:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: trendsetting-p-configmap
data:
  myvalue: "Hello World"
  drink: "coffee"
  food: "PIZZA"
```

Note that our original `pizza` has now been transformed to `"PIZZA"`.

The `repeat` function will echo the given string the given number of times, so we will get this for output:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: melting-porcup-configmap
data:
  myvalue: "Hello World"
  drink: "coffeecoffeecoffeecoffeecoffee"
  food: "PIZZA"
```

Pipelines are also useful when working with lists. For example, the `join` function can combine a list of strings into a single string with a separator:

```yaml
favorite:
  drinks:
    - coffee
    - tea
    - water
```

### Using the default function

If we run this as normal, we'll get our `coffee`:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: virtuous-mink-configmap
data:
  myvalue: "Hello World"
  drink: "coffee"
  food: "PIZZA"
```

Now re-running `helm install --dry-run --debug fair-worm./mychart` will produce this YAML:

```yaml
# Source: mychart/templates/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: fair-worm-configmap
data:
  myvalue: "Hello World"
  drink: "tea"
  food: "PIZZA"
```

In some places, an `if` conditional guard may be better suited than `default`. We'll see those in the next section.

Template functions and pipelines are a powerful way to transform information and then insert it into your YAML. But sometimes it's necessary to add some template logic that is a little more sophisticated than just inserting a string. In the next section we will look at the control structures provided by the template language.

### Using the lookup function

The `lookup` function can be used to _look up_ resources in a running cluster. The synopsis of the lookup function is `lookup apiVersion, kind, namespace, name -&gt; resource or resource list`.

Both `name` and `namespace` are optional and can be passed as an empty string (`""`). However, if you're working with a namespace-scoped resource, both `name` and `namespace` must be specified.

When `lookup` returns an object, it will return a dictionary. This dictionary can be further navigated to extract specific values.

When no object is found, an empty value is returned. This can be used to check for the existence of an object.

The `lookup` function uses Helm's existing Kubernetes connection configuration to query Kubernetes. If any error is returned when interacting with calling the API server (for example due to lack of permission to access a resource), Helm's template processing will fail.

### Operators are functions

For templates, the operators (`eq`, `ne`, `lt`, `gt`, `and`, `or` and so on) are all implemented as functions. In pipelines, operations can be grouped with parentheses (`(`, and `)`).

Now we can turn from functions and pipelines to flow control with conditions, loops, and scope modifiers.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- helm/helm-www contributors — MIT

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
