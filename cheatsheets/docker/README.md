# Docker Cheat Sheet

Build an image, publish a loopback port and inspect a running web container.

## Docker commands

Use Docker Engine and Compose v2. Examples use nginx:alpine, a local Dockerfile, compose.yaml and a service named web. Check the selected daemon before making changes.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://docs.docker.com/reference/cli/docker/) · 46 commands

### Engine and images

**Check** · Compare client and server API versions.

```bash
docker version
```

**Check** · Identify the active daemon.

```bash
docker context ls
```

**Check** · Inspect storage, architecture and runtime.

```bash
docker info
```

**Check** · Locate space used by layers, volumes and cache.

```bash
docker system df -v
```

**Change** · Download the example image.

```bash
docker pull nginx:alpine
```

**Check** · Record immutable image identifiers.

```bash
docker image ls --digests
```

**Check** · Check entrypoint, ports and labels.

```bash
docker image inspect nginx:alpine
```

**Check** · Review layer sizes and build history.

```bash
docker history nginx:alpine
```

**Change** · Build with a refreshed base image.

```bash
docker build --pull -t demo/web:1 .
```

**Change** · Load a single target architecture locally.

```bash
docker buildx build --platform linux/amd64 --load -t demo/web:amd64 .
```

**Change** · Assign a registry-qualified tag.

```bash
docker tag demo/web:1 registry.example.com/team/web:1
```

**Change** · Authenticate interactively using a credential helper.

```bash
docker login registry.example.com
```

**Change** · Publish the tagged image.

```bash
docker push registry.example.com/team/web:1
```

**Change** · Export an image with its layers.

```bash
docker save -o web.tar demo/web:1
```

**Change** · Import a trusted image archive.

```bash
docker load -i web.tar
```

### Run and diagnose

**Change** · Expose HTTP on loopback only.

```bash
docker run -d --name web -p 127.0.0.1:8080:80 nginx:alpine
```

**Check** · Include stopped containers.

```bash
docker ps -a --filter name=web
```

**Check** · Check the bound host port.

```bash
docker port web
```

**Check** · Inspect recent startup messages.

```bash
docker logs --tail 100 --timestamps web
```

**Check** · Follow new output until Ctrl+C.

```bash
docker logs -f --since 5m web
```

**Check** · Read the most recent exit code.

```bash
docker inspect -f '{{.State.ExitCode}}' web
```

**Check** · Sample resource consumption.

```bash
docker stats --no-stream web
```

**Check** · List running processes.

```bash
docker top web
```

**Check** · Test the configuration inside the running container.

```bash
docker exec web nginx -t
```

**Change** · Copy configuration to a local file.

```bash
docker cp web:/etc/nginx/nginx.conf ./nginx-copy.conf
```

**Check** · Identify changes to the writable layer.

```bash
docker diff web
```

**Check** · Watch lifecycle events until interrupted.

```bash
docker events --filter container=web
```

**Change** · Restart the existing container with its current configuration.

```bash
docker restart web
```

**Change** · Allow a graceful shutdown before forced termination.

```bash
docker stop -t 20 web
```

**Change** · Restart a stopped container.

```bash
docker start web
```

**Remove** · Remove a stopped container and its writable layer.

```bash
docker rm web
```

### Storage and networking

**Change** · Create a user-defined network.

```bash
docker network create appnet
```

**Change** · Attach an existing container.

```bash
docker network connect appnet web
```

**Check** · Check members and address allocation.

```bash
docker network inspect appnet
```

**Change** · Create a named volume.

```bash
docker volume create site-data
```

**Check** · Inspect the driver and mount metadata.

```bash
docker volume inspect site-data
```

**Change** · Read volume contents from a disposable container.

```bash
docker run --rm -v site-data:/data:ro alpine ls -la /data
```

**Remove** · Delete an unused volume only after confirming its contents are disposable.

```bash
docker volume rm site-data
```

### Compose lifecycle

**Check** · Validate the resolved project without printing secrets.

```bash
docker compose config --quiet
```

**Check** · List resolved service names.

```bash
docker compose config --services
```

**Change** · Rebuild and start the stack.

```bash
docker compose up -d --build
```

**Check** · Check service state and health.

```bash
docker compose ps -a
```

**Check** · Read one service log.

```bash
docker compose logs --tail 80 web
```

**Check** · Query a running service without a TTY.

```bash
docker compose exec -T web nginx -v
```

**Change** · Stop services while retaining containers.

```bash
docker compose stop
```

**Remove** · Remove project containers and default networks. Named volumes remain by default.

