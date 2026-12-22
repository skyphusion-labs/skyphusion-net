// Controls for scripts/check-bindings.mjs (skyphusion-net#200): the gate must pass an assets-only
// config and fail each extra binding. Pure: no build, no server, no network.
import { describe, it, expect } from 'vitest';
import { checkBindings } from './scripts/check-bindings.mjs';

describe('check-bindings', () => {
  it('passes an assets-only config, and a config with no env', () => {
    expect(checkBindings('default', { env: { ASSETS: { type: 'assets' } } })).toEqual([]);
    expect(checkBindings('default', {})).toEqual([]);
  });

  it('fails the bindings the adapter added at d5a819a4', () => {
    const env = { ASSETS: { type: 'assets' }, SESSION: { type: 'kv' }, IMAGES: { type: 'images' } };
    expect(checkBindings('default', { env })).toEqual([
      'default: declares binding SESSION (kv); only ASSETS is allowed',
      'default: declares binding IMAGES (images); only ASSETS is allowed',
    ]);
  });

  it('fails another binding that takes the ASSETS name', () => {
    expect(checkBindings('default', { env: { ASSETS: { type: 'kv' } } })).toEqual([
      'default: declares binding ASSETS (kv); only ASSETS is allowed',
    ]);
  });
});
