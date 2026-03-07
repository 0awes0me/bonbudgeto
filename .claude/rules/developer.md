<!-- Migration metadata
  Original scope: alwaysApply: true
  Assessment: mostly generic, with some project-specific patterns generalized
-->

# Coding Principles

## Definition of Done

**A task is complete when ALL of these are true:**

| Requirement | Check |
|-------------|-------|
| **Tests written** | Unit/feature tests covering the change (target 80% coverage) |
| **Tests passing** | All tests pass via the project's test runner |
| **Code linted** | Linter passes with no errors |
| **Static analysis** | Static analysis passes with no errors |
| **Documentation** | `@summary` added to new classes/public methods |
| **Rules followed** | Code follows all applicable project rules |
| **No debug code** | No `dd()`, `dump()`, `ray()`, `var_dump()` left in code |

## Core Principles

| Principle | Rule |
|-----------|------|
| **KISS** | Prioritize simplicity. Complex solutions are harder to maintain and debug. |
| **YAGNI** | Don't add functionality until needed. No speculative features. |
| **SRP** | One responsibility per component. Easier to test and maintain. |
| **DRY** | Reduce duplication, but favor clarity over clever abstraction. |

## Coding Style

- Write readable code that communicates intent
- Use meaningful variable and function names
- Keep functions short and focused
- Prefer explicit over clever
- Include meaningful logs without excessive noise
- **Never commit debug statements:** `dd()`, `dump()`, `ray()`, `var_dump()`, `console.log()`

## Problem-Solving

1. Understand the problem thoroughly first
2. Start with the simplest solution that works
3. Refactor only when necessary
4. Consider edge cases and error handling

## Application Patterns

### Actions
- Located in `[DOMAIN]/Actions/` folders
- Always use try-catch with custom exceptions
- Single responsibility per action

### Global Scopes
**Always use `#[ScopedBy]` attribute** - never `addGlobalScope()` in `booted()`:

```php
use Illuminate\Database\Eloquent\Attributes\ScopedBy;

#[ScopedBy(GlobalExampleScope::class)]
class Example extends Model
{
    // Scope applied via attribute
}
```

**Scope Implementation:**
- Scopes should handle conditional logic internally
- Use descriptive class names: `Global[Model]Scope` or `[Context][Model]Scope`
- Add `@summary` documentation to scope classes explaining what and why

### Multi-Tenant Data Access
- Customize: Use your project's scope services for brand/customer scoping
- Global scopes handle most filtering automatically

### Organizational Units
Uses `kalnoy/nestedset` package for tree structures. Use its conventions for queries:
```php
$node->children()->get();
$node->ancestors()->get();
$node->descendants()->get();
```