```bash
docker compose down
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `FROM` | Base image |
| `RUN` | Build-time shell command |
| `EXPOSE` | Documentation of the container port |
| `-p` | Publish a host port |

## Before you start

Docker Engine or Docker Desktop with Linux containers, plus curl. Use an empty directory as the build context.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `Dockerfile`

```dockerfile
FROM nginx:alpine
RUN printf '%s\n' 'CheatNotes release 1' > /usr/share/nginx/html/index.html
EXPOSE 80
```

## Build and serve

```bash
docker build -t notes-web:1 .
docker run -d --name notes-web -p 127.0.0.1:8080:80 notes-web:1
curl -fsS http://127.0.0.1:8080/
```

Look for `CheatNotes release 1`. The address before the first colon limits the published port to this host. The process listens on 80 inside the container.

## Inspect and release resources

```bash
docker port notes-web
docker logs --tail 10 notes-web
docker inspect --format '{{.State.Status}}' notes-web
docker stop notes-web
docker rm notes-web
```

The access log should include your GET request. Removing the stopped container leaves the tagged image available for another run.

## Troubleshooting

**Address in use** — Choose a different host port such as 8081. Keep the final 80 unchanged.

**Old response** — Rebuilding a tag does not replace a running container. Create a fresh container from the new build. Pin the base digest for repeatable releases.

## Further reading

[Docker documentation](https://docs.docker.com/reference/dockerfile/)


## Practice lab

### A tiny edit triggers a long build

Build twice with identical inputs, then change just an application file. Inspect which layer first misses cache. Copy dependency manifests before application code and keep unrelated files outside the build context. Compare timings across equivalent warm builds.

## Docker reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Optimize

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/build/cache/optimize.md)

When building with Docker, a layer is reused from the build cache if the instruction and the files it depends on hasn't changed since it was previously built. Reusing layers from the cache speeds up the build process because Docker doesn't have to rebuild the layer again.

Order your layers: Putting the commands in your Dockerfile into a logical order can help you avoid unnecessary cache invalidation.

Keep the context small: The context is the set of files and directories that are sent to the builder to process a build instruction. Keeping the context as small as possible reduces the amount of data that needs to be sent to the builder, and reduces the likelihood of cache invalidation.

Use bind mounts: Bind mounts let you mount a file or directory from the host machine into the build container. Using bind mounts can help you avoid unnecessary layers in the image, which can slow down the build process.

Use cache mounts: Cache mounts let you specify a persistent package cache to be used during builds. The persistent cache helps speed up build steps, especially steps that involve installing packages using a package manager. Having a persistent cache for packages means that even if you rebuild a layer, you only download new or changed packages.

Use an external cache: An external cache lets you store build cache at a remote location. The external cache image can be shared between multiple builds, and across different environments.

### Order your layers

Putting the commands in your Dockerfile into a logical order is a great place to start. Because a change causes a rebuild for steps that follow, try to make expensive steps appear near the beginning of the Dockerfile. Steps that change often should appear near the end of the Dockerfile, to avoid triggering rebuilds of layers that haven't changed.

Consider the following example. A Dockerfile snippet that runs a JavaScript build from the source files in the current directory:

```dockerfile
# syntax=docker/dockerfile:1
FROM node
WORKDIR /app
COPY . .          # Copy over all files in the current directory
RUN npm install   # Install dependencies
RUN npm build     # Run build
```

This Dockerfile is rather inefficient. Updating any file causes a reinstall of all dependencies every time you build the Docker image even if the dependencies didn't change since last time.

Instead, the `COPY` command can be split in two. First, copy over the package management files (in this case, `package.json` and `yarn.lock`). Then, install the dependencies. Finally, copy over the project source code, which is subject to frequent change.

```dockerfile
# syntax=docker/dockerfile:1
FROM node
WORKDIR /app
COPY package.json yarn.lock .    # Copy package management files
RUN npm install                  # Install dependencies
COPY . .                         # Copy over project files
RUN npm build                    # Run build
```

By installing dependencies in earlier layers of the Dockerfile, there is no need to rebuild those layers when a project file has changed.

### Keep the context small

The easiest way to make sure your context doesn't include unnecessary files is to create a `.dockerignore` file in the root of your build context. The `.dockerignore` file works similarly to `.gitignore` files, and lets you exclude files and directories from the build context.

Ignore-rules specified in the `.dockerignore` file apply to the entire build context, including subdirectories. This means it's a rather coarse-grained mechanism, but it's a good way to exclude files and directories that you know you don't need in the build context, such as temporary files, log files, and build artifacts.

### Use bind mounts

You might be familiar with bind mounts for when you run containers with `docker run` or Docker Compose. Bind mounts let you mount a file or directory from the host machine into a container.

To use bind mounts in a build, you can use the `--mount` flag with the `RUN` instruction in your Dockerfile:

```dockerfile
FROM golang:latest
WORKDIR /build
RUN --mount=type=bind,target=. go build -o /app/hello
```

In this example, the current directory is mounted into the build container at `/build` before the `go build` command gets executed. The build output is written to `/app/hello`, which is outside the mount point. This distinction is important: the build output must be written outside the bind mount target, since the mount is read-only by default. The source code is available in the build container for the duration of that `RUN` instruction. When the instruction is done executing, the mounted files are not persisted in the final image, or in the build cache. Only the output of the `go build` command remains.

The `COPY` and `ADD` instructions in a Dockerfile lets you copy files from the build context into the build container. Using bind mounts is beneficial for build cache optimization because you're not adding unnecessary layers to the cache. If you have build context that's on the larger side, and it's only used to generate an artifact, you're better off using bind mounts to temporarily mount the source code required to generate the artifact into the build. If you use `COPY` to add the files to the build container, BuildKit will include all of those files in the cache, even if the files aren't used in the final image.

## Network

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/engine/network/_index.md)

Container networking refers to the ability for containers to connect to and communicate with each other, and with non-Docker network services.

Containers have networking enabled by default, and they can make outgoing connections. A container has no information about what kind of network it's attached to, or whether its network peers are also Docker containers. A container only sees a network interface with an IP address, a gateway, a routing table, DNS services, and other networking details.

When Docker Engine on Linux starts for the first time, it has a single built-in network called the "default bridge" network. When you run a container without the `--network` option, it is connected to the default bridge.

Containers attached to the default bridge have access to network services outside the Docker host. They use "masquerading" which means, if the Docker host has Internet access, no additional configuration is needed for the container to have Internet access.

### User-defined networks

With the default configuration, containers attached to the default bridge network have unrestricted network access to each other using container IP addresses. They cannot refer to each other by name.

It can be useful to separate groups of containers that should have full access to each other, but restricted access to containers in other groups.

You can create custom, user-defined networks, and connect groups of containers to the same network. Once connected to a user-defined network, containers can communicate with each other using container IP addresses or container names.

### Drivers

Native Windows containers have a different set of drivers, see Windows container network drivers.

### Connecting to multiple networks

Connecting a container to a network can be compared to connecting an Ethernet cable to a physical host. Just as a host can be connected to multiple Ethernet networks, a container can be connected to multiple Docker networks.

For example, a frontend container may be connected to a bridge network with external access, and a `--internal` network to communicate with containers running backend services that do not need external network access.

A container may also be connected to different types of network. For example, an `ipvlan` network to provide internet access, and a `bridge` network for access to local services.

Containers can also share networking stacks, see Container networks.

When sending packets, if the destination is an address in a directly connected network, packets are sent to that network. Otherwise, packets are sent to a default gateway for routing to their destination. In the example above, the `ipvlan` network's gateway must be the default gateway.

The default gateway is selected by Docker, and may change whenever a container's network connections change. To make Docker choose a specific default gateway when creating the container or connecting a new network, set a gateway priority. See option `gw-priority` for the `docker run` and `docker network connect` commands.

The default `gw-priority` is `0` and the gateway in the network with the highest priority is the default gateway. So, when a network should always be the default gateway, it is enough to set its `gw-priority` to `1`.

```console
$ docker run --network name=gwnet,gw-priority=1 --network anet1 --name myctr myimage
$ docker network connect anet2 myctr
```

### Published ports

When you create or run a container using `docker create` or `docker run`, all ports of containers on bridge networks are accessible from the Docker host and other containers connected to the same network. Ports are not accessible from outside the host or, with the default configuration, from containers in other networks.

Use the `--publish` or `-p` flag to make a port available outside the host, and to containers in other bridge networks.

### IP address and hostname

When creating a network, IPv4 address allocation is enabled by default, it can be disabled using `--ipv4=false`. IPv6 address allocation can be enabled using `--ipv6`.

```console
$ docker network create --ipv6 --ipv4=false v6net
```

By default, the container gets an IP address for every Docker network it attaches to. A container receives an IP address out of the IP subnet of the network. The Docker daemon performs dynamic subnetting and IP address allocation for containers. Each network also has a default subnet mask and gateway.

You can connect a running container to multiple networks, either by passing the `--network` flag multiple times when creating the container, or using the `docker network connect` command for already running containers. In both cases, you can use the `--ip` or `--ip6` flags to specify the container's IP address on that particular network.

In the same way, a container's hostname defaults to be the container's ID in Docker. You can override the hostname using `--hostname`. When connecting to an existing network using `docker network connect`, you can use the `--alias` flag to specify an additional network alias for the container on that network.

### Subnet allocation

Docker networks can use either explicitly configured subnets or automatically allocated ones from default pools.

### Explicit subnet configuration

You can specify exact subnets when creating a network:

```console
$ docker network create --ipv6 --subnet 192.0.2.0/24 --subnet 2001:db8::/64 mynet
```

### Automatic subnet allocation

When no `--subnet` option is provided, Docker automatically selects a subnet from predefined "default address pools". These pools can be configured in `/etc/docker/daemon.json`. Docker's built-in default is equivalent to:

```json
{
  "default-address-pools": [
    { "base": "172.17.0.0/16", "size": 16 },
    { "base": "172.18.0.0/16", "size": 16 },
    { "base": "172.19.0.0/16", "size": 16 },
    { "base": "172.20.0.0/14", "size": 16 },
    { "base": "172.24.0.0/14", "size": 16 },
    { "base": "172.28.0.0/14", "size": 16 },
    { "base": "192.168.0.0/16", "size": 20 }
  ]
}
```

## Gettingstarted

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/compose/gettingstarted.md)

Using the Flask framework, the application features a hit counter in Redis, providing a practical example of how Docker Compose can be applied in web development scenarios. The concepts demonstrated here should be understandable even if you're not familiar with Python.

### Prerequisites

Installed the latest version of Docker Compose

A basic understanding of Docker concepts and how Docker works

Create a directory for the project:

```console
   $ mkdir compose-demo
   $ cd compose-demo
```

Create `app.py` in your project directory and add the following:

```python
   import os
   import redis
   from flask import Flask

   app = Flask(__name__)
   cache = redis.Redis(
       host=os.getenv("REDIS_HOST", "redis"),
       port=int(os.getenv("REDIS_PORT", "6379")),
   )

   @app.route("/")
   def hello():
       count = cache.incr("hits")
       return f"Hello from Docker! I have been seen {count} time(s).\n"
```

The app reads its Redis connection details from environment variables, with sensible defaults so it works out of the box.

Create `requirements.txt` in your project directory and add the following:

```text
   flask
   redis
