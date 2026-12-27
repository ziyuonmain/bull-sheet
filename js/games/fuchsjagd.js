import { BOARD_ORDER } from '../board_order.js';

const HEAD_START = 2;
const routes = {
  clockwise: BOARD_ORDER,
  counterclockwise: [...BOARD_ORDER].reverse(),
  numerical: Array.from({ length: 20 }, (_, i) => i + 1)
};

export class FuchsjagdGame {
  constructor({ players = [], foxIdx = 0, ring = 2, route = 'clockwise' } = {}) {
    if (players.length < 2 || !Number.isInteger(foxIdx) || !players[foxIdx]) {
      throw new RangeError('Choose a fox and at least one hunter.');
    }
    if (![1, 2, 3].includes(ring) || !Object.hasOwn(routes, route)) {
      throw new RangeError('Invalid Fox Hunt ring or route.');
    }

    this.foxIdx = foxIdx;
    this.ring = ring;
    this.route = route;
    this.order = routes[route];
    this.start = this.order.indexOf(route === 'numerical' ? 1 : 18);
    this.players = players.map((p, i) => ({
      id: p.id || `p_${i}`,
      name: p.name,
      isBot: !!p.isBot,
      botProfile: p.botProfile || 'pub_regular',
      isFox: i === foxIdx,
      hits: 0,
      totalDarts: 0
    }));
    this.activePlayerIdx = foxIdx;
    this.turnDarts = [];
    this.history = [];
    this.isMatchOver = false;
    this.winner = null;
  }

  getActivePlayer() {
    return this.players[this.activePlayerIdx];
  }

  getNextPlayer() {
    return this.players[(this.activePlayerIdx + 1) % this.players.length];
  }

  // Compare progress before wrapping around the board. A trailing hunter can
  // share a sector with the fox while still being a whole lap behind.
  hitsRemaining(player) {
    return player.isFox
      ? this.order.length - player.hits
      : this.players[this.foxIdx].hits + HEAD_START - player.hits;
  }

  getCurrentTarget(player = this.getActivePlayer()) {
    const offset = player.hits - (player.isFox ? 0 : HEAD_START);
    const number = this.order[(this.start + offset + this.order.length) % this.order.length];
    return { number, mult: this.ring, label: ' SDT'[this.ring] + number };
  }

  recordDart(dart) {
    if (this.isMatchOver) return null;
    if (this.turnDarts.length === 3) this.finishTurn();

    const player = this.getActivePlayer();
    const target = this.getCurrentTarget();
    const hit = Number(dart.number) === target.number && Number(dart.mult) === target.mult;
    this.history.push(this.serializeState());
    player.totalDarts++;
    this.turnDarts.push({ ...dart, hit });
    if (hit) player.hits++;

    if (this.hitsRemaining(player) === 0) {
      this.isMatchOver = true;
      this.winner = player;
      return { type: 'match_win', winner: player, players: this.players };
    }
    return {
      type: this.turnDarts.length === 3 ? 'visit_complete' : 'dart_recorded',
      player, dart, hit, dartsLeft: 3 - this.turnDarts.length
    };
  }

  finishTurn() {
    if (this.isMatchOver) return;
    this.history.push(this.serializeState());
    this.activePlayerIdx = (this.activePlayerIdx + 1) % this.players.length;
    this.turnDarts = [];
  }

  serializeState() {
    return {
      activePlayerIdx: this.activePlayerIdx,
      turnDarts: [...this.turnDarts],
      players: this.players.map(({ hits, totalDarts }) => ({ hits, totalDarts })),
      isMatchOver: this.isMatchOver,
      winner: this.winner
    };
  }

  undo() {
    const state = this.history.pop();
    if (!state) return false;
    state.players.forEach((stats, i) => Object.assign(this.players[i], stats));
    this.activePlayerIdx = state.activePlayerIdx;
    this.turnDarts = state.turnDarts;
    this.isMatchOver = state.isMatchOver;
    this.winner = state.winner;
    return true;
  }
}
