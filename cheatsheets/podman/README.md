# Podman Cheat Sheet

Run a rootless web container, mount local content read-only and inspect port mappings.

## Podman commands

Run rootless whenever possible. Use the same user for inspection and cleanup because rootful and rootless stores are separate. Machine commands apply to VM-backed installations.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://docs.podman.io/en/latest/Commands.html) · 36 commands

### Host and registry

**Check** · Check client and service versions.

```bash
podman version
```

**Check** · Inspect storage and network backends.

```bash
podman info --debug
```

**Check** · Show configured remote services.

```bash
podman system connection list
```

**Check** · See managed virtual machines.

```bash
podman machine list
```

**Change** · Create a development virtual machine.

```bash
podman machine init dev
```

**Change** · Boot the named VM.

```bash
podman machine start dev
```

**Change** · Authenticate interactively.

```bash
podman login quay.io
```

**Change** · Avoid short-name ambiguity.

```bash
podman pull docker.io/library/nginx:alpine
```

**Check** · Compare cached image IDs.

```bash
podman images --digests
```

**Change** · Build a local image.

```bash
podman build -t localhost/site:1 -f Containerfile .
```

**Change** · Export a trusted build.

```bash
podman save -o site.tar localhost/site:1
```

**Change** · Restore from an archive.

```bash
podman load -i site.tar
```

**Change** · Publish to your own registry namespace.

```bash
podman push localhost/site:1 docker://quay.io/example/site:1
```

### Pods and containers

**Change** · Publish a port on the pod network namespace.

```bash
podman pod create --name demo -p 127.0.0.1:8080:80
```

**Change** · Join the pod with an HTTP server.

```bash
podman run -d --name web --pod demo docker.io/library/nginx:alpine
```

**Check** · Check pod status.

```bash
podman pod ps
```

**Check** · Map containers to pods.

```bash
podman ps -a --pod
```

**Check** · Inspect pod configuration.

```bash
podman pod inspect demo
```

**Check** · Check startup messages.

```bash
podman logs --tail 50 web
```

**Check** · Validate the server configuration.

```bash
podman exec web nginx -t
```

**Check** · List the container processes.

```bash
podman top web
```

**Check** · Read a single usage sample where cgroups allow it.

```bash
podman stats --no-stream
```

**Check** · Read just the lifecycle state.

```bash
podman inspect --format '{{.State.Status}}' web
```

**Change** · Export a starting Kubernetes manifest for review.

```bash
podman kube generate demo > demo.yaml
```

**Change** · Stop all pod members together.

```bash
podman pod stop demo
```

**Change** · Start the existing pod.

```bash
podman pod start demo
```

**Remove** · Remove a stopped pod and its containers.

```bash
podman pod rm demo
```

**Change** · Recreate the reviewed workload after resolving name conflicts.

```bash
podman kube play demo.yaml
```

### Persistent resources

**Change** · Create a named volume.

```bash
podman volume create cache
```

**Check** · Check volume ownership and path.

```bash
podman volume inspect cache
```

**Change** · Create an isolated application network.

```bash
podman network create backplane
```

**Check** · List available networks.

```bash
podman network ls
```

**Check** · Inspect rootless user namespace mappings on Linux.

```bash
podman unshare cat /proc/self/uid_map
```

**Check** · Summarize storage usage.

```bash
podman system df
```

**Remove** · Remove an unused scratch volume and its data.

```bash
podman volume rm cache
```

**Remove** · Remove an unused network.

```bash
podman network rm backplane
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `--rm` | Remove container on exit |
| `:ro` | Read-only mount |
| `:Z` | Private SELinux label |
| `--name` | Stable local handle |

## Before you start

A Linux user with rootless Podman configured and curl installed. Work inside the extracted starter folder.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `site/index.html`

```html
<!doctype html>
<html lang="en">
<title>Build status</title>
<h1>Build passed</h1>
</html>
```

## Publish the site

```bash
podman info --format '{{.Host.Security.Rootless}}'
podman run --rm -d --name notes-preview \
  -p 127.0.0.1:8081:80 \
  -v "$PWD/site:/usr/share/nginx/html:ro,Z" \
  docker.io/library/nginx:alpine
