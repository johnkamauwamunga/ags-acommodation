import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/admin/dashboard')
  await page.evaluate(() => localStorage.removeItem('agfs-accommodation-store-v1'))
  await page.reload()
})

test('all primary admin routes and resident routes load', async ({ page }) => {
  const routes = [
    '/admin/dashboard',
    '/admin/employees',
    '/admin/accommodation',
    '/admin/assignments',
    '/admin/checkins',
    '/admin/transfers',
    '/admin/logs',
    '/admin/settings',
    '/self-service',
  ]
  for (const route of routes) {
    await page.goto(route)
    await expect(page.locator('body')).not.toBeEmpty()
  }

  await page.goto('/unknown-page')
  await expect(page).toHaveURL(/\/admin\/dashboard/)
})

test('employee registration and refresh persistence', async ({ page }) => {
  await page.goto('/admin/employees')
  await page.getByRole('button', { name: 'Register employee' }).click()
  await page.getByLabel('Employee number').fill('QA-PW-001')
  await page.getByLabel('First name').fill('Playwright')
  await page.getByLabel('Last name').fill('Tester')
  await page.getByLabel('Email').fill('pw@example.ae')
  await page.getByLabel('Phone').fill('+971 50 1234567')
  await page.getByLabel('Department').fill('Quality')
  await page.getByLabel('Designation').fill('QA Engineer')
  await page.getByRole('button', { name: 'Create employee' }).click()
  await expect(page.getByText('QA-PW-001')).toBeVisible()
  await page.reload()
  await expect(page.getByText('QA-PW-001')).toBeVisible()
})

test('resident employee validation and OTP flow', async ({ page }) => {
  await page.goto('/self-service/check-in/ROOM-NOT-A-REAL-TOKEN')
  await expect(page.getByRole('heading', { name: 'Room not recognised' })).toBeVisible()
  await page.goto('/self-service')
  await page.getByLabel('Manual room code').fill('A-101')
  await page.getByRole('button', { name: 'Continue with room code' }).click()
  await expect(page.getByText('Room A-101')).toBeVisible()
  await page.getByPlaceholder('AG1001').fill('UNKNOWN')
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByText(/Employee number not recognised/)).toBeVisible()
  await page.getByPlaceholder('AG1001').fill('AG1001')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.locator('input').fill('000000')
  await page.getByRole('button', { name: 'Verify code' }).click()
  await expect(page.getByText(/Invalid verification code/)).toBeVisible()
  await page.locator('input').fill('123456')
  await page.getByRole('button', { name: 'Verify code' }).click()
  await expect(page.getByText(/Room available|Eligibility|not permitted|already assigned|fully occupied|disabled/)).toBeVisible()
})

test('responsive layouts avoid page-level horizontal overflow', async ({ page }) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1366, height: 768 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 320, height: 700 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto('/admin/dashboard')
    await expect(page.locator('body')).not.toBeEmpty()
    const adminOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(adminOverflow).toBeLessThanOrEqual(1)

    await page.goto('/self-service')
    const residentOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(residentOverflow).toBeLessThanOrEqual(1)
  }
})
