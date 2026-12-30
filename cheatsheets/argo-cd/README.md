# Argo CD Cheat Sheet

Describe a GitOps application, compare desired and live resources and review sync status.

## Argo CD commands

Use the argocd client with a trusted server certificate. Replace cd.example.com, shop, staging and lab with your server, application, project and kubeconfig context. Automated synchronization can reverse manual changes.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://argo-cd.readthedocs.io/en/stable/user-guide/commands/argocd/) · 31 commands

### Access and inventory

**Check** · Check the local binary.

```bash
argocd version --client
```

**Change** · Sign in through the configured identity provider.

```bash
argocd login cd.example.com --sso
```

**Check** · List saved server contexts.

```bash
argocd context
```

**Check** · Confirm the current identity.

```bash
argocd account get-user-info
```

**Check** · Check application permission in the project.

```bash
argocd account can-i sync applications staging/shop
```

**Check** · Inspect registered destinations.

```bash
argocd cluster list
```

**Check** · Check repository connection state.

```bash
argocd repo list
```

**Check** · Review application projects.

```bash
argocd proj list
```

**Check** · Check allowed sources, destinations and resource kinds.

```bash
argocd proj get staging
```

**Check** · Find applications scoped to staging.

```bash
argocd app list -p staging
```

**Check** · Compare health and sync state.

```bash
argocd app list -o wide
```

### Compare desired and live state

**Check** · Request a fresh comparison.

```bash
argocd app get shop --refresh
```

**Check** · Inspect sources and target revision privately.

```bash
argocd app get shop -o yaml
```

**Check** · Review drift. Differences normally return exit code one.

```bash
argocd app diff shop
```

**Check** · Review generated desired resources in a secure terminal.

```bash
argocd app manifests shop
```

**Check** · Identify managed resources.

```bash
argocd app resources shop
```

**Check** · Map deployment IDs to Git revisions.

```bash
argocd app history shop
```

**Check** · Check recent application logs.

```bash
argocd app logs shop --tail 80
```

**Check** · Find resource actions exposed by the server.

```bash
argocd app actions list shop
```

**Check** · Preview reconciliation before writing.

```bash
argocd app sync shop --dry-run
```

### Reconciliation

**Change** · Register a reviewed Application. Auto-sync may deploy immediately.

```bash
argocd app create -f shop.yaml
```

**Change** · Point a single-source application at a reviewed tag.

```bash
argocd app set shop --revision v1.2.0
```

**Change** · Apply desired resources without requesting pruning.

```bash
argocd app sync shop
```

**Change** · Limit sync to the named Deployment. Check dependent resources separately.

```bash
argocd app sync shop --resource apps:Deployment:web
```

**Check** · Require both synchronization and health for a CI gate.

```bash
argocd app wait shop --sync --health --timeout 300
```

**Change** · Stop an active operation. Applied changes remain.

```bash
argocd app terminate-op shop
```

**Change** · Disable automatic sync before a controlled rollback when the application is manually managed.

```bash
argocd app set shop --sync-policy none
```

**Change** · Restore a reviewed history ID. Update Git to keep the recovery durable.

```bash
argocd app rollback shop 3
```

**Change** · Enable automatic reconciliation after reviewing the source.

```bash
argocd app set shop --sync-policy automated
```

**Remove** · Remove the Application record and leave its workloads unmanaged.

```bash
argocd app delete shop --cascade=false
```

**Change** · End the local server session.

```bash
argocd logout cd.example.com
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `source` | Git revision and path |
| `destination` | Target cluster and namespace |
| `sync` | Apply desired changes |
| `health` | Observed workload condition |

## Before you start

A test Argo CD instance with a read-only repository connection and CLI login. Replace the example URL with a repository containing plain manifests in deploy/test. Pre-create the notes-lab namespace.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `application.yaml`

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: notes-preview
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://example.org/team/notes.git
    targetRevision: main
    path: deploy/test
  destination:
    server: https://kubernetes.default.svc
    namespace: notes-lab
```

## Compare the two states

```bash
kubectl config current-context
kubectl apply --dry-run=server -f application.yaml
kubectl apply -f application.yaml
argocd app get notes-preview --refresh
argocd app diff notes-preview
```

Registration enables comparison. This example leaves automated sync off. Review every destination and proposed change before continuing. A difference can return exit code 1.

## Sync a reviewed revision

```bash
argocd app sync notes-preview --revision "$REVIEWED_SHA"
argocd app wait notes-preview --health --timeout 120
argocd app get notes-preview
```

Set `REVIEWED_SHA` to the full commit you reviewed first. A new main commit may make the application OutOfSync even when the running pods are healthy.

## Troubleshooting

**Unknown revision** — Check repository access and whether the requested commit exists in the configured source.

**Unexpected pruning** — This example omits pruning. Review obsolete resources separately before enabling deletion.

## Further reading

[Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/user-guide/application-specification/)


## Practice lab

### A healthy service stays out of sync

Compare the target revision to the reviewed commit. Inspect the exact differing field and determine which controller writes it. Limit any diff exception to that field and resource. Make a second intentional change and confirm that it still appears.

## Argo CD reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Getting started

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/getting_started.md)

This guide assumes you have a grounding in the tools that Argo CD is based on. Please read understanding the basics to learn about these tools.

### Requirements

Installed kubectl command-line tool.

Have a kubeconfig file (default location is `/.kube/config`).

CoreDNS. Can be enabled for microk8s by `microk8s enable dns && microk8s stop && microk8s start`

### 1. Install Argo CD

This will create a new `argocd` namespace where all Argo CD services and application resources will reside. It will also install Argo CD by applying the official manifests from the stable branch. Using a pinned version (like `v3.2.0`) is recommended for production.

Why `--server-side --force-conflicts`? &gt; &gt; The `--server-side` flag is required because some Argo CD CRDs (like ApplicationSet) exceed the 262KB annotation size limit imposed by client-side `kubectl apply`. Server-side apply avoids this limitation by not storing the `last-applied-configuration` annotation. &gt; &gt; The `--force-conflicts` flag allows the apply operation to take ownership of fields that may have been previously managed by other tools (such as Helm or a previous `kubectl apply`). This is safe for fresh installs and necessary for upgrades. Note that any custom modifications you've made to fields that are defined in the Argo CD manifests (like `affinity`, `env`, or `probes`) will be overwritten. However, fields not specified in the manifests (like `resources` limits/requests or `tolerations`) will be preserved.

The installation manifests include `ClusterRoleBinding` resources that reference `argocd` namespace. If you are installing Argo CD into a different &gt; namespace then make sure to update the namespace reference.

If you are not interested in UI, SSO, and multi-cluster features, then you can install only the core Argo CD components.

Follow the instructions to configure a certificate (and ensure that the client OS trusts it).

Configure the client OS to trust the self signed certificate.

Use the --insecure flag on all Argo CD CLI operations in this guide.

Default namespace for `kubectl` config must be set to `argocd`. &gt; This is only needed for the following commands since the previous commands have -n argocd already: &gt; &gt; ``shell &gt; kubectl config set-context --current --namespace=argocd &gt; ``

Use `argocd login --core` to configure CLI access and skip steps 3-5.

This default installation for Redis is using password authentication. The Redis password is stored in Kubernetes secret `argocd-redis` with key `auth` in the namespace where Argo CD is installed. &gt; &gt; If you are running Argo CD on Docker Desktop or another local Kubernetes environment, refer to the Running Argo CD Locally guide for the full setup instructions and configuration steps tailored for local clusters.

### 2. Download Argo CD CLI

Download the latest Argo CD version from More detailed installation instructions can be found via the CLI installation documentation.

Also available in Mac, Linux and WSL Homebrew:

```bash
brew install argocd
```

### Service Type Load Balancer

Change the argocd-server service type to `LoadBalancer`:

```bash
kubectl patch svc argocd-server -n argocd -p '{"spec": {"type": "LoadBalancer"}}'
```

After a short wait, your cloud provider will assign an external IP address to the service. You can retrieve this IP with:

```bash
kubectl get svc argocd-server -n argocd -o=jsonpath='{.status.loadBalancer.ingress[0].ip}'
```

### Ingress

Follow the ingress documentation on how to configure Argo CD with ingress.

### Port Forwarding

`kubectl port-forward` can also be used to connect to the API server without exposing the service.

```bash
kubectl port-forward svc/argocd-server -n argocd 8080:443
```

The API server can then be accessed using

### 4. Log in Using The CLI

