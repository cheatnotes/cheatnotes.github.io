# Database Hardening · CLI and examples

## Database Hardening commands

Open the examples folder from Starter ZIP in Bash. PostgreSQL 15+ and psql. Connect as the application role in an authorized test database using PGDATABASE. These read-only reviews report effective settings for the current session. Compare with the privileges the application actually needs. Run each example independently. Use practice data only.

Check covers reads and calculations. Change marks writes and exports. Each terminal command starts a new client. Use only databases you are authorized to access.

[Official reference](https://www.postgresql.org/docs/current/functions-info.html) · 30 commands

### Run the examples

**Check** · Review current database privileges. One row identifies the active role and shows two privilege flags. Values depend on the role.

```bash
psql -X -v ON_ERROR_STOP=1 -f scope.sql
```

**Check** · Check application schema permissions. One row per non-system schema with separate usage and creation flags.

```bash
psql -X -v ON_ERROR_STOP=1 -f schemas.sql
```

**Check** · Check the current transport. The row shows local or TCP transport, the encryption flag and the negotiated version when present.

```bash
psql -X -v ON_ERROR_STOP=1 -f session.sql
```

### Connection and output

**Check** · Identify the client separately from the server release.

```bash
psql --version
```

**Check** · Confirm the database, role and connection transport while ignoring local startup customizations.

```bash
psql -X -c '\conninfo'
```

**Check** · Emit only the server version for a compatibility check.

```bash
psql -X -Atc 'SHOW server_version'
```

**Check** · Verify the active database and execution role before continuing.

```bash
psql -X -c 'SELECT current_database(), current_user'
```

**Check** · Inspect name resolution order before using unqualified relation names.

```bash
psql -X -c 'SHOW search_path'
```

**Check** · Check whether the current session imposes an execution limit.

```bash
psql -X -c 'SHOW statement_timeout'
```

**Check** · Check the current transaction mode independently of table privileges.

```bash
psql -X -c 'SHOW transaction_read_only'
```

**Check** · Identify how timestamps with time zones will be rendered.

```bash
psql -X -c 'SHOW TimeZone'
```

**Check** · Check encoding when imported labels do not match expected characters.

```bash
psql -X -c 'SHOW client_encoding'
```

### Effective access

**Check** · Compare the login identity with the active role before interpreting privilege results.

```bash
psql -X -c 'SELECT session_user, current_user'
```

**Check** · Resolve the explicit schema path to schemas that actually exist and are accessible.

```bash
psql -X -c 'SELECT current_schemas(false)'
```

**Check** · Check where an unqualified object would normally be created.

```bash
psql -X -c 'SELECT current_schema()'
```

**Check** · Review the current role’s administrative flags against its documented purpose.

```bash
psql -X -c 'SELECT rolcanlogin, rolcreatedb, rolcreaterole FROM pg_roles WHERE rolname=current_user'
```

**Check** · Check whether the current role has broad authority that can override row policies.

```bash
psql -X -c 'SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname=current_user'
```

**Check** · Check effective creation rights where the public schema exists.

```bash
psql -X -c 'SELECT has_schema_privilege('"'"'public'"'"','"'"'CREATE'"'"')'
```

**Check** · Compare namespace lookup permission with creation permission.

```bash
psql -X -c 'SELECT has_schema_privilege('"'"'public'"'"','"'"'USAGE'"'"')'
```

**Check** · Review effective connectivity to the selected database.

```bash
psql -X -c 'SELECT has_database_privilege(current_database(),'"'"'CONNECT'"'"')'
```

**Check** · Check the session setting. It does not establish that a specific table has a row policy.

```bash
psql -X -c 'SELECT current_setting('"'"'row_security'"'"')'
```

### Session safeguards

**Check** · Check whether the server supports TLS. Use session.sql to confirm the actual connection.

```bash
psql -X -c 'SHOW ssl'
```

**Check** · Observe how long conflicting locks can stall the current session.

```bash
psql -X -c 'SHOW lock_timeout'
```

**Check** · Review how long an inactive transaction can hold locks before the server closes it.

```bash
psql -X -c 'SHOW idle_in_transaction_session_timeout'
```

**Check** · Compare the default for new transactions with the active transaction mode.

```bash
psql -X -c 'SHOW default_transaction_read_only'
```

**Check** · Check the default visibility rules for concurrent transactions.

```bash
psql -X -c 'SHOW default_transaction_isolation'
```

**Check** · Identify the diagnostic threshold visible to this client.

```bash
psql -X -c 'SHOW client_min_messages'
```

**Check** · Confirm how ordinary string literals interpret backslashes. Continue to bind application values.

```bash
psql -X -c 'SHOW standard_conforming_strings'
```

**Check** · Determine whether this connection reaches a standby before interpreting read-only behavior.

```bash
psql -X -c 'SELECT pg_is_in_recovery()'
```

**Check** · Isolate the current backend’s TLS flag without exposing other connection details.

```bash
psql -X -c 'SELECT ssl FROM pg_stat_ssl WHERE pid=pg_backend_pid()'
```

## Query examples

Open the examples folder from Starter ZIP in Bash. PostgreSQL 15+ and psql. Connect as the application role in an authorized test database using PGDATABASE. These read-only reviews report effective settings for the current session. Compare with the privileges the application actually needs. Run each example independently. Use practice data only.

### 1. Review current database privileges

The privilege functions include inherited rights and grants to PUBLIC. Compare database creation rights with temporary object rights. A true value means the permission is available and should be compared with the application requirement.

Save as `scope.sql`

```sql
SELECT current_user AS role_name,
       has_database_privilege(current_database(), 'CREATE') AS can_create,
       has_database_privilege(current_database(), 'TEMP') AS can_temp;
```

**Run**

```bash
psql -X -v ON_ERROR_STOP=1 -f scope.sql
```

> **Expected result** · One row identifies the active role and shows two privilege flags. Values depend on the role.

### 2. Check application schema permissions

USAGE permits looking up objects in a schema. CREATE permits adding new ones. Neither proves access to any particular table. Review each non-system schema independently before proposing a permission change.

Save as `schemas.sql`

```sql
SELECT nspname,
       has_schema_privilege(oid, 'USAGE') AS can_use,
       has_schema_privilege(oid, 'CREATE') AS can_create
FROM pg_namespace
WHERE nspname NOT LIKE 'pg_%' AND nspname <> 'information_schema'
ORDER BY nspname;
```

**Run**

```bash
psql -X -v ON_ERROR_STOP=1 -f schemas.sql
```

> **Expected result** · One row per non-system schema with separate usage and creation flags.

### 3. Check the current transport

Scope the statistics view to the current backend. A local socket does not use network TLS. An encrypted TCP connection still needs client-side verification of the server identity. The query alone cannot confirm that client setting.

Save as `session.sql`

```sql
SELECT CASE WHEN inet_client_addr() IS NULL THEN 'local' ELSE 'TCP' END AS transport,
       ssl, version
FROM pg_stat_ssl
WHERE pid = pg_backend_pid();
```

**Run**

```bash
psql -X -v ON_ERROR_STOP=1 -f session.sql
```

> **Expected result** · The row shows local or TCP transport, the encryption flag and the negotiated version when present.

---

# Database Hardening

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## Security Best Practices

### **Prevention Measures**

**Input Validation:**
```sql
-- Use parameterized queries
-- Example in .NET
SqlCommand cmd = new SqlCommand("SELECT * FROM Users WHERE Username = @user", connection);
cmd.Parameters.AddWithValue("@user", username);

-- Use stored procedures
CREATE PROCEDURE GetUser @Username NVARCHAR(50)
AS
BEGIN
    SELECT * FROM Users WHERE Username = @Username
END
```

**Least Privilege Principle:**
```sql
-- Grant minimal necessary permissions
GRANT SELECT ON Users TO app_user;
REVOKE EXECUTE ON xp_cmdshell FROM public;
DENY ALTER ANY DATABASE TO [public];
```

**Monitoring & Logging:**
```sql
-- Enable auditing
-- MSSQL
ALTER SERVER AUDIT SPECIFICATION AuditSpec 
WITH (STATE = ON);

-- MySQL
SET GLOBAL general_log = 'ON';

-- PostgreSQL
ALTER SYSTEM SET log_statement = 'all';
SELECT pg_reload_conf();

-- Oracle
AUDIT SELECT TABLE, UPDATE TABLE, DELETE TABLE BY ACCESS;
```

### **Hardening Recommendations**

1. **Change default passwords** immediately
2. **Disable unnecessary features** (xp_cmdshell, OLE Automation)
3. **Apply principle of least privilege**
4. **Encrypt sensitive data** at rest and in transit
5. **Keep databases patched** and updated
6. **Use strong authentication** mechanisms
7. **Implement network segmentation**
8. **Regular security audits** and penetration testing
9. **Monitor for unusual activity**
10. **Implement backup and recovery** procedures

---
