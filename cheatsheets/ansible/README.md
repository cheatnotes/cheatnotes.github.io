# Ansible Cheat Sheet

Run a local playbook, preview file changes and verify idempotence on a second pass.

## Ansible commands

Use ansible-core from a trusted automation checkout. The inventory file hosts.yml contains a lab group and web01. Check mode can skip unsupported modules and diffs can reveal secrets.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://docs.ansible.com/ansible/latest/command_guide/command_line_tools.html) · 31 commands

### Inventory and configuration

**Check** · Find the active interpreter and configuration file.

```bash
ansible --version
```

**Check** · Identify nondefault settings.

```bash
ansible-config dump --only-changed
```

**Check** · Review groups and membership.

```bash
ansible-inventory -i hosts.yml --graph
```

**Check** · Inspect merged host variables privately.

```bash
ansible-inventory -i hosts.yml --host web01
```

**Check** · Preview exactly which hosts match.

```bash
ansible lab -i hosts.yml --list-hosts
```

**Check** · List installed modules.

```bash
ansible-doc -l
```

**Check** · Read module arguments and return values.

```bash
ansible-doc ansible.builtin.copy
```

**Check** · Check available collections.

```bash
ansible-galaxy collection list
```

**Change** · Install reviewed collection pins.

```bash
ansible-galaxy collection install -r requirements.yml
```

**Change** · Create a role skeleton under an existing roles directory.

```bash
ansible-galaxy role init roles/web
```

### Ad hoc checks and changes

**Check** · Test local module execution without SSH.

```bash
ansible localhost -i localhost, -c local -m ansible.builtin.ping
```

**Check** · Verify transport and Python. This does not send ICMP packets.

```bash
ansible lab -i hosts.yml -m ansible.builtin.ping
```

**Check** · Compare operating system families.

```bash
ansible lab -i hosts.yml -m ansible.builtin.setup -a 'filter=ansible_distribution'
```

**Check** · Inspect root filesystem capacity.

```bash
ansible lab -i hosts.yml -m ansible.builtin.command -a 'df -h /'
```

**Check** · Read file metadata and checksum.

```bash
ansible lab -i hosts.yml -m ansible.builtin.stat -a 'path=/etc/hosts'
```

**Check** · Inventory service state.

```bash
ansible lab -i hosts.yml -m ansible.builtin.service_facts
```

**Change** · Install a package on a single approved host.

```bash
ansible web01 -i hosts.yml -b -m ansible.builtin.package -a 'name=nginx state=present'
```

**Change** · Start and enable the service.

```bash
ansible web01 -i hosts.yml -b -m ansible.builtin.service -a 'name=nginx state=started enabled=yes'
```

**Change** · Distribute a nonsecret notice.

```bash
ansible lab -i hosts.yml -m ansible.builtin.copy -a 'src=notice.txt dest=/tmp/lab-notice mode=0644'
```

### Playbooks and Vault

**Check** · Parse without executing tasks.

```bash
ansible-playbook -i hosts.yml site.yml --syntax-check
```

**Check** · Confirm the play targets.

```bash
ansible-playbook -i hosts.yml site.yml --list-hosts
```

**Check** · Review static tasks.

```bash
ansible-playbook -i hosts.yml site.yml --list-tasks
```

**Check** · Discover supported task subsets.

```bash
ansible-playbook -i hosts.yml site.yml --list-tags
```

**Check** · Preview a canary after reviewing tasks that bypass check mode.

```bash
ansible-playbook -i hosts.yml site.yml --check --diff --limit web01
```

**Change** · Apply only selected tasks to a canary.

```bash
ansible-playbook -i hosts.yml site.yml --limit web01 --tags web
```

**Change** · Limit concurrent worker processes to three.

```bash
ansible-playbook -i hosts.yml site.yml --limit lab -f 3
```

**Change** · Confirm each task interactively.

```bash
ansible-playbook -i hosts.yml site.yml --step
```

**Change** · Create a new encrypted variable file.

```bash
ansible-vault create secrets.yml
```

**Change** · Edit through Vault with a secure editor.

```bash
ansible-vault edit secrets.yml
```

**Change** · Change the vault password after arranging recovery.

```bash
ansible-vault rekey secrets.yml
```

**Change** · Run the trusted playbook with an interactive vault prompt.

```bash
ansible-playbook -i hosts.yml site.yml --ask-vault-pass --limit lab
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `hosts` | Inventory pattern |
| `connection` | Transport used for tasks |
| `copy` | Manage file contents |
| `assert` | Check a condition |

## Before you start

Ansible Core on a POSIX control machine. The inventory targets only localhost. The playbook writes one file beside itself.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `inventory.ini`

```ini
[demo]
localhost ansible_connection=local
```

### `site.yml`

```yaml
- name: Publish local status
  hosts: demo
  gather_facts: false
  vars:
    channel: preview
  tasks:
    - name: Validate the channel
      ansible.builtin.assert:
        that:
          - channel in ['preview', 'stable']
    - name: Write release marker
      ansible.builtin.copy:
        dest: "{{ playbook_dir }}/channel.txt"
        content: "{{ channel }}\n"
        mode: "0644"
