import { expect, test } from '@playwright/test'

test.describe('메모 편집', () => {
  test('기존 메모를 수정하면 목록에 반영된다', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', { name: '새 메모' }).click()
    await expect(page.getByRole('heading', { name: '새 메모 작성' })).toBeVisible()

    await page.getByLabel('제목 *').fill('원본 제목')
    await page.getByTestId('memoform-content-textarea').fill('원본 내용')
    await page.getByRole('button', { name: '저장하기' }).click()

    const createdMemoCard = page
      .getByTestId('memo-card')
      .filter({ hasText: '원본 제목' })
      .first()
    await expect(createdMemoCard).toBeVisible()

    await createdMemoCard.getByTitle('편집').click()
    await expect(page.getByRole('heading', { name: '메모 편집' })).toBeVisible()

    await page.getByLabel('제목 *').fill('수정된 제목')
    await page.getByTestId('memoform-content-textarea').fill('수정된 내용')
    await page.getByRole('button', { name: '수정하기' }).click()

    await expect(page.getByText('수정된 제목')).toBeVisible()
    await expect(page.getByText('수정된 내용')).toBeVisible()
  })
})
