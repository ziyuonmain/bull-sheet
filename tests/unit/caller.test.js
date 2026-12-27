import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

// Mock browser APIs for Node environment
if (!globalThis.localStorage) {
  const storeMap = new Map();
  globalThis.localStorage = {
    getItem: (k) => storeMap.get(k) || null,
    setItem: (k, v) => storeMap.set(k, String(v)),
    removeItem: (k) => storeMap.delete(k),
    clear: () => storeMap.clear()
  };
}

class MockAudio {
  constructor(src) {
    this.src = src;
    this.volume = 1;
    this.currentTime = 0;
    this.paused = true;
    this.ended = false;
    this.onended = null;
    this.onerror = null;
  }
  play() {
    this.paused = false;
    this.ended = false;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
}

class MockUtterance {
  constructor(text) {
    this.text = text;
    this.lang = 'en-GB';
    this.rate = 1;
    this.pitch = 1;
    this.volume = 1;
    this.voice = null;
  }
}

const mockSynth = {
  spokenUtterances: [],
  cancelledCount: 0,
  speak(utt) {
    this.spokenUtterances.push(utt);
  },
  cancel() {
    this.cancelledCount++;
  },
  getVoices() {
    return [{ name: 'Google UK English Male', lang: 'en-GB' }];
  }
};

globalThis.Audio = MockAudio;
globalThis.SpeechSynthesisUtterance = MockUtterance;
globalThis.speechSynthesis = mockSynth;
if (typeof window === 'undefined') {
  globalThis.window = { speechSynthesis: mockSynth };
} else {
  globalThis.window.speechSynthesis = mockSynth;
}

import { DartsCaller } from '../../js/audio/caller.js';

describe('DartsCaller Audio & Speech Synchronization', () => {
  let caller;

  beforeEach(() => {
    mockSynth.spokenUtterances = [];
    mockSynth.cancelledCount = 0;
    caller = new DartsCaller();
  });

  afterEach(() => caller.stop());

  test('only point-scoring modes announce darts and visit totals', () => {
    const calls = [];
    caller.playHumanAudio = key => calls.push(key);
    for (const mode of ['x01', 'highscore', 'elimination', 'cricket', 'split_score',
      'shanghai', 'shooter', 'around_clock', 'killer', 'bobs27', 'fuchsjagd']) {
      calls.length = 0;
      const hit = { type: 'dart_recorded', dart: { score: 60 } };
      const last = { type: 'visit_complete', lastDart: { score: 10 }, turnScore: 80 };
      caller.announceScore(mode, 'off', last);
      caller.announceScore(mode, 'total', hit);
      assert.deepEqual(calls, [], mode);
      caller.announceScore(mode, 'dart', hit);
      caller.announceScore(mode, 'dart', last);
      caller.announceScore(mode, 'total', last);
      const scores = ['x01', 'highscore', 'elimination'].includes(mode);
      assert.deepEqual(calls, scores ? ['60', '10', '80'] : [], mode);
    }
  });

  test('Both queues the total before the next player, including a zero visit', () => {
    caller.announceScore('x01', 'both', {
      type: 'visit_complete', lastDart: { score: 20, effectiveScore: 0 }, turnScore: 0
    });
    assert.match(caller.currentAudio.src, /\/0\.mp3$/);
    caller.callTurn('Alice');
    caller.currentAudio.onended();
    assert.match(caller.currentAudio.src, /\/0\.mp3$/);
    assert.equal(caller.pendingTurnPlayer, 'Alice');
    caller.currentAudio.onended();
    assert.equal(caller.pendingTurnPlayer, null);
    assert.ok(caller.pendingTurnTimeout);
  });

  test('turn announcements and score calls can be disabled while game shots still play', () => {
    caller.announceTurns = false;
    caller.callTurn('Lee');
    caller.announceScore('highscore', 'off', { type: 'visit_complete', turnScore: 60 });
    assert.equal(mockSynth.spokenUtterances.length, 0);
    assert.equal(caller.currentAudio, null);
    caller.callGameShot();
    assert.match(caller.currentAudio.src, /gameshot\.mp3$/);
  });

  test('a cancelled play rejection cannot restart a muted score or its queued total', async () => {
    const clip = caller.audioCache.get('russ_bray_26');
    clip.play = () => Promise.reject(new Error('interrupted'));
    caller.announceScore('x01', 'both', {
      type: 'visit_complete', lastDart: { score: 26 }, turnScore: 100
    });
    caller.toggle(false);
    await Promise.resolve();
    assert.equal(caller.currentAudio, clip);
    assert.equal(caller.isAudioPlaying(), false);
  });

  test('initializes with default voice style and volume', () => {
    assert.equal(caller.style, 'russ_bray');
    assert.equal(caller.volume, 0.8);
    assert.equal(caller.enabled, true);
    assert.equal(caller.isPlayingAudio, false);
    assert.equal(caller.pendingTurnPlayer, null);
  });

  test('playHumanAudio starts audio and tracks playing state', () => {
    caller.playHumanAudio('180');
    assert.equal(caller.isPlayingAudio, true);
    assert.ok(caller.currentAudio);
    assert.equal(caller.currentAudio.src.includes('180.mp3'), true);
  });

  test('callTurn queues announcement when referee audio is actively playing', () => {
    // 1. Start score audio
    caller.callScore(100);
    assert.equal(caller.isPlayingAudio, true);
    assert.equal(mockSynth.spokenUtterances.length, 0);

    // 2. Call turn while audio is playing
    caller.callTurn('Alice');
    // Turn call should be queued, NOT spoken immediately
    assert.equal(caller.pendingTurnPlayer, 'Alice');
    assert.equal(mockSynth.spokenUtterances.length, 0);
  });

  test('callTurn executes after referee audio finishes playing (onended)', async () => {
    caller.callScore(60);
    caller.callTurn('Bob');
    assert.equal(caller.pendingTurnPlayer, 'Bob');
    assert.equal(mockSynth.spokenUtterances.length, 0);

    // Trigger onended event on the mock audio
    caller.currentAudio.onended();
    assert.equal(caller.isPlayingAudio, false);
    assert.equal(caller.pendingTurnPlayer, null);

    // Wait for the natural 250ms cadence pause
    await new Promise(resolve => setTimeout(resolve, 300));

    assert.equal(mockSynth.spokenUtterances.length, 1);
    assert.equal(mockSynth.spokenUtterances[0].text, 'Bob, your throw.');
  });

  test('callTurn speaks immediately if no human audio is playing', () => {
    caller.callTurn('Charlie');
    assert.equal(caller.pendingTurnPlayer, null);
    assert.equal(mockSynth.spokenUtterances.length, 1);
    assert.equal(mockSynth.spokenUtterances[0].text, 'Charlie, your throw.');
  });

  test('stop() cancels playing audio, speech synthesis, and queued turn announcements', () => {
    caller.callScore(140);
    caller.callTurn('Dave');
    assert.equal(caller.isPlayingAudio, true);
    assert.equal(caller.pendingTurnPlayer, 'Dave');

    caller.stop();
    assert.equal(caller.isPlayingAudio, false);
    assert.equal(caller.pendingTurnPlayer, null);
    assert.equal(caller.pendingTurnTimeout, null);
    assert.ok(mockSynth.cancelledCount > 0);
  });

  test('toggle(false) disables caller and stops all audio', () => {
    caller.callScore(180);
    caller.toggle(false);
    assert.equal(caller.enabled, false);
    assert.equal(caller.isPlayingAudio, false);
    assert.equal(caller.pendingTurnPlayer, null);
  });
});