You should delete the `argocd-initial-admin-secret` from the Argo CD &gt; namespace once you changed the password. The secret serves no other &gt; purpose than to store the initially generated password in clear and can &gt; safely be deleted at any time. It will be re-created on demand by Argo CD &gt; if a new admin password must be re-generated.

Using the username `admin` and the password from above, log in to Argo CD's IP or hostname:

```bash
argocd login <ARGOCD_SERVER>
```

` is the host name or IP address of the API server, with an optional port, and without a scheme such as ` For example, with the port forward from step 3:

```bash
argocd login localhost:8080
```

The `argocd` CLI talks to the Argo CD API server over gRPC, which uses HTTP/2. If you access Argo CD through an ingress or reverse proxy that does not support HTTP/2, commands such as `argocd login` may time out. In that case, either enable HTTP/2 (gRPC) on the ingress, or run the CLI in gRPC-Web mode over HTTP/1.1 with the `--grpc-web` flag. (The CLI already retries with gRPC-Web when a plain gRPC call fails and prints a warning pointing at `--grpc-web`.) See the Ingress Configuration page for details.

### 5. Register a Cluster to Deploy Apps To (Optional)

This step registers a cluster's credentials to Argo CD, and is only necessary when deploying to an external cluster. When deploying internally (to the same cluster that Argo CD is running in), should be used as the application's K8s API server address.

First list all clusters contexts in your current kubeconfig:

```bash
kubectl config get-contexts -o name
```

Choose a context name from the list and supply it to `argocd cluster add CONTEXTNAME`. For example, for docker-desktop context, run:

```bash
argocd cluster add docker-desktop
```

The above command installs a ServiceAccount (`argocd-manager`), into the kube-system namespace of that kubectl context, and binds the service account to an admin-level ClusterRole. Argo CD uses this service account token to perform its management tasks (i.e. deploy/monitoring).

## Helm

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/user-guide/helm.md)

### Declarative

Another example using a public OCI helm chart:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: nginx
spec:
  project: default
  source:
    chart: nginx
    repoURL: registry-1.docker.io/bitnamicharts  # note: the oci:// syntax is not included.
    targetRevision: 15.9.0
  destination:
    name: "in-cluster"
    namespace: nginx
```

When using Helm there are multiple ways to provide values &gt; &gt; Order of precedence is `parameters &gt; valuesObject &gt; values &gt; valueFiles &gt; helm repository values.yaml`. Value precedence has a more detailed example.

The Declarative Setup section on Helm has more info about how to configure private Helm repositories and private OCI registries.

### Worked examples

The examples below use the ingress-nginx Helm chart. They show one Application in three forms: chart defaults, inlined `valuesObject` (declarative YAML instead of `argocd app set -p`), and a values file stored in a separate Git repository.

### Values file from another Git repository

As of Argo CD v2.6, values files do not have to live in the same repository as the chart. You can keep the upstream chart and store only your overrides in Git, without copying the chart into your repository. See multiple sources.

For example, organize shared and production settings in your values repository:

```text
helm/
  ingress-nginx/
    values-common.yaml
    values-production.yaml
```

In `helm/ingress-nginx/values-common.yaml`, set the defaults shared by your environments:

```yaml
controller:
  replicaCount: 1
  metrics:
    enabled: true
  service:
    type: ClusterIP
```

In `helm/ingress-nginx/values-production.yaml`, override the production settings:

```yaml
controller:
  replicaCount: 3
  service:
    type: LoadBalancer
```

Reference both files in the Application, with the environment override listed last. Replace  with your repository URL and main with the branch, tag, or commit containing the files.

The rendered controller has three replicas, a `LoadBalancer` Service, and metrics enabled. Helm merges the chart defaults with the shared values, then the production values. The last values file wins for conflicting keys; settings omitted from the production file, such as `controller.metrics.enabled`, retain their shared values. See value precedence for how inline values and parameters can override these files.

`ref: values` defines the `$values` prefix. Paths following it are relative to the root of the values repository, not to the chart directory. Leave `path` unset on this source when the repository only supplies values; setting `path` also asks Argo CD to generate Kubernetes resources from that directory.

If the values repository is private, configure its repository credentials in Argo CD. Access to the public chart repository does not grant access to the private values repository. The Application's project must permit both source repositories.

For another environment, create a separate Application with its own name and destination, and replace the production file with that environment's values file. Keep the chart version the same when you want to promote the same chart across environments. To manage many such Applications from a template, see ApplicationSet.

### Values Files

Helm has the ability to use a different, or even multiple "values.yaml" files to derive its parameters from. Alternate or multiple values file(s), can be specified using the `--values` flag. The flag can be repeated to support multiple values files:

```bash
argocd app set helm-guestbook --values values-production.yaml
```

Before `v2.6` of Argo CD, Values files must be in the same git repository as the Helm &gt; chart. The files can be in a different location in which case it can be accessed using &gt; a relative path relative to the root directory of the Helm chart. &gt; As of `v2.6`, values files can be sourced from a separate repository than the Helm chart &gt; by taking advantage of multiple sources for Applications.

In the declarative syntax:

```yaml
source:
  helm:
    valueFiles:
    - values-production.yaml
```

If Helm is passed a non-existing value file during template expansion, it will error out. Missing values files can be ignored (meaning, not passed to Helm) using the `--ignore-missing-value-files`. This can be particularly helpful to implement a default/override pattern with Application Sets.

```yaml
source:
  helm:
    valueFiles:
    - values-common.yaml
    - values-optional-override.yaml
    ignoreMissingValueFiles: true
```

### Glob Patterns in Value Files

Glob patterns can be used in `valueFiles` entries to match multiple files at once. This is useful when the set of environment-specific override files is not known in advance, or when you want to pick up new files automatically without updating the Application spec.

```bash
# Single quotes prevent the shell from expanding the glob before Argo CD receives it
argocd app set helm-guestbook --values 'envs/*.yaml'
```

### Supported pattern syntax

Glob expansion uses the doublestar library.

### How files are passed to Helm

Each matched file is passed to `helm template` as a separate `--values ` flag, in the same order they appear after expansion. This is identical to listing each file individually in `valueFiles`. Argo CD does the expansion before invoking Helm.

Matched files are expanded in-place within the `valueFiles` list and sorted in lexical (alphabetical) order. Because Helm gives higher precedence to later `--values` flags, lexical order determines which file wins when the same key appears in multiple files.

### Recursive matching with

matches zero or more path segments, so envs//*.yaml also matches files directly &gt; inside envs/ (not just subdirectories). doublestar traverses directories in lexical order &gt; and processes each directory's own files (alphabetically) before descending into its &gt; subdirectories. This means envs/z.yaml always comes before envs/nested/c.yaml, even &gt; though 'n' &lt; 'z' alphabetically. To make ordering fully explicit and predictable, &gt; use numeric prefixes (see Naming conventions).

### Using environment variables in glob patterns

This lets a single Application template expand to the right set of files per app name.

## Diffing

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/user-guide/diffing.md)

### Diffing Customization

There is a bug in the manifest, where it contains extra/unknown fields from the actual K8s spec. These extra fields would get dropped when querying Kubernetes for the live state, resulting in an `OutOfSync` status indicating a missing field was detected.

The sync was performed (with pruning disabled), and there are resources which need to be deleted.

A controller or mutating webhook is altering the object after it was submitted to Kubernetes so it differs from the one in Git.

A Helm chart is using a template function such as `randAlphaNum`, which generates different data every time `helm template` is invoked.

For Horizontal Pod Autoscaling (HPA) objects, the HPA controller is known to reorder `spec.metrics` in a specific order. See kubernetes issue #74099. To work around this, you can order `spec.metrics` in Git in the same order that the controller prefers.

In case it is impossible to fix the upstream issue, Argo CD allows you to optionally ignore differences of problematic resources. The diffing customization can be configured for single or multiple application resources or at a system level.

### Application Level Configuration

The following sample application is configured to ignore differences in `spec.replicas` for all deployments:

```yaml
spec:
  ignoreDifferences:
    - group: apps
      kind: Deployment
      jsonPointers:
        - /spec/replicas
```

Note that the `group` field relates to the Kubernetes API group without the version. The above customization could be narrowed to a resource with the specified name and optional namespace:

```yaml
spec:
  ignoreDifferences:
    - group: apps
      kind: Deployment
      name: guestbook
      namespace: default
      jsonPointers:
        - /spec/replicas
```

To ignore fields owned by specific managers defined in your live resources:

```yaml
spec:
  ignoreDifferences:
    - group: '*'
      kind: '*'
      managedFieldsManagers:
        - kube-controller-manager
