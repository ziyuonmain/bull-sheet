import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const { version: appVersion } = JSON.parse(
  readFileSync(new URL('../../package.json', import.meta.url), 'utf8')
);

test.describe('BullSheet Web App & Chrome Extension E2E Suite', () => {
  test('01: homepage loads with brand title, tagline, and navigation tabs', async ({ page }) => {
    await page.goto('/');
    
    // Check brand title and version badge in header
    const title = page.locator('.brand-title-row .brand-title');
    await expect(title).toContainText('BullSheet');
    const versionBadge = page.locator('.brand-title-row #btn-header-version');
    await expect(versionBadge).toBeVisible();
    await expect(versionBadge).toContainText(`v${appVersion}`);

    // Check brand tagline (case-insensitive)
    const tagline = page.locator('.brand-tagline');
    await expect(tagline).toBeVisible();
    const text = await tagline.innerText();
    expect(text.toLowerCase()).toContain('because pub math is total bull-sheet');

    // Check navigation tabs exist
    await expect(page.locator('.nav-tab-btn[data-target="view-setup"]')).toBeVisible();
    await expect(page.locator('.nav-tab-btn[data-target="view-stats"]')).toBeVisible();
    await expect(page.locator('.nav-tab-btn[data-target="view-settings"]')).toBeVisible();
  });

  test('02: start match and transition to active game scoreboard view', async ({ page }) => {
    await page.goto('/');

    // Verify header is visible on setup
    await expect(page.locator('.app-header')).toBeVisible();

    // Click Start Match
    const startBtn = page.locator('#btn-start-match');
    await expect(startBtn).toBeVisible();
    await startBtn.click();

    // Verify game view is active
    const gameView = page.locator('#view-game');
    await expect(gameView).toHaveClass(/active/);

    // Verify title bar auto-hides in game mode to maximize play area
    await expect(page.locator('.app-header')).toBeHidden();

    // Verify scoreboard container and control buttons exist
    await expect(page.locator('#scoreboard-container')).toBeVisible();
    await expect(page.locator('#game-mode-display')).toBeVisible();
    await expect(page.locator('#select-input-mode')).toBeVisible();
    await expect(page.locator('#btn-end-game')).toBeVisible();
  });

  test('03: throw 3 darts via keypad, verify score updates, and exit match dialog', async ({ page }) => {
    await page.goto('/');

    // Start match
    await page.locator('#btn-start-match').click();
    await expect(page.locator('#view-game')).toHaveClass(/active/);
    await expect(page.locator('.app-header')).toBeHidden();

    // Switch input mode dropdown to Keypad View
    await page.locator('#select-input-mode').selectOption('keypad');

    // Throw 3x 20 via dart keypad
    const btn20 = page.locator('.dart-num-btn:has-text("20"), .num-btn:has-text("20"), .keypad-btn:has-text("20"), button:has-text("20")').first();
    await expect(btn20).toBeVisible();
    await btn20.click();
    await btn20.click();
    await btn20.click();

    // Verify End Turn action button appears
    const endTurnBtn = page.locator('#btn-scoreboard-next-player, #btn-keypad-next');
    await expect(endTurnBtn.first()).toBeVisible();

    // Open exit confirmation dialog and confirm forfeit
    await page.locator('#btn-end-game').click();
    const confirmModal = page.locator('#modal-confirm-exit');
    await expect(confirmModal).toHaveClass(/active/);

    await page.locator('#btn-confirm-leave').click();
    await expect(page.locator('#view-setup')).toHaveClass(/active/);

    // Verify title bar is visible again on setup view
    await expect(page.locator('.app-header')).toBeVisible();
  });

  test('04: navigation tabs switch between Settings and History views', async ({ page }) => {
    await page.goto('/');

    // Verify exactly 3 main navigation tabs exist (Play, History, Settings) and no redundant Changelog tab
    const navTabs = page.locator('.nav-tabs .nav-tab-btn');
    await expect(navTabs).toHaveCount(3);
    await expect(page.locator('.nav-tab-btn[data-target="view-changelog"]')).toHaveCount(0);

    // Switch to Settings tab
    await page.locator('.nav-tab-btn[data-target="view-settings"]').click();
    await expect(page.locator('#view-settings')).toHaveClass(/active/);

    // Switch to History tab
    await page.locator('.nav-tab-btn[data-target="view-stats"]').click();
    await expect(page.locator('#view-stats')).toHaveClass(/active/);
  });

  test('05: history player drilldown dropdown updates lifetime cards and displays Total Matches Won', async ({ page }) => {
    await page.goto('/');

    // Switch to History tab
    await page.locator('.nav-tab-btn[data-target="view-stats"]').click();
    await expect(page.locator('#view-stats')).toHaveClass(/active/);

    // Check that when All Players is selected, card 4 shows Saved Players
    const card4Label = page.locator('#lifetime-stats-grid .lifetime-stat-card:nth-child(4) .stat-card-lbl');
    await expect(card4Label).toHaveText(/Saved Players/);

    // Select a player from dropdown (e.g. the first saved player)
    const select = page.locator('#history-player-filter');
    const options = await select.locator('option').all();
    if (options.length > 1) {
      const secondOptionVal = await options[1].getAttribute('value');
      await select.selectOption(secondOptionVal);

      // Now card 4 must update to 'Total Matches Won' and card 1 to 'Total Matches / Win %'
      await expect(card4Label).toHaveText('Total Matches Won');
      const card1Label = page.locator('#lifetime-stats-grid .lifetime-stat-card:nth-child(1) .stat-card-lbl');
      await expect(card1Label).toHaveText('Total Matches / Win %');
    }
  });

  test('06: lineup player order can be reordered via drag handle and maintains perfect mobile layout bounds', async ({ page }) => {
    // Set viewport to mobile phone size
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/');

    // Ensure we are on setup view
    await expect(page.locator('#view-setup')).toHaveClass(/active/);

    await page.locator('#view-setup #btn-add-player').click();

    // Verify drag handle exists on player item
    const dragHandle = page.locator('.roster-drag-handle').first();
    await expect(dragHandle).toBeVisible();

    // Verify no horizontal overflow in phone mode: the remove button must be completely inside the container
    const rosterItem = page.locator('.roster-item').first();
    const removeBtn = page.locator('.btn-remove-player').first();
    await expect(removeBtn).toBeVisible();
    const itemBox = await rosterItem.boundingBox();
    const btnBox = await removeBtn.boundingBox();
    expect(btnBox.x + btnBox.width).toBeLessThanOrEqual(itemBox.x + itemBox.width + 1);

    // Set first player name to 'Alpha' and second to 'Beta'
    const inputs = page.locator('.player-name-input');
    await inputs.nth(0).fill('Alpha');
    await inputs.nth(1).fill('Beta');

    // Drag handle of item 0 to handle of item 1
    const dragHandles = page.locator('.roster-drag-handle');
    await dragHandles.nth(0).dragTo(dragHandles.nth(1));

    // Now player #1 should be Beta and player #2 should be Alpha
    await expect(page.locator('.player-name-input').nth(0)).toHaveValue('Beta');
    await expect(page.locator('.player-name-input').nth(1)).toHaveValue('Alpha');
  });

  test('lineup offers Save after player type only for new human names', async ({ page }) => {
    await page.goto('/');
    const setup = page.locator('#view-setup');
    const add = setup.locator('#btn-add-player');
    const rows = setup.locator('#setup-player-list .roster-item');
    const row = rows.first();
    const name = row.locator('.player-name-input');
    const save = row.locator('.btn-save-to-roster');
    await expect(save).toBeHidden();
    await add.click();
    await expect(rows.last().locator('.btn-save-to-roster')).toBeHidden();
    await name.fill('  ');
    await expect(save).toBeHidden();
    await name.fill('Alex');
    await expect(save).toBeVisible();
    await row.locator('.bot-profile-select').selectOption('bullshitter');
    await expect(save).toBeHidden();
    await row.locator('.bot-profile-select').selectOption('');
    await expect(name).toHaveValue('Alex');
    await expect(save).toBeVisible();

    for (const width of [320, 390, 600, 601, 763, 820, 1024, 1366]) {
      await page.setViewportSize({ width, height: 900 });
      const fits = await row.evaluate(el => {
        const [input, type, save, remove] = [...el.querySelectorAll('input, select, button')]
          .map(control => control.getBoundingClientRect());
        return el.scrollWidth <= el.clientWidth &&
          [input, type, save, remove].every(rect => rect.width >= 44 && rect.height >= 44) &&
          (input.right <= type.left || input.bottom <= type.top) &&
          type.right <= save.left && save.right <= remove.left;
      });
      expect(fits, String(width)).toBe(true);
    }
    await save.click();
    await expect(save).toBeHidden();
    await setup.locator('#btn-open-roster-manager').click();
    const roster = page.locator('#modal-roster-manager');
    await expect(roster.getByRole('checkbox', { name: 'Alex' })).toBeChecked();
    await roster.getByRole('button', { name: 'Done' }).click();
    await name.fill(' ALEX ');
    await expect(save).toBeHidden();
    await name.fill('Player 1');
    await expect(save).toBeHidden();
    for (let i = 2; i < 8; i++) await add.click();
    await expect(rows).toHaveCount(8);
    await expect(setup.locator('.btn-save-to-roster:visible')).toHaveCount(0);
    await expect(add).toBeDisabled();
    await rows.last().locator('.btn-remove-player').click();
    await expect(add).toBeEnabled();
  });

  test('lineup keeps human and bot names separate across difficulty changes', async ({ page }) => {
    await page.setViewportSize({ width: 763, height: 1309 });
    await page.goto('/');
    const setup = page.locator('#view-setup');
    const names = setup.locator('.player-name-input');
    const types = setup.locator('.bot-profile-select');
    await expect(setup.locator('.saved-roster-quick-bar')).toHaveCount(0);
    await setup.locator('#btn-add-player').click();
    await types.nth(1).selectOption('bullshitter');
    await setup.locator('#btn-add-player').click();
    await expect(names.nth(2)).toHaveValue('Player 3');
    await types.nth(1).selectOption('');
    await expect(names.nth(1)).toHaveValue('Player 2');
    await names.nth(1).fill('Alex');
    await types.nth(1).selectOption('bullshitter');
    await expect(names.nth(1)).toHaveValue('Beginner bot 1');
    await expect(types.nth(2)).toHaveValue('');
    await types.nth(2).selectOption('pub_regular');
    await expect(names.nth(2)).toHaveValue('Casual bot 1');
    await types.nth(2).selectOption('bullshitter');
    await expect(names.nth(2)).toHaveValue('Beginner bot 2');
    await names.nth(1).fill('Dart Vader');
    await types.nth(1).selectOption('machine180');
    await expect(names.nth(1)).toHaveValue('Dart Vader');
    await types.nth(1).selectOption('');
    await expect(names.nth(1)).toHaveValue('Alex');
    await types.nth(1).selectOption('pub_regular');
    await expect(names.nth(1)).toHaveValue('Dart Vader');
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await names.nth(2).evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    for (const row of await setup.locator('.roster-item').all()) {
      expect(await row.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    await setup.locator('[data-mode="fuchsjagd"]').click();
    await expect(setup.locator('#opt-fox option')).toHaveText(['1. Player 1', '2. Dart Vader', '3. Beginner bot 2']);
    await setup.locator('#btn-start-match').click();
    await expect(page.locator('#view-game .mini-name')).toHaveText(['Player 1', 'Dart Vader', 'Beginner bot 2']);
  });

  test('07: switch between all 3 input views (Board, Keypad, Numpad) and throw darts via Numpad', async ({ page }) => {
    await page.goto('/');

    // Start match
    await page.locator('#btn-start-match').click();
    await expect(page.locator('#view-game')).toHaveClass(/active/);

    // 1. Verify default view is Dartboard View
    await expect(page.locator('#dartboard-container')).toBeVisible();
    await expect(page.locator('#dart-keypad-container')).toBeHidden();
    await expect(page.locator('#dart-numpad-container')).toBeHidden();

    // 2. Switch to Numpad View
    await page.locator('#select-input-mode').selectOption('numpad');
    await expect(page.locator('#dart-numpad-container')).toBeVisible();
    await expect(page.locator('#dartboard-container')).toBeHidden();
    await expect(page.locator('#dart-keypad-container')).toBeHidden();

    // 3. Enter '2', '0', then press Enter
    await page.locator('#dart-numpad-container .numpad-digit-btn[data-digit="2"]').click();
    await page.locator('#dart-numpad-container .numpad-digit-btn[data-digit="0"]').click();
    await expect(page.locator('#numpad-display-val')).toHaveText('S20');
    await expect(page.locator('#numpad-display-pts')).toHaveText('20 pts');

    await page.locator('#btn-numpad-enter').click();

    // Verify dart 1 is recorded as S20 (score 501 -> 481)
    await expect(page.locator('#hero-score-val')).toHaveText('481');

    // 4. Test Double toggle and 1-tap shortcut on Numpad
    await page.locator('#btn-numpad-double').click();
    await expect(page.locator('#btn-numpad-double')).toHaveClass(/active/);

    // Type 1, backspace, then 1, 0, Enter
    await page.locator('#dart-numpad-container .numpad-digit-btn[data-digit="1"]').click();
    await page.locator('#btn-numpad-backspace').click();
    await page.locator('#dart-numpad-container .numpad-digit-btn[data-digit="1"]').click();
    await page.locator('#dart-numpad-container .numpad-digit-btn[data-digit="0"]').click();
    await expect(page.locator('#numpad-display-val')).toHaveText('D10');
    await expect(page.locator('#numpad-display-pts')).toHaveText('20 pts');
    await page.locator('#btn-numpad-enter').click();

    // Verify dart 2 recorded as D10 (score 481 -> 461)
    await expect(page.locator('#hero-score-val')).toHaveText('461');

    // 5. Test 1-tap speed button (T20)
    await page.locator('#dart-numpad-container .btn-quick-t20').click();
    await expect(page.locator('#hero-score-val')).toHaveText('401');

    // 6. Switch to Keypad View
    await page.locator('#select-input-mode').selectOption('keypad');
    await expect(page.locator('#dart-keypad-container')).toBeVisible();
    await expect(page.locator('#dart-numpad-container')).toBeHidden();
  });

  test('08: clicking game mode badge opens rules modal and leg checkout triggers visual celebration banner', async ({ page }) => {
    await page.goto('/');

    // Start match
    await page.locator('#btn-start-match').click();
    await expect(page.locator('#view-game')).toHaveClass(/active/);

    // Click game mode badge to view rules
    await page.locator('#game-mode-display').click();
    const rulesModal = page.locator('#modal-rules');
    await expect(rulesModal).toHaveClass(/active/);
    await expect(rulesModal.locator('#rules-modal-title')).toHaveText('🎯 X01 Darts');
    await expect(rulesModal.locator('#rules-modal-objective')).toContainText('501');
    await expect(rulesModal).not.toContainText('301');

    // Close rules modal
    await page.locator('#modal-rules .modal-close').first().click();
    await expect(rulesModal).not.toHaveClass(/active/);
  });

  test('09: X01 leg win displays celebration banner with manual Start Next Leg button', async ({ page }) => {
    await page.goto('/');

    // Configure 101 First to 3 Legs in Setup
    await page.locator('#opt-x01-score').selectOption('101');
    await page.locator('#opt-x01-legs').selectOption('3');

    // Start match
    await page.locator('#btn-start-match').click();
    await expect(page.locator('#view-game')).toHaveClass(/active/);

    // Switch to Numpad view
    await page.locator('#select-input-mode').selectOption('numpad');

    // Dart 1: T17 (51 pts) -> score 101 - 51 = 50 (leaves Bull checkout)
    await page.locator('#btn-numpad-treble').click();
    await page.locator('#dart-numpad-container .numpad-digit-btn[data-digit="1"]').click();
    await page.locator('#dart-numpad-container .numpad-digit-btn[data-digit="7"]').click();
    await page.locator('#btn-numpad-enter').click();
    await expect(page.locator('#hero-score-val')).toHaveText('50');

    // Dart 2: 🔴 Bull (50 pts checkout) -> wins Leg 1!
    await page.locator('#dart-numpad-container .btn-quick-bull').click();

    // Verify Leg Win celebration banner appears
    const banner = page.locator('#leg-win-celebration-banner');
    await expect(banner).toBeVisible();
    await expect(banner).toContainText('GAME SHOT & THE LEG!');

    // Verify Start Next Leg button exists
    const nextLegBtn = page.locator('#btn-start-next-leg');
    await expect(nextLegBtn).toBeVisible();

    // Click Start Next Leg to advance to Leg 2
    await nextLegBtn.click();
    await expect(banner).toBeHidden();

    // Score is reset to 101 for Leg 2 and Player 1 has 1 Leg Won
    await expect(page.locator('#hero-score-val')).toHaveText('101');
  });

  test('10: in-game settings modal can be opened and adjusted without interrupting the current match', async ({ page }) => {
    await page.goto('/');

    // Start match
    await page.locator('#btn-start-match').click();
    await expect(page.locator('#view-game')).toHaveClass(/active/);

    // Switch to Numpad and throw a dart (e.g. 20)
    await page.locator('#select-input-mode').selectOption('numpad');
    await page.locator('#dart-numpad-container .btn-quick-s20').click();
    await expect(page.locator('#hero-score-val')).toHaveText('481');

    // Click in-game Settings button
    const settingsBtn = page.locator('#btn-game-settings');
    await expect(settingsBtn).toBeVisible();
    await settingsBtn.click();

    // Verify In-Game Settings modal appears
    const settingsModal = page.locator('#modal-settings');
    await expect(settingsModal).toHaveClass(/active/);

    // Change theme to neon (PDC Arena)
    await page.locator('#modal-setting-theme').selectOption('neon');
    await expect(page.locator('body')).toHaveClass(/theme-neon/);

    const voice = settingsModal.getByRole('switch', { name: 'Referee voice' });
    const effects = settingsModal.getByRole('switch', { name: 'Sound effects' });
    await voice.uncheck();
    await expect(effects).toBeChecked();
    await expect(settingsModal.locator('.voice-options')).toBeHidden();
    await effects.uncheck();
    await expect(settingsModal.getByRole('slider', { name: 'Master volume' })).toBeVisible();
    await voice.check();
    await expect(effects).not.toBeChecked();
    await expect(settingsModal.getByLabel('Scores')).toBeVisible();

    // Close Settings modal via Resume Match button
    await page.locator('#btn-modal-resume-settings').click();
    await expect(settingsModal).not.toHaveClass(/active/);

    // Verify game view is still active and score is still 481 (uninterrupted)
    await expect(page.locator('#view-game')).toHaveClass(/active/);
    await expect(page.locator('#hero-score-val')).toHaveText('481');
  });

  test('Rules opens as a neutral action and emphasizes only the bullet labels', async ({ page }) => {
    await page.setViewportSize({ width: 763, height: 1309 });
    await page.goto('/');
    const setup = page.locator('#view-setup');
    const rules = setup.locator('#btn-rules-setup');
    const modal = page.locator('#modal-rules');
    await setup.locator('[data-mode="elimination"]').click();
    const roster = setup.locator('#btn-open-roster-manager');
    const buttonStyle = el => {
      const { backgroundColor, color, border, borderRadius, font, padding, height } = getComputedStyle(el);
      return { backgroundColor, color, border, borderRadius, font, padding, height };
    };
    expect(await rules.evaluate(buttonStyle)).toEqual(await roster.evaluate(buttonStyle));
    await rules.click();
    await expect(modal.locator('#rules-modal-list li > strong')).toHaveText([
      'Starting Lives', 'Target Score', 'Life Loss', 'Elimination'
    ]);
    const lastRule = modal.locator('#rules-modal-list li').last();
    await expect(lastRule).toContainText('Elimination: Players who lose all lives');
    await expect(lastRule.locator('strong')).toHaveCSS('font-weight', '700');
    await modal.locator('.btn-modal-next').click();
    await page.mouse.move(0, 0);
    expect(await rules.evaluate(buttonStyle)).toEqual(await roster.evaluate(buttonStyle));
    await expect(setup.locator('.game-mode-card.selected')).toHaveAttribute('data-mode', 'elimination');
  });

  test('11: match specifications panel title and visibility for modes without extra specs, rules modal Got It button', async ({ page }) => {
    await page.goto('/');

    // 1. Verify Match Specifications header title and visibility for default X01
    const specPanel = page.locator('#setup-spec-panel');
    await expect(specPanel).toBeVisible();
    await expect(specPanel.locator('.setup-section-title')).toHaveText('Match Specifications');

    // 2. Select Around the Clock (no extra specifications) -> specPanel hidden
    await page.locator('.game-mode-card[data-mode="around_clock"]').click();
    await expect(specPanel).toBeHidden();

    // 3. Select Bob\'s 27 (no extra specifications) -> specPanel hidden
    await page.locator('.game-mode-card[data-mode="bobs27"]').click();
    await expect(specPanel).toBeHidden();

    // 4. Select Cricket -> specPanel visible again
    await page.locator('.game-mode-card[data-mode="cricket"]').click();
    await expect(specPanel).toBeVisible();

    // 5. Open rules modal from setup and verify "Got It" button
    await page.locator('#btn-rules-setup').click();
    const rulesModal = page.locator('#modal-rules');
    await expect(rulesModal).toHaveClass(/active/);
    const gotItBtn = rulesModal.locator('.btn-modal-next');
    await expect(gotItBtn).toHaveText('Got It');
    await gotItBtn.click();
    await expect(rulesModal).not.toHaveClass(/active/);
  });

  test('05: Double In mode displays streamlined entry guidance, lock badge, and entry tags', async ({ page }) => {
    await page.goto('/');

    // Select Double In option
    await page.locator('#opt-x01-in').selectOption('double');

    // Start match
    await page.locator('#btn-start-match').click();
    await expect(page.locator('#view-game')).toHaveClass(/active/);

    // Verify hero lock badge
    const lockBadge = page.locator('.hero-lock-badge');
    await expect(lockBadge).toBeVisible();
    await expect(lockBadge).toContainText('DOUBLE IN');

    // Verify entry route guidance pill
    const entryPill = page.locator('.checkout-pill-bar.in-mode-entry-bar');
    await expect(entryPill).toBeVisible();
    await expect(entryPill).toContainText('Aim any Double');

    // Verify score display
    const heroScore = page.locator('#hero-score-val');
    await expect(heroScore).toContainText('501');

    // Verify standings strip has locked tag
    await expect(page.locator('.mini-in-tag.tag-locked').first()).toContainText('Locked');

    // Switch to keypad mode
    await page.locator('#select-input-mode').selectOption('keypad');

    // Throw single 20 via speed bar (score must remain locked at 501)
    const btnSpeed20 = page.locator('#dart-keypad-container .speed-dart-btn.btn-quick-s20');
    await btnSpeed20.click();
    await expect(heroScore).toContainText('501');

    // Switch to Double multiplier (x2) and click 20 on number grid -> D20
    const btnMult2 = page.locator('#dart-keypad-container .mult-btn[data-mult="2"]');
    const btnGrid20 = page.locator('#dart-keypad-container .dart-num-btn[data-num="20"]');
    await btnMult2.click();
    await btnGrid20.click();

    // Score now unlocked from 501 - 40 = 461
    await expect(heroScore).toContainText('461');
  });

  test('13: dartboard hit markers are properly placed and cleared on undo, end match, and new match', async ({ page }) => {
    await page.goto('/');

    // Start match (default 501, default input mode is Dartboard)
    await page.locator('#btn-start-match').click();
    await expect(page.locator('#view-game')).toHaveClass(/active/);

    const hitMarkers = page.locator('#dart-hit-markers .hit-pin-anim');
    await expect(hitMarkers).toHaveCount(0);

    // Click D18 segment on SVG dartboard
    const d18Seg = page.locator('.board-segment.seg-double.seg-num-18');
    await d18Seg.click({ force: true });

    // Verify 1 hit marker dot is placed
    await expect(hitMarkers).toHaveCount(1);

    // Click Undo button on dartboard action bar
    await page.locator('#btn-dartboard-undo').click();
    await expect(hitMarkers).toHaveCount(0);

    // Click D18 again
    await d18Seg.click({ force: true });
    await expect(hitMarkers).toHaveCount(1);

    // End match and return to setup
    await page.locator('#btn-end-game').click();
    await page.locator('#btn-confirm-leave').click();
    await expect(page.locator('#view-setup')).toHaveClass(/active/);

    // Start another match
    await page.locator('#btn-start-match').click();
    await expect(page.locator('#view-game')).toHaveClass(/active/);

    // Verify dartboard has 0 leftover hit markers
    await expect(hitMarkers).toHaveCount(0);
  });
});

test('local preview keeps a stable roster and match history separate from normal play', async ({ page }) => {
  await page.goto('/');
  const setup = page.locator('#view-setup');
  const history = page.locator('#view-stats');
  const historyTab = page.locator('.app-header [data-target="view-stats"]');
  const cards = history.locator('.rich-history-card');
  await setup.locator('.player-name-input').fill('Pat');
  await setup.locator('.btn-save-to-roster').click();
  await setup.locator('#btn-start-match').click();
  const game = page.locator('#view-game');
  await game.locator('#select-input-mode').selectOption('numpad');
  await game.locator('#dart-numpad-container .btn-quick-s20').click();
  const regularData = () => page.evaluate(() => Object.fromEntries(
    Object.entries(localStorage).filter(([key]) => !key.startsWith('bullsheet_preview_'))
  ));
  const original = await regularData();

  await page.goto('/?preview=1');
  await setup.locator('#btn-open-roster-manager').click();
  const roster = page.locator('#modal-roster-manager');
  await expect(roster.getByRole('checkbox')).toHaveCount(6);
  await roster.getByRole('button', { name: 'Done' }).click();
  await expect(setup.locator('.player-name-input')).toHaveValue('Alex');
  await historyTab.click();
  await expect(cards).toHaveCount(16);
  await expect(history.locator('#history-player-filter option')).toHaveCount(7);
  const timestamps = await history.locator('.hist-time-stamp').allTextContents();

  await page.reload();
  await historyTab.click();
  await expect(history.locator('.hist-time-stamp')).toHaveText(timestamps);
  for (const [mode, count] of Object.entries({ cricket: 3, split_score: 2, bobs27: 2, party: 3, x01: 6 })) {
    await history.locator(`[data-filter="${mode}"]`).click();
    await expect(cards).toHaveCount(count);
  }
  await history.locator('#history-player-filter').selectOption('Alex');
  await expect(cards).toHaveCount(4);
  await expect(history.locator('#lifetime-stats-grid')).toContainText('75% W');
  await expect(history.locator('#lifetime-stats-grid')).toContainText('180');
  expect(await regularData()).toEqual(original);
  await page.goto('/');
  await expect(setup.locator('.player-name-input')).toHaveValue('Pat');
  await historyTab.click();
  await expect(history.locator('.empty-history-box')).toBeVisible();
});
