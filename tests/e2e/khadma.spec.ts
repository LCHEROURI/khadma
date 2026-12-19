import { expect, test } from '@playwright/test';

test.describe('KHADMA V1.2 critical mobile user journeys', () => {
  test('renders employment-only Home with 6 launch cities, Employer & Job Seeker cards, and 4-pill bottom nav', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('.banner')).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Je suis employeur' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Je cherche un emploi' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Villes disponibles' })).toBeVisible();
    await expect(page.getByRole('link', { name: /31 · Oran/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /16 · Alger/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /25 · Constantine/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /23 · Annaba/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /19 · Sétif/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /20 · Saïda/i })).toBeVisible();
    await expect(page.locator('a[href="/listings"]')).toHaveCount(0);

    const pills = page.locator('.bottom-nav .nav-item');
    await expect(pills).toHaveCount(4);
    await expect(page.locator('.bottom-nav .nav-item.active')).toHaveCount(1);
    await expect(page.locator('.bottom-nav .nav-item[aria-current="page"]')).toHaveCount(1);
  });

  test('navigates Job Seeker flow to /jobs with multi-city switching and preserves category across FR/AR toggle', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Voir les offres d’emploi' }).click();
    await expect(page).toHaveURL(/\/jobs/);

    // Default city (Oran) shows Oran neighborhoods; switching to Algiers shows Algiers neighborhoods
    const citySelect = page.locator('.filters select').nth(0);
    await expect(citySelect).toHaveValue('oran');
    const oranNeighborhoods = await page.locator('.filters select').nth(3).locator('option').allTextContents();
    expect(oranNeighborhoods).toContain('Bir El Djir');
    expect(oranNeighborhoods).toContain('Es Sénia');

    await citySelect.selectOption('algiers');
    const algiersNeighborhoods = await page.locator('.filters select').nth(3).locator('option').allTextContents();
    expect(algiersNeighborhoods).toContain('Bab Ezzouar');
    expect(algiersNeighborhoods).toContain('Hydra');

    const catSelect = page.locator('.filters select').nth(1);
    await catSelect.selectOption('delivery');
    await expect(catSelect).toHaveValue('delivery');
    await expect(catSelect.locator('option[value="delivery"]')).toHaveText('Livraison');

    const toggle = page.locator('.lang-toggle');
    await toggle.getByRole('button', { name: 'العربية' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page).toHaveTitle('خدامة — عروض العمل في الجزائر');
    await expect(page.locator('.header-name')).toHaveText('خدامة');
    await expect(catSelect).toHaveValue('delivery');
    await expect(catSelect.locator('option[value="delivery"]')).toHaveText('توصيل');
    await citySelect.selectOption('saida');
    const saidaArNeighborhoods = await page.locator('.filters select').nth(3).locator('option').allTextContents();
    expect(saidaArNeighborhoods).toContain('وسط سعيدة');
    expect(saidaArNeighborhoods).toContain('عين الحجر');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await toggle.getByRole('button', { name: 'FR' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await page.evaluate(() => localStorage.setItem('khadma-lang', 'dar'));
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    expect(await page.evaluate(() => localStorage.getItem('khadma-lang'))).toBe('fr');
  });

  test('redirects legacy /services routes to employment routes and locks job posting type', async ({ page }) => {
    await page.goto('/employer');
    await expect(page.getByRole('heading', { name: 'Espace employeur' })).toBeVisible();
    await page.getByRole('link', { name: 'Publier une offre d’emploi' }).click();
    await expect(page).toHaveURL(/\/employer\/post$/);
    await expect(page.locator('.locked-type-row')).toHaveText('Offre d’emploi');
    await expect(page.locator('.type-switcher[role="group"]')).toHaveCount(0);

    await page.goto('/services');
    await expect(page).toHaveURL(/\/jobs$/);
    await page.goto('/services/post');
    await expect(page).toHaveURL(/\/employer\/post$/);

    await page.goto('/listings');
    await expect(page).toHaveURL(/\/jobs$/);
  });

  test('shows safety banner and email-first registration (no SMS OTP) on /employer/post in FR and AR', async ({ page }) => {
    await page.goto('/employer/post');
    await expect(page.locator('.banner')).toBeVisible();
    // Ordinary SMS phone registration must be removed in V1.4 Phase 2
    await expect(page.locator('input[type="tel"]')).toHaveCount(0);

    const emailInput = page.locator('input[type="email"]');
    const passInput = page.locator('input[type="password"]');
    await expect(emailInput).toBeVisible();
    await expect(emailInput).toHaveAttribute('dir', 'ltr');
    await expect(passInput).toBeVisible();

    // Invalid email triggers accessible alert via Enter key
    await emailInput.fill('not-an-email');
    await passInput.fill('short');
    await passInput.press('Enter');
    await expect(page.locator('.form-error[role="alert"]')).toBeVisible();

    // Switch to Login tab and Password Reset view
    await page.getByRole('tab', { name: 'Se connecter' }).click();
    await page.getByRole('button', { name: 'Mot de passe oublié ?' }).click();
    await expect(page.getByRole('heading', { name: 'Réinitialiser le mot de passe' })).toBeVisible();

    // Switch to Arabic RTL and verify zero horizontal overflow on /employer/auth
    await page.goto('/employer/auth');
    await page.locator('.lang-toggle').getByRole('button', { name: 'العربية' }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('heading', { name: 'حساب صاحب العمل' })).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });

  test('renders saved empty state offline-first and admin login gate when unauthenticated', async ({ page }) => {
    await page.goto('/saved');
    await expect(page.locator('.empty')).toBeVisible();
    await expect(page.locator('.bottom-nav .nav-item.active')).toHaveCount(0);

    await page.goto('/admin');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('supports bounded search, active filter chips, and filter reset in French LTR and Arabic RTL', async ({ page }) => {
    await page.goto('/jobs');
    const searchInput = page.locator('#browse-search-input');
    await expect(searchInput).toBeVisible();

    await searchInput.fill('peintre');
    await page.locator('.filters select').nth(1).selectOption('construction');
    await expect(page.locator('.active-filters')).toBeVisible();
    await expect(page.locator('.active-filters-badge')).toContainText('2');
    await expect(page.locator('.filter-pill')).toHaveCount(2);

    // Clear search using the clear button
    await page.locator('.search-clear').click();
    await expect(searchInput).toHaveValue('');
    await expect(page.locator('.filter-pill')).toHaveCount(1);

    // Switch to Arabic RTL and verify filter chip + reset works cleanly
    await page.locator('.lang-toggle').getByRole('button', { name: 'العربية' }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('.active-filters')).toBeVisible();
    await page.locator('.active-filters .link-btn').click();
    await expect(page.locator('.active-filters')).toHaveCount(0);
  });
});
