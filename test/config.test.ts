/**
 * Tests for configuration management.
 */

import { expect } from 'chai';
import { Config } from '../src/config';

describe('Config', () => {
  const config = new Config();

  it('should have a default config path', () => {
    const path = config.getDefaultPath();
    expect(path).to.include('.claw-relay');
    expect(path).to.include('config.yaml');
  });

  it('should load default config when file not found', async () => {
    const cfg = await config.load('/nonexistent/path.yaml');

    expect(cfg).to.have.property('claudeBinary');
    expect(cfg).to.have.property('claudeArgs');
    expect(cfg).to.have.property('rules');
    expect(cfg.claudeBinary).to.equal('claude');
  });

  it('should have default rules', async () => {
    const cfg = await config.load('/nonexistent/path.yaml');

    expect(cfg.rules).to.be.an('array');
    expect(cfg.rules.length).to.be.greaterThan(0);
    expect(cfg.rules[0]).to.have.property('pattern');
    expect(cfg.rules[0]).to.have.property('approve');
  });

  it('should validate correct config', () => {
    const validConfig = {
      claudeBinary: 'claude',
      claudeArgs: [],
      rules: [{ pattern: 'test', approve: true }],
      manualMode: false,
      showThinking: false,
      logFile: '',
      logLevel: 'info' as const,
    };

    expect(config.validate(validConfig)).to.be.true;
  });

  it('should reject config without claudeBinary', () => {
    const invalidConfig = {
      claudeBinary: '',
      claudeArgs: [],
      rules: [],
      manualMode: false,
      showThinking: false,
      logFile: '',
      logLevel: 'info' as const,
    };

    expect(config.validate(invalidConfig)).to.be.false;
  });

  it('should reject config with invalid rules', () => {
    const invalidConfig = {
      claudeBinary: 'claude',
      claudeArgs: [],
      rules: [{ pattern: 'test' }] as any,
      manualMode: false,
      showThinking: false,
      logFile: '',
      logLevel: 'info' as const,
    };

    expect(config.validate(invalidConfig)).to.be.false;
  });
});
