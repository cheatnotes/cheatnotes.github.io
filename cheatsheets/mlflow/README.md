# MLflow Cheat Sheet

Log comparable classifier runs to SQLite, record parameters and find the best validation score.

Compare thresholds on the same four labeled examples. Store the results in a local database so a second script can query them. Reserve a separate final evaluation set when choosing a real production threshold.

## MLflow commands

Install the full MLflow distribution for SQLite support. The scripts intentionally use disposable databases. The CLI commands below use a separate persistent local database and a new experiment named lab.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://mlflow.org/docs/latest/api_reference/cli.html) · 30 commands

### Prepare the workspace

**Check** · Use Python 3.12 for the included fixtures. Confirm the interpreter before installing dependencies.

```bash
python --version
```

**Change** · Create a clean environment in the extracted examples folder to avoid dependency conflicts.

```bash
python -m venv .venv
```

**Change** · Select the environment in Bash. Run the remaining Python commands in this shell.

```bash
source .venv/bin/activate
```

**Check** · Verify that the shell resolves Python to the intended virtual environment.

```bash
python -c 'import sys; print(sys.executable)'
```

**Change** · Install the direct dependency versions supplied with the examples. Resolve any platform-specific wheel differences before continuing.

```bash
python -m pip install -r requirements.txt
```

**Check** · Inspect the main distribution version, installation path and dependencies.

```bash
python -m pip show mlflow
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'import mlflow; print("Import OK")'
```

**Change** · Record the full resolved environment in a new file. Review private package URLs before sharing.

```bash
python -m pip freeze > lab-lock.txt
```

**Check** · Compare installed packages with the environment used to reproduce an issue.

```bash
python -m pip list --format=columns
```

### Run the three included examples

**Change** · Check syntax before running the record.py example. This does not execute application logic.

```bash
python -m py_compile record.py
```

**Change** · Track a local experiment. The metric round trip returns 0.875.

```bash
python record.py
```

**Change** · Check syntax before running the compare.py example. This does not execute application logic.

```bash
python -m py_compile compare.py
```

**Change** · Select a run by metric. The best recorded loss is 0.12.

```bash
python compare.py
```

**Change** · Check syntax before running the history.py example. This does not execute application logic.

```bash
python -m py_compile history.py
```

**Change** · Recover the learning curve. Three ordered pairs show loss falling from 1.0 to 0.25.

```bash
python history.py
```

### Tracking and experiments

**Check** · Confirm the CLI is installed in the active Python environment.

```bash
mlflow --version
```

**Change** · Point subsequent commands at a relative SQLite file in the current directory.

```bash
export MLFLOW_TRACKING_URI=sqlite:///lab.db
```

**Check** · Inspect the selected storage scheme without printing credentials.

```bash
python -c 'import mlflow; print(mlflow.get_tracking_uri().split(":")[0])'
```

**Change** · Create a named experiment in the local backend and record its numeric ID.

```bash
mlflow experiments create --experiment-name lab
```

**Check** · List visible experiments and their identifiers.

```bash
mlflow experiments search
```

**Change** · Select the existing lab experiment for Python calls that do not override it.

```bash
export MLFLOW_EXPERIMENT_NAME=lab
```

**Change** · Create a persistent run in the selected lab and print its identifier.

```bash
python -c 'import mlflow; r=mlflow.start_run(); mlflow.log_metric("quality",.9); print(r.info.run_id); mlflow.end_run()'
```

**Check** · Substitute the ID from experiment creation to find recent run IDs.

```bash
mlflow runs list --experiment-id "$EXPERIMENT_ID"
```

**Check** · Review the selected run status, parameters and logged metrics.

```bash
mlflow runs describe --run-id "$RUN_ID"
```

**Check** · List the root artifacts for the chosen run without downloading them.

```bash
mlflow artifacts list --run-id "$RUN_ID"
```

### Server and lifecycle

**Change** · Serve the local tracking database on loopback from the same directory.

```bash
mlflow server --backend-store-uri sqlite:///lab.db --host 127.0.0.1 --port 5000
```

**Check** · Check that the tracking server responds before configuring clients.

```bash
curl -fsS http://127.0.0.1:5000/health
```

**Remove** · Soft-delete a verified test run. This changes visibility and is not storage reclamation.

```bash
mlflow runs delete --run-id "$RUN_ID"
```

**Change** · Recover the selected soft-deleted run before permanent garbage collection.

```bash
mlflow runs restore --run-id "$RUN_ID"
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install mlflow==3.19.0
```

### 1. Track a local experiment

A temporary SQLite backend isolates the experiment from shared infrastructure. Record a parameter and a metric, then fetch the run through its ID to verify persistence.

Save as record.py and run python record.py.

```python
import tempfile, mlflow
from pathlib import Path

with tempfile.TemporaryDirectory() as temp:
    mlflow.set_tracking_uri("sqlite:///" + str(Path(temp) / "runs.db"))
    mlflow.set_experiment("tiny")
    with mlflow.start_run() as run:
        mlflow.log_param("depth", 3)
        mlflow.log_metric("accuracy", .875)
    print(mlflow.get_run(run.info.run_id).data.metrics["accuracy"])
```

> **Expected result** · The metric round trip returns 0.875.

### 2. Select a run by metric

Order results by the metric and restrict the search to the experiment created here. The synthetic validation losses illustrate selection without any model training.

Save as compare.py and run python compare.py.

```python
from pathlib import Path
from tempfile import TemporaryDirectory
from mlflow import MlflowClient

with TemporaryDirectory() as folder:
    c = MlflowClient(tracking_uri="sqlite:///" + str(Path(folder) / "lab.db"))
    exp = c.create_experiment("validation")
    for loss in [.24, .12, .31]:
        rid = c.create_run(exp).info.run_id
        c.log_metric(rid, "loss", loss)
        c.set_terminated(rid)
    best = c.search_runs([exp], order_by=["metrics.loss ASC"], max_results=1)
    print(best[0].data.metrics)
```

> **Expected result** · The best recorded loss is 0.12.

### 3. Recover the learning curve

A run summary returns the latest metric. Fetch the metric history when you need each step, then order by the recorded step explicitly.

Save as history.py and run python history.py.

```python
from tempfile import TemporaryDirectory
from pathlib import Path
from mlflow import MlflowClient

with TemporaryDirectory() as folder:
    c = MlflowClient(tracking_uri="sqlite:///" + str(Path(folder) / "lab.db"))
    rid = c.create_run(c.create_experiment("history")).info.run_id
    for step, loss in enumerate([1., .5, .25]):
        c.log_metric(rid, "loss", loss, step=step)
    c.set_terminated(rid)
    points = sorted((m.step, m.value) for m in c.get_metric_history(rid, "loss"))
    assert len(points) == 3
    print(points)
```

> **Expected result** · Three ordered pairs show loss falling from 1.0 to 0.25.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `set_tracking_uri` | Choose the tracking backend |
| `set_experiment` | Group related runs |
| `start_run` | Open a run context |
| `log_param` | Record a setting |
| `log_metric` | Record a numerical observation |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
mlflow-skinny==3.19.0
sqlalchemy>=2,<3
alembic>=1.13,<2
```

## Worked example

### `track.py`

```python
import mlflow

def connect():
    mlflow.set_tracking_uri("sqlite:///notes.db")
    return mlflow.set_experiment("threshold-study")

def evaluate(cutoff):
    cases = [(0.9, 1), (0.7, 0), (0.55, 1), (0.1, 0)]
    hits = sum((p >= cutoff) == y for p, y in cases)
    return hits / len(cases)

if __name__ == "__main__":
    connect()
    for threshold in (0.5, 0.6, 0.95):
        with mlflow.start_run(run_name=f"cutoff-{threshold}"):
            mlflow.log_param("threshold", threshold)
            mlflow.log_metric("accuracy", evaluate(threshold))
            mlflow.set_tag("dataset", "toy-v1")
            print(threshold, evaluate(threshold))
```

```bash
python track.py
```

Expect accuracies of 0.75, 0.50 and 0.50. Each threshold gets its own run. Repeating the script creates another set of runs without overwriting previous measurements.

## Verify the result

### `check.py`

```python
from mlflow import MlflowClient
from track import connect

experiment = connect()
client = MlflowClient()
runs = client.search_runs(
    [experiment.experiment_id],
    filter_string="tags.dataset = 'toy-v1'",
    order_by=["metrics.accuracy DESC"], max_results=1)
