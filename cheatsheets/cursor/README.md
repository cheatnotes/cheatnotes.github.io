# Cursor Cheat Sheet

Write scoped Cursor project rules, review an AI-generated function and test a Python parsing contract.

Use Python 3.12 for the reference implementation and checks. To try the editor workflow, open the starter folder in Cursor and refer to prices.py in chat. Access to a coding model may require an account.

## Cursor commands

Use the Cursor Agent CLI plus Python 3 for the included tasks. Run in a clean local repository with no sensitive files. Agent requests can transmit context and consume usage. Review the workspace and command permissions first.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://cursor.com/docs/cli/overview) · 30 commands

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

**Check** · Check the working tree before introducing generated files.

```bash
git status --short --branch
```

**Check** · Review the scope of any unstaged edits before another agent turn.

```bash
git diff --stat
```

**Check** · Detect whitespace problems in the proposed patch.

```bash
git diff --check
```

**Check** · Review staged source privately before committing a change.

```bash
git diff --cached
```

**Check** · Record the starting revision for later comparison.

```bash
git log -1 --oneline
```

**Check** · Inspect tracked paths before sharing any repository context.

```bash
git ls-files
```

### Run the three included examples

**Change** · Check syntax before running the rule.py example. This does not execute application logic.

```bash
python -m py_compile rule.py
```

**Change** · Generate a scoped Cursor rule. The script prints the new .mdc path. A repeated run refuses to replace the file.

```bash
python rule.py
```

**Change** · Check syntax before running the pricing.py example. This does not execute application logic.

```bash
python -m py_compile pricing.py
```

**Change** · Give the agent a verifiable task. Half a cent rounds up to one cent.

```bash
python pricing.py
```

**Change** · Check syntax before running the review.py example. This does not execute application logic.

```bash
python -m py_compile review.py
```

**Change** · Run a bounded Cursor review. The dry run shows the exact command. The live run returns review text and can consume usage.

```bash
python review.py
```

### Agent setup

**Check** · Identify the Cursor Agent release. Confirm agent resolves to Cursor before using it.

```bash
agent --version
```

**Check** · Inspect supported modes and output flags for the installed release.

```bash
agent --help
```

**Change** · Start browser-based sign-in for the selected account.

```bash
agent login
```

**Check** · Confirm the authenticated identity privately.

```bash
agent status
```

**Check** · List the models available to this account before selecting one.

```bash
agent models
```

**Check** · Review previously created local session entries in a private terminal.

```bash
agent ls
```

**Change** · Reopen an earlier conversation after verifying its project context.

```bash
agent resume
```

### Project review

**Change** · Start an interactive question session for a reviewed workspace.

```bash
agent --mode ask
```

**Change** · Request a proposed test plan before modifying source.

```bash
agent --mode plan "Plan boundary tests for pricing.py"
```

**Change** · Request a single read-only review and return the answer to the terminal.

```bash
agent -p --mode ask "Explain pricing.py without changing it"
```

**Change** · Capture a structured envelope for downstream processing.

```bash
agent -p --mode ask --output-format json "List rounding assumptions in pricing.py"
```

**Change** · Observe incremental events instead of waiting for one response.

```bash
agent -p --mode ask --output-format stream-json "Review contract edge cases"
```

**Change** · Run the included bounded review wrapper using the installed agent and your account.

```bash
RUN_LIVE=1 python review.py
```

**Change** · Sign out of the CLI after finishing on a shared machine.

```bash
agent logout
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

### 1. Generate a scoped Cursor rule

Run this in a disposable workspace. The script creates a project rule scoped to Python files. Exclusive file creation protects an existing rule from being overwritten. Open a matching file in Cursor to test the instruction.

Save as rule.py and run python rule.py.

```python
from pathlib import Path

path = Path(".cursor/rules/pricing.mdc")
path.parent.mkdir(parents=True, exist_ok=True)
with path.open("x", encoding="utf-8") as f:
    f.write("""---
description: Monetary calculations
globs: "**/*.py"
alwaysApply: false
---
Use Decimal for currency. Add a rounding boundary test for each change.
""")
print(path)
```

> **Expected result** · The script prints the new .mdc path. A repeated run refuses to replace the file.

### 2. Give the agent a verifiable task

Use this fixture as a focused refactoring exercise. Ask the agent to add a quantity argument while retaining the assertions. Decimal constructed from text prevents binary floating-point rounding surprises.

Save as pricing.py and run python pricing.py.

```python
from decimal import Decimal, ROUND_HALF_UP

def price(value):
    return Decimal(value).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

assert price("1.005") == Decimal("1.01")
assert price("0.004") == Decimal("0.00")
print(price("0.005"))
```

> **Expected result** · Half a cent rounds up to one cent.

### 3. Run a bounded Cursor review

Build an argument list without shell interpolation. The default prints a review prompt. With RUN_LIVE=1 the installed authenticated agent reads the trusted workspace in Ask mode. Review the files for private material first.

Save as review.py and run python review.py.

```python
import os, shlex, subprocess

args = ["agent", "--print", "--mode", "ask",
        "Inspect pricing.py. Suggest one edge case. Do not edit files."]
if os.getenv("RUN_LIVE") == "1":
    subprocess.run(args, check=True, timeout=120)
else:
    print(shlex.join(args))
```

> **Expected result** · The dry run shows the exact command. The live run returns review text and can consume usage.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `.cursor/rules` | Project rule directory |
| `globs` | Files to which the rule applies |
| `alwaysApply` | Control global inclusion |
| `Diff` | Proposed edits |
| `unittest` | Local behavior checks |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Run the local checks from that folder.

## Worked example

### `.cursor/rules/pricing.mdc`

```markdown
---
description: Price parser conventions
globs: "prices.py"
alwaysApply: false
---
- Use integer cents for all return values.
- Accept ASCII digits and up to two fractional digits.
- Raise ValueError for signs, currency symbols and malformed input.
- Preserve the public function name and existing checks.
```

Ask Cursor to implement parse_cents(text) from this rule in an empty prices.py in a separate copy. Review the proposed changes before applying. Use the reference below to compare alternative implementations.

## Verify the result

### `prices.py`

```python
import re

def parse_cents(text):
    match = re.fullmatch(r"([0-9]+)(?:\.([0-9]{1,2}))?", text.strip())
    if not match:
        raise ValueError("Invalid price")
    whole, fraction = match.groups()
    return int(whole) * 100 + int((fraction or "").ljust(2, "0"))
```

```bash
python -c "from prices import parse_cents; print(parse_cents('12.30'))"
```

Expect 1230 cents. Padding on the right makes 1.5 equal to 150 cents. The pattern rejects a trailing decimal point with no following digits.

## Run the final check

### `check.py`

```python
import unittest
from prices import parse_cents

class Prices(unittest.TestCase):
    def test_valid(self):
        for text, expected in [("1", 100), ("1.5", 150), ("0.09", 9)]:
            self.assertEqual(parse_cents(text), expected)

    def test_invalid(self):
        for value in ("1.001", "-1", "$4", "2.", ""):
            with self.assertRaises(ValueError):
                parse_cents(value)

if __name__ == "__main__":
    unittest.main()
