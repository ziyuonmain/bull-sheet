import { sound } from '../audio/sound_effects.js';
import { caller, SCORE_MODES } from '../audio/caller.js';
import { store } from '../storage/stats_store.js';

export class AudioSettings {
  constructor() {
    this.modal = document.getElementById('modal-audio');
    this.panels = [document.getElementById('settings-audio'), this.modal];
    const template = document.getElementById('audio-settings-template');
    for (const panel of this.panels) {
      panel.append(template.content.cloneNode(true));
      panel.querySelector('[name="volume"]').addEventListener('input', ({ target }) => {
        store.saveSettings({ volume: target.valueAsNumber / 100 });
        this.sync();
      });
      panel.addEventListener('change', ({ target }) => {
        if (target.name === 'volume') return;
        if (target.closest('.voice-options')) caller.stop();
        if (target.name === 'voicePack') {
          caller.setStyle(target.value);
        } else {
          store.saveSettings({ [target.name]: target.type === 'checkbox' ? target.checked : target.value });
        }
        this.sync();
      });
      panel.querySelector('.preview-voice').addEventListener('click', () => {
        caller.stop();
        if (panel === this.modal && !SCORE_MODES.has(this.gameType)) caller.callGameShot();
        else caller.callScore(180);
      });
    }
    this.sync();
  }

  setGame(gameType) {
    this.gameType = gameType;
    this.modal.querySelector('.score-options').hidden = !SCORE_MODES.has(gameType);
  }

  sync() {
    const { volume, voice, sound: effects, vibration, announceTurns, scoreAnnouncements } = store.settings;
    sound.setVolume(volume);
    sound.toggle(effects && volume > 0);
    caller.setVolume(volume);
    caller.toggle(voice && volume > 0);
    caller.announceTurns = announceTurns;

    for (const panel of this.panels) {
      const percent = Math.round(volume * 100);
      panel.querySelector('[name="volume"]').value = percent;
      panel.querySelector('.volume-value').textContent = percent + '%';
      panel.querySelector('[name="sound"]').checked = effects;
      panel.querySelector('[name="vibration"]').checked = vibration;
      panel.querySelector('[name="voice"]').checked = voice;
      panel.querySelector('.voice-options').hidden = !voice;
      panel.querySelector('[name="voicePack"]').value = caller.style;
      panel.querySelector('.preview-voice').disabled = volume === 0;
      panel.querySelector('[name="announceTurns"]').checked = announceTurns;
      panel.querySelector('[name="scoreAnnouncements"]').value = scoreAnnouncements;
    }
  }
}
