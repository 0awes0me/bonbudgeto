<!-- Migration metadata
  Original scope: globs: **/app/**/*.php, **/database/**/*.php, **/tests/**/*.php, **/routes/**/*.php
  alwaysApply: false
  Assessment: project-specific (customize paths and commands)
-->

# Code Index Verification

Before exploring or modifying codebase files, ensure the code index is current:

1. Read the project's `code-index.md` file
2. Check if "Generated: YYYY-MM-DD" matches today's date
3. If outdated or missing, run the documentation generation command
   - Customize: Replace with your project's indexing command (e.g., `make document-{PROJECT_NAME}`)
4. Wait for the command to complete successfully
5. Verify by reading the generated file to confirm it exists and has today's date

This ensures codebase search and understanding is accurate.