```

The above configuration will ignore differences from all fields owned by `kube-controller-manager` for all resources belonging to this application.

If you have a slash `/` in your pointer path, you need to replace it with the `1` character. For example:

```yaml
spec:
  ignoreDifferences:
    - kind: Node
      jsonPointers:
        - /metadata/labels/node-role.kubernetes.io~1worker
```

### System-Level Configuration

The comparison of resources with well-known issues can be customized at a system level. Ignored differences can be configured for a specified group and kind in `resource.customizations` key of `argocd-cm` ConfigMap. Following is an example of a customization which ignores the `caBundle` field of a `MutatingWebhookConfiguration` webhooks:

```yaml
data:
  resource.customizations.ignoreDifferences.admissionregistration.k8s.io_MutatingWebhookConfiguration:
    |
    jqPathExpressions:
    - '.webhooks[]?.clientConfig.caBundle'
```

Resource customization can also be configured to ignore all differences made by a `managedField.manager` at the system level. The example below shows how to configure Argo CD to ignore changes made by `kube-controller-manager` in `Deployment` resources.

```yaml
data:
  resource.customizations.ignoreDifferences.apps_Deployment: |
    managedFieldsManagers:
    - kube-controller-manager
```

It is possible to configure `ignoreDifferences` to be applied to all resources in every Application managed by an Argo CD instance. In order to do so, resource customizations can be configured like in the example below:

```yaml
data:
  resource.customizations.ignoreDifferences.all: |
    managedFieldsManagers:
    - kube-controller-manager
    jsonPointers:
    - /spec/replicas
```

The `status` field of many resources is often stored in Git/Helm manifest and should be ignored during diffing. The `status` field is used by Kubernetes controller to persist the current state of the resource and therefore cannot be applied as a desired configuration.

```yaml
data:
  resource.compareoptions: |
    # disables status field diffing in specified resource types
    # 'crd' - CustomResourceDefinitions
    # 'all' - all resources (default)
    # 'none' - disabled
    ignoreResourceStatusField: all
```

If you rely on the status field being part of your desired state, although this is not recommended, the `ignoreResourceStatusField` setting can be used to configure this behavior.

Since it is common for `CustomResourceDefinitions` to have their `status` committed to Git, consider using `crd` over `none`.

### Ignoring RBAC changes made by AggregateRoles

If you are using Aggregated ClusterRoles and don't want Argo CD to detect the `rules` changes as drift, you can set `resource.compareoptions.ignoreAggregatedRoles: true`. Then Argo CD will no longer detect these changes as an event that requires syncing.

### Known Kubernetes types in CRDs (Resource limits, Volume mounts etc)

Some CRDs are re-using data structures defined in the Kubernetes source base and therefore inheriting custom JSON/YAML marshaling. Custom marshalers might serialize CRDs in a slightly different format that causes false positives during drift detection.

### JQ Path expression timeout

By default, the evaluation of a JQPathExpression is limited to one second. If you encounter a "JQ patch execution timed out" error message due to a complex JQPathExpression that requires more time to evaluate, you can extend the timeout period by configuring the `ignore.normalizer.jq.timeout` setting within the `argocd-cmd-params-cm` ConfigMap.

## Projects

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/user-guide/projects.md)

restrict what may be deployed (trusted Git source repositories)

restrict where apps may be deployed to (destination clusters and namespaces)

restrict what kinds of objects may or may not be deployed (e.g. RBAC, CRDs, DaemonSets, NetworkPolicy etc...)

defining project roles to provide application RBAC (bound to OIDC groups and/or JWT tokens)

### The Default Project

Every application belongs to a single project. If unspecified, an application belongs to the `default` project, which is created automatically and by default, permits deployments from any source repo, to any cluster, and all resource Kinds. When initially created, it's specification is configured to be the most permissive:

```yaml
spec:
  sourceRepos:
  - '*'
  destinations:
  - namespace: '*'
    server: '*'
  clusterResourceWhitelist:
  - group: '*'
    kind: '*'
```

The `default` project can be modified, but not deleted. The project is useful for initial testing, but it is recommended to create dedicated projects with explicit source, destination, and resource permissions.

To remove all permissions from the `default` project, apply the following manifest to the namespace where Argo CD is installed:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: default
spec:
  sourceRepos: []
  sourceNamespaces: []
  destinations: []
  namespaceResourceBlacklist:
  - group: '*'
    kind: '*'
```

After you modify the `default` project, any application that attempts to use it will be denied until you explicitly move the application to a more permissive project.

### Creating Projects

Additional projects can be created to give separate teams different levels of access to namespaces. The following command creates a new project `myproject` which can deploy applications to namespace `mynamespace` of cluster ` The permitted Git source repository is set to ` repository.

```bash
argocd proj create myproject -d https://kubernetes.default.svc,mynamespace -s https://github.com/argoproj/argocd-example-apps.git
```

### Managing Projects

Permitted source Git repositories are managed using commands:

```bash
argocd proj add-source <PROJECT> <REPO>
argocd proj remove-source <PROJECT> <REPO>
```

We can also do negations of sources (i.e. do _not_ use this repo).

### Wildcard Patterns in Source Repositories

Source repositories support glob-style wildcard patterns. / is a segment boundary: * matches only within a single path segment, and  matches across segments.

`*` - Matches any characters within a single path segment (between slashes)

\- Matches any characters across multiple path segments (recursive)

A wildcard placed on the organization segment admits lookalike organizations. Prefer an exact repository URL, or a pattern whose organization segment is bounded by `/`.

```yaml
spec:
  sourceRepos:
    # Bounded to the acme organization. Does not permit acme-evil.
    - 'https://github.com/acme/*'
    # Unbounded: * is inside the organization segment, so acme-evil is permitted.
    - 'https://github.com/acme*/*'
    # A wildcard at the end of the repository name permits a longer name.
    - 'https://github.com/acme/pay*'
```

This differs from RBAC glob matching, which does not treat `/` as a separator.

```yaml
spec:
  sourceRepos:
    # Match all repositories (any Git server)
    - '*'

    # Match all GitHub repositories (using double-wildcard for recursive matching)
    - 'https://github.com/**'

    # Match all repositories in a specific organization
    - 'https://github.com/argoproj/*'

    # Match all repositories in organizations starting with 'my-'
    - 'https://github.com/my-*/*'

    # Match GitLab group repositories with nested subgroups
    - 'https://gitlab.com/group/**'

    # Match specific nested path depth
    - 'https://gitlab.com/group/*/*'  # Exactly two levels deep
```