curl -fsS http://127.0.0.1:8081/
```

Check that rootless mode reports true and the response contains the heading. The mount hides the image’s default content for this container.

## Watch a local edit

```bash
printf '<h1>Build 42</h1>\n' > site/build.html
podman port notes-preview
curl -fsS http://127.0.0.1:8081/build.html
podman stop notes-preview
```

The container can read host changes immediately. The new page stays on disk after the temporary container exits.

## Troubleshooting

**Permission denied** — Ensure the site directory is traversable and files are readable. Apply private relabeling only to this disposable directory.

**Image resolution** — Use the fully qualified registry path to avoid short-name prompts.

## Further reading

[Podman documentation](https://docs.podman.io/en/latest/markdown/podman-run.1.html)


## Practice lab

### A bind mount looks empty

Use a disposable folder with one known file. Compare the absolute host path, the mount destination and the effective user in the container. Check namespace mapping and labels before changing permissions. Verify that the read-only mount still prevents a write.

## Podman reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Podman.1

[Source · containers/podman](https://github.com/containers/podman/blob/main/docs/source/markdown/podman.1.md)

### NAME

podman - Simple management tool for pods, containers and images

### DESCRIPTION

Podman (Pod Manager) is a fully featured container engine that is a simple daemonless tool. Podman provides a Docker-CLI comparable command line that eases the transition from other container engines and allows the management of pods, containers and images. Simply put: `alias docker=podman`. Most Podman commands can be run as a regular user, without requiring additional privileges.

Podman uses Buildah(1) internally to create container images. Both tools share image (not container) storage, hence each can use or manipulate images (but not containers) created by the other.

Default settings for flags are defined in `containers.conf`. Most settings for Remote connections use the server's containers.conf, except when documented in man pages.

To manage containers, pods, volumes, networks, and images declaratively via systemd, use quadlet files. See podman-quadlet(1) and podman-systemd.unit(5).

The CDI spec directory path. When used multiple times, paths from later options have higher precedence.

Default paths are `/etc/cdi` and `/var/run/cdi` in order of increasing precedence. This can be configured using `engine.cdi_spec_dirs` in `containers.conf`.

The CGroup manager to use for container cgroups. Supported values are cgroupfs or systemd. Default is _systemd_ unless overridden in the containers.conf file.

Setting this flag can cause certain commands to break when called on containers previously created by the other CGroup manager type.

cgroupfs doesn't work in Rootless mode and container cgroups aren't used.

### --config

Location of config file. Mainly for docker compatibility, only the authentication parts of the config are supported.

### --conmon

Path of the conmon binary (Default path is configured in `containers.conf`)

### --connection, -c

Connection to use for remote podman, including Mac and Windows (excluding WSL2) machines, (Default connection is configured in `containers.conf`) Setting this option switches the --remote option to true. Remote connections use local containers.conf for default.

Backend to use for storing events. Allowed values are file, journald, and none. When *file* is specified, the events are stored under `/events/events.log` (see --tmpdir below).

Each `*.json` file in the path configures a hook for Podman containers. For more details on the syntax of the JSON files and the semantics of hook injection, see `oci-hooks(5)`. Podman and libpod currently support both the 1.0.0 and 0.1.0 hook schemas, although the 0.1.0 schema is deprecated.

This option may be set multiple times; paths from later options have higher precedence (`oci-hooks(5)` discusses directory precedence).

For the annotation conditions, libpod uses any annotations set in the generated OCI configuration.

For the bind-mount conditions, only mounts explicitly requested by the caller via `--volume` are considered. Bind mounts that libpod inserts by default (e.g. `/dev/shm`) are not considered.

If `--hooks-dir` is unset for root callers, Podman and libpod currently default to `/usr/share/containers/oci/hooks.d` and `/etc/containers/oci/hooks.d` in order of increasing precedence. Using these defaults is deprecated. Migrate to explicitly setting `--hooks-dir`.

Podman and libpod currently support an additional `precreate` state which is called before the runtime's `create` operation. Unlike the other stages, which receive the container state on their standard input, `precreate` hooks receive the proposed runtime configuration on their standard input. They may alter that configuration as they see fit, and write the altered form to their standard output.

the `precreate` hook allows powerful changes to occur, such as adding additional mounts to the runtime configuration. That power also makes it easy to break things. Before reporting libpod errors, try running a container with `precreate` hooks disabled to see if the problem is due to one of the hooks.

Path to ssh identity file. If the identity file has been encrypted, podman prompts the user for the passphrase. If no identity file is provided and no user is given, podman defaults to the user running the podman command. Podman prompts for the login password on the remote server.

environment variable `CONTAINER_SSHKEY`, if `CONTAINER_HOST` is found

`containers.conf` Remote connections use local containers.conf for default.

Path of the imagestore where images are stored. By default, the storage library stores all the images in the graphroot but if an imagestore is provided, then the storage library will store newly pulled images in the provided imagestore and keep using the graphroot for everything else. If the user is using the overlay driver, then the images which were already part of the graphroot will still be accessible.

This will override *imagestore* option in `containers-storage.conf(5)`, refer to `containers-storage.conf(5)` for more details.

Log messages at and above specified level: debug, info, warn, error, fatal or panic (default: _warn_)

Load the specified `containers.conf(5)` module. Can be an absolute or relative path. Please refer to `containers.conf(5)` for details.

This flag is not supported on the remote client, including Mac and Windows (excluding WSL2) machines. Further note that the flag is a root-level flag and must be specified before any Podman sub-command.

Path to the directory where network configuration files are located. The default is "/etc/containers/networks" as root and "$graphroot/networks" as rootless.

Redirect the output of podman to the specified path without affecting the container output or its logs. This parameter can be used to capture the output from any of podman's commands directly into a file and enable suppression of podman's output by specifying /dev/null as the path. To explicitly disable the container logging, the --log-driver option should be used.

### --remote, -r

When true, access to the Podman service is remote. Defaults to false. Settings can be modified in the containers.conf file. If the CONTAINER_HOST environment variable is set, the --remote option defaults to true.

Storage root dir in which data, including images, is stored (default: "/var/lib/containers/storage" for UID 0, "$HOME/.local/share/containers/storage" for other users). Default root dir configured in `containers-storage.conf(5)`.

This option causes the `storage.options.` settings in `containers-storage.conf(5)` and the `STORAGE_OPTS` environment variable to be ignored. The user must specify additional options via the `--storage-opt` flag.

Storage state directory where all state information is stored (default: "/run/containers/storage" for UID 0, "/run/user/$UID/run" for other users). Default state dir configured in `containers-storage.conf(5)`.

Name of the OCI runtime as specified in containers.conf or absolute path to the OCI compatible binary used to run containers. Remote clients can use --runtime on podman create and podman run.

Adds global flags for the container runtime. Can be specified multiple times. To list the supported flags, please consult the manpages of the selected container runtime (the default runtime is `crun`, the manpage to consult is `crun(8)`).

Default runtime flags can be set with the `engine.runtime_flags.` settings in `containers.conf(5)`. Note that setting --runtime-flag causes any flags set in containers.conf to be ignored.

Do not pass the leading `--` to the flag. To pass the runc flag `--log-format json` to podman build, the option given can be `--runtime-flag log-format=json`.

This option allows the user to change the ssh mode, meaning that rather than using the default golang mode, one can instead use --ssh=native to use the installed ssh binary and config file declared in containers.conf.

Storage driver. The default storage driver is configured in `containers-storage.conf(5)`. The `STORAGE_DRIVER` environment variable overrides the default. The --storage-driver specified driver overrides all.

Specify a storage driver option. Default storage driver options are configured in `containers-storage.conf(5)`. The `STORAGE_OPTS` environment variable overrides the default. The --storage-opt specified options override all. Specify --storage-opt="" so no storage options is used.

The `--root` and `--storage-driver` options clear the default storage options, ignoring the default storage driver options from `containers-storage.conf(5)` and the `STORAGE_OPTS` environment variable.

### --syslog

Output logging information to syslog as well as the console (default *false*).

On remote clients, including Mac and Windows (excluding WSL2) machines, logging is directed to the file $HOME/.config/containers/podman.log.

Path to a PEM file containing the certificate authority bundle to verify the server's certificate against.

Path to a PEM file containing the TLS client certificate to present to the server. `--tls-key` must also be provided.

Path to a `containers-tls-details.yaml(5)` file, affecting TLS behavior.

This option affects Podman’s `login`, `logout`, `pull`, `push` and `run` operations when contacting a registry; for remote operation, the option must be set both on the client and the server. Effect on other operations is unspecified and may change over time. There is currently no plan to extend coverage further.

If not set, defaults to a reasonable default that may change over time (depending on system’s global policy, version of the program, version of the Go language, and the like).

Users should generally not use this option unless they have a process to ensure that the configuration will be kept up to date.

Path to a PEM file containing the private key matching `--tls-cert`. `--tls-cert` must also be provided.

Path to the tmp directory, for libpod runtime content. Defaults to `$XDG_RUNTIME_DIR/libpod/tmp` as rootless and `/run/libpod/tmp` as rootful.

NOTE --tmpdir is not used for the temporary storage of downloaded images. Use the environment variable `TMPDIR` to change the temporary storage location of downloaded container images. Podman defaults to `/var/tmp`.

### --transient-store

Enables a global transient storage mode where all container metadata is stored on non-persistent media (i.e. in the location specified by `--runroot`). This mode allows starting containers faster, as well as guaranteeing a fresh state on boot in case of unclean shutdowns or other problems. However it is not compatible with a traditional model where containers persist across reboots.

Only the Podman database (container and volume metadata) is stored transiently. Volume data on disk is not affected and persists across reboots. After a reboot, previously created volumes will not appear in podman volume ls because their database entries were lost, but the underlying data remains in the volume storage directory. If a container later creates a volume with the same name, it will reuse the existing data. To clean up leftover volume data that is no longer tracked by the database, use podman system prune --external.

It should be used consistently across all Podman commands and not mixed with regular (non-transient) usage within the same environment.

Default value for this is configured in `containers-storage.conf(5)`.

URL to access Podman service (default from `containers.conf`, rootless `unix:///run/user/$UID/podman/podman.sock` or as root `unix:///run/podman/podman.sock`). Setting this option switches the --remote option to true.

`CONTAINER_HOST` is of the format `://[&lt;user[:]@]:`

`ssh` (default): a local unix(7) socket on the named `host` and `port`, reachable via SSH

`tcp`: an unencrypted, unauthenticated TCP connection to the named `host` and `port`

`unix`: a local unix(7) socket at the specified `path`, or the default for the user

`user` defaults to either `root` or the current running user (`ssh` only)

`password` has no default (`ssh` only)

`host` must be provided and is either the IP or name of the machine hosting the Podman service (`ssh` and `tcp`)

`path` defaults to either `/run/podman/podman.sock`, or `/run/user/$UID/podman/podman.sock` if running rootless (`unix`), or must be explicitly specified (`ssh`)

`engine.service_destinations` table in containers.conf, excluding the /usr/share/containers directory

Remote connections use local containers.conf for default.

