# claw-relay Examples

## Quick Start

```bash
# Most basic usage
claw-relay "Build a todo app"

# That's it. Claude Code runs, prompts are auto-approved by your rules.
# Press Ctrl+O to see thinking, Ctrl+M to toggle manual mode.
```

## Real-World Workflows

### Example 1: Build a REST API
**Task:** Create a Node.js REST API for a task management app

```bash
claw-relay "Create a Node.js REST API with:
- Express.js server
- GET /tasks, POST /tasks, PUT /tasks/:id, DELETE /tasks/:id
- SQLite database
- Error handling
- Tests

Use TypeScript and put files in src/"
```

**What happens:**
1. Claude Code spawns with your prompt
2. Relay detects prompts for file creation → auto-approves (per your rules)
3. Relay detects npm install prompts → auto-approves
4. You see output in real-time
5. When Claude asks for confirmation on something unusual, you review it
6. Ctrl+O shows Claude's reasoning while it works
7. Done in ~2 minutes

**Config used:** Default (auto-approves safe operations)

---

### Example 2: Refactor Existing Code (Manual Mode)
**Task:** Refactor a messy component with user review

```bash
claw-relay -m "Refactor src/components/Dashboard.tsx:
- Extract logic into custom hooks
- Improve TypeScript types
- Add error boundaries
- Optimize re-renders

Be conservative, explain each change."
```

**What happens:**
1. Manual mode enabled (no auto-approval)
2. Claude Code runs with the prompt
3. EVERY prompt it makes is shown to you for approval
4. You review each change before it proceeds
5. Press 'y' or 'n' to confirm/deny each step
6. Ctrl+M toggles back to auto-approval if you trust the direction

**Config used:** Manual mode flag

---

### Example 3: Documentation Generation
**Task:** Generate docs for a TypeScript library

```bash
claw-relay "Generate comprehensive TypeScript docs:
- Use typedoc for API reference
- Create README with usage examples
- Add JSDoc comments to src/
- Generate HTML docs

Output to docs/ directory"
```

**What happens:**
1. Claude Code installs typedoc
2. Relay auto-approves npm install
3. Claude generates docs
4. Relay auto-approves file writes to docs/
5. Done

**Config used:** Aggressive (auto-approve install + writes)

---

### Example 4: Fix a Bug (Conservative)
**Task:** Debug and fix a specific issue

```bash
claw-relay -c ~/.claw-relay/examples/config.conservative.yaml \
  "Fix the bug in src/utils/auth.ts where tokens aren't being refreshed.
   
   Current behavior: User is logged out after 1 hour.
   Expected: Token refreshes silently in the background.
   
   Debug it, show me what's wrong, then fix it."
```

**What happens:**
1. Conservative config loaded (manual approval on everything)
2. Claude Code runs with the prompt
3. For each operation, relay shows you what it wants to do
4. You confirm each step
5. Ctrl+O to see Claude's debug reasoning
6. Fixed in ~5 minutes with full visibility

**Config used:** Conservative (requires manual approval)

---

### Example 5: Multi-Step Project Build
**Task:** Build a complete full-stack feature

```bash
claw-relay "Build a user authentication system:

Frontend (React):
- Login form component
- Registration form component  
- Protected route wrapper
- useAuth hook for state management

Backend (Node.js + Express):
- /auth/register endpoint
- /auth/login endpoint
- JWT token generation
- Token verification middleware

Database:
- Users table with email, password_hash
- Created_at, updated_at timestamps

Tests:
- Unit tests for auth logic
- Integration tests for endpoints

Put frontend in src/client/, backend in src/server/"
```

**What happens:**
1. Claude generates all files
2. Relay auto-approves file creation + npm installs
3. Claude runs tests
4. You get a complete, working feature in ~10 minutes
5. Ctrl+O to spot-check Claude's thinking at any step

**Config used:** Aggressive

---

## Config Examples

### Ultra-Conservative (Safest)
```bash
cp ~/.claw-relay/examples/config.conservative.yaml ~/.claw-relay/config.yaml
claw-relay "Your prompt"
# Every prompt requires your manual approval
```