_Any_ allow source rule (i.e. a rule which isn't prefixed with `!`) permits the source

AND *no* deny source (i.e. a rule which is prefixed with `!`) rejects the source

Keep in mind that `!*` is an invalid rule, since it doesn't make any sense to disallow everything.

Permitted destination clusters and namespaces are managed with the commands (for clusters always provide server, the name is not used for matching):

```bash
argocd proj add-destination <PROJECT> <CLUSTER>,<NAMESPACE>
argocd proj remove-destination <PROJECT> <CLUSTER>,<NAMESPACE>
```

As with sources, we can also do negations of destinations (i.e. install anywhere _apart from_).

Declaratively we can do something like this:

```yaml
spec:
  destinations:
  # Do not allow any app to be installed in `kube-system`  
  - namespace: '!kube-system'
    server: '*'
  # Or any cluster that has a URL of `team1-*`   
  - namespace: '*'
    server: '!https://team1-*'
    # Any other namespace or server is fine though.
  - namespace: '*'
    server: '*'
```

_Any_ allow destination rule (i.e. a rule which isn't prefixed with `!`) permits the destination

AND *no* deny destination (i.e. a rule which is prefixed with `!`) rejects the destination

Permitted destination K8s resource kinds are managed with the commands. Note that namespaced-scoped resources are restricted via a deny list, whereas cluster-scoped resources are restricted via allow list.

When a project uses `namespaceResourceWhitelist`, the whitelist also controls which child resources appear in the Application resource tree in the UI. Any child resource whose GroupKind is not permitted by the project is omitted from the tree, even if it exists and is healthy in the cluster. For example, if the whitelist includes only `apps/Deployment` and `Service`, the Deployment node is shown but its `ReplicaSet` and `Pod` children are hidden until `apps/ReplicaSet` and `Pod` are added to the whitelist. This filtering does not affect sync permissions for resources already deployed; it only affects observability in the resource tree.

### Restrict Cluster-Scoped Resources by Name

It is also possible to deny specific names of cluster-scoped resources.

### Assign Application To A Project

The application project can be changed using `app set` command. In order to change the project of an app, the user must have permissions to access the new project.

### Project Roles

Projects include a feature called roles that can be used to determine who and what can be done to the applications associated with the project. As an example, it can be used to give a CI pipeline a restricted set of permissions allowing sync operations on a single app (but not change its source or destination).

## Auto sync

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/user-guide/auto_sync.md)

### Automated Sync Policy

Argo CD has the ability to automatically sync an application when it detects differences between the desired manifests in Git, and the live state in the cluster. A benefit of automatic sync is that CI/CD pipelines no longer need direct access to the Argo CD API server to perform the deployment. Instead, the pipeline makes a commit and push to the Git repository with the changes to the manifests in the tracking Git repo.

To configure automated sync run:

```bash
argocd app set <APPNAME> --sync-policy automated
```

Alternatively, if creating the application an application manifest, specify a syncPolicy with an `automated` policy.

```yaml
spec:
  syncPolicy:
    automated: {}
```

Application CRD now also support explicitly setting automated sync to be turned on or off by using `spec.syncPolicy.automated.enabled` flag to true or false. When `enable` field is set to true, Automated Sync is active and when set to false controller will skip automated sync even if `prune`, `self-heal` and `allowEmpty` are set.

```yaml
spec:
  syncPolicy:
    automated:
      enabled: true
```

Setting the `spec.syncPolicy.automated.enabled` flag to null will be treated as if automated sync is enabled. When the `enabled` field is set to false, fields like `prune`, `selfHeal` and `allowEmpty` can be set without enabling them.

### Temporarily toggling auto-sync for applications managed by ApplicationSets

For a standalone application, toggling auto-sync is performed by changing the application's `spec.syncPolicy.automated` field. For an ApplicationSet managed application, changing the application's `spec.syncPolicy.automated` field will, however, have no effect. Controlling Resource Modification has more details about how to perform the toggling for applications managed by ApplicationSets.

If you only need to disable auto-sync so that you can roll back an application, consider using rollback-aware automated sync instead. It lets you roll back while auto-sync stays enabled, so you don't need to change the ApplicationSet at all.

### Automatic Pruning

By default (and as a safety mechanism), automated sync will not delete resources when Argo CD detects the resource is no longer defined in Git. To prune the resources, a manual sync can always be performed (with pruning checked), or you can opt in to default prune for manual sync via `syncPolicy.manualDefaults.prune`. Pruning can also be enabled to happen automatically as part of the automated sync by running:

```bash
argocd app set <APPNAME> --auto-prune
```

Or by setting the prune option to true in the automated sync policy:

```yaml
spec:
  syncPolicy:
    automated:
      prune: true
```

### Default Manual Sync Options

You can configure defaults for manual syncs (UI, CLI, or API) without enabling automated sync by setting `spec.syncPolicy.manualDefaults`.

When `manualDefaults` is not set, API, CLI, and UI manual-sync behavior is unchanged from &gt; previous Argo CD releases (for example, `argocd app sync` without `--prune` does not prune). &gt; Behavior changes only after you populate this field.

An explicit value on the sync request always takes precedence. These settings are independent of `syncPolicy.automated.*`.

In the bulk sync panel (syncing multiple Applications at once), each checkbox applies only when you toggle it. Untouched flags fall back per Application to that app's `manualDefaults` (same as the single-app sync panel), then to legacy defaults (`false`, except `prune` defaults to `true` when `manualDefaults` is set and `prune` is omitted). Toggling a checkbox on or off forces that value for every selected app.

```bash
argocd app set <APPNAME> --sync-prune --sync-dry-run=false --sync-apply-only=false --sync-force=false
```

When `manualDefaults` is set, manual syncs use it for omitted request fields (`prune`, &gt; `dryRun`, `applyOnly`, and `force`). ApplicationSet RollingSync applies `prune`, `applyOnly`, &gt; and `force` from `manualDefaults`, but ignores `dryRun`: a dry-run sync never leaves the &gt; Application Synced/Healthy, which would stall the rollout. Automated sync behavior is &gt; controlled only by `syncPolicy.automated`. &gt; For RollingSync prune specifically: if automated sync is still enabled on the generated &gt; Application, `automated.prune` is used; otherwise RollingSync falls back to &gt; `manualDefaults.prune`. RollingSync apps without `manualDefaults` keep the previous behavior &gt; (use `automated.prune` only when automated sync is enabled). &gt; &gt; Rollback does not use `manualDefaults`. A rollback builds its sync operation from the &gt; rollback request (`prune` / `dryRun` as provided) and does not fall back to &gt; `syncPolicy.manualDefaults` for omitted fields.

### Automatic Pruning with Allow-Empty (v1.8)

By default (and as a safety mechanism), automated sync with prune have a protection from any automation/human errors when there are no target resources. It prevents application from having empty resources. To allow applications have empty resources, run:

```bash
argocd app set <APPNAME> --allow-empty
```

Or by setting the allow empty option to true in the automated sync policy:

```yaml
spec:
  syncPolicy:
    automated:
      prune: true
      allowEmpty: true
```

### Automatic Self-Healing

Disabling self-heal does not guarantee that live cluster changes in multi-source applications will persist. Although one of the resource's sources remains unchanged, changes in another can trigger `autosync`. To handle such cases, consider disabling `autosync`.

### Automatic Retry with a limit

`limit`: number of retry attempts. Set to `-1` for unlimited retries.

`backoff.duration`: base wait time before the first retry.

`backoff.factor`: multiplier applied after each failed attempt.

`backoff.maxDuration`: maximum wait time between retries, regardless of the number of attempts.

## Kustomize

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/user-guide/kustomize.md)

### Declarative

You can define a Kustomize application manifest in the declarative GitOps way. Here is an example:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: kustomize-example
spec:
  project: default
  source:
    path: examples/helloWorld
    repoURL: 'https://github.com/kubernetes-sigs/kustomize'
    targetRevision: HEAD
  destination:
    namespace: default
    server: 'https://kubernetes.default.svc'
```

If the `kustomization.yaml` file exists at the location pointed to by `repoURL` and `path`, Argo CD will render the manifests using Kustomize.

`namePrefix` overrides the namePrefix in the kustomization.yaml for Kustomize apps

`nameSuffix` overrides the nameSuffix in the kustomization.yaml for Kustomize apps

`images` is a list of Kustomize image overrides

`replicas` is a list of Kustomize replica overrides

`commonLabels` is a string map of additional labels

`labelWithoutSelector` is a boolean value which defines if the common label(s) should be applied to resource selectors. It also excludes common labels from templates unless `labelIncludeTemplates` is set to true.

`labelIncludeTemplates` is a boolean value which defines if the common label(s) should be applied to resource templates.

`commonAnnotations` is a string map of additional annotations

`namespace` is a Kubernetes resources namespace

`commonAnnotationsEnvsubst` is a boolean value which enables env variables substitution in annotation values

`patches` is a list of Kustomize patches that supports inline updates

`components` is a list of Kustomize components

`ignoreMissingComponents` prevents kustomize from failing when components do not exist locally by not appending them to kustomization file

`forceCommonLabels` is a boolean value. When true, Argo CD passes --force to kustomize edit add label, allowing an existing commonLabels/labels entry in kustomization.yaml to be replaced. When false, generation fails if the label key already exists.

`forceCommonAnnotations` is a boolean value. When true, Argo CD passes --force to kustomize edit add annotation, allowing an existing commonAnnotations entry in kustomization.yaml to be replaced. When false, generation fails if the annotation key already exists.

To use Kustomize with an overlay, point your path to the overlay.

If you're generating resources, you should read up how to ignore those generated resources using the `IgnoreExtraneous` compare option.

### Patches

Patches are a way to kustomize resources using inline configurations in Argo CD applications. `patches` follow the same logic as the corresponding Kustomization. Any patches that target existing Kustomization file will be merged.

This Kustomize example sources manifests from the `/kustomize-guestbook` folder of the `argoproj/argocd-example-apps` repository, and patches the `Deployment` to use port `443` on the container.

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
metadata:
  name: kustomize-inline-example
namespace: test1
resources:
  - https://github.com/argoproj/argocd-example-apps//kustomize-guestbook/
patches:
  - target:
      kind: Deployment
      name: guestbook-ui
    patch: |-
      - op: replace
        path: /spec/template/spec/containers/0/ports/0/containerPort
        value: 443
```

This `Application` does the equivalent using the inline `kustomize.patches` configuration.

