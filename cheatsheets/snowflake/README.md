# Snowflake Cheat Sheet

Flatten JSON arrays with Snowflake SQL, preserve empty orders and check totals using a local reference.

## Snowflake commands

Use Snowflake CLI with a named lab connection, a restricted role and a small warehouse. These are snow commands rather than the older snowsql client. Each invocation opens a separate session. Use fully qualified object names and remember that resumed warehouses consume credits.

Choose individual Bash examples by task. These are independent recipes, not a script to run in order. Replace sample names and IDs before use. Check covers inspection and diagnostics. Change includes local writes, service actions and deployments. Remove marks cleanup that can delete data. Verify the target and backups first. Replace sample values and set all referenced shell variables before use. Check permissions and pricing even for read operations.

[Official reference](https://docs.snowflake.com/en/developer-guide/snowflake-cli/command-reference/overview) · 33 commands

### Connection and context

**Check** · Confirm the CLI generation before comparing option names.

```bash
snow --version
```

**Check** · Review configured connection names without printing secrets into build logs.

```bash
snow connection list
```

**Change** · Configure a named connection interactively with the authentication method approved by your organization.

```bash
snow connection add
```

**Check** · Verify network reachability and sign-in for the intended connection.

```bash
snow connection test -c lab
```

**Check** · Confirm account, user and active role before issuing any DDL.

```bash
snow sql -c lab -q 'SELECT CURRENT_ACCOUNT(), CURRENT_USER(), CURRENT_ROLE();'
```

**Check** · Identify missing or unexpected session defaults.

```bash
snow sql -c lab -q 'SELECT CURRENT_DATABASE(), CURRENT_SCHEMA(), CURRENT_WAREHOUSE();'
```

**Check** · Record platform region and release for support diagnostics.

```bash
snow sql -c lab -q 'SELECT CURRENT_REGION(), CURRENT_VERSION();'
```

**Check** · Review warehouse states, sizes and automatic suspension settings.

```bash
snow sql -c lab -q 'SHOW WAREHOUSES;'
```

**Check** · List databases visible to the active role.

```bash
snow sql -c lab -q 'SHOW DATABASES;'
```

**Check** · Find the target schema before generating object names.

```bash
snow sql -c lab -q 'SHOW SCHEMAS IN DATABASE LAB_DB;'
```

### Objects and queries

**Check** · Review table ownership and metadata without reading user rows.

```bash
snow sql -c lab -q 'SHOW TABLES IN SCHEMA LAB_DB.PUBLIC;'
```

**Check** · Check column types and nullability before loading a file.

```bash
snow sql -c lab -q 'DESCRIBE TABLE LAB_DB.PUBLIC.EVENTS;'
```

**Check** · Discover reporting views separately from physical storage.

```bash
snow sql -c lab -q 'SHOW VIEWS IN SCHEMA LAB_DB.PUBLIC;'
```

**Check** · Review object privileges without altering role assignments.

```bash
snow sql -c lab -q 'SHOW GRANTS ON TABLE LAB_DB.PUBLIC.EVENTS;'
```

**Check** · Produce structured stage metadata for inspection by scripts.

```bash
snow sql -c lab --format JSON -q 'SHOW STAGES IN SCHEMA LAB_DB.PUBLIC;'
```

**Check** · Inspect a query plan before authorizing a large scan.

```bash
snow sql -c lab -q 'EXPLAIN USING TEXT SELECT COUNT(*) FROM LAB_DB.PUBLIC.EVENTS;'
```

**Check** · Obtain the row count for a before-and-after load check. A warehouse may be needed.

```bash
snow sql -c lab -q 'SELECT COUNT(*) FROM LAB_DB.PUBLIC.EVENTS;'
```

**Check** · Check the session timestamp and offset before correlating events.

```bash
snow sql -c lab -q 'SELECT CURRENT_TIMESTAMP();'
```

**Change** · Execute an inspected SQL file. DDL can commit independently of surrounding statements.

```bash
snow sql -c lab -f ./reviewed-migration.sql
```

### Stages and loading

**Change** · Create a named internal stage if absent. Verify ownership before sharing it.

```bash
snow sql -c lab -q 'CREATE STAGE IF NOT EXISTS LAB_DB.PUBLIC.LAB_STAGE;'
```

**Check** · Inspect staged filenames and sizes before copying data.

```bash
snow stage list @LAB_DB.PUBLIC.LAB_STAGE -c lab
```

**Change** · Upload a reviewed CSV through the CLI. Inspect the resulting name for compression suffixes.

```bash
snow stage copy ./events.csv @LAB_DB.PUBLIC.LAB_STAGE -c lab
```

**Check** · Verify which staged objects would be matched by a load statement.

```bash
snow sql -c lab -q 'LIST @LAB_DB.PUBLIC.LAB_STAGE;'
```

**Change** · Prepare a two-column lab table for the sample CSV with one header row.

```bash
snow sql -c lab -q 'CREATE TABLE IF NOT EXISTS LAB_DB.PUBLIC.LAB_EVENTS (ID INTEGER, LABEL VARCHAR);'
```

**Check** · Validate parsing without inserting rows. Use a dedicated stage containing only intended CSV files.

```bash
snow sql -c lab -q "COPY INTO LAB_DB.PUBLIC.LAB_EVENTS FROM @LAB_DB.PUBLIC.LAB_STAGE FILE_FORMAT=(TYPE=CSV SKIP_HEADER=1) VALIDATION_MODE='RETURN_ERRORS';"
```

**Change** · Load the reviewed stage and abort on errors. Inspect the returned loaded and skipped file counts.

```bash
snow sql -c lab -q "COPY INTO LAB_DB.PUBLIC.LAB_EVENTS FROM @LAB_DB.PUBLIC.LAB_STAGE FILE_FORMAT=(TYPE=CSV SKIP_HEADER=1) ON_ERROR='ABORT_STATEMENT';"
```

**Check** · Compare total rows with distinct identifiers to detect duplicates or null IDs.

```bash
snow sql -c lab -q 'SELECT COUNT(*), COUNT(DISTINCT ID) FROM LAB_DB.PUBLIC.LAB_EVENTS;'
```

### Cost controls and cleanup

**Check** · Inspect warehouse-specific settings before changing the compute policy.

```bash
snow sql -c lab -q 'SHOW PARAMETERS IN WAREHOUSE LAB_WH;'
```

**Change** · Set a one-minute idle threshold on a dedicated lab warehouse after checking workload requirements.

```bash
snow sql -c lab -q 'ALTER WAREHOUSE LAB_WH SET AUTO_SUSPEND=60;'
```

**Change** · Start compute for an approved workload. Billing resumes when resources start.

```bash
snow sql -c lab -q 'ALTER WAREHOUSE LAB_WH RESUME IF SUSPENDED;'
```

**Change** · Suspend dedicated compute when lab work is complete. Coordinate with other users first.

```bash
snow sql -c lab -q 'ALTER WAREHOUSE LAB_WH SUSPEND;'
```

**Remove** · Remove the disposable lab table after confirming its identity and recovery requirements.

```bash
snow sql -c lab -q 'DROP TABLE IF EXISTS LAB_DB.PUBLIC.LAB_EVENTS;'
```

**Remove** · Remove the internal stage and its stored files only after retaining any originals you need.

```bash
snow sql -c lab -q 'DROP STAGE IF EXISTS LAB_DB.PUBLIC.LAB_STAGE;'
```

## Quick reference

| Term | Purpose |
| --- | --- |
| `VARIANT` | Semi-structured value |
| `PARSE_JSON` | Convert JSON text |
| `LATERAL` | Reference a preceding row |
| `FLATTEN` | Expand nested values |

## Before you start

Use Python 3 for the offline result. Optional SQL requires a Snowflake worksheet with an active warehouse. Running queries can consume credits.

Extract the Starter ZIP or save the files below with the indicated paths. Shell examples use a POSIX terminal.

## Starter files

### `orders.sql`

```sql
WITH orders AS (
  SELECT 1 AS id, PARSE_JSON('[{"qty":2},{"qty":3}]') AS items
  UNION ALL
  SELECT 2, PARSE_JSON('[]')
)
SELECT o.id, COALESCE(SUM(f.value:qty::INTEGER), 0) AS units
FROM orders o, LATERAL FLATTEN(input => o.items, outer => TRUE) f
GROUP BY o.id
ORDER BY o.id;
```

### `compare.py`

```python
orders = {1: [{"qty": 2}, {"qty": 3}], 2: []}
for key, items in orders.items():
    print(key, sum(item["qty"] for item in items))
```

## Generate the expected rows

```bash
python3 compare.py
```

Expect order 1 with five units and order 2 with zero. Compare the two rows with orders.sql in a worksheet.

## Inspect individual array entries

```sql
SELECT f.index, f.value:qty::INTEGER AS qty
FROM TABLE(FLATTEN(input => PARSE_JSON('[{"qty":2},{"qty":3}]'))) f
ORDER BY f.index;
```

The array indexes start at zero. In the main query OUTER preserves the empty order, and COALESCE converts a null sum to zero.

## Troubleshooting

**Missing empty orders** — Check OUTER and any filters on the flattened value that could drop null rows.

**Wrong totals** — Inspect the flattened rows before joining another array. Two expansions can multiply the number of rows.

## Further reading

[Snowflake documentation](https://docs.snowflake.com/en/sql-reference/functions/flatten)


## Practice lab

### A join multiplies the order total

Count rows before and after flattening an array. Compare one ordinary order with an empty order and an order containing duplicate items. Aggregate each independent array by order ID before joining the results and inspect the query profile for unexpected expansion.

## Snowpark for Python

The API notes below are grouped by resource or module. The source links identify the library and version behind each excerpt. Check that version against the dependencies in your project.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Session

[Source · snowflake-snowpark-python 1.60.0](https://pypi.org/project/snowflake-snowpark-python/1.60.0/)

Module file · `snowflake/snowpark/session.py`

Establishes a connection with a Snowflake database and provides methods for creating DataFrames and accessing objects for working with files in stages.

When you create a Session object, you provide connection parameters to establish a connection with a Snowflake database (e.g. an account, a user name, etc.). You can specify these settings in a dict that associates connection parameters names with values. The Snowpark library uses the Snowflake Connector for Python to connect to Snowflake. Refer to Connecting to Snowflake using the Python Connector for the details of Connection Parameters.

Session contains functions to construct a DataFrame like table, sql and read, etc.

A Session object is thread-safe. You can share a single session across multiple threads to submit queries concurrently, using Python's standard threading APIs. This requires version 1.24.0 or later. Note that a single session does not support concurrent transactions, and changing session configuration - such as the current database or schema - while other threads are active can lead to unexpected behavior. Use a separate Session object for each thread in those cases.

**`Session.is_feature_enabled_for_version`**

This method checks if a feature is enabled for the current session based on the server side parameter.

**`Session.get_active_session`**

Gets the active session if one is created. If no session is created, returns None.

**`Session.catalog`**

Returns a Catalog object rooted on current session.

**`Session.sql_simplifier_enabled`**

Set to `True` to use the SQL simplifier (defaults to `True`). The generated SQLs from `DataFrame` transformations would have fewer layers of nested queries if the SQL simplifier is enabled.

Set this property before constructing the DataFrame whose SQL you want to inspect. SQL text can change between library versions; compare DataFrame.queries rather than relying on a specific SQL string.

**`Session.ast_enabled`**

Set to `True` to enable the AST (Abstract Syntax Tree) capture for `DataFrame` operations.

This is an internal, experimental feature that is not yet fully supported. The value of the parameter is controlled by the Snowflake service.

It is not possible to re-enable this feature if the system or a user explicitly disables it. Setting this property to `True` can result in no change if the setting was already set explicitly to `False` internally.

**`Session.cte_optimization_enabled`**

Set to `True` to enable the CTE optimization (defaults to `False`). The generated SQLs from `DataFrame` transformations would have duplicate subquery as CTEs if the CTE optimization is enabled.

**`Session.auto_clean_up_temp_table_enabled`**

When setting this parameter to `True`, Snowpark will automatically clean up temporary tables created by DataFrame.cache_result in the current session when the DataFrame is no longer referenced (i.e., gets garbage collected). The default value is `False`.

`Note` — If a temporary table is no longer referenced when the parameter is on, it will be dropped during garbage collection. However, if garbage collection occurs while the parameter is off, the table will not be removed. Note that Python's garbage collection is triggered opportunistically, with no guaranteed timing.

**`Session.reduce_describe_query_enabled`**

When setting this parameter to `True`, Snowpark will infer the schema of DataFrame locally if possible, instead of issuing an internal describe query to get the schema from the Snowflake server. This optimization improves the performance of your workloads by reducing the number of describe queries issued to the server. The default value is `False`.

**`Session.dummy_row_pos_optimization_enabled`**

Set to `True` to enable the dummy row position optimization (defaults to `True`). The generated SQLs from pandas transformations would potentially have fewer expensive window functions to compute the row position column.

**`Session.pandas_hybrid_execution_enabled`**

Set to `True` to enable hybrid execution mode (has the same default as AutoSwitchBackend). When enabled, certain operations on smaller data will automatically execute in native pandas in-memory. This can significantly improve performance for operations that are more efficient in pandas than in Snowflake.

**`Session.custom_package_usage_config`**

Get or set configuration parameters related to usage of custom Python packages in Snowflake.

If enabled, pure Python packages that are not available in Snowflake will be installed locally via pip and made available as an import (see add_import for more information on imports). You can speed up this process by mentioning a remote stage path as `cache_path` where unsupported pure Python packages will be persisted. To use a specific version of pip, you can set the environment variable `PIP_PATH` to point to your pip executable. To use custom Python packages which are not purely Python, specify the `force_push` configuration parameter (*note that using non-pure Python packages is not recommended!*).

This feature is experimental, please do not use it in production!

`Configurations` — - force_push (*bool*): Use Python packages regardless of whether the packages are pure Python or not. - cache_path (*str*): Cache custom Python packages on a stage directory. This parameter greatly reduces latency of custom package import. - force_cache (*bool*): Use this parameter if you specified a `cache_path` but wish to create a fresh cache of your environment.

`config` — Dictionary containing configuration parameters mentioned above (defaults to empty dictionary).

`Note` — - These configurations also allow custom package addition for all UDFs or stored procedures created later in the current session. If you only want to add custom packages for a specific UDF, you can use `packages` argument in functions.udf or session.udf.register().

**`Session.eliminate_numeric_sql_value_cast_enabled`**

Set the value for eliminate_numeric_sql_value_cast_enabled

**`Session.auto_clean_up_temp_table_enabled`**

Set the value for auto_clean_up_temp_table_enabled

**`Session.large_query_breakdown_enabled`**

Set the value for large_query_breakdown_enabled. When enabled, the client will automatically detect large query plans and break them down into smaller partitions, materialize the partitions, and then combine them to execute the query to improve overall performance.

**`Session.large_query_breakdown_complexity_bounds`**

Set the lower and upper bounds for the complexity score used in large query breakdown optimization.

**`Session.reduce_describe_query_enabled`**

Set the value for reduce_describe_query_enabled

**`Session.dummy_row_pos_optimization_enabled`**

Set the value for dummy_row_pos_optimization_enabled

**`Session.pandas_hybrid_execution_enabled`**

Set the value for pandas_hybrid_execution_enabled

**`Session.cancel_all`**

Cancel all action methods that are running currently. This does not affect any action methods called in the future.

**`Session.get_imports`**

Returns a list of imports added for user defined functions (UDFs). This list includes any Python or zip files that were added automatically by the library.

**`Session.add_import`**

Registers a remote file in stage or a local file as an import of a user-defined function (UDF). The local file can be a compressed file (e.g., zip), a Python file (.py), a directory, or any other file resource. You can also find examples in snowflake.snowpark.udf.UDFRegistration.

`Args` — * if the path points to a local file, this file will be uploaded to the stage where the UDF is registered and Snowflake will import the file when executing that UDF.

`import_path` — The relative Python import path for a UDF. If it is not provided or it is None, the UDF will import the package directly without any leading package/module. This argument will become a no-op if the path points to a stage file or a non-Python local file.

`chunk_size` — The number of bytes to hash per chunk of the uploaded files.

`whole_file_hash` — By default only the first chunk of the uploaded import is hashed to save time. When this is set to True each uploaded file is fully hashed instead.

`Note` — immediately, and it will be uploaded when a UDF is created.

The Snowpark library calculates a sha256 checksum for every file/directory. Each file is uploaded to a subdirectory named after the checksum for the file in the stage. If there is an existing file or directory, the Snowpark library will compare their checksums to determine whether it should be re-uploaded. Therefore, after uploading a local file to the stage, if the user makes some changes to this file and intends to upload it again, just call this function with the file path again, the existing file in the stage will be overwritten by the re-uploaded file.

Adding two files with the same file name is not allowed, because UDFs can't be created with two imports with the same name.

This method will register the file for all UDFs created later in the current session. If you only want to import a file for a specific UDF, you can use `imports` argument in functions.udf or session.udf.register().

**`Session.clear_imports`**

Clears all files in a stage or local files from the imports of a user-defined function (UDF).

**`Session.get_packages`**

Returns a `dict` of packages added for user-defined functions (UDFs). The key of this `dict` is the package name and the value of this `dict` is the corresponding requirement specifier.

`Args` — Otherwise, uses the default artifact repository configured in the current context.

**`Session.add_packages`**

Adds third-party packages as dependencies of a user-defined function (UDF). Use this method to add packages for UDFs as installing packages using conda. You can also find examples in snowflake.snowpark.udf.UDFRegistration. See details of third-party Python packages in Snowflake.

To use Python packages that are not available in Snowflake, refer to snowflake.snowpark.Session.custom_package_usage_config.

`Args` — a `module` object or a list of them for installing the packages. An exception will be raised if two conflicting requirement specifiers are provided. The syntax of a requirement specifier is defined in full in PEP 508, but currently only the version matching clause (`==`) is supported as a version specifier for this argument. If a `module` object is provided, the package will be installed with the version in the local environment.

`artifact_repository` — When set this parameter specifies the artifact repository that packages will be added from. Only functions using that repository will use the packages. (Default None). Otherwise, uses the default artifact repository configured in the current context.

`Note` — session. If you only want to add packages for a specific UDF, you can use `packages` argument in functions.udf or session.udf.register().

We recommend you to setup the local environment with Anaconda, to ensure the consistent experience of a UDF between your local environment and the Snowflake server.

**`Session.clear_packages`**

Clears all third-party packages of a user-defined function (UDF). When artifact_repository is set packages are only clear from the specified repository.

**`Session.add_requirements`**

Adds a requirement file that contains a list of packages as dependencies of a user-defined function (UDF). This function also supports addition of requirements via a conda environment file.

`file_path` — The path of a local requirement file.

**`Session.replicate_local_environment`**

Adds all third-party packages in your local environment as dependencies of a user-defined function (UDF). Use this method to add packages for UDFs as installing packages using conda. You can also find examples in snowflake.snowpark.udf.UDFRegistration. See details of third-party Python packages in Snowflake.

If you find that certain packages are causing failures related to duplicate dependencies, try adding duplicate dependencies to the `ignore_packages` parameter. If your local environment contains Python packages that are not available in Snowflake, refer to snowflake.snowpark.Session.custom_package_usage_config.

This function is experimental, please do not use it in production!

`ignore_packages` — Set of package names that will be ignored.

`relax` — If set to True, package versions will not be considered.

**`Session.query_tag`**

The query tag for this session.

`Note` — in some environments such as Owner's rights stored procedures. Refer to Owner's rights stored procedures. for more details.

**`Session.append_query_tag`**

Appends a tag to the current query tag. The input tag is appended to the current sessions query tag with the given separator.

`tag` — The tag to append to the current query tag.

`separator` — The string used to separate values in the query tag. Note: Assigning a value via session.query_tag will remove any appended query tags.

**`Session.update_query_tag`**

Updates a query tag that is a json encoded string. Throws an exception if the sessions current query tag is not a valid json string.

`tag` — The dict that provides updates to the current query tag dict. Note: Assigning a value via session.query_tag will remove any current query tag state.

**`Session.table`**

Returns a Table that points the specified table.

`Args` — fully-qualified object identifier (database name, schema name, and table name).

_emit_ast: Whether to emit AST statements.

`time_travel_mode` — Time travel mode, either 'at' or 'before'. Exactly one of statement, offset, timestamp, or stream must be provided when time_travel_mode is set.

`statement` — Query ID for time travel.

`offset` — Negative integer representing seconds in the past for time travel.

`timestamp` — Timestamp string or datetime object.

`timestamp_type` — Type of timestamp interpretation ('NTZ', 'LTZ', or 'TZ').

`stream` — Stream name for time travel.

`changes` — Reads the changes made to a table with change tracking enabled, instead of the table itself: `'default'` or `'append_only'`. Emits `CHANGES (INFORMATION =&gt;...)`. Requires `time_travel_mode` and exactly one of statement, offset, timestamp, or stream, which set the start of the changes. The result has the extra columns `METADATA$ACTION`, `METADATA$ISUPDATE` and `METADATA$ROW_ID`. See CHANGES.

## Dataframe

[Source · snowflake-snowpark-python 1.60.0](https://pypi.org/project/snowflake-snowpark-python/1.60.0/)

Module file · `snowflake/snowpark/dataframe.py`

Represents a lazily-evaluated relational dataset that contains a collection of Row objects with columns defined by a schema (column name and type).

A DataFrame is considered lazy because it encapsulates the computation or query required to produce a relational dataset. The computation is not performed until you call a method that performs an action (e.g. collect).

You can create a DataFrame in a number of different ways, as shown in the examples below.

Performing operations on a DataFrame

Performing an action on a DataFrame

**`DataFrame.collect`**

Executes the query representing this DataFrame and returns the result as a list of Row objects.

`block` — A bool value indicating whether this function will wait until the result is available. When it is `False`, this function executes the underlying queries of the dataframe asynchronously and returns an AsyncJob.

`case_sensitive` — A bool value which controls the case sensitivity of the fields in the Row objects returned by the `collect`. Defaults to `True`.

The default blocking call retrieves all result rows into client memory. For large results, consider to_local_iterator instead of materializing a list. Use sort before collecting when the order of rows matters.

**`DataFrame.collect_nowait`**

Executes the query representing this DataFrame asynchronously and returns: class:`AsyncJob`. It is equivalent to `collect(block=False)`.

`case_sensitive` — A bool value which is controls the case sensitivity of the fields in the Row objects after collecting the result using AsyncJob.result. Defaults to `True`.

**`DataFrame.to_local_iterator`**

Executes the query representing this DataFrame and returns an iterator of Row objects that you can use to retrieve the results.

Unlike collect, this method does not load all data into memory at once.

`case_sensitive` — A bool value which controls the case sensitivity of the fields in the Row objects returned by the `to_local_iterator`. Defaults to `True`.

**`DataFrame.to_pandas`**

Executes the query representing this DataFrame and returns the result as a pandas DataFrame.

When the data is too large to fit into memory, you can use to_pandas_batches.

`Note` — 2. If you use Session.sql with this method, the input query of Session.sql can only be a SELECT statement.

Data type mapping: Conversion uses pandas representations rather than preserving the Snowflake schema exactly. The following table describes typical mappings for Arrow query results. Numeric widths can depend on the returned values; results can also vary with the pandas and Python Connector versions.

Floating-point conversion can lose precision for decimals and large integers, including integer columns containing NULLs. Casting the pandas column afterward cannot recover precision already lost. Python datetime.time has microsecond precision, so TIME values with finer precision are truncated. pandas does not preserve the distinction between TIMESTAMP_LTZ and TIMESTAMP_TZ.

**`DataFrame.to_pandas_batches`**

Executes the query representing this DataFrame and returns an iterator of pandas dataframes (containing a subset of rows) that you can use to retrieve the results.

Unlike to_pandas, this method does not load all data into memory at once.

**`DataFrame.to_arrow`**

Executes the query representing this DataFrame and returns the result as a pyarrow Table &lt;

When the data is too large to fit into memory, you can use to_arrow_batches.

**`DataFrame.to_arrow_batches`**

Executes the query representing this DataFrame and returns an iterator of pyarrow Tables (containing a subset of rows) that you can use to retrieve the results.

Unlike to_arrow, this method does not load all data into memory at once.

**`DataFrame.to_polars`**

Executes the query representing this DataFrame and returns the result as a Polars DataFrame.

Usage Notes: - Transport selection: - `"parquet"` (default): The default transport. Snowflake's `COPY INTO` splits the result into multiple Parquet files that are opened and read concurrently. In server-side environments such as stored procedures, each file open is a parallelizable I/O operation, so the concurrent access substantially reduces wall-clock time compared to the Arrow path. On a local client, connection bandwidth is the primary constraint, and the benefit is more modest; for small or medium result sets the `COPY INTO` setup cost may outweigh the gain, making Arrow the more efficient choice. - `"arrow"`: Streams result batches directly from the cursor without staging to disk. Preserves full Snowflake type fidelity. Use when type accuracy is required, or when the result set is small enough that the Parquet path's `COPY INTO` overhead is not justified. - Parallelism tuning: `max_workers` controls the thread pool for opening and reading staged Parquet files. Only applies to the `"parquet"` transport; ignored for `"arrow"`. The default (`None`) defers to concurrent.futures.ThreadPoolExecutor.

`Args` — `"parquet"`, unload the result to Parquet on the session stage and read the files back in parallel. Can be faster than the `"arrow"` transport for large, data-transfer-dominated workloads — especially in a stored procedure — but subject to the type-fidelity limits below.

`max_workers` — Maximum number of threads for parallel stage-file opens and reads. Only applies to the `"parquet"` transport (`transport="parquet"`). Defaults to `None`.

**`DataFrame.to_df`**

Creates a new DataFrame containing columns with the specified names.

The number of column names that you pass in must match the number of columns in the existing DataFrame.

`names` — list of new column names

**`DataFrame.to_snowpark_pandas`**

Convert the Snowpark DataFrame to Snowpark pandas DataFrame.

`index_col` — A column name or a list of column names to use as index.

`columns` — A list of column names for the columns to select from the Snowpark DataFrame. If not specified, select all columns except ones configured in index_col.

`enforce_ordering` — If False, Snowpark pandas will provide relaxed consistency and ordering guarantees for the returned DataFrame object. Otherwise, strict consistency and ordering guarantees are provided. Please refer to the documentation of modin.pandas.read_snowflake for more details. If DDL or DML queries have been used in this query this parameter is ignored and ordering is enforced.

`Returns` — A Snowpark pandas DataFrame contains index and data columns based on the snapshot of the current Snowpark DataFrame, which triggers an eager evaluation.

If index_col is provided, the specified index_col is selected as the index column(s) for the result dataframe, otherwise, a default range index from 0 to n - 1 is created as the index column, where n is the number of rows. Please note that is also used as the start row ordering for the dataframe, but there is no guarantee that the default row ordering is the same for two Snowpark pandas dataframe created from the same Snowpark Dataframe.

If columns are provided, the specified columns are selected as the data column(s) for the result dataframe, otherwise, all Snowpark DataFrame columns (exclude index_col) are selected as data columns.

`Note` — from which it was created. Call - modin.pandas.to_snowpark to transform a Snowpark pandas DataFrame back to a Snowpark DataFrame.

The column names used for columns or index_cols must be Normalized Snowflake Identifiers, and the Normalized Snowflake Identifiers of a Snowpark DataFrame can be displayed by calling df.show(). For details about Normalized Snowflake Identifiers, please refer to the Note in modin.pandas.read_snowflake

`to_snowpark_pandas` works only when the environment is set up correctly for Snowpark pandas. This environment may require version of Python and pandas different from what Snowpark Python uses If the environment is setup incorrectly, an error will be raised when `to_snowpark_pandas` is called.

For Python version support information, please refer to: - the prerequisites section - the installation section

**`DataFrame.columns`**

Returns all column names as a list.

The returned column names are consistent with the Snowflake database object identifier syntax.

**`DataFrame.col`**

Returns a reference to a column in the DataFrame.

Use the returned Column expression in operations such as select and filter. This method doesn't retrieve the column's values; call an action such as collect on the resulting DataFrame to retrieve rows.

**`DataFrame.select`**

Returns a new DataFrame with the specified Column expressions as output (similar to SELECT in SQL). Only the Columns specified as arguments will be present in the resulting DataFrame.

You can use any Column expression or strings for named columns.

`Note` — the hierarchy in which the joins are applied.

`Args` — table_function.TableFunctionCall object is supported within a select call. _ast_stmt: when invoked internally, supplies the AST to use for the resulting dataframe. _emit_ast: Whether to emit AST statements.

**`DataFrame.select_expr`**

Projects a set of SQL expressions and returns a new DataFrame. This method is equivalent to `select(sql_expr(...))` with select and functions.sql_expr.

selectExpr is an alias of select_expr.

**`DataFrame.drop`**

Returns a new DataFrame that excludes the columns with the specified names from the output.

This is functionally equivalent to calling select() and passing in all columns except the ones to exclude. This is a no-op if schema does not contain the given column name(s).

**`DataFrame.col_ilike`**

Returns a new DataFrame with only the columns whose names match the specified pattern using case-insensitive ILIKE matching (similar to SELECT * ILIKE 'pattern' in SQL).

`Args` — - Use an underscore (_) to match any single character. - Use a percent sign (%) to match any sequence of zero or more characters. - To match a sequence anywhere within the column name, begin and end the pattern with %.

`DataFrame` — A new DataFrame containing only columns matching the pattern.

**`DataFrame.filter`**

Filters rows based on the specified conditional expression (similar to WHERE in SQL).

`Args` — _ast_stmt: when invoked internally, supplies the AST to use for the resulting dataframe.

where is an alias of filter.

**`DataFrame.sort`**

Sorts a DataFrame by the specified expressions (similar to ORDER BY in SQL).

When called with no column arguments, sorts by all columns (ORDER BY ALL).

`Args` — columns to sort by. If no columns are provided, the DataFrame is sorted by all columns in the order they appear (equivalent to `ORDER BY ALL` in SQL).

The aliases `order_by()` and `orderBy()` have the same behavior.

**`DataFrame.alias`**

Returns an aliased dataframe in which the columns can now be referenced to using `col(, )`.

`name` — The alias as str.

**`DataFrame.agg`**

Aggregate the data in the DataFrame. Use this method if you don't need to group the data (group_by).

`Args` — - A Column object - A tuple where the first element is a column object or a column name and the second element is the name of the aggregate function - A list of the above

or a `dict` maps column names to aggregate function names.

**`DataFrame.rollup`**

Performs a SQL GROUP BY ROLLUP. on the DataFrame.

`cols` — The columns to group by rollup.

**`DataFrame.group_by`**

Groups rows by the columns specified by expressions (similar to GROUP BY in SQL).

This method returns a RelationalGroupedDataFrame that you can use to perform aggregations on each group of data.

With no columns (`df.group_by()` or `df.group_by([])`), the entire DataFrame forms one group for aggregation. With one or more columns, rows that have the same values for those columns form a group. Calling this method defines the groups; call an aggregation method such as RelationalGroupedDataFrame.agg to produce a result DataFrame.

`Args` — this argument or pass an empty list to aggregate all rows together.

**`DataFrame.group_by_grouping_sets`**

Performs a SQL GROUP BY GROUPING SETS. on the DataFrame.

GROUP BY GROUPING SETS is an extension of the GROUP BY clause that allows computing multiple GROUP BY clauses in a single statement. The group set is a set of dimension columns.

GROUP BY GROUPING SETS is equivalent to the UNION of two or more GROUP BY operations in the same result set.

`grouping_sets` — The list of GroupingSets to group by.

**`DataFrame.cube`**

Performs a SQL GROUP BY CUBE. on the DataFrame.

`cols` — The columns to group by cube.

**`DataFrame.distinct`**

Returns a new DataFrame that contains only the rows with distinct values from the current DataFrame.

This is equivalent to performing a SELECT DISTINCT in SQL.

Duplicate rows are compared across all columns. To return distinct values for selected columns, call select before calling this method. The result has no guaranteed row order; use sort when order matters.

**`DataFrame.pivot`**

Rotates this DataFrame by turning the unique values from one column in the input expression into multiple columns and aggregating results where required on any remaining column values.

Only one aggregate is supported with pivot.

`pivot_col` — The column or name of the column to use.

`values` — A list of values in the column, or dynamic based on the DataFrame query, or None (default) will use all values of the pivot column.

`default_on_null` — Expression to replace empty result values.

**`DataFrame.unpivot`**

Rotates a table by transforming columns into rows. UNPIVOT is a relational operator that accepts two columns (from a table or subquery), along with a list of columns, and generates a row for each column specified in the list. In a query, it is specified in the FROM clause after the table name or subquery. Note that UNPIVOT is not exactly the reverse of PIVOT as it cannot undo aggregations made by PIVOT.

## Column

[Source · snowflake-snowpark-python 1.60.0](https://pypi.org/project/snowflake-snowpark-python/1.60.0/)

Module file · `snowflake/snowpark/column.py`

Represents a column or an expression in a DataFrame.

Snowflake object identifiers, including column names, may or may not be case sensitive depending on a set of rules. Refer to Snowflake Object Identifier Requirements for details. When you use column names with a DataFrame, you should follow these rules.

The returned column names after a DataFrame is evaluated follow the case-sensitivity rules too. The above `df` was created with column name "name" while the returned column name after `collect()` was called became "NAME". It's because the column is regarded as ignore-case so the Snowflake database returns the upper case.

Do not use `and`, `or`, and `not` logical operators on column objects, for instance, `(df.col1 &gt; 1) and (df.col2 &gt; 2)` is wrong. The reason is Python doesn't have a magic method, or dunder method for them. It will raise an error and tell you to use `|`, `&` or ``, for which Python has magic methods. A side effect is `if column:` will raise an error because it has a hidden call to `bool(a_column)`, like using the `and` operator. Use `if a_column is None:` instead.

This class has methods for the most frequently used column transformations and operators. Module snowflake.snowpark.functions defines many functions to transform columns.

**`Column.in_`**

The expression evaluates to true if the value in the column is one of the values in a specified sequence.

isin is an alias for in_.

`Args` — to check for membership against this column.

**`Column.between`**

Between lower bound and upper bound.

**`Column.equal_null`**

Equal to. You can use this for comparisons against a null value.

**`Column.cast`**

Casts the value of the Column to the specified data type. It raises an error when the conversion can not be performed.

**`Column.try_cast`**

Tries to cast the value of the Column to the specified data type. It returns a NULL value instead of raising an error when the conversion can not be performed.

**`Column.desc`**

Returns a Column expression with values sorted in descending order.

**`Column.desc_nulls_first`**

Returns a Column expression with values sorted in descending order (null values sorted before non-null values).

**`Column.desc_nulls_last`**

Returns a Column expression with values sorted in descending order (null values sorted after non-null values).

**`Column.asc`**

Returns a Column expression with values sorted in ascending order.

**`Column.asc_nulls_first`**

Returns a Column expression with values sorted in ascending order (null values sorted before non-null values).

**`Column.asc_nulls_last`**

Returns a Column expression with values sorted in ascending order (null values sorted after non-null values).

**`Column.like`**

Allows case-sensitive matching of strings based on comparison with a pattern.

`Args` — A `str` will be interpreted as a literal value instead of a column name.

**`Column.regexp`**

Returns true if this Column matches the specified regular expression.

rlike is an alias of regexp.

**`Column.startswith`**

Returns true if this Column starts with another string.

**`Column.endswith`**

Returns true if this Column ends with another string.

**`Column.substr`**

Returns a substring of this string column.

`start_pos` — The starting position of the substring. Please note that the first character has position 1 instead of 0 in Snowflake database.

`length` — The length of the substring.

substring is an alias of substr.

**`Column.collate`**

Returns a copy of the original Column with the specified `collation_spec` property, rather than the original collation specification property.

**`Column.contains`**

Returns true if the column contains `string` for each row.

`string` — the string to search for in this column.

**`Column.get_name`**

Returns the column name (if the column has a name).

**`Column.as_`**

Returns a new renamed Column. Alias of name.

**`Column.name`**

Returns a new renamed Column.

**`Column.over`**

Returns a window frame, based on the specified snowflake.snowpark.window.WindowSpec.

**`Column.within_group`**

Returns a Column expression that adds a WITHIN GROUP clause to sort the rows by the specified columns.

This method is supported on Column expressions returned by some of the aggregate functions, including functions.array_agg, functions.listagg, PERCENTILE_CONT(), and PERCENTILE_DISC(). For details, see the Snowflake documentation for the aggregate function that you are using (e.g. ARRAY_AGG).

**`CaseExpr`**

Represents a CASE expression.

To construct this object for a CASE expression, call the functions.when specifying a condition and the corresponding result for that condition. Then, call when and otherwise methods to specify additional conditions and results.

**`CaseExpr.when`**

Appends one more WHEN condition to the CASE expression.

`condition` — A Column expression or SQL text representing the specified condition.

`value` — A Column expression or a literal value, which will be returned if `condition` is true.

**`CaseExpr.otherwise`**

Sets the default result for this CASE expression.

else_ is an alias of otherwise.

## Functions

[Source · snowflake-snowpark-python 1.60.0](https://pypi.org/project/snowflake-snowpark-python/1.60.0/)

Module file · `snowflake/snowpark/functions.py`

**`col`**

Returns the snowflake.snowpark.Column with the specified name.

`col_name` — The name of the column.

Returns the snowflake.snowpark.Column with the specified dataframe alias and column name.

**`column`**

Returns a snowflake.snowpark.Column with the specified name. Alias for col.

Returns a snowflake.snowpark.Column with the specified name and dataframe alias name. Alias for col.

**`lit`**

Creates a snowflake.snowpark.Column expression for a literal value. It supports basic Python data types, including `int`, `float`, `str`, `bool`, `bytes`, `bytearray`, `datetime.time`, `datetime.date`, `datetime.datetime` and `decimal.Decimal`. Also, it supports Python structured data types, including `list`, `tuple` and `dict`, but this container must be JSON serializable. If a `Column` object is passed, it is returned as is.

**`sql_expr`**

Creates a snowflake.snowpark.Column expression from raw SQL text. Note that the function does not interpret or check the SQL text.

`sql` — The raw SQL text to embed as a column expression.

`is_constant` — When `True`, indicates that `sql` is a constant value (for example an object/array/scalar literal) that does not reference any input columns. This allows the SQL simplifier to treat the expression as having no column dependencies.

**`system_reference`**

Returns a reference to an object (a table, view, or function). When you execute SQL actions on a reference to an object, the actions are performed using the role of the user who created the reference.

**`current_session`**

Returns a unique system identifier for the Snowflake session corresponding to the present connection. This will generally be a system-generated alphanumeric string. It is NOT derived from the user name or user account.

**`current_statement`**

Returns the SQL text of the statement that is currently executing.

**`current_user`**

Returns the name of the user currently logged into the system.

**`current_version`**

Returns the current Snowflake version.

**`current_database`**

Returns the name of the database in use for the current session.

**`current_role`**

Returns the name of the role in use for the current session.

**`current_schema`**

Returns the name of the schema in use for the current session.

**`current_schemas`**

Returns active search path schemas.

**`current_account`**

Returns the name of the account used in the current session.

**`current_available_roles`**

Returns a JSON string that lists all roles granted to the current user.

**`add_months`**

Adds or subtracts a specified number of months to a date or timestamp, preserving the end-of-month information.

**`any_value`**

Returns a non-deterministic any value for the specified column. This is an aggregate and window function.

**`bitnot`**

Returns the bitwise negation of a numeric expression.

**`bround`**

Rounds the number using `HALF_TO_EVEN` option. The `HALF_TO_EVEN` rounding mode rounds the given decimal value to the specified scale (number of decimal places) as follows: * If scale is greater than or equal to 0, round to the specified number of decimal places using half-even rounding. This rounds towards the nearest value with ties (equally close values) rounding to the nearest even digit. * If scale is less than 0, round to the integral part of the decimal. This rounds towards 0 and truncates the decimal places.

Data types for floating point numbers (e.g. FLOAT) are not supported with this argument.

If the expression data type is not supported, the expression must be explicitly cast to decimal before calling.

**`convert_timezone`**

Converts the given source_time to the target timezone.

For timezone information, refer to the Snowflake SQL convert_timezone notes

`target_timezone` — The time zone to which the input timestamp should be converted.=

`source_time` — The timestamp to convert. When it's a TIMESTAMP_LTZ, use `None` for `source_timezone`.

`source_timezone` — The time zone for the `source_time`. Required for timestamps with no time zone (i.e. TIMESTAMP_NTZ). Use `None` if the timestamps have a time zone (i.e. TIMESTAMP_LTZ). Default is `None`.

The first parameter `source_tz` is optional. But in Python an optional argument shouldn't be placed at the first. So `source_timezone` is after `source_time`.

**`avg`**

Returns the average of non-NULL records. If all records inside a group are NULL, the function returns NULL.

**`corr`**

Returns the correlation coefficient for non-null pairs in a group.

**`count`**

Returns either the number of non-NULL records for the specified columns, or the total number of records.

**`count_distinct`**

Returns either the number of non-NULL distinct records for the specified columns, or the total number of the distinct records.

**`covar_pop`**

Returns the population covariance for non-null pairs in a group.

**`covar_samp`**

Returns the sample covariance for non-null pairs in a group.

**`create_map`**

Transforms multiple column pairs into a single map snowflake.snowpark.Column where each pair of columns is treated as a key-value pair in the resulting map.

`Args` — expressed as a list of columns. The function expects an even number of arguments, where each pair of arguments represents a key-value pair for the map.

**`kurtosis`**

Returns the population excess kurtosis of non-NULL records. If all records inside a group are NULL, the function returns NULL.

**`max`**

Returns the maximum value for the records in a group. NULL values are ignored unless all the records are NULL, in which case a NULL value is returned.

**`mean`**

Return the average for the specific numeric columns. Alias of avg.

**`median`**

Returns the median value for the records in a group. NULL values are ignored unless all the records are NULL, in which case a NULL value is returned.

**`min`**

Returns the minimum value for the records in a group. NULL values are ignored unless all the records are NULL, in which case a NULL value is returned.

**`mode`**

Returns the most frequent value for the records in a group. NULL values are ignored. If all the values are NULL, or there are 0 rows, then the function returns NULL.

**`skew`**

Returns the sample skewness of non-NULL records. If all records inside a group are NULL, the function returns NULL.

**`stddev`**

Returns the sample standard deviation (square root of sample variance) of non-NULL values. If all records inside a group are NULL, returns NULL.

**`stddev_samp`**

Returns the sample standard deviation (square root of sample variance) of non-NULL values. If all records inside a group are NULL, returns NULL. Alias of stddev.

**`stddev_pop`**

Returns the population standard deviation (square root of variance) of non-NULL values. If all records inside a group are NULL, returns NULL.

**`sum`**

Returns the sum of non-NULL records in a group. You can use the DISTINCT keyword to compute the sum of unique non-null values. If all records inside a group are NULL, the function returns NULL.

**`sum_distinct`**

Returns the sum of non-NULL distinct records in a group. You can use the DISTINCT keyword to compute the sum of unique non-null values. If all records inside a group are NULL, the function returns NULL.

**`variance`**

Returns the sample variance of non-NULL records in a group. If all records inside a group are NULL, a NULL is returned. For a single row, NULL is returned as sample variance.

**`var_samp`**

Returns the sample variance of non-NULL records in a group. If all records inside a group are NULL, a NULL is returned. For a single row, NULL is returned as sample variance. Alias of variance

**`var_pop`**

Returns the population variance of non-NULL records in a group. If all records inside a group are NULL, a NULL is returned. The population variance of a single row is 0.0.

**`approx_percentile`**

Returns an approximated value for the desired percentile. This function uses the t-Digest algorithm.

**`approx_percentile_accumulate`**

Returns the internal representation of the t-Digest state (as a JSON object) at the end of aggregation. This function uses the t-Digest algorithm.

**`approx_percentile_estimate`**

Returns the desired approximated percentile value for the specified t-Digest state. APPROX_PERCENTILE_ESTIMATE(APPROX_PERCENTILE_ACCUMULATE(.)) is equivalent to APPROX_PERCENTILE(.).

**`approx_percentile_combine`**

Combines (merges) percentile input states into a single output state. This allows scenarios where APPROX_PERCENTILE_ACCUMULATE is run over horizontal partitions of the same table, producing an algorithm state for each table partition. These states can later be combined using APPROX_PERCENTILE_COMBINE, producing the same output state as a single run of APPROX_PERCENTILE_ACCUMULATE over the entire table.

**`explode`**

Flattens a given array or map type column into individual rows. The default column name for the output column in case of array input column is `VALUE`, and is `KEY` and `VALUE` in case of map input column.

**`explode_outer`**

Flattens a given array or map type column into individual rows. Unlike explode, if array or map is empty, null or empty, then null values are produced. The default column name for the output column in case of array input column is `VALUE`, and is `KEY` and `VALUE` in case of map input column.

`col` — Column object or string name of the desired column

**`flatten`**

FLATTEN explodes compound values into multiple rows. This table function takes a VARIANT, OBJECT, or ARRAY column and produces a lateral view.

`path` — The path to the element within VARIANT data structure which needs to be flattened. Defaults to "".

`outer` — When `False`, any input rows that cannot be expanded are completely omitted from the output. When `True`, exactly one row s generated for zero-row expansions. Defaults to `False`.

`recursive` — When `False`, only the reference by `path` is expanded. When `True`, the expansion is performed for all sub-elements recursively. Defaults to `False`.

`mode` — Specifies whether only objects, arrays, or both should be flattened. Defaults to "both".

**`grouping`**

Describes which of a list of expressions are grouped in a row produced by a GROUP BY query.

grouping_id is an alias of grouping.

**`coalesce`**

Returns the first non-NULL expression among its arguments, or NULL if all its arguments are NULL.

**`equal_nan`**

Return true if the value in the column is not a number (NaN).

**`is_null`**

Return true if the value in the column is null.

**`negate`**

Returns the negation of the value in the column (equivalent to a unary minus).

**`not_`**

Returns the inverse of a boolean expression.

**`random`**

Each call returns a pseudo-random 64-bit integer.

**`uniform`**

Returns a uniformly random number.

**`seq1`**

Returns a sequence of monotonically increasing integers, with wrap-around which happens after largest representable integer of integer width 1 byte.

`Args` — continues at smallest representable 1 byte integer. Defaults to 0.

**`seq2`**

Returns a sequence of monotonically increasing integers, with wrap-around which happens after largest representable integer of integer width 2 byte.

`Args` — continues at smallest representable 2 byte integer. Defaults to 0.

**`seq4`**

Returns a sequence of monotonically increasing integers, with wrap-around which happens after largest representable integer of integer width 4 byte.

`Args` — continues at smallest representable 4 byte integer. Defaults to 0.

**`seq8`**

Returns a sequence of monotonically increasing integers, with wrap-around which happens after largest representable integer of integer width 8 byte.

`Args` — continues at smallest representable 8 byte integer. Defaults to 0.

**`to_boolean`**

Converts an input expression to a boolean.

**`to_decimal`**

Converts an input expression to a decimal.

df.select(to_decimal(col('a'), 38, 2).as_('ans')).collect() [Row(ANS=Decimal('12.00')), Row(ANS=Decimal('11.30')), Row(ANS=Decimal('-90.12'))]

**`to_double`**

Converts an input expression to a double-precision floating-point number.

**`to_decfloat`**

Converts an input expression to a decimal floating-point number.

**`div0`**

Performs division like the division operator (/), but returns 0 when the divisor is 0 (rather than reporting an error).

**`divnull`**

Performs division like the division operator (/), but returns NULL when the divisor is 0 (rather then reporting error).

**`nullifzero`**

Returns NULL if the argument evaluates to 0; otherwise, returns the argument.

**`sqrt`**

Returns the square-root of a non-negative numeric expression.

**`abs`**

Returns the absolute value of a numeric expression.

**`acos`**

Computes the inverse cosine (arc cosine) of its input; the result is a number in the interval [-pi, pi].

**`asin`**

Computes the inverse sine (arc sine) of its input; the result is a number in the interval [-pi, pi].

**`atan`**

Computes the inverse tangent (arc tangent) of its input; the result is a number in the interval [-pi, pi].

**`ceil`**

Returns values from the specified column rounded to the nearest equal or larger integer.

**`cos`**

Computes the cosine of its argument; the argument should be expressed in radians.

**`cosh`**

Computes the hyperbolic cosine of its argument.

**`exp`**

Computes Euler's number e raised to a floating-point value.

**`factorial`**

Computes the factorial of its input. The input argument must be an integer expression in the range of 0 to 33.

**`floor`**

Returns values from the specified column rounded to the nearest equal or smaller integer.

**`format_number`**

Format numbers to a specific number of decimal places with HALF_TO_EVEN rounding.

**`sin`**

Computes the sine of its argument; the argument should be expressed in radians.

**`sinh`**

Computes the hyperbolic sine of its argument.

**`tan`**

Computes the tangent of its argument; the argument should be expressed in radians.

**`tanh`**

Computes the hyperbolic tangent of its argument.

**`degrees`**

Converts radians to degrees.

**`radians`**

Converts degrees to radians.

**`md5`**

Returns a 32-character hex-encoded string containing the 128-bit MD5 message digest.

## Dataframe reader

[Source · snowflake-snowpark-python 1.60.0](https://pypi.org/project/snowflake-snowpark-python/1.60.0/)

Module file · `snowflake/snowpark/dataframe_reader.py`

**`DataFrameReader`**

Provides methods to load data in various supported formats from a Snowflake stage to a DataFrame. The paths provided to the DataFrameReader must refer to Snowflake stages.

Access an instance of a DataFrameReader by using the Session.read property.

Specify any format-specific options and copy options by calling the option or options method. These methods return a DataFrameReader that is configured with these options. (Note that although specifying copy options can make error handling more robust during the reading process, it may have an effect on performance.)

Specify the schema of the data that you plan to load by constructing a types.StructType object and passing it to the schema method if the file format is CSV. Other file formats such as JSON, XML, Parquet, ORC, and AVRO don't accept a schema. This method returns a DataFrameReader that is configured to read data that uses the specified schema. Currently, inferring schema is also supported for CSV and JSON formats as a preview feature open to all accounts.

Specify the format of the data by calling the method named after the format (e.g. csv, json, etc.). These methods return a DataFrame that is configured to load data in the specified format.

Call a DataFrame method that performs an action (e.g. DataFrame.collect) to load the data from the file.

In addition, if you want to load only a subset of files from the stage, you can use the pattern option to specify a regular expression that matches the files that you want to load.

To load Parquet, ORC and AVRO files, no schema is accepted because the schema will be automatically inferred. Inferring the schema can be disabled by setting option "infer_schema" to `False`. Then you can use `$1` to access the column data as an OBJECT.

Loading JSON and XML files doesn't support schema either. You also need to use `$1` to access the column data as an OBJECT.

**`DataFrameReader.table`**

Returns a Table that points to the specified table.

This method is an alias of snowflake.snowpark.session.Session.table with additional support for setting time travel options via the option method.

`name` — Name of the table to use.

`time_travel_mode` — Time travel mode, either 'at' or 'before'. Can also be set via `option("time_travel_mode", "at")`.

`statement` — Query ID for time travel. Can also be set via `option("statement", "query_id")`.

`offset` — Negative integer representing seconds in the past for time travel. Can also be set via `option("offset", -60)`.

`timestamp` — Timestamp string or datetime object for time travel. Can also be set via `option("timestamp", "2023-01-01 12:00:00")` or `option("as-of-timestamp", "2023-01-01 12:00:00")`.

`timestamp_type` — Type of timestamp interpretation ('NTZ', 'LTZ', or 'TZ'). Can also be set via `option("timestamp_type", "LTZ")`.

`stream` — Stream name for time travel. Can also be set via `option("stream", "stream_name")`.

`changes` — `'default'` or `'append_only'` to read the changes of a table with change tracking enabled (`CHANGES (INFORMATION =&gt;...)`). Requires `time_travel_mode` and exactly one of statement, offset, timestamp or stream. Can also be set via `option("changes", "default")`. See Session.table.

`end_statement` — Query ID that sets the end of the changes. Requires `changes`. At most one of `end_statement`, `end_offset` and `end_timestamp` can be given. Can also be set via `option("end_statement", "query_id")`.

`end_offset` — Zero or a negative integer representing seconds in the past that sets the end of the changes. Requires `changes`. Can also be set via `option("end_offset", -60)`.

`end_timestamp` — Timestamp string or datetime object that sets the end of the changes. Requires `changes`. Can also be set via `option("end_timestamp", "2023-01-01 12:00:00")`. A string or naive datetime is not interpreted in the session time zone, so pass `end_timestamp_type` or a tz-aware datetime to be explicit.

`end_timestamp_type` — Type of `end_timestamp` interpretation ('NTZ', 'LTZ', or 'TZ'). Can also be set via `option("end_timestamp_type", "LTZ")`.

`Note` — option method, but NOT both. If any direct time travel parameter is provided, all time travel options will be ignored to avoid conflicts. The exception is `changes` and the `end_*` parameters: if any of them is used, mixing direct parameters and options raises a `ValueError`.

PySpark Compatibility: The `as-of-timestamp` option automatically sets `time_travel_mode="at"` and cannot be used with `time_travel_mode="before"`.

**`DataFrameReader.schema`**

Define the schema for CSV, JSON, Parquet, or XML files that you want to read.

`Args` — `"id INT, name STRING"` is also accepted. It uses Snowflake data types and identifier rules, like the names passed to `StructField`: a double-quoted name is case-sensitive, and an unquoted name is case-insensitive, except that JSON, Parquet and XML reads match it exactly as written. `TIMESTAMP` follows the `TIMESTAMP_TYPE_MAPPING` of the session, and `COMMENT '...'` after a column is accepted.

**`DataFrameReader.with_metadata`**

Define the metadata columns that need to be selected from stage files.

**`DataFrameReader.format`**

Specify the format of the file(s) to load.

`Args` — Snowpark data source type is also supported, currently support dbapi and jdbc.

**`DataFrameReader.load`**

Specify the path of the file(s) to load.

`Args` — This parameter is required for all formats except dbapi.

**`DataFrameReader.csv`**

Specify the path of the CSV file(s) to load.

Configure the reader with option, options, and schema before calling `csv`. Options are not keyword arguments of this method. Common CSV format options include `FIELD_DELIMITER`, `SKIP_HEADER`, and `FIELD_OPTIONALLY_ENCLOSED_BY`. See the CSV format options for their accepted values.

Provide a schema explicitly or enable the reader's `INFER_SCHEMA` option. Schema inference can issue queries while constructing the DataFrame and is not supported for CSV in local testing mode.

`path` — The stage location of a CSV file, or a stage location that has CSV files.

**`DataFrameReader.json`**

Specify the path of the JSON file(s) to load.

`path` — The stage location of a JSON file, or a stage location that has JSON files.

**`DataFrameReader.avro`**

Specify the path of the AVRO file(s) to load.

`path` — The stage location of an AVRO file, or a stage location that has AVRO files.

`Note` — This is needed because converting from AVRO to `class`:`DataFrame` does not capitalize the column names from the original columns and a DataFrame.select without quote looks for capitalized column names.

**`DataFrameReader.parquet`**

Specify the path of the PARQUET file(s) to load.

`path` — The stage location of a PARQUET file, or a stage location that has PARQUET files.

`Note` — This is needed because converting from PARQUET to `class`:`DataFrame` does not capitalize the column names from the original columns and a DataFrame.select without quote looks for capitalized column names.

**`DataFrameReader.orc`**

Specify the path of the ORC file(s) to load.

`path` — The stage location of a ORC file, or a stage location that has ORC files.

`Note` — This is needed because converting from ORC to `class`:`DataFrame` does not capitalize the column names from the original columns and a DataFrame.select without quote looks for capitalized column names.

**`DataFrameReader.xml`**

Specify the path of the XML file(s) to load.

`path` — The stage location of an XML file, or a stage location that has XML files.

**`DataFrameReader.documents`**

Specify the path of the document(s) to read. Each document is read as text, or, with a `schema` or a `prompt`, structured values or an answer are extracted from it.

The result is a Snowpark DataFrame, so you can join it with other tables or save it with DataFrameWriter.save_as_table.

`INPUT_TOKENS` and `OUTPUT_TOKENS` are the token usage AI_COMPLETE reports for the document. Input tokens cover everything sent to the model for it (the document, the prompt and the schema). Use them as a cost estimate: billing can be higher, for example when Snowflake retries a model call internally, and the billed usage is in `SNOWFLAKE.ACCOUNT_USAGE.CORTEX_AI_FUNCTIONS_USAGE_HISTORY`. The counts are `NULL` when no usage was reported for the document, for example when its file type is not supported. Parsing is billed per page, which `TOTAL_PAGES` reports. A schema field cannot be named like one of these columns.

Every read also has a case-sensitive `"_document_error"` column (`ArrayType`; quote the name when you select it). A document that fails does not fail the read: its row holds an array of `{stage, message}` entries describing what went wrong, and `NULL` when the document succeeded. A read stops early with an error when most of its documents fail, or when document extraction is not available to the account.

`Note` — procedure must run with caller's rights (`execute_as="caller"`).

`Note` — `collect()` or `show()` runs, and every action runs the whole read again. To use the result more than once, call `df.cache_result()` or write the DataFrame to a table first.

session.sql("ALTER WAREHOUSE my_wh SET MAX_CONCURRENCY_LEVEL = 32").collect()

`Note` — SharePoint, have to be copied to a stage first. A stage path ending in `/` reads every file under that path. Without a trailing `/`, the path is matched as a prefix, so `@mystage/doc` also reads `doc2.pdf` and the files under `docs/`.

`path` — The stage location of a document, or a stage location that has documents.

**`DataFrameReader.option`**

Sets the specified option in the DataFrameReader.

Use this method to configure any format-specific options, copy options, and time travel options. (Note that although specifying copy options can make error handling more robust during the reading process, it may have an effect on performance.)

Time travel options can be used with `table()` method: - `time_travel_mode`: Either "at" or "before" - `statement`: Query ID for statement-based time travel - `offset`: Seconds to go back in time (negative integer) - `timestamp`: Specific timestamp for time travel - `timestamp_type`: Type of timestamp interpretation ('NTZ', 'LTZ', or 'TZ'). - `stream`: Stream name for time travel. - `changes`: `'default'` or `'append_only'` to read the changes of a table with change tracking enabled. - `end_statement`: Query ID that sets the end of the changes. - `end_offset`: Seconds to go back in time that set the end of the changes (zero or a negative integer). - `end_timestamp`: Timestamp that sets the end of the changes. - `end_timestamp_type`: Type of `end_timestamp` interpretation ('NTZ', 'LTZ', or 'TZ').

Special PySpark compatibility option: - `as-of-timestamp`: Automatically sets `time_travel_mode` to "at" and uses the provided timestamp. Cannot be used with `time_travel_mode="before"`.

`key` — Name of the option (e.g. `compression`, `skip_header`, `time_travel_mode`, etc.).

`value` — Value of the option.

**`DataFrameReader.options`**

Sets multiple specified options in the DataFrameReader.

This method is the same as the option except that you can set multiple options in one call.

**`DataFrameReader.jdbc`**

Reads data from a database table or query into a DataFrame using a JDBC connection string, with support for optional partitioning, parallel processing, and query customization.

The result may contain at most 500 columns (the Snowflake UDTF limit). For wider tables, use `query` to select fewer columns.

1.Use column, lower_bound, upper_bound and num_partitions at the same time when you need to split large tables into smaller partitions for parallel processing. These must all be specified together, otherwise error will be raised. 2.Set max_workers to a proper positive integer. This defines the maximum number of processes and threads used for parallel execution. 3.Adjusting fetch_size can optimize performance by reducing the number of round trips to the database. 4.Use predicates to defining WHERE conditions for partitions, predicates will be ignored if column is specified to generate partition. 5.Set custom_schema to avoid snowpark infer schema, custom_schema must have a matched column name with table in external data source.

`Args` — Please do not include any secrets in this parameter. Secret in connection string will be removed and ignored.

`udtf_configs` — A dictionary containing configuration parameters for ingesting external data using a Snowflake UDTF. This parameter is required for jdbc.

`properties` — A dictionary containing key-value pair that is needed during establishing connection with external data source. Please do not include any secrets in this parameter.

`table` — The name of the table in the external data source. This parameter cannot be used together with the `query` parameter.

`query` — A valid SQL query to be used as the data source in the FROM clause. This parameter cannot be used together with the `table` parameter.

`column` — The column name used for partitioning the table. Partitions will be retrieved in parallel. The column must be of a numeric type (e.g., int or float) or a date type. When specifying `column`, `lower_bound`, `upper_bound`, and `num_partitions` must also be provided.

`lower_bound` — lower bound of partition, decide the stride of partition along with `upper_bound`. This parameter does not filter out data. It must be provided when `column` is specified.

`upper_bound` — upper bound of partition, decide the stride of partition along with `lower_bound`. This parameter does not filter out data. It must be provided when `column` is specified.

`num_partitions` — number of partitions to create when reading in parallel from multiple processes and threads. It must be provided when `column` is specified.

`query_timeout` — The timeout (in seconds) for each query execution. Must be a non-boolean integer between 0 and 2147483647, or `None`. A value of `0` (the default) or `None` means the query will never time out. The timeout behavior can also be configured within the `create_connection` method when establishing the database connection, depending on the capabilities of the DBMS and its driver.

## Dataframe writer

[Source · snowflake-snowpark-python 1.60.0](https://pypi.org/project/snowflake-snowpark-python/1.60.0/)

Module file · `snowflake/snowpark/dataframe_writer.py`

**`DataFrameWriter`**

Provides methods for writing data from a DataFrame to supported output destinations.

Create an instance of a DataFrameWriter by accessing the DataFrame.write property. 2. (Optional) Specify the save mode by calling mode, which returns the same DataFrameWriter that is configured to save data using the specified mode. The default mode is "errorifexists". 3. Call save_as_table or copy_into_location to save the data to the specified destination.

**`DataFrameWriter.mode`**

Set the save mode of this DataFrameWriter.

`Args` — "append": Append data of this DataFrame to the existing table. Creates a table if it does not exist.

"overwrite": Overwrite the existing table by dropping old table.

"truncate": Overwrite the existing table by truncating old table.

"errorifexists": Throw an exception if the table already exists.

"ignore": Ignore this operation if the table already exists.

Default value is "errorifexists".

**`DataFrameWriter.partition_by`**

Specifies an expression used to partition the unloaded table rows into separate files. It can be a Column, a column name, or a SQL expression.

**`DataFrameWriter.option`**

Depending on the `file_format_type` specified, you can include more format specific options. Use the options documented in the Format Type Options.

**`DataFrameWriter.options`**

Sets multiple specified options for this DataFrameWriter.

This method is same as calling option except that you can set multiple options at once.

**`DataFrameWriter.save_as_table`**

Writes the data to the specified table in a Snowflake database.

`mode` — One of the following values. When it's `None` or not provided, the save mode set by mode is used.

"append": Append data of this DataFrame to the existing table. Creates a table if it does not exist.

"overwrite": Overwrite the existing table. By default, drops and recreates the table. When `overwrite_condition` is specified, performs selective overwrite: deletes only rows matching the condition, then inserts new data.

`column_order` — When `mode` is "append", data will be inserted into the target table by matching column sequence or column name. Default is "index". When `mode` is not "append", the `column_order` makes no difference.

`create_temp_table` — (Deprecated) The to-be-created table will be temporary if this is set to `True`.

`table_type` — The table type of table to be created. The supported values are: `temp`, `temporary`, and `transient`. An empty string means to create a permanent table. Not applicable for iceberg tables. Learn more about table types here.

`comment` — Adds a comment for the created table. See COMMENT. This argument is ignored if a table already exists and save mode is `append` or `truncate`.

`enable_schema_evolution` — Enables or disables automatic changes to the table schema from data loaded into the table from source files. Setting to `True` enables automatic schema evolution and setting to `False` disables it. If not set, the default behavior is used.

`data_retention_time` — Specifies the retention period for the table in days so that Time Travel actions (SELECT, CLONE, UNDROP) can be performed on historical data in the table.

`max_data_extension_time` — Specifies the maximum number of days for which Snowflake can extend the data retention period for the table to prevent streams on the table from becoming stale.

`change_tracking` — Specifies whether to enable change tracking for the table. If not set, the default behavior is used.

`copy_grants` — When true, retain the access privileges from the original table when a new table is created with "overwrite" mode.

`table_exists` — Optional parameter to specify if the table is known to exist or not. Set to `True` if table exists, `False` if it doesn't, or `None` (default) for automatic detection. Primarily useful for "append", "truncate", and "overwrite" with overwrite_condition modes to avoid running query for automatic detection.

`overwrite_condition` — Specifies the overwrite condition to perform atomic targeted delete-insert. Can only be used when `mode` is "overwrite". When provided and the table exists, rows matching the condition are atomically deleted and all rows from the DataFrame are inserted, preserving non-matching rows. When not provided, the default "overwrite" behavior applies (drop and recreate table). If the table does not exist, `overwrite_condition` is ignored and the table is created normally.

Saving DataFrame to an Iceberg table. Note that the external_volume, catalog, and base_location should have been setup externally. See Create your first Iceberg table

**`DataFrameWriter.copy_into_location`**

Executes a COPY INTO to unload data from a `DataFrame` into one or more files in a stage or external stage.

`location` — The destination stage location.

`partition_by` — Specifies an expression used to partition the unloaded table rows into separate files. It can be a Column, a column name, or a SQL expression.

`file_format_name` — Specifies an existing named file format to use for unloading data from the table. The named file format determines the format type (CSV, JSON, PARQUET), as well as any other format options, for the data files.

`file_format_type` — Specifies the type of files unloaded from the table. If a format type is specified, additional format-specific options can be specified in `format_type_options`.

`format_type_options` — Depending on the `file_format_type` specified, you can include more format specific options. Use the options documented in the Format Type Options.

`header` — Specifies whether to include the table column headings in the output files.

`copy_options` — The kwargs that are used to specify the copy options. Use the options documented in the Copy Options.

`validation_mode` — String (constant) that instructs the COPY command to return the results of the query in the SQL statement instead of unloading the results to the specified cloud storage location. The only supported validation option is RETURN_ROWS. This option returns all rows produced by the query.

`storage_integration` — Specifies the name of the storage integration used to delegate authentication responsibility for external cloud storage to a Snowflake identity and access management (IAM) entity.

`credentials` — Specifies the security credentials for connecting to the cloud provider and accessing the private/protected cloud storage.

`encryption` — Specifies the encryption settings used to decrypt encrypted files in the storage location.

**`DataFrameWriter.format`**

Specifies the file format type to use for unloading data from the table. Allowed values are "csv", "json", and "parquet". The file format name can be case insensitive and will be used when calling save.

**`DataFrameWriter.save`**

Executes internally a COPY INTO to unload data from a `DataFrame` into a file in a stage or external stage. The file format type is determined by the last call to format.

`validation_mode` — Specifies the validation mode to use for unloading data from the table.

**`DataFrameWriter.csv`**

Executes internally a COPY INTO to unload data from a `DataFrame` into one or more CSV files in a stage or external stage.

**`DataFrameWriter.json`**

Executes internally a COPY INTO to unload data from a `DataFrame` into a JSON file in a stage or external stage.

**`DataFrameWriter.parquet`**

Executes internally a COPY INTO to unload data from a `DataFrame` into a PARQUET file in a stage or external stage.

**`DataFrameWriter.insert_into`**

Inserts the content of the DataFrame to the specified table. It requires that the schema of the DataFrame is the same as the schema of the table.

`overwrite` — If True, the content of table will be overwritten. If False, the data will be appended to the table. Default is False.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- snowflake-snowpark-python 1.60.0 contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
