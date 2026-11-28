import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { InputManager } from '../src/player/InputManager';

describe('InputManager Q key repeat protection', () => {
  const listeners = new Map<string, Set<(event: unknown) => void>>();

  const addListener = (type: string, fn: (event: unknown) => void) => {
    let set = listeners.get(type);
    if (!set) {
      set = new Set();
      listeners.set(type, set);
    }
    set.add(fn);
  };

  const removeListener = (type: string, fn: (event: unknown) => void) => {
    listeners.get(type)?.delete(fn);
  };

  const dispatch = (type: string, event: unknown) => {
    for (const fn of listeners.get(type) ?? []) {
      fn(event);
    }
  };

  beforeEach(() => {
    listeners.clear();
    vi.stubGlobal('window', {
      addEventListener: addListener,
      removeEventListener: removeListener,
    });
    vi.stubGlobal('document', {
      pointerLockElement: null,
      addEventListener: addListener,
      removeEventListener: removeListener,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    listeners.clear();
  });

  it('invokes reality toggle (Q) and interact (E) handlers once per physical press and ignores key repeat', () => {
    const fakeCanvas = {} as HTMLElement;
    const input = new InputManager(fakeCanvas);
    const onToggle = vi.fn();
    const onInteract = vi.fn();

    input.setRealityToggleHandler(onToggle);
    input.setInteractHandler(onInteract);
    input.attach();

    dispatch('keydown', { code: 'KeyQ', repeat: false });
    dispatch('keydown', { code: 'KeyQ', repeat: true });
    dispatch('keydown', { code: 'KeyQ', repeat: true });
    expect(onToggle).toHaveBeenCalledTimes(1);

    dispatch('keydown', { code: 'KeyE', repeat: false });
    dispatch('keydown', { code: 'KeyE', repeat: true });
    expect(onInteract).toHaveBeenCalledTimes(1);

    dispatch('keyup', { code: 'KeyQ' });
    dispatch('keydown', { code: 'KeyQ', repeat: false });
    dispatch('keyup', { code: 'KeyE' });
    dispatch('keydown', { code: 'KeyE', repeat: false });
    expect(onToggle).toHaveBeenCalledTimes(2);
    expect(onInteract).toHaveBeenCalledTimes(2);

    input.detach();
  });
});
