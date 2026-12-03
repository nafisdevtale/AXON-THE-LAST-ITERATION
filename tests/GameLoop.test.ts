import { describe, expect, it, vi } from 'vitest';
import { GameLoop } from '../src/core/GameLoop';
import { TimeManager } from '../src/core/TimeManager';

describe('GameLoop & TimeManager fixed-timestep behaviour', () => {
  it('runs exact 60 Hz fixed updates across irregular frame intervals', () => {
    const fixedDts: number[] = [];
    const renderCalls: number[] = [];
    const loop = new GameLoop(
      {
        onFixedUpdate: (dt) => fixedDts.push(dt),
        onRender: (_alpha, frameDelta) => renderCalls.push(frameDelta),
      },
      new TimeManager({ fixedDt: 1 / 60, maxFrameDelta: 0.05, maxSubStepsPerFrame: 4 }),
    );

    // First tick initializes reference clock with 0 steps
    loop.tick(1000);
    expect(fixedDts.length).toBe(0);

    // +10 ms -> 0 steps (accumulates 0.010s)
    loop.tick(1010);
    expect(fixedDts.length).toBe(0);

    // +25 ms -> total 35 ms -> 2 fixed steps (33.33 ms), ~1.67 ms remainder
    loop.tick(1035);
    expect(fixedDts.length).toBe(2);
    expect(fixedDts[0]).toBeCloseTo(1 / 60, 6);
    expect(renderCalls.length).toBe(3);
  });

  it('clamps large frame delays to prevent unbounded catch-up updates', () => {
    const onFixedUpdate = vi.fn();
    const onRender = vi.fn();
    const loop = new GameLoop(
      { onFixedUpdate, onRender },
      new TimeManager({ fixedDt: 1 / 60, maxFrameDelta: 0.05, maxSubStepsPerFrame: 4 }),
    );

    loop.tick(0);
    // Simulate a 5-second tab freeze (would be 300 steps if unclamped!)
    loop.tick(5000);

    // Clamped to 0.05s = 3 steps at 60 Hz (never exceeds maxSubStepsPerFrame)
    expect(onFixedUpdate).toHaveBeenCalledTimes(3);
    expect(loop.time.simulationTime).toBeCloseTo(3 / 60, 6);
  });

  it('skips simulation updates while paused without accumulating backlog', () => {
    let paused = false;
    const onFixedUpdate = vi.fn();
    const loop = new GameLoop(
      {
        onFixedUpdate,
        onRender: () => {},
        isPaused: () => paused,
      },
      new TimeManager({ fixedDt: 1 / 60, maxFrameDelta: 0.05, maxSubStepsPerFrame: 4 }),
    );

    loop.tick(0);
    paused = true;
    loop.tick(100);
    loop.tick(200);
    expect(onFixedUpdate).not.toHaveBeenCalled();

    paused = false;
    loop.tick(220); // 20 ms -> 1 step only, no backlog from paused period
    expect(onFixedUpdate).toHaveBeenCalledTimes(1);
  });

  it('delivers bounded positive presentationDelta while gameplay simulation is paused and resets cleanly on resetClock', () => {
    let paused = true;
    const onFixedUpdate = vi.fn();
    const renderEvents: Array<{ alpha: number; frameDelta: number; presentationDelta: number }> = [];

    const loop = new GameLoop(
      {
        onFixedUpdate,
        onRender: (alpha, frameDelta, presentationDelta) => {
          renderEvents.push({ alpha, frameDelta, presentationDelta });
        },
        isPaused: () => paused,
      },
      new TimeManager({ fixedDt: 1 / 60, maxFrameDelta: 0.05, maxSubStepsPerFrame: 4 }),
    );

    // Baseline tick produces zero deltas
    loop.tick(1000);
    expect(renderEvents[0]).toEqual({ alpha: 0, frameDelta: 0, presentationDelta: 0 });

    // Normal 16ms frame while paused: simulation delta stays 0, presentation delta is 0.016s
    loop.tick(1016);
    expect(onFixedUpdate).not.toHaveBeenCalled();
    expect(renderEvents[1]!.frameDelta).toBe(0);
    expect(renderEvents[1]!.presentationDelta).toBeCloseTo(0.016, 6);

    // Huge 10-second gap while paused clamps presentationDelta to maxFrameDelta (0.05s)
    loop.tick(11016);
    expect(onFixedUpdate).not.toHaveBeenCalled();
    expect(renderEvents[2]!.frameDelta).toBe(0);
    expect(renderEvents[2]!.presentationDelta).toBeCloseTo(0.05, 6);

    // resetClock() (e.g. hidden-tab recovery) absorbs the next timestamp with zero catch-up jump
    loop.resetClock();
    loop.tick(45000);
    expect(renderEvents[3]).toEqual({ alpha: 0, frameDelta: 0, presentationDelta: 0 });

    // Subsequent frame resumes smoothly
    loop.tick(45020);
    expect(renderEvents[4]!.frameDelta).toBe(0);
    expect(renderEvents[4]!.presentationDelta).toBeCloseTo(0.02, 6);
    expect(loop.time.simulationTime).toBe(0);
    expect(loop.time.fixedStepCount).toBe(0);

    // Unpausing runs simulation cleanly with no paused-period backlog
    paused = false;
    loop.tick(45040); // 20 ms -> 1 fixed step
    expect(onFixedUpdate).toHaveBeenCalledTimes(1);
    expect(renderEvents[5]!.frameDelta).toBeCloseTo(0.02, 6);
    expect(renderEvents[5]!.presentationDelta).toBeCloseTo(0.02, 6);
  });
});
