import { test, expect } from '@playwright/test';

test('Fox Hunt follows the bull-off, catches across input views and swaps roles on rematch', async ({ page }) => {
  await page.goto('/');
  const setup = page.locator('#view-setup');
  await setup.getByRole('button', { name: /Fox Hunt/ }).click();
  await setup.locator('#btn-rules-setup').click();
  await expect(page.locator('#modal-rules #rules-modal-title')).toHaveText('🦊 Fox Hunt');
  await page.locator('#modal-rules .btn-modal-next').click();
  await setup.locator('#btn-add-player').click();
  await setup.locator('.player-name-input').nth(1).fill('Robin');
  await setup.locator('#opt-fox').selectOption({ label: '2. Robin' });
  await setup.locator('#btn-start-match').click();

  const game = page.locator('#view-game');
  const target = game.locator('.fox-target');
  const keypad = game.locator('#dart-keypad-container');
  const numpad = game.locator('#dart-numpad-container');
  const board = game.locator('#dartboard-container');
  const input = game.locator('#select-input-mode');
  await expect(game.locator('#game-mode-display')).toHaveText('🦊 Fox Hunt');
  await expect(game.locator('h2')).toHaveText('Robin');
  await expect(target).toHaveText('D18');
  await expect(board.locator('.seg-double.seg-num-18')).toHaveClass(/target-highlight-active/);
  await board.locator('.seg-double.seg-num-18').click();
  await expect(target).toHaveText('D4');
  await input.selectOption('keypad');
  await keypad.locator('.dart-num-btn[data-num="4"]').click();
  await keypad.locator('.btn-action-miss').click();
  await keypad.locator('#btn-keypad-next').press('Enter');
  await expect(target).toHaveText('D20');
  await keypad.locator('#btn-keypad-undo').click();
  await expect(target).toHaveText('D4');
  await keypad.locator('#btn-keypad-next').press('Enter');
  await keypad.locator('.mult-btn[data-mult="2"]').click();
  await expect(keypad.locator('.dart-num-btn[data-num="20"]')).toHaveClass(/keypad-target-active/);
  await keypad.locator('.dart-num-btn[data-num="20"]').click();
  await input.selectOption('numpad');
  await expect(target).toHaveText('D1');
  await numpad.locator('#btn-numpad-double').click();
  await numpad.locator('[data-digit="1"]').click();
  await numpad.locator('#btn-numpad-enter').click();
  await expect(game.locator('.fox-aim')).toContainText('1 hit to catch');
  await input.selectOption('board');
  await board.locator('.seg-double.seg-num-18').click();
  const summary = page.locator('#view-summary');
  await expect(summary.locator('#summary-winner-name')).toContainText('caught the fox');
  await summary.locator('#btn-rematch').click();
  await expect(game.locator('h2')).toHaveText('Player 1');
  await expect(target).toHaveText('D18');
  await expect(game.locator('.fox-aim')).toContainText('20 hits to escape');
  await game.locator('#btn-end-game').click();
  await page.locator('#modal-confirm-exit #btn-confirm-leave').click();
  await page.locator('.nav-tabs [data-target="view-stats"]').click();
  const stats = page.locator('#view-stats');
  await stats.locator('[data-filter="party"]').click();
  await expect(stats.locator('.hist-game-badge')).toContainText('FOX HUNT');
  await expect(stats.locator('.hist-stats-table')).toContainText('Hunter');
  await expect(stats.locator('.hist-stats-table')).not.toContainText('3-Dart Avg');
});

test('mobile Fox Hunt resumes the selected route, ring, roster and undo history', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const setup = page.locator('#view-setup');
  await setup.locator('[data-mode="fuchsjagd"]').click();
  await setup.locator('#btn-add-player').click();
  await setup.locator('#btn-add-player').click();
  await setup.locator('#opt-fox').selectOption({ index: 2 });
  await setup.locator('#opt-fox-ring').selectOption('3');
  await setup.locator('#opt-fox-route').selectOption('counterclockwise');
  await setup.locator('#btn-start-match').click();
  const game = page.locator('#view-game');
  await game.locator('#select-input-mode').selectOption('keypad');
  const keypad = game.locator('#dart-keypad-container');
  await keypad.locator('.mult-btn[data-mult="3"]').click();
  await keypad.locator('.dart-num-btn[data-num="18"]').click();
  await page.reload();
  await expect(setup.locator('.resume-match-sub')).toContainText('FOX HUNT');
  await setup.locator('#btn-banner-resume').click();
  await expect(game.locator('h2')).toHaveText('Player 3');
  await expect(game.locator('.fox-target')).toHaveText('T1');
  await keypad.locator('#btn-keypad-undo').click();
  await expect(game.locator('.fox-target')).toHaveText('T18');
  await expect(game.locator('.fox-position strong')).toHaveText(['T13', 'T13', 'T18']);
  expect(await game.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test('Fox Hunt setup and targets fit a phone in every theme', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const setup = page.locator('#view-setup');
  await setup.locator('[data-mode="fuchsjagd"]').click();
  const options = setup.locator('#setup-fuchsjagd-options');
  for (const control of await options.locator('select').all()) {
    const box = await control.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width).toBeLessThanOrEqual(360);
  }
  await setup.locator('#btn-start-match').click();
  const game = page.locator('#view-game');
  for (const theme of ['bullsheet', 'excel', 'neon', 'dark']) {
    await game.locator('#btn-game-settings').click();
    await page.locator('#modal-settings #modal-setting-theme').selectOption(theme);
    await page.locator('#modal-settings #btn-modal-resume-settings').click();
    await expect(page.locator('body')).toHaveClass(new RegExp('theme-' + theme));
    await expect(game.locator('.fox-target')).toBeInViewport();
    expect(await game.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});

test('one-tap singles score a full numerical escape on a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  const setup = page.locator('#view-setup');
  await setup.locator('[data-mode="fuchsjagd"]').click();
  await setup.locator('#btn-add-player').click();
  await setup.locator('#opt-fox-route').selectOption('numerical');
  await setup.locator('#opt-fox-ring').selectOption('1');
  await setup.locator('#btn-start-match').click();
  const game = page.locator('#view-game');
  for (const mode of ['board', 'numpad', 'keypad']) {
    await game.locator('#select-input-mode').selectOption(mode);
    const smallControls = await game.locator('button:visible, select:visible').evaluateAll(els =>
      els.filter(el => el.offsetHeight < 44 || el.offsetWidth < 44).map(el => el.id || el.className));
    expect(smallControls).toEqual([]);
    expect(await game.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  const endTurn = game.locator('#btn-scoreboard-next-player');
  const miss = game.locator('#dart-keypad-container .btn-action-miss');
  for (let n = 1; n <= 20; n++) {
    await expect(game.locator('.fox-target')).toHaveText('S' + n);
    await game.locator('#btn-fox-hit').click();
    if (n % 3 === 0) {
      await endTurn.press('Enter');
      for (let i = 0; i < 3; i++) await miss.click();
      await endTurn.press('Enter');
    }
  }
  await expect(page.locator('#view-summary #summary-winner-name')).toContainText('escaped');
});
