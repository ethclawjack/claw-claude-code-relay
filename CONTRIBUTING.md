# Contributing to claw-relay

Welcome! This project is open source and contributions are welcome.

## Development Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Git

### Clone & Install

```bash
git clone https://github.com/ethclawjack/claw-claude-code-relay.git
cd claw-claude-code-relay
npm install
```

### Running in Development

```bash
# Build TypeScript
npm run build

# Watch mode (auto-rebuild)
npm run dev

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Lint & type check
npm run lint
```

### Project Structure

```
src/
  ├── relay.ts      # Core relay engine
  ├── cli.ts        # CLI interface
  ├── config.ts     # Config management
  ├── types.ts      # TypeScript interfaces
  └── logger.ts     # Logging utility

test/
  ├── relay.test.ts
  └── config.test.ts

bin/
  └── claw-relay    # Executable entry point

docs/
  ├── index.html    # Landing page
  └── api/          # Generated TypeScript docs

examples/
  ├── config.aggressive.yaml
  └── config.conservative.yaml
```

## Code Style

### TypeScript Guidelines
- Use strict mode (`strict: true` in tsconfig.json)
- Prefer type annotations over `any`
- Use interfaces for public APIs
- Document public methods with JSDoc

### Example

```typescript
/**
 * Execute a task and handle the result.
 * @param task - Task configuration
 * @returns True if successful, false otherwise
 */
async execute(task: Task): Promise<boolean> {
  // Implementation
}
```

### Naming Conventions
- Classes: `PascalCase` (e.g., `Relay`, `Config`)
- Functions/methods: `camelCase` (e.g., `execute`, `getState`)
- Constants: `UPPER_SNAKE_CASE` (e.g., `DEFAULT_TIMEOUT`)
- Private members: prefix with `_` or use `private` keyword

## Testing

### Writing Tests

Use Chai assertions and Mocha structure:

```typescript
import { expect } from 'chai';
import { Relay } from '../src/relay';

describe('Relay', () => {
  it('should initialize with valid config', () => {
    const relay = new Relay({ config: mockConfig });
    expect(relay).to.exist;
  });
});
```

### Running Tests

```bash
npm test              # Run once
npm run test:watch   # Watch mode
```

### Coverage

```bash
npm run test -- --coverage
```

## Commit Messages

Follow conventional commits format:

```
feat: add hotkey support for Ctrl+O
fix: correct auto-approval pattern matching
docs: update README with examples
test: add relay initialization tests
refactor: simplify config loading logic
chore: update dependencies
```

### Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation
- **test**: Test changes
- **refactor**: Code refactoring
- **chore**: Build, deps, tooling
- **style**: Code style (no logic changes)

## Pull Request Process

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make your changes
4. Write tests (if applicable)
5. Run `npm test` and `npm run lint`
6. Commit with conventional messages
7. Push to your fork
8. Open a PR with a clear description

### PR Template

```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation

## Testing
How was this tested?

## Checklist
- [ ] Tests pass (`npm test`)
- [ ] Linting passes (`npm run lint`)
- [ ] Documentation updated
- [ ] Conventional commit message
```

## Issues

### Reporting Bugs
1. Check if issue already exists
2. Use bug template
3. Include: OS, Node version, reproduction steps
4. Provide minimal example if possible

### Feature Requests
1. Search existing issues first
2. Use feature template
3. Describe use case and expected behavior
4. Explain why it's useful to the project

## Release Process

Maintainers only:

```bash
# Bump version
npm version minor  # or patch, major

# Build
npm run build

# Test
npm test

# Tag
git push --tags

# Publish to npm
npm publish

# Deploy docs
npm run docs:deploy
```

## Documentation

### Adding to README.md
- Update toc if adding sections
- Include code examples
- Link to detailed docs

### Adding Examples
- Put in `EXAMPLES.md`
- Include realistic use cases
- Explain what happens and why
- Add expected output

### API Documentation
- JSDoc comments on public APIs
- Type signatures for all functions
- Examples in method docs

## Architecture

### Relay Flow
```
spawn Claude Code with PTY
    ↓
capture TTY output
    ↓
detect prompts (regex patterns)
    ↓
check auto-approval rules (first match wins)
    ↓
if approved: send "yes" → continue
if not: forward to user → wait for input
    ↓
emit events (output, prompt_detected, thinking, etc.)
    ↓
handle hotkeys (Ctrl+O, Ctrl+M)
    ↓
on exit: cleanup + emit exit event
```

### Configuration Flow
```
load ~/.claw-relay/config.yaml
    ↓
parse YAML
    ↓
merge with defaults
    ↓
validate (required fields, types)
    ↓
return RelayConfig object
```

## Performance Considerations

- **TTY overhead**: PTY is slower than pipes but necessary for proper terminal handling
- **Rule matching**: Regex patterns are compiled once, reused for each prompt
- **Memory**: Relay keeps full session in memory (consider streaming for huge outputs)
- **I/O**: All file I/O is async to prevent blocking

## Dependencies

Current dependencies are minimal:
- `node-pty`: TTY handling
- `yaml`: Config parsing
- `chalk`: CLI colors (optional, for future UI improvements)

### Adding Dependencies
- Must be justified (adds bundle size)
- Prefer smaller, maintained packages
- Check security (npm audit)
- Update package.json, lock file, and docs

## Security Considerations

- **Auto-approval**: Only approve patterns you trust (destructive operations?)
- **Input validation**: All config and prompts are validated
- **Logging**: Logs may contain sensitive data (API keys, etc.) — warn users
- **TTY handling**: PTY spawning should use safe defaults

## Questions?

- Check docs: [README](README.md), [INSTALL.md](INSTALL.md), [EXAMPLES.md](EXAMPLES.md)
- Open a discussion: https://github.com/ethclawjack/claw-claude-code-relay/discussions
- Email: ethclaw@proton.me

## Code of Conduct

Be respectful, constructive, and inclusive. We're building tools for developers, not drama.

---

**Thanks for contributing!** 🙏
