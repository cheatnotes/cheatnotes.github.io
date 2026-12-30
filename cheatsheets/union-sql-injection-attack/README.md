# UNION SQL Injection Prevention

A defensive adaptation of the CheatNotes guide to UNION SQL injection.

## How UNION works

### Combining two result sets

The `UNION` operator combines the results of two or more `SELECT` statements into a single result set. Both queries need the same number of output columns with compatible types. UNION removes duplicate rows, while UNION ALL keeps them.

```sql
SELECT city FROM customers
UNION
SELECT city FROM suppliers
ORDER BY city;
```

### Query boundaries

An application that concatenates external input into SQL can unintentionally let that input change the query structure. The resulting rows may expose records outside the intended report.

## Safe reporting

### Bind every filter

Use a fixed query and separate values for both branches. This SQLite example assumes both tables contain a region column.

```python
statement = """
    SELECT city FROM customers WHERE region = ?
    UNION
    SELECT city FROM suppliers WHERE region = ?
    ORDER BY city
"""
rows = connection.execute(statement, (region, region)).fetchall()
```

### Restrict the projection

Choose explicit columns. Make sure each branch applies the same access rules. If results are scoped by organization, enforce that scope independently in both queries using a trusted organization identifier.

## Limit exposure

### Permissions and errors

Use read-only views that expose just the report fields. Keep administrative accounts separate. Return a generic error and a correlation identifier instead of raw database diagnostics.

### Regression checks

Verify empty results, duplicate cities, missing regions, and two organizations with overlapping records. Confirm that changes to one branch do not widen access through the other.