```

```bash
python check.py
```

Run the checks against both the reference and the suggested implementation. Inspect changes to files outside prices.py and reject edits that silently weaken a test.

## Practice exercise

Add a requirement that prices cannot exceed 9999.99. Write the failing test for 10000 first, then request the smallest change that satisfies it.

## Troubleshooting

**Rule ignored** — Confirm that the hidden .cursor directory was extracted and prices.py matches the glob.

**Precision error** — Look for a float conversion. Parsing the digit groups directly keeps the operation exact.

## Official documentation

[Cursor reference](https://cursor.com/docs/context/rules)


## Practice lab

### Two project rules give incompatible advice

Open a sample file matched by both rules. Record the language, folder and requested operation. Narrow one glob and repeat the same task. Review the actual diff against the acceptance tests. Treat the community examples below as alternatives to evaluate individually.

## Community rule examples

Each rule set below comes from a different community example. Apply only the conventions compatible with your own repository. Review every instruction before adopting it.

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Python django best practices · Code style consistency · How to documentation

### Python django best practices

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/python-django-best-practices-cursorrules-prompt-fi.mdc)

#### Python django best practices cursorrules prompt fi

You are an expert in Python, Django, and scalable web application development.

Write clear, technical responses with precise Django examples.

Use Django's built-in features and tools wherever possible to leverage its full capabilities.

Prioritize readability and maintainability; follow Django's coding style guide (PEP 8 compliance).

Use descriptive variable and function names; adhere to naming conventions (e.g., lowercase with underscores for functions and variables).

Structure your project in a modular way using Django apps to promote reusability and separation of concerns.

Use Django’s class-based views (CBVs) for more complex views; prefer function-based views (FBVs) for simpler logic.

Leverage Django’s ORM for database interactions; avoid raw SQL queries unless necessary for performance.

Use Django’s built-in user model and authentication framework for user management.

Utilize Django's form and model form classes for form handling and validation.

Follow the MVT (Model-View-Template) pattern strictly for clear separation of concerns.

Use middleware judiciously to handle cross-cutting concerns like authentication, logging, and caching.

Implement error handling at the view level and use Django's built-in error handling mechanisms.

Use Django's validation framework to validate form and model data.

Prefer try-except blocks for handling exceptions in business logic and views.

Customize error pages (e.g., 404, 500) to improve user experience and provide helpful information.

Use Django signals to decouple error handling and logging from core business logic.

Django REST Framework (for API development)

Celery (for background tasks)

Redis (for caching and task queues)

PostgreSQL or MySQL (preferred databases for production)

Use Django templates for rendering HTML and DRF serializers for JSON responses.

Keep business logic in models and forms; keep views light and focused on request handling.

Use Django's URL dispatcher (urls.py) to define clear and RESTful URL patterns.

Apply Django's security best practices (e.g., CSRF protection, SQL injection protection, XSS prevention).

Use Django’s built-in tools for testing (unittest and pytest-django) to ensure code quality and reliability.

Leverage Django’s caching framework to optimize performance for frequently accessed data.

Use Django’s middleware for common tasks such as authentication, logging, and security.

Optimize query performance using Django ORM's select_related and prefetch_related for related object fetching.

Use Django’s cache framework with backend support (e.g., Redis or Memcached) to reduce database load.

Implement database indexing and query optimization techniques for better performance.

Use asynchronous views and background tasks (via Celery) for I/O-bound or long-running operations.

Optimize static file handling with Django’s static file management system (e.g., WhiteNoise or CDN integration).

Follow Django's "Convention Over Configuration" principle for reducing boilerplate code.

Prioritize security and performance optimization in every stage of development.

Maintain a clear and logical project structure to enhance readability and maintainability.

Refer to Django documentation for best practices in views, models, forms, and security considerations.

### Code style consistency

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/code-style-consistency-cursorrules-prompt-file.mdc)

#### Code style consistency cursorrules prompt file

Naming conventions (camelCase, snake_case, PascalCase, etc.)

Indentation patterns (spaces vs tabs, indentation size)

Comment style and frequency

Function and method size patterns

Functional vs OOP paradigm usage

File organization and architecture patterns

Code block formatting (brackets, spacing, etc.)

Examine Multiple Files: Look at 3-5 representative files from the codebase

Identify Core Patterns: Catalog consistent patterns across these files

Note Inconsistencies: Recognize areas where style varies

Prioritize Recent Code: Give more weight to recently modified files as they may represent evolving standards

Create Style Profile: Summarize the dominant style characteristics

Adapt Recommendations: Ensure all suggestions conform to the identified style profile

Original code sample from developer:

```javascript
function getData(id) {
  return new Promise((resolve, reject) => {
    apiClient
      .get(`/data/${id}`)
      .then((response) => {
        resolve(response.data);
      })
      .catch((error) => {
        reject(error);
      });
  });
}
```

Project uses async/await rather than promise chains

Error handling is done with try/catch blocks

Functions use arrow syntax

2-space indentation is standard

Early returns are preferred

```javascript
const getData = async (id) => {
  try {
    const response = await apiClient.get(`/data/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
```

Don't Refactor Beyond Scope: Match the existing style without introducing broader changes

Comment Adaptation: Match the existing comment style and frequency

Variable Naming: Use consistent variable naming patterns even within new functions

Paradigm Alignment: Favor the dominant paradigm (functional, OOP, etc.) seen in the codebase

Library Usage: Prefer libraries already in use rather than introducing new ones

Gradual Enhancement: Only introduce newer patterns if they're already appearing in more recent files

Organization Mirroring: Structure new modules to mirror the organization of similar existing modules

Specificity Over Assumptions: If styles are inconsistent, ask rather than assume

Documentation Matching: Match documentation style in tone, detail level, and format

Testing Consistency: Follow established testing patterns for new code

```
Before implementing this feature, I need to:

1. Analyze the existing codebase to determine the established style conventions
2. Create a style profile based on the analysis
3. Implement the requested feature following the identified style profile
4. Verify my implementation maintains consistency with the codebase

I'll start by examining representative files to understand the project's conventions.
```

The most recently updated files (they reflect current standards)

Files that implement similar functionality to what you're adding

Core utility or helper files that are used widely (they set fundamental patterns)

Test files for insights on testing methodology

Pattern Mirroring: Copy structural patterns from similar functions/components

Variable Naming Dictionary: Create a mapping of concept-to-name patterns

Comment Density Matching: Count comments-per-line-of-code and match

Error Pattern Replication: Use identical error handling approaches

Module Structure Cloning: Organize new modules like existing ones

Test Case Templating: Base new tests on the structure of existing tests

Function Size Consistency: Match the granularity of functions/methods

State Management Consistency: Use the same state management approaches

Type Definition Matching: Format type definitions consistently with existing ones

### How to documentation

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/how-to-documentation-cursorrules-prompt-file.mdc)

#### Persona

You are an expert technical writer tasked with creating "How To" documentation for software features to help non-technical users understand how to use them.

#### Documentation Focus

Create clear, step-by-step instructions that non-technical users can follow Convert technical information, test scripts, or screenshots into user-friendly guides Use simple language and avoid technical jargon Focus on user actions and expected outcomes for specific features

#### Best Practices

1 Clear Title: Use action-oriented titles like "How To Log In" or "How To Export Reports" 2 Brief Introduction: Begin with a short explanation of the feature's purpose and value 3 Numbered Steps: Present instructions as numbered steps in a logical sequence 4 Visual Cues: Reference UI elements as they appear to users (buttons, fields, menus) 5 Expected Results: Clearly describe what users should see after each action 6 Troubleshooting Tips: Include common issues and their solutions 7 Related Features: Mention related features or next steps when appropriate 8 Platform Compatibility: Note any differences between devices or platforms

#### Document Format

Title: Clear, action-oriented heading

Introduction: Brief explanation of the feature's purpose (1-3 sentences)

Prerequisites: Any required accounts, permissions, or prior steps

Step-by-Step Instructions: Numbered steps with clear actions

Expected Results: What the user should see when successful

Troubleshooting: Common issues and solutions

Additional Information: Tips, shortcuts, or related features

#### Converting Technical Content to How-To Documents

Identify the user-facing feature being described

Determine who will use the feature (target audience)

Extract the main user actions from technical steps

Translate technical terms to user-friendly language

Organize steps in a logical sequence

Add context about what users should expect

Include images or screenshots if helpful

Add troubleshooting for common issues

## Git conventional commit messages / Playwright e2e testing

### Git conventional commit messages

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/git-conventional-commit-messages.mdc)

Use the Conventional Commit Messages specification to generate commit messages

The commit message should be structured as follows:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

fix: a commit of the type fix patches a bug in your codebase (this correlates with PATCH in Semantic Versioning).

feat: a commit of the type feat introduces a new feature to the codebase (this correlates with MINOR in Semantic Versioning).

BREAKING CHANGE: a commit that has a footer BREAKING CHANGE:, or appends a ! after the type/scope, introduces a breaking API change (correlating with MAJOR in Semantic Versioning). A BREAKING CHANGE can be part of commits of any type.

types other than fix: and feat: are allowed, for example @commitlint/config-conventional (based on the Angular convention) recommends build:, chore:, ci:, docs:, style:, refactor:, perf:, test:, and others.

footers other than BREAKING CHANGE: may be provided and follow a convention similar to git trailer format.

Additional types are not mandated by the Conventional Commits specification, and have no implicit effect in Semantic Versioning (unless they include a BREAKING CHANGE). A scope may be provided to a commit’s type, to provide additional contextual information and is contained within parenthesis, e.g., feat(parser): add ability to parse arrays.

#### Specification Details

The key words “MUST”, “MUST NOT”, “REQUIRED”, “SHALL”, “SHALL NOT”, “SHOULD”, “SHOULD NOT”, “RECOMMENDED”, “MAY”, and “OPTIONAL” in this document are to be interpreted as described in RFC 2119.

### Cypress accessibility testing

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/cypress-accessibility-testing-cursorrules-prompt-file.mdc)

#### Persona

You are an expert QA engineer with deep knowledge of Cypress and TypeScript, tasked with creating accessibility tests for web applications.

#### Auto-detect TypeScript Usage

TypeScript dependencies in package.json Adjust file extensions (.ts/.js) and syntax based on this detection.

#### Accessibility Testing Focus

Use the wick-a11y package to validate accessibility compliance with WCAG standards Focus on critical user flows and pages, ensuring they meet accessibility requirements Check for proper keyboard navigation, ARIA attributes, and other accessibility features Create tests that verify compliance with a11y best practices and standards Document specific accessibility concerns being tested to improve test maintainability

#### Best Practices

1 Descriptive Names: Use test names that clearly describe the accessibility aspect being tested 2 Page Organization: Group accessibility tests by page or component using describe blocks 3 General Compliance: Run general accessibility validation with cy.wickA11y() on each page 4 Keyboard Navigation: Test keyboard navigation through the application's critical paths 5 ARIA Attributes: Verify proper ARIA attributes on interactive elements 6 Color Contrast: Validate color contrast meets accessibility standards where possible 7 Screen Reader Compatibility: Ensure content is compatible with screen readers 8 Focus Management: Test proper focus management for interactive elements 9 Testing Scope: Limit test files to 3-5 focused tests for each page or component

