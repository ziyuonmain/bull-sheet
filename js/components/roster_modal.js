import { store } from '../storage/stats_store.js';

const key = name => name.trim().toLowerCase();
const MAX_PLAYERS = 8;

export class RosterModal {
  constructor(onApply) {
    this.dialog = document.getElementById('modal-roster-manager');
    this.title = this.dialog.querySelector('#roster-title');
    this.instructions = this.dialog.querySelector('#roster-instructions');
    this.count = this.dialog.querySelector('#roster-count');
    this.extra = this.dialog.querySelector('#roster-extra');
    this.search = this.dialog.querySelector('#roster-search');
    this.list = this.dialog.querySelector('#roster-manager-list');
    this.create = this.dialog.querySelector('#roster-create');
    this.manage = this.dialog.querySelector('#roster-manage');
    this.editor = this.dialog.querySelector('#roster-editor');
    this.name = this.editor.querySelector('input');

    this.dialog.querySelector('.modal-top-close-btn').onclick = () => this.dialog.close();
    this.dialog.addEventListener('click', event => {
      if (event.target !== this.dialog) return;
      const rect = this.dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) this.dialog.close();
    });
    this.search.oninput = () => this.renderList();
    this.manage.onclick = () => {
      if (!this.namesValid()) return;
      this.managing = !this.managing;
      this.showList();
    };
    this.create.onclick = () => {
      if (this.namesValid()) this.openCreate();
    };
    this.editor.querySelector('#roster-cancel-edit').onclick = () => this.showList();
    this.name.oninput = () => this.name.setCustomValidity('');
    this.editor.onsubmit = event => {
      event.preventDefault();
      this.saveProfile();
    };
    this.dialog.querySelector('#roster-done').onclick = () => {
      if (!this.namesValid()) return;
      store.saveRoster(this.profiles);
      onApply(this.players.length ? this.players : [this.placeholder || { id: 'p1', name: 'Player 1', isBot: false }]);
      this.dialog.close();
    };
  }

  open(lineup) {
    // All changes stay in this draft until Done, including profile management.
    this.profiles = store.savedPlayers.map(profile => ({ ...profile }));
    this.players = lineup.map(player => ({ ...player }));
    this.placeholder = null;
    const first = this.players[0];
    if (lineup.length === 1 && !first.isBot && ['', 'player 1'].includes(key(first.name))) {
      this.placeholder = this.players.pop();
    }
    this.managing = false;
    this.search.value = '';
    this.showList();
    this.list.scrollTop = 0;
    this.dialog.showModal();
  }

  showList() {
    this.dialog.classList.remove('editing');
    this.editor.hidden = true;
    this.title.textContent = this.managing ? 'Manage roster' : '👥 Roster';
    this.manage.textContent = this.managing ? 'Back to selection' : 'Manage roster';
    this.search.hidden = this.profiles.length <= MAX_PLAYERS;
    if (this.search.hidden) this.search.value = '';
    this.renderList();
  }

  renderList() {
    const query = key(this.search.value);
    this.list.replaceChildren();
    this.nameFields = new Map();
    for (const profile of this.profiles) {
      if (!key(profile.name).includes(query)) continue;
      const row = document.createElement(this.managing ? 'div' : 'label');
      row.className = 'roster-choice';
      if (this.managing) {
        const name = document.createElement('input');
        name.type = 'text';
        name.value = profile.name;
        name.autocomplete = 'off';
        name.setAttribute('aria-label', `Name of ${profile.name}`);
        name.oninput = () => name.setCustomValidity('');
        name.onchange = () => this.rename(profile, name);
        name.onkeydown = event => {
          if (event.key === 'Enter') name.blur();
        };
        this.nameFields.set(name, profile);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'roster-remove';
        remove.textContent = 'Delete';
        remove.setAttribute('aria-label', `Delete ${profile.name}`);
        remove.onclick = () => this.deleteProfile(profile);
        row.append(name, remove);
      } else {
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = profile.name;
        checkbox.onchange = () => {
          if (checkbox.checked) this.add(profile);
          else this.players = this.players.filter(p => p.isBot || key(p.name) !== key(profile.name));
          this.syncSelection();
        };
        const name = document.createElement('span');
        name.textContent = profile.name;
        row.append(checkbox, name);
      }
      this.list.append(row);
    }
    if (!this.list.childElementCount) {
      const empty = document.createElement('p');
      empty.textContent = query ? 'No matching players.' : 'No saved players yet.';
      this.list.append(empty);
    }
    this.syncSelection();
  }

  syncSelection() {
    const full = this.players.length >= MAX_PLAYERS;
    this.count.value = `${this.players.length} / ${MAX_PLAYERS}`;
    this.instructions.textContent = this.managing ? 'Tap a name to change it' :
      full ? 'Lineup full. Remove a player to add another.' : 'Select players for this match';
    const bots = this.players.filter(player => player.isBot).length;
    const guests = this.players.filter(player => !player.isBot &&
      !this.profiles.some(profile => key(profile.name) === key(player.name))).length;
    const others = [
      guests && `${guests} guest${guests === 1 ? '' : 's'}`,
      bots && `${bots} bot${bots === 1 ? '' : 's'}`
    ].filter(Boolean).join(' and ');
    this.extra.textContent = this.managing ? 'Past matches keep the original name.' :
      others ? `Includes ${others}.` : '';
    this.create.disabled = full && !this.managing;
    for (const checkbox of this.list.querySelectorAll('[type="checkbox"]')) {
      const existing = this.players.find(p => key(p.name) === key(checkbox.value));
      checkbox.checked = !!existing && !existing.isBot;
      checkbox.disabled = !!existing?.isBot || (full && !checkbox.checked);
    }
  }

  add(profile) {
    if (this.players.length >= MAX_PLAYERS || this.players.some(p => key(p.name) === key(profile.name))) return;
    this.players.push({ id: 'lineup_' + Date.now() + '_' + this.players.length, name: profile.name, isBot: false });
  }

  openCreate() {
    this.dialog.classList.add('editing');
    this.editor.hidden = false;
    this.title.textContent = 'Create new player';
    this.name.value = '';
    this.name.setCustomValidity('');
    this.editor.querySelector('#roster-editor-note').textContent = this.managing
      ? 'Save this player to the roster.' : 'Add this player to the roster and the match.';
    this.name.focus();
  }

  nameProblem(name, profile = null) {
    if (!name || /^player [1-8]$/i.test(name)) return 'Enter a custom player name.';
    if (this.profiles.some(p => p !== profile && key(p.name) === key(name))) {
      return 'This name is already in the roster.';
    }
    const inLineup = this.players.find(p => key(p.name) === key(name));
    if (inLineup && (inLineup.isBot || (profile && key(profile.name) !== key(name)))) {
      return 'This name is already in the lineup.';
    }
    return '';
  }

  rename(profile, field) {
    const name = field.value.trim();
    const problem = this.nameProblem(name, profile);
    field.setCustomValidity(problem);
    if (problem) return field.reportValidity();
    for (const player of this.players) {
      if (!player.isBot && key(player.name) === key(profile.name)) player.name = name;
    }
    profile.name = name;
    field.value = name;
    return true;
  }

  namesValid() {
    return [...this.nameFields].every(([field, profile]) => this.rename(profile, field));
  }

  deleteProfile(profile) {
    if (!confirm(`Remove ${profile.name} from the roster? The current lineup and match history will stay intact.`)) return;
    this.profiles = this.profiles.filter(p => p !== profile);
    this.showList();
  }

  saveProfile() {
    const name = this.name.value.trim();
    const problem = this.nameProblem(name);
    if (problem) {
      this.name.setCustomValidity(problem);
      this.name.reportValidity();
      return;
    }
    const profile = { id: 'p_' + Date.now(), name, avatar: '👤', created: Date.now() };
    this.profiles.push(profile);
    if (!this.managing) this.add(profile);
    this.search.value = '';
    this.showList();
  }
}
