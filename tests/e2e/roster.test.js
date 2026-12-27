import { test, expect } from '@playwright/test';

test('pick several friends in tap order, preserve guests and bots, and cancel changes', async ({ page }) => {
  await page.goto('/?preview=1');
  const setup = page.locator('#view-setup');
  const open = setup.locator('#btn-open-roster-manager');
  const dialog = page.getByRole('dialog');
  const names = setup.locator('.player-name-input');
  await setup.locator('[data-mode="fuchsjagd"]').click();
  await setup.locator('#btn-add-player').click();
  await names.last().fill('Guest');
  await setup.locator('#btn-add-player').click();
  await setup.locator('.bot-profile-select').last().selectOption('bullshitter');
  await open.click();
  await expect(dialog.getByRole('checkbox', { name: 'Alex' })).toBeChecked();
  await expect(dialog.getByRole('searchbox')).toBeHidden();
  await dialog.getByText('Riley', { exact: true }).click();
  await dialog.getByText('Maya', { exact: true }).click();
  await expect(dialog.locator('#roster-count')).toHaveText('5 / 8');
  await dialog.getByRole('button', { name: 'Done' }).click();
  expect(await names.evaluateAll(items => items.map(el => el.value))).toEqual([
    'Alex', 'Guest', 'Beginner bot 1', 'Riley', 'Maya'
  ]);
  await expect(setup.locator('#opt-fox option')).toHaveCount(5);
  await open.click();
  await dialog.getByRole('checkbox', { name: 'Maya' }).uncheck();
  await page.keyboard.press('Escape');
  await expect(names).toHaveCount(5);
  await open.click();
  await dialog.getByRole('checkbox', { name: 'Alex' }).uncheck();
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(names).toHaveCount(4);
  await expect(names.first()).toHaveValue('Guest');
  await expect(setup.locator('.bot-profile-select').nth(1)).toHaveValue('bullshitter');
});

test('create, rename and delete profiles separately from selecting players', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const setup = page.locator('#view-setup');
  const open = setup.locator('#btn-open-roster-manager');
  const dialog = page.getByRole('dialog');
  const create = dialog.getByRole('button', { name: /Create new player/ });
  const input = dialog.getByLabel('Player name');
  await open.click();
  await expect(dialog).toContainText('No saved players');
  await create.click();
  await input.fill('Charlie');
  await input.press('Enter');
  await expect(dialog.getByRole('checkbox', { name: 'Charlie' })).toBeChecked();
  await create.click();
  await input.fill(' charlie ');
  await input.press('Enter');
  await expect(input).toBeVisible();
  await input.fill('Morgan');
  await input.press('Enter');
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(setup.locator('.player-name-input')).toHaveCount(2);
  await expect(setup.locator('.player-name-input').first()).toHaveValue('Charlie');
  await open.click();
  await dialog.getByRole('button', { name: 'Manage roster' }).click();
  const charlie = dialog.getByLabel('Name of Charlie');
  await charlie.fill('Morgan');
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(dialog).toBeVisible();
  await charlie.fill('Chris');
  page.once('dialog', confirm => confirm.accept());
  await dialog.getByRole('button', { name: 'Delete Morgan' }).click();
  await dialog.getByRole('button', { name: 'Back to selection' }).click();
  await expect(dialog.getByRole('checkbox')).toHaveCount(1);
  await expect(dialog.getByRole('checkbox', { name: 'Chris' })).toBeChecked();
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(setup.locator('.player-name-input').last()).toHaveValue('Morgan');
  await page.reload();
  await open.click();
  await expect(dialog.getByRole('checkbox')).toHaveCount(1);
  await expect(dialog.getByRole('checkbox', { name: 'Chris' })).toBeChecked();
});

test('search preserves choices and the eight-player limit across screen sizes', async ({ page }) => {
  await page.goto('/?preview=1');
  const setup = page.locator('#view-setup');
  const dialog = page.getByRole('dialog');
  await setup.locator('#btn-open-roster-manager').click();
  await dialog.getByRole('button', { name: 'Manage roster' }).click();
  for (const name of ['Tom', 'Jay', 'Kim']) {
    await dialog.getByRole('button', { name: /Create new player/ }).click();
    await dialog.getByLabel('Player name').fill(name);
    await dialog.getByRole('button', { name: 'Add', exact: true }).click();
  }
  await dialog.getByRole('button', { name: 'Back to selection' }).click();
  const search = dialog.getByRole('searchbox');
  await search.fill('kIm');
  await expect(dialog.getByRole('checkbox')).toHaveCount(1);
  await dialog.getByRole('checkbox', { name: 'Kim' }).check();
  await search.fill('');
  for (const name of ['Maya', 'Sam', 'Priya', 'Luca', 'Riley', 'Tom']) {
    await dialog.getByRole('checkbox', { name }).check();
  }
  await expect(dialog.getByRole('checkbox', { name: 'Jay' })).toBeDisabled();
  await expect(dialog.locator('#roster-count')).toHaveText('8 / 8');
  for (const width of [320, 390, 763, 1024]) {
    await page.setViewportSize({ width, height: 640 });
    const fits = await dialog.evaluate(el => el.scrollWidth <= el.clientWidth &&
      [...el.querySelectorAll('button, input')].filter(c => c.offsetWidth)
        .every(c => c.offsetHeight >= 44 && c.offsetWidth >= 44));
    expect(fits, String(width)).toBe(true);
  }
  await dialog.getByRole('checkbox', { name: 'Maya' }).uncheck();
  await dialog.getByRole('checkbox', { name: 'Jay' }).check();
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(setup.locator('.player-name-input')).toHaveCount(8);
  await expect(setup.locator('#btn-add-player')).toBeDisabled();
});