```

## Inspect the proposed change

```bash
ansible-inventory -i inventory.ini --graph
ansible-playbook -i inventory.ini site.yml --syntax-check
ansible-playbook -i inventory.ini site.yml --check --diff
```

The inventory should show one local host. In a clean folder the copy task predicts a change while leaving the file absent.

## Prove repeatability

```bash
ansible-playbook -i inventory.ini site.yml
ansible-playbook -i inventory.ini site.yml
cat channel.txt
ansible-playbook -i inventory.ini site.yml -e channel=stable --check --diff
```

Expect `changed=0` on the second pass. The final preview shows a one-line difference without replacing preview.

## Troubleshooting

**No hosts matched** — Check the demo group and specify the inventory with -i on every invocation.

**File changes every time** — Compare trailing newlines, permissions and variables. Avoid timestamps in files intended to remain stable.

## Further reading

[Ansible documentation](https://docs.ansible.com/ansible/latest/collections/ansible/builtin/copy_module.html)


## Practice lab

### The second run still reports changes

Apply a playbook twice against a disposable local inventory. Identify the first task that changes on every run. Compare the desired file bytes and permissions, watch for variable timestamps and check whether a handler restarts a service unnecessarily.

## Ansible reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Vault guide

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/vault_guide/index.rst)

Making Open Source More Inclusive

Red Hat is committed to replacing problematic language in our code, documentation, and web properties. We are beginning with these four terms: master, slave, blacklist, and whitelist. We ask that you open an issue or pull request if you come upon a term that we have missed.

Encrypting content and files with Ansible vault.

Using encrypted variables and files.

## Intro adhoc

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/command_guide/intro_adhoc.rst)

### Introduction to ad hoc commands

An Ansible ad hoc command uses the `/usr/bin/ansible` command-line tool to automate a single task on one or more managed nodes. ad hoc commands are quick and easy, but they are not reusable. So why learn about ad hoc commands? ad hoc commands demonstrate the simplicity and power of Ansible. The concepts you learn here will port over directly to the playbook language. Before reading and executing these examples, please read intro_inventory.

ad hoc commands are great for tasks you repeat rarely. For example, if you want to power off all the machines in your lab when you go on vacation, you could execute a quick one-liner in Ansible without writing a playbook. An ad hoc command looks like this:

```bash
$ ansible [pattern] -m [module] -a "[module options]"
```

The `-a` option accepts options either through the `key=value` syntax or a JSON string starting with `{` and ending with `}` for more complex option structure. You can learn more about patterns and modules on other pages.

### Use cases for ad hoc tasks

ad hoc tasks can be used to reboot servers, copy files, manage packages and users, and much more. You can use any Ansible module in an ad hoc task. ad hoc tasks, like playbooks, use a declarative model, calculating and executing the actions required to reach a specified final state. They achieve a form of idempotence by checking the current state before they begin and doing nothing unless the current state is different from the specified final state.

### Rebooting servers

The default module for the `ansible` command-line utility is the ansible.builtin.command module. You can use an ad hoc task to call the command module and reboot all web servers in Atlanta, 10 at a time. Before Ansible can do this, you must have all servers in Atlanta listed in a group called [atlanta] in your inventory, and you must have working SSH credentials for each machine in that group. To reboot all the servers in the [atlanta] group:

```bash
$ ansible atlanta -a "/sbin/reboot"
```

By default, Ansible uses only five simultaneous processes. If you have more hosts than the value set for the fork count, it can increase the time it takes for Ansible to communicate with the hosts. To reboot the [atlanta] servers with 10 parallel forks:

```bash
$ ansible atlanta -a "/sbin/reboot" -f 10
```

/usr/bin/ansible will default to running from your user account. To connect as a different user:

```bash
$ ansible atlanta -a "/sbin/reboot" -f 10 -u username
```

Rebooting probably requires privilege escalation. You can connect to the server as `username` and run the command as the `root` user by using the become keyword:

```bash
$ ansible atlanta -a "/sbin/reboot" -f 10 -u username --become [--ask-become-pass]
```

If you add `--ask-become-pass` or `-K`, Ansible prompts you for the password to use for privilege escalation (sudo/su/pfexec/doas/etc).

So far all our examples have used the default 'command' module. To use a different module, pass `-m` for module name. For example, to use the ansible.builtin.shell module :

```bash
$ ansible raleigh -m ansible.builtin.shell -a 'echo $TERM'
```

### Managing files

If you plan to repeat a task like this, use the ansible.builtin.template module in a playbook.

The ansible.builtin.file module allows changing ownership and permissions on files. These same options can be passed directly to the `copy` module as well:

```bash
$ ansible webservers -m ansible.builtin.file -a "dest=/srv/foo/a.txt mode=600"
$ ansible webservers -m ansible.builtin.file -a "dest=/srv/foo/b.txt mode=600 owner=mdehaan group=mdehaan"
```

The `file` module can also create directories, similar to `mkdir -p`:

```bash
$ ansible webservers -m ansible.builtin.file -a "dest=/path/to/c mode=755 owner=mdehaan group=mdehaan state=directory"
```

### Managing packages

You might also use an ad hoc task to install, update, or remove packages on managed nodes using a package management module such as `yum`. Package management modules support common functions to install, remove, and generally manage packages. Some specific functions for a package manager might not be present in the Ansible module since they are not part of general package management.

Ansible has modules for managing packages under many platforms. If there is no module for your package manager, you can install packages using the command module or create a module for your package manager.

### Gathering facts

You can also filter this output to display only certain facts, see the ansible.builtin.setup module documentation for details.

### Check mode

In check mode, Ansible does not make any changes to remote systems. Ansible prints the commands only. It does not run the commands.

Enabling check mode (`-C` or `--check`) in the above command means Ansible does not actually create or update the `/root/bar.txt` file on any remote systems.

### Patterns and ad-hoc commands

Now that you understand the basic elements of Ansible execution, you are ready to learn to automate repetitive tasks using Ansible Playbooks.

## Playbooks tags

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/playbook_guide/playbooks_tags.rst)

### Adding tags with the tags keyword

You can add tags to a single task or include. You can also add tags to multiple tasks by defining them at the level of a block, play, role, or import. The keyword `tags` addresses all these use cases. The `tags` keyword always defines tags and adds them to tasks; it does not select or skip tasks for execution. You can only select or skip tasks based on tags at the command line when you run a playbook. See using_tags for more details.

### Adding tags to individual tasks

If you ran these four tasks in a playbook with `--tags ntp`, Ansible would run the three tasks tagged `ntp` and skip the one task that does not have that tag.

### Adding tags to handlers

Handlers are a special case of tasks that only execute when notified, as such they ignore all tags and cannot be selected for nor against.

### Adding tags to blocks

Be mindful that `tag` selection supersedes most other logic, including `block` error handling. Setting a tag on a task in a `block` but not in the `rescue` or `always` section will prevent those from triggering if your tags selection does not cover the tasks in those sections.

```yaml
- block:
  - debug: msg=run with tag, but always fail
    failed_when: true
    tags: example

  rescue:
  - debug: msg=I always run because the block always fails, except if you select to only run 'example' tag

  always:
  - debug: msg=I always run, except if you select to only run 'example' tag
```

This example runs all 3 tasks if called without specifying `--tags` but only runs the first task if you run with `--tags example`.

### Adding tags to roles

When you incorporate a role in your playbook statically with the `roles` keyword, Ansible adds any tags you define to all the tasks in the role. For example:

```yaml
roles:
  - role: webserver
    vars:
      port: 5000
    tags: [ web, foo ]
```

### Adding tags to includes

You can apply tags to dynamic includes in a playbook. As with tags on an individual task, tags on an `include_*` task apply only to the include itself, not to any tasks within the included file or role. If you add `mytag` to a dynamic include, then run that playbook with `--tags mytag`, Ansible runs the include itself, runs any tasks within the included file or role tagged with `mytag`, and skips any tasks within the included file or role without that tag. See selective_reuse for more details.

You add tags to includes the same way you add tags to any other task:

```yaml
---
# file: roles/common/tasks/main.yml

- name: Dynamic reuse of database tasks
  include_tasks: db.yml
  tags: db
```

You can add a tag only to the dynamic include of a role. In this example, the `foo` tag will `not` apply to tasks inside the `bar` role:

### Adding tags to imports

You can also apply a tag or tags to all the tasks imported by the static `import_role` and `import_tasks` statements:

```yaml
---
- hosts: webservers
  tasks:
    - name: Import the foo role
      import_role:
        name: foo
      tags:
        - bar
        - baz

    - name: Import tasks from foo.yml
      import_tasks: foo.yml
      tags: [ web, foo ]
```

By default, Ansible does not apply tag inheritance to dynamic reuse with `include_role` and `include_tasks`. If you add tags to an include, they apply only to the include itself, not to any tasks in the included file or role. This allows you to execute selected tasks within a role or task file - see selective_reuse when you run your playbook.

If you want tag inheritance, you probably want to use imports. However, using both includes and imports in a single playbook can lead to difficult-to-diagnose bugs. For this reason, if your playbook uses `include_*` to reuse roles or tasks, and you need tag inheritance on one include, Ansible offers two workarounds. You can use the `apply` keyword:

Or you can use a block:

### Special tags

Ansible reserves several tag names for special behavior: `always`, `never`, `tagged`, `untagged` and `all`. Both `always` and `never` are mostly for use in tagging the tasks themselves, the other three are used when selecting which tags to run or skip.

### Always and Never

Ansible reserves several tag names for special behavior, two of which are `always` and `never`. If you assign the `always` tag to a task or play, Ansible will always run that task or play, unless you specifically skip it (`--skip-tags always`) or another tag defined on that task.

If you assign the `never` tag to a task or play, Ansible skips that task or play unless you specifically request it (`--tags never`) or another tag defined for that task.

The rarely-used debug task in the example above only runs when you specifically request the `debug` or `never` tags.

### Selecting or skipping tags when you run a playbook

Once you have added tags to your tasks, includes, blocks, plays, roles, and imports, you can selectively execute or skip tasks based on their tags when you run ansible-playbook. Ansible runs or skips all tasks with tags that match the tags you pass at the command line. If you have added a tag at the block or play level, with `roles`, or with an import, that tag applies to every task within the block, play, role, or imported role or file. If you have a role with several tags and you want to call subsets of the role at different times, either use it with dynamic includes, or split the role into multiple roles.

## Intro patterns

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/inventory_guide/intro_patterns.rst)

When you execute Ansible through an ad hoc command or by running a playbook, you must choose which managed nodes or groups you want to execute against. Patterns let you run commands and playbooks against specific hosts and/or groups in your inventory. An Ansible pattern can refer to a single host, an IP address, an inventory group, a set of groups, or all hosts in your inventory. Patterns are highly flexible - you can exclude or require subsets of hosts, use wildcards or regular expressions, and more. Ansible executes on all inventory hosts included in the pattern.

### Using patterns

You use a pattern almost any time you execute an ad hoc command or a playbook. The pattern is the only element of an ad hoc command that has no flag. It is usually the second element:

```bash
ansible <pattern> -m <module_name> -a "<module options>"
```

In a playbook, the pattern is the content of the `hosts:` line for each play:

```yaml
- name: <play_name>
  hosts: <pattern>
