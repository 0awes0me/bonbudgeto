<!-- Migration metadata
  Original scope: alwaysApply: true
  Assessment: generic (applicable to any project; customize path prefixes)
  Note: Cursor-specific clickable link formatting removed; general formatting retained
-->

# File Path Linking

## Rule

**ALWAYS format file paths clearly and consistently when referencing files.**

Use backticks with full paths (relative to workspace root) for all file references.

---

## Quick Reference

| Context | Format | Example |
|---------|--------|---------|
| **Regular files** | `` `{root}/app/Path/To/File.php` `` | `` `backend/app/Core/Models/User.php` `` |
| **Code blocks** | `// File: {root}/app/Path/To/File.php` | Comment above code |
| **Migrations** | `` `{root}/database/migrations/{timestamp}_{name}.php` `` | Full timestamp and name |

---

## File Path Formatting

### Format Rules

1. **Use relative paths from workspace root** (preferred):
   ```
   `{root}/app/Path/To/File.php`
   ```

2. **Use absolute paths when needed**

3. **Always use backticks** for file paths in responses

4. **Include file path in code block comments:**
   ```php
   // File: {root}/app/Path/To/File.php
   ```

### Best Practices

| Do | Don't |
|----|-------|
| Always include full path (relative to workspace root) | Use partial paths like `Languages.php` |
| Use consistent format with project root prefix | Mix absolute and relative paths inconsistently |
| Include file path in code block comments | Show code without file context |
| Use clear list format for multiple files | Use comma-separated filenames without paths |

---

## Automatic Related File Linking

**ALWAYS automatically link related files when mentioning code structures.**

### Related File Types

| File Type | Pattern |
|-----------|---------|
| **Migrations** | `{root}/database/migrations/{timestamp}_{name}.php` |
| **Tests** | `{root}/tests/{path}/{TestName}Test.php` |
| **Seeders** | `{root}/database/seeders/{SeederName}.php` |
| **Factories** | `{root}/database/factories/{ModelName}Factory.php` |
| **Related Models** | `{root}/app/Core/Models/{ModelName}.php` |

### When to Apply

- When mentioning a model field added via migration
- When referencing database structure changes
- When discussing code with related test files
- When mentioning classes with factories or seeders
- When providing code references or documentation
- When explaining data structures or relationships

### Code Reference Format

When providing structured code references, always include full paths:

```
**Structure Name**
File: `{root}/app/Core/Models/User.php`
Description: [Description]
Last Modified: Via migration `{root}/database/migrations/{timestamp}_{name}.php`
Related Files:
- Migration: `{root}/database/migrations/{timestamp}_{name}.php`
- Test: `{root}/tests/Unit/Core/Models/UserTest.php`
- Factory: `{root}/database/factories/UserFactory.php`
```

---

## Automatic Component Linking

**ALWAYS automatically link Blade components to their definition files when referencing them in Filament/Livewire views.**

### Component Resolution

| Component Type | Pattern | Resolves To |
|----------------|---------|-------------|
| **Simple** (`<x-button>`) | `components/{name}/index.blade.php` | `{root}/resources/views/components/button/index.blade.php` |
| **Nested** (`<x-dropdown.button>`) | `components/{namespace}/{name}.blade.php` | `{root}/resources/views/components/dropdown/button.blade.php` |
| **Namespaced** (`<x-core.tenant.component>`) | Check ServiceProvider | Domain-specific component paths |

### When to Apply

- When discussing code that uses `<x-component>` syntax
- When explaining component usage in Filament/Livewire views
- When referencing components in responses
- When showing code examples with component references
