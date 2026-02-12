/**
 * Configuration management for claw-claude-code-relay.
 * Loads and validates configuration from ~/.claw-relay/config.yaml
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import * as yaml from 'yaml';
import { RelayConfig } from './types';
import { logger } from './logger';

const DEFAULT_CONFIG_DIR = path.join(os.homedir(), '.claw-relay');
const DEFAULT_CONFIG_FILE = path.join(DEFAULT_CONFIG_DIR, 'config.yaml');
const DEFAULT_LOG_FILE = path.join(DEFAULT_CONFIG_DIR, 'relay.log');

const DEFAULT_CONFIG: RelayConfig = {
  claudeBinary: 'claude',
  claudeArgs: [],
  rules: [
    {
      pattern: 'create|write',
      approve: true,
      label: 'Auto-approve file creation',
    },
    {
      pattern: 'pip install|npm install',
      approve: true,
      label: 'Auto-approve package installation',
    },
  ],
  manualMode: false,
  showThinking: false,
  logFile: DEFAULT_LOG_FILE,
  logLevel: 'info',
};

export class Config {
  /**
   * Get the default config file path.
   */
  getDefaultPath(): string {
    return DEFAULT_CONFIG_FILE;
  }

  /**
   * Load configuration from a YAML file.
   * Falls back to defaults if file doesn't exist.
   */
  async load(configPath: string = DEFAULT_CONFIG_FILE): Promise<RelayConfig> {
    try {
      // Try to read the config file
      const content = await fs.readFile(configPath, 'utf-8');
      const loaded = yaml.parse(content) as Partial<RelayConfig>;

      logger.info(`Loaded config from ${configPath}`);

      // Merge with defaults
      return this.mergeWithDefaults(loaded);
    } catch (error) {
      if ((error as any).code === 'ENOENT') {
        logger.info(`Config file not found at ${configPath}, using defaults`);
        return DEFAULT_CONFIG;
      }

      logger.error(`Failed to load config: ${error}`);
      throw error;
    }
  }

  /**
   * Merge loaded config with defaults.
   */
  private mergeWithDefaults(loaded: Partial<RelayConfig>): RelayConfig {
    return {
      claudeBinary: loaded.claudeBinary || DEFAULT_CONFIG.claudeBinary,
      claudeArgs: loaded.claudeArgs || DEFAULT_CONFIG.claudeArgs,
      rules: loaded.rules || DEFAULT_CONFIG.rules,
      manualMode: loaded.manualMode ?? DEFAULT_CONFIG.manualMode,
      showThinking: loaded.showThinking ?? DEFAULT_CONFIG.showThinking,
      logFile: loaded.logFile || DEFAULT_CONFIG.logFile,
      logLevel: (loaded.logLevel as any) || DEFAULT_CONFIG.logLevel,
    };
  }

  /**
   * Ensure config directory exists.
   */
  async ensureConfigDir(): Promise<void> {
    try {
      await fs.mkdir(DEFAULT_CONFIG_DIR, { recursive: true });
      logger.info(`Config directory ensured at ${DEFAULT_CONFIG_DIR}`);
    } catch (error) {
      logger.error(`Failed to create config directory: ${error}`);
      throw error;
    }
  }

  /**
   * Write a default config file.
   */
  async writeDefault(): Promise<void> {
    await this.ensureConfigDir();

    const configPath = DEFAULT_CONFIG_FILE;
    const content = yaml.stringify(DEFAULT_CONFIG, { indent: 2 });

    try {
      await fs.writeFile(configPath, content, { mode: 0o600 });
      logger.info(`Wrote default config to ${configPath}`);
    } catch (error) {
      logger.error(`Failed to write default config: ${error}`);
      throw error;
    }
  }

  /**
   * Validate a config object.
   */
  validate(config: RelayConfig): boolean {
    if (!config.claudeBinary) {
      logger.error('claudeBinary is required');
      return false;
    }

    if (!Array.isArray(config.rules)) {
      logger.error('rules must be an array');
      return false;
    }

    for (const rule of config.rules) {
      if (!rule.pattern || typeof rule.approve !== 'boolean') {
        logger.error('Each rule must have pattern and approve');
        return false;
      }
    }

    return true;
  }
}