```

Since you often want to run a command or playbook against multiple hosts at once, patterns often refer to inventory groups. Both the ad hoc command and the playbook above will execute against all machines in the `webservers` group.

### Common patterns

This table lists common patterns for targeting inventory hosts and groups.

Description Pattern(s) Targets

All hosts all (or *)

Multiple groups webservers:dbservers all hosts in webservers plus all hosts in dbservers

Excluding groups webservers:!atlanta all hosts in webservers except those in atlanta

Intersection of groups webservers:&staging any hosts in webservers that are also in staging

Once you know the basic patterns, you can combine them. This example:

```yaml
webservers:dbservers:&staging:!phoenix
```

targets all machines in the groups 'webservers' and 'dbservers' that are also in the group 'staging', except for any machines in the group 'phoenix'.

You can use wildcard patterns with FQDNs or IP addresses, as long as the hosts are named in your inventory by FQDN or IP address:

```yaml
192.0.*
*.example.com
*.com
```

You can mix wildcard patterns and groups at the same time:

```yaml
one*.com:dbservers
```

### Limitations of patterns

Patterns depend on inventory. If a host or group is not listed in your inventory, you cannot use a pattern to target it. If your pattern includes an IP address or hostname that does not appear in your inventory, you will see an error like this:

```text
[WARNING]: No inventory was parsed, only implicit localhost is available
[WARNING]: Could not match supplied host pattern, ignoring: *.not_in_inventory.com
```

Your pattern must match your inventory syntax. If you define a host as an alias:

```yaml
atlanta:
  hosts:
    host1:
      http_port: 80
      maxRequestsPerChild: 808
      ansible_host: 127.0.0.2
```

you must use the alias in your pattern. In the example above, you must use `host1` in your pattern. If you use the IP address, you will once again get the error:

```console
[WARNING]: Could not match supplied host pattern, ignoring: 127.0.0.2
```

### Pattern processing order

Host in/is (a or b) AND host in/is all(c) AND host NOT in/is all(d, e).

Host in/is (a or b) AND host in/is all(c) AND host NOT in/is all(e, d).

### Advanced pattern options

The common patterns described above will meet most of your needs, but Ansible offers several other ways to define the hosts and groups you want to target.

### Using group position in patterns

you can use subscripts to select individual hosts or ranges within the webservers group.

Slicing at specific items """""""""""""""""""""""""

Result: `i-th` item of `s` where the indexing origin is `0`

If *i* is negative, the index is relative to the end of sequence *s*: `len(s) + i` is substituted. However `-0` is `0`.

Slicing with start and end points """""""""""""""""""""""""""""""""

Result: slice of `s` from `i` to `j`

The slice of *s* from *i* to *j* is defined as the sequence of items with index *k* such that `i &lt;= k &lt;= j`. If *i* is omitted, use `0`. If *j* is omitted, use `len(s)`. The slice omitting both *i* and *j*, results in an invalid host pattern. If *i* is greater than *j*, the slice is empty. If *i* is equal to *j*, the *s[i]* is substituted.

### Patterns and ad-hoc commands

You can change the behavior of the patterns defined in ad-hoc commands using command-line options. You can also limit the hosts you target on a particular run with the `--limit` flag.

Limit to multiple hosts

Negated limit. Note that single quotes MUST be used to prevent bash interpolation.

Limit to host group

## Playbooks intro

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/playbook_guide/playbooks_intro.rst)

### Ansible playbooks

Ansible Playbooks provide a repeatable, reusable, simple configuration management and multimachine deployment system that is well suited to deploying complex applications. If you need to execute a task with Ansible more than once, you can write a playbook and put the playbook under source control. You can then use the playbook to push new configurations or confirm the configuration of remote systems.

Orchestrate steps of any manual ordered process on multiple sets of machines in a defined order.

Launch tasks synchronously or asynchronously.

### Playbook syntax

You express playbooks in YAML format with a minimum of syntax. If you are not familiar with YAML, review the yaml_syntax overview and consider installing an add-on for your text editor (see other_tools_and_programs) to help you write clean YAML syntax in your playbooks.

A playbook consists of one or more 'plays' in an ordered list. The terms 'playbook' and 'play' are sports analogies. Each play executes part of the overall goal of the playbook, running one or more tasks. Each task calls an Ansible module.

### Playbook execution

The managed nodes to target, using a pattern.

At least one task to execute.

For Ansible 2.10 and later, you should use the fully-qualified collection name (FQCN) in your playbooks. Using the FQCN ensures that you have selected the correct module, because multiple collections can contain modules with the same name. For example, `user`. See collections_using_playbook.

Your playbook can include more than just a hosts line and tasks. For example, the playbook above sets a `remote_user` for each play. The `remote_user` is the user account for the SSH connection. You can add other playbook_keywords at the playbook, play, or task level to influence how Ansible behaves. Playbook keywords can control the connection plugin, whether to use privilege escalation, how to handle errors, and more. To support a variety of environments, you can set many of these parameters as command-line flags in your Ansible configuration, or in your inventory. Learning the precedence rules for these sources of data helps you as you expand your Ansible ecosystem.

### Task execution

By default, Ansible executes each task in order, one at a time, against all machines matched by the host pattern. Each task executes a module with specific arguments. After a task has executed on all target machines, Ansible moves to the next task. You can use strategies to change this default behavior. Within each play, Ansible applies the same task directives to all hosts. If a task fails on a host, Ansible removes that host from the rotation for the rest of the playbook.

When you run a playbook, Ansible returns information about connections, the `name` lines of all your plays and tasks, whether each task has succeeded or failed on each machine, and whether each task has made a change on each machine. At the bottom of the playbook execution, Ansible provides a summary of the nodes that were targeted and how they performed. General failures and fatal "unreachable" communication attempts are kept separate in the counts.

### Desired state and idempotency

Most Ansible modules check whether the desired final state has already been achieved and exit without performing any actions if that state has been achieved. Repeating the task does not change the final state. Modules that behave this way are 'idempotent'. Whether you run a playbook once or multiple times, the outcome should be the same. However, not all playbooks and not all modules behave this way. If you are unsure, test your playbooks in a sandbox environment before running them multiple times in production.

### Running playbooks

To run your playbook, use the ansible-playbook command.

```bash
ansible-playbook playbook.yml -f 10
```

Use the `--verbose` flag when running your playbook to see detailed output from successful and unsuccessful tasks.

### Running playbooks in check mode

The Ansible check mode allows you to execute a playbook without applying any alterations to your systems. You can use check mode to test playbooks before you implement them in a production environment.

To run a playbook in check mode, pass the `-C` or `--check` flag to the `ansible-playbook` command:

```bash
ansible-playbook --check playbook.yaml
```

Executing this command runs the playbook normally. Instead of implementing any modifications, Ansible provides a report on the changes it would have made. This report includes details such as file modifications, command execution, and module calls.

Check mode offers a safe and practical approach to examine the functionality of your playbooks without risking unintended changes to your systems. Check mode is also a valuable tool for troubleshooting playbooks that are not functioning as expected.

### Ansible-Pull

You can invert the Ansible architecture so that nodes check in to a central location instead of you pushing configuration out to them.

## Playbooks loops

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/playbook_guide/playbooks_loops.rst)

### Loops

Ansible offers the `loop`, `with_`, and `until` keywords to execute a task multiple times. Examples of commonly-used loops include changing ownership on several files and/or directories with the file module, creating multiple users with the user module, and repeating a polling step until a certain result is reached.

### Comparing loops

The normal use case for `until` has to do with tasks that are likely to fail, while `loop` and `with_` are meant for repeating tasks with slight variations.

The `loop` and `with_` will run the task once per item in the list used as input, while `until` will rerun the task until a condition is met. For programmers the former are "for loops" and the latter is a "while/until loop".

The `with_` keywords rely on lookup_plugins - even `items` is a lookup.

The `loop` keyword is equivalent to `with_list`, and is the best choice for simple loops.

The `loop` keyword will not accept a string as input, see query_vs_lookup.

The `until` keyword accepts an 'end conditional' (expression that returns `True` or `False`) that is "implicitly templated" (no need for ` `), commonly based on the variable you `register` for the task.

`loop_control` affects both `loop` and `with_`, but not `until`, which has its own companion keywords: `retries` and `delay`.

Generally speaking, any use of `with_*` covered in migrating_to_loop can be updated to use `loop`.

Be careful when changing `with_items` to `loop`, as `with_items` performs implicit single-level flattening. You may need to use `| flatten(1)` with `loop` to match the exact outcome. For example, to get the same output as:

```yaml
with_items:
  - 1
  - [2,3]
  - 4
