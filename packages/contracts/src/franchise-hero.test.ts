import { expect, test } from 'bun:test'
import { resolveFranchiseHero } from './managed-pages'

test('updates the old franchise headline while preserving editorial overrides', () => {
  const saved = { heroTitle: 'Открывайте\nместо, куда\nхочется вернуться', heroDescription: 'Авторское описание' }
  expect(resolveFranchiseHero(saved)).toEqual({ heroTitle: 'Франшиза кофейни\n«Чашка кофе»', heroDescription: saved.heroDescription })
  expect(resolveFranchiseHero({ heroTitle: 'Авторский заголовок' }).heroTitle).toBe('Авторский заголовок')
  expect(resolveFranchiseHero(null).heroTitle).toBe(resolveFranchiseHero(saved).heroTitle)
})
