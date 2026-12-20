import { expect, test } from 'bun:test'
import { resolveFranchiseImages, upsertManagedPageRequestSchema } from './managed-pages'

test('older franchise pages keep their roastery photo and gain independently editable project and support photos', () => {
  const saved = { id: 'roastery', label: 'Обжарка', imageUrl: '/uploads/beans.jpg', imageAlt: 'Зерно' }
  const images = resolveFranchiseImages([saved])
  expect(images.roastery.imageUrl).toBe(saved.imageUrl)
  const updated = { ...images.project, imageUrl: '/uploads/plan.jpg', imageAlt: 'План' }
  const draft = upsertManagedPageRequestSchema.parse({
    key: 'FRANCHISE', title: 'Франшиза', blocks: [], images: [images.support, updated, saved],
  })
  const result = resolveFranchiseImages(draft.images)
  expect(result.project).toEqual(updated)
  expect(result.support.imageUrl).toBe('/images/franchise/kitchen.jpg')
  expect(result.roastery.imageAlt).toBe('Зерно')
})