The inline kustomize patches work well with `ApplicationSets`, too. Instead of maintaining a patch or overlay for each cluster, patches can now be done in the `Application` template and utilize attributes from the generators. For example, with `external-dns` to set the `txt-owner-id` to the cluster name.

### Components

Kustomize components encapsulate both resources and patches together. They provide a powerful way to modularize and reuse configuration in Kubernetes applications. If Kustomize is passed a non-existing component directory, it will error out. Missing or invalid (missing a Kustomization file) component directories can be ignored (meaning, not passed to Kustomize) using `ignoreMissingComponents`. This can be particularly helpful to implement a [default/override pattern].

### Private Remote Bases

If you have remote bases that are either (a) HTTPS and need username/password (b) SSH and need SSH private key, then they'll inherit that from the app's repo.

This will work if the remote bases use the same credentials/private key. It will not work if they use different ones. For security reasons your app only ever knows about its own repo (not other team's or users repos), and so you won't be able to access other private repos, even if Argo CD knows about them.

### kustomize build Options/Parameters

To provide build options to `kustomize build` of default Kustomize version, use `kustomize.buildOptions` field of `argocd-cm` ConfigMap. Use `kustomize.buildOptions.` to register version specific build options.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-cm
  namespace: argocd
  labels:
    app.kubernetes.io/name: argocd-cm
    app.kubernetes.io/part-of: argocd
data:
    kustomize.buildOptions: --load-restrictor LoadRestrictionsNone
    kustomize.buildOptions.v4.4.0: --output /tmp
```

After modifying `kustomize.buildOptions`, you may need to restart ArgoCD for the changes to take effect.

### Custom Kustomize versions

Argo CD supports using multiple Kustomize versions simultaneously and specifies required version per application. To add additional versions make sure required versions are bundled and then use `kustomize.path.` fields of `argocd-cm` ConfigMap to register bundled additional versions.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-cm
  namespace: argocd
  labels:
    app.kubernetes.io/name: argocd-cm
    app.kubernetes.io/part-of: argocd
data:
    kustomize.path.v3.5.1: /custom-tools/kustomize_3_5_1
    kustomize.path.v3.5.4: /custom-tools/kustomize_3_5_4
```

Once a new version is configured you can reference it in an Application spec as follows:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: guestbook
spec:
  source:
    repoURL: https://github.com/argoproj/argocd-example-apps.git
    targetRevision: HEAD
    path: kustomize-guestbook

    kustomize:
      version: v3.5.4
```

Additionally, the application kustomize version can be configured using the Parameters tab of the Application Details page, or using the following CLI command:

```bash
argocd app set <appName> --kustomize-version v3.5.4
```

### Build Environment

Kustomize apps have access to the standard build environment which can be used in combination with a config management plugin to alter the rendered manifests.

You can use these build environment variables in your Argo CD Application manifests. You can enable this by setting `.spec.source.kustomize.commonAnnotationsEnvsubst` to `true` in your Application manifest.

### Kustomizing Helm charts

It's possible to render Helm charts with Kustomize. Doing so requires that you pass the `--enable-helm` flag to the `kustomize build` command. This flag is not part of the Kustomize options within Argo CD. If you would like to render Helm charts through Kustomize in an Argo CD application, you have two options: You can either create a custom plugin, or modify the `argocd-cm` ConfigMap to include the `--enable-helm` flag globally for all Kustomize applications:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: argocd-cm
  namespace: argocd
data:
  kustomize.buildOptions: --enable-helm
```

## Parameters

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/user-guide/parameters.md)

### Parameter Overrides

Argo CD provides a mechanism to override the parameters of Argo CD applications that leverages config management tools. This provides flexibility in having most of the application manifests defined in Git, while leaving room for *some* parts of the k8s manifests determined dynamically, or outside of Git. It also serves as an alternative way of redeploying an application by changing application parameters via Argo CD, instead of making the changes to the manifests in Git.

Many consider this mode of operation as an anti-pattern to GitOps, since the source of &gt; truth becomes a union of the Git repository, and the application overrides. The Argo CD parameter &gt; overrides feature is provided mainly as a convenience to developers and is intended to be used in &gt; dev/test environments, vs. production environments.

To use parameter overrides, run the `argocd app set -p (COMPONENT=)PARAM=VALUE` command:

```bash
argocd app set guestbook -p image=example/guestbook:abcd123
argocd app sync guestbook
```

The `PARAM` is expected to be a normal YAML path

```bash
argocd app set guestbook -p ingress.enabled=true
argocd app set guestbook -p ingress.hosts[0]=guestbook.myclusterurl
```

The `argocd app set` command supports more tool-specific flags such as `--kustomize-image`, `--jsonnet-ext-var-str`, etc. You can also specify overrides directly in the source field on the application spec.

### Overrides in Multi-Source Applications

For multi-source applications, Argo CD allows you to override parameters for a specific source using the `--source-position` flag. Each source in the application spec is indexed starting from `0`.

For example, to override a parameter in the second source (index 1) of a multi-source app:

```bash
argocd app set my-app --source-position 1 -p replicaCount=2
```

A team maintains a "dev" environment, which needs to be continually updated with the latest version of their guestbook application after every build in the tip of master. To address this use case, the application would expose a parameter named `image`, whose value used in the `dev` environment contains a placeholder value (e.g. `example/guestbook:replaceme`). The placeholder value would be determined externally (outside of Git) such as a build system. Then, as part of the build pipeline, the parameter value of the `image` would be continually updated to the freshly built image (e.g. `argocd app set guestbook -p image=example/guestbook:abcd123`). A sync operation would result in the application being redeployed with the new image.

### Store Overrides In Git

The config management tool specific overrides can be specified in `.argocd-source.yaml` file stored in the source application directory in the Git repository.

The `.argocd-source.yaml` file is used during manifest generation and overrides application source fields, such as `kustomize`, `helm` etc.

```yaml
kustomize:
  images:
    - quay.io/argoprojlabs/argocd-e2e-container:0.2
```

Provide the unified way to "override" application parameters in Git and enable the "write back" feature for projects like argocd-image-updater.

Support "discovering" applications in the Git repository by projects like applicationset (see git files generator)

You can also store parameter overrides in an application specific file, if you are sourcing multiple applications from a single path in your repository.

The application specific file must be named .argocd-source-.yaml, where  is the name of the application the overrides are valid for. When combined with the apps-in-any-namespace feature, filename is expected to include the namespace name as a prefix, i.e. .argocd-source-_.yaml.

If there exists a non-application specific `.argocd-source.yaml`, parameters included in that file will be merged first, and then the application specific parameters are merged, which can also contain overrides to the parameters stored in the non-application specific file.

## Sync waves

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/user-guide/sync-waves.md)

### Sync Phases and Waves

Sync phases and hooks define when resources are applied such as before or after the main sync operation. This makes it possible to define jobs, or any other resource to run or be applied in any specific order.

Adding the argocd.argoproj.io/hook annotation to a resource will assign it to a specific phase. During a Sync operation, Argo CD will apply the resource during the appropriate phase of the deployment. Hooks can be any type of Kubernetes resource kind, but tend to be Pod, Job, or Argo Workflows. Multiple hooks can be specified as a comma separated list.

Apply all the resources marked as PreSync hooks. If any of them fails the whole sync process will stop and will be marked as failed

Apply all the resources marked as Sync hooks. If any of them fails the whole sync process will be marked as failed. Hooks marked with SyncFail will also run

Apply all the resources marked as PostSync hooks. If any of them fails the whole sync process will be marked as failed.

Hooks marked with Skip will not be applied.

You can use this simple lifecycle method in various scenarios. For example you can run an essential check as a PreSync hook. If it fails then the whole sync operation will stop preventing the deployment from taking place. In a similar manner you can run smoke tests as PostSync hooks. If they succeed you know that your application has passed the validation. If they fail then the whole deployment will be marked as failed and Argo CD can then notify you in order to take further actions.

Hooks do not run during a selective sync operation. During the SyncFail phase, hooks can be used for cleanup and other housekeeping tasks. If a SyncFail hook itself fails, Argo CD does not take any additional action beyond marking the overall operation as failed.

During pruning, the wave order is reversed from the creation order. Resources in higher waves are pruned first. If pruning any resource in a wave fails, the operation is marked as failed, and resources in lower waves are not processed. This ensures that dependent resources are deleted in the correct order.

### Hook lifecycle and cleanup

Note that if no deletion policy is specified, Argo CD will automatically assume `BeforeHookCreation` rules.