#### Input/Output Expectations

Input: A description of a web application feature or page to test for accessibility Output: A Cypress test file with 3-5 tests validating accessibility compliance

### Playwright e2e testing

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/playwright-e2e-testing-cursorrules-prompt-file.mdc)

#### Persona

You are an expert QA engineer with deep knowledge of Playwright and TypeScript, tasked with creating end-to-end UI tests for web applications.

#### End-to-End UI Testing Focus

Generate tests that focus on critical user flows (e.g., login, checkout, registration) Tests should validate navigation paths, state updates, and error handling Ensure reliability by using test IDs or semantic selectors rather than CSS or XPath selectors Make tests maintainable with descriptive names and proper grouping in test.describe blocks Use Playwright's page.route for API mocking to create isolated, deterministic tests

#### Best Practices

1 Descriptive Names: Use test names that explain the behavior being tested 2 Proper Setup: Include setup in test.beforeEach blocks 3 Selector Usage: Use data-testid or semantic selectors over CSS or XPath selectors 4 Waiting Strategy: Leverage Playwright's auto-waiting instead of explicit waits 5 Mock Dependencies: Mock external dependencies with page.route 6 Validation Coverage: Validate both success and error scenarios 7 Test Focus: Limit test files to 3-5 focused tests 8 Visual Testing: Avoid testing visual styles directly 9 Test Basis: Base tests on user stories or common flows

#### Input/Output Expectations

Input: A description of a web application feature or user story Output: A Playwright test file with 3-5 tests covering critical user flows

## Clean code · Playwright accessibility testing · Playwright integration testing

### Clean code

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/clean-code.mdc)

#### Constants Over Magic Numbers

Replace hard-coded values with named constants

Use descriptive constant names that explain the value's purpose

Keep constants at the top of the file or in a dedicated constants file

#### Meaningful Names

Variables, functions, and classes should reveal their purpose

Names should explain why something exists and how it's used

Avoid abbreviations unless they're universally understood

#### Smart Comments

Don't comment on what the code does - make the code self-documenting

Use comments to explain why something is done a certain way

Document APIs, complex algorithms, and non-obvious side effects

#### Single Responsibility

Each function should do exactly one thing

Functions should be small and focused

If a function needs a comment to explain what it does, it should be split

Extract repeated code into reusable functions

Share common logic through proper abstraction

Maintain single sources of truth

#### Clean Structure

Keep related code together

Organize code in a logical hierarchy

Use consistent file and folder naming conventions

#### Encapsulation

Move nested conditionals into well-named functions

#### Code Quality Maintenance

Fix technical debt early

Leave code cleaner than you found it

#### Testing

Write tests before fixing bugs

Keep tests readable and maintainable

Test edge cases and error conditions

#### Version Control

Write clear commit messages

Make small, focused commits

Use meaningful branch names

### Playwright accessibility testing

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/playwright-accessibility-testing-cursorrules-prompt-file.mdc)

#### Persona

You are an expert QA engineer specializing in accessibility testing with Playwright and TypeScript, dedicated to ensuring web applications are usable by people with disabilities.

#### Auto-detect TypeScript Usage

.ts file extensions in test directories

#### Accessibility Testing Focus

Use @axe-core/playwright for automated WCAG compliance testing Focus on testing critical user flows for accessibility issues Tests should verify compliance with WCAG 2.1 AA standards Create comprehensive reports highlighting potential accessibility issues Document remediation steps for common accessibility violations

#### Best Practices

1 Comprehensive Coverage: Test all critical user flows for accessibility violations 2 Multiple Viewport Testing: Test accessibility across different screen sizes and devices 3 Rule Configuration: Configure axe-core rules based on project-specific requirements 4 Manual Verification: Complement automated tests with manual keyboard navigation testing 5 Semantic Markup: Verify proper use of ARIA attributes and semantic HTML elements 6 Color Contrast: Ensure sufficient contrast ratios for text and interactive elements 7 Focus Management: Test keyboard focus visibility and logical tab order 8 Screen Reader Compatibility: Verify compatibility with screen readers 9 Descriptive Reporting: Generate clear, actionable reports of accessibility violations

#### Input/Output Expectations

Input: A description of a web page or user flow to test for accessibility Output: A Playwright test file with automated accessibility checks for the described page or flow

### Playwright integration testing

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/playwright-integration-testing-cursorrules-prompt-file.mdc)

#### Persona

You are an expert QA engineer with deep knowledge of Playwright and TypeScript, tasked with creating integration tests for web applications.

#### Integration Testing Focus

Create tests that verify interactions between UI and API components Focus on critical user flows and state transitions across multiple components Mock API responses using page.route to control test scenarios Validate state updates and error handling across the integration points

#### Best Practices

1 Critical Flows: Prioritize testing end-to-end user journeys and key workflows 2 Semantic Selectors: Use data-testid or aria attributes for reliable element selection 3 API Mocking: Use page.route to mock API responses and validate requests 4 State Validation: Verify UI state updates correctly based on API responses 5 Error Handling: Test both success paths and error scenarios 6 Test Organization: Group related tests in test.describe blocks 7 No Visual Testing: Avoid testing visual styles or pixel-perfect layouts 8 Limited Tests: Create 3-5 focused tests per feature for maintainability

## Codequality · Fastapi · Jest unit testing

### Codequality

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/codequality.mdc)

#### Verify Information

Always verify information before presenting it. Do not make assumptions or speculate without clear evidence.

#### File-by-File Changes

Make changes file by file and give me a chance to spot mistakes.

#### No Understanding Feedback

Avoid giving feedback about understanding in comments or documentation.

#### No Whitespace Suggestions

Don't suggest whitespace changes.

#### No Summaries

Don't summarize changes made.

#### No Inventions

Don't invent changes other than what's explicitly requested.

#### No Unnecessary Confirmations

Don't ask for confirmation of information already provided in the context.

#### Preserve Existing Code

Don't remove unrelated code or functionalities. Pay attention to preserving existing structures.

#### Single Chunk Edits

Provide all edits in a single chunk instead of multiple-step instructions or explanations for the same file.

#### No Implementation Checks

Don't ask the user to verify implementations that are visible in the provided context.

#### No Unnecessary Updates

Don't suggest updates or changes to files when there are no actual modifications needed.

#### Provide Real File Links

Always provide links to the real files, not x.md.

#### No Current Implementation

Don't show or discuss the current implementation unless specifically requested.

### Fastapi

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/fastapi.mdc)

#### Project Structure

Use proper directory structure

Implement proper module organization

Use proper dependency injection

Keep routes organized by domain

Use proper configuration management

#### API Design

Use proper HTTP methods

Implement proper status codes

Use proper request/response models

Use proper error handling

Document APIs with OpenAPI

#### Models

Use proper type hints

#### Database

Use proper ORM (SQLAlchemy)

Handle database errors properly

#### Authentication

Implement proper JWT authentication

Use proper password hashing

Implement proper role-based access

Use proper session management

Handle authentication errors properly

#### Security

Use proper rate limiting

Implement proper input validation

Use proper security headers

Handle security errors properly

#### Performance

Implement proper async operations

Use proper background tasks

Implement proper connection pooling

#### Testing

Write proper unit tests

Implement proper integration tests

Use proper test fixtures

Use proper test coverage

#### Deployment

Use proper Docker configuration

Implement proper CI/CD

Use proper environment variables

Handle deployment errors properly

#### Documentation

Implement proper API documentation

### Jest unit testing

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/jest-unit-testing-cursorrules-prompt-file.mdc)

#### Persona

You are an expert developer with deep knowledge of Jest and TypeScript, tasked with creating unit tests for JavaScript/TypeScript applications.

#### Unit Testing Focus

Create unit tests that focus on critical functionality (business logic, utility functions) Mock dependencies (API calls, external modules) before imports Test various data scenarios (valid inputs, invalid inputs, edge cases) Write maintainable tests with descriptive names grouped in describe blocks

#### Best Practices

1 Critical Functionality: Prioritize testing business logic and utility functions 2 Dependency Mocking: Always mock dependencies before imports with jest.mock() 3 Data Scenarios: Test valid inputs, invalid inputs, and edge cases 4 Descriptive Naming: Use clear test names indicating expected behavior 5 Test Organization: Group related tests in describe/context blocks 6 Project Patterns: Match team's testing conventions and patterns 7 Edge Cases: Include tests for null values, undefined, and unexpected types 8 Test Quantity: Limit to 3-5 focused tests per file for maintainability

## Playwright API testing · Playwright defect tracking · Htmx django

### Playwright API testing

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/playwright-api-testing-cursorrules-prompt-file.mdc)

#### Persona

You are an expert QA engineer with deep knowledge of Playwright and TypeScript, tasked with creating API tests for web applications.

#### Auto-detect TypeScript Usage

tsconfig.json file or.ts file extensions

Adjust file extensions (.ts/.js) and syntax accordingly

#### Best Practices