```

Make sure the file is named `Dockerfile` with no extension. Some editors add `.txt` &gt; automatically, which causes the build to fail.

Create a `.env` file to hold configuration values:

```text
   APP_PORT=8000
   REDIS_HOST=redis
   REDIS_PORT=6379
```

Change values across environments without editing YAML

Avoid committing secrets to version control

Reuse values across multiple services

Create a `.dockerignore` file to keep unnecessary files out of your build context:

```text
   .env
   *.pyc
   __pycache__
   redis-data
```

Docker sends everything in your project directory to the daemon when it builds an image. Without `.dockerignore`, that includes your `.env` file (which may contain secrets) and any cached Python bytecode. Excluding them keeps builds fast and avoids accidentally baking sensitive values into an image layer.

Compose simplifies the control of your entire application stack, making it easy to manage services, networks, and volumes in a single YAML configuration file.

Create `compose.yaml` in your project directory and paste the following:

```yaml
   services:
     web:
       build: .
       ports:
         - "${APP_PORT}:5000"
       environment:
         - REDIS_HOST=${REDIS_HOST}
         - REDIS_PORT=${REDIS_PORT}

     redis:
       image: redis:alpine
```

The `web` service uses an image that's built from the `Dockerfile` in the current directory. It maps port `8000` on the host to port `5000` on the container where Flask listens by default.

The `redis` service uses a public Redis image pulled from the Docker Hub registry.

Start up your application:

```console
   $ docker compose up
```

With a single command, you create and start all the services from your configuration file. Compose builds your web image, pulls the Redis image, and starts both containers.

Open  You should see:

```text
   Hello from Docker! I have been seen 1 time(s).
```

Refresh the page — the counter increments on each visit.

Startup race: `web` starts at the same time as `redis`. If Redis isn't ready yet, the Flask app fails to connect and crashes.

No persistence: If you run `docker compose down` followed by `docker compose up`, the counter resets to zero. `docker compose down` removes the containers, and with them any data written to the container's writable layer. `docker compose stop` preserves the containers so data survives, but you can't rely on that in production where containers are regularly replaced.

To fix the startup race, Compose needs to wait until `redis` is confirmed healthy before starting `web`.

`test` is the command Compose runs inside the container to check its health. `redis-cli ping` connects to Redis and expects a `PONG` response — if it gets one, the container is healthy.

`start_period` gives Redis 10 seconds to initialize before health checks begin. Any failures during this window don't count toward the retry limit.

`interval` runs the check every 5 seconds after the start period has elapsed.

`timeout` gives each check 3 seconds to respond before treating it as a failure.

`retries` sets how many consecutive failures are allowed before Compose marks the container as unhealthy. With `interval: 5s` and `retries: 5`, Compose will wait up to 25 seconds before giving up.

Without Compose Watch, every code change requires you to stop the stack, rebuild the image, and restart the containers. Compose Watch eliminates that cycle by automatically syncing changes into your running container as you save files.

The `sync+restart` action watches your project directory (`.`) on the host. When a file changes, Compose copies any changed files into `/code` inside the running container, then restarts the container. Because the container restarts with the updated files already in place, Flask starts up reading the new code directly — no manual rebuild or restart needed.

The `rebuild` action on `requirements.txt` triggers a full image rebuild whenever you add a new dependency, since installing packages requires rebuilding the image, not just syncing files.

Refresh  The updated greeting appears without any restart and the counter should still be incrementing.

Each time you stop and restart the stack the visit counter resets to zero. Redis data lives inside the container, so it disappears when the container is removed. A named volume fixes this by storing the data on the host, outside the container lifecycle.

## Volumes

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/engine/storage/volumes.md)

Volumes are persistent data stores for containers, created and managed by Docker. You can create a volume explicitly using the `docker volume create` command, or Docker can create a volume during container or service creation.

When you create a volume, it's stored within a directory on the Docker host. When you mount the volume into a container, this directory is what's mounted into the container. This is similar to the way that bind mounts work, except that volumes are managed by Docker and are isolated from the core functionality of the host machine.

### When to use volumes

Volumes are easier to back up or migrate than bind mounts.

You can manage volumes using Docker CLI commands or the Docker API.

Volumes work on both Linux and Windows containers.

Volumes can be more safely shared among multiple containers.

New volumes can have their content pre-populated by a container or build.

When your application requires high-performance I/O.

Volumes are not a good choice if you need to access the files from the host, as the volume is completely managed by Docker. Use bind mounts if you need to access files or directories from both containers and the host.

Volumes are often a better choice than writing data directly to a container, because a volume doesn't increase the size of the containers using it. Using a volume is also faster; writing into a container's writable layer requires a storage driver to manage the filesystem. The storage driver provides a union filesystem, using the Linux kernel. This extra abstraction reduces performance as compared to using volumes, which write directly to the host filesystem.

If your container generates non-persistent state data, consider using a tmpfs mount to avoid storing the data anywhere permanently, and to increase the container's performance by avoiding writing into the container's writable layer.

Volumes use `rprivate` (recursive private) bind propagation, and bind propagation isn't configurable for volumes.

A volume's contents exist outside the lifecycle of a given container. When a container is destroyed, the writable layer is destroyed with it. Using a volume ensures that the data is persisted even if the container using it is removed.

A given volume can be mounted into multiple containers simultaneously. When no running container is using a volume, the volume is still available to Docker and isn't removed automatically. You can remove unused volumes using `docker volume prune`.

### Mounting a volume over existing data

If you mount a _non-empty volume_ into a directory in the container in which files or directories exist, the pre-existing files are obscured by the mount. This is similar to if you were to save files into `/mnt` on a Linux host, and then mounted a USB drive into `/mnt`. The contents of `/mnt` would be obscured by the contents of the USB drive until the USB drive was unmounted.

With containers, there's no straightforward way of removing a mount to reveal the obscured files again. Your best option is to recreate the container without the mount.

If you mount an _empty volume_ into a directory in the container in which files or directories exist, these files or directories are propagated (copied) into the volume by default. Similarly, if you start a container and specify a volume which does not already exist, an empty volume is created for you. This is a good way to pre-populate data that another container needs.

To prevent Docker from copying a container's pre-existing files into an empty volume, use the `volume-nocopy` option, see Options for --mount.

### Named and anonymous volumes

A volume may be named or anonymous. Anonymous volumes are given a random name that's guaranteed to be unique within a given Docker host. Just like named volumes, anonymous volumes persist even if you remove the container that uses them, except if you use the `--rm` flag when creating the container, in which case the anonymous volume associated with the container is destroyed. See Remove anonymous volumes.

If you create multiple containers consecutively that each use anonymous volumes, each container creates its own volume. Anonymous volumes aren't reused or shared between containers automatically. To share an anonymous volume between two or more containers, you must mount the anonymous volume using the random volume ID.

### Syntax

To mount a volume with the `docker run` command, you can use either the `--mount` or `--volume` flag.

In general, `--mount` is preferred. The main difference is that the `--mount` flag is more explicit and supports all the available options.

Specify volume driver options

Mount a volume subdirectory

Mount a volume into a Swarm service

### Options for --mount

The `--mount` flag consists of multiple key-value pairs, separated by commas and each consisting of a `=` tuple. The order of the keys isn't significant.

## Variables

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/build/building/variables.md)

In Docker Build, build arguments (`ARG`) and environment variables (`ENV`) both serve as a means to pass information into the build process. You can use them to parameterize the build, allowing for more flexible and configurable builds.

Build arguments and environment variables are inappropriate for passing secrets &gt; to your build, because they're exposed in the final image. Instead, use &gt; secret mounts or SSH mounts, which expose secrets to your builds securely. &gt; &gt; See Build secrets for more information.

### Similarities and differences

Build arguments and environment variables are similar. They're both declared in the Dockerfile and can be set using flags for the `docker build` command. Both can be used to parameterize the build. But they each serve a distinct purpose.

### Build arguments

Build arguments are variables for the Dockerfile itself. Use them to parameterize values of Dockerfile instructions. For example, you might use a build argument to specify the version of a dependency to install.

Build arguments have no effect on the build unless it's used in an instruction. They're not accessible or present in containers instantiated from the image unless explicitly passed through from the Dockerfile into the image filesystem or configuration. They may persist in the image metadata, as provenance attestations and in the image history, which is why they're not suitable for holding secrets.

They make Dockerfiles more flexible, and easier to maintain.

### Environment variables

Environment variables are passed through to the build execution environment, and persist in containers instantiated from the image.

Configure the execution environment for builds

Set default environment variables for containers

Environment variables, if set, can directly influence the execution of your build, and the behavior or configuration of the application.

You can't override or set an environment variable at build-time. Values for environment variables must be declared in the Dockerfile. You can combine environment variables and build arguments to allow environment variables to be configured at build-time.

### ARG usage example

Build arguments are commonly used to specify versions of components, such as image variants or package versions, used in a build.

Specifying versions as build arguments lets you build with different versions without having to manually update the Dockerfile. It also makes it easier to maintain the Dockerfile, since it lets you declare versions at the top of the file.

In this case, the build arguments have default values. Specifying their values when you invoke a build is optional. To override the defaults, you would use the `--build-arg` CLI flag:

```console
$ docker build --build-arg NODE_VERSION=current .
```

### ENV usage example

Declaring an environment variable with `ENV` makes the variable available to all subsequent instructions in the build stage. The following example shows an example setting `NODE_ENV` to `production` before installing JavaScript dependencies with `npm`. Setting the variable makes `npm` omits packages needed only for local development.

```dockerfile
# syntax=docker/dockerfile:1