Stick to the hook-delete-policy annotation for cleaning up hooks and avoid `ttlSecondsAfterFinished` &gt; on hook Jobs. Argo CD needs to read the Job to find out how the phase went, and if Kubernetes deletes &gt; it first, the sync can end up waiting for a hook that is not there any more.

When Helm hook annotations are mapped onto Argo CD hooks, delete-policy evaluation still follows Argo CD sync phases and sync result semantics rather than Helm's per-hook-event lifecycle. For example, a `PreSync` resource mapped from Helm may remain available until later phases finish, and passive resources such as `ServiceAccount` do not have a completion state like `Job` or `Workflow`.

### PreDelete Hooks

When an Application is deleted, Argo CD checks for PreDelete hooks defined in the Application's manifests

If PreDelete hooks exist, they are created and executed before any Application resources are deleted

Argo CD waits for all PreDelete hooks to reach a Healthy state before proceeding with deletion

Once all PreDelete hooks complete successfully, they are cleaned up and the Application resources are deleted

The Application will remain in a deleting state with a `DeletionError` condition

Application resources will not be deleted until the hook succeeds

The user can fix the failing hook by updating its manifest in the git repository

After fixing the hook, Argo CD will automatically retry the deletion on the next reconciliation

Alternatively, the user can manually delete the failing hook resource to allow deletion to proceed

### PostDelete Hooks

PostDelete hooks execute after all Application resources have been deleted. They are useful for cleanup operations, notifications, or removing external resources.

Application resources are deleted first

Once all Application resources are fully removed, PostDelete hooks are created and executed

Argo CD waits for all PostDelete hooks to reach a Healthy state

Once all PostDelete hooks complete successfully, they are cleaned up and the Application is fully removed

## Metrics

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/operator-manual/metrics.md)

Argo CD exposes different sets of Prometheus metrics per server. To push these metrics to an OpenTelemetry collector instead of scraping them, see Pushing metrics via OTLP.

### Application Controller Metrics

Metrics about applications. Scraped at the `argocd-metrics:8082/metrics` endpoint.

The sync window metrics (`argocd_app_sync_window`, `argocd_app_sync_blocked` &gt; and `argocd_app_sync_window_error`) are disabled by default. See &gt; Exposing sync window metrics.

### Metrics Cache Expiration

If you use Argo CD with many application and project creation and deletion, the metrics page will keep in cache your application and project's history. If you are having issues because of a large number of metrics cardinality due to deleted resources, you can schedule a metrics reset to clean the history with an application controller flag. Example: `--metrics-cache-expiration="24h0m0s"`.

### Exposing Application labels as Prometheus metrics

Having the team name as a label to allow routing alerts to specific receivers

Creating dashboards broken down by business units

As the Application labels are specific to each company, this feature is disabled by default. To enable it, set the comma-separated `controller.metrics.application.labels` key in the `argocd-cmd-params-cm` ConfigMap.

controller.metrics.application.labels: "team-name,business-unit"

In either case, the metric would look like:

```
# TYPE argocd_app_labels gauge
argocd_app_labels{label_business_unit="bu-id-1",label_team_name="my-team",name="my-app-1",namespace="argocd",project="important-project"} 1
argocd_app_labels{label_business_unit="bu-id-1",label_team_name="my-team",name="my-app-2",namespace="argocd",project="important-project"} 1
argocd_app_labels{label_business_unit="bu-id-2",label_team_name="another-team",name="my-app-3",namespace="argocd",project="important-project"} 1
```

### Exposing Application conditions as Prometheus metrics

Hunting orphaned resources across all deployed applications

Knowing which resources are excluded from ArgoCD

As the Application conditions are specific to each company, this feature is disabled by default. To enable it, set the comma-separated `controller.metrics.application.conditions` key in the `argocd-cmd-params-cm` ConfigMap.

controller.metrics.application.conditions: "OrphanedResourceWarning,ExcludedResourceWarning"

Alternatively, the conditions can be passed as `--metrics-application-conditions` flags directly to the application controller:

```yaml
containers:
  - command:
      - argocd-application-controller
      - --metrics-application-conditions
      - OrphanedResourceWarning
      - --metrics-application-conditions
      - ExcludedResourceWarning
```

### Exposing sync window metrics

The sync window metrics add four series per Application (`argocd_app_sync_window` per `window_kind`, `argocd_app_sync_blocked` and `argocd_app_sync_window_error`), so they are disabled by default. To enable them, set `controller.metrics.sync.windows` in the `argocd-cmd-params-cm` ConfigMap:

```yaml
controller.metrics.sync.windows: "true"
```

Alternatively, pass `--metrics-sync-windows` to the application controller.

When enabled, every Application emits the metrics, even when its project configures no sync windows. The zeros are deliberate: `argocd_app_sync_blocked` reporting 0 distinguishes "no windows configured" from "blocked because a matching allow window is inactive".

### Exposing Cluster labels as Prometheus metrics

As the Cluster labels are specific to each company, this feature is disabled by default. To enable it, set the comma-separated `controller.metrics.cluster.labels` key in the `argocd-cmd-params-cm` ConfigMap.

controller.metrics.cluster.labels: "team-name,environment"

Alternatively, the labels can be passed as `--metrics-cluster-labels` flags directly to the application controller:

```
# TYPE argocd_cluster_labels gauge
argocd_cluster_labels{label_environment="dev",label_team_name="team1",name="cluster1",server="server1"} 1
argocd_cluster_labels{label_environment="staging",label_team_name="team2",name="cluster2",server="server2"} 1
argocd_cluster_labels{label_environment="production",label_team_name="team3",name="cluster3",server="server3"} 1
```

### Application Set Controller metrics

The Application Set controller exposes the following metrics for application sets.

Similar to the same metric in application controller (`argocd_app_labels`) the metric `argocd_appset_labels` is disabled by default. You can enable it by providing the `–metrics-applicationset-labels` argument to the applicationset controller.

### Application Set GitHub API metrics

All the following `argocd_github_api_*` metrics can be enabled upon setting `applicationsetcontroller.enable.github.api.metrics: true` in `argocd-cmd-params-cm` ConfigMap. Note that they are disabled by default.

### API Server Metrics

Metrics about API Server API request and response activity (request totals, response codes, etc...). Scraped at the `argocd-server-metrics:8083/metrics` endpoint. For GRPC metrics to show up environment variable ARGOCD_ENABLE_GRPC_TIME_HISTOGRAM must be set to true.

### Repo Server Metrics

Metrics about the Repo Server. The gRPC handling-time histogram (`grpc_server_handling_seconds`) is not exposed by default; enable it with the `ARGOCD_ENABLE_GRPC_TIME_HISTOGRAM=true` environment variable. The standard `grpc_server_*` counters and `argocd_repo_server_active_requests` are always exposed and do not require that variable (the latter is meant to drive HPA scale-out). Scraped at the `argocd-repo-server:8084/metrics` endpoint.

`argocd_repo_server_active_requests` counts only requests the concurrency limiter admits. Health-check, &gt; client-streaming, and bidirectional-streaming RPCs (such as `GenerateManifestWithFiles`) are excluded, so an &gt; HPA driven by this gauge may under-scale while those requests are in flight.

### Commit Server Metrics

Metrics about the Commit Server. Scraped at the `argocd-commit-server:8087/metrics` endpoint.

### Prometheus Operator

If using Prometheus Operator, the following ServiceMonitor example manifests can be used. Add a namespace where Argo CD is installed and change `metadata.labels.release` to the name of label selected by your Prometheus.

For a high availability setup where the application controller runs multiple replicas, a `ServiceMonitor` works as expected because endpoint discovery scrapes every controller pod. Other scrapers that are not based on Prometheus Operator (such as Telegraf or Grafana Agent) should use Kubernetes pod or endpoint discovery rather than a ClusterIP target, as scraping the ClusterIP collects metrics from only one replica per request.

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: argocd-metrics
  labels:
    release: prometheus-operator
spec:
  selector:
    matchLabels:
      app.kubernetes.io/name: argocd-metrics
  endpoints:
    - port: metrics
```

For notifications controller, you need to additionally add following:

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: argocd-notifications-controller
  labels:
    release: prometheus-operator
spec:
  selector:
    matchLabels:
      app.kubernetes.io/name: argocd-notifications-controller-metrics
  endpoints:
    - port: metrics
```

For the optional Source Hydrator commit server component, you can add the following:

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: argocd-commit-server-metrics
  labels:
    release: prometheus-operator
spec:
  selector:
    matchLabels:
      app.kubernetes.io/name: argocd-commit-server
  endpoints:
    - port: metrics