```

it is cleaner to keep

```yaml
with_fileglob: '*.txt'
```

### Iterating over a simple list

Repeated tasks can be written as standard loops over a simple list of strings. You can define the list directly in the task.

You can define the list in a variables file, or in the 'vars' section of your play, then refer to the name of the list in the task.

Either of these examples would be the equivalent of

```yaml
- name: Add user testuser1
  ansible.builtin.user:
    name: "testuser1"
    state: present
    groups: "wheel"

- name: Add user testuser2
  ansible.builtin.user:
    name: "testuser2"
    state: present
    groups: "wheel"
```

You can pass a list directly to a parameter for some plugins. Most of the packaging modules, like yum and apt, have this capability. When available, passing the list to a parameter is better than looping over the task. For example

name: Optimal yum ansible.builtin.yum: name: " " state: present

name: Non-optimal yum, slower and may cause issues with interdependencies ansible.builtin.yum: name: " " state: present loop: " "

Check the module documentation to see if you can pass a list to any particular module's parameter(s).

### Iterating over a list of hashes

When combining conditionals with a loop, the `when:` statement is processed separately for each item. See the_when_statement for examples.

### Iterating over a dictionary

name: Using dict2items ansible.builtin.debug: msg: " : " loop: " " vars: server_configs: web_01: ip_address: "10.1.1.50" role: "frontend" db_01: ip_address: "10.1.1.100" role: "backend_db"

This example iterates over `server_configs` and prints the key and selected nested fields.

If the values in the dictionary are themselves dictionaries (for example, each group maps to a dict containing a `gid`), remember that after applying `dict2items` each loop item has two attributes: `item.key` and `item.value`. Access nested fields via `item.value.`.

### Registering variables with a loop

You can register the output of a loop as a variable. For example

When you use `register` with a loop, the data structure placed in the variable will contain a `results` attribute that is a list of all responses from the module. This differs from the data structure returned when using `register` without a loop. The `changed`/`failed`/`skipped` attribute that's beside the `results` will represent the overall state. `changed`/`failed` will be `true` if at least one of the iterations triggered a change/failed, while `skipped` will be `true` only if all iterations were skipped.

Subsequent loops over the registered variable to inspect the results may look like

name: Fail if return code is not 0 ansible.builtin.fail: msg: "The command () did not have a 0 return code" when: item.rc != 0 loop: " "

During iteration, the result of the current item will be placed in the variable.

two register: echo changed_when: echo.stdout != "one"

You can also use register projections to access task results without registering a variable, or to register multiple variables at once. See registered_variables for details.

The result of the current item during iteration is also accessible in the `result` property of the implicit variable `_task`. This allows for accessing loop item results without registering a variable.

two changed_when: _task.result.stdout != "one"

To access the full, accumulated loop result list during iteration, the `loop_result` property of the `_task` implicit variable may be used.

Register projection expressions are evaluated after the task completes, so `default` is not needed when accessing `_task.loop_result` if the registered variables are only used after the task. However, if a registered projection variable will be used in a conditional during iteration, `default` must be used in the register expression itself because the variable does not exist on the first iteration.

## Playbooks reuse

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/playbook_guide/playbooks_reuse.rst)

### Reusing Ansible artifacts

You can write a simple playbook in one very large file, and most users learn the one-file approach first. However, breaking your automation work up into smaller files is an excellent way to organize complex sets of tasks and reuse them. Smaller, more distributed artifacts let you reuse the same variables, tasks, and plays in multiple playbooks to address different use cases. You can use distributed artifacts across multiple parent playbooks or even multiple times within one playbook. For example, you might want to update your customer database as part of several different playbooks. If you put all the tasks related to updating your database in a tasks file or a role, you can reuse them in many playbooks while only maintaining them in one place.

### Creating reusable files and roles

Ansible offers four distributed, reusable artifacts: variables files, task files, playbooks, and roles.

A variables file contains only variables.

A task file contains only tasks.

A playbook contains at least one play, and may contain variables, tasks, and other content. You can reuse tightly focused playbooks, but you can only reuse them statically, not dynamically.

A role contains a set of related tasks, variables, defaults, handlers, and even modules or other plugins in a defined file-tree. Unlike variables files, task files, or playbooks, roles can be easily uploaded and shared through Ansible Galaxy. See playbooks_reuse_roles for details about creating and using roles.

### Reusing playbooks

You can incorporate multiple playbooks into a main playbook. However, you can only use imports to reuse playbooks. For example:

```yaml
- import_playbook: webservers.yml
- import_playbook: databases.yml
```

Importing incorporates playbooks in other playbooks statically. Ansible runs the plays and tasks in each imported playbook in the order they are listed, just as if they had been defined directly in the main playbook.

If you run this playbook with `ansible-playbook my_playbook -e import_from_extra_var=other_playbook.yml`, Ansible imports both one_playbook.yml and other_playbook.yml.

### When to turn a playbook into a role

For some use cases, simple playbooks work well. However, starting at a certain level of complexity, roles work better than playbooks. A role lets you store your defaults, handlers, variables, and tasks in separate directories, instead of in a single long document. Roles are easy to share on Ansible Galaxy. For complex use cases, most users find roles easier to read, understand, and maintain than all-in-one playbooks.

### Reusing files and roles

Ansible offers two ways to reuse files and roles in a playbook: dynamic and static.

You can still use the bare roles keyword at the play level to incorporate a role in a playbook statically. However, the bare include keyword, once used for both task files and playbook-level includes, is now deprecated.

Including roles, tasks, or variables adds them to a playbook dynamically. Ansible processes included files and roles as they come up in a playbook, so included tasks can be affected by the results of earlier tasks within the top-level playbook. Included roles and tasks are similar to handlers - they may or may not run, depending on the results of other tasks in the top-level playbook.

The primary advantage of using `include_*` statements is looping. When a loop is used with an include, the included tasks or roles will be executed once for each item in the loop.

The file names for included roles, tasks, and vars are templated before inclusion.

You can pass variables into includes. See ansible_variable_precedence

Importing roles, tasks, or playbooks adds them to a playbook statically. Ansible pre-processes imported files and roles before it runs any tasks in a playbook, so imported content is never affected by other tasks within the top-level playbook.

The file names for imported roles and tasks support templating, but the variables must be available when Ansible is pre-processing the imports. This can be done with the `vars` keyword or by using `--extra-vars`.

You can pass variables to imports. You must pass variables if you want to run an imported file more than once in a playbook. For example:

```yaml
tasks:
- import_tasks: wordpress.yml
  vars:
    wp_user: timmy

