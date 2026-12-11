import { expect, test } from '@playwright/test'

test.describe('GrabASeat Critical User Journeys', () => {
  test('customer registration, discovery, booking, cancellation, and admin isolation', async ({
    page,
  }) => {
    const uniqueEmail = `e2e-${Date.now()}@example.com`

    // 1. Register
    await page.goto('/register')
    await page.getByLabel(/full name/i).fill('E2E Customer')
    await page.getByLabel(/email address/i).fill(uniqueEmail)
    await page.getByLabel(/^password$/i).fill('SecurePass123!')
    await page.getByRole('button', { name: /create account/i }).click()

    await expect(page).toHaveURL(/\/login/)

    // 2. Login
    await page.getByLabel(/email address/i).fill(uniqueEmail)
    await page.getByLabel(/^password$/i).fill('SecurePass123!')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(page.getByRole('heading', { name: /discover live events/i })).toBeVisible()

    // 3. Search & Filter
    await page.getByRole('button', { name: 'Concert' }).click()
    await expect(page.getByText('Midnight Symphony Orchestra')).toBeVisible()

    // 4. Book multiple tickets
    const targetCard = page.locator('article', { hasText: 'Midnight Symphony Orchestra' })
    await targetCard.getByRole('button', { name: /book tickets/i }).click()
    await page.getByRole('button', { name: /increase tickets/i }).click()
    await page.getByRole('button', { name: /confirm booking/i }).click()

    await expect(page.getByText(/your tickets are reserved/i)).toBeVisible()
    await page.getByRole('link', { name: /view my bookings/i }).click()

    // 5. Verify in My Bookings and cancel
    await expect(page.getByRole('heading', { name: /my bookings/i })).toBeVisible()
    await expect(page.getByText('Midnight Symphony Orchestra').first()).toBeVisible()
    await page.getByRole('button', { name: /cancel booking/i }).first().click()
    await page.getByRole('button', { name: /confirm cancel/i }).click()
    await expect(page.getByText(/was cancelled/i)).toBeVisible()

    // 6. Customer cannot access /admin
    await page.goto('/admin')
    await expect(page.getByRole('heading', { name: /discover live events/i })).toBeVisible()
  })

  test('admin creates event, updates event, and adds seats', async ({ page }) => {
    const code = `E2E-${crypto.randomUUID()}`
    const eventName = `E2E Test Gala ${code}`

    await page.goto('/login')
    await page.getByLabel(/email address/i).fill('admin@grabaseat.com')
    await page.getByLabel(/^password$/i).fill('AdminPass123!')
    await page.getByRole('button', { name: /sign in/i }).click()

    await expect(page.getByRole('heading', { name: /event management/i })).toBeVisible()

    // Create event
    await page.getByRole('button', { name: /create event/i }).click()
    await page.getByLabel(/event code/i).fill(code)
    await page.getByLabel(/event name/i).fill(eventName)
    await page.getByLabel(/venue/i).fill('E2E Grand Hall')
    await page.getByLabel(/start date & time/i).fill('2030-06-15T19:00')
    await page.getByLabel(/ticket price/i).fill('75.00')
    await page.getByLabel(/available seats/i).fill('50')

    await page.getByRole('button', { name: /create event/i }).last().click()
    await expect(page.getByText(/saved successfully/i)).toBeVisible()

    // Add seats
    await page.getByRole('button', { name: `Add seats to ${eventName}` }).click()
    await page.getByLabel(/seats to add/i).fill('25')
    await page.getByRole('button', { name: /^add seats$/i }).click()
    await expect(page.getByText(/available seats: 75/i)).toBeVisible()

    // Edit event
    await page.getByRole('button', { name: `Edit ${eventName}` }).click()
    await page.getByLabel(/event name/i).fill(`${eventName} Updated`)
    await page.getByRole('button', { name: /save changes/i }).click()
    await expect(page.getByText(`${eventName} Updated`, { exact: true })).toBeVisible()
  })
})
