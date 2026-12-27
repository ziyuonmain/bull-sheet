import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { FuchsjagdGame } from '../../js/games/fuchsjagd.js';
import { BotEngine } from '../../js/bot/bot_engine.js';

const players = [{ name: 'Alex' }, { name: 'Blair' }, { name: 'Chris' }];
const dart = (number, mult = 2) => ({ number, mult, score: number * mult });
const miss = dart(0, 0);

describe('Fuchsjagd', () => {
  test('the bull-off winner starts, followed by each hunter in lineup order', () => {
    assert.throws(() => new FuchsjagdGame({ players: players.slice(0, 1) }), RangeError);
    const game = new FuchsjagdGame({ players, foxIdx: 1 });
    assert.equal(game.getActivePlayer().name, 'Blair');
    assert.equal(game.getNextPlayer().name, 'Chris');
    assert.equal(game.getCurrentTarget().label, 'D18');
    assert.equal(game.isMatchOver, false);
    assert.equal(game.winner, null);
    assert.equal(game.undo(), false);
    game.finishTurn();
    assert.equal(game.getCurrentTarget().label, 'D20');
    assert.equal(game.getNextPlayer().name, 'Alex');
    game.finishTurn();
    assert.equal(game.getNextPlayer().name, 'Blair');
  });

  test('Darts1 three-player example ends immediately when the hunter reaches D4', () => {
    const game = new FuchsjagdGame({ players });
    game.recordDart(dart(18));
    assert.equal(game.getCurrentTarget().label, 'D4');
    assert.equal(game.recordDart(dart(4, 1)).hit, false);
    assert.equal(game.recordDart(dart(4, 3)).type, 'visit_complete');
    game.finishTurn();
    game.recordDart(dart(20));
    game.recordDart(miss);
    game.recordDart(dart(1));
    game.finishTurn();
    assert.equal(game.getCurrentTarget().label, 'D20');
    for (let i = 0; i < 6; i++) game.recordDart(miss);
    game.finishTurn();
    assert.equal(game.getCurrentTarget().label, 'D18');
    const before = game.serializeState();
    const result = game.recordDart(dart(18));
    assert.equal(result.type, 'match_win');
    assert.equal(game.winner, game.players[1]);
    assert.equal(game.getCurrentTarget().label, 'D4');
    assert.equal(game.recordDart(miss), null);
    game.finishTurn();
    assert.equal(game.undo(), true);
    assert.deepEqual(game.serializeState(), before);
  });

  test('all 20 clockwise doubles complete the lap without hitting D18 twice', () => {
    const game = new FuchsjagdGame({ players: players.slice(0, 2) });
    const lap = [18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5, 20, 1];
    for (const n of lap) {
      assert.equal(game.isMatchOver, false);
      assert.equal(game.getCurrentTarget().number, n);
      game.recordDart(dart(n));
      if (game.turnDarts.length === 3) {
        game.finishTurn();
        if (n === 5) {
          assert.equal(game.hitsRemaining(game.getActivePlayer()), 20);
          assert.equal(game.getCurrentTarget().number, 20);
        }
        game.finishTurn();
      }
    }
    assert.equal(game.isMatchOver, true);
    assert.equal(game.winner, game.players[0]);
    assert.equal(game.getCurrentTarget().label, 'D18');
    game.undo();
    assert.equal(game.winner, null);
    assert.equal(game.getCurrentTarget().label, 'D1');
  });

  test('wrong targets, bulls, implicit turn changes and explicit turns undo exactly', () => {
    const game = new FuchsjagdGame({ players });
    const initial = game.serializeState();
    game.recordDart(dart(4));
    game.recordDart(dart(25));
    game.recordDart(miss);
    assert.equal(game.players[0].hits, 0);
    const endVisit = game.serializeState();
    game.recordDart(dart(20));
    game.undo();
    assert.equal(game.turnDarts.length, 0);
    assert.equal(game.activePlayerIdx, 1);
    game.undo();
    assert.deepEqual(game.serializeState(), endVisit);
    game.finishTurn();
    game.undo();
    assert.deepEqual(game.serializeState(), endVisit);
    for (let i = 0; i < 3; i++) game.undo();
    assert.deepEqual(game.serializeState(), initial);
  });

  for (const [route, ring, fox, next, hunter] of [
    ['counterclockwise', 3, 18, 1, 13],
    ['numerical', 1, 1, 2, 19],
    ['clockwise', 2, 18, 4, 20]
  ]) {
    test(`${route} ring ${ring} guides bots and preserves the head start`, t => {
      t.mock.method(Math, 'random', () => 0);
      const game = new FuchsjagdGame({ players, route, ring });
      const bot = new BotEngine();
      const aim = () => bot.throwDart('fuchsjagd', game, game.getActivePlayer());
      assert.equal(game.recordDart(dart(fox, ring === 2 ? 3 : 2)).hit, false);
      assert.deepEqual(aim(), { ...dart(fox, ring), label: game.getCurrentTarget().label });
      game.recordDart(aim());
      assert.equal(aim().number, next);
      game.finishTurn();
      assert.equal(aim().number, hunter);
      assert.equal(game.hitsRemaining(game.getActivePlayer()), 3);
      for (let i = 0; i < 3; i++) game.recordDart(aim());
      assert.equal(game.winner, game.players[1]);
    });
  }
});