- import_tasks: wordpress.yml
  vars:
    wp_user: alice

- import_tasks: wordpress.yml
  vars:
    wp_user: bob
```

Each approach to reusing distributed Ansible artifacts has advantages and limitations. You may choose dynamic reuse for some playbooks and static reuse for others. Although you can use both dynamic and static reuse in a single playbook, it is best to select one approach per playbook. Mixing static and dynamic reuse can introduce difficult-to-diagnose bugs into your playbooks. This table summarizes the main differences so you can choose the best approach for each playbook you create.

Type of reuse Dynamic Static

When processed At runtime, when encountered Pre-processed during playbook parsing

Task or play All includes are tasks `import_playbook` cannot be a task

Task options Apply only to include task itself Apply to all child tasks in import

## Intro inventory

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/inventory_guide/intro_inventory.rst)

### How to build your inventory

Ansible automates tasks on managed nodes or "hosts" in your infrastructure by using a list or group of lists known as inventory. Ansible composes its inventory from one or more 'inventory sources'. While one of these sources can be the list of host names you pass at the command line, most Ansible users create inventory files. Your inventory defines the managed nodes you automate and the variables associated with those hosts. You can also specify groups. Groups allow you to reference multiple associated hosts to target for your automation or to define variables in bulk. Once you define your inventory, you use patterns to select the hosts or groups you want Ansible to run against.

The simplest inventory is a single file that contains a list of hosts and groups. The default location for this file is `/etc/ansible/hosts`. You can specify a different inventory source or sources at the command line by using the `-i ` option or by using the configuration system.

You can generate an inventory dynamically. For example, you can use an inventory plugin to list resources in one or more cloud providers or other sources. See intro_dynamic_inventory.

You can use multiple sources for inventory, including both dynamic inventory and static files. See using_multiple_inventory_sources.

You can create a directory with multiple inventory sources, static or dynamic. See inventory_directory.

The following YAML snippets include an ellipsis (...) to indicate that the snippets are part of a larger YAML file. You can find out more about YAML syntax at yaml_basics.

You can create your inventory file in one of many formats, depending on the inventory plugins you have. The most common formats are INI and YAML because Ansible includes built-in support for them. This introduction focuses on these two formats, but many other formats and sources are possible.

A basic INI `/etc/ansible/hosts` might look like this:

```text
mail.example.com

[webservers]
foo.example.com
bar.example.com

[dbservers]
one.example.com
two.example.com
three.example.com
```

The headings in brackets are group names. You can use group names to classify hosts and to decide which hosts you are controlling at what times and for what purpose. Group names should follow the same guidelines as valid_variable_names.

Here's the same basic inventory file in YAML format:

```yaml
ungrouped:
  hosts:
    mail.example.com:
webservers:
  hosts:
    foo.example.com:
    bar.example.com:
dbservers:
  hosts:
    one.example.com:
    two.example.com:
    three.example.com:
```

### Default groups

Even if you do not define any groups in your inventory, Ansible creates two default groups: `all` and `ungrouped`. The `all` group contains every host. The `ungrouped` group contains all hosts that do not belong to any other group. Every host always belongs to at least two groups (`all` and `ungrouped`, or `all` and another group). For example, in the basic inventory above, the host `mail.example.com` belongs to the `all` and `ungrouped` groups. The host `two.example.com` belongs to the `all` and `dbservers` groups. Although `all` and `ungrouped` are always present, they can be implicit and might not appear in group listings like `group_names`.

### Hosts in multiple groups

What - An application, stack, or microservice (for example, database servers, web servers, and so on).

Where - A datacenter or region, to talk to local DNS, storage, and so on (for example, east, west).

When - The development stage, to avoid testing on production resources (for example, prod, test).

As the example shows, `one.example.com` exists in the `dbservers`, `east`, and `prod` groups.

You can create parent/child relationships among groups. Parent groups are also known as nested groups or groups of groups. For example, if all your production hosts are already in groups such as `atlanta_prod` and `denver_prod`, you can create a `production` group that includes those smaller groups. This approach reduces maintenance because you add or remove hosts from the parent group by editing the child groups.

In INI format, use the `:children` suffix.

In YAML format, use the `children:` entry.

Any host that is a member of a child group is automatically a member of the parent group.

A group can have multiple parents and children, but not circular relationships.

A host can be in multiple groups, but Ansible processes only one instance of the host at runtime. Ansible merges the data from multiple groups.

Hosts and groups are always 'global'. If you define a host or group more than once under different 'branches' or 'instances', the host or group remains the same entity. Defining a host or group more than once either adds new information to it or overwrites any conflicting information with the latest definition.

### Adding ranges of hosts

Some plugins, like YAML and INI, support adding ranges of hosts. If you have many hosts with a similar pattern, you can add the hosts as a range rather than listing each hostname separately:

```text
[webservers]
www[01:50].example.com
```

## Playbooks blocks

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/playbook_guide/playbooks_blocks.rst)

### Blocks

Blocks create logical groups of tasks. Blocks also offer ways to handle task errors, similar to exception handling in many programming languages.

### Grouping tasks with blocks

All tasks in a block inherit directives applied at the block level. Most of what you can apply to a single task (with the exception of loops) can be applied at the block level, so blocks make it much easier to set data or directives common to the tasks. The directive does not affect the block itself, it is only inherited by the tasks enclosed by a block. For example, a `when` statement is applied to the tasks within a block, not to the block itself.

All tasks in a block, including the ones included through `include_role`, inherit directives applied at the block level.

Names for blocks have been available since Ansible 2.3. We recommend using names in all tasks, within blocks or elsewhere, for better visibility into the tasks being executed when you run the playbook.

### Handling errors with blocks

You can control how Ansible responds to task errors using blocks with `rescue` and `always` sections.

Errors caused by invalid task definitions and unreachable hosts do not trigger the `rescue` or `always` sections of a block.

Rescue blocks specify tasks to run when an earlier task in a block fails. This approach is similar to exception handling in many programming languages. Ansible only runs rescue blocks after a task returns a 'failed' state.

```yaml

 tasks:
   - name: Handle the error
     block:
       - name: Print a message
         ansible.builtin.debug:
           msg: 'I execute normally'

       - name: Force a failure
         ansible.builtin.command: /bin/false

       - name: Never print this
         ansible.builtin.debug:
           msg: 'I never execute, due to the above task failing, :-('
     rescue:
       - name: Print when errors
         ansible.builtin.debug:
           msg: 'I caught an error, can do stuff here to fix it, :-)'