assert runs, "Run track.py first"
best = runs[0].data
print(best.params["threshold"], best.metrics["accuracy"])
assert best.metrics["accuracy"] == 0.75
```

```bash
python check.py
```

The best threshold is 0.5 on this small fixture. Parameters are stored as strings, while metric values are numeric. Sorting by the metric avoids lexical ordering.

## Practice exercise

Add a recall metric to every run. Check whether choosing the highest recall gives the same preferred threshold as accuracy.

## Troubleshooting

**No runs found** — Launch both scripts from the same directory. Relative SQLite paths resolve from the current working directory.

**Runs mixed across datasets** — Change the dataset tag when the input rows change and filter on it in the query.

## Official documentation

[MLflow reference](https://mlflow.org/docs/latest/ml/tracking/)


## Practice lab

### The best run cannot be reproduced

Store the dataset revision, split seed and threshold beside the metric. Query only runs using the same evaluation set. Recreate the winning settings and compare the underlying predictions before accepting a match on aggregate accuracy.

## MLflow reference

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Fluent

[Source · mlflow-skinny 3.19.0](https://pypi.org/project/mlflow-skinny/3.19.0/)

Module file · `mlflow/tracking/fluent.py`

**`set_experiment`**

Set the given experiment as the active experiment. The experiment must either be specified by name via `experiment_name` or by ID via `experiment_id`. The experiment name and ID cannot both be specified.

`experiment_name` — Case sensitive name of the experiment to be activated.

`experiment_id` — ID of the experiment to be activated. If an experiment with this ID does not exist, an exception is thrown.

`trace_location` — Optional UC trace location used to configure the experiment-derived tracing destination. Must be an instance of `mlflow.entities.trace_location.UnityCatalog(...)`.

**`set_agent`**

`Args` — not exist, a new experiment is created. On Databricks, the name must be an absolute workspace path, for example `"/Users//my-agent"`.

`experiment_id` — ID of the agent's experiment. Cannot be specified together with `name`.

`trace_location` — Optional UC trace location to link to the experiment. Must be an instance of `mlflow.entities.trace_location.UnityCatalog(...)`. Only supported with a Databricks tracking URI.

**`ActiveRun`**

Wrapper around mlflow.entities.Run to enable using Python `with` syntax.

**`start_run`**

Start a new MLflow run, setting it as the active run under which metrics and parameters will be logged. The return value can be used as a context manager within a `with` block; otherwise, you must call `end_run()` to terminate the current run.

If you pass a `run_id` or the `MLFLOW_RUN_ID` environment variable is set, `start_run` attempts to resume a run with the specified run ID and other parameters are ignored. `run_id` takes precedence over `MLFLOW_RUN_ID`.

If resuming an existing run, the run status is set to `RunStatus.RUNNING`.

MLflow sets a variety of default tags on the run, as defined in MLflow system tags.

`Args` — and metrics under that run. The run's end time is unset and its status is set to running, but the run's other attributes (`source_version`, `source_type`, etc.) are not changed.

`experiment_id` — ID of the experiment under which to create the current run (applicable only when `run_id` is not specified). If `experiment_id` argument is unspecified, will look for valid experiment in the following order: activated using `set_experiment`, `MLFLOW_EXPERIMENT_NAME` environment variable, `MLFLOW_EXPERIMENT_ID` environment variable, or the default experiment as defined by the tracking server.

`run_name` — Name of new run, should be a non-empty string. Used only when `run_id` is unspecified. If a new run is created and `run_name` is not specified, a random name will be generated for the run.

`nested` — Controls whether run is nested in parent run. `True` creates a nested run.

`parent_run_id` — If specified, the current run will be nested under the run with the specified UUID. The parent run must be in the ACTIVE state.

`tags` — An optional dictionary of string keys and values to set as tags on the run. If a run is being resumed, these tags are set on the resumed run. If a new run is being created, these tags are set on the new run.

`description` — An optional string that populates the description box of the run. If a run is being resumed, the description is set on the resumed run. If a new run is being created, the description is set on the new run.

`log_system_metrics` — bool, defaults to None. If True, system metrics will be logged to MLflow, e.g., cpu/gpu utilization. If None, we will check environment variable `MLFLOW_ENABLE_SYSTEM_METRICS_LOGGING` to determine whether to log system metrics. System metrics logging is an experimental feature in MLflow 2.8 and subject to change.

`description` — starting a parent for experiment 7 version tag value: v1 priority tag value: P1 -- child runs: run_id params.child tags.mlflow.runName 0 7d175204675e40328e46d9a6a5a7ee6a yes CHILD_RUN

**`end_run`**

End an active MLflow run (if there is one).

`run_id` — b47ee4563368419880b44ad8535f6371; status: FINISHED -- Active run: None

**`active_run`**

Get the currently active `Run`, or None if no such run exists.

**`last_active_run`**

Gets the most recent active run.

**`get_run`**

Fetch the run from backend store. The resulting Run contains a collection of run metadata -- RunInfo as well as a collection of run parameters, tags, and metrics -- RunData. It also contains a collection of run inputs (experimental), including information about datasets used by the run -- RunInputs. In the case where multiple metrics with the same key are logged for the run, the RunData contains the most recently logged value at the largest step for each metric.

`run_id` — Unique identifier for the run.

**`get_parent_run`**

Gets the parent run for the given run id if one exists.

`run_id` — Unique identifier for the child run.

**`log_param`**

Log a parameter (e.g. model hyperparameter) under the current run. If no run is active, this method will create a new active run.

`Args` — (-), periods (.), spaces (), and slashes (/). All backend stores support keys up to length 250, but some may support larger keys.

`value` — Parameter value, but will be string-ified if not. All built-in backend stores support values up to length 6000, but some may support larger values.

`synchronous` — *Experimental* If True, blocks until the parameter is logged successfully. If False, logs the parameter asynchronously and returns a future representing the logging operation. If None, read from environment variable `MLFLOW_ENABLE_ASYNC_LOGGING`, which defaults to False if not set.

`Returns` — mlflow.utils.async_logging.run_operations.RunOperations instance that represents future for logging operation.

**`flush_async_logging`**

Flush all pending async logging.

**`flush_artifact_async_logging`**

Flush all pending artifact async logging.

**`flush_trace_async_logging`**

Flush all pending trace async logging.

`terminate` — If True, shut down the logging threads after flushing.

**`set_experiment_tag`**

Set a tag on the current experiment. Value is converted to a string.

`Args` — periods (.), spaces (), and slashes (/). All backend stores will support keys up to length 250, but some may support larger keys.

`value` — Tag value, but will be string-ified if not. All backend stores will support values up to length 5000, but some may support larger values.

with mlflow.start_run(): mlflow.set_experiment_tag("release.version", "2.2.0")

**`set_tag`**

Set a tag under the current run. If no run is active, this method will create a new active run.

`synchronous` — *Experimental* If True, blocks until the tag is logged successfully. If False, logs the tag asynchronously and returns a future representing the logging operation. If None, read from environment variable `MLFLOW_ENABLE_ASYNC_LOGGING`, which defaults to False if not set.

**`log_metric`**

Log a metric under the current run. If no run is active, this method will create a new active run.

`Args` — dashes (-), periods (.), spaces (), and slashes (/). All backend stores will support keys up to length 250, but some may support larger keys.

`value` — Metric value. Note that some special values such as +/- Infinity may be replaced by other values depending on the store. For example, the SQLAlchemy store replaces +/- Infinity with max / min float values. All backend stores will support values up to length 5000, but some may support larger values.

`step` — Metric step. Defaults to zero if unspecified.

`synchronous` — *Experimental* If True, blocks until the metric is logged successfully. If False, logs the metric asynchronously and returns a future representing the logging operation. If None, read from environment variable `MLFLOW_ENABLE_ASYNC_LOGGING`, which defaults to False if not set.

`timestamp` — Time when this metric was calculated. Defaults to the current system time.

`run_id` — If specified, log the metric to the specified run. If not specified, log the metric to the currently active run.

`model_id` — The ID of the model associated with the metric. If not specified, use the current active model ID set by mlflow.set_active_model. If no active model exists, the models IDs associated with the specified or active run will be used.

`dataset` — The dataset associated with the metric.

`Returns` — When `synchronous=False`, returns `RunOperations` that represents future for logging operation.

**`log_metrics`**

Log multiple metrics for the current run. If no run is active, this method will create a new active run.

`Args` — values such as +/- Infinity may be replaced by other values depending on the store. For example, sql based store may replace +/- Infinity with max / min float values.

`step` — A single integer step at which to log the specified Metrics. If unspecified, each metric is logged at step zero.

`synchronous` — *Experimental* If True, blocks until the metrics are logged successfully. If False, logs the metrics asynchronously and returns a future representing the logging operation. If None, read from environment variable `MLFLOW_ENABLE_ASYNC_LOGGING`, which defaults to False if not set.

`run_id` — Run ID. If specified, log metrics to the specified run. If not specified, log metrics to the currently active run.

`timestamp` — Time when these metrics were calculated. Defaults to the current system time.

`dataset` — The dataset associated with the metrics.

**`log_params`**

Log a batch of params for the current run. If no run is active, this method will create a new active run.

`synchronous` — *Experimental* If True, blocks until the parameters are logged successfully. If False, logs the parameters asynchronously and returns a future representing the logging operation. If None, read from environment variable `MLFLOW_ENABLE_ASYNC_LOGGING`, which defaults to False if not set.

`run_id` — Run ID. If specified, log params to the specified run. If not specified, log params to the currently active run.

**`log_input`**

Log a dataset used in the current run.

`dataset` — mlflow.data.dataset.Dataset object to be logged.

`context` — Context in which the dataset is used. For example: "training", "testing". This will be set as an input tag with key `mlflow.data.context`.

`tags` — Tags to be associated with the dataset. Dictionary of tag_key -&gt; tag_value.

`model` — A mlflow.entities.LoggedModelInput instance to log as input to the run.

**`log_inputs`**

Log a batch of datasets used in the current run.

The lists of `datasets`, `contexts`, `tags_list` must have the same length. The entries in these lists can be `None`, which represents empty value to the corresponding input.

`datasets` — List of mlflow.data.dataset.Dataset object to be logged.

`contexts` — List of context in which the dataset is used. For example: "training", "testing". This will be set as an input tag with key `mlflow.data.context`.

`tags_list` — List of tags to be associated with the dataset. Dictionary of tag_key -&gt; tag_value.

`models` — List of mlflow.entities.LoggedModelInput instance to log as input to the run. Currently only Databricks managed MLflow supports this argument.

**`set_experiment_tags`**

Set tags for the current active experiment.

`tags` — Dictionary containing tag names and corresponding values.

**`set_tags`**

Log a batch of tags for the current run. If no run is active, this method will create a new active run.

`synchronous` — *Experimental* If True, blocks until tags are logged successfully. If False, logs tags asynchronously and returns a future representing the logging operation. If None, read from environment variable `MLFLOW_ENABLE_ASYNC_LOGGING`, which defaults to False if not set.

**`log_artifact`**

Log a local file or directory as an artifact of the currently active run. If no run is active, this method will create a new active run.

`local_path` — Path to the file to write.

`run_id` — If specified, log the artifact to the specified run. If not specified, log the artifact to the currently active run.

**`log_artifacts`**

Log all the contents of a local directory as artifacts of the run. If no run is active, this method will create a new active run.

`local_dir` — Path to the directory of files to write.

`run_id` — If specified, log the artifacts to the specified run. If not specified, log the artifacts to the currently active run.

**`log_text`**

Log text as an artifact.

`text` — String containing text to log.

`artifact_file` — The run-relative artifact file path in posixpath format to which the text is saved (e.g. "dir/file.txt").

with mlflow.start_run(): # Log text to a file under the run's root artifact directory mlflow.log_text("text1", "file1.txt")

**`log_dict`**

Log a JSON/YAML-serializable object (e.g. `dict`) as an artifact. The serialization format (JSON or YAML) is automatically inferred from the extension of `artifact_file`. If the file extension doesn't exist or match any of [".json", ".yml", ".yaml"], JSON format is used.

`artifact_file` — The run-relative artifact file path in posixpath format to which the dictionary is saved (e.g. "dir/data.json").

`run_id` — If specified, log the dictionary to the specified run. If not specified, log the dictionary to the currently active run.

with mlflow.start_run(): # Log a dictionary as a JSON file under the run's root artifact directory mlflow.log_dict(dictionary, "data.json")

**`log_stream`**

Log a binary file-like object (e.g., `io.BytesIO`) as an artifact.

`stream` — A binary file-like object supporting `.read()` method (e.g., `io.BytesIO`).

`artifact_file` — The run-relative artifact file path in posixpath format to which the stream content is saved (e.g. "dir/file.bin").

with mlflow.start_run(): # Log a BytesIO stream bytes_stream = io.BytesIO(b"binary content") mlflow.log_stream(bytes_stream, "binary_file.bin")

**`log_figure`**

`save_kwargs` — Additional keyword arguments passed to the method that saves the figure.

fig, ax = plt.subplots() ax.plot([0, 1], [2, 3])

with mlflow.start_run(): mlflow.log_figure(fig, "figure.html")

**`log_image`**

Time-stepped image logging: Ideal for tracking changes or progressions through iterative processes (e.g., during model training phases).

Artifact file image logging: Best suited for static image logging where the image is saved directly as a file artifact.

The following image formats are supported: - `numpy.ndarray`_ - `PIL.Image.Image`_

`https` — - mlflow.Image: An MLflow wrapper around PIL image for convenient image logging.

`image` — The image object to be logged.

`key` — Image name for time-stepped image logging. This string may only contain alphanumerics, underscores (_), dashes (-), periods (.), spaces (), and slashes (/).

`step` — Integer training step (iteration) at which the image was saved. Defaults to 0.

`timestamp` — Time when this image was saved. Defaults to the current system time.

`synchronous` — *Experimental* If True, blocks until the image is logged successfully.

with mlflow.start_run(): mlflow.log_image(image, key="dogs", step=3)

**`log_table`**

Log a table to MLflow Tracking as a JSON artifact. If the artifact_file already exists in the run, the data would be appended to the existing artifact_file.

`data` — Dictionary or pandas.DataFrame to log.

`artifact_file` — The run-relative artifact file path in posixpath format to which the table is saved (e.g. "dir/file.json").

`run_id` — If specified, log the table to the specified run. If not specified, log the table to the currently active run.

**`load_table`**

Load a table from MLflow Tracking as a pandas.DataFrame. The table is loaded from the specified artifact_file in the specified run_ids. The extra_columns are columns that are not in the table but are augmented with run information and added to the DataFrame.

`Args` — table to load (e.g. "dir/file.json").

`run_ids` — Optional list of run_ids to load the table from. If no run_ids are specified, the table is loaded from all runs in the current experiment.

`extra_columns` — Optional list of extra columns to add to the returned DataFrame For example, if extra_columns=["run_id"], then the returned DataFrame will have a column named run_id.

`Returns` — or else throw a MlflowException.

with mlflow.start_run() as run: # Log the dictionary as a table mlflow.log_table(data=table_dict, artifact_file="qabot_eval_results.json") run_id = run.info.run_id

with mlflow.start_run(): # Log the dictionary as a table mlflow.log_table(data=table_dict, artifact_file="qabot_eval_results.json")

**`get_experiment`**

Retrieve an experiment by experiment_id from the backend store

`experiment_id` — The string-ified experiment ID returned from `create_experiment`.

**`get_experiment_by_name`**

Retrieve an experiment by experiment name from the backend store

`name` — The case sensitive experiment name.

`Returns` — if an experiment with the specified name exists, otherwise None.

**`search_experiments`**

Search for experiments that match the specified search query.

`Args` — defined in mlflow.entities.ViewType.

`max_results` — If passed, specifies the maximum number of experiments desired. If not passed, all experiments will be returned.

`filter_string` — Filter query string (e.g., `"name = 'my_experiment'"`), defaults to searching for all experiments. The following identifiers, comparators, and logical operators are supported.

Identifiers - `name`: Experiment name - `creation_time`: Experiment creation time - `last_update_time`: Experiment last update time - `tags.`: Experiment tag. If `tag_key` contains spaces, it must be wrapped with backticks (e.g., `"tags.`extra key`"`).

Comparators for string attributes and tags - `=`: Equal to - `!=`: Not equal to - `LIKE`: Case-sensitive pattern match - `ILIKE`: Case-insensitive pattern match

Logical operators - `AND`: Combines two sub-queries and returns True if both of them are True.

**`create_experiment`**

`name` — The experiment name, must be a non-empty unique string.

`artifact_location` — The location to store run artifacts. If not provided, the server picks an appropriate default.

`tags` — An optional dictionary of string keys and values to set as tags on the experiment.

`trace_location` — Optional UC trace location to link to the experiment. Must be an instance of `mlflow.entities.trace_location.UnityCatalog(...)`. If `table_prefix` is not set, it defaults to the experiment ID. Note: call `mlflow.set_experiment` afterward to activate the experiment and sync the trace provider.

**`restore_experiment`**

Restore a deleted experiment unless permanently deleted.

`Lifecycle_stage` — deleted Last Updated timestamp: 1662004217511 --

`Lifecycle_stage` — active Last Updated timestamp: 1662004217512

**`initialize_logged_model`**

Initialize a LoggedModel. Creates a LoggedModel with status `PENDING` and no artifacts. You must add artifacts to the model and finalize it to the `READY` state, for example by calling a flavor-specific `log_model()` method such as mlflow.pyfunc.log_model().

`name` — The name of the model. If not specified, a random name will be generated.

`source_run_id` — The ID of the run that the model is associated with. If unspecified and a run is active, the active run ID will be used.

`tags` — A dictionary of string keys and values to set as tags on the model.

`params` — A dictionary of string keys and values to set as parameters on the model.

`model_type` — The type of the model.

`experiment_id` — The experiment ID of the experiment to which the model belongs.

**`create_external_model`**

Create a new LoggedModel whose artifacts are stored outside of MLflow. This is useful for tracking parameters and performance data (metrics, traces etc.) for a model, application, or generative AI agent that is not packaged using the MLflow Model format.

`model_type` — The type of the model. This is a user-defined string that can be used to search and compare related models. For example, setting `model_type="agent"` enables you to easily search for this model and compare it to other models of type `"agent"` in the future.

**`log_model_params`**

Log params to the specified logged model.

`params` — Params to log on the model.

`model_id` — ID of the model. If not specified, use the current active model ID.

**`import_checkpoints`**

Create external models for all top-level files and directories under the specified checkpoint path.

This API only supports Databricks runtime currently.

`Args` — Only Databricks Unity Catalog Volume path is supported for now. It must follows the "/Volumes////" format specified

`Note` — Each path must be isolated from other models and runs.

`source_run_id` — ID of the MLflow source run that these checkpoints were trained with. If not provided, uses the current active run if available.

`model_prefix` — String prefix to prepend to the name of each external model created from each checkpoint. If not provided, no prefix is applied.

`overwrite_checkpoints` — If True and existing models are found with the same name in the associated experiment, they will be deleted and recreated to point to the latest checkpoint. Defaults to False.

`Returns` — new created models, otherwise the list contains new created models for the new model names and existing models for the existing model names.

## Tracking · Client

[Source · mlflow-skinny 3.19.0](https://pypi.org/project/mlflow-skinny/3.19.0/)

Module file · `mlflow/tracking/client.py`

**`MlflowClient`**

This layered structure provides a unified API while preserving independent implementations.

`Args` — to the service set by `mlflow.tracking.set_tracking_uri`. See Where Runs Get Recorded for more info.

`registry_uri` — Address of local or remote model registry server. If not provided, defaults to the service set by `mlflow.tracking.set_registry_uri`. If no such service was set, defaults to the tracking uri of the client.

`workspace_store_uri` — Address of the workspace provider backend. Defaults to the tracking URI when unspecified, but can be pointed at a dedicated workspace store.

**`MlflowClient.get_workspace_store_uri`**

Return the resolved workspace provider URI. This value is always non-null because `resolve_workspace_store_uri()` falls back to the tracking URI when no workspace URI is explicitly provided.

**`MlflowClient.list_workspaces`**

Return the list of workspaces available to the current user.

**`MlflowClient.create_workspace`**

Create a new workspace.

`name` — The workspace name (alphanumeric, hyphens, underscores only).

`description` — Optional description of the workspace.

`default_artifact_root` — Optional artifact root URI; falls back to server default.

`trace_archival_config` — Optional Python-side grouping for trace archival settings. Use `TraceArchivalConfig.location` to set the archival storage URI/root and `TraceArchivalConfig.retention` to set the archived-trace retention duration such as `30d` or `12h`. Leave fields as `None` to omit them from the create request.

**`MlflowClient.get_workspace`**

Return metadata for the specified workspace.

**`MlflowClient.update_workspace`**

Update metadata for an existing workspace.

`name` — The name of the workspace to update.

`description` — New description, or `None` to leave unchanged.

`default_artifact_root` — New artifact root URI, empty string to clear, or `None`.

`trace_archival_config` — Optional Python-side grouping for trace archival settings. Use `TraceArchivalConfig.location` to update the archival storage URI/root and `TraceArchivalConfig.retention` to update the archived-trace retention duration such as `30d` or `12h`. Use an empty string to clear an existing value, or leave fields as `None` to keep the current value unchanged.

**`MlflowClient.get_metric_history`**

Return a list of metric objects corresponding to all values logged for a given metric.

`run_id` — Unique identifier for run.

`key` — Metric name within the run.

**`MlflowClient.create_run`**

Create a mlflow.entities.Run object that can be associated with metrics, parameters, artifacts, etc. Unlike mlflow.projects.run, creates objects but does not run code. Unlike mlflow.start_run, does not change the "active run" used by mlflow.log_param.

`start_time` — If not provided, use the current timestamp.

`tags` — A dictionary of key-value pairs that are converted into mlflow.entities.RunTag objects.

`run_name` — The name of this run.

Run tags: {'engineering': 'ML Platform'} Experiment id: 0 Run id: 65fb9e2198764354bab398105f2e70c1 Run name: platform-run-24

**`MlflowClient.register_prompt`**

Register a new Prompt in the MLflow Prompt Registry.

A Prompt is a pair of name and template content at minimum. With MLflow Prompt Registry, you can create, manage, and version control prompts with the MLflow's robust model tracking framework.

If there is no registered prompt with the given name, a new prompt will be created. Otherwise, a new version of the existing prompt will be created.

**`MlflowClient.search_prompts`**

Search for prompts in the MLflow Prompt Registry.

This call returns prompt metadata for prompts that have been marked as prompts (i.e. tagged with `mlflow.prompt.is_prompt=true`). We can further restrict results via a standard registry filter expression.

Inspect the returned object's `.token` attribute to fetch subsequent pages.

**`MlflowClient.load_prompt`**

Load a Prompt from the MLflow Prompt Registry.

The prompt can be specified by name and version, or by URI.

**`MlflowClient.link_prompt_version_to_run`**

Link a prompt registered within the MLflow Prompt Registry with an MLflow Run.

This API is not thread-safe. If you are linking prompts from multiple threads, consider using a lock to ensure that only one thread links a prompt to a run at a time.

`prompt` — A Prompt object or the prompt URI in the format "prompts:/name/version".

**`MlflowClient.link_prompt_version_to_model`**

Link a prompt version to a model.

`name` — The name of the prompt.

`version` — The version of the prompt.

**`MlflowClient.link_prompt_versions_to_trace`**

Link multiple prompt versions to a trace.

`prompt_versions` — List of PromptVersion objects to link.

`trace_id` — Trace ID to link to each prompt version.

**`MlflowClient.link_traces_to_run`**

Link multiple traces to a run by creating entity associations.

`trace_ids` — List of trace IDs to link to the run. Maximum 100 traces allowed.

**`MlflowClient.unlink_traces_from_run`**

Unlink multiple traces from a run by removing entity associations.

`trace_ids` — List of trace IDs to unlink from the run.

`run_id` — ID of the run to unlink traces from.

**`MlflowClient.detach_prompt_from_run`**

Detach a prompt registered within the MLflow Prompt Registry from an MLflow Run.

`prompt_uri` — The prompt URI in the format "prompts:/name/version".

**`MlflowClient.list_logged_prompts`**

List all prompts associated with an MLflow Run.

**`MlflowClient.set_prompt_alias`**

Set an alias for a Prompt.

`alias` — The alias to set for the prompt.

**`MlflowClient.set_prompt_version_tag`**

Set a tag on a specific prompt version.

`version` — The version number of the prompt.

**`MlflowClient.parse_prompt_uri`**

Parse prompt URI into prompt name and prompt version. - 'prompts://' -&gt; ('', '') - 'prompts:/@' -&gt; ('', '')

This method reuses the existing model URI parsing logic with prompts prefix.

**`MlflowClient.get_trace`**

Get the trace matching the specified `trace_id`.

`trace_id` — String ID of the trace to fetch.

`display` — If `True`, display the trace on the notebook.

`flush` — If `True`, flush any pending async trace writes before fetching. Useful in tests or scripts where async logging may not have completed. Default to `False`.

**`MlflowClient.search_traces`**

Return traces that match the given list of search expressions within the experiments.

`experiment_ids` — List of experiment ids to scope the search.

`filter_string` — A search filter string.

`max_results` — Maximum number of traces desired.

`run_id` — A run id to scope the search. When a trace is created under an active run, it will be associated with the run and you can filter on the run id to retrieve the trace.

`include_spans` — If `True`, include spans in the returned traces. Otherwise, only the trace metadata is returned, e.g., trace ID, start time, end time, etc, without any spans.

`model_id` — If specified, return traces associated with the model ID.

`locations` — A list of locations to search over. To search over experiments, provide a list of experiment IDs. To search over UC tables on databricks, provide a list of locations in the format `.`.

`flush` — If `True`, flush any pending async trace writes before searching. Useful in tests or scripts to ensure all traces are visible. Default to `False`.

**`MlflowClient.start_trace`**

Create a new trace object and start a root span under it.

This is an imperative API to manually create a new span under a specific trace id and parent span, unlike the higher-level APIs like @mlflow.trace and with mlflow.start_span(), which automatically manage the span lifecycle and parent-child relationship. You only need to call this method when using the start_span() method of MlflowClient to create spans.

A trace started with this method must be ended by calling `MlflowClient().end_trace(trace_id)`. Otherwise the trace will be not recorded.

`name` — The name of the trace (and the root span).

`span_type` — The type of the span.

`inputs` — Inputs to set on the root span of the trace.

`attributes` — A dictionary of attributes to set on the root span of the trace.

`tags` — A dictionary of tags to set on the trace.

`experiment_id` — The ID of the experiment to create the trace in. If not provided, MLflow will look for valid experiment in the following order: activated using mlflow.set_experiment(), `MLFLOW_EXPERIMENT_NAME` environment variable, `MLFLOW_EXPERIMENT_ID` environment variable, or the default experiment as defined by the tracking server.

`start_time_ns` — The start time of the trace in nanoseconds since the UNIX epoch.

`run_id` — The ID of the MLflow run to associate with the trace. If provided, the trace will be linked to this run.

`links` — A list of Link objects to associate with the root span.

`Returns` — representing the root span of the trace.

**`MlflowClient.end_trace`**

End the trace with the given trace ID. This will end the root span of the trace and log the trace to the backend if configured.

If any of children spans are not ended, they will be ended forcefully with the status `TRACE_STATUS_UNSPECIFIED`. If the trace is already ended, this method will have no effect.

`trace_id` — The ID of the trace to end.

`outputs` — Outputs to set on the trace.

`attributes` — A dictionary of attributes to set on the trace. If the trace already has attributes, the new attributes will be merged with the existing ones. If the same key already exists, the new value will overwrite the old one.

`status` — The status of the trace. This can be a SpanStatus object or a string representing the status code defined in SpanStatusCode e.g. `"OK"`, `"ERROR"`. The default status is OK.

`end_time_ns` — The end time of the trace in nanoseconds since the UNIX epoch.

**`MlflowClient.start_span`**

Create a new span and start it without attaching it to the global trace context.

This is an imperative API to manually create a new span under a specific trace id and parent span, unlike the higher-level APIs like @mlflow.trace decorator and with mlflow.start_span() context manager, which automatically manage the span lifecycle and parent-child relationship.

This API is useful for the case where the automatic context management is not sufficient, such as callback-based instrumentation where span start and end are not in the same call stack, or multi-threaded applications where the context is not propagated automatically.

This API requires a parent span ID to be provided explicitly. If you haven't started any span yet, use the start_trace() method to start a new trace and a root span.

The span created with this method needs to be ended explicitly by calling

`the` — recorded with the incorrect end time and status `TRACE_STATUS_UNSPECIFIED`.

However, the opposite does not work. You cannot use the fluent APIs within the span created by this MlflowClient API. This is because the fluent APIs fetches the current span from the managed context, which is not set by the MLflow Client APIs. Once you create a span with the MLflow Client APIs, all children spans must be created with the MLflow Client APIs. Please be cautious when using this mixed approach, as it can lead to unexpected behavior if not used properly.

`name` — The name of the span.

trace_id · The ID of the trace to attach the span to. This is synonym to trace_id in OpenTelemetry.

`parent_id` — The ID of the parent span. The parent span can be a span created by both fluent APIs like `with mlflow.start_span()`, and imperative APIs like this.

`span_type` — The type of the span. Can be either a string or a SpanType enum value.

`inputs` — Inputs to set on the span.

`attributes` — A dictionary of attributes to set on the span.

`start_time_ns` — The start time of the span in nano seconds since the UNIX epoch. If not provided, the current time will be used.

`links` — A list of Link objects to associate with the span.

**`MlflowClient.end_span`**

End the span with the given trace ID and span ID.

`span_id` — The ID of the span to end.

`outputs` — Outputs to set on the span.

`attributes` — A dictionary of attributes to set on the span. If the span already has attributes, the new attributes will be merged with the existing ones. If the same key already exists, the new value will overwrite the old one.

`status` — The status of the span. This can be a SpanStatus object or a string representing the status code defined in SpanStatusCode e.g. `"OK"`, `"ERROR"`. The default status is OK.

`end_time_ns` — The end time of the span in nano seconds since the UNIX epoch. If not provided, the current time will be used.

**`MlflowClient.set_trace_tag`**

Set a tag on the trace with the given trace ID.

The trace can be an active one or the one that has already ended and recorded in the backend. Below is an example of setting a tag on an active trace. You can replace the `trace_id` parameter to set a tag on an already ended trace.

`trace_id` — The ID of the trace to set the tag on.

`key` — The string key of the tag. Must be at most 250 characters long, otherwise it will be truncated when stored.

`value` — The string value of the tag. Must be at most 250 characters long, otherwise it will be truncated when stored.

**`MlflowClient.search_experiments`**

`max_results` — Maximum number of experiments desired. Certain server backend may apply its own limit.

mlflow.set_tracking_uri("sqlite:///:memory:") client = mlflow.MlflowClient()

**`MlflowClient.get_experiment`**

`experiment_id` — The experiment ID returned from `create_experiment`.

**`MlflowClient.get_experiment_by_name`**

`name` — The experiment name, which is case sensitive.

**`MlflowClient.create_experiment`**

`name` — The experiment name, which must be a unique string.

`artifact_location` — The location to store run artifacts. If not provided, the server picks anappropriate default.

`tags` — A dictionary of key-value pairs that are converted into mlflow.entities.ExperimentTag objects, set as experiment tags upon experiment creation.

`Tags` — {'version': 'v1', 'priority': 'P1', 'nlp.framework': 'Spark NLP'}

**`MlflowClient.restore_experiment`**

`Name` — New Experiment Experiment Id: 1

**`MlflowClient.rename_experiment`**

Update an experiment's name. The new name must be unique.

`new_name` — The new name for the experiment.

`Name` — Social Media NLP Experiments

**`MlflowClient.log_metric`**

Log a metric against the run ID.

`run_id` — The run id to which the metric should be logged.

`key` — Metric name. This string may only contain alphanumerics, underscores (_), dashes (-), periods (.), spaces (), and slashes (/). All backend stores will support keys up to length 250, but some may support larger keys.

`value` — Metric value. Note that some special values such as +/- Infinity may be replaced by other values depending on the store. For example, the SQLAlchemy store replaces +/- Inf with max / min float values. All backend stores will support values up to length 5000, but some may support larger values.

`step` — Integer training step (iteration) at which was the metric calculated. Defaults to 0.

`dataset_name` — The name of the dataset associated with the metric. If specified, `dataset_digest` must also be provided.

`dataset_digest` — The digest of the dataset associated with the metric. If specified, `dataset_name` must also be provided.

`model_id` — The ID of the model associated with the metric. If not specified, use the current active model ID set by mlflow.set_active_model.

**`MlflowClient.log_param`**

Log a parameter (e.g. model hyperparameter) against the run ID.

`run_id` — The run id to which the param should be logged.

`key` — Parameter name. This string may only contain alphanumerics, underscores (_), dashes (-), periods (.), spaces (), and slashes (/). All backend stores support keys up to length 250, but some may support larger keys.

`Returns` — returns an mlflow.utils.async_logging.run_operations.RunOperations instance that represents future for logging operation.

**`MlflowClient.set_experiment_tag`**

Set a tag on the experiment with the specified ID. Value is converted to a string.

`experiment_id` — String ID of the experiment.

`key` — Name of the tag.

`value` — Tag value (converted to a string).

`Tags` — {'nlp.framework': 'Spark NLP'}

**`MlflowClient.set_tag`**

Set a tag on the run with the specified ID. Value is converted to a string.

`run_id` — String ID of the run.

`key` — Tag name. This string may only contain alphanumerics, underscores (_), dashes (-), periods (.), spaces (), and slashes (/). All backend stores will support keys up to length 250, but some may support larger keys.

**`MlflowClient.update_run`**

Update a run with the specified ID to a new status or name.

`run_id` — The ID of the Run to update.

`status` — The new status of the run to set, if specified. At least one of `status` or `name` should be specified.

`name` — The new name of the run to set, if specified. At least one of `name` or `status` should be specified.

**`MlflowClient.log_batch`**

Log multiple metrics, params, and/or tags.

`metrics` — If provided, List of Metric(key, value, timestamp) instances.

`params` — If provided, List of Param(key, value) instances.

`tags` — If provided, List of RunTag(key, value) instances.

**`MlflowClient.log_inputs`**

Log one or more dataset inputs to a run.

`datasets` — List of mlflow.entities.DatasetInput instances to log.

`models` — List of mlflow.entities.LoggedModelInput instances to log.

**`MlflowClient.log_artifact`**

Write a local file or directory to the remote `artifact_uri`.

`run_id` — String ID of run.

`local_path` — Path to the file or directory to write.

**`MlflowClient.log_artifacts`**

Write a directory of files to the remote `artifact_uri`.

**`MlflowClient.log_dict`**

Log a JSON/YAML-serializable object (e.g. `dict`) as an artifact. The serialization format (JSON or YAML) is automatically inferred from the extension of `artifact_file`. If the file extension doesn't exist or match any of [".json", ".yml", ".yaml"], JSON format is used, and we stringify objects that can't be JSON-serialized.

**`MlflowClient.load_table`**

`experiment_id` — The experiment ID to load the table from.

`artifact_file` — The run-relative artifact file path in posixpath format to which table to load (e.g. "dir/file.json").

**`MlflowClient.list_artifacts`**

List the artifacts for a run.

`run_id` — The run to list artifacts from.

`path` — The run's relative artifact path to list from. By default it is set to None or the root artifact path.

**`MlflowClient.download_artifacts`**

Download an artifact file or directory from a run to a local directory if applicable, and return a local path for it.

`run_id` — The run to download artifacts from.

`path` — Relative source path to the desired artifact.

`dst_path` — Absolute path of the local filesystem destination directory to which to download the specified artifacts. This directory must already exist. If unspecified, the artifacts will either be downloaded to a new uniquely-named directory on the local filesystem or will be returned directly in the case of the LocalArtifactRepository. The artifact keeps its path relative to the run's artifact root, so `a/b.txt` is downloaded to `/a/b.txt`.

Artifacts downloaded in: /tmp/artifact_downloads/features

**`MlflowClient.set_terminated`**

Set a run's status to terminated.

`run_id` — The ID of the run to terminate.

`status` — A string value of mlflow.entities.RunStatus. Defaults to "FINISHED".

`end_time` — If not provided, defaults to the current time.

**`MlflowClient.restore_run`**

`run_id` — The unique run id to restore.

**`MlflowClient.search_runs`**

`experiment_ids` — List of experiment IDs, or a single int or string id.

`max_results` — Maximum number of runs desired.

**`MlflowClient.create_registered_model`**

Create a new registered model in backend store.

`name` — Name of the new model. This is expected to be unique in the backend store.

`tags` — A dictionary of key-value pairs that are converted into mlflow.entities.model_registry.RegisteredModelTag objects.

`description` — Description of the model.

`deployment_job_id` — Optional deployment job ID.

mlflow.set_tracking_uri("sqlite:///mlruns.db") client = MlflowClient() client.create_registered_model(name, tags, desc) print_registered_model_info(client.get_registered_model(name))

`description` — This sentiment analysis model classifies the tone-happy, sad, angry.

**`MlflowClient.rename_registered_model`**

Update registered model name.

`name` — Name of the registered model to update.

`new_name` — New proposed name for the registered model.

**`MlflowClient.update_registered_model`**

Updates metadata for RegisteredModel entity. Input field `description` should be non-None. Backend raises exception if a registered model with given name does not exist.

mlflow.set_tracking_uri("sqlite:///mlruns.db") client = MlflowClient() client.create_registered_model(name, tags, desc) print_registered_model_info(client.get_registered_model(name)) print("--")

`description` — This sentiment analysis model classifies tweets' tone: happy, sad, angry.

**`MlflowClient.search_registered_models`**

Search for registered models in backend that satisfy the filter criteria.

Identifiers - `name`: registered model name. - `tags.`: registered model tag. If `tag_key` contains spaces, it must be wrapped with backticks (e.g., "tags.`extra key`").

Comparators - `=`: Equal to. - `!=`: Not equal to. - `LIKE`: Case-sensitive pattern match. - `ILIKE`: Case-insensitive pattern match.

## Signature

[Source · mlflow-skinny 3.19.0](https://pypi.org/project/mlflow-skinny/3.19.0/)

Module file · `mlflow/models/signature.py`

**`ModelSignature`**

ModelSignature specifies schema of model's inputs, outputs and params.

ModelSignature can be inferred from training dataset, model predictions using and params for inference, or constructed by hand by passing an input and output Schema, and params ParamSchema.

**`ModelSignature.to_dict`**

Serialize into a 'jsonable' dictionary.

Input and output schema are represented as json strings. This is so that the representation is compact when embedded in an MLmodel yaml file.

**`ModelSignature.from_dict`**

Deserialize from dictionary representation.

**`infer_signature`**

Infer an MLflow model signature from the training data (input), model predictions (output) and parameters (for inference).

The signature represents model input and output as data frames with (optionally) named columns and data type specified as one of types defined in mlflow.types.DataType. It also includes parameters schema for inference,. This method will raise an exception if the user data contains incompatible types or is not passed in one of the supported formats listed below.

The input should be one of these: - pandas.DataFrame - pandas.Series - dictionary of { name -&gt; numpy.ndarray} - numpy.ndarray - pyspark.sql.DataFrame - scipy.sparse.csr_matrix - scipy.sparse.csc_matrix - dictionary / list of dictionaries of JSON-convertible types

The element types should be mappable to one of mlflow.types.DataType.

For pyspark.sql.DataFrame inputs, columns of type DateType and TimestampType are both inferred as type datetime, which is coerced to TimestampType at inference.

`model_input` — Valid input to the model. E.g. (a subset of) the training dataset.

`model_output` — Valid model output. E.g. Model predictions for the (subset of) training dataset.

`params` — Valid parameters for inference. It should be a dictionary of parameters that can be set on the model during inference by passing `params` to pyfunc `predict` method.

**`set_signature`**

Sets the model signature for specified model artifacts.

The process involves downloading the MLmodel file in the model artifacts (if it's non-local), updating its model signature, and then overwriting the existing MLmodel file. Should the artifact repository associated with the model artifacts disallow overwriting, this function will fail.

Furthermore, as model registry artifacts are read-only, model artifacts located in the model registry and represented by `models:/` URI schemes are not compatible with this API. To set a signature on a model version, first load the source model artifacts. Following this, generate a new model version using the loaded model artifacts and a corresponding signature.

Please note that model URIs with the `models://` scheme are not supported.

