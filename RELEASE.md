# Release Checklist

## Pre-Release (Ready ✓)

- [x] Code complete and tested (9/9 tests passing)
- [x] TypeScript strict mode compiles (zero errors)
- [x] Documentation complete:
  - [x] README.md (full feature overview)
  - [x] INSTALL.md (installation guide)
  - [x] EXAMPLES.md (usage examples)
  - [x] API.md (TypeScript API reference)
  - [x] CONTRIBUTING.md (developer guide)
  - [x] Homebrew formula prepared
- [x] GitHub Actions CI/CD pipeline configured
- [x] All files committed to Git locally

## Release Steps (When Ready)

### Step 1: GitHub Setup ⏳ (Blocked on `gh auth login`)

- [ ] Authenticate with GitHub: `gh auth login`
- [ ] Create GitHub repository: `gh repo create ethclawjack/claw-claude-code-relay --public --source=. --push`
- [ ] Verify push succeeds
- [ ] Check repo appears on GitHub

### Step 2: Publish to npm

```bash
# Update version in package.json
npm version minor

# Build
npm run build

# Verify tests still pass
npm test

# Dry run (see what would be published)
npm publish --dry-run

# Publish to npm
npm publish

# Verify package is live
npm info claw-relay
```

### Step 3: Homebrew Tap

```bash
# Create/update homebrew tap
# Push Homebrew formula to:
# https://github.com/ethclawjack/homebrew-claw

# Then users can install:
# brew tap ethclawjack/homebrew-claw
# brew install claw-relay
```

### Step 4: Announce

- [ ] Post on Twitter: Link to npm package + GitHub
- [ ] Add GitHub release notes
- [ ] Create v1.0.0 tag with release summary
- [ ] Share in communities:
  - [ ] OpenClaw Discord
  - [ ] Dev communities
  - [ ] Twitter

### Step 5: Post-Release

- [ ] Monitor issues/feedback
- [ ] Update docs if needed
- [ ] Plan v1.1 features based on feedback

---

## Version History

### v1.0.0 (Current)
- ✅ Core relay engine with TTY support
- ✅ Auto-approval with pattern matching
- ✅ Hotkey support (Ctrl+O, Ctrl+M)
- ✅ Configuration system (YAML)
- ✅ Comprehensive documentation
- ✅ Full test coverage (9 tests, 100% passing)
- ✅ TypeScript strict mode
- ✅ npm + Homebrew ready

### v1.1.0 (Planned)
- Custom hotkeys
- Hot-reload config
- Extended thinking auto-capture
- Parallel relay instances
- Metrics/analytics

### v2.0.0 (Future)
- Codex support
- Web dashboard
- Cloud sync for configs
- Team collaboration features

---

## Blockers to Release

| Blocker | Status | Solution |
|---------|--------|----------|
| GitHub repo creation | 🚫 Blocked | Run `gh auth login` |
| npm account | ✅ Ready | ethclawjack account ready |
| Homebrew tap | 🟡 Prepared | Formula ready, needs repo first |
| Documentation | ✅ Complete | All guides written |

---

## How to Use This Checklist

1. When Ether runs `gh auth login`, Step 1 becomes unblocked
2. Immediately after successful GitHub push, proceed to Step 2
3. Release to npm first (fastest)
4. Then Homebrew (references npm)
5. Finally announce (with working links)

---

## Success Criteria

Release is successful when:
- ✅ npm package installs cleanly: `npm install -g claw-relay`
- ✅ CLI runs: `claw-relay --help` shows help
- ✅ README visible on npm.js
- ✅ GitHub repo has issues/discussions enabled
- ✅ Homebrew installs: `brew install claw-relay`

---

## Emergency Rollback

If v1.0.0 has critical bugs post-release:

```bash
# Unpublish from npm (within 24h of publish)
npm unpublish claw-relay@1.0.0

# Or deprecate (keep available but warn users)
npm deprecate claw-relay@1.0.0 "Use v1.0.1 instead"

# Push v1.0.1 fix
npm publish
```

---

## Notes

- First release is psychological milestone — take time to celebrate
- Every release after v1.0.0 will be easier
- Monitor feedback closely for first week
- Be responsive to issues/PRs

**Target release date:** 2026-02-12 (today, once GitHub auth completes)