```

You can also add an `always` section to a block. Tasks in the `always` section run no matter what the task status of the previous block is.

```yaml

 tasks:
   - name: Always do X
     block:
       - name: Print a message
         ansible.builtin.debug:
           msg: 'I execute normally'

       - name: Force a failure
         ansible.builtin.command: /bin/false

       - name: Never print this
         ansible.builtin.debug:
           msg: 'I never execute :-('
     always:
       - name: Always do this
         ansible.builtin.debug:
           msg: "This always executes, :-)"
```

Together, these elements offer complex error handling.

The tasks in the `block` execute normally. If any tasks in the block return `failed`, the `rescue` section executes tasks to recover from the error. The `always` section runs regardless of the results of the `block` and `rescue` sections.

If an error occurs in the block and the rescue task succeeds, Ansible reverts the failed status of the original task for the run and continues to run the play as if the original task had succeeded. The rescued task is considered successful and does not trigger `max_fail_percentage` or `any_errors_fatal` configurations. However, Ansible still reports a failure in the playbook statistics.

You can use blocks with `flush_handlers` in a rescue task to ensure that all handlers run even if an error occurs:

```yaml

 tasks:
   - name: Attempt and graceful roll back demo
     block:
       - name: Print a message
         ansible.builtin.debug:
           msg: 'I execute normally'
         changed_when: true
         notify: Run me even after an error

       - name: Force a failure
         ansible.builtin.command: /bin/false
     rescue:
       - name: Make sure all handlers run
         meta: flush_handlers
 handlers:
    - name: Run me even after an error
      ansible.builtin.debug:
        msg: 'This handler runs even on error'
```

ansible_failed_task The task that returned 'failed' and triggered the rescue. For example, to get the name use `ansible_failed_task.name`.

These can be inspected in the `rescue` section:

```yaml

 tasks:
   - name: Attempt and graceful roll back demo
     block:
       - name: Do Something
         ansible.builtin.shell: grep $(whoami) /etc/hosts

       - name: Force a failure, if previous one succeeds
         ansible.builtin.command: /bin/false
     rescue:
       - name: All is good if the first task failed
         when: ansible_failed_task.name == 'Do Something'
         ansible.builtin.debug:
           msg: All is good, ignore error as grep could not find 'me' in hosts

       - name: All is good if the second task failed
         when: "'/bin/false' in ansible_failed_result.cmd | d([])"
         ansible.builtin.fail:
           msg: It is still false!!!
```

In `ansible-core` 2.14 or later, both variables are propagated from an inner block to an outer `rescue` portion of a block when nesting blocks.

## Playbooks handlers

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/playbook_guide/playbooks_handlers.rst)

Sometimes you want a task to run only when a change is made on a machine. For example, you may want to restart a service if a task updates the configuration of that service, but not if the configuration is unchanged. Ansible uses handlers to address this use case. Handlers are tasks that only run when notified.

### Handler example

This playbook, `verify-apache.yml`, contains a single play with a handler.

In this example playbook, the Apache server is restarted by the handler after all tasks are completed in the play.

### Notifying and loops

Tasks can use loops to notify handlers. This is particularly useful when combined with variables to trigger multiple dynamic notifications.

Note that the handlers are triggered if the task as a whole is changed. When a loop is used the changed state is set if any of the loop items are changed. That is, any change triggers all of the handlers.

### Naming handlers

Handlers must be named in order for tasks to be able to notify them using the `notify` keyword.

Alternatively, handlers can utilize the `listen` keyword. Using this handler keyword, handlers can listen on topics that can group multiple handlers as follows:

```yaml
tasks:
  - name: Restart everything
    command: echo "this task will restart the web services"
    notify: "restart web services"

handlers:
  - name: Restart memcached
    service:
      name: memcached
      state: restarted
    listen: "restart web services"

  - name: Restart apache
    service:
      name: apache
      state: restarted
    listen: "restart web services"
```

Notifying the `restart web services` topic results in executing all handlers listening to that topic regardless of how those handlers are named.

This use makes it much easier to trigger multiple handlers. It also decouples handlers from their names, making it easier to share handlers among playbooks and roles (especially when using third-party roles from a shared source such as Ansible Galaxy).

Each handler should have a globally unique name. If multiple handlers are defined with the same name, only the last one loaded into the play (see `handlers_insertion_order`_) can be notified and executed, effectively shadowing all of the previous handlers with the same name.

### Handler insertion order into the play

In case handlers having the same name the last one loaded into the play, as per the above order, can be notified and executed.

### Controlling when handlers run

The `meta: flush_handlers` task triggers any handlers that have been notified at that point in the play.

Once handlers are executed, either automatically after each mentioned section or manually by the `flush_handlers` meta task, they can be notified and run again in later sections of the play.

### Defining when tasks change

You can control when handlers are notified about task changes using the `changed_when` keyword.

If the variable used in the handler name is not available, the entire play fails. Changing that variable mid-play will not result in newly created handler.

name: Set host variables based on distribution include_vars: ".yml"

name: Restart web service ansible.builtin.service: name: " " state: restarted

While handler names can contain a template, `listen` topics cannot.

### Handlers in roles

Handlers from roles are not just contained in their roles but rather inserted into the global scope with all other handlers from a play. As such they can be used outside of the role they are defined in. It also means that their name can conflict with handlers from outside the role. To ensure that a handler from a role is notified as opposed to one from outside the role with the same name, notify the handler by using its name in the following form: `role_name : handler_name`.

Handlers notified within the `roles` section are automatically flushed at the end of the `tasks` section.

### Includes and imports in handlers

Notifying a dynamic include such as `include_task` as a handler results in executing all tasks from within the include. It is not possible to notify a handler defined inside a dynamic include.

### Meta tasks as handlers

Since Ansible 2.14 meta tasks are allowed to be used and notified as handlers. Note that however `flush_handlers` cannot be used as a handler to prevent unexpected behavior.

### Limitations

A handler cannot run `import_role` nor `include_role`. Handlers ignore tags.

## Playbooks checkmode

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/playbook_guide/playbooks_checkmode.rst)

Ansible provides two modes of execution that validate tasks: check mode and diff mode. These modes can be used separately or together. They are useful when you are creating or editing a playbook or role and you want to know what it will do. In check mode, Ansible runs without making any changes on remote systems. Modules that support check mode report the changes they would have made. Modules that do not support check mode report nothing and do nothing. In diff mode, Ansible provides before-and-after comparisons. Modules that support diff mode display detailed information. You can combine check mode and diff mode for detailed validation of your playbook or role.

### Using check mode

Check mode is just a simulation. It will not generate output for tasks that use conditionals based on registered variables (results of prior tasks). However, it is great for validating configuration management playbooks that run on one node at a time. To run a playbook in check mode:

```console
ansible-playbook foo.yml --check
```

### Enforcing or preventing check mode on tasks

To force a task to run in check mode, even when the playbook is called without `--check`, set `check_mode: true`.

To force a task to run in normal mode and make changes to the system, even when the playbook is called with `--check`, set `check_mode: false`.

```yaml
tasks:
  - name: This task will always make changes to the system
    ansible.builtin.command: /something/to/run --even-in-check-mode
    check_mode: false

  - name: This task will never make changes to the system
    ansible.builtin.lineinfile:
      line: "important config"
      dest: /path/to/myconfig.conf
      state: present
    check_mode: true
    register: changes_to_important_config
