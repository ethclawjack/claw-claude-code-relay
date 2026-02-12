/**
 * Core relay engine for claw-claude-code-relay.
 * Spawns Claude Code in a PTY and handles I/O, hotkeys, and auto-approval.
 */

import { spawn, ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import * as fs from 'fs/promises';
import * as readline from 'readline';
import * as pty from 'node-pty';
import { RelayConfig, RelayEvent, RelayEventListener, RelayOptions, RelayState } from './types';
import { logger } from './logger';

const HOTKEY_SHOW_THINKING = '\u0003O'; // Ctrl+O
const HOTKEY_MANUAL_MODE = '\u0003M'; // Ctrl+M

export class Relay extends EventEmitter {
  private process: ChildProcess | null = null;
  private config: RelayConfig;
  private cwd: string;
  private initialPrompt?: string;
  private env: NodeJS.ProcessEnv;
  private cols: number = 120;
  private rows: number = 40;

  private state: RelayState = {
    manualMode: false,
    showThinking: false,
    running: false,
    pid: undefined,
  };

  private rl: readline.Interface | null = null;

  constructor(options: RelayOptions) {
    super();
    this.config = options.config;
    this.cwd = options.cwd || process.cwd();
    this.initialPrompt = options.initialPrompt;
    this.env = { ...process.env, ...options.env };
    this.cols = options.cols || 120;
    this.rows = options.rows || 40;
  }

  /**
   * Start the relay, spawning Claude Code and setting up I/O handlers.
   */
  async start(): Promise<void> {
    try {
      logger.info(`Starting Claude Code relay in ${this.cwd}`);

      // Build Claude Code command
      const args = [...this.config.claudeArgs];
      if (this.initialPrompt) {
        args.push(this.initialPrompt);
      }

      // Spawn with PTY using node-pty
      const ptyProcess = pty.spawn(this.config.claudeBinary, args, {
        name: 'xterm-256color',
        cols: this.cols,
        rows: this.rows,
        cwd: this.cwd,
        env: this.env,
      });

      this.process = ptyProcess as any;
      this.state.running = true;
      this.state.pid = ptyProcess.pid;

      logger.info(`Claude Code spawned with PID ${ptyProcess.pid}`);
      this.emit('event', { type: 'output', data: `[claw-relay] Claude Code started (PID ${ptyProcess.pid})\n` });

      // Handle output from PTY
      ptyProcess.onData((data: string) => {
        this.handleOutput(Buffer.from(data));
      });

      // Handle process exit
      ptyProcess.onExit(({ exitCode }: { exitCode: number }) => {
        this.state.running = false;
        logger.info(`Claude Code exited with code ${exitCode}`);
        this.emit('event', { type: 'exit', code: exitCode || 0 });
      });

      // Set up hotkey handler for stdin
      this.setupHotkeyHandler();
    } catch (error) {
      logger.error(`Failed to start Claude Code: ${error}`);
      throw error;
    }
  }

  /**
   * Handle output from Claude Code, detecting prompts and applying auto-approval.
   */
  private handleOutput(data: Buffer): void {
    const text = data.toString();
    logger.debug(`Output: ${text.substring(0, 100)}`);

    // Emit raw output
    this.emit('event', { type: 'output', data: text });

    // Check for Claude Code prompts
    if (this.isPrompt(text)) {
      const autoApproved = this.checkAutoApprove(text);
      logger.info(`Prompt detected: ${text.substring(0, 80)}`);
      this.emit('event', {
        type: 'prompt_detected',
        text: text.trim(),
        autoApproved,
      });

      if (autoApproved && !this.state.manualMode) {
        // Auto-approve by sending "yes" answer
        this.sendInput('y\n');
      }
    }

    // Check for thinking blocks
    if (text.includes('<thinking>') || text.includes('Thinking:')) {
      const thinkingMatch = text.match(/<thinking>([\s\S]*?)<\/thinking>/);
      if (thinkingMatch && this.state.showThinking) {
        this.emit('event', {
          type: 'thinking',
          text: thinkingMatch[1],
        });
      }
    }
  }

  /**
   * Determine if the output is a prompt that needs approval.
   */
  private isPrompt(text: string): boolean {
    // Common patterns in Claude Code prompts
    const patterns = [
      /Do you want to (create|edit|delete|run)/i,
      /Approve (this|the) (action|change)/i,
      /❯\s*\d+\.\s*(Yes|No)/,
      /^\?/m,
    ];

    return patterns.some((p) => p.test(text));
  }

  /**
   * Check if a prompt should be auto-approved based on configured rules.
   */
  private checkAutoApprove(promptText: string): boolean {
    if (this.state.manualMode) {
      return false;
    }

    for (const rule of this.config.rules) {
      const regex = new RegExp(rule.pattern, 'i');
      if (regex.test(promptText)) {
        logger.info(`Auto-approval rule matched: ${rule.label || rule.pattern}`);
        return rule.approve;
      }
    }

    return false;
  }

  /**
   * Set up handler for interactive hotkeys.
   */
  private setupHotkeyHandler(): void {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    process.stdin.on('keypress', (str: string, key: any) => {
      if (key && key.ctrl) {
        if (key.name === 'o') {
          this.toggleThinking();
        } else if (key.name === 'm') {
          this.toggleManualMode();
        }
      }
    });
  }

  /**
   * Toggle display of Claude's thinking output.
   */
  private toggleThinking(): void {
    this.state.showThinking = !this.state.showThinking;
    logger.info(`Show thinking: ${this.state.showThinking}`);
    this.emit('event', {
      type: 'show_thinking',
      enabled: this.state.showThinking,
    });
  }

  /**
   * Toggle manual mode (disable auto-approval).
   */
  private toggleManualMode(): void {
    this.state.manualMode = !this.state.manualMode;
    logger.info(`Manual mode: ${this.state.manualMode}`);
    this.emit('event', {
      type: 'manual_mode',
      enabled: this.state.manualMode,
    });
  }

  /**
   * Send input to Claude Code process.
   */
  sendInput(input: string): void {
    if (this.process && (this.process as any).write) {
      (this.process as any).write(input);
    }
  }

  /**
   * Get the current state of the relay.
   */
  getState(): RelayState {
    return { ...this.state };
  }

  /**
   * Gracefully shutdown the relay.
   */
  async shutdown(): Promise<void> {
    logger.info('Shutting down relay');

    if (this.rl) {
      this.rl.close();
    }

    if (this.process && this.state.pid) {
      try {
        // For node-pty, kill the process directly
        process.kill(this.state.pid, 'SIGTERM');
        await new Promise((resolve) => setTimeout(resolve, 1000));
        
        if (this.state.running) {
          process.kill(this.state.pid, 'SIGKILL');
        }
      } catch (error) {
        logger.debug(`Error killing process: ${error}`);
      }
    }

    this.state.running = false;
  }

  /**
   * Register an event listener.
   */
  onEvent(listener: RelayEventListener): void {
    this.on('event', listener);
  }
}
