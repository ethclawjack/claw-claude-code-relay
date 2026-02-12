/**
 * Tests for the relay engine.
 */

import { expect } from 'chai';
import { Relay } from '../src/relay';
import { RelayConfig } from '../src/types';

describe('Relay', () => {
  const mockConfig: RelayConfig = {
    claudeBinary: 'echo',
    claudeArgs: ['test'],
    rules: [
      { pattern: 'create', approve: true },
      { pattern: 'delete', approve: false },
    ],
    manualMode: false,
    showThinking: false,
    logFile: '',
    logLevel: 'error',
  };

  it('should initialize with valid config', () => {
    const relay = new Relay({ config: mockConfig });
    expect(relay).to.exist;

    const state = relay.getState();
    expect(state.manualMode).to.equal(false);
    expect(state.showThinking).to.equal(false);
    expect(state.running).to.equal(false);
  });

  it('should return correct state', () => {
    const relay = new Relay({ config: mockConfig });
    const state = relay.getState();

    expect(state).to.have.property('manualMode');
    expect(state).to.have.property('showThinking');
    expect(state).to.have.property('running');
    expect(state).to.have.property('pid');
  });

  it('should have correct initial state values', () => {
    const relay = new Relay({ config: mockConfig });
    const state = relay.getState();

    expect(state.manualMode).to.be.false;
    expect(state.showThinking).to.be.false;
    expect(state.running).to.be.false;
    expect(state.pid).to.be.undefined;
  });
});
