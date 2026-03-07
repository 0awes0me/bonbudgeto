# Create Release

Create a release or hotfix branch from the main branch and tag it with the appropriate SemVer version number.

$ARGUMENTS

Use `--hotfix` or `-h` argument to indicate a hotfix release (increments patch version instead of minor).

## Deployment Strategy Context
- Normal flow: Create release branch from main with new minor version (e.g., v1.50.0 -> v1.51.0)
- Hotfix flow: Create hotfix branch from main with new patch version (e.g., v1.50.0 -> v1.50.1)
- Major versions are never auto-incremented (must be done manually)
- Release branches follow format: `release/v<major>.<minor>.<patch>`
- Hotfix branches follow format: `hotfix/v<major>.<minor>.<patch>`
- Tags follow format: `v<major>.<minor>.<patch>`

---

## Process

### Step 1: Verify on Main Branch
- Get current branch using `git branch --show-current`
- If not on main/master, check out the main branch: `git checkout master` (or `main`)
- Fetch latest from origin: `git fetch origin`
- Ensure main is up to date: `git pull origin master`

### Step 2: Check for Uncommitted Changes
- Check for modified tracked files using `git status --short`
- If there are uncommitted changes, inform user and do not proceed until changes are committed or stashed

### Step 3: Determine Next Version
- Fetch all tags: `git fetch --tags --force`
- Get the latest tag matching SemVer pattern:
  ```bash
  git tag --sort=-version:refname | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | head -1
  ```
- Parse the latest tag to extract major, minor, and patch versions
- If no tags exist, start with `v1.0.0`
- **If hotfix (--hotfix flag in $ARGUMENTS):**
  - Increment patch version: `v<major>.<minor>.<patch+1>`
- **If normal release (no --hotfix):**
  - Increment minor version and reset patch: `v<major>.<minor+1>.0`
- **Never increment major version** - must be done manually

### Step 4: Verify Version with User
- Get the last 3 version tags with their dates:
  ```bash
  git tag --sort=-version:refname | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | head -3
  ```
  - For each tag, get the date: `git log -1 --format=%ad --date=short <tag>`
- Display the last 3 versions with dates:
  ```
  Last 3 versions:
  - v1.50.0 (2025-01-15)
  - v1.49.0 (2025-01-10)
  - v1.48.0 (2025-01-05)
  ```
- Display the calculated next version:
  ```
  Next version will be: v1.51.0
  Release branch will be: release/v1.51.0  (or hotfix/v1.50.1 for hotfix)
  ```
- **Ask user for confirmation** before proceeding
- If user says "no": Abort and inform user they can manually specify a version

### Step 5: Check if Branch Already Exists
- Determine branch name:
  - Hotfix: `hotfix/v<major>.<minor>.<patch>`
  - Normal: `release/v<major>.<minor>.<patch>`
- Check locally: `git branch --list <branch_name>`
- Check remotely: `git ls-remote --heads origin <branch_name>`
- If branch exists, inform user and ask whether to use existing, create new version, or abort

### Step 6: Create Release/Hotfix Branch
- Create and checkout branch from main:
  - Hotfix: `git checkout -b hotfix/v<major>.<minor>.<patch>`
  - Normal: `git checkout -b release/v<major>.<minor>.<patch>`
- Push branch to origin: `git push -u origin <branch_name>`

### Step 7: Create and Push Tag
- Create tag: `git tag v<major>.<minor>.<patch>`
- Push tag: `git push origin v<major>.<minor>.<patch>`

### Step 8: Display Summary
- Show created branch name
- Show created tag name
- Remind user about deployment process (tag triggers deployment if CI/CD is configured)

---

## Error Handling

| Error | Action |
|-------|--------|
| Not on main branch | Attempt checkout, inform user if fails |
| Uncommitted changes | Inform user to commit or stash |
| No tags exist | Start with v1.0.0, show confirmation |
| User rejects version | Abort, inform user |
| Branch already exists | Ask user for preferred action |
| Tag already exists | Inform user and abort |
| Git operations fail | Show error message and abort |

---

## Hotfix Workflow
- If hotfix flag provided and hotfix branch already exists:
  - User should checkout the existing hotfix branch first
  - Then run this command to create the patch tag
- If hotfix flag provided and hotfix branch does not exist:
  - Create the hotfix branch from main with the patch version
  - Create the patch tag

---

## Important Notes
- Always work from main branch
- Always fetch latest tags before determining version
- Always verify the calculated version with the user before creating the release
- Show last 3 versions with dates for context
- Wait for explicit user confirmation before proceeding
- Major version is never auto-incremented
- All branch and tag formats always include all three version numbers