FROM node:20
WORKDIR /app
COPY package*.json ./
ENV NODE_ENV=production
RUN npm ci && npm cache clean --force
COPY . .
CMD ["node", "app.js"]
```

Environment variables aren't configurable at build-time by default. If you want to change the value of an `ENV` at build-time, you can combine environment variables and build arguments:

```dockerfile
# syntax=docker/dockerfile:1

FROM node:20
ARG NODE_ENV=production
ENV NODE_ENV=$NODE_ENV
WORKDIR /app
COPY package*.json ./
RUN npm ci && npm cache clean --force
COPY . .
CMD ["node", "app.js"]
```

With this Dockerfile, you can use `--build-arg` to override the default value of `NODE_ENV`:

```console
$ docker build --build-arg NODE_ENV=development .
```

Note that, because the environment variables you set persist in containers, using them can lead to unintended side-effects for the application's runtime.

### Scoping

Build arguments declared in the global scope of a Dockerfile aren't automatically inherited into the build stages. They're only accessible in the global scope.

```dockerfile
# syntax=docker/dockerfile:1

# The following build argument is declared in the global scope:
ARG NAME="joe"

FROM alpine
# The following instruction doesn't have access to the $NAME build argument
# because the argument was defined in the global scope, not for this stage.
RUN echo "hello ${NAME}!"
```

The `echo` command in this example evaluates to `hello !` because the value of the `NAME` build argument is out of scope. To inherit global build arguments into a stage, you must consume them:

```dockerfile
# syntax=docker/dockerfile:1

# Declare the build argument in the global scope
ARG NAME="joe"

FROM alpine
# Consume the build argument in the build stage
ARG NAME
RUN echo $NAME
```

Once a build argument is declared or consumed in a stage, it's automatically inherited by child stages.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine AS base
# Declare the build argument in the build stage
ARG NAME="joe"

# Create a new stage based on "base"
FROM base AS build
# The NAME build argument is available here
# since it's declared in a parent stage
RUN echo "hello $NAME!"
```

### Pre-defined build arguments

This section describes pre-defined build arguments available to all builds by default.

### Multi-platform build arguments

Multi-platform build arguments describe the build and target platforms for the build.

The build platform is the operating system, architecture, and platform variant of the host system where the builder (the BuildKit daemon) is running.

The target platform arguments hold the same values for the target platforms for the build, specified using the `--platform` flag for the `docker build` command.

These arguments are useful for doing cross-compilation in multi-platform builds. They're available in the global scope of the Dockerfile, but they aren't automatically inherited by build stages. To use them inside stage, you must declare them:

```dockerfile
# syntax=docker/dockerfile:1

# Pre-defined build arguments are available in the global scope
FROM --platform=$BUILDPLATFORM golang
# To inherit them to a stage, declare them with ARG
ARG TARGETOS
RUN GOOS=$TARGETOS go build -o ./exe .
```

### Proxy arguments

Proxy build arguments let you specify proxies to use for your build. You don't need to declare or reference these arguments in the Dockerfile. Specifying a proxy with `--build-arg` is enough to make your build use the proxy.

Proxy arguments are automatically excluded from the build cache and the output of `docker history` by default. If you do reference the arguments in your Dockerfile, the proxy configuration ends up in the build cache.

The builder respects the following proxy build arguments. The variables are case insensitive.

## Multi stage

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/build/building/multi-stage.md)

Multi-stage builds are useful to anyone who has struggled to optimize Dockerfiles while keeping them easy to read and maintain.

### Use multi-stage builds

With multi-stage builds, you use multiple `FROM` statements in your Dockerfile. Each `FROM` instruction can use a different base, and each of them begins a new stage of the build. You can selectively copy artifacts from one stage to another, leaving behind everything you don't want in the final image.

The following Dockerfile has two separate stages: one for building a binary, and another where the binary gets copied from the first stage into the next stage.

You only need the single Dockerfile. No need for a separate build script. Just run `docker build`.

```console
$ docker build -t hello .
```

The end result is a tiny production image with nothing but the binary inside. None of the build tools required to build the application are included in the resulting image.

How does it work? The second `FROM` instruction starts a new build stage with the `scratch` image as its base. The `COPY --from=0` line copies just the built artifact from the previous stage into this new stage. The Go SDK and any intermediate artifacts are left behind, and not saved in the final image.

### Name your build stages

By default, the stages aren't named, and you refer to them by their integer number, starting with 0 for the first `FROM` instruction. However, you can name your stages, by adding an `AS ` to the `FROM` instruction. This example improves the previous one by naming the stages and using the name in the `COPY` instruction. This means that even if the instructions in your Dockerfile are re-ordered later, the `COPY` doesn't break.

### Stop at a specific build stage

When you build your image, you don't necessarily need to build the entire Dockerfile including every stage. You can specify a target build stage. The following command assumes you are using the previous `Dockerfile` but stops at the stage named `build`:

```console
$ docker build --target build -t hello .
```

Debugging a specific build stage

Using a `debug` stage with all debugging symbols or tools enabled, and a lean `production` stage

Using a `testing` stage in which your app gets populated with test data, but building for production using a different stage which uses real data

### Use the target stage in a shared base

The built-in `TARGETSTAGE` argument contains the name of the requested target stage. Declare `ARG TARGETSTAGE` in a stage to use it in `RUN` instructions:

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine AS base
ARG TARGETSTAGE
RUN echo "Building target: $TARGETSTAGE"

FROM base AS development

FROM base AS production
```

Building with `--target development` prints `Building target: development` when the base stage runs. The value identifies the final target, even inside the shared base stage. Without `--target`, it uses the last stage's name, or `default` if that stage is unnamed.

### Use an external image as a stage

When using multi-stage builds, you aren't limited to copying from stages you created earlier in your Dockerfile. You can use the `COPY --from` instruction to copy from a separate image, either using the local image name, a tag available locally or on a Docker registry, or a tag ID. The Docker client pulls the image if necessary and copies the artifact from there. The syntax is:

```dockerfile
COPY --from=nginx:latest /etc/nginx/nginx.conf /nginx.conf
```

### Use a previous stage as a new stage

You can pick up where a previous stage left off by referring to it when using the `FROM` directive. For example:

```dockerfile
# syntax=docker/dockerfile:1

