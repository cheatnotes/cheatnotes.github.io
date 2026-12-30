# Oracle Database · CLI and examples

## Oracle Database commands

Open the examples folder from Starter ZIP in Bash. Oracle Database 19c+ with SQL*Plus. Define a LAB connect alias and an external password store for /@LAB. Use a dedicated read-only practice account. Each file starts a new session. Run each example independently. Use practice data only.

Check covers reads and calculations. Change marks writes and exports. Each terminal command starts a new client. Use only databases you are authorized to access.

[Official reference](https://docs.oracle.com/en/database/oracle/oracle-database/19/sqpug/starting-SQL-Plus.html) · 30 commands

### Run the examples

**Check** · Produce month-end dates. January 31, February 29 and March 31 of 2024.

```bash
sqlplus -L -S /@LAB @calendar.sql
```

**Check** · Join ordered labels. plan, build, ship.

```bash
sqlplus -L -S /@LAB @summary.sql
```

**Check** · Turn statuses into columns. Team A has 3 open and 2 closed.

```bash
sqlplus -L -S /@LAB @pivot.sql
```

### SQL Plus session

**Check** · Verify the client version separately from the connected Oracle service.

```bash
sqlplus -V
```

**Check** · Confirm the effective Oracle username for this connection.

```bash
printf '%s\n' 'SELECT USER FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Check where unqualified object names resolve.

```bash
printf '%s\n' 'SELECT SYS_CONTEXT('"'"'USERENV'"'"','"'"'CURRENT_SCHEMA'"'"') FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Identify the service selected by the configured alias.

```bash
printf '%s\n' 'SELECT SYS_CONTEXT('"'"'USERENV'"'"','"'"'SERVICE_NAME'"'"') FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Read the session time zone independently of server time.

```bash
printf '%s\n' 'SELECT SESSIONTIMEZONE FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Return the timestamp using the current session zone.

```bash
printf '%s\n' 'SELECT CURRENT_TIMESTAMP FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Review the database time zone for comparison with session settings.

```bash
printf '%s\n' 'SELECT DBTIMEZONE FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Identify the implicit date display format. Prefer explicit format masks in reports.

```bash
printf '%s\n' 'SELECT parameter,value FROM nls_session_parameters WHERE parameter='"'"'NLS_DATE_FORMAT'"'"';' | sqlplus -L -S /@LAB
```

**Check** · Verify that month arithmetic uses the intended calendar.

```bash
printf '%s\n' 'SELECT parameter,value FROM nls_session_parameters WHERE parameter='"'"'NLS_CALENDAR'"'"';' | sqlplus -L -S /@LAB
```

### Schema inventory

**Check** · List tables owned by the current account.

```bash
printf '%s\n' 'SELECT table_name FROM user_tables ORDER BY table_name;' | sqlplus -L -S /@LAB
```

**Check** · Review owned views without retrieving their source.

```bash
printf '%s\n' 'SELECT view_name FROM user_views ORDER BY view_name;' | sqlplus -L -S /@LAB
```

**Check** · Relate owned indexes to their base tables.

```bash
printf '%s\n' 'SELECT index_name,table_name FROM user_indexes ORDER BY table_name;' | sqlplus -L -S /@LAB
```

**Check** · List sequence names without consuming a sequence number.

```bash
printf '%s\n' 'SELECT sequence_name FROM user_sequences ORDER BY sequence_name;' | sqlplus -L -S /@LAB
```

**Check** · Summarize schema composition by object kind.

```bash
printf '%s\n' 'SELECT object_type,COUNT(*) FROM user_objects GROUP BY object_type;' | sqlplus -L -S /@LAB
```

**Check** · Identify objects requiring investigation after deployment.

```bash
printf '%s\n' 'SELECT object_name FROM user_objects WHERE status='"'"'INVALID'"'"';' | sqlplus -L -S /@LAB
```

**Check** · Count enabled constraints independently of whether existing rows have been validated.

```bash
printf '%s\n' 'SELECT COUNT(*) FROM user_constraints WHERE status='"'"'ENABLED'"'"';' | sqlplus -L -S /@LAB
```

### SQL expressions

**Check** · Provide a numeric default for a missing measure.

```bash
printf '%s\n' 'SELECT NVL(CAST(NULL AS NUMBER),0) FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Find the beginning of a month using an ANSI date literal.

```bash
printf '%s\n' 'SELECT TRUNC(DATE '"'"'2024-02-29'"'"','"'"'MM'"'"') FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Observe the last-day rule for a shorter destination month.

```bash
printf '%s\n' 'SELECT ADD_MONTHS(DATE '"'"'2024-01-31'"'"',1) FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Return the year as a number for grouping.

```bash
printf '%s\n' 'SELECT EXTRACT(YEAR FROM DATE '"'"'2025-04-01'"'"') FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Check rounding at a currency precision boundary.

```bash
printf '%s\n' 'SELECT ROUND(19.995,2) FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Extract a suffix with one-based positions.

```bash
printf '%s\n' 'SELECT SUBSTR('"'"'ORDER-42'"'"',7) FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Locate the delimiter before slicing a variable-length prefix.

```bash
printf '%s\n' 'SELECT INSTR('"'"'ORDER-42'"'"','"'"'-'"'"') FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Extract the first sequence of digits from a label.

```bash
printf '%s\n' 'SELECT REGEXP_SUBSTR('"'"'item 42'"'"','"'"'[0-9]+'"'"') FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Extract a numeric scalar with an explicit return type.

```bash
printf '%s\n' 'SELECT JSON_VALUE('"'"'{"qty":4}'"'"','"'"'$.qty'"'"' RETURNING NUMBER) FROM dual;' | sqlplus -L -S /@LAB
```

**Check** · Generate a short integer series with an explicit upper bound.

```bash
printf '%s\n' 'SELECT LEVEL FROM dual CONNECT BY LEVEL <= 4;' | sqlplus -L -S /@LAB
```

**Check** · Translate a boolean condition into a portable display value.

```bash
printf '%s\n' 'SELECT CASE WHEN 2<3 THEN '"'"'yes'"'"' ELSE '"'"'no'"'"' END FROM dual;' | sqlplus -L -S /@LAB
```

## Query examples

Open the examples folder from Starter ZIP in Bash. Oracle Database 19c+ with SQL*Plus. Define a LAB connect alias and an external password store for /@LAB. Use a dedicated read-only practice account. Each file starts a new session. Run each example independently. Use practice data only.

### 1. Produce month-end dates

Start from an ANSI date literal so the session date format cannot change the input. Add calendar months from a first-of-month anchor and then select each last day. Use the Gregorian calendar.

Save as `calendar.sql`

```sql
SELECT TO_CHAR(LAST_DAY(ADD_MONTHS(DATE '2024-01-01', LEVEL-1)),
               'YYYY-MM-DD') AS month_end
FROM dual CONNECT BY LEVEL <= 3;
```

**Run**

```bash
sqlplus -L -S /@LAB @calendar.sql
```

> **Expected result** · January 31, February 29 and March 31 of 2024.

### 2. Join ordered labels

LISTAGG concatenates non-null values. The order belongs inside WITHIN GROUP because the rows must be sorted before concatenation. Choose a deterministic key for labels with the same display order.

Save as `summary.sql`

```sql
WITH steps AS (
  SELECT 2 seq, 'build' label FROM dual UNION ALL
  SELECT 1, 'plan' FROM dual UNION ALL
  SELECT 3, 'ship' FROM dual
)
SELECT LISTAGG(label, ', ') WITHIN GROUP (ORDER BY seq) AS workflow
FROM steps;
```

**Run**

```bash
sqlplus -L -S /@LAB @summary.sql
```

> **Expected result** · plan, build, ship

### 3. Turn statuses into columns

The source query exposes only the grouping key, status and measure. PIVOT groups on the remaining key and sums the measure into named columns. Enumerating the statuses makes the output schema predictable.

Save as `pivot.sql`

```sql
WITH tasks AS (
  SELECT 'A' team, 'open' state, 3 qty FROM dual UNION ALL
  SELECT 'A', 'closed', 2 FROM dual
)
SELECT * FROM tasks
PIVOT (SUM(qty) FOR state IN ('open' AS opened, 'closed' AS closed_count));
```

**Run**

```bash
sqlplus -L -S /@LAB @pivot.sql
```

> **Expected result** · Team A has 3 open and 2 closed.

---

# ORACLE DATABASE COMPREHENSIVE CHEATSHEET

> **Comprehensive Oracle Database cheatsheet covering connections, security, DDL/DML, queries, functions, PL/SQL, procedures, triggers, indexes, performance, backup, and data dictionary views. Includes syntax examples and quick references for developers and DBAs.**


## Table of Contents

1.  [Connecting & Session Management](#1-connecting--session-management)
2.  [User & Security Management](#2-user--security-management)
3.  [Data Definition Language (DDL)](#3-data-definition-language-ddl)
4.  [Data Manipulation Language (DML)](#4-data-manipulation-language-dml)
5.  [Transactions & Locking](#5-transactions--locking)
6.  [Querying – Basic SELECT](#6-querying--basic-select)
7.  [Querying – Joins & Set Operators](#7-querying--joins--set-operators)
8.  [Functions (String, Numeric, Date, Conversion, Aggregation)](#8-functions-string-numeric-date-conversion-aggregation)
9.  [PL/SQL Basics](#9-plsql-basics)
10. [Procedures, Functions, Packages](#10-procedures-functions-packages)
11. [Triggers](#11-triggers)
12. [Indexes & Constraints](#12-indexes--constraints)
13. [Views, Sequences, Synonyms](#13-views-sequences-synonyms)
14. [Performance & Execution Plans](#14-performance--execution-plans)
15. [Backup & Recovery (Basic)](#15-backup--recovery-basic)
16. [Useful Data Dictionary Views](#16-useful-data-dictionary-views)

---

## 1. Connecting & Session Management

| Command | Description |
|--------|-------------|
| `sqlplus username/password@//host:port/SID` | Connect via SQL*Plus |
| `sqlplus / as sysdba` | Connect as SYSDBA (OS authentication) |
| `CONN username/password` | Switch connection |
| `DISCONN` | Disconnect |
| `SHOW USER` | Show current schema |
| `SET LINESIZE 200` | Output width |
| `SET PAGESIZE 100` | Page height |
| `SPOOL file.log` | Start logging output |
| `SPOOL OFF` | Stop logging |
| `DESC table_name` | Describe table structure |

---

## 2. User & Security Management

| Command | Description |
|--------|-------------|
| `CREATE USER user IDENTIFIED BY pass;` | Create user |
| `ALTER USER user IDENTIFIED BY newpass;` | Change password |
| `DROP USER user CASCADE;` | Drop user (with objects) |
| `GRANT privilege ON object TO user;` | Grant privilege |
| `REVOKE privilege ON object FROM user;` | Revoke privilege |
| `GRANT CONNECT, RESOURCE TO user;` | Standard roles |
| `GRANT DBA TO user;` | Full admin |
| `GRANT SELECT ON emp TO public;` | Grant to all |
| `GRANT CREATE SESSION TO user;` | Allow login |
| `ALTER USER user ACCOUNT LOCK/UNLOCK;` | Lock/unlock |

**Common privileges:** `CREATE SESSION`, `CREATE TABLE`, `CREATE VIEW`, `CREATE PROCEDURE`, `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `EXECUTE`

---

## 3. Data Definition Language (DDL)

| Command | Example / Description |
|--------|----------------------|
| **CREATE** | `CREATE TABLE t (id NUMBER(10), name VARCHAR2(50));` |
| **ALTER** | `ALTER TABLE t ADD (date_col DATE);` |
| | `ALTER TABLE t MODIFY (name VARCHAR2(100));` |
| | `ALTER TABLE t DROP COLUMN date_col;` |
| | `ALTER TABLE t RENAME COLUMN name TO fullname;` |
| **DROP** | `DROP TABLE t CASCADE CONSTRAINTS;` |
| **TRUNCATE** | `TRUNCATE TABLE t;` (DDL – cannot rollback) |
| **RENAME** | `RENAME old TO new;` |
| **COMMENT** | `COMMENT ON TABLE t IS 'Employee table';` |

**Data Types:** `NUMBER(p,s)`, `VARCHAR2(n)`, `CHAR(n)`, `DATE`, `TIMESTAMP`, `CLOB`, `BLOB`, `RAW(n)`

---

## 4. Data Manipulation Language (DML)

| Command | Example |
|--------|---------|
| **INSERT** | `INSERT INTO t (id, name) VALUES (1, 'John');` |
| | `INSERT INTO t SELECT id, name FROM other_t;` |
| **UPDATE** | `UPDATE t SET name = 'Jane' WHERE id = 1;` |
| **DELETE** | `DELETE FROM t WHERE id = 1;` |
| **MERGE** | `MERGE INTO t USING src ON (t.id=src.id) WHEN MATCHED THEN UPDATE SET t.name=src.name WHEN NOT MATCHED THEN INSERT VALUES(src.id, src.name);` |

---

## 5. Transactions & Locking

| Command | Description |
|--------|-------------|
| `COMMIT;` | Make changes permanent |
| `ROLLBACK;` | Undo uncommitted changes |
| `SAVEPOINT sp;` | Create savepoint |
| `ROLLBACK TO sp;` | Rollback to savepoint |
| `SET TRANSACTION READ ONLY;` | Read-only transaction |
| `LOCK TABLE t IN EXCLUSIVE MODE;` | Manual lock |
| `SELECT ... FOR UPDATE;` | Row-level lock |

---

## 6. Querying – Basic SELECT

```sql
SELECT DISTINCT col1, col2
FROM table1 t1
JOIN table2 t2 ON t1.id = t2.id
WHERE condition
GROUP BY col1
HAVING aggregate_condition
ORDER BY col1 DESC, col2 ASC
FETCH FIRST 10 ROWS ONLY;   -- Oracle 12c+
```

| Clause | Notes |
|--------|-------|
| `WHERE` | Filters rows before grouping |
| `HAVING` | Filters groups after `GROUP BY` |
| `FETCH FIRST n ROWS ONLY` | LIMIT equivalent |
| `ROWNUM <= n` | Older Oracle row limit |

---

## 7. Querying – Joins & Set Operators

**Joins:**

```sql
-- Inner
SELECT * FROM a JOIN b ON a.id = b.id;

-- Left/Right/Full Outer
SELECT * FROM a LEFT JOIN b ON a.id = b.id;

-- Cross join
SELECT * FROM a CROSS JOIN b;

-- Natural join (same column names)
SELECT * FROM a NATURAL JOIN b;

-- Self join
SELECT e1.name, e2.name FROM emp e1 JOIN emp e2 ON e1.mgr_id = e2.emp_id;
```

**Set Operators:**

| Operator | Description |
|----------|-------------|
| `UNION` | All distinct rows |
| `UNION ALL` | All rows including duplicates |
| `INTERSECT` | Rows in both |
| `MINUS` | Rows in first not in second |

---

## 8. Functions

**String:**
`UPPER`, `LOWER`, `INITCAP`, `LENGTH`, `SUBSTR(str, start, len)`, `INSTR(str, sub)`, `TRIM`, `LTRIM`, `RTRIM`, `REPLACE`, `CONCAT`, `LPAD/RPAD`

**Numeric:**
`ABS`, `ROUND(n, dec)`, `TRUNC(n, dec)`, `CEIL`, `FLOOR`, `MOD`, `POWER`, `SQRT`, `SIGN`

**Date/Time:**
`SYSDATE`, `CURRENT_DATE`, `ADD_MONTHS(date, n)`, `MONTHS_BETWEEN(d1,d2)`, `LAST_DAY(date)`, `NEXT_DAY(date, 'MON')`, `EXTRACT(YEAR FROM date)`, `TRUNC(date, 'MM')`

**Conversion:**
`TO_CHAR(date, 'YYYY-MM-DD')`, `TO_DATE('2025-01-01', 'YYYY-MM-DD')`, `TO_NUMBER('123')`, `CAST(col AS VARCHAR2(10))`

**Aggregate:**
`COUNT(*)`, `SUM(col)`, `AVG(col)`, `MIN(col)`, `MAX(col)`, `MEDIAN(col)`, `STDDEV(col)`, `VARIANCE(col)`

**Conditional:**
```sql
CASE WHEN condition THEN result ELSE default END
NVL(expr, default)           -- Replace NULL
NVL2(expr, not_null, null)   -- If not null/null
NULLIF(a,b)                  -- NULL if a=b
COALESCE(a,b,c)              -- First non-null
DECODE(col, val1, res1, val2, res2, default)
```

**Analytic (Window) Functions:**
```sql
ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC)
RANK() OVER (ORDER BY salary)
DENSE_RANK()
LAG(col, 1) OVER (ORDER BY date)
LEAD(col, 1) OVER (ORDER BY date)
SUM(salary) OVER (PARTITION BY dept)
```

---

## 9. PL/SQL Basics

**Block structure:**
```sql
DECLARE
   v_var VARCHAR2(50) := 'Hello';
   CURSOR c_emp IS SELECT name FROM emp;
BEGIN
   SELECT salary INTO v_sal FROM emp WHERE id = 10;
   DBMS_OUTPUT.PUT_LINE('Salary: ' || v_sal);
EXCEPTION
   WHEN NO_DATA_FOUND THEN
      DBMS_OUTPUT.PUT_LINE('Not found');
   WHEN OTHERS THEN
      DBMS_OUTPUT.PUT_LINE(SQLERRM);
END;
/
```

**Variables & Types:**
```sql
v_num NUMBER(10) := 100;
v_text emp.name%TYPE;
v_row emp%ROWTYPE;
v_cursor SYS_REFCURSOR;
```

**Conditional:**
```sql
IF cond THEN ... ELSIF cond2 THEN ... ELSE ... END IF;
```

**Loops:**
```sql
FOR i IN 1..10 LOOP ... END LOOP;
WHILE cond LOOP ... END LOOP;
LOOP EXIT WHEN cond; ... END LOOP;
```

---

## 10. Procedures, Functions, Packages

**Procedure:**
```sql
CREATE OR REPLACE PROCEDURE proc_name(p_id IN NUMBER, p_out OUT VARCHAR2) AS
BEGIN
   SELECT name INTO p_out FROM emp WHERE id = p_id;
END;
/
-- Execute
EXEC proc_name(10, :res);
```

**Function:**
```sql
CREATE OR REPLACE FUNCTION func_name(p_id NUMBER) RETURN VARCHAR2 AS
   v_name VARCHAR2(50);
BEGIN
   SELECT name INTO v_name FROM emp WHERE id = p_id;
   RETURN v_name;
END;
/
-- Use
SELECT func_name(10) FROM dual;
```

**Package:**
```sql
CREATE OR REPLACE PACKAGE pkg AS
   PROCEDURE proc1;
   FUNCTION func1 RETURN NUMBER;
END;
/
CREATE OR REPLACE PACKAGE BODY pkg AS
   PROCEDURE proc1 IS BEGIN NULL; END;
   FUNCTION func1 RETURN NUMBER IS BEGIN RETURN 1; END;
END;
/
```

---

## 11. Triggers

```sql
CREATE OR REPLACE TRIGGER trig_name
BEFORE INSERT OR UPDATE OF salary ON emp
FOR EACH ROW
DECLARE
   v_msg VARCHAR2(100);
BEGIN
   IF :NEW.salary < 0 THEN
      RAISE_APPLICATION_ERROR(-20001, 'Negative salary');
   END IF;
   :NEW.last_modified := SYSDATE;
END;
/
```

**Trigger types:** `BEFORE/AFTER`, `INSERT/UPDATE/DELETE`, `FOR EACH ROW` (row-level), `INSTEAD OF` (views)

**Special variables:** `:OLD.column` (old value), `:NEW.column` (new value)

---

## 12. Indexes & Constraints

**Constraints:**
```sql
CREATE TABLE t (
   id NUMBER PRIMARY KEY,
   name VARCHAR2(50) NOT NULL,
   email UNIQUE,
   dept_id REFERENCES dept(id),
   salary CHECK (salary > 0)
);
-- Add later
ALTER TABLE t ADD CONSTRAINT pk_id PRIMARY KEY (id);
ALTER TABLE t ADD CONSTRAINT fk_dept FOREIGN KEY (dept_id) REFERENCES dept(id) ON DELETE CASCADE;
ALTER TABLE t DROP CONSTRAINT pk_id;
```

**Indexes:**
```sql
CREATE INDEX idx_name ON t(column);
CREATE UNIQUE INDEX idx_unique ON t(email);
CREATE BITMAP INDEX idx_bit ON t(status);
CREATE INDEX idx_func ON t(UPPER(name));
DROP INDEX idx_name;
```

---

## 13. Views, Sequences, Synonyms

**View:**
```sql
CREATE VIEW v_high_sal AS SELECT * FROM emp WHERE salary > 5000 WITH CHECK OPTION;
CREATE OR REPLACE VIEW v_join AS SELECT e.name, d.name FROM emp e JOIN dept d ON e.dept_id=d.id;
DROP VIEW v_name;
```

**Sequence:**
```sql
CREATE SEQUENCE seq_name START WITH 1 INCREMENT BY 1 CACHE 10;
seq_name.NEXTVAL   -- next value
seq_name.CURRVAL   -- current value
DROP SEQUENCE seq_name;
```

**Synonym:**
```sql
CREATE SYNONYM emp FOR hr.employees;
CREATE PUBLIC SYNONYM emp FOR hr.employees;
DROP SYNONYM emp;
```

---

## 14. Performance & Execution Plans

```sql
-- Explain plan
EXPLAIN PLAN FOR SELECT * FROM emp WHERE id = 10;
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);

-- Generate plan with cost
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_FORMAT('all'));

-- Monitor real-time (Oracle 12c+)
SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR('sql_id', 0, 'ALLSTATS LAST'));

-- Gather statistics
EXEC DBMS_STATS.GATHER_TABLE_STATS('SCHEMA', 'TABLE');

-- Hints
SELECT /*+ INDEX(emp idx_emp_id) */ * FROM emp WHERE id = 10;
SELECT /*+ PARALLEL(4) */ COUNT(*) FROM large_table;

-- Show active sessions
SELECT sid, serial#, username, status FROM v$session;
```

---

## 15. Backup & Recovery (Basic)

```sql
-- Export (Data Pump)
expdp username/password DIRECTORY=dp_dir DUMPFILE=backup.dmp SCHEMAS=schema_name

-- Import
impdp username/password DIRECTORY=dp_dir DUMPFILE=backup.dmp

-- Tablespace backup (RMAN)
RMAN> BACKUP DATABASE;
RMAN> BACKUP TABLESPACE users;

-- Recovery
RMAN> RESTORE DATABASE;
RMAN> RECOVER DATABASE;

-- Flashback query (see past data)
SELECT * FROM emp AS OF TIMESTAMP (SYSTIMESTAMP - INTERVAL '1' HOUR);
```

---

## 16. Useful Data Dictionary Views

| View | Description |
|------|-------------|
| `USER_TABLES` | Tables owned by current user |
| `ALL_TABLES` | Tables accessible to current user |
| `DBA_TABLES` | All tables (DBA only) |
| `USER_INDEXES` | Indexes |
| `USER_CONSTRAINTS` | Constraints |
| `USER_CONS_COLUMNS` | Constraint columns |
| `USER_VIEWS` | Views |
| `USER_SEQUENCES` | Sequences |
| `USER_SYNONYMS` | Synonyms |
| `USER_SOURCE` | PL/SQL source code |
| `USER_TAB_COLUMNS` | Column metadata |
| `V$SESSION` | Active sessions |
| `V$SQL` | SQL statements in shared pool |
| `V$PARAMETER` | Instance parameters |
| `DUAL` | Dummy table for `SELECT` without table |

---

**Quick System Queries:**

```sql
-- Version
SELECT * FROM v$version;

-- Current date
SELECT SYSDATE FROM dual;

-- All tables in schema
SELECT table_name FROM user_tables;

-- Table size
SELECT segment_name, bytes/1024/1024 MB FROM user_segments WHERE segment_type='TABLE';

-- Running queries
SELECT sql_id, sql_text FROM v$sql WHERE command_type = 2; -- DML
```

---
