# Create Commit Message

Generate a shell-safe conventional commit message describing all current tracked changes (staged and unstaged). Detect merge commits and generate an appropriate merge commit message. Optionally prefix with an issue tracker ID from the branch name.

$ARGUMENTS

## Pre-Conditions
- Must be inside a git repository (otherwise inform user and STOP)
- Git working tree must be accessible (otherwise inform user and STOP)

## Steps

### Step 1: Detect Merge in Progress
- Check for `.git/MERGE_HEAD`
- Check `git status` for merge-related messages
- If a merge is detected:
  - Skip all diff analysis
  - Generate a merge commit message (see Merge Handling)
  - Go directly to **Verification** and **Output Contract**

### Step 2: Check for Changes (Tracked Files Only)
- Get staged diff: `git diff --staged`
- Get unstaged diff: `git diff`
- If BOTH diffs are empty:
  - Output (plain text, not code block): `No tracked changes to commit.`
  - STOP

### Step 3: Extract Issue Tracker ID
- Get current branch name using `git branch --show-current`
- Extract issue ID using regex `([A-Za-z]+-[0-9]+)`
- Convert ID to uppercase
- Store ID for optional use in commit header
- If no ID is found, proceed without prefix

### Step 4: Analyze Changes
- Use the diffs from Step 2 as the source of truth
- Identify affected files and primary module/feature from diff headers
- Do not claim changes not present in the diffs

### Step 5: Generate Commit Message
#### Header Format
- Conventional commits: `type(scope): description`
- If issue ID found: `{ISSUE_ID} - type(scope): description`
- Max 72 characters INCLUDING issue ID prefix; truncate description if needed
- Avoid apostrophes, quotes, and shell metacharacters in the header

#### Type Selection
- `feat`: new functionality
- `fix`: bug fix
- `refactor`: code restructure without behavior change
- `chore`: maintenance, deps, config
- `docs`: documentation only
- `test`: test additions/changes

#### Scope Selection
- Use the primary module/feature affected (examples: `course`, `auth`, `api`)
- If multiple areas are touched, pick the dominant one; if unclear, omit scope

#### Body Content (bullets preferred)
- What changed (concrete changes only)
- Why it changed (business or technical reason)
- Impact or risk (only if relevant)
- Follow-up actions (only if required)
- If unstaged changes exist, add:
  - `- Note: some changes are currently unstaged`
- If debug statements are found (`dd`, `ray`, `print`), add:
  - `- TODO: remove debug statements`

#### Footer (when needed)
- `BREAKING CHANGE: ...` if applicable

## Merge Handling
- If merge is detected:
  - Do NOT analyze diffs
  - Format (no quotes):
    - With issue ID: `{ISSUE_ID} - Merge branch <source> into <target>`
    - Without: `Merge branch <source> into <target>`
  - Determine source branch:
    - Prefer parsing `git status`
    - Fallback: `git name-rev --name-only $(cat .git/MERGE_HEAD)`
  - Target branch is the current branch
  - Max 72 characters INCLUDING issue ID prefix
  - Keep message simple; do not describe merged changes

## Verification
- Header matches required format
- Header length <= 72 characters (including prefix)
- Message describes only what is present in the diffs
- No shell-breaking characters in the header
- Merge messages do not include diff-derived details

## Output Contract
- If Step 2 STOPs (no changes): output plain text only (no code block)
- Otherwise:
  - Return ONLY the commit message
  - Wrap the message in a single triple-backtick code block
  - Do NOT create the commit
  - Do NOT include explanations or summaries outside the code block

### Example (format only)
```text
TEAM-589 - feat(course): add certificate pdf generation

- Add CertificatePdfAction for generating course certificates
- Integrate with existing CourseCompletion flow
- Note: some changes are currently unstaged
```
