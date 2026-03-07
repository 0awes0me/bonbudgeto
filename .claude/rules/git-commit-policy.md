<!-- Migration metadata
  Original scope: alwaysApply: false
  Assessment: generic (applicable to any project)
  Note: Cursor-specific /create-commit command reference generalized
-->

# Git Commit Policy

## Rule

**Commits require explicit user request.**

| Scenario | Allowed? |
|----------|----------|
| User explicitly requests a commit | Yes |
| User says "commit this" casually | No - confirm intent first |
| After completing a task | No - ask user if they want to commit |

## Rationale

- Prevents accidental commits
- Ensures verification summary is shown
- Maintains consistent workflow
- User retains full control
