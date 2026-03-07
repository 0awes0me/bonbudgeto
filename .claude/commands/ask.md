# Ask

Ask questions about the codebase with intelligent categorization, comprehensive answer discovery, architecture verification, and actionable developer guidance.

$ARGUMENTS

## Key Features
- **Architecture Verification**: Checks Architecture Decision Records (ADRs) and compares them with current implementation
- **Action Perspective for Developers**: Provides clear, actionable next steps based on ADR alignment status
- **Questions for Architects**: Generates decision-making questions when ADR mismatches are detected
- **Multi-source Search**: Aggregates information from code, git history, documentation, and tests
- **Synchronization Detection**: Warns when code and documentation are out of sync

---

## Process

### Step 1: Parse and Understand the Question
- Extract the question from $ARGUMENTS
- Validate that a question is provided
- The question can be about:
  - **Architecture**: System design, architectural decisions, patterns, structure
  - **Code**: Specific code implementation, functions, classes, logic
  - **Code Structure**: File organization, directory structure, module organization
  - **Infrastructure**: Docker setup, deployment, CI/CD, environment configuration
  - **Process**: Development workflows, procedures, how things are done
  - **Other**: Anything else that does not fit the above categories

### Step 2: Categorize the Question
- Analyze the question to determine its primary category from the list above
- If the category is unclear, ask a clarifying question to the user
- Display the determined category

### Step 3: Create Search Buckets
Based on the primary category, create specific search buckets:

**For Architecture questions:**
- ADRs (Architecture Decision Records)
- System diagrams and documentation
- Design patterns used
- Service boundaries and integration patterns

**For Code questions:**
- Specific classes or functions
- Implementation patterns and business logic
- Data models and API endpoints
- Service classes, Actions, Repositories
- ADRs: Always check relevant ADRs to compare with current implementation

**For Code Structure questions:**
- Directory structure and file organization
- Module boundaries and naming conventions
- Component and resource organization

**For Infrastructure questions:**
- Docker/container configuration
- CI/CD pipelines and deployment scripts
- Environment configuration
- Makefile / build commands

**For Process questions:**
- Development workflows and testing procedures
- Code review process and git workflows
- Documentation standards

Display the search buckets to the user.

### Step 4: Search for Answers
For each search bucket, perform targeted searches:
- Use Grep for exact text/pattern searches
- Use Glob for file pattern searches
- Use Read to read relevant files
- Search in appropriate directories:
  - Architecture: `{PROJECT_ROOT}/architecture/`, documentation files, rules files
  - Code: `{PROJECT_ROOT}/app/`, `{PROJECT_ROOT}/tests/`
  - Infrastructure: `docker-compose.yml`, `Dockerfile`, `.github/workflows/`, `Makefile`
  - Process: rules files, README, documentation files
- Search multiple variations of the question
- Look for related files and documentation

### Step 5: Gather File Metadata
For each relevant file found:
- **File path**: Full path to the file
- **Git history**: `git log -1 --format="%an|%ae|%ad|%s" -- <filepath>` for author, date, commit message
- **Route information**: If the file is a route or controller, search for route definitions
- **Related files**: Find related files (models, controllers, views, tests, etc.)

### Step 6: Verify Architecture Decision Records (ADRs)
**For Code and Architecture questions, ALWAYS check relevant ADRs:**
- Search for ADRs in `{PROJECT_ROOT}/architecture/decisions/` directory (or equivalent)
- Read the ADR content to understand the documented architectural decision
- **Compare ADR with current implementation:**
  - Check if the current implementation follows the ADR guidelines
  - Identify any deviations from the documented architecture
  - Document specific examples of mismatches with file references
- **Detect ADR-Implementation mismatches:**
  - If implementation doesn't match ADR: Flag as **Architecture Mismatch**
  - If implementation follows ADR: Mark as **Aligned with Architecture**
- **Analyze pros and cons** of the current implementation approach

### Step 7: Generate Action Perspective for Developers
Based on ADR comparison and implementation analysis:
- **If aligned with ADR:**
  - Provide guidance on how to follow the pattern in new code
  - Show examples of correct implementation
- **If mismatch detected:**
  - **Immediate actions**: What to do right now
  - **Short-term actions**: Specific refactoring suggestions
  - **Long-term considerations**: Strategic decisions needed
  - **Risk assessment**: Consequences of each path forward

### Step 8: Generate Questions for Architects (When Mismatches Exist)
- **Strategic questions**: Should we refactor or update the ADR?
- **Impact assessment**: What is the technical debt cost?
- **Decision framework**: Is the ADR still relevant?
- **Team coordination**: Should this be communicated to the team?

### Step 9: Compile and Display Answer

Format the answer using this structure:

```markdown
## Question: {User's Question}

**Category**: {Architecture|Code|Code Structure|Infrastructure|Process|Mixed}

**Search Buckets Used:**
- {Bucket 1}
- {Bucket 2}

### Answer Summary
{Brief high-level answer}

### Detailed Findings

#### {Bucket Name}
**Finding:**
- **File**: `{filepath}`
- **Description**: {What this addresses}
- **Author**: {Author name}
- **Last Modified**: {Date from git}
- **Architecture Alignment**: Aligned / Mismatch / No ADR Found

### Architecture Decision Records
{ADR comparison results, if applicable}

### Pros and Cons Analysis
{For implementation questions}

### Action Perspective for Developers
**Immediate Actions:**
- {Actionable items}

**Short-term Actions:**
- {Refactoring suggestions}

**Long-term Considerations:**
- {Strategic decisions}

### Questions for Architects
{When ADR mismatches exist}

### Follow-up Questions
- {3-5 relevant follow-up questions}
```

---

## Search Strategy
- Start with broad searches
- Narrow down with specific pattern searches
- Read relevant files to understand context
- Look for documentation files (README, ADRs, etc.)
- Check for related test files
- Search multiple variations to ensure comprehensive coverage

---

## Error Handling
- If question is missing: Ask user to provide a question
- If category is unclear: Ask clarifying questions
- If no answer is found: Suggest alternative search terms or ask for clarification
- If git history is unavailable: Note this but continue with answer

---

## Absolute Rules
- ALWAYS categorize the question before searching
- ALWAYS create search buckets based on category
- ALWAYS gather git metadata for found files
- For Code and Architecture questions, ALWAYS check relevant ADRs
- ALWAYS provide follow-up questions
- ALWAYS use full file paths in references
- ALWAYS organize findings by search bucket