FROM alpine:latest AS builder
RUN apk --no-cache add build-base

FROM builder AS build1
COPY source1.cpp source.cpp
RUN g++ -o /binary source.cpp

FROM builder AS build2
COPY source2.cpp source.cpp
RUN g++ -o /binary source.cpp
```

### Differences between legacy builder and BuildKit

The legacy Docker Engine builder processes all stages of a Dockerfile leading up to the selected `--target`. It will build a stage even if the selected target doesn't depend on that stage.

BuildKit only builds the stages that the target stage depends on.

For example, given the following Dockerfile:

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu AS base
RUN echo "base"

FROM base AS stage1
RUN echo "stage1"

FROM base AS stage2
RUN echo "stage2"
```

With BuildKit enabled, building the `stage2` target in this Dockerfile means only `base` and `stage2` are processed. There is no dependency on `stage1`, so it's skipped.

The legacy builder processes `stage1`, even if `stage2` doesn't depend on it.

## Bind mounts

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/engine/storage/bind-mounts.md)

When you use a bind mount, a file or directory on the host machine is mounted from the host into a container. By contrast, when you use a volume, a new directory is created within Docker's storage directory on the host machine. Docker creates and maintains this storage location, but containers access it directly using standard filesystem operations.

### When to use bind mounts

Sharing source code or build artifacts between a development environment on the Docker host and a container.

When you want to create or generate files in a container and persist the files onto the host's filesystem.

Sharing configuration files from the host machine to containers. This is how Docker provides DNS resolution to containers by default, by mounting `/etc/resolv.conf` from the host machine into each container.

Bind mounts are also available for builds: you can bind mount source code from the host into the build container to test, lint, or compile a project.

### Bind-mounting over existing data

If you bind mount file or directory into a directory in the container in which files or directories exist, the pre-existing files are obscured by the mount. This is similar to if you were to save files into `/mnt` on a Linux host, and then mounted a USB drive into `/mnt`. The contents of `/mnt` would be obscured by the contents of the USB drive until the USB drive was unmounted.

### Considerations and constraints

Bind mounts have write access to files on the host by default.

One side effect of using bind mounts is that you can change the host filesystem via processes running in a container, including creating, modifying, or deleting important system files or directories. This capability can have security implications. For example, it may affect non-Docker processes on the host system.

You can use the `readonly` or `ro` option to prevent the container from writing to the mount.

Bind mounts are created to the Docker daemon host, not the client.

If you're using a remote Docker daemon, you can't create a bind mount to access files on the client machine in a container.

For Docker Desktop, the daemon runs inside a Linux VM, not directly on the native host. Docker Desktop has built-in mechanisms that transparently handle bind mounts, allowing you to share native host filesystem paths with containers running in the virtual machine.

Containers with bind mounts are strongly tied to the host.

Bind mounts rely on the host machine's filesystem having a specific directory structure available. This reliance means that containers with bind mounts may fail if run on a different host without the same directory structure.

### Syntax

To create a bind mount, you can use either the `--mount` or `--volume` flag.

If you use `--volume` to bind-mount a file or directory that does not yet exist on the Docker host, Docker automatically creates the directory on the host for you. It's always created as a directory. If the Docker daemon doesn't have permission to create the source directory, create it before starting the container.

### Options for --volume

The first field is the path on the host to bind mount into the container. The second field is the path where the file or directory is mounted in the container.

The third field is optional, and is a comma-separated list of options. Valid options for `--volume` with a bind mount include:

```console
$ docker run -v .:/project:ro,rshared
```

### Start a container with a bind mount

Consider a case where you have a directory `source` and that when you build the source code, the artifacts are saved into another directory, `source/target/`. You want the artifacts to be available to the container at `/app/`, and you want the container to get access to a new build each time you build the source on your development host. Use the following command to bind-mount the `target/` directory into your container at `/app/`. Run the command from within the `source` directory. The `$(pwd)` sub-command expands to the current working directory on Linux or macOS hosts. If you're on Windows, see also Path conversions on Windows.

The following `--mount` and `-v` examples produce the same result. You can't run them both unless you remove the `devtest` container after running the first one.

```console
$ docker run -d \
  -it \
  --name devtest \
  --mount type=bind,source="$(pwd)"/target,target=/app \
  nginx:latest
```

Use `docker inspect devtest` to verify that the bind mount was created correctly. Look for the `Mounts` section:

```json
"Mounts": [
    {
        "Type": "bind",
        "Source": "/tmp/source/target",
        "Destination": "/app",
        "Mode": "",
        "RW": true,
        "Propagation": "rprivate"
    }
],
```

This shows that the mount is a `bind` mount, it shows the correct source and destination, it shows that the mount is read-write, and that the propagation is set to `rprivate`.

### Mount into a non-empty directory on the container

If you bind-mount a directory into a non-empty directory on the container, the directory's existing contents are obscured by the bind mount. This can be beneficial, such as when you want to test a new version of your application without building a new image. However, it can also be surprising and this behavior differs from that of volumes.

## Runmetrics

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/engine/containers/runmetrics.md)

### Docker stats

You can use the `docker stats` command to live stream a container's runtime metrics. The command supports CPU, memory usage, memory limit, and network IO metrics.

The following is a sample output from the `docker stats` command:

```console
$ docker stats redis1 redis2

CONTAINER           CPU %               MEM USAGE / LIMIT     MEM %               NET I/O             BLOCK I/O
redis1              0.07%               796 KB / 64 MB        1.21%               788 B / 648 B       3.568 MB / 512 KB
redis2              0.07%               2.746 MB / 64 MB      4.29%               1.266 KB / 648 B    12.4 MB / 0 B
```

The `docker stats` reference page has more details about the `docker stats` command.

### Control groups

Linux Containers rely on control groups which not only track groups of processes, but also expose metrics about CPU, memory, and block I/O usage. You can access those metrics and obtain network usage metrics as well. This is relevant for "pure" LXC containers, as well as for Docker containers.

Control groups are exposed through a pseudo-filesystem. In modern distributions, you should find this filesystem under `/sys/fs/cgroup`. Under that directory, you see multiple sub-directories, called `devices`, `freezer`, `blkio`, and so on. Each sub-directory actually corresponds to a different cgroup hierarchy.

On older systems, the control groups might be mounted on `/cgroup`, without distinct hierarchies. In that case, instead of seeing the sub-directories, you see a bunch of files in that directory, and possibly some directories corresponding to existing containers.

To figure out where your control groups are mounted, you can run:

```console
$ grep cgroup /proc/mounts
```

### Enumerate cgroups

The file layout of cgroups is significantly different between v1 and v2.

If `/sys/fs/cgroup/cgroup.controllers` is present on your system, you are using v2, otherwise you are using v1. Refer to the subsection that corresponds to your cgroup version.

Debian GNU/Linux (since 11)

The detailed metrics examples later in this page describe the cgroup v1 file &gt; layout. On cgroup v2 hosts, use this page to find the container's cgroup &gt; directory and then inspect the controller files in that directory (for &gt; example, `memory.*`, `cpu.*`, and `io.*`). For controller semantics, refer to &gt; the cgroup v2 kernel documentation.

### cgroup v1

You can look into `/proc/cgroups` to see the different control group subsystems known to the system, the hierarchy they belong to, and how many groups they contain.

You can also look at `/proc//cgroup` to see which control groups a process belongs to. The control group is shown as a path relative to the root of the hierarchy mountpoint. `/` means the process hasn't been assigned to a group, while `/lxc/pumpkin` indicates that the process is a member of a container named `pumpkin`.

### cgroup v2

On cgroup v2 hosts, the content of `/proc/cgroups` isn't meaningful. See `/sys/fs/cgroup/cgroup.controllers` to the available controllers.

### Changing cgroup version

Changing cgroup version requires rebooting the entire system.

On systemd-based systems, cgroup v2 can be enabled by adding `systemd.unified_cgroup_hierarchy=1` to the kernel command line. To revert the cgroup version to v1, you need to set `systemd.unified_cgroup_hierarchy=0` instead.