Volume directory where builtin volume information is stored (default: "/var/lib/containers/storage/volumes" for UID 0, "$HOME/.local/share/containers/storage/volumes" for other users). Default volume path can be overridden in `containers.conf`.

### Environment Variables

Podman can set up environment variables from env of [engine] table in containers.conf. These variables can be overridden by passing environment variables before the `podman` commands.

### CONTAINERS_CONF

Set default locations of containers.conf file

### CONTAINERS_REGISTRIES_CONF

Set default location of the registries.conf file.

### CONTAINERS_STORAGE_CONF

Set default location of the storage.conf file.

### CONTAINER_CONNECTION

Override default `--connection` value to access Podman service. Automatically enables the --remote option.

### CONTAINER_HOST

Set default `--url` value to access Podman service. Automatically enables --remote option.

### CONTAINER_SSHKEY

Set default `--identity` path to ssh key file value used to access Podman service.

### PODMAN_CONNECTIONS_CONF

The path to the file where the system connections and farms created with `podman system connection add` and `podman farm add` are stored, by default it uses `/.config/containers/podman-connections.json`.

### STORAGE_OPTS

Set default `--storage-opt` value. Overrides storage driver options in `containers-storage.conf(5)`. Ignored when the `--root` or `--storage-driver` options are set.

### TMPDIR

Set the temporary storage location of downloaded container images. Podman defaults to `/var/tmp`.

### XDG_CONFIG_HOME

In Rootless mode configuration files are read from `XDG_CONFIG_HOME` when specified, otherwise in the home directory of the user under `$HOME/.config/containers`.

### XDG_DATA_HOME

In Rootless mode images are pulled under `XDG_DATA_HOME` when specified, otherwise in the home directory of the user under `$HOME/.local/share/containers/storage`.

### XDG_RUNTIME_DIR

In Rootless mode temporary configuration data is stored in `${XDG_RUNTIME_DIR}/containers`.

### PODMAN_NO_PAUSE_PROCESS

In Rootless mode, when set to a value other than "0", Podman does not use a pause process. Namespace file handles are stored to allow rejoining the existing user and mount namespace if they are still alive.

### Remote Access

The Podman command can be used with remote services using the `--remote` flag. Connections can be made using local unix domain sockets, ssh or directly to tcp sockets. When specifying the podman --remote flag, only the global options `--url`, `--identity`, `--log-level`, `--connection` are used.

Connection information can also be managed using the containers.conf file.

### Exit Codes

125 The error is with podman _itself_

126 Executing a _container command_ and the _command_ cannot be invoked

127 Executing a _container command_ and the _command_ cannot be found

Exit code otherwise, `podman` returns the exit code of the _container command_

### CONFIGURATION FILES

Podman has builtin defaults for command line options. These defaults can be overridden using the containers.conf configuration files.

For a complete list of supported paths and their override order, see containers.conf(5). Podman merges its builtin defaults with the specified fields from these files, if they exist. Fields specified in the users file override the administrator's file, which overrides the distribution's file, which overrides the built-in defaults.

Podman uses builtin defaults if no containers.conf file is found.

If the CONTAINERS_CONF environment variable is set, then its value is used for the containers.conf file rather than the default.

The mounts.conf file specifies volume mount directories that are automatically mounted inside containers when executing the `podman run` or `podman start` commands.

For a complete list of supported paths and details, see containers-mounts.conf(5).

Signature verification policy files are used to specify policy, e.g. trusted keys, applicable when deciding whether to accept an image, or individual signatures of that image, as valid. For details, see containers-policy.json(5).

registries.conf is the configuration file which specifies which container registries is consulted when completing image names which do not include a registry or domain portion.

For a complete list of supported paths, including user-specific and system-wide defaults, see containers-registries.conf(5).

If the CONTAINERS_REGISTRIES_CONF environment variable is set, then its value is used for the registries.conf file rather than the default.

storage.conf is the storage configuration file for all tools using containers/storage

The storage configuration file specifies all of the available container storage options for tools using shared container storage.

When Podman runs in rootless mode, for a complete list of supported paths, including user-specific and system-wide defaults, see containers-storage.conf(5).

If the CONTAINERS_STORAGE_CONF environment variable is set, then its value is used for the storage.conf file rather than the default.

### Rootless mode

Podman can also be used as non-root user. When podman runs in rootless mode, a user namespace is automatically created for the user, defined in `/etc/subuid` and `/etc/subgid`.

Containers created by a non-root user are not visible to other users and are not seen or managed by Podman running as root.

It is required to have multiple UIDS/GIDS set for a user. Be sure the user is present in the files `/etc/subuid` and `/etc/subgid`.

Execute the following commands to add the ranges to the files

Or just add the content manually.

whitespace in any row of `/etc/subuid` or `/etc/subgid`, including trailing blanks, may cause the entry to be ignored.

Images are pulled under `XDG_DATA_HOME` when specified, otherwise in the home directory of the user under `.local/share/containers/storage`.

Currently pasta is required to be installed to create a network device, otherwise rootless containers need to run in the network namespace of the host.

In certain environments like HPC (High Performance Computing), users cannot take advantage of the additional UIDs and GIDs from the `/etc/subuid` and `/etc/subgid` systems. However, in this environment, rootless Podman can operate with a single UID. To make this work, set the `ignore_chown_errors` option in the `containers-storage.conf(5)` file. This option tells Podman when pulling an image to ignore chown errors when attempting to change a file in a container image to match the non-root UID in the image. This means all files get saved as the user's UID. Note this can cause issues when running the container.

The Overlay file system (OverlayFS) is not supported with kernels prior to 5.12.9 in rootless mode. The fuse-overlayfs package is a tool that provides the functionality of OverlayFS in user namespace that allows mounting file systems in rootless environments. It is recommended to install the fuse-overlayfs package. In rootless mode, Podman automatically uses the fuse-overlayfs program as the mount_program if installed, as long as the `$HOME/.config/containers/storage.conf` file was not previously created. If storage.conf exists in the homedir, add `mount_program = "/usr/bin/fuse-overlayfs"` under `[storage.options.overlay]` to enable this feature.

## Basic networking

