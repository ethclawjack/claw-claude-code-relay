/**
 * Core types for claw-claude-code-relay.
 */

/** A rule that determines whether to auto-approve a detected prompt. */
export interface ApproveRule {
  /** Glob or regex pattern matched against the prompt text. */
  pattern: string;
  /** Whether to auto-approve when the pattern matches. */
  approve: boolean;
  /** Optional human-readable label for logging. */
  label?: string;
}

/** Top-level configuration stored in ~/.claw-relay/config.yaml */
export interface RelayConfig {
  /**
   * Path (or command name) of the Claude Code binary.
   * @default "claude"
   */
  claudeBinary: string;

  /**
   * Extra CLI args forwarded to Claude Code on every invocation.
   */
  claudeArgs: string[];

  /**
   * Ordered list of auto-approve rules.  First match wins.
   * If no rule matches, the prompt is forwarded to the user.
   */
  rules: ApproveRule[];

  /**
   * When true, start in manual mode (no auto-approvals).
   * Toggle at runtime with Ctrl+M.
   * @default false
   */
  manualMode: boolean;

  /**
   * When true, show Claude's extended thinking output.
   * Toggle at runtime with Ctrl+O.
   * @default false
   */
  showThinking: boolean;

  /**
   * Log file path. Set to empty string to disable file logging.
   * @default "~/.claw-relay/relay.log"
   */
  logFile: string;

  /**
   * Log level.
   * @default "info"
   */
  logLevel: "debug" | "info" | "warn" | "error";
}

/** Events emitted by the relay engine. */
export type RelayEvent =
  | { type: "output"; data: string }
  | { type: "prompt_detected"; text: string; autoApproved: boolean }
  | { type: "thinking"; text: string }
  | { type: "manual_mode"; enabled: boolean }
  | { type: "show_thinking"; enabled: boolean }
  | { type: "exit"; code: number };

/** Callback signature for relay event listeners. */
export type RelayEventListener = (event: RelayEvent) => void;

/** Options passed when constructing the Relay engine. */
export interface RelayOptions {
  /** Resolved configuration. */
  config: RelayConfig;
  /** Working directory for the spawned Claude Code process. */
  cwd?: string;
  /** Initial prompt to send to Claude Code (the user's task). */
  initialPrompt?: string;
  /** Environment variables to forward. */
  env?: Record<string, string>;
  /** Columns for the PTY. */
  cols?: number;
  /** Rows for the PTY. */
  rows?: number;
}

/** Represents the current mode state of the relay. */
export interface RelayState {
  manualMode: boolean;
  showThinking: boolean;
  running: boolean;
  pid: number | undefined;
}