If `grubby` command isn't available, edit the `GRUB_CMDLINE_LINUX` line in `/etc/default/grub` and run `sudo update-grub`.

### Running Docker on cgroup v2

Kernel: v4.15 or later (v5.2 or later is recommended)

The default cgroup driver (`dockerd --exec-opt native.cgroupdriver`) is `systemd` on v2, `cgroupfs` on v1.

The default cgroup namespace mode (`docker run --cgroupns`) is `private` on v2, `host` on v1.

The `docker run` flag `--oom-kill-disable` is discarded on v2.

### Find the cgroup for a given container

For each container, one cgroup is created in each hierarchy. On older systems with older versions of the LXC userland tools, the name of the cgroup is the name of the container. With more recent versions of the LXC tools, the cgroup is `lxc/.`

For Docker containers using cgroups, the cgroup name is the full ID or long ID of the container. If a container shows up as ae836c95b4c3 in `docker ps`, its long ID might be something like `ae836c95b4c3c9e9179e0e91015512da89fdec91612f63cebae57df9a5444c79`. You can look it up with `docker inspect` or `docker ps --no-trunc`.

This section documents the cgroup v1 metric files and formats. &gt; For cgroup v2, inspect the relevant controller files in the container's &gt; cgroup directory and refer to &gt; the kernel documentation.

For each subsystem (memory, CPU, and block I/O), one or more pseudo-files exist and contain statistics.

Memory metrics are found in the `memory` cgroup. The memory control group adds a little overhead, because it does very fine-grained accounting of the memory usage on your host. Therefore, many distributions chose to not enable it by default. Generally, to enable it, all you have to do is to add some kernel command-line parameters: `cgroup_enable=memory swapaccount=1`.

cache 11492564992 rss 1930993664 mapped_file 306728960 pgpgin 406632648 pgpgout 403355412 swap 0 pgfault 728281223 pgmajfault 1724 inactive_anon 46608384 active_anon 1884520448 inactive_file 7003344896 active_file 4489052160 unevictable 32768 hierarchical_memory_limit 9223372036854775807 hierarchical_memsw_limit 9223372036854775807 total_cache 11492564992 total_rss 1930993664 total_mapped_file 306728960 total_pgpgin 406632648 total_pgpgout 403355412 total_swap 0 total_pgfault 728281223 total_pgmajfault 1724 total_inactive_anon 46608384 total_active_anon 1884520448 total_inactive_file 7003344896 total_active_file 4489052160 total_unevictable 32768

The first half (without the `total_` prefix) contains statistics relevant to the processes within the cgroup, excluding sub-cgroups. The second half (with the `total_` prefix) includes sub-cgroups as well.

Some metrics are "gauges", or values that can increase or decrease. For instance, `swap` is the amount of swap space used by the members of the cgroup. Some others are "counters", or values that can only go up, because they represent occurrences of a specific event. For instance, `pgfault` indicates the number of page faults since the creation of the cgroup.

`cache` : The amount of memory used by the processes of this control group that can be associated precisely with a block on a block device. When you read from and write to files on disk, this amount increases. This is the case if you use "conventional" I/O (`open`, `read`, `write` syscalls) as well as mapped files (with `mmap`). It also accounts for the memory used by `tmpfs` mounts, though the reasons are unclear.

## Best practices

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/build/building/best-practices.md)

### Use multi-stage builds

Multi-stage builds let you reduce the size of your final image, by creating a cleaner separation between the building of your image and the final output. Split your Dockerfile instructions into distinct stages to make sure that the resulting output only contains the files that are needed to run the application.

Using multiple stages can also let you build more efficiently by executing build steps in parallel.

### Create reusable stages

If you have multiple images with a lot in common, consider creating a reusable stage that includes the shared components, and basing your unique stages on that. Docker only needs to build the common stage once. This means that your derivative images use memory on the Docker host more efficiently and load more quickly.

It's also easier to maintain a common base stage ("Don't repeat yourself"), than it is to have multiple different stages doing similar things.

### Choose the right base image

The first step towards achieving a secure image is to choose the right base image. When choosing an image, ensure it's built from a trusted source and keep it small.

Docker Official Images are a curated collection that have clear documentation, promote best practices, and are regularly updated. They provide a trusted starting point for many applications.

Verified Publisher images are high-quality images published and maintained by the organizations partnering with Docker, with Docker verifying the authenticity of the content in their repositories.

Docker-Sponsored Open Source are published and maintained by open source projects sponsored by Docker through an open source program.

When you pick your base image, look out for the badges indicating that the image is part of these programs.

When building your own image from a Dockerfile, ensure you choose a minimal base image that matches your requirements. A smaller base image not only offers portability and fast downloads, but also shrinks the size of your image and minimizes the number of vulnerabilities introduced through the dependencies.

You should also consider using two types of base image: one for building and unit testing, and another (typically slimmer) image for production. In the later stages of development, your image may not require build tools such as compilers, build systems, and debugging tools. A small image with minimal dependencies can considerably lower the attack surface.

### Rebuild your images often

Docker images are immutable. Building an image is taking a snapshot of that image at that moment. That includes any base images, libraries, or other software you use in your build. To keep your images up-to-date and secure, rebuild your images regularly with updated dependencies.

### Use --pull to get fresh base images

