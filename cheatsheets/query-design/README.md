# Secure Query Design · CLI and examples

## Secure Query Design commands

Open the examples folder from Starter ZIP in Bash. Python 3.11+ and the standard sqlite3 module. Each script owns an isolated in-memory database. Use sqlite3 CLI 3.38+ for the additional SQL console commands. Run each example independently. Use practice data only.

Check covers reads and calculations. Change marks writes and exports. Each terminal command starts a new client. Use only databases you are authorized to access.

[Official reference](https://docs.python.org/3/library/sqlite3.html) · 30 commands

### Run the examples

**Check** · Bind values independently. The query returns order 7.

```bash
python3 values.py
```

**Check** · Map a display choice to a fixed sort. The cheapest item is pen.

```bash
python3 sort.py
```

**Check** · Build a variable-length filter. The first result contains 1 and 3. The second is empty.

```bash
python3 many.py
```

### SQLite shell

**Check** · Check the library bundled with the command shell. It can differ from the version linked into Python.

```bash
sqlite3 --version
```

**Check** · Check the current connection and confirm that the main database has no persistent filename.

```bash
sqlite3 :memory: '.databases'
```

**Check** · Review headers, separators and output settings before comparing reports.

```bash
sqlite3 :memory: '.show'
```

**Check** · Inspect optional features in this build before relying on a specialized extension.

```bash
sqlite3 :memory: 'PRAGMA compile_options;'
```

**Check** · Check which table and export formats this shell accepts.

```bash
sqlite3 :memory: '.help mode'
```

**Check** · Use aligned columns for a quick human-readable report.

```bash
sqlite3 -header -column :memory: 'SELECT 7 AS units;'
```

**Check** · Return numeric fields as JSON for a downstream parser.

```bash
sqlite3 -json :memory: 'SELECT 7 AS units;'
```

**Check** · Print a header row and a data row for CSV consumers.

```bash
sqlite3 -csv -header :memory: 'SELECT 7 AS units;'
```

**Check** · Return a failing process status on SQL errors when integrating with a shell script.

```bash
sqlite3 -bail :memory: 'SELECT 1;'
```

### Binding and input types

**Check** · Check the SQLite library actually used by Python before comparing behavior with the shell.

```bash
python3 -c 'import sqlite3; print(sqlite3.sqlite_version)'
```

**Check** · Identify the default placeholder style supported by this driver.

```bash
python3 -c 'import sqlite3; print(sqlite3.paramstyle)'
```

**Check** · Bind a numeric zero without replacing it with a default.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("SELECT ?",(0,)).fetchone())'
```

**Check** · Bind a named parameter once and use it in two positions.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("SELECT :n + :n",{"n":4}).fetchone())'
```

**Check** · Confirm the Python null representation becomes an SQL null.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("SELECT ? IS NULL",(None,)).fetchone())'
```

**Check** · A string containing digits remains text when no column affinity applies.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("SELECT typeof(?)",("12",)).fetchone())'
```

**Check** · Compare a real integer parameter with the preceding text example.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("SELECT typeof(?)",(12,)).fetchone())'
```

**Check** · Apply a scalar function to a parameter without formatting query text.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("SELECT length(?)",("Ada",)).fetchone())'
```

**Check** · Observe default case sensitivity before choosing a matching policy.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("SELECT ? = ?",("A","a")).fetchone())'
```

### Result contracts

**Check** · Distinguish an absent row from a row containing one null field.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("SELECT 1 WHERE 0").fetchone())'
```

**Check** · Inspect the tuple returned when a selected value is null.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("SELECT NULL").fetchone())'
```

**Check** · Verify the field name used by a consumer before exposing a result.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("SELECT 1 AS units").description[0][0])'
```

