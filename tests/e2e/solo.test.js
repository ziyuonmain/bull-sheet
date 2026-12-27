import { test, expect } from '@playwright/test';

test('navigation keeps all icon and label pairs aligned across screen sizes', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('.app-header');
  for (const width of [320, 390, 600, 601, 700, 763, 768, 820, 900, 901, 1024, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await header.evaluate(el => el.scrollWidth <= el.clientWidth), String(width)).toBe(true);
    const tabs = header.locator('.nav-tab-btn');
    if (width <= 600) {
      await expect(header.locator('#btn-burger-menu')).toBeVisible();
      await expect(header.locator('.nav-tabs')).toBeHidden();
    } else {
      await expect(header.locator('.nav-tabs')).toBeVisible();
      const stacked = await tabs.evaluateAll(items => items.map(item => {
        const icon = item.querySelector('.tab-icon').getBoundingClientRect();
        const label = item.querySelector('.tab-label').getBoundingClientRect();
        return icon.bottom <= label.top;
      }));
      expect(stacked, String(width)).toEqual(Array(3).fill(width <= 900));
    }
  }
});

test('one player can finish every solo mode and see their result', async ({ page }) => {
  await page.goto('/');
  const setup = page.locator('#view-setup');
  const game = page.locator('#view-game');
  const summary = page.locator('#view-summary');
  const targets = Array.from({ length: 20 }, (_, i) => i + 1);
  const games = {
    x01: ['T17', 'Bull'],
    cricket: ['T20', 'T19', 'T18', 'T17', 'T16', 'T15', 'Bull', 'Outer'],
    around_clock: [...targets.map(n => 'S' + n), 'Bull'],
    highscore: Array(21).fill('S20'),
    shooter: Array(21).fill('S20'),
    split_score: Array(24).fill('S20'),
    shanghai: ['S1', 'D1', 'T1'],
    bobs27: [...targets.map(n => 'D' + n), 'Bull'].flatMap(hit => [hit, hit, hit])
  };

  for (const [mode, darts] of Object.entries(games)) {
    await test.step(mode, async () => {
      await expect(setup.locator('.player-name-input')).toHaveCount(1);
      await setup.locator(`[data-mode="${mode}"]`).click();
      await expect(setup.locator('#opponent-hint')).toBeHidden();
      if (mode === 'x01') {
        await setup.locator('#opt-x01-score').selectOption('101');
        await setup.locator('#opt-x01-legs').selectOption('1');
      }
      await setup.locator('#btn-start-match').click();
      await game.locator('#select-input-mode').selectOption('keypad');
      // Replay the full sequence through the keypad, including manual turn changes.
      await game.locator('#dart-keypad-container').evaluate((pad, sequence) => {
        for (const hit of sequence) {
          if (hit === 'Bull' || hit === 'Outer') {
            pad.querySelector('.btn-quick-' + hit.toLowerCase()).click();
          } else {
            const mult = ' SDT'.indexOf(hit[0]);
            pad.querySelector(`.mult-btn[data-mult="${mult}"]`).click();
            pad.querySelector(`.dart-num-btn[data-num="${hit.slice(1)}"]`).click();
          }
          pad.querySelector('#btn-keypad-next:not(.hidden-action)')?.click();
        }
      }, darts);
      await expect(summary).toBeVisible();
      await expect(summary.locator('tbody tr')).toHaveCount(1);
      await expect(summary.locator('tbody')).toContainText('Player 1');
      if (mode === 'bobs27') await expect(summary.locator('tbody')).toContainText('100.0%');
      if (mode === 'shanghai') await expect(summary.locator('tbody')).toContainText('Instant Win');
      await summary.locator('#btn-new-match').click();
    });
  }
});

for (const mode of ['killer', 'elimination', 'fuchsjagd']) {
  test(`${mode} adds a playing opponent only when needed`, async ({ page }) => {
    await page.goto('/');
    const setup = page.locator('#view-setup');
    const game = page.locator('#view-game');
    await setup.locator(`[data-mode="${mode}"]`).click();
    await expect(setup.locator('#opponent-hint')).toBeVisible();
    await setup.locator('#btn-add-player').click();
    await expect(setup.locator('#opponent-hint')).toBeHidden();
    await setup.locator('.btn-remove-player').last().click();
    await expect(setup.locator('#opponent-hint')).toBeVisible();
    await setup.locator('#btn-start-match').click();
    await expect(game).toContainText('Casual bot 1');
    const hit = mode === 'fuchsjagd' ? game.locator('#btn-fox-hit') : game.locator('#btn-dartboard-miss');
    for (let i = 0; i < 3; i++) await hit.click();
    await game.locator('#btn-dartboard-next').press('Enter');
    await expect(game.locator('#btn-dartboard-next')).toBeHidden();
    await expect(game.locator('#btn-dartboard-next')).toBeVisible({ timeout: 8000 });
    await game.locator('#btn-dartboard-next').press('Enter');
    await expect(game.locator('.hero-player-name')).toContainText('Player 1');
  });
}