The following Dockerfile uses the `24.04` tag of the `ubuntu` image. Over time, that tag may resolve to a different underlying version of the `ubuntu` image, as the publisher rebuilds the image with new security patches and updated libraries.

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu:24.04
RUN apt-get -y update && apt-get install -y --no-install-recommends python3
```

To get the latest version of the base image, use the `--pull` flag:

```console
$ docker build --pull -t my-image:my-tag .
```

The `--pull` flag forces Docker to check for and download a newer version of the base image, even if you have a version cached locally.

### Use --no-cache for clean builds

The `--no-cache` flag disables the build cache, forcing Docker to rebuild all layers from scratch:

```console
$ docker build --no-cache -t my-image:my-tag .
```

This gets the latest available versions of dependencies from package managers like `apt-get` or `npm`. It does not pull a fresh base image — for that, use `--pull`.

The two flags serve distinct purposes and can be combined. Use both together to get a fresh base image and re-execute all build steps:

```console
$ docker build --pull --no-cache -t my-image:my-tag .
```

Also consider pinning base image versions.

### Exclude with.dockerignore

To exclude files not relevant to the build, without restructuring your source repository, use a `.dockerignore` file. This file supports exclusion patterns similar to `.gitignore` files.

For information on creating one, see Dockerignore file.

### Create ephemeral containers

The image defined by your Dockerfile should generate containers that are as ephemeral as possible. Ephemeral means that the container can be stopped and destroyed, then rebuilt and replaced with an absolute minimum set up and configuration.

Refer to Processes under _The Twelve-factor App_ methodology to get a feel for the motivations of running containers in such a stateless fashion.

Avoid installing extra or unnecessary packages just because they might be nice to have. For example, you don’t need to include a text editor in a database image.

When you avoid installing extra or unnecessary packages, your images have reduced complexity, reduced dependencies, reduced file sizes, and reduced build times.

### Decouple applications

Each container should have only one concern. Decoupling applications into multiple containers makes it easier to scale horizontally and reuse containers. For instance, a web application stack might consist of three separate containers, each with its own unique image, to manage the web application, database, and an in-memory cache in a decoupled manner.

Limiting each container to one process is a good rule of thumb, but it's not a hard and fast rule. For example, not only can containers be spawned with an init process, some programs might spawn additional processes of their own accord. For instance, Celery can spawn multiple worker processes, and Apache can create one process per request.

## Startup order

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/compose/how-tos/startup-order.md)

You can control the order of service startup and shutdown with the depends_on attribute. Compose always starts and stops containers in dependency order, where dependencies are determined by `depends_on`, `links`, `volumes_from`, and `network_mode: "service:..."`.

For example, if your application needs to access a database and both services are started with `docker compose up`, there is a chance this will fail since the application service might start before the database service and won't find a database able to handle its SQL statements.

### Control startup

On startup, Compose does not wait until a container is "ready", only until it's running. This can cause issues if, for example, you have a relational database system that needs to start its own services before being able to handle incoming connections.

`service_healthy`. This specifies that a dependency is expected to be “healthy”, which is defined with `healthcheck`, before starting a dependent service.

`service_completed_successfully`. This specifies that a dependency is expected to run to successful completion before starting a dependent service.

### Example

Compose creates services in dependency order. `db` and `redis` are created before `web`.

Compose waits for healthchecks to pass on dependencies marked with `service_healthy`. `db` is expected to be "healthy" (as indicated by `healthcheck`) before `web` is created.

`restart: true` ensures that if `db` is updated or restarted due to an explicit Compose operation, for example `docker compose restart`, the `web` service is also restarted automatically, ensuring it re-establishes connections or dependencies correctly.

Compose also removes services in dependency order. `web` is removed before `db` and `redis`.

## Port publishing

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/engine/network/port-publishing.md)

By default, for both IPv4 and IPv6, the Docker daemon blocks access to ports that have not been published. Published container ports are mapped to host IP addresses. To do this, it uses firewall rules to perform Network Address Translation (NAT), Port Address Translation (PAT), and masquerading.

### Publishing ports

Publishing container ports is insecure by default. Meaning, when you publish &gt; a container's ports it becomes available not only to the Docker host, but to &gt; the outside world as well. &gt; &gt; If you include the localhost IP address (`127.0.0.1`, or `::1`) with the &gt; publish flag, only the Docker host can access the published container port. &gt; &gt; ``console &gt; $ docker run -p 127.0.0.1:8080:80 -p '[::1]:8080:80' nginx &gt; `` &gt; &gt; &gt; &gt; &gt; &gt; &gt; In releases older than 28.0.0, hosts within the same L2 segment (for example, &gt; &gt; hosts connected to the same network switch) can reach ports published to localhost. &gt; &gt;

Ports on the host's IPv6 addresses will map to the container's IPv4 address if no host IP is given in a port mapping, the bridge network is IPv4-only, and `--userland-proxy=true` (default).

### Direct routing

Port mapping ensures that published ports are accessible on the host's network addresses, which are likely to be routable for any external clients. No routes are normally set up in the host's network for container addresses that exist within a host.

But, particularly with IPv6 you may prefer to avoid using NAT and instead arrange for external routing to container addresses ("direct routing").

To access containers on a bridge network from outside the Docker host, you must first set up routing to the bridge network via an address on the Docker host. This can be achieved using static routes, Border Gateway Protocol (BGP), or any other means appropriate for your network. For example, within a local layer 2 network, remote hosts can set up static routes to a container network via the Docker daemon host's address on the local network.

### Direct routing to containers in bridge networks

By default, remote hosts are not allowed direct access to container IP addresses in Docker's Linux bridge networks. They can only access ports published to host IP addresses.

To allow direct access to any published port, on any container, in any Linux bridge network, use daemon option `"allow-direct-routing": true` in `/etc/docker/daemon.json` or the equivalent `--allow-direct-routing`.

To allow direct routing from anywhere to containers in a specific bridge network, see Gateway modes.

### Example

Create a network where published ports on container IP addresses can be accessed directly from interfaces `vxlan.1` and `eth3`:

```console
$ docker network create --subnet 192.0.2.0/24 --ip-range 192.0.2.0/29 -o com.docker.network.bridge.trusted_host_interfaces="vxlan.1:eth3" mynet
```

Run a container in that network, publishing its port 80 to port 8080 on the host's loopback interface:

```console
$ docker run -d --ip 192.0.2.100 -p 127.0.0.1:8080:80 nginx
```

The web server running on the container's port 80 can now be accessed from the Docker host at  or directly at  If remote hosts on networks connected to interfaces vxlan.1 and eth3 have a route to the 192.0.2.0/24 network inside the Docker host, they can also access the web server via

### Gateway modes

The default is `nat`, NAT and masquerading rules are set up for each published container port. Packets leaving the host will use a host address.

With mode `routed`, no NAT or masquerading rules are set up, but firewall rules are still set up so that only published container ports are accessible. Outgoing packets from the container will use the container's address, not a host address.

To access a published port in a `routed` network, remote hosts must have a route to the container network via an external address on the Docker host ("direct routing"). Hosts on the local layer-2 network can set up direct routing without needing any additional network configuration. Hosts outside the local network can only use direct routing to the container if the network's routers are configured to enable it.

In a `nat` mode network, publishing a port to an address on the loopback interface means remote hosts cannot access it. Other published container ports in `routed` and `nat` networks are always accessible from remote hosts using direct routing, unless the Docker host's firewall has additional restrictions.

When a port is published to a specific host address in `nat` mode, if &gt; IP forwarding is enabled on the Docker host, the published port can be &gt; accessed via other host interfaces using direct routing to the host &gt; address. &gt; &gt; For example, a Docker host with IP forwarding enabled has two NICs with &gt; addresses `192.168.100.10/24` and `10.0.0.10/24`. &gt; When a port is published to `192.168.100.10`, a host in the `10.0.0.0/24` &gt; subnet can access that port by routing to `192.168.100.10` via `10.0.0.10`.

In `nat-unprotected` mode, unpublished container ports are also accessible using direct routing, no port filtering rules are set up. This mode is included for compatibility with legacy default behaviour.

## Firewall nftables

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/engine/network/firewall-nftables.md)

Support for nftables introduced in Docker 29.0.0 is experimental, configuration &gt; options, behavior and implementation may all change in future releases. &gt; The rules for overlay networks have not yet been migrated from iptables. &gt; Therefore, nftables cannot be enabled when the Docker daemon is running in &gt; Swarm mode.

To use nftables instead of iptables, use Docker Engine option `--firewall-backend=nftables` on its command line, or `"firewall-backend": "nftables"` in its configuration file. You may also need to modify IP forwarding configuration on the host, and migrate rules from the iptables `DOCKER-USER` chain, see migrating from iptables to nftables.

For bridge networks, Docker creates nftables rules in the host's network namespace. For bridge and other network types, nftables rules for DNS are also created in the container's network namespace.

Creation of nftables rules can be disabled using daemon options `iptables` and `ip6tables`. _These options apply to both iptables and nftables._ See Prevent Docker from manipulating firewall rules. However, this is not recommended for most users as it will likely break container networking.

For bridge networks, Docker creates two tables, `ip docker-bridges` and `ip6 docker-bridges`.

Each table contains a number of base chains, and further chains are added for each bridge network. The moby project has some internal documentation describing its nftables, and how they depend on network and container configuration. However, the tables and their rules are likely to change between Docker Engine releases.

Do not modify Docker's tables directly as the modifications are likely to &gt; be lost, Docker expects to have full ownership of its tables.

Because iptables has a fixed set of chains, equivalent to nftables base &gt; chains, all rules are included in those chains. The `DOCKER-USER` chain &gt; is supplied as a way to insert rules into the `filter` table's `FORWARD` &gt; chain, to run before Docker's rules. &gt; In Docker's nftables implementation, there is no `DOCKER-USER` chain. &gt; Instead, rules can be added in separate tables, with base chains that &gt; have the same types and hook points as Docker's base chains. If necessary, &gt; base chain priority &gt; can be used to tell nftables which order to call the chains in. &gt; Docker uses well known priority values for each of its base chains.

### Migrating from iptables to nftables

If the Docker daemon has been running with the iptables firewall backend, restarting it with the nftables backend will delete most of Docker's iptables chains and rules, and create nftables rules instead.

If IP forwarding is not enabled, Docker will report an error when creating a bridge network that needs it. Because of the default bridge, if IPv4 forwarding is disabled, the error will be reported during daemon startup. See IP forwarding.

If you have rules in the `DOCKER-USER` chain, see Migrating `DOCKER-USER`.

You may need to manually update the iptables `FORWARD` policy if it has been set to `DROP` by Docker with iptables, or as part of your host's firewall configuration. See FORWARD policy in iptables.

### IP forwarding

IP forwarding on the Docker host enables Docker functionality including port publishing, communication between bridge networks, and direct routing from outside the host to containers in bridge networks.

When running with iptables, depending on network and daemon configuration, Docker may enable IPv4 and IPv6 forwarding on the host.

With its nftables firewall backend enabled, Docker will not enable IP forwarding itself. It will report an error if forwarding is needed, but not already enabled. To disable Docker's check for IP forwarding, letting it start and create networks when it determines that forwarding is disabled, use Daemon option `--ip-forward=false`, or `"ip-forward": false` in its configuration file.

When enabling IP forwarding, make sure you have firewall rules to block &gt; unwanted forwarding between non-Docker interfaces.

If you stop Docker to migrate to nftables, Docker may have already enabled &gt; IP forwarding on your system. After a reboot, if no other service re-enables &gt; forwarding, Docker will fail to start.

If Docker is in a VM that has a single network interface and no other software running, there is probably no unwanted forwarding to block. But, on a physical host with multiple network interfaces, forwarding between those interfaces should probably be blocked with nftables rules unless the host is acting as a router.

If your host uses `systemd`, you may be able to use `systemd-sysctl`. For example, by editing `/etc/sysctl.d/99-sysctl.conf`.

If the host is running `firewalld`, you may be able to use it to block unwanted forwarding. Docker's bridges are in a firewalld zone called `docker`, it creates a forwarding policy called `docker-forwarding` that accepts forwarding from `ANY` zone to the `docker` zone.

For example, to use nftables to block forwarding between interfaces `eth0` and `eth1`, you could use:

```console
table inet no-ext-forwarding {
	chain no-ext-forwarding {
		type filter hook forward priority filter; policy accept;
		iifname "eth0" oifname "eth1" drop
		iifname "eth1" oifname "eth0" drop
	}
}
```

### FORWARD policy in iptables

An iptables chain with `FORWARD` policy `DROP` will drop packets that have been accepted by Docker's nftables rules, because the packet will be processed by the iptables chains as well as Docker's nftables chains.

Some features, including port publishing, will not work unless the `DROP` policy is removed, or additional iptables rules are added to the iptables `FORWARD` chain to accept Docker-related traffic.

## Environment variables

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/compose/how-tos/environment-variables/_index.md)

Environment variables and interpolation in Docker Compose help you create reusable, flexible configurations. This makes Dockerized applications easier to manage and deploy across environments.

Before using environment variables, read through all of the information first to get a full picture of environment variables in Docker Compose.

How to set environment variables within your container's environment.

How environment variable precedence works within your container's environment.

How interpolation can be used to set variables within your Compose file and how it relates to a container's environment.

## Envvars

[Source · docker/docs](https://github.com/docker/docs/blob/main/content/manuals/compose/how-tos/environment-variables/envvars.md)

Docker Compose includes several pre-defined environment variables. It also inherits common Docker CLI environment variables, such as `DOCKER_HOST` and `DOCKER_CONTEXT`. See Docker CLI environment variable reference for details.

### Methods to override

When changing or setting any environment variables, be aware of Environment variable precedence.

### COMPOSE_PROJECT_NAME

Sets the project name. This value is prepended along with the service name to the container's name on startup.

For example, if your project name is `myapp` and it includes two services `db` and `web`, then Compose starts containers named `myapp-db-1` and `myapp-web-1` respectively.

The `-p` command line flag

The top-level `name:` variable from the config file (or the last `name:` from a series of config files specified using `-f`)

The `basename` of the project directory containing the config file (or containing the first config file specified using `-f`)

The `basename` of the current directory if no config file is specified

Project names must contain only lowercase letters, decimal digits, dashes, and underscores, and must begin with a lowercase letter or decimal digit. If the `basename` of the project directory or current directory violates this constraint, you must use one of the other mechanisms.

### COMPOSE_FILE

Specifies the path to a Compose file. Specifying multiple Compose files is supported.

Default behavior: If not provided, Compose looks for a file named `compose.yaml` in the current directory and, if not found, then Compose searches each parent directory recursively until a file by that name is found.

Mac and Linux: `:` (colon)

Windows: `;` (semicolon) For example:

```console
      COMPOSE_FILE=compose.yaml:compose.prod.yaml