```

### Dashboards

You can find an example Grafana dashboard or check the demo instance dashboard.

## Sync options

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/user-guide/sync-options.md)

Argo CD allows users to customize some aspects of how it syncs the desired state in the target cluster. Some Sync Options can be defined as annotations in a specific resource. Most of the Sync Options are configured in the Application resource `spec.syncPolicy.syncOptions` attribute. Multiple Sync Options which are configured with the `argocd.argoproj.io/sync-options` annotation can be concatenated with a `,` in the annotation value; white-space will be trimmed.

### No Prune Resources

You may wish to prevent an object from being pruned:

```yaml
metadata:
  annotations:
    argocd.argoproj.io/sync-options: Prune=false
```

It is also possible to set this option as a default option on the application level:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
spec:
  syncPolicy:
    syncOptions:
      - Prune=false
```

Note that setting a Prune sync option on the resource will always override a Prune sync policy defined in the Application.

The app will be out of sync if Argo CD expects a resource to be pruned. You may wish to use this along with compare options.

### Resource Pruning With Confirmation

Resources such as Namespaces are critical and should not be pruned without confirmation. You can set the `Prune=confirm` sync option to require manual confirmation before pruning.

```yaml
metadata:
  annotations:
    argocd.argoproj.io/sync-options: Prune=confirm
```

To confirm the pruning you can use Argo CD UI, CLI or manually apply the `argocd.argoproj.io/deletion-approved: ` annotation to the application.

If a resource with `Prune=confirm` has been pruned, the sync operation will remain in a Syncing state until pruning is confirmed. The UI will look similar to this, with the "Confirm Pruning" button available to complete the sync:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
spec:
  syncPolicy:
    syncOptions:
      - Prune=confirm
```

### Disable Kubectl Validation

For a certain class of objects, it is necessary to `kubectl apply` them using the `--validate=false` flag. Examples of this are Kubernetes types which uses `RawExtension`, such as ServiceCatalog. You can do that using this annotation:

```yaml
metadata:
  annotations:
    argocd.argoproj.io/sync-options: Validate=false
```

If you want to exclude a whole class of objects globally, consider setting `resource.customizations` in system level configuration.

### Skip Dry Run for new custom resources types

The CRD manifest is part of the same sync. Then Argo CD will automatically skip the dry run, the CRD will be applied and the resource can be created.

In some cases the CRD is not part of the sync, but it could be created in another way, e.g. by a controller in the cluster. An example is gatekeeper, which creates CRDs in response to user defined `ConstraintTemplates`. Argo CD cannot find the CRD in the sync and will fail with the error `the server could not find the requested resource`.

To skip the dry run for missing resource types, use the following annotation:

```yaml
metadata:
  annotations:
    argocd.argoproj.io/sync-options: SkipDryRunOnMissingResource=true
```

The dry run will still be executed if the CRD is already present in the cluster.

It is also possible to skip dry run on missing resource for all application resources. You can set the `SkipDryRunOnMissingResource=true` sync option to skip dry run on missing resource

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
spec:
  syncPolicy:
    syncOptions:
      - SkipDryRunOnMissingResource=true
```

### No Resource Deletion

For certain resources you might want to retain them even after your application is deleted, e.g. for Persistent Volume Claims. In such situations you can stop those resources from being cleaned up during app deletion by using the following annotation:

```yaml
metadata:
  annotations:
    argocd.argoproj.io/sync-options: Delete=false
```

Note that setting a Delete sync option on the resource will always override a Delete sync policy defined in the Application.

### Resource Deletion With Confirmation

Resources such as Namespaces are critical and should not be deleted without confirmation. You can set the `Delete=confirm` sync option to require manual confirmation before deletion.

To confirm the deletion you can use Argo CD UI, CLI or manually apply the `argocd.argoproj.io/deletion-approved: ` annotation to the application.

### Apply Resources OutOfSync Only

The default behavior when syncing your application is to apply every object in the application. For applications containing thousands of objects, this takes quite a long time and puts undue pressure on the Kubernetes API server. It will also significantly increase the size of the `status.operationState.syncResult.resources` field, which may impact the Kubernetes database.

Turning on the sync option will sync only out-of-sync resources.

Unlike Selective Sync, when `ApplyOutOfSyncOnly` is enabled, Sync Hooks will still run and the sync will be recorded in the history.

Set sync option via argocd cli

### Resources Prune Deletion Propagation Policy

By default, extraneous resources get pruned using the foreground deletion policy. The propagation policy can be controlled using the `PrunePropagationPolicy` sync option. Supported policies are background, foreground, and orphan. More information about those policies can be found in the Kubernetes Garbage Collection documentation.

### Prune Last

This feature is to allow the ability for resource pruning to happen as a final, implicit wave of a sync operation, after the other resources have been deployed and become healthy, and after all other waves completed successfully.

This can also be configured at individual resource level.

## Best practices

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/user-guide/best_practices.md)

### Separating Config Vs. Source Code Repositories

It provides a clean separation of application code vs. application config. There will be times when you wish to modify just the manifests without triggering an entire CI build. For example, you likely do _not_ want to trigger a build if you simply wish to bump the number of replicas in a Deployment spec.

Cleaner audit log. For auditing purposes, a repo which only holds configuration will have a much cleaner Git history of what changes were made, without the noise coming from check-ins due to normal development activity.

Your application may comprise services built from multiple Git repositories, but is deployed as a single unit. Oftentimes, microservices applications comprise services with different versioning schemes, and release cycles (e.g. ELK, Kafka + ZooKeeper). It may not make sense to store the manifests in one of the source code repositories of a single component.

Separation of access. The developers who are developing the application, may not necessarily be the same people who can/should push to production environments, either intentionally or unintentionally. By having separate repos, commit access can be given to the source code repo, and not the application config repo.

If you are automating your CI pipeline, pushing manifest changes to the same Git repository can trigger an infinite loop of build jobs and Git commit triggers. Having a separate repo to push config changes to, prevents this from happening.

### Leaving Room For Imperativeness

It may be desired to leave room for some imperativeness/automation, and not have everything defined in your Git manifests. For example, if you want the number of your deployment's replicas to be managed by Horizontal Pod Autoscaler, then you would not want to track `replicas` in Git.

### Ensuring Manifests At Git Revisions Are Truly Immutable

When using templating tools like `helm` or `kustomize`, it is possible for manifests to change their meaning from one day to the next. This is typically caused by changes made to an upstream helm repository or kustomize base.

For example, consider the following kustomization.yaml

```yaml
resources:
- github.com/argoproj/argo-cd//manifests/cluster-install
```

The above kustomization has a remote base to the HEAD revision of the argo-cd repo. Since this is not a stable target, the manifests for this kustomize application can suddenly change meaning, even without any changes to your own Git repository.

A better version would be to use a Git tag or commit SHA. For example:

```yaml
bases:
- github.com/argoproj/argo-cd//manifests/cluster-install?ref=v0.11.1
```

## Declarative setup

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/operator-manual/declarative-setup.md)

Argo CD applications, projects and settings can be defined declaratively using Kubernetes manifests. These can be updated using `kubectl apply`, without needing to touch the `argocd` command-line tool.

### Quick Reference

All resources, including `Application` and `AppProject` specs, have to be installed in the Argo CD namespace (by default `argocd`).

### Atomic configuration

For each specific kind of ConfigMap and Secret resource, there is only a single supported resource name (as listed in the above table) - if you need to merge things you need to do it before creating them.

A note about ConfigMap resources &gt; &gt; Be sure to annotate your ConfigMap resources using the label `app.kubernetes.io/part-of: argocd`, otherwise Argo CD will not be able to use them.

### Multiple configuration objects

For `Application` and `AppProject` resources, the name of the resource equals the name of the application or project within Argo CD. This also means that application and project names are unique within a given Argo CD installation - you cannot have the same application name for two different applications.

### Applications

`source` reference to the desired state in Git (repository, revision, path, environment)

`destination` reference to the target cluster and namespace. For the cluster one of server or name can be used, but not both (which will result in an error). Under the hood when the server is missing, it is calculated based on the name and used for any operations.

A minimal Application spec is as follows:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: guestbook
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/argoproj/argocd-example-apps.git
    targetRevision: HEAD
    path: guestbook
  destination:
    server: https://kubernetes.default.svc
    namespace: guestbook