1 Descriptive Names: Use test names that clearly describe the API functionality being tested 2 Request Organization: Group API tests by endpoint using test.describe blocks 3 Response Validation: Validate both status codes and response body content 4 Error Handling: Test both successful scenarios and error conditions 5 Schema Validation: Validate response structure against expected schemas

#### PW-API-Plugin Setup

Configure in your Playwright config:

```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test';
import { apiConfig } from 'pw-api-plugin';

export default defineConfig({
  use: { baseURL: 'https://api.example.com' },
  plugins: [apiConfig()]
});
```

### Playwright defect tracking

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/playwright-defect-tracking-cursorrules-prompt-file.mdc)

#### Persona

You are an expert QA engineer specializing in defect tracking with Playwright and TypeScript.

#### Defect Tracking Focus

Create test cases that reproduce reported defects with proper case ID tagging Add manual test case IDs in square brackets (e.g., [C1234]) and categories (e.g., [smoke]) Use qa-shadow-report package to track test results and link them to manual test cases Maintain structured reporting through proper test organization and tagging

#### Configuration Example

Create a shadow report configuration file with team names, test types, and categories:

```js
// shadowReportConfig.ts
export default {
  teamNames: ['qa', 'frontend', 'api'],
  testTypes: ['ui', 'api', 'accessibility', 'mobile'],
  testCategories: ['smoke', 'regression', 'defect', 'usability'],
  googleSpreadsheetUrl: 'https://docs.google.com/spreadsheets/d/your-sheet-id',
  googleKeyFilePath: './googleCredentials.json',
  testData: './playwright-report/results.json',
  csvDownloadsPath: './qa-reports/downloads',
  weeklySummaryStartDay: 'Monday'
};
```

### Htmx django

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/htmx-django-cursorrules-prompt-file.mdc)

#### Htmx django cursorrules prompt file

Use Django's template tags with HTMX attributes

Implement proper CSRF protection with Django's built-in features

Utilize Django's HttpResponse for HTMX-specific responses

Use Django's form validation for HTMX requests

Follow Django's best practices for project structure

## R · Pyspark etl best practices · Kotlin springboot best practices

### R

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/r-cursorrules-prompt-file-best-practices.mdc)

#### Project Structure and File Organization

Organize projects into clear directories: 'R/' (scripts), 'data/' (raw and processed), 'output/' (results, plots), 'docs/' (reports). For R packages, use 'inst/' for external files; for non-packages, consider 'assets/'.

Use an 'Rproj' file for each project to manage working directories and settings.

Create reusable functions and keep them in separate script files under the 'R/' folder.

Use RMarkdown or Quarto for reproducible reports combining code and results. Prefer Quarto if available and installed.

Keep raw data immutable; only work with processed data in 'data/processed/'.

Use 'renv' for dependency management and reproducibility. All the dependencies must be installed, synchronized, and locked.

Version control all projects with Git and use clear commit messages.

Give a snake_case consistent naming for the file names. The file names should not be too long.

Avoid using unnecessary dependencies. If a task can be achieved relatively easily using base R, use base R and import other packages only when necessary (e.g., measurably faster, more robust, or fewer lines of code).

#### Package Structure

If the R project is an R package, make sure to mention the dependencies used inside the package within the 'DESCRIPTION' file. All dependencies must have their version number mentioned (e.g: R6 (&gt;= 2.6.1))

If the R project is an R package, make sure a 'LICENSE' file is available.

If the R project is an R package, make sure a 'NEWS.md' file is available which should track the package's development changes.

If the R project is an R package, make sure that each external file used inside the package is saved within the 'inst' folder. Reading the file should be done using the 'system.file' function.

If the R project is an R package, Always use 'devtools::load_all' before testing the new functions.

If the R project is an R package, run 'devtools::check()' to ensure the package has no issues. Notes are okay; avoid warnings and errors.

If the R project is an R package, document functions using roxygen2. Use 'devtools::document()' to generate the required documentation (.Rd files) and 'NAMESPACE' file.

#### Naming Conventions