```

Running single tasks with `check_mode: true` can be useful for testing Ansible modules, either to test the module itself or to test the conditions under which a module would make changes. You can register variables (see playbooks_conditionals) on these tasks for even more detail on the potential changes.

### Using diff mode

The `--diff` option for ansible-playbook can be used alone or with `--check`. When you run in diff mode, any module that supports diff mode reports the changes made or, if used with `--check`, the changes that would have been made. Diff mode is most common in modules that manipulate files (for example, the template module) but other modules might also show 'before and after' information (for example, the user module).

Diff mode produces a large amount of output, so it is best used when checking a single host at a time. For example:

```console
ansible-playbook foo.yml --check --diff --limit foo.example.com
```

## Playbooks variables

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/playbook_guide/playbooks_variables.rst)

### Using variables

Ansible uses variables to manage differences between systems. With Ansible, you can execute tasks and playbooks on multiple systems with a single command. To represent the variations among those different systems, you can create variables with standard YAML syntax, including lists and dictionaries. You can define these variables in your playbooks, in your inventory, in reusable files or roles, or at the command line. You can also create variables during a playbook run by registering the return value of a task as a new variable.

After you create a variable, you can use it in module arguments, in conditional "when" statements, in templates, and in loops.

### Creating valid variable names

Not all strings are valid Ansible variable names. A variable name can only include letters, numbers, and underscores. `Python keywords`_ or playbook keywords are not valid variable names. A variable name cannot begin with a number.

Variable names can begin with an underscore. In many programming languages, variables that begin with an underscore are private. This is not true in Ansible. Ansible treats variables that begin with an underscore the same as any other variable. Do not rely on this convention for privacy or security.

Valid variable names Not valid

`foo_env` playbook keywords such as `environment`

Ansible defines certain variables internally. You cannot define these variables.

Avoid variable names that overwrite Jinja2 global functions listed in working_with_playbooks, such as lookup, query, q, now, and undef.

### Simple variables

Simple variables combine a variable name with a single value. You can use this syntax, and the syntax for lists and dictionaries shown below, in a variety of places. For details about setting variables in inventory, in playbooks, in reusable files, in roles, or at the command line, see setting_variables.

### Defining simple variables

You can define a simple variable using standard YAML syntax. For example:

```text
remote_install_path: /opt/my_app_config
```

### Referencing simple variables

ansible.builtin.template: src: foo.cfg.j2 dest: ' /foo.cfg'

Ansible allows Jinja2 loops and conditionals in templates but not in playbooks. You cannot create a loop of tasks. Ansible playbooks are pure machine-parseable YAML.

### When to quote variables (a YAML gotcha)

If you start a value with ` `, you must quote the whole expression to create valid YAML syntax. If you do not quote the whole expression, the YAML parser cannot interpret the syntax. The parser cannot determine if it is a variable or the start of a YAML dictionary. For guidance on writing YAML, see the yaml_syntax documentation.

### List variables

A list variable combines a variable name with multiple values. You can store the multiple values as an itemized list or in square brackets `[]`, separated with commas.

### Defining variables as lists

You can define variables with multiple values using YAML lists. For example:

```yaml
region:
  - northeast
  - southeast
  - midwest
```

### Referencing list variables

The value of this expression would be "northeast".

### Dictionary variables

A dictionary stores data in key-value pairs. Usually, you use dictionaries to store related data, such as the information contained in an ID or a user profile.

### Defining variables as key-value dictionaries

You can define more complex variables using YAML dictionaries. A YAML dictionary maps keys to values. For example:

```yaml
foo:
  field1: one
  field2: two
```

### Referencing key-value dictionary variables

If you use a variable defined as a key-value dictionary (also called a hash), you can use individual, specific items from that dictionary using either bracket notation or dot notation:

```yaml
foo['field1']
foo.field1
```

### Combining variables

To merge variables that contain lists or dictionaries, you can use the following approaches.

### Registering variables

You can create variables from the output of an Ansible task with the task keyword `register`. You can use the registered variables in any later task in your play. For example:

```yaml
- hosts: web_servers

  tasks:

     - name: Run a shell command and register its output as a variable
       ansible.builtin.shell: /usr/bin/foo
       register: foo_result
       ignore_errors: true

     - name: Run a shell command using output of the previous task
       ansible.builtin.shell: /usr/bin/bar
       when: foo_result.rc == 5
```

For more examples of using registered variables in conditions on later tasks, see playbooks_conditionals. Registered variables may be simple variables, list variables, dictionary variables, or complex nested data structures. The documentation for each module includes a `RETURN` section that describes the return values for that module. To see the values for a particular task, run your playbook with `-v`.

## Playbooks templating

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/playbook_guide/playbooks_templating.rst)

### Templating (Jinja2)

Ansible uses Jinja2 templating to enable dynamic expressions and access to variables and facts. You can use templating with the template module. For example, you can create a template for a configuration file, then deploy that configuration file to multiple environments and supply the correct data (IP address, hostname, version) for each environment. You can also use templating in playbooks directly, by templating task names and more. You can use all the standard filters and tests included in Jinja2. Ansible includes additional specialized filters for selecting and transforming data, tests for evaluating template expressions, and lookup_plugins for retrieving data from external sources such as files, APIs, and databases for use in templating.

All templating happens on the Ansible control node before the task is sent and executed on the target machine. This approach minimizes the package requirements on the target (jinja2 is only required on the control node). It also limits the amount of data Ansible passes to the target machine. Ansible parses templates on the control node and passes only the information needed for each task to the target machine, instead of passing all the data on the control node and parsing it on the target.

Files and data used by the template module must be utf-8 encoded.

### Jinja2 Example

In this example, we want to write the server hostname to its /tmp/hostname.

Our directory looks like this:

```console
├── hostname.yml
├── templates
    └── test.j2
```

playbooks_intro An introduction to playbooks playbook_tips Tips and tricks for playbooks Jinja2 Docs Jinja2 documentation, includes the syntax and semantics of the templates Communication Got questions? Need help? Want to share your ideas? Visit the Ansible communication guide

## Playbooks conditionals

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/playbook_guide/playbooks_conditionals.rst)

### Conditionals

In a playbook, you may want to execute different tasks or have different goals, depending on the value of a fact (data about the remote system), a variable, or the result of a previous task. You may want the value of some variables to depend on the value of other variables. Or you may want to create additional groups of hosts based on whether the hosts match other criteria. You can do all of these things with conditionals.

Ansible uses Jinja2 tests and filters in conditionals. Ansible supports all the standard tests and filters and adds some unique ones as well.

There are many options to control execution flow in Ansible. You can find more examples of supported conditionals at &lt;

### Basic conditionals with when

The simplest conditional statement applies to a single task. Create the task, then add a `when` statement that applies a test. The `when` clause is a raw Jinja2 expression without double curly braces (see jinja2_simple). When you run the task or playbook, Ansible evaluates the test for all hosts. On any host where the test passes (returns a value of True), Ansible runs that task. For example, if you are installing mysql on multiple machines, some of which have SELinux enabled, you might have a task to configure SELinux to allow mysql to run. You would only want that task to run on machines that have SELinux enabled:

```yaml
tasks:
  - name: Configure SELinux to start mysql on any port
    ansible.posix.seboolean:
      name: mysql_connect_any
      state: true
      persistent: true
    when: ansible_selinux.status == "enabled"
    # all variables can be used directly in conditionals without double curly braces
```

### Conditionals based on ansible_facts

You can install a certain package only when the operating system is a particular version.

You can skip configuring a firewall on hosts with internal IP addresses.

You can perform cleanup tasks only when a filesystem is getting full.

```yaml
- name: Show facts available on the system
  ansible.builtin.debug:
    var: ansible_facts
```

Here is a sample conditional based on a fact:

```yaml
tasks:
  - name: Shut down Debian flavored systems
    ansible.builtin.command: /sbin/shutdown -t now
    when: ansible_facts['os_family'] == "Debian"
```

If you have multiple conditions, you can group them with parentheses:

```yaml
tasks:
  - name: Shut down CentOS 6 and Debian 7 systems
    ansible.builtin.command: /sbin/shutdown -t now
    when: (ansible_facts['distribution'] == "CentOS" and ansible_facts['distribution_major_version'] == "6") or
          (ansible_facts['distribution'] == "Debian" and ansible_facts['distribution_major_version'] == "7")