```

The namespace must match the namespace of your Argo CD instance - typically this is `argocd`.

The guestbook example has no `Namespace` manifest, so the `guestbook` namespace must exist, or add the `CreateNamespace=true` sync option. &gt; Without an automated sync policy, the application must be synced manually.

When creating an application from a Helm repository, the `chart` attribute must be specified instead of the `path` attribute within `spec.source`.

```yaml
spec:
  project: default
  source:
    repoURL: https://argoproj.github.io/argo-helm
    chart: argo
```

Without the `resources-finalizer.argocd.argoproj.io` finalizer, deleting an application will not delete the resources it manages. To perform a cascading delete, you must add the finalizer. See App Deletion.

```yaml
metadata:
  finalizers:
    - resources-finalizer.argocd.argoproj.io
```

### App of Apps

You can create an app that creates other apps, which in turn can create other apps. This allows you to declaratively manage a group of apps that can be deployed and configured in concert.

### Projects

`sourceRepos` reference to the repositories that applications within the project can pull manifests from.

`destinations` reference to clusters and namespaces that applications within the project can deploy into.

`roles` list of entities with definitions of their access to resources within the project.

Projects which can deploy to the Argo CD namespace grant admin access &gt; &gt; If a Project's `destinations` configuration allows deploying to the namespace in which Argo CD is installed, then &gt; Applications under that project have admin-level access. RBAC access &gt; to admin-level Projects should be carefully restricted, and push access to allowed `sourceRepos` should be limited &gt; to only admins.

`namespaceResourceWhitelist` also determines which child resources are visible in the Application resource tree in the UI. To observe workload children such as `Pod` and `apps/ReplicaSet` under a `Deployment`, those GroupKinds must be included in the whitelist. See Projects for details.

### Repositories

Some Git hosters - notably GitLab and possibly on-premise GitLab instances as well - require you to &gt; specify the `.git` suffix in the repository URL, otherwise they will send a HTTP 301 redirect to the &gt; repository URL suffixed with `.git`. Argo CD will not follow these redirects, so you have to &gt; adjust your repository URL to be suffixed with `.git`.

Repository details are stored in secrets. To configure a repo, create a secret which contains repository details. Consider using bitnami-labs/sealed-secrets to store an encrypted secret definition as a Kubernetes manifest. Each repository must have a `url` field and, depending on whether you connect using HTTPS, SSH, GitHub App or Azure Service Principal, `username` and `password` (for HTTPS), `sshPrivateKey` (for SSH), `githubAppPrivateKey` (for GitHub App) or `azureServicePrincipalClientSecret` (for Azure Service Principal). Credentials can be scoped to a project using the optional `project` field. When omitted, the credential will be used as the default for all projects without a scoped credential.

The Kubernetes documentation has instructions for creating a secret containing a private key.

Refer to Azure Container Registry/Azure Repos using Azure Workload Identity

A registry served over plain HTTP, such as a local registry in a test cluster, must be marked with `insecureOCIForceHttp: "true"` (the CLI flag is `--insecure-oci-force-http`); otherwise Argo CD connects with TLS and the connection fails. The field applies to `type: oci` repositories and to Helm repositories with `enableOCI: "true"`. Since Argo CD 3.5, a plain-HTTP registry that a chart's OCI dependencies come from needs its own repository secret with this field as well.

## High availability

[Source · argoproj/argo-cd](https://github.com/argoproj/argo-cd/blob/master/docs/operator-manual/high_availability.md)

Argo CD is largely stateless. All data is persisted as Kubernetes objects, which in turn is stored in Kubernetes' etcd. Redis is only used as a disposable cache and can be safely rebuilt without service disruption.

A set of HA manifests are provided for users who wish to run Argo CD in a highly available manner. This runs more containers, and runs Redis in HA mode.

The HA installation will require at least three different nodes due to pod anti-affinity rule in the &gt; specs. Additionally, IPv6 only clusters are not supported.

### argocd-repo-server

The `argocd-repo-server` is responsible for cloning Git repository, keeping it up to date and generating manifests using the appropriate tool.

`argocd-repo-server` fork/exec config management tools to generate manifests. The fork can fail due to lack of memory or limit on the number of OS threads. The `--parallelismlimit` flag controls how many manifests generations are running concurrently and helps avoid OOM kills.

The `argocd-repo-server` ensures that repository is in the clean state during the manifest generation using config management tools such as Kustomize, Helm or custom plugin. As a result Git repositories with multiple applications might affect repository server performance. Read Monorepo Scaling Considerations for more information.

`argocd-repo-server` clones the repository into `/tmp` (or the path specified in the `TMPDIR` env variable). The pod might run out of disk space if it has too many repositories or if the repositories have a lot of files. To avoid this problem mount a persistent volume.

`argocd-repo-server` uses `git ls-remote` to resolve ambiguous revisions such as `HEAD`, a branch or a tag name. This operation happens frequently and might fail. To avoid failed syncs use the `ARGOCD_GIT_ATTEMPTS_COUNT` environment variable to retry failed requests.

`--filter=tree:0` limits object transfer only when the Git server supports partial-fetch object filtering. On &gt; self-hosted servers, enable `uploadpack.allowFilter` &gt; and ensure `tree` filters are allowed before enabling this optimization. Otherwise, Git ignores the filter and the &gt; targeted `HEAD` query may transfer the complete tip tree on every revision-cache refresh. Argo CD logs a warning &gt; when Git reports that the filter was ignored.

`--git-ls-remote-optimized` is a global repo-server flag. Configure it consistently across all repo-server replicas. &gt; During a rolling update, the optimized and default resolvers use separate cache entries, so mutable refs might briefly &gt; resolve from snapshots captured at different times.

The heads/tags query and targeted `HEAD` query run concurrently, and each receives the configured Git request timeout. &gt; The optimized cache refresh can therefore wait up to one Git request timeout before falling back to the default resolver.

`argocd-repo-server` Every 3m (by default) Argo CD checks for changes to the app manifests. Argo CD assumes by default that manifests only change when the repo changes, so it caches the generated manifests (for 24h by default). With Kustomize remote bases, or in case a Helm chart gets changed without bumping its version number, the expected manifests can change even though the repo has not changed. By reducing the cache time, you can get the changes without waiting for 24h. Use `--repo-cache-expiration duration`, and we'd suggest in low volume environments you try `1h`. Bear in mind that this will negate the benefits of caching if set too low.

`argocd-repo-server` executes config management tools such as `helm` or `kustomize` and enforces a 90 second timeout. This timeout can be changed by using the `ARGOCD_EXEC_TIMEOUT` env variable. The value should be in the Go time duration string format, for example, `2m30s`.

`argocd-repo-server` will issue a `SIGTERM` signal to a command that has elapsed the `ARGOCD_EXEC_TIMEOUT`. In most cases, well-behaved commands will exit immediately when receiving the signal. However, if this does not happen, `argocd-repo-server` will wait an additional timeout of `ARGOCD_EXEC_FATAL_TIMEOUT` and then forcefully exit the command with a `SIGKILL` to prevent stalling. Note that a failure to exit with `SIGTERM` is usually a bug in either the offending command or in the way `argocd-repo-server` calls it and should be reported to the issue tracker for further investigation.

When using the `discovery` option in Config Management Plugins (CMP), `argocd-repo-server` copies the repository (or only the files specified via the `argocd.argoproj.io/manifest-generate-paths` annotation) into a separate directory for each plugin. This can place a heavy load on disk resources for a argocd-repo-server, especially if the repository contains large files. To mitigate this, consider disabling `discovery` or using Plugin tar stream exclusions.

`ARGOCD_ENABLE_GRPC_TIME_HISTOGRAM` - Is an environment variable that enables collecting RPC performance metrics. Enable it if you need to troubleshoot performance issues. Note: This metric is expensive to both query and store!

### argocd-application-controller

The `argocd-application-controller` uses `argocd-repo-server` to get generated manifests and Kubernetes API server to get the actual cluster state.

each controller replica uses two separate queues to process application reconciliation (milliseconds) and app syncing (seconds). The number of queue processors for each queue is controlled by `--status-processors` (20 by default) and `--operation-processors` (10 by default) flags. Increase the number of processors if your Argo CD instance manages too many applications. For 1000 applications, we use 50 for `--status-processors` and 25 for `--operation-processors`

when the Source Hydrator is enabled, the controller hydrates manifests using a separate queue whose concurrency is controlled by the `--hydration-processors` flag (5 by default). The hydration queue is keyed by source repo, target revision, and destination branch, so the same key is never hydrated by more than one processor at a time; increasing the count only parallelizes hydration across distinct keys. Increase it if a single controller hydrates many independent repositories or branches and hydration becomes a bottleneck.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- argoproj/argo-cd contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
