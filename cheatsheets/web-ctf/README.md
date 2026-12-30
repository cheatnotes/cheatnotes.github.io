# Web CTF Defense

## Training lab boundaries

Use disposable services, fictional identities, and sample files. Keep the exercise separated from personal accounts and production credentials. Finish each exercise by identifying which application decision needs to change.

## Uploaded files

### Separate storage from execution

Store uploads outside executable application directories. Assign server-generated names and enforce an explicit list of accepted formats. A file accepted for download should not automatically become a page served from the application origin.

### Archive handling

Set limits on expanded size and file count. Reject entries that resolve outside the extraction directory, including unsafe link targets. Extract in an isolated location and publish only validated results.

## Object binding

### Explicit input fields

A profile editor might accept a display name and locale. A role is managed by a separate authorization workflow. Build the update from the fields that the current operation allows.

```python
def profile_fields(form):
    return {key: form[key] for key in ("display_name", "locale")
            if key in form}
```

Check authorization and validate the returned field values before storing them. Keep protected fields outside the update object.

## Deployment review

### Sample applications

Remove example applications from production. Confirm that reverse proxies and upstream applications agree on which paths are public. Restrict internal endpoints independently of the public routing layer.

### Shared caches

Avoid caching personalized pages in a shared cache unless an explicit isolation design exists. A page containing account details should never be served to another account.

## Debrief

| Question | Example answer |
|---|---|
| What boundary mattered? | Public profile edits and staff-managed roles |
| Which control owns it? | Server-side authorization and explicit binding |
| How will the team verify it? | Check that unrelated profile fields stay unchanged |
| What gets cleaned up? | Temporary files, lab accounts, and sample records |
