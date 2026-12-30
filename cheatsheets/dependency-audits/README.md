# Dependency Audits

> [!NOTE]
> Defensive study edition adapted from the supplied material. Examples are excerpts for review.

## 6. Vulnerable and Outdated Components

### Local dependency checks

**Dependency Scanners**

**OWASP Dependency-Check**
```bash
dependency-check --project "MyApp" --scan /path/to/project
dependency-check --project "MyApp" --scan . --format HTML --out report.html
```

**Retire.js** (JavaScript libraries)
```bash
# CLI
retire --path /path/to/project

# Browser extension available for Chrome/Firefox
```

**npm audit** (Node.js)
```bash
npm audit
npm audit fix  # Auto-fix
npm audit --json > audit.json
```

**pip-audit** (Python)
```bash
pip-audit
pip-audit --requirement requirements.txt
```

**Safety** (Python)
```bash
safety check
safety check --file requirements.txt
safety check --json
```

**Snyk** (multi-language)
```bash
snyk test
snyk test --file=package.json
snyk monitor  # Continuous monitoring
```

**Trivy** (containers & dependencies)
```bash
trivy fs /path/to/project
trivy image nginx:latest
trivy repo https://github.com/user/repo
```

## Triage the report

Match each finding to the version in the deployed lockfile. Identify the parent package for transitive dependencies. Record the fixed version and rerun the check after rebuilding.
