# Contributing Rules - Best Practices for AI Agent Rules

A guide for creating effective AI agent rules and commands that agents follow reliably.

---

## 1. Front-Load Critical Information

**Do:** Put the most important instructions at the TOP of the rule.

```markdown
## CRITICAL PRE-REQUISITE

[Most important rule here - agents read top-down]

---

## Regular Content
[Less critical information below]
```

**Don't:** Bury critical steps in the middle or end of long rules.

---

## 2. Use Checkpoints Instead of Repeated Warnings

**Do:** Create clear checkpoint gates that must be passed.

```markdown
## Checkpoint 1: Code Index
Before proceeding:
- [ ] Read `{PROJECT_ROOT}/code-index.md`
- [ ] Verify date is current
- [ ] If outdated, regenerate

Only proceed when all boxes are checked.

## Checkpoint 2: Understand Context
Before making changes:
- [ ] Read related files
- [ ] Identify impacted areas
- [ ] Check for existing patterns

Only proceed when all boxes are checked.
```

**Don't:** Scatter "IMPORTANT" and "WARNING" throughout the document.

---

## 3. Use Tables for Quick Reference

**Do:** Use tables for lookup information.

```markdown
| Tool | Purpose | When to Use |
|------|---------|-------------|
| `search-docs` | Version-specific docs | Before implementing unfamiliar features |
| `tinker` | Debug/query models | Testing Eloquent queries |
```

**Don't:** Use long prose for reference material.

---

## 4. Structure Commands with Numbered Steps

Commands should use numbered steps with a visual process flow.

```markdown
## PURPOSE

Accomplish X by:
1. First goal
2. Second goal

## PROCESS FLOW

1. Get Data -> 2. Validate -> 3. Execute -> 4. Verify -> 5. Summary

---

## Step 1: Get Data

**Tool:** `tool-name`
**Input:** `id: "{value}"`

**BLOCKER:** If not found, stop.

---

## Step 2: Validate

**Process:**
1. Check condition A
2. Check condition B

**CHECKPOINT:** Must pass before Step 3.
```

**Key principles:**
- Use `## Step N: Title` format (not phases)
- Include visual `PROCESS FLOW` diagram
- Use consistent markers (`BLOCKER`, `CHECKPOINT`, `CRITICAL`)
- End with `## ERROR HANDLING` and `## QUICK REFERENCE` tables

---

## 5. Provide Concrete Examples Over Abstract Rules

**Do:**

```markdown
### Global Scopes

\`\`\`php
use Illuminate\Database\Eloquent\Attributes\ScopedBy;

#[ScopedBy(GlobalExampleScope::class)]
class Example extends Model { }
\`\`\`
```

**Don't:**

```markdown
### Global Scopes
Always use the ScopedBy attribute pattern as described in the documentation.
```

---

## 6. Include Anti-Patterns

```markdown
### Avoid These Patterns

| Anti-Pattern | Why Bad | Do Instead |
|--------------|---------|------------|
| `DB::table()` | Bypasses Eloquent | Use `Model::query()` |
| Inline validation | Hard to reuse | Use Form Requests |
| `env()` in code | Breaks caching | Use `config()` |
```

---

## 7. Command Structure Template

### Required Sections

| Section | Purpose |
|---------|---------|
| `## PURPOSE` | What the command does (numbered list) |
| `## PROCESS FLOW` | Visual flow diagram |
| `## Step N: Title` | Individual steps with details |
| `## ERROR HANDLING` | Table of errors and actions |
| `## QUICK REFERENCE` | Tools, commands, rules tables |

### Step Structure

Each step should include relevant elements:

| Element | Format | When to Use |
|---------|--------|-------------|
| `**Tool:**` | Tool name | When using specific tools |
| `**Command:**` | Bash code block | When running shell commands |
| `**Input:**` | JSON or inline | Tool/command parameters |
| `**Process:**` | Numbered list | Multi-step procedures |
| `**On Failure:**` | Action to take | Error recovery |
| `**Skip if:**` | Condition | Optional steps |

### Markers

Use these markers consistently:

| Marker | Meaning | Example |
|--------|---------|---------|
| `BLOCKER:` | Stop execution entirely | Missing required input |
| `CHECKPOINT:` | Must pass before continuing | Lint must pass before analysis |
| `CRITICAL:` | Important rule within a step | Use UUID not name |

---

## 8. Keep Rules DRY - Reference Other Rules

```markdown
### Testing
See testing-methodology-reference.md for comprehensive testing patterns.

### Scopes
Use `#[ScopedBy]` attribute - see platform-architecture-reference.md for full pattern.
```

---

## 9. Version and Date Critical Information

```markdown
## Version Context
- PHP 8.4, Laravel 11, Filament 3, Livewire 3

## Last Updated
2025-01-14 - Added tools section
```

---

## Quality Checklists

### Rules Checklist

Before publishing a rule:

- [ ] Critical information is at the TOP
- [ ] Uses checkpoints, not scattered warnings
- [ ] Tables for reference data
- [ ] Concrete code examples included
- [ ] Anti-patterns documented
- [ ] References other rules instead of duplicating
- [ ] Tested with an agent to verify compliance

### Commands Checklist

Before publishing a command:

- [ ] Has `## PURPOSE` section with numbered goals
- [ ] Has `## PROCESS FLOW` with visual diagram
- [ ] Uses `## Step N: Title` format for each step
- [ ] Each step has relevant elements (`**Tool:**`, `**Command:**`, `**Input:**`, etc.)
- [ ] Uses markers consistently (`BLOCKER`, `CHECKPOINT`, `CRITICAL`)
- [ ] Has `## ERROR HANDLING` table
- [ ] Has `## QUICK REFERENCE` section with tools/commands tables
- [ ] Tested with an agent to verify compliance
