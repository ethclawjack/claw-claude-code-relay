# Installation & Setup Guide

## Requirements
- Node.js 18+ 
- npm or yarn
- Claude Code installed (`claude` command available)
- Optional: `gh` CLI for GitHub integration

## Install via npm (once published)

```bash
npm install -g claw-relay
```

Then run:
```bash
claw-relay "Your Claude Code prompt here"
```

## Install via Homebrew (coming soon)

```bash
brew tap ethclawjack/homebrew-claw
brew install claw-relay
```

## Install from Source

```bash
git clone https://github.com/ethclawjack/claw-claude-code-relay.git
cd claw-claude-code-relay
npm install
npm run build
npm link  # Make `claw-relay` available globally
```

## Configuration

### First Run
Create config at `~/.claw-relay/config.yaml`:

```yaml
claudeBinary: claude
claudeArgs: []

rules:
  - pattern: "create|write"
    approve: true
    label: "Auto-approve file creation"
  
  - pattern: "pip install|npm install"
    approve: true
    label: "Auto-approve package installation"
  
  - pattern: "delete|remove"
    approve: false
    label: "Never auto-approve deletions"

manualMode: false
showThinking: false
logFile: ~/.claw-relay/relay.log
logLevel: info
```

### Pre-made Configs

#### Aggressive (Trust Everything)
```bash
cp ~/.claw-relay/examples/config.aggressive.yaml ~/.claw-relay/config.yaml
```

#### Conservative (Require Manual Approval)
```bash
cp ~/.claw-relay/examples/config.conservative.yaml ~/.claw-relay/config.yaml
```

## Usage

### Basic
```bash
claw-relay "Build a REST API for todos"
```

### With Custom Config
```bash
claw-relay -c ~/.claw-relay/aggressive.yaml "Build that API"
```

### Manual Mode (Disable Auto-Approval)
```bash
claw-relay -m "Something I want to review carefully"
```

### Verbose Logging
```bash
claw-relay --verbose "Your prompt"
```

### View Help
```bash
claw-relay --help
```

## Hotkeys

While `claw-relay` is running:

| Key | Effect |
|-----|--------|
| **Ctrl+O** | Toggle Claude's thinking output |
| **Ctrl+M** | Toggle manual mode (enable/disable auto-approval) |
| **Ctrl+C** | Exit gracefully |

## Configuration Rules

Auto-approval rules are pattern-matched in order. **First match wins.**

```yaml
rules:
  - pattern: "install"      # Matches any prompt with "install"
    approve: true
    label: "Install anything"
  
  - pattern: "^rm.*"        # Regex: starts with "rm"
    approve: false
    label: "Block rm commands"
  
  - pattern: "test"
    approve: true
```

### Pattern Matching
- **Glob**: `*.ts`, `src/**`
- **Regex**: `^delete.*`, `pip install.*`, `\.rb$`
- **Plain**: Just string matching (case-insensitive)

## Log Files

Logs are saved to `~/.claw-relay/relay.log`:

```bash
# Watch live
tail -f ~/.claw-relay/relay.log

# Search for errors
grep ERROR ~/.claw-relay/relay.log

# Count auto-approvals
grep "AUTO-APPROVED" ~/.claw-relay/relay.log | wc -l
```

## Troubleshooting

### "Claude Code not found"
```bash
# Verify claude is installed
which claude
claude --version

# If not found, install it
# https://github.com/anthropic-org/claude-code
```

### "Config file not found"
The relay creates a default config on first run. If you want to customize:
```bash
mkdir -p ~/.claw-relay
cp examples/config.conservative.yaml ~/.claw-relay/config.yaml
# Edit as needed
```

### "Manual mode stuck"
If the relay seems unresponsive in manual mode:
1. Press Ctrl+M to toggle manual mode off
2. Press Ctrl+C to exit
3. Try again with default config

### "Hot keys not working"
Hotkeys require a TTY. Make sure you're running in a terminal (not piped input).

## Examples

### Example 1: Web API
```bash
claw-relay "Build a Express.js API with GET /users, POST /users endpoints. Add error handling."
```
→ Auto-approves file creation + npm installs  
→ You review the code when it asks for confirmation  
→ Ctrl+O to see Claude's thinking while reviewing

### Example 2: CLI Tool
```bash
claw-relay -m "Build a CLI that converts YAML to JSON. Conservative."
```
→ Manual mode enabled (no auto-approval)  
→ Review every prompt before confirming  
→ Use Ctrl+M to toggle back to auto if you trust it

### Example 3: Documentation
```bash
claw-relay "Generate TypeScript API docs for src/ using typedoc"
```
→ Auto-approves npm install  
→ Auto-approves file writes (docs)  
→ Done in seconds

## Advanced Config

### Disable Auto-Approval Globally
```yaml
manualMode: true  # Start in manual mode
```

### Show All Thinking
```yaml
showThinking: true  # Always display Claude's reasoning
```

### Disable Logging
```yaml
logFile: ""  # Empty string disables file logging
```

### Debug Mode
```yaml
logLevel: debug  # Verbose output
```

## FAQ

**Q: Does this burn my Claude API credits?**  
A: No. `claw-relay` wraps Claude Code (your local installation), it doesn't call the API directly.

**Q: Can I use it with Codex or other tools?**  
A: Currently supports Claude Code. Codex support coming in v2.

**Q: What if a pattern matches but I want to deny it?**  
A: Press Ctrl+M to toggle manual mode, then you can review each prompt.

**Q: Can I add my own rules at runtime?**  
A: Edit `~/.claw-relay/config.yaml` and restart. Hot-reload coming in v2.

**Q: Is this safe?**  
A: Auto-approval only applies to patterns you explicitly configure. Be conservative with `approve: true` on destructive patterns (delete, rm, etc).

---

**Need help?** Open an issue on GitHub: https://github.com/ethclawjack/claw-claude-code-relay/issues
