# claw-relay API Reference

## TypeScript / Programmatic API

### `Relay` Class

Main relay engine for spawning Claude Code and handling I/O.

```typescript
import { Relay } from 'claw-relay';

const relay = new Relay({
  config: relayConfig,
  cwd: process.cwd(),
  initialPrompt: "Your prompt here"
});

await relay.start();
```

#### Constructor Options

```typescript
interface RelayOptions {
  config: RelayConfig;           // Required: configuration object
  cwd?: string;                  // Working directory (default: cwd)
  initialPrompt?: string;        // Initial prompt to Claude Code
  env?: Record<string, string>;  // Environment variables
  cols?: number;                 // Terminal columns (default: 120)
  rows?: number;                 // Terminal rows (default: 40)
}
```

#### Methods

##### `start(): Promise<void>`
Start the relay, spawn Claude Code, and set up handlers.

```typescript
const relay = new Relay({ config });
await relay.start();  // Blocks until Claude Code exits
```

##### `sendInput(input: string): void`
Send input to Claude Code's stdin (e.g., answer a prompt).

```typescript
relay.sendInput("yes\n");  // Approve a prompt
relay.sendInput("n\n");    // Deny a prompt
```

##### `getState(): RelayState`
Get current relay state (manual mode, thinking, running, PID).

```typescript
const state = relay.getState();
console.log(state.manualMode);   // boolean
console.log(state.showThinking); // boolean
console.log(state.running);      // boolean
console.log(state.pid);          // number | undefined
```

##### `shutdown(): Promise<void>`
Gracefully shutdown the relay and terminate Claude Code.

```typescript
await relay.shutdown();
```

##### `onEvent(listener: RelayEventListener): void`
Register an event listener for relay events.

```typescript
relay.onEvent((event) => {
  switch (event.type) {
    case 'output':
      console.log(event.data);
      break;
    case 'prompt_detected':
      console.log(`Prompt: ${event.text}, Auto-approved: ${event.autoApproved}`);
      break;
    case 'thinking':
      console.log(`Claude's thinking: ${event.text}`);
      break;
    case 'manual_mode':
      console.log(`Manual mode: ${event.enabled}`);
      break;
    case 'show_thinking':
      console.log(`Show thinking: ${event.enabled}`);
      break;
    case 'exit':
      console.log(`Exited with code ${event.code}`);
      break;
  }
});
```

---

## Configuration API

### `Config` Class

Manage YAML configuration files.

```typescript
import { Config } from 'claw-relay';

const config = new Config();
const cfg = await config.load('~/.claw-relay/config.yaml');
```

#### Methods

##### `load(path?: string): Promise<RelayConfig>`
Load configuration from YAML file. Falls back to defaults if file not found.

```typescript
const cfg = await config.load();  // Uses default path
// or
const cfg = await config.load('/custom/path/config.yaml');
```

##### `getDefaultPath(): string`
Get the default config file path.

```typescript
const path = config.getDefaultPath();
// Returns: ~/.claw-relay/config.yaml
```

##### `ensureConfigDir(): Promise<void>`
Create the config directory if it doesn't exist.

```typescript
await config.ensureConfigDir();
```

##### `writeDefault(): Promise<void>`
Write default configuration to the default path.

```typescript
await config.writeDefault();
```

##### `validate(config: RelayConfig): boolean`
Validate a configuration object.

```typescript
const isValid = config.validate(myConfig);
if (!isValid) {
  console.error("Config validation failed");
}
```

---

## Types & Interfaces

### `RelayConfig`

Top-level configuration object.

```typescript
interface RelayConfig {
  /**
   * Path or command name of the Claude Code binary.
   * @default "claude"
   */
  claudeBinary: string;

  /**
   * Extra CLI args forwarded to Claude Code on every invocation.
   */
  claudeArgs: string[];

  /**
   * Ordered list of auto-approve rules. First match wins.
   */
  rules: ApproveRule[];

  /**
   * Start in manual mode (no auto-approvals).
   * @default false
   */
  manualMode: boolean;

  /**
   * Show Claude's extended thinking output.
   * @default false
   */
  showThinking: boolean;

  /**
   * Log file path. Empty string disables logging.
   * @default ~/.claw-relay/relay.log
   */
  logFile: string;

  /**
   * Log level.
   * @default "info"
   */
  logLevel: "debug" | "info" | "warn" | "error";
}
```

### `ApproveRule`

Rule for auto-approval.

```typescript
interface ApproveRule {
  /**
   * Glob or regex pattern matched against the prompt text.
   */
  pattern: string;

  /**
   * Whether to auto-approve when the pattern matches.
   */
  approve: boolean;

  /**
   * Optional human-readable label for logging.
   */
  label?: string;
}
```

### `RelayState`

Current state of the relay.

```typescript
interface RelayState {
  manualMode: boolean;      // Manual mode enabled
  showThinking: boolean;    // Show thinking output
  running: boolean;         // Relay is running
  pid: number | undefined;  // Process ID of Claude Code
}
```

### `RelayEvent`

Events emitted by the relay.

```typescript
type RelayEvent =
  | {
      type: "output";
      data: string;
    }
  | {
      type: "prompt_detected";
      text: string;
      autoApproved: boolean;
    }
  | {
      type: "thinking";
      text: string;
    }
  | {
      type: "manual_mode";
      enabled: boolean;
    }
  | {
      type: "show_thinking";
      enabled: boolean;
    }
  | {
      type: "exit";
      code: number;
    };