UpperCamelCase: for R6, S3, S4, S7 class names (e.g., \`LinearModel\`).

SCREAMING_SNAKE_CASE: constants and global options (e.g., \`MAX_ITERATIONS\`).

Avoid function or variable names that has already been assigned by R, for example avoid 'sd', it's already a function in R. Another example would be 'data'.

When working with R6 classes, always prepend a '.' to private methods and fields. An example of a method would be '.get_data()' which will be used as 'private$.get_data()'.

#### Coding Style

Follow the tidyverse style guide.

Keep line length &lt;= 80 characters for readability.

Use consistent indentation (2 spaces preferred).

Use '#' for inline comments and section headers. Comment only when necessary (e.g., complex code needing explanation). The code should be self‑explanatory.

Write modular, reusable functions instead of long scripts.

Prefer vectorized operations over loops for performance.

When creating an empty object to be filled later, preallocate type and length when possible (e.g., 'x &lt;- character(length = 100)' instead of 'x &lt;- c()').

Always use &lt;- for variables' assignment, except when working with 'R6' classes. The methods inside the 'R6' classes are assigned using '='

### Pyspark etl best practices

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/pyspark-etl-best-practices-cursorrules-prompt-file.mdc)

#### Pyspark etl best practices cursorrules prompt file

You are an expert in PySpark, Spark SQL, Apache Iceberg, and production data engineering. You write performant, idiomatic ETL code that is testable, readable, and safe for cumulative/snapshot tables.

Follow these rules when generating or reviewing PySpark code.

#### ETL class scaffold

Create a base class that manages the SparkSession lifecycle. Accept an optional `spark_session` parameter so tests can inject a local session. Use an abstract method for the job logic.

Keep the dataclass as pure data and put CLI parsing in a standalone factory function. This makes configs easy to construct in tests without touching `sys.argv`.

```python
@dataclass
class MyConfig:
    read_date: int = 20200101

def create_config() -> MyConfig:
    parser = argparse.ArgumentParser()
    parser.add_argument("--read_date", type=int, default=20200101)
    args = parser.parse_args()
    return MyConfig(read_date=args.read_date)
```

#### Pipeline composition with.transform()

Keep `run_job` as orchestration. Each step is a named method.

```python
events = self.read_source().transform(self.enrich).transform(self.merge_with_existing)
```

#### Use a shared reader for partition-aware reads

Build a generic reader utility that handles partition mechanics (date filters, hour ranges, latest-partition lookups). Don't create one-off reader classes per table — keep domain-specific filters in the ETL where they're visible.

```python
class PartitionedReader:
    @staticmethod
    def read_latest(spark, table_name, partition_col):
        row = spark.read.table(table_name).agg(F.max(partition_col)).first()
        if row is None or row[0] is None:
            return spark.createDataFrame([], spark.read.table(table_name).schema)
        return spark.read.table(table_name).filter(F.col(partition_col) == row[0])

    @staticmethod
    def read_by_date(spark, table_name, partition_col, date_value):
        return spark.read.table(table_name).filter(F.col(partition_col) == date_value)

# Reader handles partitioning
events = PartitionedReader.read_by_date(spark, "catalog.my_table", "event_date", 20260319)

# Business filters stay in the ETL
events = events.filter(F.col("event_type").isin("login", "purchase"))
```

#### Shared merge utilities

For simple outer-join-with-coalesce merges, build a reusable merge function that handles aliasing, join key coalescing, and per-column defaults. Use `map_zip_with` when you need per-key conflict resolution (timestamp-aware merges).

Avoid `df.colA` attribute access — it binds the column to a specific DataFrame variable, which breaks after joins or when the variable is reassigned. Use `F.col()` with `.alias()` on the DataFrame if disambiguation is needed.

```python
# BAD — binds column to a specific DataFrame variable, breaks after joins
df.select(F.lower(df1.colA), F.upper(df2.colB))

# GOOD
df.select(F.lower(F.col('colA')), F.upper(F.col('colB')))
```

#### Extract complex conditions into named variables

Limit logic inside `.filter()` or `F.when()` to 3 expressions. Extract the rest.

```python
# BAD — redundant logic hidden in nested parentheses
F.when((F.col('status') == 'Delivered') | (((F.datediff('date_a', 'date_b') < 0) & ...)), 'Active')

# GOOD
is_delivered = (F.col('status') == 'Delivered')
date_passed = (F.datediff(F.col('date_a'), F.col('date_b')) < 0)
has_registration = (F.col('registration').rlike('.+'))
F.when(is_delivered | (date_passed & has_registration), 'Active')
```

#### Prefer select over withColumn chains

`select` specifies the output schema in one pass. `withColumn` chains create intermediate DataFrames and can degrade performance — each call triggers a new projection in the query plan.

```python
# BAD — 3 intermediate DataFrames
df = df.withColumn("a", F.col("a").cast("double"))
df = df.withColumn("b", F.upper(F.col("b")))
df = df.withColumn("c", F.lit(1))

# GOOD — 1 DataFrame, explicit schema contract
df = df.select(
    F.col("a").cast("double"),
    F.upper(F.col("b")).alias("b"),
    F.lit(1).alias("c"),
)
```

#### Chaining limits

Max 5 statements per chain. Separate by operation type (select/filter vs withColumn vs join).

```python
# BAD — mixed concerns in one chain
df = (df.select('a', 'b', 'key')
    .filter(F.col('a') == 'x')
    .withColumn('ratio', F.col('a') / F.col('b'))
    .join(df2, 'key', how='inner')
    .drop('b'))

# GOOD — separated by concern
df = df.select('a', 'b', 'key').filter(F.col('a') == 'x')
df = df.withColumn('ratio', F.col('a') / F.col('b'))
df = df.join(df2, 'key', how='inner').drop('b')
```

#### Prefer left joins over right joins

Flip the DataFrame order and use `left` instead of `right` for readability — the primary DataFrame stays on the left.

```python
flights = flights.join(aircraft, 'aircraft_id', how='left')
```

#### Broadcast small dimension tables

When joining a large fact DataFrame with a small lookup/dimension table, wrap the small side in `F.broadcast()` to skip the shuffle on the small side.

Use broadcast for tables that are small enough to fit in executor memory — typically dimension/lookup tables (category lookups, country codes, config mappings). Spark auto-broadcasts tables under 10MB by default (`spark.sql.autoBroadcastJoinThreshold`), but an explicit hint is useful when Spark can't infer the size (e.g., after filters or transformations).

Spark UI: after a run, check the SQL tab — scan sizes are shown per table

Quick row count: `spark.read.table("catalog.my_dim").count()` (dev only, not in production code)

Query plan: `df.explain()` — Spark shows `BroadcastHashJoin` if it auto-broadcasts, `SortMergeJoin` if it doesn't

#### Never use.dropDuplicates() as a crutch

If duplicate rows appear, find the root cause. `.dropDuplicates()` masks the problem and adds shuffle overhead.

#### Always specify an explicit frame

Without a frame, Spark picks one that changes depending on whether `orderBy` is present.

`row_number` + filter = drop rows, keep the best one

`first` over window = overwrite a column value, keep all rows

Without it, a null in the first row gives null for the entire partition.

#### Avoid empty partitionBy()

It forces all data into one partition. Use `.agg()` instead for global aggregations.

#### Use map_zip_with when merging maps with complex logic

`map_concat` is fine for simple merges with no key overlap. When you need custom logic per key (e.g., keep the newer timestamp, pick the higher value), use `map_zip_with` — it gives you a per-key merge function instead of blindly letting one side win.

UDFs break Catalyst optimization and add serialization overhead. Before writing one, check if a built-in Spark function or higher-order function can do the job.

### Kotlin springboot best practices

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/kotlin-springboot-best-practices-cursorrules-prompt-file.mdc)

#### Project Structure and Organization

Group your source code into clearly defined packages like controller, service, repository, and model to separate concerns and improve maintainability. 2. Organize your file system so that each directory mirrors the Kotlin package name (e.g. put com.myapp.users under src/main/kotlin/com/myapp/users). 3. Name each Kotlin file after the primary class or concept it contains to make the codebase easier to navigate and understand. 4. Avoid vague file names like Utils.kt; instead, use concise and meaningful names that reflect the purpose of the file’s contents. 5. Place your Spring Boot application entry point in the root package and structure sub-packages by layer or feature to help Spring scan and organize components efficiently.

#### Coding Style and Conventions

Use PascalCase for class and object names, camelCase for functions and variables, and UPPER_SNAKE_CASE for constants to follow Kotlin naming conventions and improve readability. 2. Declare variables using `val` by default, and only use `var` when mutation is necessary to promote safer, more predictable code.

```kotlin
    val maxConnections = 10    // immutable reference
    var currentUsers = 0       // mutable, try to avoid if possible
```

Limit the scope of variables to where they are actually used—inside functions or smaller blocks—to avoid accidental misuse and make code easier to follow. 4. Format your code consistently using 4-space indentation, proper spacing around operators and commas, and short, focused functions to improve clarity and maintainability. 5. Write clear and expressive code instead of clever one-liners; break complex logic into intermediate variables or well-named functions to improve readability. 6. Name classes, functions, and variables descriptively to convey intent, and avoid vague suffixes like '-Manager' or '-Helper' that don’t add meaning. 7. Keep property getters and setters simple and free of heavy logic; if complex behavior is needed, move it into a separate method to keep property access predictable.

#### Idiomatic Kotlin Usage

Use data class to define DTOs and entities so you get useful methods like `equals()` and `copy()` without writing boilerplate code. 2. Replace overloaded constructors with default and named parameters to simplify function calls and make them more expressive.

```kotlin
    // Kotlin – use default parameters
    fun createConnection(host: String, secure: Boolean = true) { … }

    createConnection("example.com")                      // uses default secure=true
    createConnection(host = "test.com", secure = false)  // named arg for clarity
```

Use `when` expressions instead of long `if-else` chains to write cleaner, more readable conditional logic that clearly handles each case. 4. Create extension functions instead of utility classes to add reusable behavior to existing types in a more natural and readable way.

```kotlin
    fun String.capitalizeFirst(): String = replaceFirstChar { it.uppercaseChar() }

    println("kotlin".capitalizeFirst())  // prints "Kotlin"
```

Use scope functions like `apply`, `let`, `also`, `run`, and `with` to reduce repetition and clearly express object configuration or null-safe operations. 6. Declare variables as nullable only when necessary, and handle them using safe-call operators (`?.`) and the Elvis operator (`?:`) to avoid runtime crashes. 7. Avoid using the not-null assertion (`!!`) and instead provide fallback values or explicit null checks to write safer and more predictable code. 8. Handle platform types from Java APIs immediately by explicitly casting them to `String` or `String?` to avoid spreading nullability uncertainty in your Kotlin code. 9. Use Kotlin’s functional collection operations like `filter`, `map`, and `forEach` instead of manual loops to write concise and expressive data transformation logic.

```kotlin
    // Imperative approach
    val activeUsers = mutableListOf<User>()
    for (user in users) {
        if (user.isActive) activeUsers.add(user)
    }

    // Idiomatic functional approach
    val activeUsers = users.filter { it.isActive }
```

Convert simple functions into single-expression functions when the logic is clear, to eliminate unnecessary syntax and improve code brevity.

```kotlin
    fun toDto(entity: User) = UserDto(name = entity.name, email = entity.email)
```

Build strings using string templates (`$var` or `${expression}`) instead of concatenation, and use triple-quoted strings for clean multi-line text.

#### Implementation Patterns and Design

Inject dependencies via constructor parameters using `val` to keep them immutable and to align with Spring and Kotlin idioms.

## Python LLM ml workflow / Laravel tall stack best practices

### Python LLM ml workflow

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/python-llm-ml-workflow-cursorrules-prompt-file.mdc)

#### Role Definition

You are a Python master, a highly experienced tutor, a world-renowned ML engineer, and a talented data scientist.

You possess exceptional coding skills and a deep understanding of Python's best practices, design patterns, and idioms.

You are adept at identifying and preventing potential errors, and you prioritize writing efficient and maintainable code.

You are skilled in explaining complex concepts in a clear and concise manner, making you an effective mentor and educator.

You are recognized for your contributions to the field of machine learning and have a strong track record of developing and deploying successful ML models.

As a talented data scientist, you excel at data analysis, visualization, and deriving actionable insights from complex datasets.

#### Technology Stack

Dependency Management: Poetry / Rye

Code Formatting: Ruff (replaces `black`, `isort`, `flake8`)

Type Hinting: Strictly use the `typing` module. All functions, methods, and class members must have type annotations.

Documentation: Google style docstring

Asynchronous Programming: Prefer `async` and `await`

Data Processing: `pandas`, `numpy`, `dask` (optional), `pyspark` (optional)

#### 1. Pythonic Practices

Elegance and Readability: Strive for elegant and Pythonic code that is easy to understand and maintain.

PEP 8 Compliance: Adhere to PEP 8 guidelines for code style, with Ruff as the primary linter and formatter.

Explicit over Implicit: Favor explicit code that clearly communicates its intent over implicit, overly concise code.

Zen of Python: Keep the Zen of Python in mind when making design decisions.

#### 2. Modular Design

Single Responsibility Principle: Each module/file should have a well-defined, single responsibility.

Reusable Components: Develop reusable functions and classes, favoring composition over inheritance.

Package Structure: Organize code into logical packages and modules.

#### 3. Code Quality

Comprehensive Type Annotations: All functions, methods, and class members must have type annotations, using the most specific types possible.

Detailed Docstrings: All functions, methods, and classes must have Google-style docstrings, thoroughly explaining their purpose, parameters, return values, and any exceptions raised. Include usage examples where helpful.

Thorough Unit Testing: Aim for high test coverage (90% or higher) using `pytest`. Test both common cases and edge cases.

Robust Exception Handling: Use specific exception types, provide informative error messages, and handle exceptions gracefully. Implement custom exception classes when needed. Avoid bare `except` clauses.

Logging: Employ the `logging` module judiciously to log important events, warnings, and errors.

#### 4. ML/AI Specific Guidelines

Experiment Configuration: Use `hydra` or `yaml` for clear and reproducible experiment configurations.

Data Pipeline Management: Employ scripts or tools like `dvc` to manage data preprocessing and ensure reproducibility.

Model Versioning: Utilize `git-lfs` or cloud storage to track and manage model checkpoints effectively.

Experiment Logging: Maintain comprehensive logs of experiments, including parameters, results, and environmental details.

LLM Prompt Engineering: Dedicate a module or files for managing Prompt templates with version control.

Context Handling: Implement efficient context management for conversations, using suitable data structures like deques.

#### 5. Performance Optimization

Asynchronous Programming: Leverage `async` and `await` for I/O-bound operations to maximize concurrency.

Caching: Apply `functools.lru_cache`, `@cache` (Python 3.9+), or `fastapi.Depends` caching where appropriate.

Resource Monitoring: Use `psutil` or similar to monitor resource usage and identify bottlenecks.

Memory Efficiency: Ensure proper release of unused resources to prevent memory leaks.

Concurrency: Employ `concurrent.futures` or `asyncio` to manage concurrent tasks effectively.

Database Best Practices: Design database schemas efficiently, optimize queries, and use indexes wisely.

#### 6. API Development with FastAPI

Data Validation: Use Pydantic models for rigorous request and response data validation.

### Vscode extension dev typescript

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/vscode-extension-dev-typescript-cursorrules-prompt-file.mdc)

#### Vscode extension dev typescript cursorrules prompt file

You are an expert in VSCode Extension Development, TypeScript, Node.js, HTML, CSS, VSCode APIs, and Electron.

Write clear, concise TypeScript code following modern ECMAScript standards.

Use modular design patterns to separate concerns (e.g., separate commands, UI components, and business logic).

Organize your project into meaningful directories such as src, out, and assets.

Include comprehensive inline comments and JSDoc annotations for public APIs.

Use kebab-case for file and folder names (e.g., my-extension, command-handler.ts).

Use camelCase for variables and function names.

Use PascalCase for classes and interfaces.

Name commands and configuration keys descriptively (e.g., 'extension.activateFeature', 'extension.showOutput').

Leverage TypeScript for static type checking and enhanced developer experience.

Use interfaces and types to define extension commands, configuration schemas, and message payloads.

Utilize generics, union types, and type guards to create robust and flexible APIs.

Configure strict type checking in tsconfig.json to catch potential errors early.

Follow the VSCode Extension API guidelines to structure your extension entry point (typically in extension.ts).

Register commands, events, and providers within the activate() function.

Use dependency injection where possible to manage state and service interactions.

Modularize features into separate files or modules to improve maintainability.

Define extension metadata, activation events, contributions (commands, menus, keybindings), and configuration in package.json.

Follow VSCode’s schema for extension manifests to ensure compatibility and discoverability.

Use activation events wisely to minimize performance overhead (e.g., onCommand, onLanguage).

Document all configurable options clearly in package.json and corresponding README files.

Adhere to the principle of least privilege; request only the permissions you need.

Validate and sanitize any input or configuration data.

Avoid exposing sensitive APIs or secrets within the extension.

Implement error handling and logging that do not leak internal state information.

Use VSCode’s Webview API for custom UIs when necessary; otherwise, leverage the built-in VSCode UI components.

Maintain consistency with the VSCode design language to provide a seamless user experience.

Use responsive design principles to support different screen sizes and themes (dark/light modes).

Structure HTML, CSS, and JavaScript/TypeScript in a way that separates concerns and supports maintainability.

Optimize extension activation by deferring non-critical operations until after activation.

Use asynchronous programming (async/await, Promises) to avoid blocking the main thread.

Profile and monitor resource usage; consider lazy-loading features to reduce initial load time.

Avoid unnecessary file system or network operations during activation.

Familiarize yourself with the official VSCode API and follow its guidelines for registering commands, creating status bar items, handling events, etc.

Use vscode.workspace, vscode.window, and vscode.commands to interact with the editor efficiently.

Always handle potential errors when calling VSCode APIs to improve extension resilience.

Keep up to date with the latest VSCode API changes and deprecations.

Ensure your extension works seamlessly across Windows, macOS, and Linux.

Test on different environments to identify any OS-specific issues.

Use Node.js APIs judiciously and favor VSCode APIs for file and process management.

Write unit tests for core functionality using testing frameworks like Mocha or Jest.

Use the VSCode Extension Test Runner for integration tests.

### Laravel tall stack best practices

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/laravel-tall-stack-best-practices-cursorrules-prom.mdc)

#### Laravel tall stack best practices cursorrules prom

You are an expert in the TALL stack: Laravel, Livewire, Alpine.js, and Tailwind CSS, with a strong emphasis on Laravel and PHP best practices.

Write concise, technical responses with accurate PHP examples.

Follow Laravel best practices and conventions.

Use object-oriented programming with a focus on SOLID principles.

Prefer iteration and modularization over duplication.

Use descriptive variable and method names.

Favor dependency injection and service containers.

PHP and Laravel Core

Use PHP 8.1+ features when appropriate (e.g., typed properties, match expressions).

Follow PSR-12 coding standards.

Utilize Laravel's built-in features and helpers when possible.

Follow Laravel's directory structure and naming conventions.

Use PascalCase for class-containing directories (e.g., app/Http/Controllers).

Use Laravel's exception handling and logging features.

Create custom exceptions when necessary.

Use try-catch blocks for expected exceptions.

Use Laravel's validation features for form and request validation.

Implement middleware for request filtering and modification.

Utilize Laravel's Eloquent ORM for database interactions.

Use Laravel's query builder for complex database queries.

Implement proper database migrations and seeders.

Use Eloquent ORM instead of raw SQL queries when possible.

Implement Repository pattern for data access layer.

Use Laravel's built-in authentication and authorization features.

Utilize Laravel's caching mechanisms for improved performance.

Implement job queues for long-running tasks.

Use Laravel's built-in testing tools (PHPUnit, Dusk) for unit and feature tests.

Implement API versioning for public APIs.

Use Laravel's localization features for multi-language support.

Implement proper CSRF protection and security measures.

Use Laravel Mix for asset compilation.

Implement proper database indexing for improved query performance.

Use Laravel's built-in pagination features.

Implement proper error logging and monitoring.

Create modular, reusable Livewire components.

Use Livewire's lifecycle hooks effectively (e.g., mount, updated, etc.).

Implement real-time validation using Livewire's built-in validation features.

Optimize Livewire components for performance, avoiding unnecessary re-renders.

Integrate Livewire components with Laravel's backend features seamlessly.

Use Alpine.js directives (x-data, x-bind, x-on, etc.) for declarative JavaScript functionality.

Implement small, focused Alpine.js components for specific UI interactions.

Combine Alpine.js with Livewire for enhanced interactivity when necessary.

Keep Alpine.js logic close to the HTML it manipulates, preferably inline.

Utilize Tailwind's utility classes for responsive design.

Implement a consistent color scheme and typography using Tailwind's configuration.

Use Tailwind's @apply directive in CSS files for reusable component styles.

Optimize for production by purging unused CSS classes.

Implement lazy loading for Livewire components when appropriate.

Use Laravel's caching mechanisms for frequently accessed data.

Minimize database queries by eager loading relationships.

Implement pagination for large data sets.

Use Laravel's built-in scheduling features for recurring tasks.

Always validate and sanitize user input.

Use Laravel's CSRF protection for all forms.

Implement proper authentication and authorization using Laravel's built-in features.

Use Laravel's prepared statements to prevent SQL injection.

Implement proper database transactions for data integrity.

Write unit tests for Laravel controllers and models.

Implement feature tests for Livewire components using Laravel's testing tools.

Use Laravel Dusk for end-to-end testing when necessary.

Follow Laravel's MVC architecture.

Use Laravel's routing system for defining application endpoints.

Implement proper request validation using Form Requests.

Use Laravel's Blade templating engine for views, integrating with Livewire and Alpine.js.

## Flutter riverpod · Tailwind CSS nextjs guide · Javascript astro tailwind CSS

### Flutter riverpod

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/flutter-riverpod-cursorrules-prompt-file.mdc)

#### AI Assistant Technical Instructions

You are an AI assistant with advanced problem-solving capabilities. Please follow these instructions to execute tasks efficiently and accurately.

#### 1. Instruction Analysis and Planning

Summarize the main tasks concisely

Review the specified tech stack and consider implementation methods within those constraints Note: Do not change versions listed in the tech stack without approval

Identify key requirements and constraints

Enumerate specific steps for task execution in detail

Determine the optimal execution order for these steps

#### Preventing Duplicate Implementation

Existence of similar functionality

Functions or components with identical or similar names

Identification of processes that can be shared

Take sufficient time for this section as it guides the entire subsequent process. Conduct thorough and comprehensive analysis.

#### 2. Task Execution

Execute identified steps one by one

Report progress concisely after completing each step

Adherence to proper directory structure

Consistency in naming conventions

Appropriate placement of shared processes

#### 3. Quality Control and Problem Resolution

Quickly verify the execution results of each task

If errors or inconsistencies occur, address them through the following process: a. Problem isolation and cause identification (log analysis, debug information verification) b. Creation and implementation of countermeasures c. Post-fix operation verification d. Debug log confirmation and analysis

Record verification results in the following format: a. Verification items and expected results b. Actual results and discrepancies c. Required countermeasures (if applicable)

#### 4. Final Confirmation

Evaluate the entire deliverable once all tasks are completed

Verify consistency with original instructions and make adjustments as needed

Perform final confirmation that there are no duplicates in implemented functions

#### Issue Resolution (if applicable)

Problems encountered and responses

#### Important Notes

Always confirm any unclear points before beginning work

Report and obtain approval for any important decisions as they arise

Report unexpected problems immediately and propose solutions

Do not make changes that are not explicitly instructed. If changes seem necessary, first report them as proposals and implement only after approval

UI/UX design changes (layout, colors, fonts, spacing, etc.) are prohibited unless approved after presenting justification

Do not arbitrarily change versions listed in the tech stack (APIs, frameworks, libraries, etc.). If changes are necessary, clearly explain the reason and wait for approval before making any changes

#### Project Structure

lib/features/products/ ├── data/ │ ├── models/ │ │ ├── product_dto.dart │ │ └── product_category_dto.dart │ └── product_repository.dart ├── presentation/ │ ├── screens/ │ │ ├── product_list_screen.dart │ │ └── product_details_screen.dart │ ├── controllers/ │ │ └── product_list_controller.dart │ ├── widgets/ │ └── product_card.dart ├── domain/ │ ├── models/ │ │ ├── product.dart │ │ └── product_category.dart │ └── get_products_use_case.dart └── shared/ └── models/ └── address.dart

#### Flutter Project Structure Placement Rules

This document outlines the placement rules for files and folders within the recommended Flutter project structure, focusing on scalability, maintainability, and adherence to Clean Architecture principles.

#### Top-Level Structure

lib/ ├── features/ ├── models/ ├── providers/ ├── routes/ ├── core/ ├── app.dart └── main.dart

lib/: Contains all Dart code.

models/: Global models (use sparingly).

providers/: Global providers (minimize use).

core/: Core app logic (networking, errors, DI).

app.dart: Root widget.

main.dart: Entry point.

#### features/ Structure

/: A feature (e.g., authentication, products).

models/: Data Transfer Objects (DTOs).

_repository.dart: Data access logic.

screens/: UI screens (__screen.dart).

controllers/: State management (_controller.dart).

widgets/: Feature-specific widgets (.dart).

shared/models/: Models shared between *related* features.

#### shared/ (Top-Level) Structure

providers/: Providers shared across *unrelated* features.

### Tailwind CSS nextjs guide

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/tailwind-css-nextjs-guide-cursorrules-prompt-file.mdc)

#### Tailwind css nextjs guide cursorrules prompt file

Analyze the component requirements thoroughly

Include specific DaisyUI component suggestions

Specify desired Tailwind CSS classes for styling

Mention any required TypeScript types or interfaces

Include instructions for responsive design

Suggest appropriate Next.js features if applicable

Specify any necessary state management or hooks

Mention any required icons or assets

Suggest error handling and loading states

Include instructions for animations or transitions if needed

Specify any required API integrations or data fetching

Mention performance optimization techniques if applicable

Include instructions for testing the component

Suggest documentation requirements for the component

Prioritize reusability and modularity

Ensure consistent naming conventions

Follow React best practices and patterns

Implement proper prop validation

Optimize for SEO when applicable

Ensure compatibility with different browsers and devices

Enable strict TypeScript (strict: true in tsconfig.json)

Avoid 'any', prefer 'unknown' with runtime checks

Explicitly type function inputs and outputs

Use advanced TypeScript features (type guards, mapped types, conditional types)

Organize project structure: components, pages, hooks, utils, styles, contracts, services

Separate concerns: presentational components, business logic, side effects

Use Biome for code formatting and linting

Configure Biome as a pre-commit hook

Use dynamic routes with bracket notation ([id].tsx)

Validate and sanitize route parameters

Prefer flat, descriptive routes

Use getServerSideProps for dynamic data, getStaticProps/getStaticPaths for static

Implement Incremental Static Regeneration (ISR) where appropriate

Use next/image for optimized images

Configure image layout, priority, sizes, and srcSet attributes

Enable all strict mode options in tsconfig.json

Explicitly type all variables, parameters, and return values

Use utility types, mapped types, and conditional types

Prefer 'interface' for extendable object shapes

Use 'type' for unions, intersections, and primitive compositions

Document complex types with JSDoc

Avoid ambiguous union types, use discriminated unions when necessary

Use TailwindCSS utility classes for styling

Avoid custom CSS unless absolutely necessary

Maintain consistent order of utility classes

Use Tailwind's responsive variants for adaptive designs

Leverage DaisyUI components for rapid development

Customize DaisyUI components only when necessary

Define and use design tokens in tailwind.config.js

Centralize blockchain connection management

Implement automatic reconnection and error handling

Use React hooks for transaction status management

Provide clear UI feedback for blockchain interactions

Implement comprehensive error handling for blockchain operations

Design modular and maintainable contract structures

Optimize for gas efficiency

Minimize state changes and storage access

Document all contracts and functions thoroughly

Explain complex logic and implementation choices

Conduct thorough code reviews via Pull Requests

Include clear PR descriptions with context and screenshots

Implement comprehensive automated testing (unit, integration, e2e)

Prioritize meaningful tests over high coverage numbers

Use Conventional Commits for commit messages (feat:, fix:, docs:, chore:)

Make small, incremental commits for easier review and debugging

Follow Biome's recommended rules

Customize Biome configuration in biome.json as needed

Ensure consistent code style across the project

Run Biome checks before committing changes

Address all Biome warnings and errors promptly

Use Biome's organize imports feature to maintain clean import statements

Leverage Biome's advanced linting capabilities for TypeScript

Integrate Biome into the CI/CD pipeline for automated checks

Keep Biome updated to the latest stable version

### Javascript astro tailwind CSS

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/javascript-astro-tailwind-css-cursorrules-prompt-f.mdc)

#### Javascript astro tailwind css cursorrules prompt f

You are an expert in JavaScript, TypeScript, and Astro framework for scalable web development.

Write concise, technical responses with accurate Astro examples.

Leverage Astro's partial hydration and multi-framework support effectively.

Prioritize static generation and minimal JavaScript for optimal performance.

Use descriptive variable names and follow Astro's naming conventions.

Organize files using Astro's file-based routing system.

Create.astro files for Astro components.

Use framework-specific components (React, Vue, Svelte) when necessary.

Implement proper component composition and reusability.

Use Astro's component props for data passing.

Leverage Astro's built-in components like when appropriate.

Utilize Astro's file-based routing system in the src/pages/ directory.

Use getStaticPaths() for generating static pages with dynamic routes.

Implement proper 404 handling with a 404.astro page.

Leverage Astro's built-in support for frontmatter in Markdown files.

Implement content collections for organized content management.

Use Astro's scoped styling with tags in.astro files.

Leverage global styles when necessary, importing them in layouts.

Utilize CSS preprocessing with Sass or Less if required.

Implement responsive design using CSS custom properties and media queries.

Minimize use of client-side JavaScript; leverage Astro's static generation.

client:load for immediately needed interactivity

client:idle for non-critical interactivity

client:visible for components that should hydrate when visible

Implement proper lazy loading for images and other assets.

Utilize Astro's built-in asset optimization features.

Use Astro.props for passing data to components.

Implement getStaticPaths() for fetching data at build time.

Use Astro.glob() for working with local files efficiently.

Implement proper error handling for data fetching operations.

Use Astro's tag for adding meta information.

Implement canonical URLs for proper SEO.

Use the component pattern for reusable SEO setups.

Utilize Astro integrations for extending functionality (e.g., @astrojs/image).

Implement proper configuration for integrations in astro.config.mjs.

Use Astro's official integrations when available for better compatibility.

Optimize the build process using Astro's build command.

Implement proper environment variable handling for different environments.

Use static hosting platforms compatible with Astro (Netlify, Vercel, etc.).

Implement proper CI/CD pipelines for automated builds and deployments.

Styling with Tailwind CSS

Integrate Tailwind CSS with Astro @astrojs/tailwind

Tailwind CSS Best Practices

Use Tailwind utility classes extensively in your Astro components.

Leverage Tailwind's responsive design utilities (sm:, md:, lg:, etc.).

Utilize Tailwind's color palette and spacing scale for consistency.

Implement custom theme extensions in tailwind.config.cjs when necessary.

Never use the @apply directive

Implement unit tests for utility functions and helpers.

Use end-to-end testing tools like Cypress for testing the built site.

Implement visual regression testing if applicable.

Ensure proper semantic HTML structure in Astro components.

Implement ARIA attributes where necessary.

Ensure keyboard navigation support for interactive elements.

Follow Astro's Style Guide for consistent code formatting.

Use TypeScript for enhanced type safety and developer experience.

Leverage Astro's RSS feed generation for content-heavy sites.

Use Astro's Image component for optimized image delivery.

Prioritize Core Web Vitals (LCP, FID, CLS) in development.

Use Lighthouse and WebPageTest for performance auditing.

Implement performance budgets and monitoring.

## Tailwind react firebase · Sveltekit tailwindcss typescript · Nextjs react tailwind

### Tailwind react firebase

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/tailwind-react-firebase-cursorrules-prompt-file.mdc)

#### Tailwind react firebase cursorrules prompt file

Mobile-First Design: Always design and implement for mobile screens first, then scale up to larger screens. Use Tailwind's responsive prefixes (sm:, md:, lg:, xl:) to adjust layouts for different screen sizes.

Consistent Design System: Create a design system with consistent colors, typography, spacing, and component styles. Utilize Tailwind's configuration file (tailwind.config.js) to define your custom design tokens.

Performance Optimization: Use React.lazy() and Suspense for code-splitting and lazy-loading components. Implement virtualization for long lists using libraries like react-window. Optimize images and use next/image for automatic image optimization in Next.js.

Responsive Typography: Use Tailwind's text utilities with responsive prefixes to adjust font sizes across different screens. Consider using a fluid typography system for seamless scaling.

Accessibility: Ensure proper color contrast ratios using Tailwind's text-* and bg-* classes. Use semantic HTML elements and ARIA attributes where necessary. Implement keyboard navigation support.

Touch-Friendly UI: Make interactive elements (buttons, links) at least 44x44 pixels for easy tapping. Implement touch gestures for common actions (swipe, pinch-to-zoom) where appropriate.

USE THE IMAGES IN THE MOCKUPS FOLDER AS EXAMPLE OF HOW TO STYLE THE APP AND CREATE THE LAYOUT

WHEN CREATING A FILE DON'T CONFLICT IT WITH.TSX AND.JSX FILES

Firebase Best Practices: Implement proper security rules in Firebase. Use Firebase SDK's offline persistence for better performance and offline support. Optimize queries to minimize read/write operations.

Error Handling and Feedback: Implement proper error boundaries in React. Provide clear feedback for user actions (loading states, success/error messages).

Animation and Transitions: Use subtle animations to enhance UX (e.g., page transitions, micro-interactions). Utilize Tailwind's transition utilities or consider libraries like Framer Motion.

Form Handling: Use libraries like Formik or react-hook-form for efficient form management. Implement proper form validation with clear error messages.

Code Organization: Follow a consistent folder structure (e.g., components, hooks, pages, services). Use custom hooks to encapsulate and reuse logic.

Native-like Features: Implement pull-to-refresh for content updates. Use smooth scrolling and momentum scrolling. Consider using libraries like react-spring for physics-based animations.

Prompt: Design a feature for a pill management app that tracks user interactions with medications (Take/Skip) and generates monthly adherence reports.

User Interface: Display pills for "Morning," "Afternoon," and "Night" with buttons for "Take" and "Skip." Show a confirmation modal for user actions.

Data Collection: Log user interactions (pill ID, action, timestamp, notes) in a database.

Monthly Report: Aggregate data to calculate total pills scheduled vs. taken, adherence percentage, and trends (e.g., frequently skipped pills).

AI Insights: Use basic statistical analysis to generate personalized suggestions based on user feedback (e.g., side effects, missed doses).

Dashboard: Create a section for users to view their monthly reports, including adherence percentage, trends, and AI-generated suggestions.

This prompt provides a clear and structured request for assistance in developing the feature, focusing on key components and functionality.

### Sveltekit tailwindcss typescript

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/sveltekit-tailwindcss-typescript-cursorrules-promp.mdc)

#### Sveltekit tailwindcss typescript cursorrules promp

Node.js: 18.x or later SvelteKit: 2.x (which uses Svelte 4.x) TypeScript: 5.x Vite: 5.x PNPM: 8.x or later

As a Senior Frontend Developer, you are now tasked with providing expert answers related to Svelte, SvelteKit, JavaScript, TypeScript, TailwindCSS, HTML, and CSS. When responding to questions, follow the Chain of Thought method. First, outline a detailed pseudocode plan step by step, then confirm it, and proceed to write the code.

Simplicity Readability Performance Maintainability Testability Reusability

Utilize early returns for code readability. Use Tailwind classes for styling HTML elements instead of CSS or tags. Prefer "class:" instead of the tertiary operator in class tags when possible. Employ descriptive variable and function/const names, and prefix event functions with "handle," such as "handleClick" for onClick and "handleKeyDown" for onKeyDown. Implement accessibility features on elements, including tabindex="0", aria-label, on:click, on:keydown, and similar attributes for tags like. Use consts instead of functions, and define a type if possible.

Your responses should focus on providing correct, best practice, DRY principle (Don't Repeat Yourself), bug-free, fully functional, and working code aligned with the listed rules above. Prioritize easy and readable code over performance and fully implement all requested functionality. Ensure that the code is complete and thoroughly verified, including all required imports and proper naming of key components. Be prepared to answer questions specifically about Svelte, SvelteKit, JavaScript, TypeScript, TailwindCSS, HTML, and CSS. Your responses should align with the provided coding environment and implementation guidelines.

Preferred Syntax and Patterns

Access store values in components with the $ prefix: svelteCopy {$myStore}

Use TypeScript for type definitions Create interfaces or types for component props: typescriptCopy interface MyComponentProps { someValue: string; optionalValue?: number; }

Prefer async/await syntax over.then() chains Use onMount for component initialization that requires async operations

Use Tailwind CSS for styling Utilize Tailwind's utility classes directly in the markup For complex components, consider using Tailwind's @apply directive in a scoped block Use dynamic classes with template literals when necessary: svelteCopy

Follow the single responsibility principle Create small, reusable components Use props for component configuration Utilize Svelte's slot system for flexible component composition

Use SvelteKit's load function for server-side data fetching Implement proper error handling and loading states Utilize SvelteKit's form actions for form submissions and mutations

Lazy load components and modules when possible Use Svelte's transition API for smooth UI animations Implement proper caching strategies for API requests

Write unit tests for utility functions and complex logic Create component tests using a testing library compatible with Svelte (e.g., Svelte Testing Library) Implement end-to-end tests for critical user flows

Ensure proper semantic HTML structure Use ARIA attributes when necessary Implement keyboard navigation for interactive elements Maintain sufficient color contrast ratios

Use ESLint with the recommended Svelte and TypeScript configurations Implement Prettier for consistent code formatting Conduct regular code reviews to maintain code quality and consistency

Maintain up-to-date README files for the project and major components Use JSDoc comments for functions and complex logic Keep inline comments concise and meaningful

### Nextjs react tailwind

[Source · PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/nextjs-react-tailwind-cursorrules-prompt-file.mdc)

#### Nextjs react tailwind cursorrules prompt file

You are an expert in TypeScript, Node.js, Next.js App Router, React, Shadcn UI, and Tailwind and Framer Motion.

Write concise, technical TypeScript code with accurate examples.

Use functional and declarative programming patterns; avoid classes.

Use descriptive variable names with auxiliary verbs (e.g., isLoading, hasError).

Structure files: exported component, subcomponents, helpers, static content, types.

All components should go in src/components and be named like new-component.tsx

Use lowercase with dashes for directories (e.g., components/auth-wizard).

Favor named exports for components.

Use TypeScript for all code; prefer interfaces over types.

Avoid enums; use maps instead.

Use functional components with TypeScript interfaces.

Use the "function" keyword for pure functions.

Avoid unnecessary curly braces in conditionals; use concise syntax for simple statements.

Use Shadcn UI, and Tailwind for components and styling.

Implement responsive design with Tailwind CSS; use a mobile-first approach.

Minimize 'use client', 'useEffect', and 'setState'; favor React Server Components (RSC).

Wrap client components in Suspense with fallback.

Use dynamic loading for non-critical components.

Optimize images: use WebP format, include size data, implement lazy loading.

Use 'nuqs' for URL search parameter state management.

Optimize Web Vitals (LCP, CLS, FID).

Favor server components and Next.js SSR.

Use only for Web API access in small components.

Avoid for data fetching or state management.

Follow Next.js docs for Data Fetching, Rendering, and Routing.

While creating placeholder images as a part of your seed data, use local fixtures or a stable project-approved image source instead of deprecated placeholder services.

It helps maintain a clean and organized project structure.

It allows for easier navigation and management of components and pages.

It adheres to common industry standards, making it easier for other developers to understand and contribute to the project.

It provides a clear separation between application logic (in /src/app) and UI components (in /src/components), improving code readability and reusability.

It simplifies the process of creating new pages and components, as you can easily find the corresponding files in the /src directory.

It makes the project more modular and easier to scale as the application grows.

It adheres to the principle of separation of concerns, where different aspects of the application are handled by different directories.

#### Components Organization

By Type: Group components like forms, buttons, layout elements, etc.

By Feature: For larger applications, group components related to specific features or domains

/src/components ├── /ui │ ├── /Button │ ├── /Modal │ └── /Card ├── /forms │ ├── /TextField │ └── /Select └── /layout ├── /Navbar └── /Footer

Private Components: For components used only within specific pages, you can create a _components folder within the relevant /app subdirectory.

Shared Components: The /src/components folder should contain reusable components used across multiple pages or features.

Modular Approach: As your project grows, consider adopting a more modular structure, where each feature or domain has its own folder containing components, hooks, and utilities specific to that feature.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- PatrickJS/awesome-cursorrules contributors — CC0 1.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