[Source · containers/podman](https://github.com/containers/podman/blob/main/docs/tutorials/basic_networking.md)

### Basic Networking Guide for Podman

It seems once people understand the basics of containers, networking is one of the first aspects they begin experimenting with. And regarding networking, it takes very little experimentation before ending up on the deep end of the pool. The following guide shows the most common network setups for Podman rootful and rootless containers. Each setup is supported with an example.

### Differences between rootful and rootless container networking

One of the guiding factors on networking for containers with Podman is going to be whether or not the container is run by a root user or not. This is because unprivileged users cannot create networking interfaces on the host. Therefore, for rootless containers, the default network mode is pasta. The default networking mode for rootful containers is netavark, which allows a container to have a routable IP address.

### Firewalls

The role of a firewall will not impact the setup and configuration of networking, but it will impact traffic on those networks. The most obvious is inbound network traffic to the container host, which is being passed onto containers usually with port mapping. Depending on the firewall implementation, we have observed firewall ports being opened automatically due to running a container with a port mapping (for example). If container traffic does not seem to work properly, check the firewall and allow traffic on ports the container is using. A common problem is that reloading the firewall deletes the netavark iptables rules resulting in a loss of network connectivity for rootful containers. Podman v3 provides the podman network reload command to restore this without having to restart the container.

### Basic Network Setups

Most containers and pods being run with Podman adhere to a couple of simple scenarios. By default, rootful Podman will create a bridged network. This is the most straightforward and preferred network setup for Podman. Bridge networking creates an interface for the container on an internal bridge network, which is then connected to the internet via Network Address Translation (NAT). We also see users wanting to use `macvlan` for networking as well. The `macvlan` plugin forwards an entire network interface from the host into the container, allowing it access to the network the host is connected to. And finally, the default network configuration for rootless containers is pasta. The pasta network mode can be run on users without root privileges and provides user-mode networking for containers.

### Bridge

A bridge network is defined as an internal network that is created where both the container and host are attached. Then this network is capable of allowing the containers to communicate outside the host.

Consider the above illustration. It depicts a laptop user running two containers: a web and db instance. These two containers are on the virtual network with the host. Additionally, by default, these containers can initiate communications outside the laptop (to the Internet for example). The containers on the virtual network typically have non-routable, also known as private IP addresses.

When dealing with communication that is being initiated outside the host, the outside client typically must address the laptop’s external network interface and given port number. Assuming the host allows incoming traffic, the host will know to forward the incoming traffic on that port to the specific container. To accomplish this, firewall rules are added to forward traffic when a container requests a specific port be forwarded.

Bridge networking is the default for Podman containers created as root. Podman provides a default bridge network, but you can create others using the `podman network create` command. Containers can be joined to a network when they are created with the `--network` flag, or after they are created via the `podman network connect` and `podman network disconnect` commands.

As mentioned earlier, pasta is the default network configuration for rootless users. Rootless users can also use netavark for bridge networking. The user experience of rootless netavark is very akin to a rootful netavark, except that there is no default network configuration provided. You simply need to create a network, and it will be created as a bridge network.

By default, rootless bridge networks use `rootlessport` for port forwarding. `rootlessport` is a userspace proxy that attempts to preserve the original client source IP for remote TCP clients when `nft` or `iptables` is available; UDP, loopback, and same-host connections typically still see a rewritten source. To reliably preserve source IPs for TCP and UDP (including loopback), set `rootless_port_forwarder="pasta"` in the `[network]` section of `containers.conf`. This uses `pesto` to configure pasta's kernel-level forwarding. This option is experimental and its behavior is subject to change. It requires a version of passt (`&gt;= passt-0^20260507.g1afd4ed`) that ships the `pesto` binary.

```
$ podman network create
```

When rootless containers are run, network operations will be executed inside an extra network namespace. To join this namespace, use `podman unshare --rootless-netns`.

### Default Network

The default network `podman` with netavark is memory-only. It does not support DNS resolution because of backwards compatibility with Docker. To change settings, export the in-memory network and change the file.

For the default rootful network use

```
podman network inspect podman | jq .[] > /etc/containers/networks/podman.json
```

And for the rootless network use

```
podman network inspect podman | jq .[] > ~/.local/share/containers/storage/networks/podman.json
```

### Example

By default, rootful containers use netavark as their default network if you have not migrated from Podman v3. In this case, no network name must be passed to Podman. However, you can create additional bridged networks with the podman create command.

Now run the container.

```
$ podman run -d --name webserver --network podman1 -p 8081:80 quay.io/libpod/banner
269fd0d6b2c8ed60f2ca41d7beceec2471d72fb9a33aa8ca45b81dc9a0abbb12
```

Note in the above run command, the container’s port 80 (where the Nginx server is running) was mapped to the host’s port 8080. Port 8080 was chosen to demonstrate how the host and container ports can be mapped for external access. The port could very well have been 80 as well (except for rootless users).

To connect from an outside client to the webserver, simply point an HTTP client to the host’s IP address at port 8080 for rootful and port 8081 for rootless.

```
(outside_host): $ curl 192.168.99.109:8080
   ___           __
  / _ \___  ___/ /_ _  ___ ____
 / ___/ _ \/ _  /  ' \/ _ `/ _ \
/_/   \___/\_,_/_/_/_/\_,_/_//_/

(outside_host): $ curl 192.168.99.109:8081
   ___           __
  / _ \___  ___/ /_ _  ___ ____
 / ___/ _ \/ _  /  ' \/ _ `/ _ \
/_/   \___/\_,_/_/_/_/\_,_/_//_/
```

### Macvlan

With macvlan, the container is given access to a physical network interface on the host. This interface can configure multiple subinterfaces. And each subinterface is capable of having its own MAC and IP address. In the case of Podman containers, the container will present itself as if it is on the same network as the host.

In the illustration, outside clients will be able to access the web container by its IP address directly. Usually the network information, including IP address, is leased from a DHCP server like most other network clients on the network. If the laptop is running a firewall, such as firewalld, then accommodations will need to be made for proper access.

Note that Podman has to be run as root in order to use macvlan.

### Example

The next step is to ensure that the DHCP service is running. This handles the DHCP leases from the network. If DHCP is not needed, the `--subnet` option can be used to assign a static subnet in the `network create` command above.

Podman uses netavark for networking, which requires netavark v1.6 or later with Podman v4.5+ to use DHCP.

Or if the system doesn't use systemd, start the daemon manually:

```
$ /usr/libexec/podman/netavark dhcp-proxy --activity-timeout 0
```

Now run the container and be certain to attach it to the network we created earlier.

Because the container has a routable IP address (on this network) and is not being managed by firewalld, no change to the firewall is needed.

```
(outside_host): $ curl http://192.168.99.186
   ___           __
  / _ \___  ___/ /_ _  ___ ____
 / ___/ _ \/ _  /  ' \/ _ `/ _ \
/_/   \___/\_,_/_/_/_/\_,_/_//_/
```

### Pasta

Pasta is the default network setup for rootless containers and pods. It was designed to provide user-mode networking for unprivileged users who are not allowed to make network interfaces on the host. Pasta creates a TAP device in the container’s network namespace and provides a user-mode TCP/IP stack. Consider the following illustration.

The unprivileged user on this laptop has created two containers: a DB container and a web container. Both of these containers have the ability to access content on networks outside the laptop. And outside clients can access the containers if the container is bound to a host port and the laptop firewall allows it. Remember, unprivileged users must use ports 1024 through 65535 as lower ports require root privileges. (CAP_NET_BIND_SERVICE) Note: this can be adjusted using the `sysctl net.ipv4.ip_unprivileged_port_start`

One of the drawbacks of pasta networking is that containers are isolated from each other by default. Unlike the bridge approach, there is no virtual network. For containers to communicate with each other, they can use the port mappings with the host system, or they can be put into a Pod where they share the same network namespace. See Communicating between containers and pods for more information.

### Example

First, run the rootless web server and map port 80 from the container to a non-privileged port like 8080.

```
$ podman run -d --name webserver -p 8080:80 quay.io/libpod/banner
17ea33ccd7f55ff45766b3ec596b990a5f2ba66eb9159cb89748a85dc3cebfe0
```

Because rootless containers cannot communicate with each other directly with TCP/IP via IP addresses, the host and the port mapping are used. To do so, the IP address of the host (interface) must be known.

From another rootless container, use the host’s IP address and port to communicate between the two rootless containers successfully.

### Communicating between containers and pods

Most users of containers have a decent understanding of how containers communicate with each other and the rest of the world. Usually each container has its own IP address and networking information. They communicate amongst each other using regular TCP/IP means like IP addresses or, in many cases, using DNS names often based on the container name. But pods are a collection of one or more containers, and with that, some uniqueness is inherited.

By definition, all containers in a Podman pod share the same network namespace. This fact means that they will have the same IP address, MAC addresses, and port mappings. You can conveniently communicate between containers in a pod by using localhost.

The above illustration describes a Pod on a bridged network. As depicted, the Pod has two containers “inside” it: a DB and a Web container. Because they share the same network namespace, the DB and Web container can communicate with each other using localhost (127.0.0.1). Furthermore, they are also both addressable by the IP address (and DNS name if applicable) assigned to the Pod itself.

## Rootless tutorial

[Source · containers/podman](https://github.com/containers/podman/blob/main/docs/tutorials/rootless_tutorial.md)

### Basic Setup and Use of Podman in a Rootless environment.

Prior to allowing users without root privileges to run Podman, the administrator must install or build Podman and complete the following configurations.

### Installing Podman

For installing Podman, see the installation instructions.

### Building Podman

For building Podman, see the build instructions.

### Networking configuration

A user-mode networking tool for unprivileged network namespaces must be installed on the machine in order for Podman to run in a rootless environment.

Podman uses pasta (provided by passt) for rootless networking. Pasta fully supports IPv6 and is architecturally secure (runs in a separate process, uses modern Linux mechanisms for isolation etc).

Passt is available on most Linux distributions via their package distribution software such as `yum`, `dnf`, `apt`, `zypper`, etc. under the name `passt`. If the package is not available, you can build and install `passt` from its upstream.

More details about pasta can be found in this blog post and in podman-network(1).

pasta's default situation of not being able to communicate between the container and the host has been fixed in Podman 5.3: see Podman 5.3 changes for improved networking experience with pasta.

### /etc/subuid and /etc/subgid configuration

Rootless Podman requires the user running it to have a range of UIDs listed in the files `/etc/subuid` and `/etc/subgid`. The `shadow-utils` or `newuid` package provides these files on different distributions and they must be installed on the system. Root privileges are required to add or update entries within these files. The following is a summary from the How does rootless Podman work? article by Dan Walsh on opensource.com

For each user that will be allowed to create containers, update `/etc/subuid` and `/etc/subgid` for the user with fields that look like the following. Note that the values for each user must be unique. If there is overlap, there is a potential for a user to use another user's namespace and they could corrupt it.

```
# cat /etc/subuid
johndoe:100000:65536
test:165536:65536
```

The format of this file is `USERNAME:UID:RANGE`

username as listed in `/etc/passwd` or in the output of `getpwent`.

The initial UID allocated for the user.

The size of the range of UIDs allocated for the user.

This means the user `johndoe` is allocated UIDs 100000-165535 as well as their standard UID in the `/etc/passwd` file.

Rather than updating the files directly, the `usermod` program can be used to assign UIDs and GIDs to a user.

```
# usermod --add-subuids 100000-165535 --add-subgids 100000-165535 johndoe
grep johndoe /etc/subuid /etc/subgid
/etc/subuid:johndoe:100000:65536
/etc/subgid:johndoe:100000:65536
```

If you update either `/etc/subuid` or `/etc/subgid`, you need to stop all the running containers owned by the user and kill the pause process that is running on the system for that user. This can be done automatically by running `podman system migrate` as that user.

Starting with shadow-utils 4.9, pluggable data sources for subid ranges can be configured via `/etc/nsswitch.conf`. SSSD provides a plugin (`libsubid_sss.so`) that can retrieve subordinate ID ranges from a central identity server, instead of managing local `/etc/subuid` and `/etc/subgid` files. To enable this, configure `/etc/nsswitch.conf` with `subid: sss`. SSSD 2.6.0 added support for the IPA provider, and SSSD 2.12.0 extended this to the generic LDAP provider.

### Giving access to additional groups

Users can fully map additional groups to a container namespace if those groups subordinated to the user:

```
# usermod --add-subgids 2000-2000 johndoe
grep johndoe /etc/subgid
```

This means the user `johndoe` can "impersonate" the group `2000` inside the container. Note that it is usually not a good idea to subordinate active user ids to other users, because it would allow user impersonation.

`johndoe` can use `--group-add keep-groups` to preserve the additional groups, and `--gidmap="+g102000:@2000"` to map the group `2000` in the host to the group `102000` in the container:

```
$ podman run \
  --rm \
  --group-add keep-groups \
  --gidmap="+g102000:@2000" \
  --volume "$PWD:/data:ro" \
  --workdir /data \
  alpine ls -lisa
```

### Enable unprivileged ping

(It is very unlikely that you will need to do this on a modern distro).

Users running in a non-privileged container may not be able to use the `ping` utility from that container.

If this is required, the administrator must verify that the UID of the user is part of the range in the `/proc/sys/net/ipv4/ping_group_range` file.

To change its value the administrator can use a call similar to: `sysctl -w "net.ipv4.ping_group_range=0 2000000"`.

To make the change persist, the administrator will need to add a file with the `.conf` file extension in `/etc/sysctl.d` that contains `net.ipv4.ping_group_range=0 $MAX_GID`, where `$MAX_GID` is the highest assignable GID of the user running the container.

### User Actions

The majority of the work necessary to run Podman in a rootless environment is on the shoulders of the machine’s administrator.

Once the Administrator has completed the setup on the machine and then the configurations for the user in `/etc/subuid` and `/etc/subgid`, the user can just start using any Podman command that they wish.

### User Configuration Files

The Podman configuration files for root reside in `/usr/share/containers` with overrides in `/etc/containers`. In the rootless environment they reside in `${XDG_CONFIG_HOME}/containers` and are owned by each individual user.

The three main configuration files are containers.conf, storage.conf and registries.conf. The user can modify these files as they wish.

### containers.conf

if they exist, in that order. Each file can override the previous for particular fields.

### storage.conf

For `storage.conf` the order is

In rootless Podman, certain fields in `/etc/containers/storage.conf` are ignored. These fields are:

```
graphroot=""
 container storage graph dir (default: "/var/lib/containers/storage")
 Default directory to store all writable content created by container storage programs.

runroot=""
 container storage run dir (default: "/run/containers/storage")
 Default directory to store all temporary writable content created by container storage programs.
```

### registries

Registry configuration is read in this order

The files in the home directory should be used to configure rootless Podman for personal needs. These files are not created by default. Users can copy the files from `/usr/share/containers` or `/etc/containers` and modify them.

### Authorization files

The default authorization file used by the `podman login` and `podman logout` commands is `${XDG_RUNTIME_DIR}/containers/auth.json`.

### Using volumes

Rootless Podman is not, and will never be, root; it's not a `setuid` binary, and gains no privileges when it runs. Instead, Podman makes use of a user namespace to shift the UIDs and GIDs of a block of users it is given access to on the host (via the `newuidmap` and `newgidmap` executables) and your own user within the containers that Podman creates.

If your container runs with the root user, then `root` in the container is actually your user on the host. UID/GID 1 is the first UID/GID specified in your user's mapping in `/etc/subuid` and `/etc/subgid`, etc. If you mount a directory from the host into a container as a rootless user, and create a file in that directory as root in the container, you'll see it's actually owned by your user on the host.

```
host$ whoami
john

# a folder which is empty
host$ ls /home/john/folder
host$ podman run -it -v /home/john/folder:/container/volume mycontainer /bin/bash

# Now I'm in the container
root@container# whoami
root
root@container# touch /container/volume/test
root@container# ls -l /container/volume
total 0
-rw-r--r-- 1 root root 0 May 20 21:47 test
root@container# exit

# I check again
host$ ls -l /home/john/folder
total 0
-rw-r--r-- 1 john john 0 May 20 21:47 test
```

We do recognize that this doesn't really match how many people intend to use rootless Podman - they want their UID inside and outside the container to match. Thus, we provide the `--userns=keep-id` flag, which ensures that your user is mapped to its own UID and GID inside the container.

It is also helpful to distinguish between running Podman as a rootless user, and a container which is built to run rootless. If the container you're trying to run has a `USER` which is not root, then when mounting volumes you must use `--userns=keep-id`. This is because the container user would not be able to become `root` and access the mounted volumes.

When providing the path of a directory you'd like to bind-mount, the path needs to be provided as an absolute path or a relative path that starts with `.` (a dot), otherwise the string will be interpreted as the name of a named volume.

### Permission denied on a bind-mount source

Inside the user namespace the process setting up the mount is `root`, but `CAP_DAC_OVERRIDE` only bypasses a file's mode when that file's user ID and group ID both have valid mappings in the namespace. That is the rule under "Operation of file-related capabilities" in user_namespaces(7). A directory owned by an unmapped ID is reported with the overflow ID, 65534 by default, and nothing overrides its mode.

`podman unshare ls -ldn` on the parent shows which case you are in: an owner of 65534 there means the ID is not mapped. `--userns=keep-id` does not change this, it changes which UID you are inside the container rather than which host IDs the namespace maps.

This is the file side of the warning above about subordinating active user ids: a range that covers UIDs real accounts use gives that user the override on their files in any namespace they create, which is why default ranges start at 100000.

### More information

If you are still experiencing problems running Podman in a rootless environment, please refer to the Shortcomings of Rootless Podman page which lists known issues and solutions to known issues in this environment.

## Podman systemd.unit.5

[Source · containers/podman](https://github.com/containers/podman/blob/main/docs/source/markdown/podman-systemd.unit.5.md)

### NAME

podman-systemd.unit - systemd units using Podman Quadlet

### SYNOPSIS

name*.artifact, *name*.build, *name*.container, *name*.image, *name*.kube, *name*.network, *name*.pod, *name*.volume

`.build` — Builds a container image from a Containerfile. See podman-build.unit(5).

`.container` — Defines and manages a single container. See podman-container.unit(5).

`.image` — Pulls and caches a container image. See podman-image.unit(5).

`.kube` — Deploys containers from Kubernetes YAML using podman-kube.unit(5).

`.network` — Creates a Podman network for containers and pods. See podman-network.unit(5).

`.pod` — Creates a Podman pod that containers can join. See podman-pod.unit(5).

`.volume` — Ensures a named Podman volume exists. See podman-volume.unit(5).

### Podman rootless unit search path

/etc/containers/systemd/users/${UID}

/usr/share/containers/systemd/users/${UID}

### Using symbolic links

Quadlet supports using symbolic links for the base of the search paths and inside them.

### DESCRIPTION

Podman supports building and starting containers (and creating volumes) via systemd by using a systemd generator. These files are read during boot (and when `systemctl daemon-reload` is run) and generate corresponding regular systemd service unit files. Both system and user systemd units are supported. All options and tables available in standard systemd unit files are supported. For example, options defined in the [Service] table and [Install] tables pass directly to systemd and are handled by it. See systemd.unit(5) man page for more information.

The Podman generator reads the search paths above and reads files with the extensions `.container`, `.volume`, `.network`, `.build`, `.pod`, `.kube`, and `.artifact`, and for each file generates a similarly named `.service` file. Be aware that existing vendor services (i.e., in `/usr/`) are replaced if they have the same name. The generated unit files can be started and managed with `systemctl` like any other systemd service. `systemctl {--user} list-unit-files` lists existing unit files on the system. To list unit files of a user who has `/sbin/nologin` as a login shell, run `sudo systemctl --machine username@ --user list-unit-files`.

The Podman files use the same format as regular systemd unit files. Each file type has a custom section (for example, `[Container]`) that is handled by Podman, and all other sections are passed on untouched, allowing the use of any normal systemd configuration options like dependencies or cgroup limits.

The source files also support drop-ins in the same way systemd does. For a given source file (`foo.container`), the corresponding `.d` directory (`foo.container.d`) will be scanned for files with a `.conf` extension, which are then merged into the base file in alphabetical order. Top-level type drop-ins (`container.d`) will also be included. If the unit contains dashes ("-") in the name (`foo-bar-baz.container`), then the drop-in directories generated by truncating the name after the dash are searched as well (`foo-.container.d` and `foo-bar-.container.d`). Drop-in files with the same name further down the hierarchy override those further up (`foo-bar-baz.container.d/10-override.conf` overrides `foo-bar-.container.d/10-override.conf`, which overrides `foo-.service.d/10-override.conf`, which overrides `container.d/10-override.conf`). The format of these drop-in files is the same as the base file. This is useful to alter or add configuration settings for a unit, without having to modify unit files.

Note that Quadlet units do not support running as a non-root user by defining the User, Group, or DynamicUser systemd options. If you want to run a rootless Quadlet, you will need to create the user and add the unit file to one of the above rootless unit search paths.

When a Quadlet unit starts, Podman may need to pull or build container images, which can take significantly longer than systemd's default 90-second service startup limit. If this causes the unit to fail, you can either pre-pull the required images or increase the service's startup timeout using the *TimeoutStartSec* option. Keep in mind, however, that for units that specify `Type=oneshot`, the startup timeout is disabled by default (set to infinity), so *TimeoutStartSec* must be explicitly configured if a timeout is desired. For further details on *TimeoutStartSec*, see `systemd.service(5)`.

Adding the following snippet to a Quadlet file extends the startup timeout to 15 minutes.

```
[Service]
TimeoutStartSec=900
```

Quadlet requires the use of cgroup v2. Use `podman info --format ` to check on the system.

### Service Type

By default, the `Type` field of the `Service` section of the Quadlet file does not need to be set. Quadlet will set it to `notify` for `.container` and `.kube` files, `forking` for `.pod` files, and `oneshot` for `.volume`, `.network`, `.build`, `.image`, and `.artifact` files.

However, `Type` may be explicitly set to `oneshot` for `.container` and `.kube` files when no containers are expected to run once `podman` exits.

When setting `Type=oneshot`, it is recommended to also set `RemainAfterExit=yes` to prevent the service state from becoming `inactive (dead)`. However, when activating a service via a timer unit, having `RemainAfterExit=yes` leaves the job in a "started" state which prevents subsequent activations by the timer.

`.container` file with an image that exits after its entrypoint has finished

`.kube` file pointing to a Kubernetes YAML file that does not define any containers. E.g. PVCs only

### Enabling unit files

The services created by Podman are considered transient by systemd, which means they don't have the same persistence rules as regular units. In particular, it is not possible to `systemctl enable` them in order for them to become automatically enabled on the next boot.

To compensate for this, the generator manually applies the `[Install]` section of the container definition unit files during generation, in the same way `systemctl enable` does when run later.

For example, to start a container on boot, add something like this to the file:

```
[Install]
WantedBy=default.target
```

Currently, only the `Alias`, `WantedBy`, `RequiredBy`, and `UpheldBy` keys are supported.

### Template files

Systemd supports a concept of template files. They are units with names of the form "basename@instancename.service" when they are running, but that can be instantiated multiple times from a single "basename@.service" file. The individual instances can also be different by using drop-in files with the full instance name.

Quadlets support these in two ways. First of all, a quadlet unit with a template form will generate a systemd service with a template form, and the template systemd service can be used as a regular template. For example, "foo@.container" will generate "foo@.service" and you can then "systemctl start foo@bar.service".

Secondly, an instance-specific drop-in directory such as `foo@instance.container.d/` creates an instance from `foo@.container`, without requiring a `foo@instance.container` file or symlink. You can also create an instance explicitly with a file or a symlink like `foo@instance.container`. When generating this instance, Quadlet will read drop-in files both from the instanced directory (foo@instance.container.d) and the template directory (foo@.container.d). This allows customization of individual instances.

An empty instance drop-in directory also creates an instance from the matching template. The instance inherits the template's settings and template drop-ins, including `[Install]` settings, so it can receive startup symlinks even without instance-specific overrides.

The template and its instance drop-ins may be in different Quadlet search directories. An explicit instance file or symlink takes precedence over creating an instance from a drop-in directory. Without an explicit instance, relative paths are resolved relative to the template file. A drop-in directory without a matching template does not create a unit. This also applies to other Quadlet types, such as `net@abc.network.d/` with `net@.network`.

Instanced template files (like `foo@bar.container`) can be enabled just like non-templated ones. However, templated ones (`foo@.container`) are different, because they need to be instantiated. If the `[Install]` section contains a `DefaultInstance=` key, then that instance will be enabled, but if not, nothing will happen and the options will only be used as the default for units that are instantiated using drop-in directories, files, or symlinks.

An example template file `sleep@.container` might look like this:

```
[Unit]
Description=A templated sleepy container

[Container]
Image=quay.io/fedora/fedora
Exec=sleep %i

[Service]
# Restart service when sleep finishes
Restart=always

[Install]
WantedBy=multi-user.target
DefaultInstance=100
```

If this is installed, then on boot there will be a `sleep@100.service` running that sleeps for 100 seconds. You can then do something like `systemctl start sleep@50.service` to start another instance that sleeps 50 seconds, or alternatively another service can start it via a dependency like `Wants=sleep@50.service`.

To create a 10 second sleep instance using another image, create a drop-in file like `sleep@10.container.d/10-image.conf`. No `sleep@10.container` file or symlink is required. This instance also starts at boot because it inherits the template's `[Install]` settings:

```
[Container]
Image=quay.io/centos/centos
```

### Referencing other template Quadlets

It often occurs that you may want to reference another template Quadlet from your Quadlet. For example, you may want each instance of `foo@.container` to mount a distinct volume. In this case you can create a template Quadlet `foo-data@.volume` (the name is arbitrary) and reference it in `foo@.container`:

```
[Volume]
# Optional: without an explicit VolumeName, Quadlet auto-generates one with a
# "systemd-" prefix (e.g. systemd-foo-data-%i for foo-data@.volume).
# This does not affect how you reference this Quadlet from other Quadlets.
VolumeName=my-name-%i
```

A Quadlet can also select an explicit instance. For example, a single container can mount two volumes created from the `foo-data@.volume` template above:

```ini
[Container]
Volume=foo-data@config.volume:/config
Volume=foo-data@logs.volume:/logs
```

Quadlet first looks for `foo-data@config.volume`. If it is absent, Quadlet uses `foo-data@.volume`, requires `foo-data-volume@config.service`, and mounts `my-name-config`. If neither the instance nor the template exists, Quadlet reports an error. The same lookup applies to other Quadlet resource references and to unit dependencies such as `After=foo-data@config.volume`.

In an explicit instance reference from a service whose name is known during generation, `%N` expands to its generated service name without `.service`. For example, `foo-data@%N-config.volume` in `app.container` selects `foo-data@app-config.volume`. A custom `ServiceName=` for the resource template must end in `@`.

In the resource name, Quadlet resolves `%i`, `%p`, and `%N` using the service that creates the resource. Quadlet preserves `%%` so that systemd expands it to a literal `%` in the consuming service.

### Relative paths

In order to support systemd specifiers, Quadlet does not resolve relative paths that start with `%`. To resolve such a path, prepend it with `./`.

For example, instead of `EnvironmentFile=%n/env` use `EnvironmentFile=./%n/env`

### Debugging unit files

After placing the unit file in one of the unit search paths (mentioned above), you can start it with `systemctl start {--user}`. If it fails with "Failed to start example.service: Unit example.service not found.", then it is possible that you used incorrect syntax or you used an option from a newer version of Podman Quadlet and the generator failed to create a service file.

View the generated files and/or error messages with:

```
/usr/lib/systemd/system-generators/podman-system-generator {--user} --dryrun
```

Alternatively, show only the errors with:

```
systemd-analyze {--user} --generators=true verify example.service
```

That command also performs additional checks on the generated service unit. For details, see systemd-analyze(1) man page.

### Debugging a limited set of unit files

This will instruct Quadlet to look for units in this directory instead of the common ones and by that limit the output to only the units you are debugging.

### Implicit network dependencies

Quadlet will add dependencies on `network-online.target` (as root) or `podman-user-wait-network-online.service` (as user) by adding `After=` and `Wants=` properties to the unit. This is to ensure that the network is reachable if an image needs to be pulled and by the time the container is started.

The special case `podman-user-wait-network-online.service` unit is needed as user because user units are unable to wait for system (root) units so `network-online.target` doesn't do anything there and is instead ignored. As this caused a significant amount of issues we decided to work around this with our own special purpose unit that simply checks if the `network-online.target` unit is active with `systemctl is-active network-online.target`.

This behavior can be disabled by adding `DefaultDependencies=false` in the `Quadlet` section. Note, the _systemd_ `[Unit]` section has an option with the same name but a different meaning.

### Dependency between Quadlet units

Quadlet will automatically translate dependencies, specified in the keys `Wants`, `Requires`, `Requisite`, `BindsTo`, `PartOf`, `Upholds`, `Conflicts`, `Before` and `After` of the `[Unit]` section, between different Quadlet units.

For example the `fedora.container` unit below specifies a dependency on the `basic.container` unit.

### Setting resource names

Quadlet units allow setting the names of the created resources (e.g. `VolumeName` for `.volume` units or `PodName` for `.pod` units).

For the specifiers supported in explicit instance references, see Referencing other template Quadlets. When both units use the same instance, `%i` has the same value in both services. In other references, service-specific specifiers may expand differently in each service.

Container units are named with a `.container` extension and contain a `[Container]` section describing the container that is run as a service. The resulting service file contains a line like `ExecStart=podman run … image-name`, and most of the keys in this section control the command-line options passed to Podman. However, some options also affect the details of how systemd is set up to run and interact with the container.

By default, the Podman container has the same name as the unit, but with a `systemd-` prefix, i.e. a `$name.container` file creates a `$name.service` unit and a `systemd-$name` Podman container. The `ContainerName` option allows for overriding this default name with a user-provided one.

There is only one required key, `Image`, which defines the container image the service runs.

Add these capabilities, in addition to the default Podman capability set, to the container.

This is a space separated list of capabilities. This key can be listed multiple times.

Adds a device node from the host into the container. The format of this is `HOST-DEVICE:CONTAINER-DEVICE`, where `HOST-DEVICE` is the path of the device node on the host, `CONTAINER-DEVICE` is the path of the device node in the container, and `PERMISSIONS` is a list of permissions combining 'r' for read, 'w' for write, and 'm' for mknod(2). The `-` prefix tells Quadlet to add the device only if it exists on the host.

This key can be listed multiple times.

Add host-to-IP mapping to /etc/hosts. The format is `hostname:ip`.

Equivalent to the Podman `--add-host` option. This key can be listed multiple times.

Set one or more OCI annotations on the container. The format is a list of `key=value` items, similar to `Environment`.

Sets the apparmor confinement profile for the container. A value of `unconfined` turns off apparmor confinement.

`registry`: Requires a fully-qualified image reference (e.g., quay.io/podman/stable:latest) to be used to create the container. This enforcement is necessary to know which image to actually check and pull. If an image ID was used, Podman does not know which image to check/pull anymore.

`local`: Tells Podman to compare the image a container is using to the image with its raw name in local storage. If an image is updated locally, Podman simply restarts the systemd unit executing the container.

The cgroups mode of the Podman container. Equivalent to the Podman `--cgroups` option.

By default, the cgroups mode of the container created by Quadlet is `split`, which differs from the default (`enabled`) used by the Podman CLI.

If the container joins a pod (i.e. `Pod=` is specified), you may want to change this to `no-conmon` or `enabled` so that pod level cgroup resource limits can take effect.

The (optional) name of the Podman container. If this is not specified, the default value of `systemd-%N` is used, which is the same as the service name but with a `systemd-` prefix to avoid conflicts with user-managed containers.

Load the specified containers.conf(5) module. Equivalent to the Podman `--module` option.

Set network-scoped DNS resolver/nameserver for containers in this network.

Set custom DNS options.

Set custom DNS search domains. Use DNSSearch=. to remove the search domain.

Drop these capabilities from the default podman capability set, or `all` to drop all capabilities.

Override the default ENTRYPOINT from the image. Equivalent to the Podman `--entrypoint` option. Specify multi option commands in the form of a JSON string.

Set an environment variable in the container. This uses the same format as services in systemd and can be listed multiple times.

Use a line-delimited file to set environment variables in the container. The path may be absolute or relative to the location of the unit file. This key may be used multiple times, and the order persists when passed to `podman run`.

Use the host environment inside of the container.

Additional arguments for the container; this has exactly the same effect as passing more arguments after a `podman run ` invocation.

The format is the same as for systemd command lines, However, unlike the usage scenario for similarly-named systemd `ExecStart=` verb which operates on the ambient root filesystem, it is very common for container images to have their own `ENTRYPOINT` or `CMD` metadata which this interacts with.

The default expectation for many images is that the image will include an `ENTRYPOINT` with a default binary, and this field will add arguments to that entrypoint.

Another way to describe this is that it works the same way as the args field in a Kubernetes pod.

## Podman volume create.1

[Source · containers/podman](https://github.com/containers/podman/blob/main/docs/source/markdown/podman-volume-create.1.md)

### NAME

podman-volume-create - Create a new volume

### SYNOPSIS

podman volume create [*options*] [*name*]

### DESCRIPTION

Creates an empty volume and prepares it to be used by containers. The volume can be created with a specific name, if a name is not given a random name is generated. You can add metadata to the volume by using the --label flag and driver options can be set using the --opt flag.

Specify the volume driver name (default local). There are two drivers supported by Podman itself: local and image.

The local driver uses a directory on disk as the backend by default, but can also use the mount(8) command to mount a filesystem as the volume if --opt is specified.

The image driver uses an image as the backing store for the volume. An overlay filesystem is created, which allows changes to the volume to be committed as a new layer on top of the image.

Using a value other than local or image, Podman attempts to create the volume using a volume plugin with the given name. Such plugins must be defined in the volume_plugins section of the containers.conf(5) configuration file.

Set the GID that the volume will be created as. Differently than `--opt o=gid=*gid*`, the specified value is not passed to the mount operation. The specified GID will own the volume's mount point directory and affects the volume chown operation.

### --ignore

Don't fail if the named volume already exists, instead just print the name. Note that the new options are not applied to the existing volume.

Set metadata for the volume (e.g., `--label mykey=value`). Can be used multiple times. These labels can be viewed in `podman volume inspect` or `podman volume ls`.

Set driver specific options. For the default driver, local, this allows a volume to be configured to mount a filesystem on the host.

For the `local` driver the following options are supported: `type`, `device`, `o`, and `[no]copy`.

The `type` option sets the type of the filesystem to be mounted, and is equivalent to the `-t` flag to mount(8).

The `device` option sets the device to be mounted, and is equivalent to the `device` argument to mount(8).

The `copy` option enables copying files from the container image path where the mount is created to the newly created volume on the first run. `copy` is the default.

The `o` option supports `uid` and `gid` options to set the UID and GID of the created volume that are not normally supported by mount(8).

The `o` option supports the `size` option to set the maximum size of the created volume, the `inodes` option to set the maximum number of inodes for the volume, and `noquota` to completely disable quota support even for tracking of disk usage. The `size` option is supported on the "tmpfs" and "xfs[note]" file systems. The `inodes` option is supported on the "xfs[note]" file systems. Note: xfs filesystems must be mounted with the `prjquota` flag described in the xfs_quota(8) man page. Podman will throw an error if they're not.

The `o` option supports using volume options other than the UID/GID options with the local driver and requires root privileges.

The `o` option supports the `timeout` option which allows users to set a driver specific timeout in seconds before volume creation fails. For example, --opt=o=timeout=10 sets a driver timeout of 10 seconds.

For the image driver, the only supported option is `image`, which specifies the image the volume is based on. This option is mandatory when using the image driver.

When not using the local and image drivers, the given options are passed directly to the volume plugin. In this case, supported options are dictated by the plugin in question, not Podman.

Set the UID that the volume will be created as. Differently than `--opt o=uid=*uid*`, the specified value is not passed to the mount operation. The specified UID will own the volume's mount point directory and affects the volume chown operation.

### QUOTAS

`podman volume create` uses `XFS project quota controls` for controlling the size and the number of inodes of builtin volumes. The directory used to store the volumes must be an `XFS` file system and be mounted with the `pquota` option.

Example /etc/fstab entry:

```
/dev/podman/podman-var /var xfs defaults,x-systemd.device-timeout=0,pquota 1 2
```

Podman generates project IDs for each builtin volume, but these project IDs need to be unique for the XFS file system. These project IDs by default are generated randomly, with a potential for overlap with other quotas on the same file system.

The xfs_quota tool can be used to assign a project ID to the storage driver directory, e.g.:

```
echo 100000:/var/lib/containers/storage/overlay >> /etc/projects
echo 200000:/var/lib/containers/storage/volumes >> /etc/projects
echo storage:100000 >> /etc/projid
echo volumes:200000 >> /etc/projid
xfs_quota -x -c 'project -s storage volumes' /<xfs mount point>
```

### EXAMPLES

Create empty named volume.

```
$ podman volume create myvol
```

Create empty named volume with specified label.

```
$ podman volume create --label foo=bar myvol
```

Create tmpfs named volume with specified size and mount options.

```
# podman volume create --opt device=tmpfs --opt type=tmpfs --opt o=size=2M,nodev,noexec myvol
```

Create tmpfs named volume testvol with specified options.

```
# podman volume create --opt device=tmpfs --opt type=tmpfs --opt o=uid=1000,gid=1000 testvol
```

Create volume overriding the owner UID and GID.

```
# podman volume create --uid 1000 --gid 1000 myvol
```

Create image named volume using the specified local image in containers/storage.

```
# podman volume create --driver image --opt image=fedora:latest fedoraVol
```

### MOUNT EXAMPLES

`podman volume create` allows the `type`, `device`, and `o` options to be passed to `mount(8)` when using the `local` driver.

### s3fs-fuse

s3fs-fuse or just `s3fs`, is a fuse filesystem that allows s3 prefixes to be mounted as filesystem mounts.

The volume can then be mounted in a container with

Please see the available options on their wiki.

### Using with other container users

If the mount is accessed by a different user inside the container, a "Permission denied" error will be raised.

In FUSE-land, mounts are protected for the user who mounted them; specify the `allow_other` mount option if other users need access. &gt; Note: This will remove the normal fuse security measures on the mount point, after which, the normal filesystem permissions will have to protect it

### The Prefix must exist

`s3fs` will fail to mount if the prefix does not exist in the bucket.

Create a s3-directory by putting an empty object at the desired `prefix/` key

If performance is the priority, please check out the more performant goofys.

FUSE filesystems exist for Google Cloud Storage and Azure Blob Storage

### SEE ALSO

podman(1), containers.conf(5), podman-volume(1), mount(8), xfs_quota(8), xfs_quota(8), projects(5), projid(5)

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- containers/podman contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