```

### `RelayEventListener`

Callback signature for relay event listeners.

```typescript
type RelayEventListener = (event: RelayEvent) => void;
```

---

## Usage Examples

### Example 1: Basic Usage

```typescript
import { Relay, Config } from 'claw-relay';

async function main() {
  const config = new Config();
  const cfg = await config.load();
  
  const relay = new Relay({
    config: cfg,
    initialPrompt: "Build a todo app"
  });
  
  relay.onEvent((event) => {
    if (event.type === 'output') {
      process.stdout.write(event.data);
    }
  });
  
  await relay.start();
}

main().catch(console.error);
```

### Example 2: Custom Configuration

```typescript
import { Relay } from 'claw-relay';

const customConfig = {
  claudeBinary: "claude",
  claudeArgs: [],
  rules: [
    { pattern: "install", approve: true, label: "Allow installs" },
    { pattern: "delete", approve: false, label: "Block deletions" }
  ],
  manualMode: false,
  showThinking: true,
  logFile: "/tmp/relay.log",
  logLevel: "debug"
};

const relay = new Relay({ config: customConfig });
await relay.start();
```

### Example 3: Event-Driven with Manual Control

```typescript
import { Relay, Config } from 'claw-relay';
import * as readline from 'readline';

async function main() {
  const config = new Config();
  const cfg = await config.load();
  
  const relay = new Relay({ config: cfg, initialPrompt: "Build an API" });
  
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  relay.onEvent((event) => {
    if (event.type === 'prompt_detected' && !event.autoApproved) {
      rl.question(`Approve? [y/n]: `, (answer) => {
        relay.sendInput(answer === 'y' ? 'y\n' : 'n\n');
      });
    } else if (event.type === 'output') {
      process.stdout.write(event.data);
    }
  });
  
  await relay.start();
  rl.close();
}

main().catch(console.error);
```

### Example 4: Programmatic Relay Control

```typescript
import { Relay, Config } from 'claw-relay';

async function buildAndTest() {
  const relay = new Relay({
    config: await new Config().load(),
    initialPrompt: `
      1. Create src/main.ts
      2. Add TypeScript types
      3. Write tests
      4. Run npm test
    `
  });
  
  let autoApprovalCount = 0;
  
  relay.onEvent((event) => {
    if (event.type === 'prompt_detected' && event.autoApproved) {
      autoApprovalCount++;
      console.log(`[AUTO] Approval #${autoApprovalCount}: ${event.text.substring(0, 50)}`);
    }
  });
  
  await relay.start();
  
  const state = relay.getState();
  console.log(`Finished. Final state:`, state);
}

buildAndTest().catch(console.error);
```

---

## Error Handling

### Common Errors

```typescript
try {
  const relay = new Relay({ config });
  await relay.start();
} catch (error) {
  if (error.code === 'ENOENT') {
    console.error("Claude Code not found. Install it first.");
  } else if (error.code === 'PERMISSION_DENIED') {
    console.error("Permission denied running Claude Code.");
  } else {
    console.error("Unexpected error:", error.message);
  }
}
```

### Graceful Shutdown

```typescript
const relay = new Relay({ config });

process.on('SIGINT', async () => {
  console.log("Shutting down...");
  await relay.shutdown();
  process.exit(0);
});

await relay.start();
```

---

## Advanced Topics

### Custom Auto-Approval Logic

You can extend the relay with custom approval logic:

```typescript
class SmartRelay extends Relay {
  protected checkAutoApprove(promptText: string): boolean {
    // Custom logic here
    if (promptText.includes("dangerous")) {
      return false;  // Never auto-approve dangerous operations
    }
    return super.checkAutoApprove(promptText);
  }
}
```

### Metrics & Logging

```typescript
relay.onEvent((event) => {
  if (event.type === 'prompt_detected') {
    metrics.prompts.total++;
    if (event.autoApproved) {
      metrics.prompts.autoApproved++;
    }
  } else if (event.type === 'exit') {
    metrics.exitCode = event.code;
  }
});
```

---

## CLI vs Programmatic API

| Use Case | Recommended |
|----------|-------------|
| One-off tasks | CLI (`claw-relay "prompt"`) |
| Scripting / automation | Programmatic API |
| Custom approval logic | Programmatic API |
| Integration with tools | Programmatic API |
| Learning / testing | CLI |

---

## Versioning

Current version: **1.0.0**

Stable API. No breaking changes planned for v1.x.

---

## Support

- **Issues:** https://github.com/ethclawjack/claw-claude-code-relay/issues
- **Discussions:** https://github.com/ethclawjack/claw-claude-code-relay/discussions
- **Documentation:** https://github.com/ethclawjack/claw-claude-code-relay#readme
