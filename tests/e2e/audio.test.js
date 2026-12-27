import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.clips = [];
    // The caller plays detached audio elements.
    const play = HTMLAudioElement.prototype.play;
    HTMLAudioElement.prototype.play = function () {
      this.addEventListener('playing', () => window.clips.push(new URL(this.src).pathname), { once: true });
      return play.call(this);
    };
  });
  await page.goto('/');
});

test('audio settings persist, sync with the match and fit phones and tablets', async ({ page }) => {
  const tabs = page.locator('.app-header .nav-tabs');
  await tabs.locator('[data-target="view-settings"]').click();
  const panel = page.locator('#view-settings #settings-audio');
  await expect(panel.getByLabel('Scores')).toHaveValue('total');
  await panel.getByLabel('Voice pack').selectOption('george_noble');
  await panel.getByLabel('Scores').selectOption('both');
  await panel.getByLabel('Announce player turns').uncheck();
  await panel.getByLabel('Master volume').fill('0');
  await expect(panel.locator('.preview-voice')).toBeDisabled();
  await panel.getByLabel('Master volume').fill('35');
  await panel.locator('.preview-voice').click();
  await expect.poll(() => page.evaluate(() => window.clips)).toEqual(['/audio/george_noble/180.mp3']);
  await page.reload();
  await page.locator('#view-setup #btn-start-match').click();
  await page.locator('#view-game #btn-game-settings').click();
  const modal = page.locator('#modal-settings');
  await expect(modal.getByLabel('Scores')).toHaveValue('both');
  await expect(modal.getByLabel('Voice pack')).toHaveValue('george_noble');
  await expect(modal.getByLabel('Announce player turns')).not.toBeChecked();
  await expect(modal.getByLabel('Master volume')).toHaveValue('35');
  await modal.getByLabel('Scores').selectOption('off');
  await expect(panel.getByLabel('Scores')).toHaveValue('off');

  for (const [width, theme] of [[320, 'bullsheet'], [390, 'excel'], [768, 'neon'], [1024, 'dark']]) {
    await page.setViewportSize({ width, height: 800 });
    await modal.locator('#modal-setting-theme').selectOption(theme);
    const fits = await modal.locator('.modal-content').evaluate(el =>
      el.scrollWidth <= el.clientWidth && [...el.querySelectorAll('#modal-audio :is(input, select, button)')]
        .every(control => control.offsetWidth >= 44 && control.offsetHeight >= 44));
    expect(fits, theme).toBe(true);
  }
});

test('settings group feedback and referee controls and keep About out of matches', async ({ page }) => {
  await page.locator('.app-header [data-target="view-settings"]').click();
  const settings = page.locator('#view-settings');
  await expect(settings.locator('h2')).toHaveText(['Appearance', 'Sound & Feedback', 'Referee', 'About']);
  await expect(settings.locator('.settings-about')).toContainText('BullSheet is a free and open-source');
  await expect(settings.locator('.brand-version-badge')).toHaveCount(0);
  await expect(settings.getByLabel('Voice pack').locator('option')).toHaveText([
    'Russ Bray', 'George Noble', 'British Referee'
  ]);
  const referee = settings.getByRole('switch', { name: 'Referee voice' });
  await referee.uncheck();
  await expect(settings.locator('.voice-options')).toBeHidden();
  await expect(settings.getByLabel('Sound effects')).toBeVisible();
  await referee.check();
  await expect(settings.getByRole('heading', { name: 'Announcements' })).toBeVisible();
  for (const width of [320, 390, 763, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    const fits = await settings.evaluate(el =>
      el.scrollWidth <= el.clientWidth && [...el.querySelectorAll('input, select, button, a')]
        .every(control => control.offsetWidth >= 44 && control.offsetHeight >= 44));
    expect(fits, String(width)).toBe(true);
  }
  await settings.getByLabel('Vibration').uncheck();
  await page.reload();
  await page.evaluate(() => {
    window.vibrations = [];
    navigator.vibrate = duration => window.vibrations.push(duration);
  });
  await page.locator('#view-setup #btn-start-match').click();
  const game = page.locator('#view-game');
  await game.locator('#select-input-mode').selectOption('numpad');
  const pad = game.locator('#dart-numpad-container');
  await pad.locator('.btn-quick-s20').click();
  expect(await page.evaluate(() => window.vibrations)).toEqual([]);
  await game.locator('#btn-game-settings').click();
  const modal = page.locator('#modal-settings');
  await expect(modal.locator('h2')).toHaveText(['Appearance', 'Sound & Feedback', 'Referee']);
  await expect(modal.locator('.brand-version-badge')).toHaveCount(0);
  await expect(modal.getByLabel('Vibration')).not.toBeChecked();
  await modal.getByLabel('Vibration').check();
  await expect(settings.getByLabel('Vibration')).toBeChecked();
  await modal.locator('#btn-modal-resume-settings').click();
  await pad.locator('.btn-quick-s20').click();
  await pad.locator('#btn-numpad-undo').click();
  expect(await page.evaluate(() => window.vibrations)).toEqual([20, 10]);
});

test('Double In calls only the awarded total, once per visit', async ({ page }) => {
  const setup = page.locator('#view-setup');
  await setup.locator('#opt-x01-in').selectOption('double');
  await setup.locator('#btn-start-match').click();
  const game = page.locator('#view-game');
  await game.locator('#select-input-mode').selectOption('numpad');
  const pad = game.locator('#dart-numpad-container');
  for (let i = 0; i < 3; i++) await pad.locator('.btn-quick-s20').click();
  await expect.poll(() => page.evaluate(() => window.clips)).toEqual(['/audio/russ_bray/0.mp3']);
  await pad.locator('#btn-numpad-next').press('Enter');
  await expect(pad.locator('#btn-numpad-next')).toBeHidden();
  await expect(game.locator('#hero-score-val')).toHaveText('501');
  expect(await page.evaluate(() => window.clips)).toHaveLength(1);
});

test('Cricket skips score calls and previews the game shot', async ({ page }) => {
  const setup = page.locator('#view-setup');
  await setup.locator('[data-mode="cricket"]').click();
  await setup.locator('#btn-start-match').click();
  const game = page.locator('#view-game');
  await game.locator('#select-input-mode').selectOption('numpad');
  for (let i = 0; i < 3; i++) await game.locator('#dart-numpad-container .btn-quick-s20').click();
  await game.locator('#btn-game-settings').click();
  const modal = page.locator('#modal-settings');
  await expect(modal.locator('.score-options')).toBeHidden();
  await expect(modal.getByLabel('Announce player turns')).toBeChecked();
  await modal.locator('.preview-voice').click();
  await expect.poll(() => page.evaluate(() => window.clips)).toEqual(['/audio/russ_bray/gameshot.mp3']);
});