```

You can use logical operators to combine conditions. When you have multiple conditions that all need to be true (that is, a logical `and`), you can specify them as a list:

```yaml
tasks:
  - name: Shut down CentOS 6 systems
    ansible.builtin.command: /sbin/shutdown -t now
    when:
      - ansible_facts['distribution'] == "CentOS"
      - ansible_facts['distribution_major_version'] == "6"
```

If a fact or variable is a string, and you need to run a mathematical comparison on it, use a filter to ensure that Ansible reads the value as an integer:

```yaml
tasks:
  - ansible.builtin.shell: echo "only on Red Hat 6, derivatives, and later"
    when: ansible_facts['os_family'] == "RedHat" and ansible_facts['lsb']['major_release'] | int >= 6
```

### Conditions based on registered variables

You create the name of the registered variable using the `register` keyword. A registered variable always contains the status of the task that created it as well as any output that the task generated. You can use registered variables in templates and action lines as well as in conditional `when` statements. You can access the string contents of the registered variable using `variable.stdout`. For example:

```yaml
- name: Test play
  hosts: all

  tasks:

      - name: Register a variable
        ansible.builtin.shell: cat /etc/motd
        register: motd_contents

      - name: Use the variable in conditional statement
        ansible.builtin.shell: echo "motd contains the word hi"
        when: motd_contents.stdout.find('hi') != -1
```

The string content of a registered variable can be empty. If you want to run another task only on hosts where the stdout of your registered variable is empty, check the registered variable's string contents for emptiness:

```yaml
- name: check registered variable for emptiness
  hosts: all

  tasks:

      - name: List contents of directory
        ansible.builtin.command: ls mydir
        register: contents

      - name: Check contents for emptiness
        ansible.builtin.debug:
          msg: "Directory is empty"
        when: contents.stdout == ""
```

The `default` filter is required in conditionals because they are evaluated during each iteration. In contrast, register projections are evaluated after the task completes, so `default` is not needed there. See playbooks_loops for examples of using `_task.loop_result` in register projections.

## Playbooks error handling

[Source · ansible/ansible-documentation](https://github.com/ansible/ansible-documentation/blob/devel/docs/docsite/rst/playbook_guide/playbooks_error_handling.rst)

### Error handling in playbooks

When Ansible receives a non-zero return code from a command or a failure from a module, by default it stops executing on that host and continues on other hosts. However, in some circumstances, you may want different behavior. Sometimes a non-zero return code indicates success. Sometimes you want a failure on one host to stop execution on all hosts. Ansible provides tools and settings to handle these situations and help you get the behavior, output, and reporting you want.

### Ignoring failed commands

By default, Ansible stops executing tasks on a host when a task fails on that host. You can use `ignore_errors` to continue despite of the failure.

```yaml
- name: Do not count this as a failure
  ansible.builtin.command: /bin/false
  ignore_errors: true
```

The `ignore_errors` directive only works when the task can run and returns a value of 'failed'. It does not make Ansible ignore undefined variable errors, connection failures, execution issues (for example, missing packages), or syntax errors.

### Ignoring unreachable host errors

You can ignore a task failure due to the host instance being 'UNREACHABLE' with the `ignore_unreachable` keyword. Ansible ignores the task errors but continues to execute future tasks against the unreachable host. For example, at the task level:

```yaml
- name: This executes, fails, and the failure is ignored
  ansible.builtin.command: /bin/true
  ignore_unreachable: true

- name: This executes, fails, and ends the play for this host
  ansible.builtin.command: /bin/true
```

And at the playbook level:

```yaml
- hosts: all
  ignore_unreachable: true
  tasks:
  - name: This executes, fails, and the failure is ignored
    ansible.builtin.command: /bin/true

  - name: This executes, fails, and ends the play for this host
    ansible.builtin.command: /bin/true
    ignore_unreachable: false
```

### Resetting unreachable hosts

If Ansible cannot connect to a host, it marks that host as 'UNREACHABLE' and removes it from the list of active hosts for the run. You can use `meta: clear_host_errors` to reactivate all hosts, so subsequent tasks can try to reach them again.

### Handlers and failure

Ansible runs handlers at the end of each play. If a task notifies a handler but another task fails later in the play, by default the handler does *not* run on that host, which may leave the host in an unexpected state. For example, a task could update a configuration file and notify a handler to restart some service. If a task later in the same play fails, the configuration file might be changed but the service will not be restarted.

You can change this behavior with the `--force-handlers` command-line option, by including `force_handlers: True` in a play, or by adding `force_handlers = True` to ansible.cfg. When handlers are forced, Ansible will run all notified handlers on all hosts, even hosts with failed tasks. (Note that certain errors could still prevent the handler from running, such as a host becoming unreachable.)

### Defining failure

Ansible lets you define what "failure" means in each task using the `failed_when` conditional. As with all conditionals in Ansible, lists of multiple `failed_when` conditions are joined with an implicit `and`, meaning the task only fails when *all* conditions are met. If you want to trigger a failure when *any* of the conditions is met, you must define the conditions in a single string with an explicit `or` operator.

For example, to fail when either of two conditions is true:

```yaml
- name: Fail task when either condition is met
  ansible.builtin.command: /usr/bin/example-command
  register: command_result
  failed_when: command_result.rc != 0 or 'ERROR' in command_result.stdout
```

You may check for failure by searching for a word or phrase in the output of a command

```yaml
- name: Fail task when the command error output prints FAILED
  ansible.builtin.command: /usr/bin/example-command -x -y -z
  register: command_result
  failed_when: "'FAILED' in command_result.stderr"
```

or based on the return code

```yaml
- name: Fail task when both files are identical
  ansible.builtin.raw: diff foo/file1 bar/file2
  register: diff_cmd
  failed_when: diff_cmd.rc == 0 or diff_cmd.rc >= 2
```

You can also combine multiple conditions for failure. This task will fail if both conditions are true:

```yaml
- name: Check if a file exists in temp and fail task if it does
  ansible.builtin.command: ls /tmp/this_should_not_be_here
  register: result
  failed_when:
    - result.rc == 0
    - '"No such" not in result.stderr'
```

If you have too many conditions to fit neatly into one line, you can split it into a multi-line YAML value with `&gt;`.

```yaml
- name: example of many failed_when conditions with OR
  ansible.builtin.shell: "./myBinary"
  register: ret
  failed_when: >
    ("No such file or directory" in ret.stdout) or
    (ret.stderr != '') or
    (ret.rc == 10)
```

You may also access task results without registering a variable via the `result` property of the implicit variable `_task`.

The `_task` implicit variable can be used in all conditional keywords, including `when`, `until`, `failed_when`, `changed_when`, and `break_when`.

You can also combine multiple conditions to override "changed" result.

If you still use them, ansible will raise a warning that conditional statements should not include jinja2 templating delimiters.

### Aborting a play on all hosts

Sometimes you want a failure on a single host, or failures on a certain percentage of hosts, to abort the entire play on all hosts. You can stop play execution after the first failure happens with `any_errors_fatal`. For finer-grained control, you can use `max_fail_percentage` to abort the run after a given percentage of hosts has failed.

If you set `any_errors_fatal` and a task returns an error, Ansible finishes the fatal task on all hosts in the current batch and then stops executing the play on all hosts. Subsequent tasks and plays are not executed. You can recover from fatal errors by adding a rescue section to the block. You can set `any_errors_fatal` at the play or block level.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- ansible/ansible-documentation contributors — GPL-3.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