### Balanced (Default)
```bash
# Uses default config
claw-relay "Your prompt"
# Auto-approves: create, write, install
# Blocks: delete, rm
# Everything else: asks you
```

### Aggressive (Fastest)
```bash
cp ~/.claw-relay/examples/config.aggressive.yaml ~/.claw-relay/config.yaml
claw-relay "Your prompt"
# Auto-approves almost everything
# Only blocks: dangerous patterns you explicitly set
```

---

## Power User Tricks

### Chaining Commands
```bash
# Build, test, and commit in one go
claw-relay "
  1. Build TypeScript: npm run build
  2. Run tests: npm test
  3. Fix any failures
  4. Commit with message: 'feat: implemented X'
"
```

### Hotkey Combos
```bash
# Start with defaults
claw-relay "Your prompt"

# Then during execution:
# Ctrl+O → See Claude's full thinking
# Ctrl+M → Switch to manual mode to review
# Ctrl+M again → Back to auto-approval
# Ctrl+C → Exit gracefully
```

### Conditional Approval
```bash
# Start in manual mode
claw-relay -m "Risky refactor"

# Review first step with Ctrl+O (show thinking)
# If you trust it, press Ctrl+M to auto-approve rest
# If you don't, keep answering prompts manually
```

### With Custom Config Per-Task
```bash
# Use aggressive for safe tasks
claw-relay -c ~/.claw-relay/aggressive.yaml \
  "Generate documentation"

# Use manual for risky ones
claw-relay -c ~/.claw-relay/config.yaml -m \
  "Refactor critical security code"
```

---

## Performance Tips

### Make Claude Code Faster
```bash
# Add existing context to the prompt
claw-relay "
  Context: We're building a TypeScript REST API for a SaaS app.
  Stack: Express, TypeScript, SQLite, Jest tests.
  
  Add a new endpoint: GET /analytics with rate limiting.
"
```

### Use Aggressive Config for Known-Safe Patterns
```yaml
# ~/.claw-relay/config.yaml
rules:
  - pattern: "generate.*docs"
    approve: true
  
  - pattern: "npm install"
    approve: true
  
  - pattern: "write.*test"
    approve: true
```

### Check Logs After (Optional)
```bash
tail -50 ~/.claw-relay/relay.log
grep "AUTO-APPROVED" ~/.claw-relay/relay.log | tail -10
```

---

## Troubleshooting in Examples

### Example: "Claude keeps asking to install dependencies"
**Problem:** Same npm install prompts keep appearing

**Solution:**
```bash
# Check if npm install is in your auto-approve rules
cat ~/.claw-relay/config.yaml | grep -A2 "npm install"

# If not, add it:
# - pattern: "npm install"
#   approve: true
```

### Example: "I accidentally approved something bad"
**Problem:** Auto-approval deleted files I didn't want gone

**Solution:**
1. Press Ctrl+C to exit immediately
2. Revert with git: `git checkout -- .`
3. Edit config to block that pattern: `approve: false`
4. Start over

### Example: "Manual mode is too slow"
**Problem:** Having to confirm every single prompt is tedious

**Solution:**
1. Press Ctrl+M to toggle auto-approval mid-run
2. Or use: `claw-relay -c ~/.claw-relay/aggressive.yaml`
3. Or customize your rules to auto-approve more patterns

---

## Video Walkthrough

**"Building an API with claw-relay"** (imaginary, for docs)
1. Run claw-relay with prompt
2. Claude Code opens in terminal
3. Show prompts being auto-approved (logging shows "AUTO-APPROVED")
4. Press Ctrl+O to reveal thinking
5. Finished feature in 5 minutes

---

## Next Steps

- Try Example 1 (REST API) first — easiest win
- Move to Example 2 (Refactor) for more control
- Use Example 4 (Conservative) when fixing critical bugs
- Graduate to chaining commands for complex workflows

**Have a workflow to add?** Open an issue: https://github.com/ethclawjack/claw-claude-code-relay/issues
