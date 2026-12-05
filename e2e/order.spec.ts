import { test, expect } from '@playwright/test'

test('place an order end to end', async ({ page }) => {
  await page.goto('/')

  // Home page shows products — MacBook Air M1 is in a product card link
  await expect(page.getByRole('link', { name: /MacBook Air M1/ }).first()).toBeVisible()

  // Click on the MacBook Air M1 product card (in stock, stock=4)
  await page.getByRole('link', { name: /MacBook Air M1/ }).first().click()
  await expect(page.locator('h1')).toContainText('MacBook Air M1')

  // Add to cart
  await page.click('button:has-text("Thêm vào giỏ")')

  // Go to cart
  await page.click('a[href="/cart"]')
  await expect(page.locator('main')).toContainText('MacBook Air M1')

  // Proceed to checkout
  await page.click('button:has-text("Tiến hành thanh toán")')

  // Fill checkout form
  await page.fill('input[placeholder="Nguyễn Văn A"]', 'Nguyễn Thị Test')
  await page.fill('input[placeholder="0901234567"]', '0912345678')
  await page.fill('input[placeholder="email@domain.com"]', 'test@example.com')
  await page.fill('input[placeholder="Số nhà, đường, quận, thành phố"]', '123 Đường Lê Lợi, Quận 1, TP.HCM')

  // Place order
  await page.click('button:has-text("Đặt hàng")')

  // Confirmation page
  await expect(page).toHaveURL(/\/confirmation\/ORD-/)
  await expect(page.locator('text=Đặt hàng thành công')).toBeVisible()
  await expect(page.locator('text=ORD-')).toBeVisible()
})
