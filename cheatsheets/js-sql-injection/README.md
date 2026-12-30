# JavaScript SQL Safety

A defensive adaptation of the secure coding section in the CheatNotes JavaScript SQL injection README.

## Bound values

### Choose the driver’s parameter syntax

Use a fixed SQL string and pass a separate array of values. The examples use different database drivers. Choose the form documented for yours.

```javascript
// MySQL
connection.execute('SELECT id FROM users WHERE username = ?', [username]);

// PostgreSQL
client.query(
  'SELECT * FROM users WHERE email = $1',
  [email]
);

// SQLite
db.get(
  'SELECT * FROM users WHERE id = ?',
  [userId]
);

```

### Limit what comes back

Select only the fields the response needs. Include an authorization check when reading someone’s account. Binding a value protects query structure but does not grant permission to read a record.

## Validate inputs

### Check shape and type

Validate request fields before calling the database. Use the validated values, handle validation errors, and reject missing required fields.

```javascript
// INPUT VALIDATION
const Joi = require('joi');
const schema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30),
  id: Joi.number().integer().positive()
});

```

## Sorting and filtering

### Choose known identifiers

A placeholder usually represents a value. To let a user choose a column, map their selection to a small list defined by the application.

```javascript
// WHITELISTING for dynamic values
const ALLOWED_COLUMNS = ['id', 'username', 'email', 'created_at'];
const sortBy = ALLOWED_COLUMNS.includes(req.query.sort) 
  ? req.query.sort 
  : 'id';

```

### Use structured ORM filters

Pass a validated scalar into a structured filter. Avoid interpolated raw expressions and never accept arbitrary query objects.

```javascript
// ORM SAFE METHODS
User.findAll({
  where: {
    username: username // Automatically parameterized
  }
});
```

## Review checklist

- Bind each value separately, including in stored procedures that build new queries.
- Keep database credentials out of source control.
- Test legitimate names containing punctuation, empty filters, and unexpected sort choices.
- Return generic errors to users and omit sensitive values from logs.