`signature` — ModelSignature to set on the model.

## Run

[Source · mlflow-skinny 3.19.0](https://pypi.org/project/mlflow-skinny/3.19.0/)

Module file · `mlflow/entities/run.py`

**`Run.info`**

The run metadata, such as the run id, start time, and status.

**`Run.data`**

The run data, including metrics, parameters, and tags.

**`Run.inputs`**

The run inputs, including dataset inputs.

**`Run.outputs`**

The run outputs, including model outputs.

## Artifacts · Init

[Source · mlflow-skinny 3.19.0](https://pypi.org/project/mlflow-skinny/3.19.0/)

Module file · `mlflow/artifacts/__init__.py`

**`download_artifacts`**

Download an artifact file or directory to a local directory.

Exactly one of `artifact_uri` or `run_id` must be specified.

`run_id` — ID of the MLflow Run containing the artifacts. Exactly one of `run_id` or `artifact_uri` must be specified.

`artifact_path` — (For use with `run_id`) If specified, a path relative to the MLflow Run's root directory containing the artifacts to download.

`dst_path` — Path of the local filesystem destination directory to which to download the specified artifacts. If the directory does not exist, it is created. If unspecified, the artifacts are downloaded to a new uniquely-named directory on the local filesystem, unless the artifacts already exist on the local filesystem, in which case their local path is returned directly. When `run_id` is specified, artifacts keep their path relative to the run's artifact root, so `artifact_path="a/b.txt"` is downloaded to `/a/b.txt`.

`tracking_uri` — The tracking URI to be used when downloading artifacts.

`registry_uri` — The registry URI to be used when downloading artifacts.

**`list_artifacts`**

List artifacts at the specified URI.

`Args` — `"runs:/500cf58bee2b40a4a82861cc31a617b1/my_model.pkl"`, `"models:/my_model/Production"`, or `"s3://my_bucket/my/file.txt"`. Exactly one of `artifact_uri` or `run_id` must be specified.

`artifact_path` — (For use with `run_id`) If specified, a path relative to the MLflow Run's root directory containing the artifacts to list.

`tracking_uri` — The tracking URI to be used when list artifacts.

**`load_text`**

Loads the artifact contents as a string.

with mlflow.start_run() as run: artifact_uri = run.info.artifact_uri mlflow.log_text("This is a sentence", "file.txt") file_content = mlflow.artifacts.load_text(artifact_uri + "/file.txt") print(file_content)

This is a sentence

**`load_dict`**

Loads the artifact contents as a dictionary.

with mlflow.start_run() as run: artifact_uri = run.info.artifact_uri mlflow.log_dict({"mlflow-version": "0.28", "n_cores": "10"}, "config.json") config_json = mlflow.artifacts.load_dict(artifact_uri + "/config.json") print(config_json)

**`load_image`**

Loads artifact contents as a `PIL.Image.Image` object

## Model

[Source · mlflow-skinny 3.19.0](https://pypi.org/project/mlflow-skinny/3.19.0/)

Module file · `mlflow/models/model.py`

**`ModelInfo`**

The metadata of a logged MLflow Model.

**`ModelInfo.artifact_path`**

Run relative path identifying the logged model.

**`ModelInfo.flavors`**

A dictionary mapping the flavor name to how to serve the model as that flavor.

**`ModelInfo.model_uri`**

The `model_uri` of the logged model in the format `'runs://'`.

**`ModelInfo.model_uuid`**

The `model_uuid` of the logged model, e.g., `'39ca11813cfc46b09ab83972740b80ca'`.

**`ModelInfo.run_id`**

The `run_id` associated with the logged model, e.g., `'8ede7df408dd42ed9fc39019ef7df309'`

**`ModelInfo.saved_input_example_info`**

A dictionary that contains the metadata of the saved input example, e.g., `{"artifact_path": "input_example.json", "type": "dataframe", "pandas_orient": "split"}`.

**`ModelInfo.signature`**

A ModelSignature that describes the model input and output.

**`ModelInfo.utc_time_created`**

The UTC time that the logged model is created, e.g., `'2022-01-12 05:17:31.634689'`.

**`ModelInfo.mlflow_version`**

Version of MLflow used to log the model

**`ModelInfo.env_vars`**

Environment variables used during the model logging process.

**`ModelInfo.metadata`**

User defined metadata added to the model.

**`ModelInfo.prompts`**

A list of prompt URIs associated with the model.

**`ModelInfo.registered_model_version`**

The registered model version, if the model is registered.

**`ModelInfo.model_id`**

The model ID of the logged model.

**`ModelInfo.metrics`**

Returns the metrics of the logged model.

**`ModelInfo.params`**

Returns the parameters of the logged model.

**`ModelInfo.tags`**

Returns the tags of the logged model.

**`ModelInfo.creation_timestamp`**

Returns the creation timestamp of the logged model.

**`ModelInfo.name`**

Returns the name of the logged model.

**`Model`**

An MLflow Model that can support multiple model flavors. Provides APIs for implementing new Model flavors.

**`Model.get_input_schema`**

Retrieves the input schema of the Model iff the model was saved with a schema definition.

**`Model.get_output_schema`**

Retrieves the output schema of the Model iff the model was saved with a schema definition.

**`Model.get_params_schema`**

Retrieves the parameters schema of the Model iff the model was saved with a schema definition.

**`Model.get_serving_input`**

Load serving input example from a model directory. Returns None if there is no serving input example.

`path` — Path to the model directory.

**`Model.load_input_example`**

Load the input example saved along a model. Returns None if there is no example metadata (i.e. the model was saved without example). Raises FileNotFoundError if there is model metadata but the example file is missing.

`Args` — e.g. models:///, runs:// or /path/to/model

**`Model.load_input_example_params`**

Load the params of input example saved along a model. Returns None if there are no params in the input_example.

**`Model.add_flavor`**

Add an entry for how to serve the model in a given format.

**`Model.metadata`**

Custom metadata dictionary passed to the model and stored in the MLmodel file.

**`Model.signature`**

An optional definition of the expected inputs to and outputs from a model object, defined with both field names and data types. Signatures support both column-based and tensor-based inputs and outputs.

**`Model.model_size_bytes`**

An optional integer that represents the model size in bytes

**`Model.resources`**

An optional dictionary that contains the resources required to serve the model.

**`Model.auth_policy`**

An optional dictionary that contains the auth policy required to serve the model.

**`Model.inference`**

The `inference` section of the MLmodel file: facts about the saved model artifact that MLflow records and that the serving system, not the model, reads. It is currently used only by Databricks Model Serving.

A model may be batched only if `inference"batchable"` is `True`. Anything else, including `None` for models logged without it, means "do not batch".

**`Model.get_model_info`**

Create a ModelInfo instance that contains the model metadata.

**`Model.to_dict`**

Serialize the model to a dictionary.

**`Model.to_yaml`**

Write the model as yaml string.

**`Model.to_json`**

Write the model as json.

**`Model.save`**

Write the model as a local YAML file.

**`Model.load`**

Load a model from its YAML representation.

`Args` — representation of the Model object or to the directory containing the MLmodel YAML file representation.

from mlflow.models import Model

**`Model.log`**

Log model using supplied flavor module. If no run is active, this method will create a new active run.

`flavor` — Flavor module to save the model with. The module must have the `save_model` function that will persist the model as a valid MLflow model.

`registered_model_name` — If given, create a model version under `registered_model_name`, also creating a registered model if one with the given name does not exist.

`await_registration_for` — Number of seconds to wait for the model version to finish being created and is in `READY` status. By default, the function waits for five minutes. Specify 0 or None to skip waiting.

`run_id` — The run ID to associate with this model.

`name` — The name of the model.

`kwargs` — Extra args passed to the model flavor.

`Returns` — metadata of the logged model.

**`get_model_info`**

Get metadata for the specified model, such as its input/output signature.

**`update_model_requirements`**

Add or remove requirements from a model's conda.yaml and requirements.txt files.

The process involves downloading these two files from the model artifacts (if they're non-local), updating them with the specified requirements, and then overwriting the existing files. Should the artifact repository associated with the model artifacts disallow overwriting, this function will fail.

Note that model registry URIs (i.e. URIs in the form `models:/`) are not supported, as artifacts in the model registry are intended to be read-only.

If adding requirements, the function will overwrite any existing requirements that overlap, or else append the new requirements to the existing list.

If removing requirements, the function will ignore any version specifiers, and remove all the specified package names. Any requirements that are not found in the existing files will be ignored.

`operation` — The operation to perform. Must be one of "add" or "remove".

`requirement_list` — A list of requirements to add or remove from the model. For example: ["numpy==1.20.3", "pandas&gt;=1.3.3"]

**`set_model`**

When logging model as code, this function can be used to set the model object to be logged.

`Args` — - A Python function or callable object. - A Langchain model or path to a Langchain model. - A Llama Index model or path to a Llama Index model.

## Fluent · Mlflow

[Source · mlflow-skinny 3.19.0](https://pypi.org/project/mlflow-skinny/3.19.0/)

Module file · `mlflow/tracing/fluent.py`

**`trace`**

A decorator that creates a new span for the decorated function.

When you decorate a function with this @mlflow.trace() decorator, a span will be created for the scope of the decorated function. The span will automatically capture the input and output of the function. When it is applied to a method, it doesn't capture the `self` argument. Any exception raised within the function will set the span status to `ERROR` and detailed information such as exception message and stacktrace will be recorded to the `attributes` field of the span.

This is equivalent to doing the following using the mlflow.start_span context manager, but requires less boilerplate code.

For more examples of using the @mlflow.trace decorator, including streaming/async handling, see the MLflow Tracing documentation.

The @mlflow.trace decorator is useful when you want to trace a function defined by yourself. However, you may also want to trace a function in external libraries. In such case, you can use this `mlflow.trace()` function to directly wrap the function, instead of using as the decorator. This will create the exact same span as the one created by the decorator i.e. captures information from the function call.

mlflow.trace(math.factorial)(5)

`func` — The function to be decorated. Must not be provided when using as a decorator.

`name` — The name of the span. If not provided, the name of the function will be used.

`output_reducer` — A function that reduces the outputs of the generator function into a single value to be set as the span output.

`trace_destination` — The destination to log the trace to, such as MLflow Experiment. If not provided, the destination will be an active MLflow experiment or an destination set by the mlflow.tracing.set_destination function. This parameter should only be used for root span and setting this for non-root spans will be ignored with a warning.

`sampling_ratio_override` — The sampling ratio override for this specific function. Must be between 0.0 and 1.0. If provided, this overrides the global `MLFLOW_TRACE_SAMPLING_RATIO` setting. A value of 1.0 means all traces are sampled, 0.5 means 50% are sampled, and 0.0 means no traces are sampled. If not provided (None), the global sampling ratio is used. Note: This only applies to root spans; nested calls always trace if the parent is traced.

`log_level` — Optional severity level to attach to the span. Accepts a SpanLogLevel or its name (e.g. `"INFO"`, `"DEBUG"`). If not provided, the span level is resolved from the span type at end time.

`description` — An optional human-readable description of the span.

**`start_span`**

Context manager to create a new span and start it as the current span in the context.

This context manager automatically manages the span lifecycle and parent-child relationships. The span will be ended when the context manager exits. Any exception raised within the context manager will set the span status to `ERROR`, and detailed information such as exception message and stacktrace will be recorded to the `attributes` field of the span. New spans can be created within the context manager, then they will be assigned as child spans.

with mlflow.start_span("my_span") as span: x = 1 y = 2 span.set_inputs({"x": x, "y": y})

span.set_outputs(z) span.set_attribute("key", "value") # do something

When this context manager is used in the top-level scope, i.e. not within another span context, the span will be treated as a root span. The root span doesn't have a parent reference and the entire trace will be logged when the root span is ended.

If you want more explicit control over the trace lifecycle, you can use the `mlflow.start_span_no_context()` API. It provides lower level to start spans and control the parent-child relationships explicitly. However, it is generally recommended to use this context manager as long as it satisfies your requirements, because it requires less boilerplate code and is less error-prone.

The context manager doesn't propagate the span context across threads by default. see Multi Threading for how to propagate the span context across threads.

`run_id` — The ID of the MLflow run to associate with the trace. This parameter is only applied when creating a root span. If provided without an explicit `trace_destination`, the trace will be logged to the run's experiment. If an active MLflow run is already set via `mlflow.start_run()`, this parameter takes precedence over the active run.

**`start_span_no_context`**

Start a span without attaching it to the global tracing context.

This is useful when you want to create a span without automatically linking with a parent span and instead manually manage the parent-child relationships.

The span started with this function must be ended manually using the `end()` method of the span object.

`parent_span` — The parent span to link with. If None, the span will be treated as a root span.

`inputs` — The input data for the span.

`metadata` — A dictionary of metadata to set on the trace.

`experiment_id` — The experiment ID to associate with the trace. If not provided, the current active experiment will be used.

`start_time_ns` — The start time of the span in nanoseconds. If not provided, the current time will be used.

**`get_trace`**

Get a trace by the given request ID if it exists.

This function retrieves the trace from the in-memory buffer first, and if it doesn't exist, it fetches the trace from the tracking store. If the trace is not found in the tracking store, it returns None.

`trace_id` — The ID of the trace.

`silent` — If True, suppress the warning message when the trace is not found. The API will return None without any warning. Default to False.

`flush` — If True and the trace is not found, flush any pending async trace writes and retry. Useful in tests or scripts where async logging may not have completed. Default to False.

with mlflow.start_span(name="span") as span: span.set_attribute("key", "value")

**`search_traces`**

If expected number of search results is large, consider using the `MlflowClient.search_traces` API directly to paginate through the results. This function returns all results in memory and may not be suitable for large result sets.

`max_results` — Maximum number of traces desired. If None, all traces matching the search expressions will be returned.

`extract_fields` — This parameter is deprecated and will be removed in a future version.

Specify fields to extract from traces using the format `"span_name.[inputs|outputs].field_name"` or `"span_name.[inputs|outputs]"`.

This parameter is only supported when the return type is set to "pandas".

For instance, `"predict.outputs.result"` retrieves the output `"result"` field from a span named `"predict"`, while `"predict.outputs"` fetches the entire outputs dictionary, including keys `"result"` and `"explanation"`.

`return_type` — The type of the return value. The following return types are supported. If the pandas library is installed, the default return type is "pandas". Otherwise, the default return type is "list".

`model_id` — If specified, search traces associated with the given model ID.

`sql_warehouse_id` — DEPRECATED. Use the `MLFLOW_TRACING_SQL_WAREHOUSE_ID` environment variable instead. The ID of the SQL warehouse to use for searching traces in inference tables or UC tables. Only used in Databricks.

`include_spans` — If `True`, include spans in the returned traces. Otherwise, only the trace metadata is returned, e.g., trace ID, start time, end time, etc, without any spans. Default to `True`.

`locations` — A list of locations to search over. To search over experiments, provide a list of experiment IDs. To search over UC tables on databricks, provide a list of locations in the format `.[.]`. If not provided, the search will be performed across the current active experiment.

`Returns` — Trace objects or as a Pandas DataFrame, depending on the value of the `return_type` parameter.

mlflow.search_traces( extract_fields=["span1.inputs", "span1.outputs", "span1.outputs.c"], return_type="pandas", )

with mlflow.start_span(name="non_dict_span") as span: span.set_inputs(["a", "b"]) span.set_outputs([1, 2, 3])

with mlflow.start_run() as run: traced_func(1)

mlflow.search_traces(run_id=run.info.run_id, return_type="list")

**`search_sessions`**

Return complete sessions that match the given search criteria.

A session is a collection of traces that share the same session ID, typically representing a multi-turn conversation or a series of related interactions. This API retrieves complete sessions by first identifying unique session IDs from traces, then fetching all traces belonging to each session in parallel.

`max_results` — Maximum number of sessions to return. Default is 100.

`run_id` — A run id to scope the search. When a trace is created under an active run, it will be associated with the run and you can filter on the run id to retrieve traces.

`include_spans` — If `True`, include spans in the returned traces. Otherwise, only the trace metadata is returned. Default is `True`.

`Returns` — contains Trace objects that share the same session ID. Sessions are ordered by the timestamp of their first trace (most recent first). Each Session object provides convenient access via `session.id` and supports iteration with `for trace in session`.

**`get_current_active_span`**

Get the current active span in the global context.

This only works when the span is created with fluent APIs like `@mlflow.trace` or `with mlflow.start_span`. If a span is created with the `mlflow.start_span_no_context` APIs, it won't be attached to the global context so this function will not return it.

**`get_active_trace_id`**

Get the active trace ID in the current process.

This function is thread-safe.

**`get_last_active_trace_id`**

Get the LAST active trace in the same process if exists.

This function is not thread-safe by default, returns the last active trace in the same process. If you want to get the last active trace in the current thread, set the `thread_local` parameter to True.

`Args` — returns the last active trace in the same process. Default is False.

**`update_current_trace`**

Update the current active trace with the given options.

`Args` — that can be updated after the trace is created via MLflow UI or API.

`metadata` — A dictionary of metadata to update the trace with. Metadata cannot be updated once the trace is logged. It is suitable for recording immutable values like the git hash of the application version that produced the trace.

`client_request_id` — Client supplied request ID to associate with the trace. This is useful for linking the trace back to a specific request in your application or external system. If None, the client request ID is not updated.

`request_preview` — A preview of the request to be shown in the Trace list view in the UI. By default, MLflow will truncate the trace request naively by limiting the length. This parameter allows you to specify a custom preview string.

`response_preview` — A preview of the response to be shown in the Trace list view in the UI. By default, MLflow will truncate the trace response naively by limiting the length. This parameter allows you to specify a custom preview string.

`state` — The state to set on the trace. Can be a TraceState enum value or string. Only "OK" and "ERROR" are allowed. This overrides the overall trace state without affecting the status of the current span.

`model_id` — The ID of the model to associate with the trace. If not set, the active model ID is associated with the trace.

`session_id` — Session ID to associate with the trace. Stored as metadata under the `mlflow.trace.session` key. Pass a list of strings to identify the session at multiple hierarchy levels, outermost first, e.g. `mlflow.update_current_trace(session_id=["trip-2", "ep-2"])`; it is stored as a JSON array string, which counts toward the 250-character session ID limit.

`user` — User identifier to associate with the trace. Stored as metadata under the `mlflow.trace.user` key.

**`set_trace_tag`**

with mlflow.start_span(name="span") as span: mlflow.set_trace_tag(span.trace_id, "key", "value")

**`add_trace`**

Add a completed trace object into another trace.

This is particularly useful when you call a remote service instrumented by MLflow Tracing. By using this function, you can merge the trace from the remote service into the current active local trace, so that you can see the full trace including what happens inside the remote service call.

If you have a specific target span to merge the trace under, you can pass the target span

`Args` — of the trace. The trace must be already completed i.e. no further updates should be made to it. Otherwise, this function will raise an exception.

The spans in the trace must be ordered in a way that the parent span comes before its children. If the spans are not ordered correctly, this function will raise an exception.

`target` — The target span to merge the given trace.

**`log_trace`**

Create a trace with a single root span. This API is useful when you want to log an arbitrary (request, response) pair without structured OpenTelemetry spans. The trace is linked to the active experiment.

`name` — The name of the trace (and the root span). Default to "Task".

`request` — Input data for the entire trace. This is also set on the root span of the trace.

`response` — Output data for the entire trace. This is also set on the root span of the trace.

`intermediate_outputs` — A dictionary of intermediate outputs produced by the model or agent while handling the request. Keys are the names of the outputs, and values are the outputs themselves. Values must be JSON-serializable.

`start_time_ms` — The start time of the trace in milliseconds since the UNIX epoch. When not specified, current time is used for start and end time of the trace.

`execution_time_ms` — The execution time of the trace in milliseconds since the UNIX epoch.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- mlflow-skinny 3.19.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