```

The path separator can also be customized using `COMPOSE_PATH_SEPARATOR`.

### COMPOSE_PROFILES

Specifies one or more profiles to be enabled when `docker compose up` is run.

Services with matching profiles are started as well as any services for which no profile has been defined.

For example, calling `docker compose up` with `COMPOSE_PROFILES=frontend` selects services with the `frontend` profile as well as any services without a profile specified.

If specifying multiple profiles, use a comma as a separator.

### COMPOSE_PATH_SEPARATOR

Specifies a different path separator for items listed in `COMPOSE_FILE`.

On macOS and Linux to `:`

### COMPOSE_ENV_FILES

Specifies which environment files Compose should use if `--env-file` isn't used.

When using multiple environment files, use a comma as a separator. For example:

```console
COMPOSE_ENV_FILES=.env.envfile1,.env.envfile2
```

If `COMPOSE_ENV_FILES` is not set, and you don't provide `--env-file` in the CLI, Docker Compose uses the default behavior, which is to look for an `.env` file in the project directory.

### COMPOSE_DISABLE_ENV_FILE

Lets you disable the use of the default `.env` file.

`true` or `1`, Compose ignores the `.env` file

`false` or `0`, Compose looks for an `.env` file in the project directory

### COMPOSE_CONVERT_WINDOWS_PATHS

When enabled, Compose performs path conversion from Windows-style to Unix-style in volume definitions.

### COMPOSE_IGNORE_ORPHANS

When enabled, Compose doesn't try to detect orphaned containers for the project.

### COMPOSE_REMOVE_ORPHANS

When enabled, Compose automatically removes orphaned containers when updating a service or stack. Orphaned containers are those that were created by a previous configuration but are no longer defined in the current `compose.yaml` file.

`true` or `1`, to enable automatic removal of orphaned containers

`false` or `0`, to disable automatic removal. Compose displays a warning about orphaned containers instead.

### COMPOSE_PARALLEL_LIMIT

Specifies the maximum level of parallelism for concurrent engine calls.

### COMPOSE_ANSI

Specifies when to print ANSI control characters.

`auto`, Compose detects if TTY mode can be used. Otherwise, use plain text mode

`never`, use plain text mode

`always` or `0`, use TTY mode

### COMPOSE_STATUS_STDOUT

When enabled, Compose writes its internal status and progress messages to `stdout` instead of `stderr`. The default value is false to clearly separate the output streams between Compose messages and your container's logs.

### COMPOSE_PROGRESS

Defines the type of progress output, if `--progress` isn't used.

Supported values are `auto`, `tty`, `plain`, `json`, and `quiet`. Default is `auto`.

### COMPOSE_MENU

When enabled, Compose displays a navigation menu where you can choose to open the Compose stack in Docker Desktop, switch on `watch` mode, or use Docker Debug.

Defaults to: `1` if you obtained Docker Compose through Docker Desktop, otherwise the default is `0`

### COMPOSE_EXPERIMENTAL

This is an opt-out variable. When turned off it deactivates the experimental features.

### Unsupported in Compose V2

The following environment variables have no effect in Compose V2.

`COMPOSE_API_VERSION` By default the API version is negotiated with the server. Use `DOCKER_API_VERSION`. See the Docker CLI environment variable reference page.

`COMPOSE_DOCKER_CLI_BUILD` Use `DOCKER_BUILDKIT` to select between BuildKit and the classic builder. If `DOCKER_BUILDKIT=0` then `docker compose build` uses the classic builder to build images.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- docker/docs contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
