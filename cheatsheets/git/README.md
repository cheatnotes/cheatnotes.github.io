# Git Cheat Sheet

Track a release file, review staged changes and merge a feature branch with a clean history.

## Git commands

Use Git 2.28 or later in a disposable clone. The default branch here is main and the remote is origin. Inspect changes before switching branches.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first.

[Official reference](https://git-scm.com/docs) · 42 commands

### Repository and identity

**Check** · Check the installed client.

```bash
git --version
```

**Check** · Read common workflows in the local manual.

```bash
git help everyday
```

**Check** · Find the email setting and where it came from.

```bash
git config --show-origin --get user.email
```

**Change** · Set the author in this repository only.

```bash
git config --local user.name "Release Bot"
```

**Change** · Create an empty repository with main as its first branch.

```bash
git init -b main demo
```

**Change** · Download a shallow checkout for inspection.

```bash
git clone --depth 1 https://github.com/git/git.git git-demo
```

**Check** · Confirm fetch and push destinations.

```bash
git remote -v
```

### Inspect and commit

**Check** · Read branch and index state together.

```bash
git status --short --branch
```

**Check** · Summarize unstaged tracked changes.

```bash
git diff --stat
```

**Check** · Detect whitespace problems before staging.

```bash
git diff --check
```

**Change** · Review hunks individually for staging.

```bash
git add -p
```

**Change** · Stage just one file.

```bash
git add -- README.md
```

**Check** · Review the exact staged patch.

```bash
git diff --cached
```

**Change** · Record the staged snapshot.

```bash
git commit -m "Document release checks"
```

**Check** · Inspect the newest commit.

```bash
git show --stat HEAD
```

**Check** · Trace recent branch history.

```bash
git log --graph --decorate --oneline -20
```

**Check** · Locate commits behind the first twelve lines.

```bash
git blame -L 1,12 README.md
```

**Check** · Find outstanding work in tracked Python files.

```bash
git grep -n 'TODO' -- '*.py'
```

### Branches and collaboration

**Check** · Compare branches and upstreams.

```bash
git branch -avv
```

**Change** · Create a topic branch.

```bash
git switch -c docs/release
```

**Change** · Refresh remote refs and prune stale tracking refs.

```bash
git fetch --prune origin
```

**Check** · Check commits unique to the current side.

```bash
git log --oneline origin/main..HEAD
```

**Change** · Publish a topic branch and set tracking.

```bash
git push -u origin docs/release
```

**Change** · Return to the local default branch.

```bash
git switch main
```

**Change** · Update only when no merge commit is needed.

```bash
git pull --ff-only
```

**Change** · Merge the reviewed branch with a merge commit.

```bash
git merge --no-ff docs/release
```

**Change** · Replay a private topic branch on the updated base. This rewrites commit IDs.

```bash
git rebase origin/main
```

**Check** · List paths still in conflict.

```bash
git diff --name-only --diff-filter=U
```

**Change** · Resume after staging conflict resolutions.

```bash
git rebase --continue
```

**Change** · Abandon an active rebase and reset to its starting point.

```bash
git rebase --abort
```

### Recovery and releases

**Change** · Unstage the file and keep its working edits.

```bash
git restore --staged README.md
```

**Change** · Store tracked edits and untracked files.

```bash
git stash push -u -m "before upgrade"
```

**Check** · Identify the stash to recover.

```bash
git stash list
```

**Change** · Reapply the newest stash without dropping it.

```bash
git stash apply 'stash@{0}'
```

**Check** · Find prior branch positions after a mistaken move.

```bash
git reflog -20
```

**Change** · Preserve the previous position after confirming it in reflog.

```bash
git branch rescue 'HEAD@{1}'
```

**Change** · Undo a regular commit through a new commit.

```bash
git revert HEAD
```

**Change** · Create an annotated local release tag.

```bash
git tag -a v1.2.0 -m "Release 1.2.0"
```

**Change** · Publish only the named tag.

```bash
git push origin v1.2.0
```

**Check** · Locate linked checkouts.

```bash
git worktree list
```

**Change** · Open a separate checkout for review.

```bash
git worktree add --detach ../review origin/main
```

**Check** · Preview untracked paths that a clean would remove.

```bash
git clean -nd
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `HEAD` | Current commit |
| `index` | Snapshot proposed for the next commit |
| `working tree` | Files being edited |
| `merge-base` | Common ancestor of two commits |

## Before you start

Git 2.28 or newer and a configured author identity. Run this script once in an empty scratch directory.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `release.sh`

```bash
set -eu
git init -b main notes-demo
cd notes-demo
printf 'version=1\n' > release.env
git add release.env
git commit -m 'Record initial release'
git switch -c release-2
printf 'version=2\n' > release.env
git diff
git add release.env
git diff --cached
git commit -m 'Prepare release 2'
```

## Review the branch

```bash
sh release.sh
cd notes-demo
git log --oneline main..HEAD
git diff main...HEAD
```

The log contains one new commit. The three-dot diff compares the feature tip with the common ancestor. Check that only the version changed.

## Fast-forward the main branch

```bash
git switch main
git merge --ff-only release-2
git status --short
git show HEAD:release.env
```

The final line reads `version=2`. A fast-forward moves the branch pointer without creating a merge commit.

## Troubleshooting

**Empty diff** — After staging, use `git diff --cached`. The default diff compares the working tree to the index.

**Diverged history** — Inspect `git log --graph --all --oneline` before deciding whether to merge or rebase. A failed fast-forward leaves main in place.

## Further reading

[Git documentation](https://git-scm.com/docs/git-switch)


## Practice lab

### Only half a change belongs in a commit

Edit two independent regions of a scratch file. Use interactive staging to select one, then compare the ordinary diff with the cached diff. Explain which edit the next commit will record and verify that the other edit remains in the working tree.

## Git command reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## git-add · git-branch · git-clone

### git-add

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-add.adoc)

#### Git add

Add contents of new or changed files to the index. The "index" (also known as the "staging area") is what you use to prepare the contents of the next commit.

git add file.c git commit

You can also add only part of your changes to a file with `git add -p`.

This command can be performed multiple times before a commit. It only adds the content of the specified file(s) at the time the add command is run; if you want subsequent changes included in the next commit, then you must run `git add` again to add the new content to the index.

The `git status` command can be used to obtain a summary of which files have changes that are staged for the next commit.

The `git add` command will not add ignored files by default. You can use the `--force` option to add ignored files. If you specify the exact filename of an ignored file, `git add` will fail with a list of ignored files. Otherwise it will silently ignore the file.

Please see git-commit for alternative ways to add content to a commit.

`-n`:: `--dry-run`:: Don't actually add the file(s), just show if they exist and/or will be ignored.

`-f`:: `--force`:: Allow adding otherwise ignored files. The option is also used when `submodule..ignore=all` is set, but you want to stage an update of the submodule. The `path` to the submodule must be explicitly specified.

`--sparse`:: Allow updating index entries outside of the sparse-checkout cone. Normally, `git add` refuses to update index entries whose paths do not fit within the sparse-checkout cone, since those files might be removed from the working tree without warning. See git-sparse-checkout for more details.

-i:: --interactive:: Add modified contents in the working tree interactively to the index. Optional path arguments may be supplied to limit operation to a subset of the working tree. See Interactive mode'' for details.

-p:: --patch:: Interactively choose hunks of patch between the index and the work tree and add them to the index. This gives the user a chance to review the difference before adding modified contents to the index. + This effectively runs add --interactive, but bypasses the initial command menu and directly jumps to the patch subcommand. See Interactive mode'' for details.

`-u`:: `--update`:: Update the index just where it already has an entry matching . This removes as well as modifies index entries to match the working tree, but adds no new files. + If no  is given when `-u` option is used, all tracked files in the entire working tree are updated (old versions of Git used to limit the update to the current directory and its subdirectories).

### git-branch

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-branch.adoc)

#### Git branch

If `--list` is given, or if there are no non-option arguments, existing branches are listed; the current branch will be highlighted in green and marked with an asterisk. Any branches checked out in linked worktrees will be highlighted in cyan and marked with a plus sign. A branch that a worktree is rebasing or bisecting counts as checked out in that worktree, so the other worktrees mark it in the same way. Option `-r` causes the remote-tracking branches to be listed, and option `-a` shows both local and remote branches.

If a  is given, it is used as a shell wildcard to restrict the output to matching branches. If multiple patterns are given, a branch is shown if it matches any of the patterns.

Note that when providing a , you must use --list; otherwise the command may be interpreted as branch creation.

With `--contains`, shows only the branches that contain the named commit (in other words, the branches whose tip commits are descendants of the named commit), `--no-contains` inverts it. With `--merged`, only branches merged into the named commit (i.e. the branches whose tip commits are reachable from the named commit) will be listed. With `--no-merged` only branches not merged into the named commit will be listed. If the __ argument is missing it defaults to `HEAD` (i.e. the tip of the current branch). With `--forked`, only branches whose configured upstream matches the given branch or pattern will be listed.

The command's second form creates a new branch head named  which points to the current `HEAD`, or  if given. As a special case, for , you may use `...` as a shortcut for the merge base of  and  if there is exactly one merge base. You can leave out at most one of  and __, in which case it defaults to `HEAD`.

Note that this will create the new branch, but it will not switch the working tree to it; use `git switch ` to switch to the new branch.

When a local branch is started off a remote-tracking branch, Git sets up the branch (specifically the `branch..remote` and `branch..merge` configuration entries) so that `git pull` will appropriately merge from the remote-tracking branch. This behavior may be changed via the global `branch.autoSetupMerge` configuration flag. That setting can be overridden by using the `--track` and `--no-track` options, and changed later using `git branch --set-upstream-to`.

With a `-m` or `-M` option,  will be renamed to . If  had a corresponding reflog, it is renamed to match , and a reflog entry is created to remember the branch renaming. If __ exists, `-M` must be used to force the rename to happen.

The `-c` and `-C` options have the exact same semantics as `-m` and `-M`, except instead of the branch being renamed, it will be copied to a new name, along with its config and reflog.

With a `-d` or `-D` option, __ will be deleted. You may specify more than one branch for deletion. If the branch currently has a reflog then the reflog will also be deleted.

Use `-r` together with `-d` to delete remote-tracking branches. Note, that it only makes sense to delete remote-tracking branches if they no longer exist in the remote repository or if `git fetch` was configured not to fetch them again. See also the `prune` subcommand of git-remote for a way to clean up all obsolete remote-tracking branches.

### git-clone

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-clone.adoc)

#### Git clone

Clones a repository into a newly created directory, creates remote-tracking branches for each branch in the cloned repository (visible using `git branch --remotes`), and creates and checks out an initial branch that is forked from the cloned repository's currently active branch.

This default configuration is achieved by creating references to the remote branch heads under `refs/remotes/origin` and by initializing `remote.origin.url` and `remote.origin.fetch` configuration variables.

`-l`:: `--local`:: When the repository to clone from is on a local machine, this flag bypasses the normal "Git aware" transport mechanism and clones the repository by making a copy of `HEAD` and everything under objects and refs directories. The files under `.git/objects/` directory are hardlinked to save space when possible. + If the repository is specified as a local path (e.g., `/path/to/repo`), this is the default, and `--local` is essentially a no-op. If the repository is specified as a URL, then this flag is ignored (and we never use the local optimizations). Specifying `--no-local` will override the default when `/path/to/repo` is given, using the regular Git transport instead. + If the repository's `$GIT_DIR/objects` has symbolic links or is a symbolic link, the clone will fail. This is a security measure to prevent the unintentional copying of files by dereferencing the symbolic links. + This option does not work with repositories owned by other users for security reasons, and `--no-local` must be specified for the clone to succeed. + *NOTE*: this operation can race with concurrent modification to the source repository, similar to running `cp -r ` while modifying __.

`--no-hardlinks`:: Force the cloning process from a repository on a local filesystem to copy the files under the `.git/objects` directory instead of using hardlinks. This may be desirable if you are trying to make a back-up of your repository.

`-s`:: `--shared`:: When the repository to clone is on the local machine, instead of using hard links, automatically setup `.git/objects/info/alternates` to share the objects with the source repository. The resulting repository starts out without any object of its own. + NOTE: this is a possibly dangerous operation; do *not* use it unless you understand what it does. If you clone your repository using this option and then delete branches (or use any other Git command that makes any existing commit unreferenced) in the source repository, some objects may become unreferenced (or dangling). These objects may be removed by normal Git operations (such as `git commit`) which automatically call `git maintenance run --auto`. (See git-maintenance.) If these objects are removed and were referenced by the cloned repository, then the cloned repository will become corrupt. + Note that running `git repack` without the `--local` option in a repository cloned with `--shared` will copy objects from the source repository into a pack in the cloned repository, removing the disk space savings of `clone --shared`. It is safe, however, to run `git gc`, which uses the `--local` option by default. + If you want to break the dependency of a repository cloned with `--shared` on its source repository, you can simply run `git repack -a` to copy all objects from the source repository into a pack in the cloned repository.

`--reference=`:: `--reference-if-able=`:: If the reference  is on the local machine, automatically setup `.git/objects/info/alternates` to obtain objects from the reference . Using an already existing repository as an alternate will require fewer objects to be copied from the repository being cloned, reducing network and local storage costs. When using the `--reference-if-able`, a non existing directory is skipped with a warning instead of aborting the clone. + NOTE: see the NOTE for the `--shared` option, and also the `--dissociate` option.

## git-commit · git-diff · git-fetch

### git-commit

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-commit.adoc)

#### Git commit

Create a new commit containing the current contents of the index and the given log message describing the changes. The new commit is a direct child of HEAD, usually the tip of the current branch, and the branch is updated to point to it (unless no branch is associated with the working tree, in which case `HEAD` is "detached" as described in git-checkout).

by using the --interactive or --patch switches with the commit command to decide one by one which files or hunks should be part of the commit in addition to contents in the index, before finalizing the operation. See the Interactive Mode'' section of git-add to learn how to operate these modes.

The `--dry-run` option can be used to obtain a summary of what is included by any of the above for the next commit by giving the same set of parameters (options and paths).

If you make a commit and then find a mistake immediately after that, you can recover from it with `git reset`.

`-a`:: `--all`:: Automatically stage files that have been modified and deleted, but new files you have not told Git about are not affected.

`-p`:: `--patch`:: Use the interactive patch selection interface to choose which changes to commit. See git-add for details.

`-C `:: `--reuse-message=`:: Take an existing __ object, and reuse the log message and the authorship information (including the timestamp) when creating the commit.

`-c `:: `--reedit-message=`:: Like `-C`, but with `-c` the editor is invoked, so that the user can further edit the commit message.

`--squash=`:: Construct a commit message for use with `git rebase --autosquash`. The commit message title is taken from the specified commit with a prefix of "squash! ". Can be used with additional commit message options (`-m`/`-c`/`-C`/`-F`). See git-rebase for details.

`--reset-author`:: When used with `-C`/`-c`/`--amend` options, or when committing after a conflicting cherry-pick, declare that the authorship of the resulting commit now belongs to the committer. This also renews the author timestamp.

`--short`:: When doing a dry-run, give the output in the short-format. See git-status for details. Implies `--dry-run`.

`--branch`:: Show the branch and tracking info even in short-format. See git-status for details.

`--porcelain`:: When doing a dry-run, give the output in a porcelain-ready format. See git-status for details. Implies `--dry-run`.

`--long`:: When doing a dry-run, give the output in the long-format. This is the default output of git-status. Implies `--dry-run`.

`-z`:: `--null`:: When showing `short` or `porcelain` git-status output, print the filename verbatim and terminate the entries with _NUL_, instead of _LF_. If no format is given, implies the `--porcelain` output format. Without the `-z` option, filenames with "unusual" characters are quoted as explained for the configuration variable `core.quotePath` (see git-config).

`-F `:: `--file=`:: Take the commit message from __. Use '-' to read the message from the standard input.

`--author=`:: Override the commit author. Specify an explicit author using the standard `A U Thor &lt;author@example.com&gt;` format. Otherwise __ is assumed to be a pattern and is used to search for an existing commit by that author (i.e. `git rev-list --all -i --author=`); the commit author is then copied from the first such commit found.

`--date=`:: Override the author date used in the commit.

`-m `:: `--message=`:: Use __ as the commit message. If multiple `-m` options are given, their values are concatenated as separate paragraphs. + The `-m` option is mutually exclusive with `-c`, `-C`, and `-F`.

### git-diff

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-diff.adoc)

#### Git diff

Show changes between the working tree and the index or a tree, changes between the index and a tree, changes between two trees, changes resulting from a merge, changes between two blob objects, or changes between two files on disk.

The section has examples of the most common ways to diff.

This form is to view the changes you made relative to the index (staging area for the next commit). In other words, the differences are what you _could_ tell Git to further add to the index but you still haven't. You can stage these changes by using git-add.

This form is to compare the given two paths on the filesystem. You can omit the `--no-index` option when running the command in a working tree controlled by Git and at least one of the paths points outside the working tree, or when running the command outside a working tree controlled by Git. This form implies `--exit-code`. If both paths point to directories, additional pathspecs may be provided. These will limit the files included in the difference. All such pathspecs must be relative as they apply to both sides of the diff.

This form is to view the changes you staged for the next commit relative to the named . Typically you would want comparison with the latest commit, so if you do not give , it defaults to `HEAD`. If `HEAD` does not exist (e.g. unborn branches) and  is not given, it shows all staged changes. `--staged` is a synonym of `--cached`. + If `--merge-base` is given, instead of using , use the merge base of __ and `HEAD`. `git diff --cached --merge-base A` is equivalent to `git diff --cached $(git merge-base A HEAD)`.

This form is to view the changes you have in your working tree relative to the named . You can use `HEAD` to compare it with the latest commit, or a branch name to compare with the tip of a different branch. + If `--merge-base` is given, instead of using , use the merge base of __ and `HEAD`. `git diff --merge-base A` is equivalent to `git diff $(git merge-base A HEAD)`.

This is to view the changes between two arbitrary __. + If `--merge-base` is given, use the merge base of the two commits for the "before" side. `git diff --merge-base A B` is equivalent to `git diff $(git merge-base A B) B`.

This form is to view the results of a merge commit. The first listed __ must be the merge itself; the remaining two or more commits should be its parents. Convenient ways to produce the desired set of revisions are to use the suffixes `@` and `^!`. If `A` is a merge commit, then `git diff A A^@`, `git diff A^!` and `git show A` all give the same combined diff.

This is synonymous to the earlier form (without the `..`) for viewing the changes between two arbitrary . If  on one side is omitted, it will have the same effect as using `HEAD` instead.

This form is to view the changes on the branch containing and up to the second , starting at a common ancestor of both . `git diff A...B` is equivalent to `git diff $(git merge-base A B) B`. You can omit any one of __, which has the same effect as using `HEAD` instead.

Just in case you are doing something exotic, it should be noted that all of the  in the above description, except in the `--merge-base` case and in the last two forms that use `..` notations, can be any . A tree of interest is the one pointed to by the ref named `AUTO_MERGE`, which is written by the `ort` merge strategy upon hitting merge conflicts (see git-merge). Comparing the working tree with `AUTO_MERGE` shows changes you've made so far to resolve textual conflicts (see the examples below).

### git-fetch

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-fetch.adoc)

#### Git fetch

Fetch branches and/or tags (collectively, "refs") from one or more other repositories, along with the objects necessary to complete their histories. Remote-tracking branches are updated (see the description of __ below for ways to control this behavior).

By default, any tag that points into the histories being fetched is also fetched; the effect is to fetch tags that point at branches that you are interested in. This default behavior can be changed by using the `--tags` or `--no-tags` options or by configuring `remote..tagOpt`. By using a refspec that fetches tags explicitly, you can fetch tags that do not point into branches you are interested in as well.

`git fetch` can fetch from either a single named repository or URL, or from several repositories at once if __ is given and there is a `remotes.` entry in the configuration file. (See git-config).

When no remote is specified, by default the `origin` remote will be used, unless there's an upstream branch configured for the current branch.

The names of refs that are fetched, together with the object names they point at, are written to `.git/FETCH_HEAD`. This information may be used by scripts or other git commands, such as git-pull.

`--stdin`:: Read refspecs, one per line, from stdin in addition to those provided as arguments. The "tag __" format is not supported.

You often interact with the same remote repository by regularly and repeatedly fetching from it. In order to keep track of the progress of such a remote repository, `git fetch` allows you to configure `remote..fetch` configuration variables.

When `git fetch` is run without specifying what branches and/or tags to fetch on the command line, e.g. `git fetch origin` or `git fetch`, `remote..fetch` values are used as the refspecs--they specify which refs to fetch and which local refs to update. The example above will fetch all branches that exist in the `origin` (i.e. any ref that matches the left-hand side of the value, `refs/heads/*`) and update the corresponding remote-tracking branches in the `refs/remotes/origin/*` hierarchy.

When `git fetch` is run with explicit branches and/or tags to fetch on the command line, e.g. `git fetch origin master`, the _s_ given on the command line determine what are to be fetched (e.g. `master` in the example, which is a short-hand for `master:`, which in turn means "fetch the `master` branch but I do not explicitly say what remote-tracking branch to update with it from the command line"), and the example command will fetch _only_ the `master` branch. The `remote..fetch` values determine which remote-tracking branch, if any, is updated. When used in this way, the `remote..fetch` values do not have any effect in deciding _what_ gets fetched (i.e. the values are not used as refspecs when the command-line lists refspecs); they are only used to decide _where_ the refs that are fetched are stored by acting as a mapping.

The latter use of the `remote..fetch` values can be overridden by giving the `--refmap=` parameter(s) on the command line.

Git has a default disposition of keeping data unless it's explicitly thrown away; this extends to holding onto local references to branches on remotes that have themselves deleted those branches.

## git-init · git-log · git-merge

### git-init

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-init.adoc)

#### Git init

This command creates an empty Git repository - basically a `.git` directory with subdirectories for `objects`, `refs/heads`, `refs/tags`, and template files. An initial branch without any commits will be created (see the `--initial-branch` option below for its name).

If the `GIT_DIR` environment variable is set then it specifies a path to use instead of `./.git` for the base of the repository.

If the object storage directory is specified via the `GIT_OBJECT_DIRECTORY` environment variable then the sha1 directories are created underneath; otherwise, the default `$GIT_DIR/objects` directory is used.

Running `git init` in an existing repository is safe. It will not overwrite things that are already there. The primary reason for rerunning `git init` is to pick up newly added templates (or to move the repository to another place if `--separate-git-dir` is given).

Only print error and warning messages; all other output will be suppressed.

Create a bare repository. If `GIT_DIR` environment is not set, it is set to the current working directory.

`--object-format=`:: Specify the given object __ (hash algorithm) for the repository. The valid values are `sha1` and (if enabled) `sha256`. `sha1` is the default. +

`--ref-storage-format=`:: Specify the given ref storage __ for the repository. Backends that require additional configuration accept a payload in the form `://`, for example a connection string identifying the database that shall store the references. The valid values are: +

`--template=`:: Specify the directory from which templates will be used. (See the "TEMPLATE DIRECTORY" section below.)

`--separate-git-dir=`:: Instead of initializing the repository as a directory to either `$GIT_DIR` or `./.git/`, create a text file there containing the path to the actual repository. This file acts as a filesystem-agnostic Git symbolic link to the repository. + If this is a reinitialization, the repository will be moved to the specified path.

Use permissions reported by `umask`(2). The default, when `--shared` is not specified.

Make the repository group-writable, (and `g+sx`, since the git group may not be the primary group of all users). This is used to loosen the permissions of an otherwise safe `umask`(2) value. Note that the umask still applies to the other permission bits (e.g. if umask is `0022`, using `group` will not remove read privileges from other (non-group) users). See `0xxx` for how to exactly specify the repository permissions.

Same as `group`, but make the repository readable by all users.

 is a 3-digit octal number prefixed with `0` and each file will have mode . __ will override users' `umask`(2) value (and not only loosen permissions as `group` and `all` do). `0640` will create a repository which is group-readable, but not group-writable or accessible to others. `0660` will create a repo that is readable and writable to the current user and group, but inaccessible to others (directories and executable files get their `x` bit from the `r` bit for corresponding classes of users). --

By default, the configuration flag `receive.denyNonFastForwards` is enabled in shared repositories, so that you cannot force a non fast-forwarding push into it.

If you provide a __, the command is run inside it. If this directory does not exist, it will be created.

Files and directories in the template directory whose name do not start with a dot will be copied to the `$GIT_DIR` after it is created.

the default template directory: `/usr/share/git-core/templates`.

### git-log

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-log.adoc)

#### Git log

Shows the commit logs.

The command takes options applicable to the git-rev-list command to control what is shown and how, and options applicable to the git-diff command to control how the changes each commit introduces are shown.

`--follow[=merges]`:: Continue listing the history of a file beyond renames (works only for a single file). This does not work well on non-linear history, unless `merges` is given: then the path is followed separately for each parent of a merge, which is more expensive.

`--decorate-refs=`:: `--decorate-refs-exclude=`:: For each candidate reference, do not use it for decoration if it matches any of the  parameters given to `--decorate-refs-exclude` or if it doesn't match any of the  parameters given to `--decorate-refs`. The `log.excludeDecoration` config option allows excluding refs from the decorations, but an explicit `--decorate-refs` pattern will override a match in `log.excludeDecoration`. + If none of these options or config settings are given, then references are used as decoration if they match `HEAD`, `refs/heads/`, `refs/remotes/`, `refs/stash/`, or `refs/tags/`.

`--clear-decorations`:: When specified, this option clears all previous `--decorate-refs` or `--decorate-refs-exclude` options and relaxes the default decoration filter to include all references. This option is assumed if the config value `log.initialDecorationSet` is set to `all`.

`--source`:: Print out the ref name given on the command line by which each commit was reached.

`--mailmap`:: `--no-mailmap`:: `--use-mailmap`:: `--no-use-mailmap`:: Use mailmap file to map author and committer names and email addresses to canonical real names and email addresses. See git-shortlog.

`--full-diff`:: Without this flag, `git log -p...` shows commits that touch the specified paths, and diffs about the same specified paths. With this, the full diff is shown for commits that touch the specified paths; this means that "`...`" limits only commits, and doesn't limit diff for those commits. + Note that this affects all diff-based output types, e.g. those produced by `--stat`, etc.

`--log-size`:: Include a line `log size ` in the output for each commit, where __ is the length of that commit's message in bytes. Intended to speed up tools that read log messages from `git log` output by allowing them to allocate space in advance.

Show only commits in the specified revision range. When no  is specified, it defaults to `HEAD` (i.e. the whole history leading to the current commit). `origin..HEAD` specifies all the commits reachable from the current commit (i.e. `HEAD`), but not from `origin`. For a complete list of ways to spell , see the 'Specifying Ranges' section of gitrevisions.

By default, `git log` does not generate any diff output. The options below can be used to show the changes made by each commit.

Note that unless one of `--diff-merges` variants (including short `-m`, `-c`, `--cc`, and `--dd` options) is explicitly given, merge commits will not show a diff, even if a diff format like `--patch` is selected, nor will they match search options like `-S`. The exception is when `--first-parent` is in use, in which case `first-parent` is the default format for merge commits.

Show the whole commit history, but skip any merges

Show all commits since version 'v2.6.12' that changed any file in the `include/scsi` or `drivers/scsi` subdirectories

Show the changes during the last two weeks to the file `gitk`. The `--` is necessary to avoid confusion with the *branch* named `gitk`

Show the commits that are in the "`test`" branch but not yet in the "`release`" branch, along with the list of paths each commit modifies.

### git-merge

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-merge.adoc)

#### Git merge

Incorporates changes from the named commits (since the time their histories diverged from the current branch) into the current branch. This command is used by `git pull` to incorporate changes from another repository and can be used by hand to merge changes from one branch into another.

A---B---C topic / D---E---F---G master

Then `git merge topic` will replay the changes made on the `topic` branch since it diverged from `master` (i.e., `E`) until its current commit (`C`) on top of `master`, and record the result in a new commit along with the names of the two parent commits and a log message from the user describing the changes. Before the operation, `ORIG_HEAD` is set to the tip of the current branch (`G`).

A---B---C topic / \ D---E---F---G---H master

A merge stops if there's a conflict that cannot be resolved automatically or if `--no-commit` was provided when initiating the merge. At that point you can run `git merge --abort` or `git merge --continue`. See gitmergeconflicts (or `git help mergeconflicts`) for a guide to handling merge conflicts.

Running `git merge` with non-trivial uncommitted changes is discouraged: while possible, it may leave you in a state that is hard to back out of in the case of a conflict.

`-m `:: Set the commit message to be used for the merge commit (in case one is created). + If `--log` is specified, a shortlog of the commits being merged will be appended to the specified message. + The `git fmt-merge-msg` command can be used to give a good default for automated `git merge` invocations. The automated message can include the branch description.

`--into-name `:: Prepare the default merge message as if merging to the branch __, instead of the name of the real branch to which the merge is made.

`-F `:: `--file=`:: Read the commit message to be used for the merge commit (in case one is created). + If `--log` is specified, a shortlog of the commits being merged will be appended to the specified message.

`--overwrite-ignore`:: `--no-overwrite-ignore`:: Silently overwrite ignored files from the merge result. This is the default behavior. Use `--no-overwrite-ignore` to abort.

`--abort`:: Abort the current conflict resolution process, and try to reconstruct the pre-merge state. If an autostash entry is present, apply it to the worktree. + If there were uncommitted worktree changes present when the merge started, `git merge --abort` will in some cases be unable to reconstruct these changes. It is therefore recommended to always commit or stash your changes before running `git merge`. + `git merge --abort` is equivalent to `git reset --merge` when `MERGE_HEAD` is present unless `MERGE_AUTOSTASH` is also present in which case `git merge --abort` applies the stash entry to the worktree whereas `git reset --merge` will save the stashed changes in the stash list.

`--quit`:: Forget about the current merge in progress. Leave the index and the working tree as-is. If `MERGE_AUTOSTASH` is present, the stash entry will be saved to the stash list.

`--continue`:: After a `git merge` stops due to conflicts you can conclude the merge by running `git merge --continue` (see "HOW TO RESOLVE CONFLICTS" section below).

## git-pull · git-push · git-rebase

### git-pull

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-pull.adoc)

#### Git pull

Integrate changes from a remote repository into the current branch.

First, `git pull` runs `git fetch` with the same arguments (excluding merge options) to fetch remote branch(es). Then it decides which remote branch to integrate: if you run `git pull` with no arguments this defaults to the for the current branch. Then it integrates that branch into the current branch.

`git pull --ff-only` will only do "fast-forward" updates: it fails if your local branch has diverged from the remote branch. This is the default.

You can also set the configuration options `pull.rebase`, `pull.squash`, or `pull.ff` with your preferred behaviour.

If there's a merge conflict during the merge or rebase that you don't want to handle, you can safely abort it with `git merge --abort` or `git rebase --abort`. See gitmergeconflicts (or `git help mergeconflicts`) for a guide to handling merge conflicts.

Which branch or other reference(s) to fetch and integrate into the current branch, for example `main` in `git pull origin main`. Defaults to the configured upstream for the current branch. + This can be a branch, tag, or other collection of reference(s). See &lt;&lt;fetch-refspec,__&gt;&gt; below under "Options related to fetching" for the full syntax, and below for how `git pull` uses this argument to determine which remote branch to integrate.

`-q`:: `--quiet`:: This is passed to both underlying git-fetch to squelch reporting of during transfer, and underlying git-merge to squelch output during merging.

`-v`:: `--verbose`:: Pass `--verbose` to git-fetch and git-merge.

`--recurse-submodules[=(yes|on-demand|no)]`:: `--no-recurse-submodules`:: This option controls if new commits of populated submodules should be fetched, and if the working trees of active submodules should be updated, too (see git-fetch, git-config and gitmodules). + If the checkout is done via rebase, local submodule commits are rebased as well. + If the update is done via merge, the submodule conflicts are resolved and checked out.

Options related to merging

Often people use git pull without giving any parameter. Traditionally, this has been equivalent to saying git pull origin. However, when configuration branch..remote is present while on branch , that value is used instead of origin.

In order to determine what URL to use to fetch from, the value of the configuration `remote..url` is consulted and if there is not any such variable, the value on the `URL:` line in `$GIT_DIR/remotes/` is used.

refs/heads/*:refs/remotes/origin/*

A globbing refspec must have a non-empty RHS (i.e. must store what were fetched in remote-tracking branches), and its LHS and RHS must end with `/*`. The above specifies that all remote branches are tracked using remote-tracking branches in `refs/remotes/origin/` hierarchy under the same name.

The rule to determine which remote branch to merge after fetching is a bit involved, in order not to break backward compatibility.

If explicit refspecs were given on the command line of `git pull`, they are all merged.

### git-push

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-push.adoc)

#### Git push

Updates one or more branches, tags, or other references in one or more remote repositories from your local repository, and sends all necessary data that isn't already on the remote.

The simplest way to push is `git push `. `git push origin main` will push the local `main` branch to the `main` branch on the remote named `origin`.

Then `git push all-remotes` will push to `origin`, `gitlab`, and `backup` in turn, as if you had run `git push` against each one individually. Each remote is pushed independently using its own push mapping configuration. There is a `remotes.` entry in the configuration file. (See git-config).

The  argument defaults to the upstream for the current branch, or origin if there's no configured upstream.

The  argument(s) (for example main in git push origin main) or the --all, --mirror, or --tags options

The `push.default` configuration. The default is `push.default=simple`, which will push to a branch with the same name as the current branch. See the section below for more on `push.default`.

`git push` may fail if you haven't set an upstream for the current branch, depending on what `push.default` is set to. See the section below for more on how to set and use upstreams.

You can make interesting things happen to a repository every time you push into it, by setting up 'hooks' there. See documentation for git-receive-pack.

The "remote" repository that is the destination of a push operation. This parameter can be either a URL (see the section below), the name of a remote (see the section below), or the name of a remote group (see the section below).

 without a `:` means to update the same ref as the , unless the `remote..push` configuration specifies a different __. For example, if `main` is a branch, then the refspec `main` expands to `main:refs/heads/main`.

If __ unambiguously refers to a ref on the remote, then expand it to that ref. For example, if `v1.0` is a tag on the remote, then `HEAD:v1.0` expands to `HEAD:refs/tags/v1.0`.

If __ resolves to a ref starting with `refs/heads/` or `refs/tags/`, then prepend that to. For example, if `main` is a branch, then `main:other` expands to `main:refs/heads/other`

The special refspec `:` (or `+:` to allow non-fast-forward updates) directs Git to push "matching" branches: for every branch that exists on the local side, the remote side is updated if a branch of the same name already exists on the remote side.

### git-rebase

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-rebase.adoc)

#### Git rebase

For example, imagine that you have been working on the `topic` branch in this history, and you want to "catch up" to the work done on the `master` branch.

You want to transplant the commits you made on `topic` since it diverged from `master` (i.e. A, B, and C), on top of the current `master`. You can do this by running `git rebase master` while the `topic` branch is checked out. If you want to rebase `topic` while on another branch, `git rebase master topic` is a shortcut for `git checkout topic && git rebase master`.

Resolve the conflict. After resolving all of the conflicts, you can continue the rebasing process with

Stop the `git rebase` and return your branch to its original state with

Skip the commit that caused the merge conflict with

If you don't specify an  to rebase onto, the upstream configured in branch..remote and branch..merge options will be used (see git-config for details) and the --fork-point option is assumed. If you are currently not on any branch or if the current branch does not have a configured upstream, the rebase will abort.

Make a list of all commits on your current branch since it branched off from ` that do not have an equivalent commit in `.

Check out  with the equivalent of git checkout --detach .

Replay the commits, one by one, in order. This is similar to running `git cherry-pick ` for each commit. See for how merges are handled.

Update your branch to point to the final commit with the equivalent of `git checkout -B `.

When starting the rebase, `ORIG_HEAD` is set to point to the commit at the tip of the to-be-rebased branch. However, `ORIG_HEAD` is not guaranteed to still point to that commit at the end of the rebase if other commands that change `ORIG_HEAD` (like `git reset`) are used during the rebase. The previous branch tip, however, is accessible using the reflog of the current branch (i.e. `@{1}`, see gitrevisions).

TRANSPLANTING A TOPIC BRANCH WITH --ONTO

Here is how you would transplant a topic branch based on one branch to another, to pretend that you forked the topic branch from the latter branch, using `rebase --onto`.

First let's assume your 'topic' is based on branch 'next'. For example, a feature developed in 'topic' depends on some functionality which is found in 'next'.

o---o---o---o---o master \ o---o---o---o---o next \ o---o---o topic

o---o---o---o---o master

git rebase --onto master next topic

H---I---J topicB / E---F---G topicA / A---B---C---D master

git rebase --onto master topicA topicB

A---B---C---D master

This is useful when topicB does not depend on topicA.

## git-remote · git-restore · git-stash

### git-remote

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-remote.adoc)

#### Git remote

Manage the set of repositories ("remotes") whose branches you track.

`git remote` changes only the local repository, i.e. its configuration and its refs, and never modifies a remote repository. Some subcommands, such as `show`, `prune`, `update` and `set-head --auto`, contact a remote repository to read from it.

`-v`:: `--verbose`:: Be a little more verbose and show remote url after name. For promisor remotes, also show which filters (`blob:none` etc.) are configured. NOTE: This must be placed between `remote` and subcommand.

With no arguments, show a list of existing remotes. Several subcommands are available to perform operations on the remotes.

Rename the remote named  to . All remote-tracking branches and configuration settings for the remote are updated. + In case  and  are the same, and __ is a file under `$GIT_DIR/remotes` or `$GIT_DIR/branches`, the remote is converted to the configuration file format.

Remove the remote named __. All remote-tracking branches and configuration settings for the remote are removed.

Set or delete the default branch (i.e. the target of the symbolic-ref `refs/remotes//HEAD`) for the named remote. Having a default branch for a remote is not required, but allows the name of the remote to be specified in lieu of a specific branch. For example, if the default branch for `origin` is set to `master`, then `origin` may be specified wherever you would normally specify `origin/master`. + With `-d` or `--delete`, the symbolic ref `refs/remotes//HEAD` is deleted. + With `-a` or `--auto`, the remote is queried to determine its `HEAD`, then the symbolic-ref `refs/remotes//HEAD` is set to the same branch. e.g., if the remote `HEAD` is pointed at `next`, `git remote set-head origin -a` will set the symbolic-ref `refs/remotes/origin/HEAD` to `refs/remotes/origin/next`. This will only work if `refs/remotes/origin/next` already exists; if not it must be fetched first. + Use __ to set the symbolic-ref `refs/remotes//HEAD` explicitly. e.g., `git remote set-head origin master` will set the symbolic-ref `refs/remotes/origin/HEAD` to `refs/remotes/origin/master`. This will only work if `refs/remotes/origin/master` already exists; if not it must be fetched first. +

Change the list of branches tracked by the named remote. This can be used to track a subset of the available remote branches after the initial setup for a remote. + The named branches will be interpreted as if specified with the `-t` option on the `git remote add` command line. + With `--add`, instead of replacing the list of currently tracked branches, adds to that list.

Retrieves the URLs for a remote. Configurations for `insteadOf` and `pushInsteadOf` are expanded here. By default, only the first URL is listed. + With `--push`, push URLs are queried rather than fetch URLs. + With `--all`, all URLs for the remote will be listed.

Change URLs for the remote. Sets first URL for remote  that matches regex  (first URL if no  is given) to . If  doesn't match any URL, an error occurs and nothing is changed. + With `--push`, push URLs are manipulated instead of fetch URLs. + With `--add`, instead of changing existing URLs, new URL is added. + With `--delete`, instead of changing existing URLs, all URLs matching regex  are deleted for remote __. Trying to delete all non-push URLs is an error. + Note that the push URL and the fetch URL, even though they can be set differently, must still refer to the same place. What you pushed to the push URL should be what you would see if you immediately fetched from the fetch URL. If you are trying to fetch from one place (e.g. your upstream) and push to another (e.g. your publishing repository), use two separate remotes.

### git-restore

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-restore.adoc)

#### Git restore

Restore specified paths in the working tree with some contents from a restore source. If a path is tracked but does not exist in the restore source, it will be removed to match the source.

The command can also be used to restore the content in the index with `--staged`, or restore both the working tree and the index with `--staged --worktree`.

By default, if `--staged` is given, the contents are restored from `HEAD`, otherwise from the index. Use `--source` to restore from a different commit.

`-s `:: `--source=`:: Restore the working tree files with the content from the given tree. It is common to specify the source tree by naming a commit, branch or tag associated with it. + If not specified, the contents are restored from `HEAD` if `--staged` is given, otherwise from the index. + As a special case, you may use `"..."` as a shortcut for the merge base of  and  if there is exactly one merge base. You can leave out at most one of  and , in which case it defaults to `HEAD`.

`-p`:: `--patch`:: Interactively select hunks in the difference between the restore source and the restore location. See the "Interactive Mode" section of git-add to learn how to operate the `--patch` mode.

`-W`:: `--worktree`:: `-S`:: `--staged`:: Specify the restore location. If neither option is specified, by default the working tree is restored. Specifying `--staged` will only restore the index. Specifying both restores both.

`-q`:: `--quiet`:: Quiet, suppress feedback messages. Implies `--no-progress`.

`--progress`:: `--no-progress`:: Progress status is reported on the standard error stream by default when it is attached to a terminal, unless `--quiet` is specified. This flag enables progress reporting even if not attached to a terminal, regardless of `--quiet`.

`--ours`:: `--theirs`:: When restoring files in the working tree from the index, use stage #2 (`ours`) or #3 (`theirs`) for unmerged paths. This option cannot be used when checking out paths from a tree-ish (i.e. with the `--source` option). + Note that during `git rebase` and `git pull --rebase`, `ours` and `theirs` may appear swapped. See the explanation of the same options in git-checkout for details.

`-m`:: `--merge`:: When restoring files on the working tree from the index, recreate the conflicted merge in the unmerged paths. This option cannot be used when checking out paths from a tree-ish (i.e. with the `--source` option).

`--conflict=`:: The same as `--merge` option above, but changes the way the conflicting hunks are presented, overriding the `merge.conflictStyle` configuration variable. Possible values are `merge` (default), `diff3`, and `zdiff3`.

`--ignore-unmerged`:: When restoring files on the working tree from the index, do not abort the operation if there are unmerged entries and neither `--ours`, `--theirs`, `--merge` or `--conflict` is specified. Unmerged paths on the working tree are left alone.

`--ignore-skip-worktree-bits`:: In sparse checkout mode, the default is to only update entries matched by  and sparse patterns in `$GIT_DIR/info/sparse-checkout`. This option ignores the sparse patterns and unconditionally restores any files in .

`--recurse-submodules`:: `--no-recurse-submodules`:: If __ names an active submodule and the restore location includes the working tree, the submodule will only be updated if this option is given, in which case its working tree will be restored to the commit recorded in the superproject, and any local modifications overwritten. If nothing (or `--no-recurse-submodules`) is used, submodules working trees will not be updated. Just like git-checkout, this will detach `HEAD` of the submodule.

`--overlay`:: `--no-overlay`:: In overlay mode, never remove files when restoring. In no-overlay mode, remove tracked files that do not appear in the  of `--source=`, to make them match  exactly. The default is no-overlay mode.

### git-stash

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-stash.adoc)

#### Git stash

Use `git stash` when you want to record the current state of the working directory and the index, but want to go back to a clean working directory. The command saves your local modifications away and reverts the working directory to match the `HEAD` commit.

The modifications stashed away by this command can be listed with `git stash list`, inspected with `git stash show`, and restored (potentially on top of a different commit) with `git stash apply`. Calling `git stash` without any arguments is equivalent to `git stash push`. A stash is by default listed as "WIP on ''...", but you can give a more descriptive message on the command line when you create one.

Save your local modifications to a new 'stash entry' and roll them back to `HEAD` (in the working tree and in the index). The __ part is optional and gives the description along with the stashed state. + For quickly making a snapshot, you can omit "push". In this mode, pathspec elements are only allowed after a double hyphen `--` to prevent a misspelled subcommand from making an unwanted stash entry.

This option is deprecated in favour of 'git stash push'. It differs from "stash push" in that it cannot take pathspec. Instead, all non-option arguments are concatenated to form the stash message.

The command takes options applicable to the 'git log' command to control what is shown and how. See git-log.

Show the changes recorded in the stash entry as a diff between the stashed contents and the commit back when the stash entry was first created. By default, the command shows the diffstat, but it will accept any format known to 'git diff' (e.g., `git stash show -p stash@{1}` to view the second most recent entry in patch form). If no __ is provided, the default behavior will be given by the `stash.showStat`, and `stash.showPatch` config variables. You can also use `stash.showIncludeUntracked` to set whether `--include-untracked` is enabled by default.

Remove a single stashed state from the stash list and apply it on top of the current working tree state, i.e., do the inverse operation of `git stash push`. The working directory must match the index. + Applying the state can fail with conflicts; in this case, it is not removed from the stash list. You need to resolve the conflicts by hand and call `git stash drop` manually afterwards.

Like pop, but do not remove the state from the stash list. Unlike pop,  may be any commit that looks like a commit created by stash push or stash create.

`drop [-q | --quiet] []`:: Remove a single stash entry from the list of stash entries.

`create`:: Create a stash entry (which is a regular commit object) and return its object name, without storing it anywhere in the ref namespace. This is intended to be useful for scripts. It is probably not the command you want to use; see "push" above.

Store a given stash created via 'git stash create' (which is a dangling merge commit) in the stash ref, updating the stash reflog. This is intended to be useful for scripts. It is probably not the command you want to use; see "push" above.

Export the specified stashes, or all of them if none are specified, to a chain of commits which can be transferred using the normal fetch and push mechanisms, then imported using the `import` subcommand.

## git-status · git-switch · git-tag

### git-status

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-status.adoc)

#### Git status

Displays paths that have differences between the index file and the current HEAD commit, paths that have differences between the working tree and the index file, and paths in the working tree that are not tracked by Git (and are not ignored by gitignore). The first are what you _would_ commit by running `git commit`; the second and third are what you _could_ commit by running `git add` before running `git commit`.

`-s`:: `--short`:: Give the output in the short-format.

`-b`:: `--branch`:: Show the branch and tracking info even in short-format.

`--show-stash`:: Show the number of entries currently stashed away.

`--long`:: Give the output in the long-format. This is the default.

`-v`:: `--verbose`:: In addition to the names of files that have been changed, also show the textual changes that are staged to be committed (i.e., like the output of `git diff --cached`). If `-v` is specified twice, then also show the changes in the working tree that have not yet been staged (i.e., like the output of `git diff`).

`-u[]`:: `--untracked-files[=]`:: Show untracked files. + -- The mode parameter is used to specify the handling of untracked files. It is optional: it defaults to `all`, and if specified, it must be stuck to the option (e.g. `-uno`, but not `-u no`).

`no`:: Show no untracked files. `normal`:: Show untracked files and directories. `all`:: Also show individual files in untracked directories.

When `-u` option is not used, untracked files and directories are shown (i.e. the same as specifying `normal`), to help you avoid forgetting to add newly created files. Because it takes extra work to find untracked files in the filesystem, this mode may take some time in a large working tree. Consider enabling untracked cache and split index if supported (see `git update-index --untracked-cache` and `git update-index --split-index`), Otherwise you can use `no` to have `git status` return more quickly without showing untracked files. All usual spellings for Boolean value `true` are taken as `normal` and `false` as `no`.

The default can be changed using the `status.showUntrackedFiles` configuration variable documented in git-config. --

`--ignore-submodules[=]`:: Ignore changes to submodules when looking for changes. __ can be either `none`, `untracked`, `dirty` or `all`, which is the default. `none`;; will consider the submodule modified when it either contains untracked or modified files or its HEAD differs from the commit recorded in the superproject and can be used to override any settings of the `ignore` option in git-config or gitmodules. `untracked`;; submodules are not considered dirty when they only contain untracked content (but they are still scanned for modified content). `dirty`;; ignore all changes to the work tree of submodules, only changes to the commits stored in the superproject are shown (this was the behavior before 1.7.0). `all`;; hide all changes to submodules (and suppresses the output of submodule summaries when the config option `status.submoduleSummary` is set).

`--ignored[=]`:: Show ignored files as well. + -- The mode parameter is used to specify the handling of ignored files. It is optional: it defaults to `traditional`.

`traditional`:: Show ignored files and directories, unless `--untracked-files=all` is specified, in which case individual files in ignored directories are displayed. `no`:: Show no ignored files. `matching`:: Show ignored files and directories matching an ignore pattern. + Paths that explicitly match an ignored pattern are shown. If a directory matches an ignore pattern, then it is shown, but not paths contained in the ignored directory. If a directory does not match an ignore pattern, but all contents are ignored, then the directory is not shown, but all contents are shown. --

### git-switch

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-switch.adoc)

#### Git switch

Switch to a specified branch. The working tree and the index are updated to match the branch. All new commits will be added to the tip of this branch.

Optionally a new branch could be created with either `-c`, `-C`, automatically from a remote branch of same name (see `--guess`), or detach the working tree from any branch with `--detach`, along with switching.

Switching branches does not require a clean index and working tree (i.e. no differences compared to `HEAD`). The operation is aborted however if the operation leads to loss of local changes, unless told otherwise with `--discard-changes` or `--merge`.

Name for the new branch.

`-c `:: `--create `:: Create a new branch named  starting at  before switching to the branch. This is the transactional equivalent of +

that is to say, the branch is not reset/created unless `git switch` is successful (e.g., when the branch is in use in another worktree, not just the current branch stays the same, but the branch is not reset to the start-point, either).

`-C `:: `--force-create `:: Similar to `--create` except that if  already exists, it will be reset to . This is a convenient shortcut for: +

`-d`:: `--detach`:: Switch to a commit for inspection and discardable experiments. See the "DETACHED HEAD" section in git-checkout for details.

`--guess`:: `--no-guess`:: If  is not found but there does exist a tracking branch in exactly one remote (call it ) with a matching name, treat as equivalent to +

If the branch exists in multiple remotes and one of them is named by the `checkout.defaultRemote` configuration variable, we'll use that one for the purposes of disambiguation, even if the  isn't unique across all remotes. Set it to e.g. `checkout.defaultRemote=origin` to always checkout remote branches from there if  is ambiguous but exists on the 'origin' remote. See also `checkout.defaultRemote` in git-config. + `--guess` is the default behavior. Use `--no-guess` to disable it. + The default behavior can be set via the `checkout.guess` configuration variable.

`--discard-changes`:: Proceed even if the index or the working tree differs from `HEAD`. Both the index and working tree are restored to match the switching target. If `--recurse-submodules` is specified, submodule content is also restored to match the switching target. This is used to throw away local changes.

`-m`:: `--merge`:: If you have local modifications to one or more files that are different between the current branch and the branch to which you are switching, the command normally refuses to switch branches in order to preserve your modifications in context. However, with this option, the conflicting local changes are automatically stashed before the switch and reapplied afterwards. If the local changes do not overlap with the differences between branches, the switch proceeds without stashing. If reapplying the stash results in conflicts, the entry is saved to the stash list. Resolve the conflicts and run `git stash drop` when done, or clear the working tree (e.g. with `git reset --hard`) before running `git stash pop` later to re-apply your changes.

`-q`:: `--quiet`:: Quiet, suppress feedback messages.

`-t`:: `--track[ (direct|inherit)]`:: When creating a new branch, set up "upstream" configuration. `-c` is implied. See `--track` in git-branch for details. + If no `-c` option is given, the name of the new branch will be derived from the remote-tracking branch, by looking at the local part of the refspec configured for the corresponding remote, and then stripping the initial part up to the "*". This would tell us to use `hack` as the local branch when branching off of `origin/hack` (or `remotes/origin/hack`, or even `refs/remotes/origin/hack`). If the given name has no slash, or the above guessing results in an empty name, the guessing is aborted. You can explicitly give a name with `-c` in such a case.

### git-tag

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-tag.adoc)

#### Git tag

Add a tag reference in `refs/tags/`, unless `-d`/`-l`/`-v` is given to delete, list or verify tags.

Unless `-f` is given, the named tag must not yet exist.

If one of `-a`, `-s`, or `-u ` is passed, the command creates a 'tag' object, and requires a tag message. Unless `-m ` or `-F ` is given, an editor is started for the user to type in the tag message.

If `-m ` or `-F ` or `--trailer [=]` is given and `-a`, `-s`, and `-u ` are absent, `-a` is implied.

Otherwise, a tag reference that points directly at the given object (i.e., a lightweight tag) is created.

A cryptographically signed tag object will be created when `-s` or `-u ` is used. The signing backend (GPG, X.509, SSH, etc.) is controlled by the `gpg.format` configuration variable, defaulting to OpenPGP. When `-u ` is not used, the committer identity for the current user is used to find the key for signing. The configuration variable `gpg.program` is used to specify a custom signing binary.

Tag objects (created with `-a`, `-s`, or `-u`) are called "annotated" tags; they contain a creation date, the tagger name and e-mail, a tagging message, and an optional cryptographic signature. Whereas a "lightweight" tag is simply a name for an object (usually a commit object).

Annotated tags are meant for release while lightweight tags are meant for private or temporary object labels. For this reason, some git commands for naming objects (like `git describe`) will ignore lightweight tags by default.

`-a`:: `--annotate`:: Make an unsigned, annotated tag object

`-s`:: `--sign`:: Make a cryptographically signed tag, using the default signing key. The signing backend used depends on the `gpg.format` configuration variable. The default key is determined by the backend. For GPG, it's based on the committer's email address, while for SSH it may be a specific key file or agent identity. See git-config.

`--no-sign`:: Override `tag.gpgSign` configuration variable that is set to force each and every tag to be signed.

`-u `:: `--local-user=`:: Make a cryptographically signed tag using the given key. The format of the and the backend used depend on the `gpg.format` configuration variable. See git-config.

`-f`:: `--force`:: Replace an existing tag with the given name (instead of failing)

`-d`:: `--delete`:: Delete existing tags with the given names.

`-v`:: `--verify`:: Verify the cryptographic signature of the given tags.

`-n`:: __ specifies how many lines from the annotation, if any, are printed when using `-l`. Implies `--list`. + The default is not to print any annotation lines. If no number is given to `-n`, only the first line is printed. If the tag is not annotated, the commit message is displayed instead.

`-l`:: `--list`:: List tags. With optional `...`, e.g. `git tag --list 'v-*'`, list only the tags that match the pattern(s). + Running `git tag` without arguments also lists all tags. The pattern is a shell wildcard (i.e., matched using `fnmatch`(3)). Multiple patterns may be given; if any of them matches, the tag is shown. + This option is implicitly supplied if any other list-like option such as `--contains` is provided. See the documentation for each of those options for details.

`--sort=`:: Sort based on the key given. Prefix `-` to sort in descending order of the value. You may use the `--sort=` option multiple times, in which case the last __ becomes the primary key. Also supports "`version:refname`" or "`v:refname`" (tag names are treated as versions). The "`version:refname`" sort order can also be affected by the "`versionsort.suffix`" configuration variable. The keys supported are the same as those in `git for-each-ref`. Sort order defaults to the value configured for the `tag.sort` variable if it exists, or lexicographic order otherwise. See git-config.

## git-worktree

### git-worktree

[Source · git/git](https://github.com/git/git/blob/master/Documentation/git-worktree.adoc)

#### Git worktree

Manage multiple working trees attached to the same repository.

A git repository can support multiple working trees, allowing you to check out more than one branch at a time. With `git worktree add` a new working tree is associated with the repository, along with additional metadata that differentiates that working tree from others in the same repository. The working tree, along with this metadata, is called a "worktree".

This new worktree is called a "linked worktree" as opposed to the "main worktree" prepared by git-init or git-clone. A repository has one main worktree (if it's not a bare repository) and zero or more linked worktrees. When you are done with a linked worktree, remove it with `git worktree remove`.

If the working tree for a linked worktree is stored on a portable device or network share which is not always mounted, you can prevent its administrative files from being pruned by issuing the `git worktree lock` command, optionally specifying `--reason` to explain why the worktree is locked.

Create a worktree at  and checkout  into it. The new worktree is linked to the current repository, sharing everything except per-worktree files such as `HEAD`, `index`, etc. As a convenience,  may be a bare "`-`", which is synonymous with `@{-1}`. + If  is a branch name (call it ) and is not found, and neither `-b` nor `-B` nor `--detach` are used, but there does exist a tracking branch in exactly one remote (call it ) with a matching name, treat as equivalent to: +

If the branch exists in multiple remotes and one of them is named by the `checkout.defaultRemote` configuration variable, we'll use that one for the purposes of disambiguation, even if the  isn't unique across all remotes. Set it to e.g. `checkout.defaultRemote=origin` to always checkout remote branches from there if  is ambiguous but exists on the `origin` remote. See also `checkout.defaultRemote` in git-config. + If  is omitted and neither `-b` nor `-B` nor `--detach` used, then, as a convenience, the new worktree is associated with a branch (call it ) named after `$(basename )`. If  doesn't exist, a new branch based on `HEAD` is automatically created as if `-b ` was given. If  does exist, it will be checked out in the new worktree, if it's not checked out anywhere else, otherwise the command will refuse to create the worktree (unless `--force` is used). + If  is omitted, neither `--detach`, or `--orphan` is used, and there are no valid local branches (or remote branches if `--guess-remote` is specified) then, as a convenience, the new worktree is associated with a new unborn branch named  (after `$(basename )` if neither `-b` or `-B` is used) as if `--orphan` was passed to the command. In the event the repository has a remote and `--guess-remote` is used, but no remote or local branches exist, then the command fails with a warning reminding the user to fetch from their remote first (or override by using `-f`/`--force`).

List details of each worktree. The main worktree is listed first, followed by each of the linked worktrees. The output details include whether the worktree is bare, the revision currently checked out, the branch currently checked out (or "detached HEAD" if none), "locked" if the worktree is locked, "prunable" if the worktree can be pruned by the `prune` command.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- git/git contributors — GPL-2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
