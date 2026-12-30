# MySQL · CLI and examples

## MySQL commands

Open the examples folder from Starter ZIP in Bash. MySQL 8.0.21+ and mysql. Select a local disposable schema named lab. The -p flag prompts for a password. Use your configured account. Each example is a single read-only statement. Run each example independently. Use practice data only.

Check covers reads and calculations. Change marks writes and exports. Each terminal command starts a new client. Use only databases you are authorized to access.

[Official reference](https://dev.mysql.com/doc/refman/8.4/en/mysql-command-options.html) · 30 commands

### Run the examples

**Check** · Rank revenue with ties. Ada and Bo share rank 1. Cy is rank 2.

```bash
mysql -p --database=lab --table < ranking.sql
```

**Check** · Convert a cart array to rows. The cart totals 725 cents.

```bash
mysql -p --database=lab --table < cart.sql
```

**Check** · Generate a bounded date range. Three dates from February 28 to March 1 including leap day.

```bash
mysql -p --database=lab --table < calendar.sql
```

### Client and schema

**Check** · Check the local client release before comparing output flags.

```bash
mysql --version
```

**Check** · Test the connection with a bounded handshake and inspect the server version.

```bash
mysql -p --connect-timeout=5 lab -e "SELECT VERSION()"
```

**Check** · Confirm the default schema and the account used for authorization.

```bash
mysql -p lab -e 'SELECT DATABASE(), CURRENT_USER()'
```

**Check** · Review the objects visible to the current account in lab.

```bash
mysql -p lab -e 'SHOW TABLES'
```

**Check** · Distinguish base tables from views before choosing an import target.

```bash
mysql -p lab -e 'SHOW FULL TABLES'
```

**Check** · Review storage engines and estimated row counts. Use COUNT for an exact result.

```bash
mysql -p lab -e 'SHOW TABLE STATUS'
```

**Check** · Inspect the rules used for grouping, input conversion and invalid values.

```bash
mysql -p lab -e 'SELECT @@session.sql_mode'
```

**Check** · Compare local session time with UTC before investigating shifted timestamps.

```bash
mysql -p lab -e 'SELECT @@session.time_zone, NOW(), UTC_TIMESTAMP()'
```

**Check** · Check both sides of character conversion when text changes during export.

```bash
mysql -p lab -e 'SELECT @@character_set_client, @@character_set_results'
```

**Check** · Determine whether individual statements normally commit immediately.

```bash
mysql -p lab -e 'SELECT @@autocommit'
```

**Check** · Check the message size limit when handling larger documents.

```bash
mysql -p lab -e 'SELECT @@session.max_allowed_packet'
```

**Check** · Count visible schema objects without including other application databases.

```bash
mysql -p lab -e 'SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE()'
```

### Expressions and reports

**Check** · Provide an explicit default for an absent aggregate.

```bash
mysql -p lab -e 'SELECT COALESCE(NULL,0) AS units'
```

**Check** · Use exact decimal literals when computing a line total.

```bash
mysql -p lab -e 'SELECT ROUND(19.99*3,2) AS total'
```

**Check** · Calculate a due date using calendar arithmetic.

```bash
mysql -p lab -e 'SELECT DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY)'
```

**Check** · Find the end of the current month without assuming its length.

```bash
mysql -p lab -e 'SELECT LAST_DAY(CURRENT_DATE)'
```

**Check** · Compare character and byte lengths on a UTF-8 connection.

```bash
mysql -p lab -e 'SELECT CHAR_LENGTH('"'"'café'"'"'), LENGTH('"'"'café'"'"')'
```

**Check** · Check a document before extracting typed attributes.

```bash
mysql -p lab -e 'SELECT JSON_VALID('"'"'{"units":3}'"'"')'
```

**Check** · Read a single nested field using a JSON path.

```bash
mysql -p lab -e 'SELECT JSON_EXTRACT('"'"'{"units":3}'"'"', '"'"'$.units'"'"')'
```

**Check** · Verify a guard used to avoid invalid ratio denominators.

```bash
mysql -p lab -e 'SELECT NULLIF(0,0) IS NULL'
```

**Check** · Use tab-separated output for a simple machine-readable result.

```bash
mysql -p --batch lab -e "SELECT 1 AS id, 7 AS units"
```

**Check** · Suppress headings when only a single scalar is needed.

```bash
mysql -p --skip-column-names lab -e "SELECT CURRENT_DATE"
```

### MySQL 8 workflows

**Check** · Confirm the active isolation level before testing concurrent reads.

```bash
mysql -p lab -e 'SELECT @@transaction_isolation'
```

**Check** · Distinguish the server distribution from the version reported by the client.

```bash
mysql -p lab -e 'SELECT @@version_comment'
```

**Check** · Review the plan as structured metadata before using it in a report.

```bash
mysql -p lab -e 'EXPLAIN FORMAT=JSON SELECT * FROM information_schema.tables WHERE table_schema=DATABASE()'
```

**Check** · Inspect window results one record at a time instead of as a horizontal table.

```bash
mysql -p --vertical lab < ranking.sql
```

**Check** · Generate tab-delimited dates from the recursive example for downstream processing.

```bash
mysql -p --batch lab < calendar.sql
```

## Query examples

Open the examples folder from Starter ZIP in Bash. MySQL 8.0.21+ and mysql. Select a local disposable schema named lab. The -p flag prompts for a password. Use your configured account. Each example is a single read-only statement. Run each example independently. Use practice data only.

### 1. Rank revenue with ties

DENSE_RANK assigns equal values the same position without leaving gaps. Keep the seller name outside the window ordering so it sorts the display without breaking a revenue tie.

Save as `ranking.sql`

```sql
WITH sales AS (
  SELECT 'Ada' AS seller, 700 AS cents
  UNION ALL SELECT 'Bo', 700
  UNION ALL SELECT 'Cy', 300
)
SELECT seller, cents,
       DENSE_RANK() OVER (ORDER BY cents DESC) AS place
FROM sales ORDER BY place, seller;
```

**Run**

```bash
mysql -p --database=lab --table < ranking.sql
```

> **Expected result** · Ada and Bo share rank 1. Cy is rank 2.

### 2. Convert a cart array to rows

JSON_TABLE walks the array and extracts typed quantities and prices with paths relative to each element. Multiplication happens on each line before the outer sum. Try changing the quantity on just one line.

Save as `cart.sql`

```sql
SELECT SUM(qty * cents) AS total
FROM JSON_TABLE(
  '[{"n":2,"p":250},{"n":3,"p":75}]',
  '$[*]' COLUMNS (
    qty INT PATH '$.n',
    cents INT PATH '$.p'
  )
) AS cart_rows;
```

**Run**

```bash
mysql -p --database=lab --table < cart.sql
```

> **Expected result** · The cart totals 725 cents.

### 3. Generate a bounded date range

Anchor the recursive query with a date. The recursive step adds one day while the current row is below the inclusive boundary. An explicit stopping condition prevents unbounded recursion.

Save as `calendar.sql`

```sql
WITH RECURSIVE days(d) AS (
  SELECT CAST('2024-02-28' AS DATE)
  UNION ALL
  SELECT DATE_ADD(d, INTERVAL 1 DAY) FROM days
  WHERE d < '2024-03-01'
)
SELECT d FROM days ORDER BY d;
```

**Run**

```bash
mysql -p --database=lab --table < calendar.sql
```

> **Expected result** · Three dates from February 28 to March 1 including leap day.

---

# MySQL Database Cheatsheet

> **Comprehensive MySQL cheatsheet covering databases, tables, CRUD, joins, indexes, constraints, functions, stored procedures, triggers, views, users, transactions, backup/restore, and performance optimization—with practical SQL examples throughout.**



## Table of Contents
1. [Database Operations](#database-operations)
2. [Table Operations](#table-operations)
3. [Data Types](#data-types)
4. [CRUD Operations](#crud-operations)
5. [SELECT Queries](#select-queries)
6. [Joins](#joins)
7. [Indexes](#indexes)
8. [Constraints](#constraints)
9. [Functions & Operators](#functions--operators)
10. [Stored Procedures & Functions](#stored-procedures--functions)
11. [Triggers](#triggers)
12. [Views](#views)
13. [User Management](#user-management)
14. [Transactions](#transactions)
15. [Backup & Restore](#backup--restore)
16. [Performance Optimization](#performance-optimization)

---

## Database Operations

### Create Database
```sql
CREATE DATABASE database_name;
CREATE DATABASE IF NOT EXISTS database_name;
CREATE DATABASE database_name CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Show Databases
```sql
SHOW DATABASES;
SHOW DATABASES LIKE 'pattern';
```

### Select Database
```sql
USE database_name;
```

### Drop Database
```sql
DROP DATABASE database_name;
DROP DATABASE IF EXISTS database_name;
```

### Alter Database
```sql
ALTER DATABASE database_name CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

## Table Operations

### Create Table
```sql
CREATE TABLE table_name (
    column1 datatype CONSTRAINT,
    column2 datatype CONSTRAINT,
    column3 datatype CONSTRAINT,
    PRIMARY KEY (column1)
);

CREATE TABLE IF NOT EXISTS table_name (...);
CREATE TABLE new_table AS SELECT * FROM existing_table;
CREATE TABLE new_table LIKE existing_table;
```

### Show Tables
```sql
SHOW TABLES;
SHOW TABLES FROM database_name;
SHOW FULL TABLES; -- Shows table types
```

### Describe Table
```sql
DESCRIBE table_name;
DESC table_name;
SHOW COLUMNS FROM table_name;
SHOW CREATE TABLE table_name;
```

### Alter Table
```sql
-- Add column
ALTER TABLE table_name ADD column_name datatype;
ALTER TABLE table_name ADD column_name datatype AFTER existing_column;
ALTER TABLE table_name ADD column_name datatype FIRST;

-- Drop column
ALTER TABLE table_name DROP COLUMN column_name;

-- Modify column
ALTER TABLE table_name MODIFY column_name new_datatype;
ALTER TABLE table_name CHANGE old_name new_name datatype;

-- Rename table
ALTER TABLE table_name RENAME TO new_name;
RENAME TABLE old_name TO new_name;
```

### Drop Table
```sql
DROP TABLE table_name;
DROP TABLE IF EXISTS table_name;
DROP TABLE table1, table2, table3;
```

### Truncate Table
```sql
TRUNCATE TABLE table_name;
```

---

## Data Types

### Numeric Types
```sql
TINYINT     -- Range: -128 to 127 (signed), 0 to 255 (unsigned)
SMALLINT    -- Range: -32768 to 32767
MEDIUMINT   -- Range: -8388608 to 8388607
INT         -- Range: -2147483648 to 2147483647
BIGINT      -- Range: -2^63 to 2^63-1
DECIMAL(M,D) -- Fixed-point number
FLOAT(M,D)  -- Floating-point
DOUBLE(M,D) -- Double precision
BIT(n)      -- Bit field
```

### String Types
```sql
CHAR(n)          -- Fixed-length string (0-255)
VARCHAR(n)       -- Variable-length string (0-65535)
TINYTEXT         -- Max 255 characters
TEXT             -- Max 65,535 characters
MEDIUMTEXT       -- Max 16,777,215 characters
LONGTEXT         -- Max 4,294,967,295 characters
BINARY(n)        -- Fixed-length binary
VARBINARY(n)     -- Variable-length binary
BLOB             -- Binary Large Object (max 65,535 bytes)
ENUM('v1','v2')  -- Enumeration
SET('v1','v2')   -- Set of values
```

### Date & Time Types
```sql
DATE        -- 'YYYY-MM-DD'
TIME        -- 'HH:MM:SS'
DATETIME    -- 'YYYY-MM-DD HH:MM:SS'
TIMESTAMP   -- 'YYYY-MM-DD HH:MM:SS' (auto-updated)
YEAR        -- YYYY
```

### JSON Type
```sql
JSON        -- JSON document
```

---

## CRUD Operations

### INSERT
```sql
-- Single row
INSERT INTO table_name (col1, col2, col3) VALUES (val1, val2, val3);
INSERT INTO table_name VALUES (val1, val2, val3);

-- Multiple rows
INSERT INTO table_name (col1, col2) VALUES 
(val1, val2),
(val3, val4),
(val5, val6);

-- From SELECT
INSERT INTO table1 (col1, col2) SELECT col1, col2 FROM table2;

-- Insert on duplicate key update
INSERT INTO table (id, name) VALUES (1, 'John')
ON DUPLICATE KEY UPDATE name = 'John';

-- Replace
REPLACE INTO table_name (col1, col2) VALUES (val1, val2);
```

### SELECT
```sql
-- Basic select
SELECT column1, column2 FROM table_name;
SELECT * FROM table_name;

-- With conditions
SELECT * FROM table WHERE condition;

-- Distinct values
SELECT DISTINCT column FROM table;
SELECT DISTINCT col1, col2 FROM table;

-- Limit results
SELECT * FROM table LIMIT 10;
SELECT * FROM table LIMIT 10 OFFSET 20;
SELECT * FROM table LIMIT 20, 10;  -- offset, limit
```

### UPDATE
```sql
UPDATE table_name SET column1 = value1, column2 = value2 WHERE condition;
UPDATE table1, table2 SET table1.col = table2.col WHERE table1.id = table2.id;
```

### DELETE
```sql
DELETE FROM table_name WHERE condition;
DELETE t1 FROM t1 JOIN t2 ON t1.id = t2.id WHERE condition;
DELETE FROM table_name;  -- Delete all rows
```

---

## SELECT Queries

### WHERE Clause Operators
```sql
= , != , <>        -- Equal, Not equal
> , < , >= , <=    -- Greater/Less than
BETWEEN a AND b    -- Range
LIKE 'pattern'     -- Pattern matching (% _ )
IN (val1, val2)    -- Multiple values
IS NULL, IS NOT NULL
AND, OR, NOT       -- Logical operators
REGEXP 'pattern'   -- Regular expression
```

### ORDER BY
```sql
ORDER BY column1 ASC, column2 DESC;
ORDER BY FIELD(column, 'value1', 'value2');
ORDER BY RAND();  -- Random order
```

### GROUP BY & HAVING
```sql
SELECT column, COUNT(*) FROM table 
GROUP BY column HAVING COUNT(*) > 1;
```

### Subqueries
```sql
-- Scalar subquery
SELECT * FROM table WHERE col = (SELECT MAX(col) FROM table);

-- Row subquery
SELECT * FROM table WHERE (col1, col2) = (SELECT col1, col2 FROM ...);

-- Correlated subquery
SELECT * FROM t1 WHERE col1 IN (SELECT col1 FROM t2 WHERE t2.id = t1.id);

-- EXISTS
SELECT * FROM t1 WHERE EXISTS (SELECT 1 FROM t2 WHERE t2.id = t1.id);
```

### UNION
```sql
SELECT col1, col2 FROM table1
UNION [ALL]
SELECT col1, col2 FROM table2;
```

---

## Joins

### INNER JOIN
```sql
SELECT * FROM table1 
INNER JOIN table2 ON table1.id = table2.id;

-- Using USING when column names match
SELECT * FROM table1 
INNER JOIN table2 USING (id);
```

### LEFT/RIGHT JOIN
```sql
SELECT * FROM table1 
LEFT JOIN table2 ON table1.id = table2.id;

SELECT * FROM table1 
RIGHT JOIN table2 ON table1.id = table2.id;
```

### CROSS JOIN
```sql
SELECT * FROM table1 CROSS JOIN table2;
SELECT * FROM table1, table2;  -- Implicit cross join
```

### SELF JOIN
```sql
SELECT a.name, b.name FROM employees a
INNER JOIN employees b ON a.manager_id = b.id;
```

### Multiple Joins
```sql
SELECT * FROM table1
INNER JOIN table2 ON table1.id = table2.id
LEFT JOIN table3 ON table2.id = table3.id
INNER JOIN table4 ON table3.id = table4.id;
```

---

## Indexes

### Create Index
```sql
CREATE INDEX index_name ON table_name (column1, column2);
CREATE UNIQUE INDEX index_name ON table_name (column);
CREATE FULLTEXT INDEX index_name ON table_name (column);
CREATE SPATIAL INDEX index_name ON table_name (column);
```

### Add/Drop Index on Existing Table
```sql
ALTER TABLE table_name ADD INDEX index_name (column);
ALTER TABLE table_name ADD UNIQUE index_name (column);
ALTER TABLE table_name DROP INDEX index_name;
```

### Show Indexes
```sql
SHOW INDEX FROM table_name;
SHOW INDEX FROM table_name FROM database_name;
```

### Drop Index
```sql
DROP INDEX index_name ON table_name;
```

### Index Types
```sql
BTREE      -- Default for most engines
HASH       -- Memory/heap tables only
FULLTEXT   -- Full-text search
SPATIAL    -- Spatial data types
```

---

## Constraints

### PRIMARY KEY
```sql
-- On table creation
CREATE TABLE table_name (
    id INT PRIMARY KEY,
    ...
);

-- Composite primary key
CREATE TABLE table_name (
    col1 INT,
    col2 INT,
    PRIMARY KEY (col1, col2)
);

-- Add later
ALTER TABLE table_name ADD PRIMARY KEY (column);
```

### FOREIGN KEY
```sql
CREATE TABLE orders (
    id INT PRIMARY KEY,
    user_id INT,
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

-- Add later
ALTER TABLE orders 
ADD CONSTRAINT fk_user 
FOREIGN KEY (user_id) REFERENCES users(id);
```

### UNIQUE
```sql
CREATE TABLE table_name (
    email VARCHAR(100) UNIQUE
);

ALTER TABLE table_name ADD UNIQUE (column);
ALTER TABLE table_name ADD CONSTRAINT uc_email UNIQUE (email);
```

### CHECK
```sql
CREATE TABLE table_name (
    age INT CHECK (age >= 18)
);

ALTER TABLE table_name ADD CONSTRAINT chk_age CHECK (age >= 18);
```

### NOT NULL & DEFAULT
```sql
CREATE TABLE table_name (
    name VARCHAR(100) NOT NULL,
    status VARCHAR(20) DEFAULT 'active'
);
```

---

## Functions & Operators

### String Functions
```sql
CONCAT(str1, str2, ...)
CONCAT_WS(separator, str1, str2, ...)
LENGTH(str) / CHAR_LENGTH(str)
UPPER(str) / LOWER(str)
TRIM(str) / LTRIM(str) / RTRIM(str)
SUBSTRING(str, start, length)
REPLACE(str, from_str, to_str)
REVERSE(str)
INSTR(str, substr)
LPAD(str, length, padstr) / RPAD(str, length, padstr)
LEFT(str, length) / RIGHT(str, length)
```

### Numeric Functions
```sql
ABS(x), CEIL(x), FLOOR(x), ROUND(x,d)
MOD(x,y), POW(x,y), SQRT(x)
RAND(), GREATEST(a,b,c), LEAST(a,b,c)
```

### Date/Time Functions
```sql
NOW(), CURDATE(), CURTIME()
DATE_ADD(date, INTERVAL value unit)
DATE_SUB(date, INTERVAL value unit)
DATEDIFF(date1, date2)
TIMEDIFF(time1, time2)
DATE_FORMAT(date, format)
EXTRACT(unit FROM date)
YEAR(date), MONTH(date), DAY(date)
HOUR(time), MINUTE(time), SECOND(time)
UNIX_TIMESTAMP(), FROM_UNIXTIME()
```

### Aggregate Functions
```sql
COUNT(*) / COUNT(column) / COUNT(DISTINCT column)
SUM(column) / AVG(column)
MAX(column) / MIN(column)
GROUP_CONCAT(column [ORDER BY ...] [SEPARATOR '...'])
```

### Conditional Functions
```sql
IF(condition, value_if_true, value_if_false)
IFNULL(expr1, expr2)
NULLIF(expr1, expr2)
COALESCE(value1, value2, ...)
CASE 
    WHEN condition1 THEN result1
    WHEN condition2 THEN result2
    ELSE result
END
```

### Window Functions (MySQL 8.0+)
```sql
ROW_NUMBER() OVER (PARTITION BY column ORDER BY column)
RANK() OVER (ORDER BY column)
DENSE_RANK() OVER (ORDER BY column)
NTILE(n) OVER (ORDER BY column)
LAG(column, offset) OVER (ORDER BY column)
LEAD(column, offset) OVER (ORDER BY column)
FIRST_VALUE(column) OVER (ORDER BY column)
LAST_VALUE(column) OVER (ORDER BY column)
SUM/AVG/COUNT(column) OVER (PARTITION BY column)
```

---

## Stored Procedures & Functions

### Stored Procedure
```sql
-- Create procedure
DELIMITER //
CREATE PROCEDURE procedure_name(IN param1 INT, OUT param2 VARCHAR(100))
BEGIN
    -- SQL statements
    SELECT * FROM table WHERE id = param1;
    SET param2 = 'result';
END //
DELIMITER ;

-- Call procedure
CALL procedure_name(1, @output);
SELECT @output;

-- Drop procedure
DROP PROCEDURE IF EXISTS procedure_name;

-- Show procedures
SHOW PROCEDURE STATUS;
SHOW CREATE PROCEDURE procedure_name;
```

### Functions
```sql
DELIMITER //
CREATE FUNCTION function_name(param INT) 
RETURNS INT
DETERMINISTIC  -- or NOT DETERMINISTIC
READS SQL DATA -- or NO SQL, MODIFIES SQL DATA
BEGIN
    DECLARE result INT;
    -- Function logic
    RETURN result;
END //
DELIMITER ;

-- Use function
SELECT function_name(5);

-- Drop function
DROP FUNCTION IF EXISTS function_name;
```

---

## Triggers

### Create Trigger
```sql
DELIMITER //
CREATE TRIGGER trigger_name
{BEFORE | AFTER} {INSERT | UPDATE | DELETE}
ON table_name
FOR EACH ROW
BEGIN
    -- OLD and NEW references
    -- INSERT: NEW only
    -- DELETE: OLD only
    -- UPDATE: OLD and NEW
    INSERT INTO audit_log (action, old_value, new_value)
    VALUES ('UPDATE', OLD.value, NEW.value);
END //
DELIMITER ;
```

### Manage Triggers
```sql
SHOW TRIGGERS;
SHOW CREATE TRIGGER trigger_name;
DROP TRIGGER IF EXISTS trigger_name;
```

---

## Views

### Create View
```sql
CREATE VIEW view_name AS
SELECT col1, col2
FROM table
WHERE condition;

CREATE OR REPLACE VIEW view_name AS SELECT ...;
```

### Manage Views
```sql
SHOW FULL TABLES WHERE table_type = 'VIEW';
SHOW CREATE VIEW view_name;
DROP VIEW IF EXISTS view_name;
ALTER VIEW view_name AS SELECT ...;
```

### Updatable Views
```sql
-- Must meet conditions: no aggregates, DISTINCT, GROUP BY, 
-- UNION, subqueries in SELECT, etc.
CREATE VIEW active_users AS
SELECT id, name, email
FROM users
WHERE status = 'active';

-- Then you can UPDATE, DELETE, INSERT through the view
UPDATE active_users SET email = 'new@email.com' WHERE id = 1;
```

---

## User Management

### Create User
```sql
CREATE USER 'username'@'host' IDENTIFIED BY 'password';
CREATE USER 'username'@'%' IDENTIFIED BY 'password';  -- any host
CREATE USER 'username'@'localhost' IDENTIFIED BY 'password';
```

### Grant Privileges
```sql
-- Specific privileges
GRANT SELECT, INSERT, UPDATE ON database.table TO 'user'@'host';
GRANT ALL PRIVILEGES ON database.* TO 'user'@'host';
GRANT ALL PRIVILEGES ON *.* TO 'user'@'host' WITH GRANT OPTION;

-- Execute stored procedures
GRANT EXECUTE ON PROCEDURE database.proc_name TO 'user'@'host';

-- Show grants
SHOW GRANTS FOR 'user'@'host';
SHOW GRANTS FOR CURRENT_USER();
```

### Revoke Privileges
```sql
REVOKE privilege ON database.table FROM 'user'@'host';
REVOKE ALL PRIVILEGES ON database.* FROM 'user'@'host';
```

### Managing Users
```sql
-- Change password
ALTER USER 'user'@'host' IDENTIFIED BY 'new_password';
SET PASSWORD FOR 'user'@'host' = 'new_password';

-- Drop user
DROP USER 'user'@'host';

-- Rename user
RENAME USER 'old_name'@'host' TO 'new_name'@'host';

-- List users
SELECT User, Host FROM mysql.user;
```

### Roles (MySQL 8.0+)
```sql
CREATE ROLE 'app_developer', 'app_read', 'app_write';
GRANT SELECT ON app.* TO 'app_read';
GRANT INSERT, UPDATE, DELETE ON app.* TO 'app_write';
GRANT ALL ON app.* TO 'app_developer';

GRANT 'app_developer' TO 'user1'@'localhost';
SET DEFAULT ROLE 'app_developer' TO 'user1'@'localhost';
```

---

## Transactions

### Basic Transaction
```sql
START TRANSACTION;
-- or BEGIN;
-- or BEGIN WORK;

-- SQL statements
INSERT INTO accounts VALUES (1, 'Alice', 1000);
UPDATE accounts SET balance = balance - 100 WHERE id = 1;

COMMIT;
-- or ROLLBACK;
```

### Savepoints
```sql
START TRANSACTION;
INSERT INTO table1 VALUES (1);
SAVEPOINT savepoint1;
INSERT INTO table1 VALUES (2);
ROLLBACK TO SAVEPOINT savepoint1;
COMMIT;
```

### Transaction Isolation Levels
```sql
-- View current isolation level
SELECT @@transaction_isolation;
SHOW VARIABLES LIKE 'transaction_isolation';

-- Set isolation level
SET SESSION TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;
SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ;  -- Default
SET SESSION TRANSACTION ISOLATION LEVEL SERIALIZABLE;

-- Global setting
SET GLOBAL TRANSACTION ISOLATION LEVEL READ COMMITTED;
```

### Locking
```sql
-- Table locks
LOCK TABLES table1 READ, table2 WRITE;
UNLOCK TABLES;

-- Row-level locks (InnoDB)
SELECT * FROM table WHERE id = 1 FOR UPDATE;
SELECT * FROM table WHERE id = 1 FOR SHARE;  -- MySQL 8.0+
SELECT * FROM table WHERE id = 1 LOCK IN SHARE MODE;  -- Older versions
```

---

## Backup & Restore

### Using mysqldump
```bash
# Backup single database
mysqldump -u username -p database_name > backup.sql

# Backup all databases
mysqldump -u username -p --all-databases > all_backup.sql

# Backup specific tables
mysqldump -u username -p database_name table1 table2 > tables_backup.sql

# Backup with options
mysqldump -u username -p \
  --single-transaction \
  --routines \
  --triggers \
  --events \
  database_name > backup.sql

# Backup structure only (no data)
mysqldump -u username -p --no-data database_name > structure.sql

# Backup data only
mysqldump -u username -p --no-create-info database_name > data.sql
```

### Restore Database
```bash
# Restore from dump
mysql -u username -p database_name < backup.sql

# Restore all databases
mysql -u username -p < all_backup.sql

# Restore compressed backup
gunzip < backup.sql.gz | mysql -u username -p database_name
```

### Using mysqlpump (MySQL 5.7+)
```bash
# Parallel backup
mysqlpump -u username -p \
  --default-parallelism=4 \
  database_name > backup.sql
```

### Export/Import CSV
```sql
-- Export to CSV
SELECT * INTO OUTFILE '/tmp/data.csv'
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
FROM table_name;

-- Import from CSV
LOAD DATA INFILE '/tmp/data.csv'
INTO TABLE table_name
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;
```

---

## Performance Optimization

### EXPLAIN Queries
```sql
EXPLAIN SELECT * FROM table WHERE condition;
EXPLAIN FORMAT=JSON SELECT * FROM table WHERE condition;
EXPLAIN ANALYZE SELECT * FROM table WHERE condition;  -- MySQL 8.0.18+
```

### Analyze & Optimize
```sql
-- Analyze table (update key distribution)
ANALYZE TABLE table_name;

-- Optimize table (reclaim unused space)
OPTIMIZE TABLE table_name;

-- Check table for errors
CHECK TABLE table_name;

-- Repair table
REPAIR TABLE table_name;
```

### Query Cache (removed in MySQL 8.0)
```sql
-- Older versions only
SHOW VARIABLES LIKE 'query_cache%';
SET GLOBAL query_cache_size = 16777216;
RESET QUERY CACHE;
```

### Performance Schema
```sql
-- Check if enabled
SHOW VARIABLES LIKE 'performance_schema';

-- Query performance
SELECT * FROM performance_schema.events_statements_summary_by_digest
ORDER BY SUM_TIMER_WAIT DESC LIMIT 10;

-- Find full table scans
SELECT * FROM performance_schema.events_statements_summary_by_digest
WHERE SUM_NO_INDEX_USED > 0 OR SUM_NO_GOOD_INDEX_USED > 0;
```

### Server Variables for Performance
```sql
-- View all variables
SHOW VARIABLES;
SHOW VARIABLES LIKE '%buffer%';

-- Important performance variables
SHOW STATUS LIKE 'Innodb_buffer_pool%';
SHOW VARIABLES LIKE 'innodb_buffer_pool_size';
SHOW VARIABLES LIKE 'max_connections';
SHOW VARIABLES LIKE 'slow_query_log';

-- Set variables
SET GLOBAL innodb_buffer_pool_size = 8589934592;  -- 8GB
SET GLOBAL max_connections = 500;
```

### Slow Query Log
```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;  -- Log queries taking > 2 seconds
SET GLOBAL slow_query_log_file = '/var/log/mysql/slow-query.log';

-- Check slow query log status
SHOW VARIABLES LIKE 'slow_query%';
SHOW VARIABLES LIKE 'long_query_time';
```

### Connection Pooling Tips
```sql
SHOW PROCESSLIST;
SHOW FULL PROCESSLIST;
KILL connection_id;
SHOW STATUS LIKE 'Threads_%';
SHOW STATUS LIKE 'Connections';
```

### Common Optimization Practices
```sql
-- Use indexes on WHERE, JOIN, ORDER BY columns
-- Avoid SELECT *
-- Use appropriate data types
-- Use LIMIT for large result sets
-- Denormalize when necessary
-- Use EXPLAIN to analyze queries
-- Partition large tables
-- Regular maintenance (ANALYZE, OPTIMIZE)
```

### Monitor Table Status
```sql
SHOW TABLE STATUS FROM database_name;
SHOW TABLE STATUS LIKE 'table_name';
SELECT * FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'db_name';
```

---

## Common CLI Commands
```bash
# Connect to MySQL
mysql -u username -p
mysql -u username -p -h hostname database_name

# Execute SQL from file
mysql -u username -p database_name < file.sql

# Execute single command
mysql -u username -p -e "SELECT * FROM table" database_name

# Check MySQL version
mysql --version

# Show MySQL status
mysqladmin -u root -p status
mysqladmin -u root -p extended-status

# Secure installation
mysql_secure_installation

# Check system variables without logging in
mysqladmin -u root -p variables
```

---
