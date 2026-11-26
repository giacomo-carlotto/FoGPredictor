import { describe, it, expect } from 'vitest';
import { resolveFall, resolveCue } from './demo';
describe('University simulation boundaries', () => {
  it('never makes a real emergency call', () => {
    expect(resolveFall('call').realCall).toBe(false);
    expect(resolveFall('cancel').realCall).toBe(false);
  });
  it('records a completed simulated cue in the current demo session', () => {
    expect(resolveCue(0)).toEqual({ events: 1, screen: 'home' });
  });
});