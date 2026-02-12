#!/usr/bin/env node

/**
 * Command-line interface for claw-claude-code-relay.
 * Handles argument parsing, config loading, and relay invocation.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { Relay } from './relay';
import { Config } from './config';
import { logger } from './logger';

interface CliOptions {
  help: boolean;
  version: boolean;
  config?: string;
  verbose?: boolean;
  manualMode?: boolean;
}

class CLI {
  private config: Config;

  constructor() {
    this.config = new Config();
  }

  /**
   * Print help message.
   */
  printHelp(): void {
    console.log(`
claw-relay - Claude Code Relay for OpenClaw

USAGE:
  claw-relay [OPTIONS] [PROMPT]

OPTIONS:
  -h, --help              Show this help message
  -v, --version           Show version
  -c, --config <path>     Load config from specific file
  --verbose               Enable verbose logging
  -m, --manual-mode       Start in manual mode (no auto-approval)

EXAMPLES:
  # Run with a prompt
  claw-relay "Build a REST API"

  # Run with custom config
  claw-relay -c ~/.claw-relay/aggressive.yaml "Build a CLI tool"

  # Run with manual mode enabled
  claw-relay -m "Something tricky"

HOTKEYS:
  Ctrl+O  Toggle Claude's thinking output
  Ctrl+M  Toggle manual mode (auto-approval on/off)

CONFIG:
  Config file: ~/.claw-relay/config.yaml
  See example configs in ~/.claw-relay/examples/

For more info, visit: https://github.com/ethclawjack/claw-claude-code-relay
`);
  }

  /**
   * Print version.
   */
  printVersion(): void {
    const pkg = require('../package.json');
    console.log(`claw-relay v${pkg.version}`);
  }

  /**
   * Parse command-line arguments.
   */
  parseArgs(argv: string[]): { options: CliOptions; prompt?: string } {
    const options: CliOptions = {
      help: false,
      version: false,
    };

    let prompt: string | undefined;
    let i = 0;

    while (i < argv.length) {
      const arg = argv[i];

      if (arg === '-h' || arg === '--help') {
        options.help = true;
      } else if (arg === '-v' || arg === '--version') {
        options.version = true;
      } else if (arg === '-c' || arg === '--config') {
        options.config = argv[++i];
      } else if (arg === '--verbose') {
        options.verbose = true;
      } else if (arg === '-m' || arg === '--manual-mode') {
        options.manualMode = true;
      } else if (!arg.startsWith('-')) {
        // Remaining arguments form the prompt
        prompt = argv.slice(i).join(' ');
        break;
      }

      i++;
    }

    return { options, prompt };
  }

  /**
   * Main CLI entry point.
   */
  async run(argv: string[]): Promise<number> {
    try {
      const { options, prompt } = this.parseArgs(argv);

      if (options.help) {
        this.printHelp();
        return 0;
      }

      if (options.version) {
        this.printVersion();
        return 0;
      }

      if (options.verbose) {
        process.env.LOG_LEVEL = 'debug';
      }

      // Load configuration
      const configPath = options.config || this.config.getDefaultPath();
      const cfg = await this.config.load(configPath);

      // Validate loaded config
      if (!cfg.claudeBinary) {
        throw new Error('claudeBinary not configured');
      }

      // Create and start relay
      const relay = new Relay({
        config: cfg,
        cwd: process.cwd(),
        initialPrompt: prompt,
      });

      // Override manual mode if specified
      if (options.manualMode) {
        const state = relay.getState();
        state.manualMode = true;
      }

      // Set up event listeners
      relay.onEvent((event) => {
        if (event.type === 'output') {
          process.stdout.write(event.data);
        } else if (event.type === 'prompt_detected') {
          if (event.autoApproved) {
            logger.info(`[AUTO-APPROVED] ${event.text.substring(0, 60)}`);
          } else {
            console.error(`\n[PROMPT] ${event.text}\n`);
          }
        } else if (event.type === 'thinking') {
          if (relay.getState().showThinking) {
            console.error(`\n[THINKING]\n${event.text}\n[END THINKING]\n`);
          }
        } else if (event.type === 'manual_mode') {
          console.error(`\n[MODE] Manual mode: ${event.enabled ? 'ON' : 'OFF'}\n`);
        } else if (event.type === 'show_thinking') {
          console.error(`\n[MODE] Show thinking: ${event.enabled ? 'ON' : 'OFF'}\n`);
        } else if (event.type === 'exit') {
          logger.info(`Claude Code exited with code ${event.code}`);
        }
      });

      // Handle process termination
      process.on('SIGINT', async () => {
        logger.info('Received SIGINT, shutting down');
        await relay.shutdown();
        process.exit(0);
      });

      process.on('SIGTERM', async () => {
        logger.info('Received SIGTERM, shutting down');
        await relay.shutdown();
        process.exit(0);
      });

      // Start the relay
      await relay.start();

      // Wait indefinitely (relay will emit exit event when Claude Code exits)
      await new Promise(() => {
        // Keep the process alive until relay exits
      });

      return 0; // Should not reach here unless relay exits
    } catch (error) {
      logger.error(`CLI error: ${error}`);
      console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
      return 1;
    }
  }
}

// Run CLI if this is the main module
if (require.main === module) {
  const cli = new CLI();
  const args = process.argv.slice(2);
  cli.run(args).then((code) => process.exit(code));
}

export { CLI };