**Check** · Limit a result batch while reading from a cursor.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("VALUES (1),(2),(3)").fetchmany(2))'
```

**Check** · Check the current connection setting. A new connection does not inherit a previous session’s flags.

```bash
python3 -c 'import sqlite3 as s; print(s.connect(":memory:").execute("PRAGMA query_only").fetchone())'
```

**Check** · Review where the display choice is converted to a fixed SQL fragment without executing the script.

```bash
python3 -m ast sort.py
```

**Change** · Compile all three scripts to bytecode to catch syntax errors before a test run.

```bash
python3 -m py_compile values.py sort.py many.py
```

**Check** · Check that the binding example works without user-installed packages.

```bash
python3 -I values.py
```

**Check** · Surface warnings as failures when checking the empty-list branch.

```bash
python3 -W error many.py
```

## Query examples

Open the examples folder from Starter ZIP in Bash. Python 3.11+ and the standard sqlite3 module. Each script owns an isolated in-memory database. Use sqlite3 CLI 3.38+ for the additional SQL console commands. Run each example independently. Use practice data only.

### 1. Bind values independently

The SQL string stays constant and the tuple supplies one value. The apostrophe belongs to the data. Notice the trailing comma which makes a single Python value a one-element tuple.

Save as `values.py`

```python
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders(id INTEGER, buyer TEXT)")
buyer = "O'Neil"
db.execute("INSERT INTO orders VALUES (?, ?)", (7, buyer))
row = db.execute("SELECT id FROM orders WHERE buyer = ?", (buyer,)).fetchone()
print(row[0])
db.close()
```

**Run**

```bash
python3 values.py
```

> **Expected result** · The query returns order 7.

### 2. Map a display choice to a fixed sort

SQL identifiers and directions are part of the statement structure. Choose a complete fixed ordering from a dictionary and bind the row limit separately. An unknown display choice fails before an SQL call.

Save as `sort.py`

```python
import sqlite3
db = sqlite3.connect(":memory:")
orders = {"price": "cents ASC, name ASC", "title": "name ASC"}
choice = "price"
order = orders[choice]
sql = """WITH products(name,cents) AS (VALUES ('book',500),('pen',90))
         SELECT name FROM products ORDER BY """ + order + " LIMIT ?"
print(db.execute(sql, (1,)).fetchone()[0])
db.close()
```

**Run**

```bash
python3 sort.py
```

> **Expected result** · The cheapest item is pen.

### 3. Build a variable-length filter

Generate one placeholder per value. Only punctuation and placeholder tokens are assembled into the statement. The separate empty-list branch defines a predictable empty result without relying on dialect-specific syntax.

Save as `many.py`

```python
import sqlite3
db = sqlite3.connect(":memory:")
def select_ids(ids):
    if not ids:
        return []
    slots = ",".join("?" for _ in ids)
    sql = "WITH t(id) AS (VALUES (1),(2),(3)) SELECT id FROM t "
    sql += "WHERE id IN (" + slots + ") ORDER BY id"
    return [r[0] for r in db.execute(sql, ids)]
print(select_ids([3, 1]))
print(select_ids([]))
db.close()
```

**Run**

```bash
python3 many.py
```

> **Expected result** · The first result contains 1 and 3. The second is empty.

---

# Secure Query Design

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## Advanced Defense: Query Builders and ORMs

**Safe Query Builder with DSL**
```python
from typing import Protocol, Generic, TypeVar
from dataclasses import dataclass

T = TypeVar('T')

class SafeQueryBuilder(Generic[T]):
    
    def __init__(self, model: Type[T]):
        self.model = model
        self._conditions = []
        self._params = {}
        self._param_counter = 0
    
    def where(self, condition: 'Condition') -> 'SafeQueryBuilder':
        """
        Type-safe where condition builder
        """
        param_name = f"p{self._param_counter}"
        self._param_counter += 1
        
        # Generate safe SQL with parameter placeholder
        sql, value = condition.to_sql(param_name)
        
        self._conditions.append(sql)
        self._params[param_name] = value
        
        return self
    
    def build(self) -> Tuple[str, dict]:
        """
        Build safe parameterized query
        """
        query = f"SELECT * FROM {self.model._table_name}"
        
        if self._conditions:
            query += " WHERE " + " AND ".join(self._conditions)
        
        return query, self._params

class Condition(Protocol):
    def to_sql(self, param_name: str) -> Tuple[str, Any]:
        ...

@dataclass
class Equals:
    column: str
    value: Any
    
    def to_sql(self, param_name: str):
        return f"{self.column} = :{param_name}", self.value

@dataclass
class In:
    column: str
    values: List[Any]
    
    def to_sql(self, param_name: str):
        placeholders = [f":{param_name}_{i}" 
                       for i in range(len(self.values))]
        
        sql = f"{self.column} IN ({', '.join(placeholders)})"
        params = {f"{param_name}_{i}": value 
                 for i, value in enumerate(self.values)}
        
        return sql, params

# Usage
query_builder = SafeQueryBuilder(User) \
    .where(Equals("username", "admin")) \
    .where(In("status", ["active", "pending"]))

sql, params = query_builder.build()
# SELECT * FROM users WHERE username = :p0 AND status IN (:p1_0, :p1_1)
```

## Code review checklist

Keep the query structure in application code. Map sort keys to fixed column names and validate the requested direction. Bind values through the database driver. Check that the generated SQL contains placeholders and that the values are passed separately. Treat the excerpt as a design sketch, not a complete library.
