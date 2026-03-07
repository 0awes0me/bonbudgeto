# Create Commit

Automatically generate a conventional commit message for all modified tracked files and create the commit. Automatically detects merge commits and generates appropriate merge commit messages.

$ARGUMENTS

**Process:**

### 1. Generate Commit Message
- Follow the `/create-commit-message` process to generate the commit message
- This includes: extracting issue tracker ID, checking for merge, analyzing diff, and generating the message
- Store the generated commit message for use in verification and commit steps

### 2. VERIFICATION STEP - MANDATORY
- **PRESENT TO USER** a detailed verification summary before creating the commit:
  ```
  Commit Verification Summary

  Issue ID: [ID or "None detected"]
  Branch: [current-branch-name]

  Changes to be committed:
  - [file1] - [Brief description of changes]
  - [file2] - [Brief description of changes]
  [List ALL files with brief descriptions]

  Proposed Commit Message:
  [Your drafted commit message header with ID prefix if found]

  [Your drafted commit message body explaining what and why]

  [Any breaking changes or footer if applicable]

  Stats: X files modified, Y added, Z deleted
  Commit Type: [feat/fix/refactor/docs/etc. or "Merge commit"]

  VERIFICATION REQUIRED
  Please verify this summary before I create the commit.

  - Are all intended changes included?
  - Is the commit message accurate and follows conventions?
  - Should any files be excluded?
  - Is the issue ID correct (if applicable)?

  Reply with:
  - "yes" / "approve" / "proceed" / "lgtm" to create the commit
  - Provide feedback to adjust the message or scope
  ```
- **WAIT FOR USER APPROVAL** before proceeding
- If user provides feedback: adjust and re-present
- **ABSOLUTELY DO NOT PROCEED** with commit creation until user explicitly approves

### 3. Create the Commit (ONLY AFTER USER APPROVAL)
- Create the commit using `git commit -a -m "header" -m "body"` for multi-line messages
- The `-a` flag automatically stages all modified and deleted tracked files
- Note: New untracked files will NOT be committed (intentional to avoid committing unwanted files)
- **For merge commits, use `git commit` (without `-a`)** since merge changes are already staged

**Commit Message Guidelines:**
- Use conventional commits format: `type(scope): description`
- If issue tracker ID found in branch: `{ID} - type(scope): description`
- Include detailed body explaining what and why
- Avoid apostrophes and quotes in the description to prevent command execution issues
- Be specific about the changes made

**Merge Commit Guidelines:**
- Merge commit message generation is handled by `/create-commit-message`
- **PRESENT VERIFICATION SUMMARY** before creating merge commit
- **WAIT FOR USER APPROVAL** before proceeding
- **Use `git commit` (without `-a`)** since merge changes are already staged by git

**Important Notes:**
- If you find debug statements (dd, ray, print) in the code, abort current action and let the user know. DO NOT PROCEED WITH THE COMMIT.
- **NEVER create a commit without showing verification summary and getting user approval**
- **Use `git commit -a` to commit only modified tracked files** - this avoids committing new untracked files
- **For merge commits, use `git commit` (without `-a`)**
- Properly escape the commit message for shell execution
- Use multiple `-m` flags for multi-line commit messages
- Follow conventional commits specification (except for merge commits which follow merge format)
